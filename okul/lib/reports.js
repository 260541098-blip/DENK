// Sözleşme 4 §8–§10: öğrenci ilerleme yolculuğu, ödev raporu + aralıklı tekrar planı,
// yazdırılabilir kâğıt ödev ve kâğıttan cevap girişi, yerel yapay zekâ durum kontrolü.
'use strict';
const http = require('node:http');
const { RESULT_TR, responder, roleGuard } = require('./c4util');

const STAGES = ['Başladı', 'Alıştırıyor', 'Kendi başına yapıyor'];
const PRINT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const DAY_MS = 24 * 3600 * 1000;

function createReports(env) {
  const { db, saveDb, err, sendJson, h } = env;

  const isoDay = (offsetDays) => new Date(Date.now() + offsetDays * DAY_MS).toISOString().slice(0, 10);

  // Yazdırılan kâğıtta eşleştirme sağ sütununun deterministik sırası (tüm yazdırmalarda aynı).
  function printMatchOrder(cid, q) {
    const mv = h.matchView(cid, q, 'print');
    // mv.right: [{id, text}] karışık sırada; mv.rightIds[origIdx] = rightId
    const origByRightId = new Map(mv.rightIds.map((rid, idx) => [rid, idx]));
    const rightOrigIndices = mv.right.map((r) => origByRightId.get(r.id));
    return {
      left: q.pairs.map((p, i) => ({ num: i + 1, text: p.left })),
      right: mv.right.map((r, i) => ({ letter: PRINT_LETTERS[i], text: r.text })),
      letterToOrig: Object.fromEntries(rightOrigIndices.map((origIdx, i) => [PRINT_LETTERS[i], origIdx])),
    };
  }

  function printOrderOrder(cid, q) {
    const ov = h.orderView(cid, q, 'print');
    const origById = new Map(ov.itemIds.map((id, idx) => [id, idx]));
    const origIndices = ov.items.map((it) => origById.get(it.id));
    return {
      items: ov.items.map((it, i) => ({ letter: PRINT_LETTERS[i], text: it.text })),
      letterToOrig: Object.fromEntries(origIndices.map((origIdx, i) => [PRINT_LETTERS[i], origIdx])),
    };
  }

  // Kâğıttan girilen cevabı doğrular → {value} | {error}
  function parsePaperAnswer(cid, q, v) {
    const t = h.qType(q);
    if (v === undefined || v === null || v === '') return { value: null };
    if (t === 'mc') return Number.isInteger(v) && v >= 0 && v < q.options.length ? { value: v } : { error: 'Test cevabı geçersiz.' };
    if (t === 'tf') return typeof v === 'boolean' ? { value: v } : { error: 'Doğru/Yanlış cevabı geçersiz.' };
    if (t === 'fill') {
      if (typeof v !== 'string') return { error: 'Boşluk doldurma cevabı metin olmalı.' };
      if (v.length > h.LIMITS.fillMax) return { error: `Cevap en fazla ${h.LIMITS.fillMax} karakter olabilir.` };
      return { value: v.trim() ? v.trim() : null };
    }
    if (t === 'open') {
      if (typeof v !== 'string') return { error: 'Açık uçlu cevap metin olmalı.' };
      const max = q.maxLen || h.LIMITS.openDefault;
      if (v.length > max) return { error: `Cevap en fazla ${max} karakter olabilir.` };
      return { value: v.trim() ? v.trim() : null };
    }
    if (t === 'order') {
      if (!Array.isArray(v) || v.length !== q.items.length) return { error: 'Sıralama cevabı geçersiz.' };
      const po = printOrderOrder(cid, q);
      const out = [];
      for (const rawL of v) {
        if (rawL === null || rawL === undefined || rawL === '') { out.push(null); continue; }
        const L = String(rawL).trim().toUpperCase();
        if (!Object.hasOwn(po.letterToOrig, L)) return { error: `Sıralama harfi geçersiz: ${L}` };
        out.push(po.letterToOrig[L]);
      }
      return { value: out.some((x) => x !== null) ? out : null };
    }
    // match: { "1": "C", "2": "A" } (kâğıttaki sol numara → sağ harf)
    if (typeof v !== 'object' || Array.isArray(v)) return { error: 'Eşleştirme cevabı geçersiz.' };
    const mo = printMatchOrder(cid, q);
    const n = q.pairs.length;
    const out = {};
    for (const [k, rawLetter] of Object.entries(v)) {
      const num = Number(k);
      if (!Number.isInteger(num) || num < 1 || num > n) return { error: 'Eşleştirme satır numarası geçersiz.' };
      if (rawLetter === null || rawLetter === undefined || rawLetter === '') continue;
      if (typeof rawLetter !== 'string') return { error: 'Eşleştirme harfi geçersiz.' };
      const L = rawLetter.trim().toUpperCase();
      if (!Object.hasOwn(mo.letterToOrig, L)) return { error: `Eşleştirme harfi geçersiz: ${L}` };
      out[num - 1] = mo.letterToOrig[L];
    }
    return { value: Object.keys(out).length ? out : null };
  }

  // ---------- §8: Öğrenciye özel ilerleme (sıralama ve puan yok) ----------
  function studentProgress(no) {
    const visible = db.contents.filter((c) => h.visibleTo(c, no));
    const topicIds = [...new Set(visible.map((c) => c.topicId))];
    const allCtrls = env.mods.support ? env.mods.support.controlsOf(no) : [];
    const topics = topicIds.map((tid) => {
      const title = h.topicTitle(tid);
      const tContents = visible.filter((c) => c.topicId === tid);
      const asgs = tContents.filter((c) => c.type === 'assignment');
      const vids = tContents.filter((c) => c.type === 'video');
      const doneSubs = asgs.map((c) => ({ c, s: h.subOf(c.id, no) })).filter((x) => x.s && x.s.submittedAt);
      const openedAny = asgs.some((c) => !!h.subOf(c.id, no)) || vids.some((c) => !!h.viewOf(c.id, no));
      const tCtrls = allCtrls.filter((k) => { const c = h.content(k.contentId); return c && c.topicId === tid; });
      const controlsTotal = tCtrls.length;
      const controlsPassed = tCtrls.filter((k) => k.controlResult === 'correct').length;

      let stage = 0;
      let stageKey = 'notStarted';
      let stageLabel = 'Henüz başlamadı';
      let message = 'Bu konudaki ödevlere başladığında ilerlemen burada görünür.';

      if (doneSubs.length > 0) {
        const allDone = asgs.length > 0 && doneSubs.length === asgs.length;
        const scores = doneSubs.map(({ c, s }) => h.grade(c, s)).filter((g) => g.scoreFinal && typeof g.scorePct === 'number').map((g) => g.scorePct);
        const avgScore = h.avg(scores);
        const passedIndependent = allDone && (controlsTotal > 0 ? controlsPassed === controlsTotal : (avgScore !== null && avgScore >= 70));
        if (passedIndependent) {
          stage = 3;
          stageKey = 'independent';
          stageLabel = STAGES[2];
          message = controlsPassed > 0
            ? 'Bu konuda destek aldıktan sonra da kendi başına çözdün.'
            : 'Bu konudaki ödevleri kendi başına tamamladın.';
        } else {
          stage = 2;
          stageKey = 'practicing';
          stageLabel = STAGES[1];
          message = 'Alıştırmaya devam ediyorsun.';
        }
      } else if (openedAny) {
        stage = 1;
        stageKey = 'started';
        stageLabel = STAGES[0];
        message = 'Konuya başladın. Ödevini bitirince sonraki aşamaya geçersin.';
      }

      return {
        topicId: tid, title, stage, stageKey, stageLabel, stages: STAGES,
        assignmentsDone: doneSubs.length, assignmentsTotal: asgs.length,
        controlsPassed, controlsTotal, message,
      };
    });
    const bkt = env.mods.support ? env.mods.support.computeBkt(no) : null;
    const mastery = bkt ? {
      stageIdx: bkt.stageIdx, stageLabel: bkt.stageLabel, stageDesc: bkt.stageDesc, stages: bkt.stages,
    } : null;
    return { topics, mastery };
  }

  // ---------- §9: Ödev raporu ve aralıklı tekrar planı ----------
  function buildReport(c) {
    const nos = db.students.map((s) => s.studentNo).filter((no) => h.isTargeted(c, no) || h.subOf(c.id, no));
    const qs = c.assignment.questions;
    const qStats = qs.map((q) => ({ qid: q.id, type: h.qType(q), text: q.text, correct: 0, partial: 0, wrong: 0, blank: 0, pending: 0 }));

    let doneCount = 0, paperCount = 0, pendingTotal = 0;
    const scores = [], durs = [];
    const byStudent = new Map(); // no -> { sub, g, status }

    for (const no of nos) {
      const sub = h.subOf(c.id, no);
      const status = h.assignmentStatus(c, no);
      if (status === 'done') {
        doneCount++;
        if (sub.source === 'paper') paperCount++;
        const g = h.grade(c, sub);
        scores.push(g.scorePct);
        durs.push(h.durationSec(sub));
        pendingTotal += g.pendingCount;
        g.perQuestion.forEach((pq, i) => { qStats[i][pq.result]++; });
        byStudent.set(no, { sub, g, status });
      } else {
        byStudent.set(no, { sub, g: null, status });
      }
    }

    const hardest = qStats.map((q) => {
      const evalN = q.correct + q.partial + q.wrong + q.blank;
      const miss = q.wrong + q.blank + q.partial * 0.5;
      const missRate = evalN ? Math.round((miss / evalN) * 100) / 100 : 0;
      return { qid: q.qid, type: q.type, text: q.text, correct: q.correct, partial: q.partial, wrong: q.wrong, blank: q.blank, missRate };
    }).filter((q) => q.missRate > 0).sort((a, b) => b.missRate - a.missRate || (b.wrong + b.blank) - (a.wrong + a.blank)).slice(0, 3);

    const suggs = env.mods.support ? env.mods.support.refresh().filter((s) => s.contentId === c.id).map((s) => env.mods.support.view(s)) : [];
    const reasonGroups = suggs.map((s) => ({
      suggestionId: s.id, qid: s.qid, questionText: s.questionText,
      cause: s.cause, causeLabel: s.causeLabel, confidence: s.confidence, status: s.status,
      students: s.group.map((no, i) => ({ studentNo: no, name: s.groupNames[i] || no })),
    }));

    const controls = env.mods.support ? env.mods.support.allControls().filter((it) => it.contentId === c.id) : [];
    const controlComparison = controls.map((it) => {
      const st = h.student(it.studentNo);
      const q = qs.find((x) => x.id === it.qid);
      return {
        studentNo: it.studentNo, name: st ? h.fullName(st) : it.studentNo,
        qid: it.qid, questionText: q ? q.text : '',
        firstResult: it.firstResult, controlResult: it.controlResult || null,
      };
    });

    // Aralıklı tekrar planı: 1 / 3 / 7 gün (boş grup çıkmaz)
    const reviewPlan = [];
    const stObj = (no) => ({ studentNo: no, name: h.fullName(h.student(no)) });
    for (const hq of hardest) {
      const missedAll = nos.filter((no) => {
        const entry = byStudent.get(no);
        if (!entry || !entry.g) return false;
        const pq = entry.g.perQuestion.find((x) => x.qid === hq.qid);
        return pq && (pq.result === 'wrong' || pq.result === 'partial' || pq.result === 'blank');
      });
      const day1 = missedAll.filter((no) => !controls.some((ct) => ct.studentNo === no && ct.qid === hq.qid && ct.controlResult === 'correct'));
      if (day1.length) {
        reviewPlan.push({
          dayOffset: 1, date: isoDay(1), qid: hq.qid, questionText: hq.text,
          students: day1.map(stObj),
          why: 'İlk denemede zorlanıldı ve henüz ipucusuz kontrol sorusuyla doğrulanmadı; ertesi gün kısa bir tekrar önerilir.',
        });
      }
      if (missedAll.length) {
        reviewPlan.push({
          dayOffset: 3, date: isoDay(3), qid: hq.qid, questionText: hq.text,
          students: missedAll.map(stObj),
          why: 'İlk denemede yanlış/boş yapan öğrenciler için 3. gün pekiştirme sorusu (kontrolü geçenler dahil).',
        });
      }
    }
    if (hardest.length && nos.length) {
      reviewPlan.push({
        dayOffset: 7, date: isoDay(7), qid: hardest[0].qid, questionText: hardest[0].text,
        students: nos.map(stObj),
        why: 'Sınıfın en çok zorlandığı soruda kalıcılığı görmek için 1 hafta sonra tüm sınıfla kısa bir hatırlatma.',
      });
    }

    // Öğrenci özet tablosu + soru detayı içermeyen sakin veli notu taslakları
    const students = [];
    const parentNoteDrafts = [];
    const topicTitle = h.topicTitle(c.topicId);
    let totalEvalQ = 0, totalCorrectQ = 0, wrongStudentCount = 0, recoveredAfterSupportCount = 0;
    const masteryVals = [];
    for (const no of nos) {
      const st = h.student(no);
      const name = h.fullName(st);
      const firstName = st.name;
      const entry = byStudent.get(no);
      const stCtrls = controls.filter((ct) => ct.studentNo === no);
      const passedCtrl = stCtrls.some((ct) => ct.controlResult === 'correct' && ct.firstResult !== 'correct');
      const causes = [...new Set(suggs.filter((sg) => sg.group.includes(no)).map((sg) => sg.causeLabel))];
      const activePrefs = env.mods.prefs ? env.mods.prefs.activeOf(no) : [];
      const bkt = env.mods.support ? env.mods.support.computeBkt(no) : null;
      const flow = env.mods.support ? env.mods.support.studentFlowState(no) : null;
      if (bkt) masteryVals.push(bkt.pct);

      if (entry.g) {
        const evalQ = (entry.g.correct || 0) + (entry.g.partial || 0) + (entry.g.wrong || 0) + (entry.g.blank || 0);
        totalEvalQ += evalQ;
        totalCorrectQ += entry.g.correct || 0;
        const hadMiss = (entry.g.wrong || 0) + (entry.g.partial || 0) + (entry.g.blank || 0) > 0;
        if (hadMiss) wrongStudentCount++;
        if (hadMiss && passedCtrl) recoveredAfterSupportCount++;
      }

      students.push({
        studentNo: no, name, status: entry.status,
        source: entry.sub ? entry.sub.source || 'app' : null,
        scorePct: entry.g ? entry.g.scorePct : null,
        scoreFinal: entry.g ? entry.g.scoreFinal : null,
        correct: entry.g ? entry.g.correct : null,
        wrong: entry.g ? entry.g.wrong : null,
        blank: entry.g ? entry.g.blank : null,
        partial: entry.g ? entry.g.partial : null,
        controlsPassed: stCtrls.filter((ct) => ct.controlResult === 'correct').length,
        controlsTotal: stCtrls.length,
        masteryPct: bkt ? bkt.pct : null,
        lastState: flow ? flow.label : (entry.status === 'done' ? 'Tamamladı' : entry.status === 'in_progress' ? 'Yarım kaldı' : 'Başlamadı'),
        causes, activePrefs,
      });

      let draft;
      if (entry.status === 'done') {
        if (passedCtrl) {
          draft = `${firstName}, "${c.title}" (${topicTitle}) ödevini tamamladı. Zorlandığı bir noktada aldığımız kısa desteğin ardından benzer bir soruyu kendi başına doğru çözdü. Evde konuyu kendi cümleleriyle anlatmasını isteyebilirsiniz.`;
        } else if (entry.g.scoreFinal && entry.g.scorePct >= 80) {
          draft = `${firstName}, "${c.title}" (${topicTitle}) ödevini başarıyla tamamladı. Konuyu büyük ölçüde kavramış görünüyor; emeğini takdir edebilirsiniz.`;
        } else if (!entry.g.scoreFinal) {
          draft = `${firstName}, "${c.title}" (${topicTitle}) ödevini teslim etti. Açık uçlu cevabını inceliyorum; değerlendirme tamamlandığında genel durum güncellenecektir.`;
        } else {
          draft = `${firstName}, "${c.title}" (${topicTitle}) ödevini tamamladı. Bazı kavramlarda biraz daha alıştırmaya ihtiyacı var; sınıfta kısa bir tekrar yapacağız. Evde baskı kurmadan gün içinde ne öğrendiğini sorabilirsiniz.`;
        }
      } else if (entry.status === 'in_progress') {
        draft = `${firstName}, "${c.title}" (${topicTitle}) ödevine başladı ama henüz teslim etmedi. Uygun bir zamanda sakin bir şekilde tamamlaması için hatırlatabilirsiniz.`;
      } else {
        draft = `${firstName}, "${c.title}" (${topicTitle}) ödevine henüz başlamadı. Birlikte uygun bir zaman ayırıp başlamasına destek olabilirsiniz.`;
      }
      parentNoteDrafts.push({ studentNo: no, name, text: draft });
    }

    const firstAttemptCorrectPct = totalEvalQ ? Math.round((totalCorrectQ / totalEvalQ) * 100) : null;
    const avgMasteryPct = h.avg(masteryVals);

    // Kural tabanlı "Sonraki ders için öneriler"
    const nextLessonTips = [];
    if (hardest.length) {
      const h0 = hardest[0];
      nextLessonTips.push(`En çok zorlanılan soruyu (“${h0.text.slice(0, 90)}${h0.text.length > 90 ? '…' : ''}”) sonraki dersin ilk 5 dakikasında sınıfla birlikte kısa bir örnekle tekrar edin.`);
    }
    const causeCounts = {};
    for (const rg of reasonGroups) causeCounts[rg.causeLabel] = (causeCounts[rg.causeLabel] || 0) + rg.students.length;
    const topCause = Object.entries(causeCounts).sort((a, b) => b[1] - a[1])[0];
    if (topCause) {
      nextLessonTips.push(`En sık görülen olası neden “${topCause[0]}” (${topCause[1]} öğrenci). Destek önerileri bölümünden gruba yönelik etkinliği onaylayabilirsiniz.`);
    }
    if (wrongStudentCount > 0 && recoveredAfterSupportCount > 0) {
      nextLessonTips.push(`İlk denemede zorlanan ${wrongStudentCount} öğrenciden ${recoveredAfterSupportCount} tanesi destek sonrası kontrol sorusunu kendi başına doğru çözdü; 3. gün kısa bir pekiştirme kalıcılığı güçlendirir.`);
    }
    if (pendingTotal > 0) {
      nextLessonTips.push(`${pendingTotal} açık uçlu cevap değerlendirme bekliyor; değerlendirme tamamlanınca sınıf ortalaması ve öğrenci kavrama tahmini güncellenir.`);
    }
    if (nos.length > doneCount) {
      nextLessonTips.push(`${nos.length - doneCount} öğrenci henüz ödevi teslim etmedi; tableti olmayanlar için yazdırılabilir kâğıt ödev çıktısı verebilirsiniz.`);
    }
    if (!nextLessonTips.length) {
      nextLessonTips.push('Sınıf bu ödevde dengeli ilerledi; bir sonraki derste derinleştirme sorusuyla yeni kazanıma geçebilirsiniz.');
    }

    return {
      content: h.meta(c),
      summary: {
        targeted: nos.length, done: doneCount,
        avgScorePct: h.avg(scores), avgDurationSec: h.avg(durs),
        pendingCount: pendingTotal, paperCount,
        firstAttemptCorrectPct, wrongStudentCount, recoveredAfterSupportCount, avgMasteryPct,
      },
      aiSummary: c.reportAiSummary || null,
      nextLessonTips,
      hardest, reasonGroups, controlComparison, reviewPlan, students, parentNoteDrafts,
      generatedAt: new Date().toISOString(),
    };
  }

  // Yerel Ollama durum ve yüklü model yoklaması (gerçekten yüklü modeli seçer)
  function checkOllama() {
    return new Promise((resolve) => {
      const preferred = process.env.OLLAMA_MODEL || 'qwen2.5:3b';
      let done = false;
      const fin = (available, model = preferred) => { if (!done) { done = true; clearTimeout(tm); resolve({ available, model }); } };
      const req = http.request({ host: '127.0.0.1', port: 11434, path: '/api/tags', method: 'GET' }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          if (res.statusCode !== 200) return fin(false);
          try {
            const j = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            const names = (j.models || []).map((x) => x.name || x.model).filter(Boolean);
            if (!names.length) return fin(false);
            const exact = names.find((n) => n === preferred || n.startsWith(preferred + ':'));
            const pick = exact
              || names.find((n) => /^qwen2\.5/i.test(n))
              || names.find((n) => /^(llama3|gemma|mistral)/i.test(n))
              || names[0];
            fin(true, pick);
          } catch { fin(false); }
        });
        res.on('error', () => fin(false));
      });
      const tm = setTimeout(() => { req.destroy(); fin(false); }, 1500);
      req.on('error', () => fin(false));
      req.end();
    });
  }

  // ---------- Yönlendirme ----------
  // ---------- Yapay zekâ ile soru: bankadan bilgi bul, modelle yeniden yaz, sıkı süz ----------
  let qBank = null;
  const trLow = (x) => String(x || '').toLocaleLowerCase('tr');
  function bankSets() {
    if (!qBank) {
      try { qBank = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'mufredat', 'soru-bankasi.json'), 'utf8')).setler || []; }
      catch { qBank = []; }
    }
    return qBank;
  }
  function findFacts(konu, sinif, ders, count) {
    const words = trLow(konu).split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 3).map((w) => w.slice(0, 5));
    if (!words.length) return [];
    const sets = bankSets();
    const pick = (filter) => {
      const scored = [];
      for (const st of sets.filter(filter)) {
        for (const q of st.sorular || []) {
          const hay = trLow([q.soru, q.dogru_cevap, q.aciklama, q.mufredat?.tema_veya_unite, q.mufredat?.ogrenme_ciktisi].join(' '));
          const score = words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0);
          if (score) scored.push({ score, st, q });
        }
      }
      return scored.sort((x, y) => y.score - x.score);
    };
    const dersOk = (st) => !ders || trLow(st.ders) === trLow(ders);
    let list = pick((st) => (!sinif || st.sinif === sinif) && dersOk(st));
    if (!list.length) list = pick(dersOk);
    const best = list.length ? list[0].score : 0;
    return list.filter((x) => x.score === best).slice(0, Math.max(count, 3)).map(({ st, q }) => ({
      id: q.id, sinif: st.sinif, ders: st.ders, soru: q.soru, cevap: q.dogru_cevap, aciklama: q.aciklama || '',
      code: q.mufredat?.kod || q.mufredat?.tema_kodu || '', outcome: q.mufredat?.ogrenme_ciktisi || '', theme: q.mufredat?.tema_veya_unite || '',
    }));
  }
  function qgenModel() {
    return new Promise((resolve) => {
      const want = process.env.OLLAMA_QGEN_MODEL;
      const req = require('http').get({ host: '127.0.0.1', port: 11434, path: '/api/tags', timeout: 2500 }, (r) => {
        const chunks = []; r.on('data', (c) => chunks.push(c));
        r.on('end', () => {
          try {
            const names = (JSON.parse(Buffer.concat(chunks).toString('utf8')).models || []).map((x) => x.name);
            resolve((want && names.includes(want) && want) || ['qwen2.5:14b', 'qwen2.5:7b'].find((n) => names.includes(n)) || null);
          } catch { resolve(null); }
        });
      });
      req.on('error', () => resolve(null)); req.on('timeout', () => { req.destroy(); resolve(null); });
    });
  }
  const PLACEHOLDER = /(^|\s)[a-d]\s*ş[ıi]?k|ş[ıi]kk?[ıi]$|^seçenek\s*\d|^cevap\s*\d|^\.\.\.$/i;
  function cleanQ(x, kind, zorluk, fact) {
    if (!x || typeof x !== 'object') return null;
    const clip = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
    const text = clip(x.soru ?? x.text, 500);
    if (text.length < 12 || PLACEHOLDER.test(text)) return null;
    // Türkçe dışı yazı (Çince, Kiril, Azerice ə vb.) sızdıysa at
    const ALIEN = /[\u0400-\u04FF\u0590-\u06FF\u3000-\u9FFF\uAC00-\uD7AFəƏ]/;
    const allText = [text, x.aciklama, x.explanation, ...(Array.isArray(x.siklar) ? x.siklar : []), ...(Array.isArray(x.options) ? x.options : [])].join(' ');
    if (ALIEN.test(allText)) return null;
    let explanation = clip(x.aciklama ?? x.explanation, 600);
    if (/^doğru cevap\s*:?\s*[a-d]\b/i.test(explanation)) explanation = '';
    if (!explanation && fact?.aciklama) explanation = fact.aciklama;
    const q = { text, difficulty: zorluk, ...(explanation ? { explanation } : {}) };
    if (fact?.code || fact?.outcome) q.curriculum = { ...(fact.code ? { code: fact.code } : {}), ...(fact.theme ? { theme: fact.theme } : {}), ...(fact.outcome ? { outcome: fact.outcome } : {}) };
    if (kind === 'tf') {
      const a = x.dogru ?? x.answer;
      const ans = a === true || /^(true|doğru|evet)$/i.test(String(a)) ? true : a === false || /^(false|yanlış|hayır)$/i.test(String(a)) ? false : null;
      if (ans === null || /\?\s*$/.test(text)) return null; // doğru-yanlış bir yargı cümlesi olmalı
      Object.assign(q, { type: 'tf', answer: ans });
    } else {
      const opts = (Array.isArray(x.siklar) ? x.siklar : Array.isArray(x.options) ? x.options : [])
        .map((o) => clip(String(o ?? ''), 200).replace(/^[A-Da-d][).:-]\s*/, '')).filter(Boolean).slice(0, 4);
      if (opts.length < 3 || opts.some((o) => PLACEHOLDER.test(o))) return null;
      if (new Set(opts.map(trLow)).size !== opts.length) return null;
      const ans = Number(x.dogru ?? x.answer);
      if (!Number.isInteger(ans) || ans < 0 || ans >= opts.length) return null;
      Object.assign(q, { type: 'mc', options: opts, answer: ans });
    }
    const v = h.parseQuestion(q, 0);
    return v.error ? null : { ...v.q, id: undefined, aiSuggested: true, source: fact ? fact.id : null };
  }
  // Doğru şık, bankadaki doğru cevapla örtüşmeli (başka bir şık daha iyi örtüşüyorsa anahtar yanlıştır).
  function keyMatchesFact(q, fact) {
    if (q.type !== 'mc' || !fact?.cevap) return true;
    const fw = trLow(fact.cevap).split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 3).map((w) => w.slice(0, 5));
    if (!fw.length) return true;
    const sc = q.options.map((o) => { const t = trLow(o); return fw.filter((w) => t.includes(w)).length; });
    const best = Math.max(...sc);
    return best === 0 || sc[q.answer] === best;
  }
  // Model soruyu anahtarı görmeden çözer; cevabı anahtarla uyuşmazsa soru atılır.
  async function selfCheck(q, model, gen) {
    const L = ['A', 'B', 'C', 'D'];
    const prompt = q.type === 'tf'
      ? `Şu cümle doğru mu yanlış mı? Bilimsel bilgiye göre karar ver.\nCümle: ${q.text}\nYalnız JSON ver: {"cevap": true} ya da {"cevap": false}`
      : `Şu çoktan seçmeli sorunun doğru cevabını bul.\nSoru: ${q.text}\n${q.options.map((o, k) => `${L[k]}) ${o}`).join('\n')}\nYalnız JSON ver: {"cevap": "A"} gibi, tek harf.`;
    const r = await gen(prompt, { model: model || undefined, format: 'json', numPredict: 30, timeoutMs: 60000, temperature: 0 });
    if (!r) return true; // denetim yapılamadıysa öğretmen kontrolüne bırak
    let a; try { a = JSON.parse(r.text).cevap; } catch { return true; }
    if (q.type === 'tf') return (a === true || /^(true|doğru)$/i.test(String(a))) === q.answer;
    return String(a || '').trim().toUpperCase().charAt(0) === L[q.answer];
  }
  const ZORLAR = ['kolay', 'orta', 'zor'];
  const STOP = new Set(['sınıf', 'dersi', 'dersinde', 'bilimleri', 'hangi', 'nedir', 'neden', 'nasıl', 'olur', 'olan', 'için', 'ile', 'bir', 'temel', 'aşağıdaki', 'hangisi', 'hangisidir']);
  const tokSet = (t) => new Set(trLow(t).split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 3 && !STOP.has(w)).map((w) => w.slice(0, 5)));
  const nearDup = (toks, seen) => [...seen].some((o) => { const inter = [...toks].filter((w) => o.has(w)).length; return inter >= 2 && inter / Math.max(1, Math.min(toks.size, o.size)) >= 0.6; });
  // kind: 'mc' | 'tf' | 'mix'; zorluk: 'kolay' | 'orta' | 'zor' | 'karisik'
  // outcomes: [{ code, text, theme }] müfredat kazanımları (sırayla dolaşılır); avoid: zaten seçili soru metinleri
  async function generateQuestions({ konu, sinif, ders, count, kind, zorluk, facts = [], outcomes = [], avoid = [], allowUngrounded = false }) {
    const model = await qgenModel();
    const gen = env.mods.support.ollamaGenerate;
    const kim = `${sinif ? `${sinif}. sınıf` : 'ilkokul ya da ortaokul'}${ders ? ` ${ders}` : ''} öğrencisi`;
    const written = [...avoid];
    const usedFacts = new Set(); const skippedOutcomes = new Set();
    const questions = []; const seen = avoid.map(tokSet); let dropped = 0; let any = false; const why = { bicim: 0, benzer: 0, anahtar: 0, denetim: 0 };
    const tries = count * 3 + 2;
    for (let i = 0; i < tries && questions.length < count; i++) {
      const k = questions.length;
      const qKind = kind === 'mix' ? (k % 3 === 2 ? 'tf' : 'mc') : kind;
      const qZor = zorluk === 'karisik' ? ZORLAR[k % 3] : zorluk;
      const oc = outcomes.length ? outcomes[i % outcomes.length] : null;
      // kazanıma uyan bilgi: aynı ünite + kazanım metniyle kelime örtüşmesi
      const ocToks = oc ? tokSet(oc.text) : null;
      const ocFacts = oc ? facts.filter((f) => f.code && oc.code && (oc.code.startsWith(f.code) || f.code.startsWith(oc.code.split('.').slice(0, 3).join('.') + '.'))
        && [...tokSet(`${f.soru} ${f.cevap} ${f.aciklama} ${f.outcome}`)].some((w) => ocToks.has(w))) : facts;
      const pool = ocFacts.length ? ocFacts : (oc ? [] : facts);
      // her bilgi bir kez kullanılır; sonra model aynı kazanımdan ders kitabı bilgisiyle farklı bir şey sorar
      const fresh = pool.filter((f) => !usedFacts.has(f.id));
      const fact = fresh.length ? fresh[0] : (pool.length ? pool[i % pool.length] : null);
      const reused = !!fact && usedFacts.has(fact.id);
      if (fact) usedFacts.add(fact.id);
      if (oc && !fact && !allowUngrounded) { skippedOutcomes.add(oc.code); if (skippedOutcomes.size >= outcomes.length && !facts.length) break; continue; }
      const ornek = qKind === 'tf'
        ? '{"soru":"Bitkiler besinlerini fotosentez ile üretir.","dogru":true,"aciklama":"Bitkiler ışık enerjisiyle fotosentez yaparak besin üretir."}'
        : '{"soru":"Bitkiler besinlerini hangi olayla üretir?","siklar":["Fotosentez","Solunum","Terleme","Sindirim"],"dogru":0,"aciklama":"Bitkiler ışık enerjisiyle fotosentez yaparak besin üretir."}';
      const konuAd = oc?.theme || konu;
      const bilgi = [
        oc ? `Müfredat kazanımı (soru bunu ölçsün): ${oc.code} ${oc.text}` : '',
        fact ? `Şu doğru bilgiye dayan (bilgi dışına çıkma): ${fact.soru} Cevap: ${fact.cevap}. ${fact.aciklama}` : '',
        reused ? 'Bu bilgiyi başka bir açıdan sor: günlük hayattan bir örnek, ters soru ("…olmasaydı ne olurdu?") ya da sonucunu sor. Önceki sorularla aynı soruyu sorma.' : '',
        !oc && !fact ? `"${konu}" konusunda emin olduğun, ders kitabında geçen temel bir bilgiyi sor.` : '',
        oc && !fact ? 'Yalnız ders kitabında geçen, kesin doğru bilgileri kullan. Emin olmadığın bir bilgi yazma.' : '',
        written.length ? `Şu sorular zaten var, bunlardan FARKLI bir bilgiyi ya da farklı bir durumu sor:\n${written.slice(-6).map((t) => `- ${t}`).join('\n')}` : '',
      ].filter(Boolean).join('\n');
      const zorTarif = { kolay: 'kolay (tek adımlı, temel bilgi)', orta: 'orta (bilgiyi bir örneğe uygulama)', zor: 'zor (iki adımlı düşünme ya da yorum)' }[qZor];
      const prompt = `Sen deneyimli bir Türk öğretmensin. Bir ${kim} için "${konuAd}" konusunda 1 adet ${zorTarif} düzeyde ${qKind === 'tf' ? 'doğru-yanlış' : 'çoktan seçmeli'} soru yaz.
${bilgi}
Kurallar:
- Türkçe, kısa ve çocuğun anlayacağı cümleler kullan. Bilgiyi aynen kopyalama, farklı biçimde sor.
- Soruda sınıf ya da ders adı geçmesin ("8. sınıf Fen dersinde" gibi yazma).
${qKind === 'tf' ? '- "soru" bir yargı cümlesi olsun (soru işareti yok); "dogru" alanı true ya da false olsun.' : '- 4 şık yaz. Şıklar gerçek, kısa cevaplar olsun. Yalnız biri doğru olsun; diğerleri inandırıcı ama kesinlikle yanlış olsun.\n- "dogru" doğru şıkkın sırasıdır (0, 1, 2 ya da 3).'}
- "aciklama" doğru cevabın nedenini tek cümleyle söylesin.
Biçim örneği (başka konudan, kopyalama):
${ornek}
Yalnız JSON ver.`;
      // eslint-disable-next-line no-await-in-loop
      const r = await gen(prompt, { model: model || undefined, format: 'json', numPredict: 400, timeoutMs: 90000, temperature: Math.min(0.9, 0.5 + 0.1 * (i - questions.length)), maxChars: 6000 });
      if (!r) { if (!any) return null; break; }
      any = true;
      let x = null; try { x = JSON.parse(r.text); } catch { x = null; }
      if (x && Array.isArray(x.sorular)) x = x.sorular[0];
      const q = cleanQ(x, qKind, qZor, fact || (oc ? { code: oc.code, theme: oc.theme, outcome: oc.text } : null));
      const keyText = q ? (q.type === 'mc' ? `${q.text} ${q.options[q.answer]}` : `${q.text} ${q.answer ? 'doğru' : 'yanlış'}`) : '';
      const toks = q ? tokSet(keyText) : null;
      if (q) written.push(q.text);
      if (!q) { dropped++; why.bicim++; continue; }
      if (nearDup(toks, seen)) { dropped++; why.benzer++; continue; }
      if (!keyMatchesFact(q, fact)) { dropped++; why.anahtar++; continue; }
      // eslint-disable-next-line no-await-in-loop
      if (!(await selfCheck(q, model, gen))) { dropped++; why.denetim++; continue; }
      if (oc) q.curriculum = { code: oc.code, ...(oc.theme ? { theme: oc.theme } : {}), outcome: oc.text };
      if (!fact) q.ungrounded = true;
      seen.push(toks); questions.push(q);
    }
    return { questions, dropped, why, skippedOutcomes: [...skippedOutcomes], model: model || 'varsayılan', grounded: facts.length > 0 || outcomes.length > 0,
      sources: facts.slice(0, 5).map((f) => ({ id: f.id, sinif: f.sinif, ders: f.ders, outcome: f.outcome || f.theme || '' })) };
  }


  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    let m;

    if (pathname === '/api/student/progress') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      if (method !== 'GET') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      return ok(200, studentProgress(s.acc.studentNo));
    }

    // Yapay zekâ ile soru önerisi (yerel Ollama). Bilgiyi müfredat soru bankasından alır (doğruluk için),
    // modeli yalnız soruyu yeniden yazmak için kullanır. Öğretmen önerileri düzenleyiciye alır, kontrol edip kaydeder.
    if (pathname === '/api/teacher/ai/questions') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      if (!env.mods.support?.ollamaGenerate) return no(503, 'ai_unavailable', 'Yerel yapay zekâ kapalı.');
      const clip = (v, n) => (typeof v === 'string' ? v.replace(/[\r\n"]+/g, ' ').trim().slice(0, n) : '');
      const konu = clip(b.topic, 120);
      if (konu.length < 2) return no(400, 'bad_request', 'Konu yazın.');
      const sinif = /^[1-8]$/.test(String(b.grade)) ? String(b.grade) : '';
      const ders = clip(b.subject, 60);
      const count = Math.min(5, Math.max(1, Number.parseInt(b.count, 10) || 3));
      const kind = b.kind === 'tf' ? 'tf' : 'mc';
      const zorluk = ['kolay', 'orta', 'zor'].includes(b.difficulty) ? b.difficulty : 'orta';
      const facts = findFacts(konu, sinif, ders, count);
      generateQuestions({ konu, sinif, ders, count, kind, zorluk, facts }).then((out) => {
        if (!out) return no(503, 'ai_unavailable', 'Yapay zekâ şu an cevap vermedi. Biraz sonra tekrar deneyin.');
        if (!out.questions.length) return no(502, 'ai_bad_output', 'Yapay zekâ kullanılabilir soru üretemedi. Konuyu müfredattaki adıyla yazıp tekrar deneyin.');
        return ok(200, out);
      }).catch(() => no(503, 'ai_unavailable', 'Yapay zekâ şu an cevap vermedi. Biraz sonra tekrar deneyin.'));
      return true;
    }

    // Test sihirbazı: müfredat kazanımı + zorluk + soru sayısı → önce soru bankası, eksiği yapay zekâ
    if (pathname === '/api/teacher/tests/build') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const cur = env.mods.curriculum;
      if (!cur) return no(503, 'unavailable', 'Müfredat yüklenemedi.');
      const sinif = /^([1-9]|1[0-2])$/.test(String(b.sinif)) ? String(b.sinif) : '';
      const ders = typeof b.ders === 'string' ? b.ders.trim().slice(0, 80) : '';
      if (!sinif || !ders) return no(400, 'bad_request', 'Sınıf ve ders seçin.');
      const outcomes = (Array.isArray(b.outcomes) ? b.outcomes : []).slice(0, 40)
        .filter((o) => o && typeof o.code === 'string' && typeof o.text === 'string')
        .map((o) => ({ code: o.code.trim().slice(0, 40), text: o.text.trim().slice(0, 300), theme: typeof o.theme === 'string' ? o.theme.trim().slice(0, 160) : '' }));
      const themes = (Array.isArray(b.themes) ? b.themes : []).filter((t) => typeof t === 'string').map((t) => t.trim().slice(0, 160)).slice(0, 20);
      if (!outcomes.length && !themes.length) return no(400, 'bad_request', 'En az bir ünite ya da kazanım seçin.');
      const zorluk = ['kolay', 'orta', 'zor', 'karisik'].includes(b.zorluk) ? b.zorluk : 'orta';
      const kind = ['mc', 'tf', 'mix'].includes(b.kind) ? b.kind : 'mc';
      const count = Math.min(20, Math.max(1, Number.parseInt(b.count, 10) || 10));
      const useAi = b.useAi !== false;
      const useBank = b.useBank !== false;
      const avoid = (Array.isArray(b.avoid) ? b.avoid : []).filter((x) => typeof x === 'string').map((x) => x.slice(0, 500)).slice(0, 40);
      const avoidSet = new Set(avoid.map(trLow));

      // 1) soru bankası
      const prefixes = [...new Set(outcomes.map((o) => o.code.split('.').filter(Boolean).slice(0, 3).join('.') + '.'))];
      const themeWords = themes.flatMap((t) => trLow(t).replace(/^(ünite|tema)\s*\d+\s*[:.]?\s*|^\d+\.\s*tema\s*/i, '').split(/[^a-zçğıöşü0-9]+/i).filter((w) => w.length >= 4).map((w) => w.slice(0, 5)));
      const bank = cur.loadBank();
      const pool = []; const facts = [];
      for (const st of bank.setler.filter((x) => String(x.sinif) === sinif && trLow(x.ders) === trLow(ders))) {
        st.sorular.forEach((bq, idx) => {
          const local = cur.bankQuestionToLocal(bq, idx);
          const code = local.curriculum?.code || '';
          const hay = trLow(`${local.text} ${local.curriculum?.theme || ''} ${local.curriculum?.outcome || ''}`);
          const hit = (code && prefixes.some((p) => code.startsWith(p) || p.startsWith(code))) || (themeWords.length && themeWords.some((w) => hay.includes(w)));
          if (!hit) return;
          facts.push({ id: bq.id, sinif, ders, soru: bq.soru, cevap: bq.dogru_cevap, aciklama: bq.aciklama || '', code, outcome: bq.mufredat?.ogrenme_ciktisi || '', theme: bq.mufredat?.tema_veya_unite || '' });
          if (kind === 'mc' && local.type !== 'mc') return;
          if (kind === 'tf' && local.type !== 'tf') return;
          if (zorluk !== 'karisik' && local.difficulty && local.difficulty !== zorluk) return;
          if (!useBank || avoidSet.has(trLow(local.text))) return;
          pool.push(local);
        });
      }
      const fromBank = pool.slice(0, count).map((q) => ({ ...q, source: 'bank' }));
      const need = count - fromBank.length;
      const done = (ai) => ok(200, {
        questions: [...fromBank, ...((ai && ai.questions) || []).map((q) => ({ ...q, source: 'ai' }))],
        wanted: count, fromBank: fromBank.length, fromAi: ai ? ai.questions.length : 0, dropped: ai ? ai.dropped : 0, why: ai ? ai.why : null, noSource: ai ? ai.skippedOutcomes : [],
        aiUsed: !!ai, aiError: ai === null ? 'Yapay zekâ cevap vermedi.' : '', model: ai?.model || null,
      });
      if (!need || !useAi || !env.mods.support?.ollamaGenerate) return done(false), true;
      const plan = outcomes.length ? outcomes : themes.map((t) => ({ code: '', text: t, theme: t }));
      generateQuestions({ konu: themes[0] || outcomes[0]?.theme || ders, sinif, ders, count: Math.min(need, 12), kind, zorluk,
        facts, outcomes: plan.filter((o) => o.code), allowUngrounded: b.allowUngrounded === true, avoid: [...avoid, ...fromBank.map((q) => (q.type === 'mc' ? `${q.text} ${q.options[q.answer]}` : q.text))] }).then((ai) => done(ai))
        .catch(() => done(null));
      return true;
    }

    if (pathname === '/api/teacher/ai-status' && method === 'GET') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      checkOllama().then((r) => sendJson(res, 200, r));
      return true;
    }

    if ((m = pathname.match(/^\/api\/teacher\/contents\/([\w-]{1,40})\/(report|print|paper)(?:\/(ai-summary))?$/))) {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      const c = h.content(m[1]);
      const action = m[2];
      const subAction = m[3];

      if (action === 'report' && subAction === 'ai-summary') {
        if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
        if (!c || c.type !== 'assignment' || c.status === 'draft') return no(404, 'not_found', 'Gönderilmiş ödev bulunamadı.');
        if (!env.mods.support?.ollamaGenerate) return no(503, 'ai_unavailable', 'Yerel yapay zekâ kapalı.');
        const rep = buildReport(c);
        // Prompt'a ASLA öğrenci adı ya da numarası girmez; yalnız toplu sınıf istatistikleri gider.
        const prompt = [
          'Sen bir ortaokul öğretmenine ödev sonu özeti yazan asistansın.',
          'Yalnızca aşağıdaki anonim sınıf istatistiklerine dayanarak doğal, akıcı ve hatasız Türkçe ile tek paragrafta 3 kısa cümle yaz.',
          'Öğrenci adı kullanma, teşhis koyma, başlık veya madde işareti ekleme, yeni bilgi uydurma.',
          '',
          `Ödev: ${rep.content.title} (${rep.content.topic || 'Genel'})`,
          `Teslim: ${rep.summary.done} / ${rep.summary.targeted} öğrenci, ilk deneme doğruluğu: %${rep.summary.firstAttemptCorrectPct ?? 0}, ort. kavrama: %${rep.summary.avgMasteryPct ?? 0}`,
          `Destekten sonra kendi başına çözen: ${rep.summary.recoveredAfterSupportCount} / ${rep.summary.wrongStudentCount}`,
          rep.hardest.length ? `En çok zorlanılan soru: ${rep.hardest[0].text} (zorlanma %${Math.round(rep.hardest[0].missRate * 100)})` : 'Belirgin zorlanılan soru yok.',
          rep.reasonGroups.length ? `Olası neden grupları: ${rep.reasonGroups.map((g) => `${g.causeLabel} (${g.students.length} öğrenci)`).join(', ')}` : 'Destek grubu oluşmadı.',
        ].join('\n');
        env.mods.support.ollamaGenerate(prompt).then((r) => {
          if (!r) return err(res, 503, 'ai_unavailable', 'Yerel yapay zekâ kapalı.');
          c.reportAiSummary = { text: r.text, model: r.model, generatedAt: new Date().toISOString() };
          saveDb();
          sendJson(res, 200, { ok: true, aiSummary: c.reportAiSummary });
        });
        return true;
      }

      if (action === 'report' && !subAction) {
        if (method !== 'GET') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
        if (!c || c.type !== 'assignment' || c.status === 'draft') return no(404, 'not_found', 'Gönderilmiş ödev bulunamadı.');
        return ok(200, buildReport(c));
      }

      if (action === 'print' && !subAction) {
        if (method !== 'GET') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
        if (!c || c.type !== 'assignment') return no(404, 'not_found', 'Yazdırılacak ödev bulunamadı.');
        const questions = c.assignment.questions.map((q, i) => {
          const t = h.qType(q);
          const base = { id: q.id, type: t, n: i + 1, text: q.text, curriculum: q.curriculum || null };
          if (t === 'mc') base.options = q.options;
          else if (t === 'match') {
            const mo = printMatchOrder(c.id, q);
            base.left = mo.left;
            base.right = mo.right;
          } else if (t === 'order') {
            base.items = printOrderOrder(c.id, q).items;
          } else if (t === 'open') {
            const maxLen = q.maxLen || h.LIMITS.openDefault;
            base.maxLen = maxLen;
            base.lines = Math.max(4, Math.min(12, Math.ceil(maxLen / 90)));
          }
          return base;
        });
        const glossary = env.mods.glossary ? env.mods.glossary.forTopics([c.topicId]) : [];
        const vid = db.contents.find((v) => v.type === 'video' && v.topicId === c.topicId && Array.isArray(v.video?.steps) && v.video.steps.length);
        const studySteps = vid ? vid.video.steps.map((st) => ({ title: st.title, text: st.text })) : [];
        return ok(200, {
          content: { id: c.id, title: c.title, topic: h.topicTitle(c.topicId), topicId: c.topicId, dueAt: c.dueAt || null },
          studySteps, questions, glossary,
        });
      }

      if (action === 'paper' && !subAction) {
        if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
        if (!c || c.type !== 'assignment' || c.status === 'draft') return no(404, 'not_found', 'Gönderilmiş ödev bulunamadı.');
        const sn = String(b.studentNo || '');
        if (!h.student(sn) || !h.isTargeted(c, sn)) return no(404, 'not_found', 'Öğrenci bu ödevin hedefinde değil.');
        const a = b.answers;
        if (!a || typeof a !== 'object' || Array.isArray(a)) return no(400, 'bad_request', 'Cevaplar eksik.');
        const existing = h.subOf(c.id, sn);
        if (existing && existing.submittedAt) {
          if (existing.source !== 'paper') {
            return no(409, 'app_submission', 'Öğrenci bu ödevi tabletten teslim etti; kâğıttan üzerine yazılamaz.');
          }
          if (!b.overwrite) {
            return no(409, 'already_submitted', 'Bu öğrencinin kâğıt cevabı zaten girilmiş.');
          }
        }
        const answers = {};
        for (const q of c.assignment.questions) {
          const p = parsePaperAnswer(c.id, q, a[q.id]);
          if (p.error) return no(400, 'bad_request', p.error);
          answers[q.id] = p.value;
        }
        const now = h.nowIso();
        let sub = existing;
        if (sub) {
          sub.source = 'paper';
          sub.startedAt = null;
          sub.submittedAt = now;
          sub.answers = answers;
          delete sub.grades;
          delete sub.reasons;
        } else {
          sub = { contentId: c.id, studentNo: sn, source: 'paper', startedAt: null, submittedAt: now, answers };
          db.submissions.push(sub);
        }
        saveDb();
        const g = h.grade(c, sub);
        return ok(200, { ok: true, source: 'paper', durationSec: null, ...h.scoreSummary(g) });
      }
    }

    return false;
  }

  return { handle, studentProgress, buildReport, printMatchOrder, checkOllama, RESULT_TR, qgenModel };
}

module.exports = { createReports };
