'use strict';
// Yapay zekâ mentör: öğrencinin ödev, alıştırma, ipucu ve "neden yanlış yaptım" verilerini çözümler, öğretmene raporlar.
// Sayılar ve bulgular kurala dayalıdır (her bulgunun kanıtı yanında); yapay zekâ yalnız bu sayılardan kısa bir yorum yazar.
// Öğrenci adı yapay zekâya gönderilmez.
const crypto = require('node:crypto');
const { REASONS, responder, roleGuard } = require('./c4util');

const MIN_Q = 3; // bir kazanım hakkında yargı için en az soru

function createMentor(env) {
  const { db, err, sendJson, h } = env;
  const aiCache = new Map(); // studentNo → { key, text, at, model }

  const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
  const keyOf = (q, c) => {
    const tCode = (String(h.topicTitle(c.topicId) || '').match(/\(([A-ZÇĞİÖŞÜ]+\.\d+\.\d+\.)\)/) || [])[1] || '';
    const code = q.curriculum?.code || tCode;
    const unit = code ? code.split('.').filter(Boolean).slice(0, 3).join('.') + '.' : '';
    return { key: unit || `konu:${c.topicId}`, code: unit, label: q.curriculum?.theme || h.topicTitle(c.topicId).replace(/\s*\([^)]*\)\s*$/, '') || unit || 'Diğer' };
  };

  function analyze(no) {
    const st = h.student(no);
    if (!st) return null;
    const asgs = db.contents.filter((c) => c.type === 'assignment' && c.status !== 'draft' && h.visibleTo(c, no));
    const byKey = new Map();
    const bump = (k, label, code, res) => {
      if (!byKey.has(k)) byKey.set(k, { key: k, code, label, total: 0, correct: 0, wrong: 0, blank: 0, partial: 0, practice: 0, practiceCorrect: 0, hints: 0 });
      const r = byKey.get(k);
      if (res) { r.total++; r[res] = (r[res] || 0) + 1; }
      return r;
    };
    const reasons = {};
    const misconceptions = []; // aynı yanlış şıkkı seçme, kanıtla
    const timeline = [];
    let submitted = 0; let notStarted = 0; let late = 0;
    let totals = { total: 0, correct: 0, wrong: 0, blank: 0, partial: 0 };

    for (const c of asgs) {
      const sub = h.subOf(c.id, no);
      if (!sub || !sub.submittedAt) {
        // yalnız süresi geçmiş ya da 3 günden eski zorunlu ödevler "teslim edilmedi" sayılır
        const overdue = c.dueAt ? c.dueAt < h.nowIso() : (Date.now() - Date.parse(c.sentAt || 0)) > 3 * 864e5;
        if (!c.optional && overdue) notStarted++;
        continue;
      }
      submitted++;
      if (c.dueAt && sub.submittedAt > c.dueAt) late++;
      const g = h.grade(c, sub);
      if (typeof g.scorePct === 'number') timeline.push({ at: sub.submittedAt, title: c.title, scorePct: g.scorePct, optional: !!c.optional, n: g.perQuestion.length, ok: g.correct + 0.5 * (g.partial || 0) });
      g.perQuestion.forEach((pq, i) => {
        if (pq.result === 'pending') return;
        const q = c.assignment.questions[i];
        const k = keyOf(q, c);
        bump(k.key, k.label, k.code, pq.result);
        totals.total++; totals[pq.result] = (totals[pq.result] || 0) + 1;
        if (pq.reason && REASONS[pq.reason]) reasons[pq.reason] = (reasons[pq.reason] || 0) + 1;
        if (pq.result === 'wrong' && pq.type === 'mc' && Number.isInteger(pq.given) && q.options?.[pq.given]) {
          misconceptions.push({ question: q.text, chosen: q.options[pq.given], correct: q.options[q.answer], unit: k.label, code: k.code, assignment: c.title });
        }
      });
    }
    for (const l of (db.practiceLogs || []).filter((x) => x.studentNo === no)) {
      const code = String(l.code || '');
      const unit = /^[A-ZÇĞİÖŞÜ]+\.\d+\.\d+\./.test(code) ? code.split('.').filter(Boolean).slice(0, 3).join('.') + '.' : '';
      const r = bump(unit || `pr:${l.theme}`, l.theme || unit || 'Alıştırma', unit, null);
      r.practice++; if (l.result === 'correct') r.practiceCorrect++; r.hints += l.hintsUsed || 0;
    }
    const helpCount = (db.messages || []).filter((m) => m.studentNo === no && m.from === 'student').length;

    const units = [...byKey.values()].map((u) => ({ ...u, accuracy: pct(u.correct + 0.5 * (u.partial || 0), u.total), practiceAccuracy: pct(u.practiceCorrect, u.practice) }))
      .sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));
    const weak = units.filter((u) => u.total >= MIN_Q && u.accuracy !== null && u.accuracy < 60);
    const strong = units.filter((u) => u.total >= MIN_Q && u.accuracy !== null && u.accuracy >= 85);
    timeline.sort((a, b) => a.at.localeCompare(b.at));
    const req = timeline.filter((t) => !t.optional);
    let trend = null;
    // gidiş: soru sayısına göre ağırlıklı; her yarıda en az 5 soru
    const half = Math.floor(req.length / 2);
    const part = (arr) => { const n = arr.reduce((a, t) => a + t.n, 0); return { n, p: n ? (100 * arr.reduce((a, t) => a + t.ok, 0)) / n : 0 }; };
    const A = part(req.slice(0, half)); const Z = part(req.slice(-half));
    if (req.length >= 3 && A.n >= 5 && Z.n >= 5) {
      const first = A.p; const last = Z.p;
      const d = Math.round(last - first);
      trend = { first: Math.round(first), last: Math.round(last), delta: d, label: d >= 10 ? 'yükseliyor' : d <= -10 ? 'düşüyor' : 'durağan' };
    }
    const accuracy = pct(totals.correct + 0.5 * (totals.partial || 0), totals.total);
    const blankRate = pct(totals.blank, totals.total);

    // Bulgular (her biri kanıtıyla) ve öneriler
    const findings = [];
    const actions = [];
    for (const u of weak.slice(0, 3)) {
      findings.push({ kind: 'weak', text: `${u.label}: ${u.total} sorudan ${u.correct} doğru (%${u.accuracy}).`, unit: u });
      actions.push({ kind: 'test', text: `${u.label} için kolay düzeyde kısa bir tekrar testi gönderin.`, code: u.code, label: u.label, zorluk: 'kolay' });
    }
    const repeated = new Map();
    for (const m of misconceptions) { const k = `${m.code}|${m.chosen}`; repeated.set(k, [...(repeated.get(k) || []), m]); }
    const misc = [...repeated.values()].sort((a, b) => b.length - a.length).slice(0, 3).map((arr) => arr[0] && { ...arr[0], times: arr.length });
    for (const m of misc.filter(Boolean)) {
      findings.push({ kind: 'misconception', text: `“${m.question}” sorusunda doğru cevap “${m.correct}” iken “${m.chosen}” seçildi${m.times > 1 ? ` (bu konuda ${m.times} kez benzer yanlış)` : ''}.`, misconception: m });
    }
    const topReason = Object.entries(reasons).sort((a, b) => b[1] - a[1])[0];
    if (topReason) {
      findings.push({ kind: 'reason', text: `Öğrencinin kendi belirttiği en sık yanlış nedeni: “${REASONS[topReason[0]]}” (${topReason[1]} kez).` });
      if (['misread', 'reading'].includes(topReason[0])) actions.push({ kind: 'access', text: 'Soruların sesli okunmasını ve sade anlatımı açmayı önerin; soruları kısa cümlelerle yazın.' });
      if (topReason[0] === 'time') actions.push({ kind: 'time', text: 'Ödevleri daha kısa parçalara bölün ya da son günü uzatın.' });
      if (['confused', 'unsure'].includes(topReason[0])) actions.push({ kind: 'concept', text: 'Karıştırılan kavramları birlikte gösteren bir örnekle kısa bir tekrar yapın.' });
    }
    if (blankRate !== null && blankRate >= 20) findings.push({ kind: 'blank', text: `Soruların %${blankRate}'i boş bırakıldı. Soruyu anlamadan geçiyor olabilir.` });
    if (trend && trend.label !== 'durağan') findings.push({ kind: 'trend', text: `Ödev puanları ${trend.label}: ilk ödevlerde ortalama %${trend.first}, son ödevlerde %${trend.last}.` });
    if (notStarted) findings.push({ kind: 'missing', text: `Başlanmamış ya da teslim edilmemiş ${notStarted} ödev var.` });
    const hintHeavy = units.filter((u) => u.practice >= 3 && u.hints / u.practice >= 1.5);
    for (const u of hintHeavy.slice(0, 2)) findings.push({ kind: 'hint', text: `${u.label} alıştırmalarında soru başına ortalama ${(u.hints / u.practice).toFixed(1)} ipucu kullandı.` });
    for (const u of strong.slice(0, 2)) {
      findings.push({ kind: 'strong', text: `${u.label}: güçlü (%${u.accuracy}, ${u.total} soru).` });
      actions.push({ kind: 'stretch', text: `${u.label} için zor düzeyde bir isteğe bağlı test önerilebilir.`, code: u.code, label: u.label, zorluk: 'zor' });
    }
    const hyp = env.mods.support?.studentHypotheses ? env.mods.support.studentHypotheses(no) : null;
    const flow = env.mods.support?.studentFlowState ? env.mods.support.studentFlowState(no) : null;

    let risk = 'ok';
    if ((accuracy !== null && accuracy < 50) || notStarted >= 2 || (trend && trend.delta <= -15 && trend.last < 60)) risk = 'high';
    else if ((accuracy !== null && accuracy < 70) || weak.length || (blankRate || 0) >= 20) risk = 'watch';

    return {
      studentNo: no, name: h.fullName(st),
      summary: { submitted, notStarted, late, questions: totals.total, accuracy, blankRate, helpCount, practice: units.reduce((n, u) => n + u.practice, 0) },
      risk, riskLabel: { ok: 'Yolunda', watch: 'İzlenmeli', high: 'Destek gerekli' }[risk],
      trend, timeline, units, weak: weak.map((u) => u.key), findings, actions: dedupe(actions),
      reasons: Object.entries(reasons).map(([k, n]) => ({ key: k, label: REASONS[k], n })).sort((a, b) => b.n - a.n),
      hypothesis: hyp, flow, enoughData: totals.total >= MIN_Q,
    };
  }
  function dedupe(a) { const s = new Set(); return a.filter((x) => { const k = x.kind + x.text; if (s.has(k)) return false; s.add(k); return true; }); }

  function aiPrompt(r) {
    const data = {
      teslim_edilen_odev: r.summary.submitted, teslim_edilmeyen_odev: r.summary.notStarted, toplam_soru: r.summary.questions,
      dogru_orani: r.summary.accuracy, bos_orani: r.summary.blankRate, yardim_istegi: r.summary.helpCount,
      gidis: r.trend ? `${r.trend.label} (%${r.trend.first} → %${r.trend.last})` : 'yeterli veri yok',
      uniteler: r.units.filter((u) => u.total).slice(0, 6).map((u) => `${u.label}: ${u.correct}/${u.total} doğru`),
      yanlis_secimler: r.findings.filter((f) => f.kind === 'misconception').map((f) => f.text),
      ogrencinin_belirttigi_nedenler: r.reasons.map((x) => `${x.label}: ${x.n}`),
    };
    return `Sen bir öğretmene yardım eden deneyimli bir eğitim danışmanısın. Aşağıda bir öğrencinin ödev verileri var (öğrencinin adı gizli).
Veriler:
${JSON.stringify(data, null, 1)}
Öğretmene Türkçe, en fazla 5 cümlelik kısa bir mentör notu yaz:
1) Öğrencinin durumunu doğru oranını (%${data.dogru_orani ?? 0}) kullanarak bir cümleyle özetle; oran %50'nin altındaysa zorlandığını açıkça söyle.
2) Hatalar varsa olası nedenini verilere dayanarak söyle (yanlış seçimlerden kavram yanılgısı çıkar); hata yoksa güçlü yönünü belirt.
3) Öğretmene somut 2 öneri ver.
Kurallar: Yalnız verilerde olanı söyle, sayı uydurma. Teşhis koyma, öğrenciyi etiketleme ("tembel", "dikkat eksikliği" gibi). Nazik ve yapıcı ol. Madde işareti kullanma, düz metin yaz.`;
  }

  function classOverview() {
    return (db.students || []).map((s) => {
      const r = analyze(s.studentNo);
      return { studentNo: s.studentNo, name: r.name, risk: r.risk, riskLabel: r.riskLabel, accuracy: r.summary.accuracy, submitted: r.summary.submitted,
        notStarted: r.summary.notStarted, trend: r.trend?.label || null, weakest: r.units.find((u) => r.weak.includes(u.key))?.label || null,
        topFinding: (r.findings.find((f) => f.kind !== 'strong') || r.findings[0])?.text || null };
    }).sort((a, b) => ({ high: 0, watch: 1, ok: 2 }[a.risk] - { high: 0, watch: 1, ok: 2 }[b.risk]) || (a.accuracy ?? 101) - (b.accuracy ?? 101));
  }

  function handle(ctx, req, res, pathname) {
    if (!pathname.startsWith('/api/teacher/mentor')) return false;
    const { ok, no } = responder(err, sendJson, res);
    if (!roleGuard(env, ctx, res, 'teacher')) return true;
    const { method } = req;
    if (pathname === '/api/teacher/mentor' && method === 'GET') return ok(200, { students: classOverview() });
    const m = pathname.match(/^\/api\/teacher\/mentor\/([\w-]{1,20})(\/ai)?$/);
    if (!m) return no(404, 'not_found', 'Böyle bir adres yok.');
    const r = analyze(m[1]);
    if (!r) return no(404, 'not_found', 'Öğrenci bulunamadı.');
    const dataKey = crypto.createHash('sha1').update(JSON.stringify([r.summary, r.units, r.findings])).digest('hex').slice(0, 12);
    if (!m[2]) {
      const c = aiCache.get(m[1]);
      return ok(200, { ...r, ai: c && c.key === dataKey ? c : null });
    }
    if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    if (!r.enoughData) return no(409, 'not_enough_data', 'Yorum için en az 3 cevaplanmış soru gerekiyor.');
    const c = aiCache.get(m[1]);
    if (c && c.key === dataKey && !ctx.body?.refresh) return ok(200, c);
    if (!env.mods.support?.ollamaGenerate) return no(503, 'ai_unavailable', 'Yerel yapay zekâ kapalı.');
    const pick = env.mods.reports?.qgenModel ? env.mods.reports.qgenModel() : Promise.resolve(null);
    pick.then((model) => env.mods.support.ollamaGenerate(aiPrompt(r), { model: model || undefined, numPredict: 380, timeoutMs: 90000, temperature: 0.3, maxChars: 2500 })).then((g) => {
      if (!g) return no(503, 'ai_unavailable', 'Yapay zekâ şu an cevap vermedi. Kurala dayalı bulgular yine de geçerli.');
      let text = env.mods.support.scrubNames ? env.mods.support.scrubNames(g.text, m[1]) : g.text;
      text = text.replace(/[\u0400-\u04FF\u3000-\u9FFF]+/g, '').replace(/^\s*[-*•]\s*/gm, '').trim();
      if (!text) return no(503, 'ai_unavailable', 'Yapay zekâ geçerli bir mentör notu üretemedi. Kurala dayalı bulgular yine de geçerli.');
      const out = { key: dataKey, text, at: new Date().toISOString(), model: g.model };
      aiCache.set(m[1], out);
      return ok(200, out);
    }).catch(() => no(503, 'ai_unavailable', 'Yapay zekâ şu an cevap vermedi. Kurala dayalı bulgular yine de geçerli.'));
    return true;
  }

  return { handle, analyze, classOverview };
}

module.exports = { createMentor };
