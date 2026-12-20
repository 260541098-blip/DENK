// Sözleşme 2: Sınıfım, ödev/video içerikleri, veli paneli.
// Hazır animasyonlu konu anlatımları (public/anlatim). public/js/anlatim-katalog.js ile aynı liste.
const ANIM_IDS = ['VID-ORT-FEN-5', 'VID-ILK-FEN-3', 'VID-ORT-MAT-7', 'VID-ILK-MAT-2'];
// Temel kural: öğretmen göndermeden (status "sent") hiçbir içerik öğrenciye gitmez.
'use strict';
const crypto = require('node:crypto');

const LIMITS = { title: 120, topic: 80, qText: 500, option: 200, questions: 30, note: 1000, videoNote: 500,
  pairsMin: 2, pairsMax: 6, orderMin: 2, orderMax: 8, fillMax: 200, openMin: 50, openMax: 2000, openDefault: 1000, sample: 2000, feedback: 500, explanation: 600 };

// hooks: Sözleşme 4 modüllerinin mevcut yanıtlara alan eklemesi için (server.js doldurur)
function createClassroom({ db, saveDb, err, sendJson, currentSession, media, hooks = {} }) {
  for (const k of ['topics', 'contents', 'submissions', 'videoViews', 'parents', 'notes']) db[k] ||= [];

  const nowIso = () => new Date().toISOString();
  const newId = (p) => p + crypto.randomBytes(5).toString('hex');
  const student = (no) => db.students.find((s) => s.studentNo === no) || null;
  const fullName = (s) => `${s.name} ${s.surname}`.trim();
  const topicTitle = (id) => (db.topics.find((t) => t.id === id) || {}).title || '';
  const content = (id) => db.contents.find((c) => c.id === id) || null;
  const isTargeted = (c, no) => c.targets === 'all' || (Array.isArray(c.targets) && c.targets.includes(no));
  const targetNos = (c) => db.students.map((s) => s.studentNo).filter((no) => isTargeted(c, no));
  const visibleTo = (c, no) => c.status === 'sent' && isTargeted(c, no);
  const subOf = (cid, no) => db.submissions.find((s) => s.contentId === cid && s.studentNo === no) || null;
  const viewOf = (cid, no) => db.videoViews.find((v) => v.contentId === cid && v.studentNo === no) || null;
  const durationSec = (s) => (s && s.startedAt && s.submittedAt
    ? Math.max(0, Math.round((Date.parse(s.submittedAt) - Date.parse(s.startedAt)) / 1000)) : null);
  const mediaName = (c) => (c.type === 'video' && c.video && c.video.file ? c.video.file.replace(/^media\//, '') : null);
  const mediaSrc = (c) => { const n = mediaName(c); return n ? '/media/' + n : null; };
  const avg = (a) => { a = a.filter((x) => typeof x === 'number'); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null; };
  const bySentDesc = (a, b) => String(b.sentAt || b.createdAt).localeCompare(String(a.sentAt || a.createdAt));

  // ---------- Soru türleri (Sözleşme 3 + 2026 MEB 6 soru türü) ----------
  // Türü olmayan eski sorular "mc" sayılır. Desteklenenler: mc (3–4 şık), tf, match, fill, order, open.
  const qType = (q) => q.type || 'mc';
  const POINTS = { correct: 1, partial: 0.5, wrong: 0 };
  const normKey = (x) => String(x ?? '').trim().toLocaleLowerCase('tr');
  // Eşleştirme / sıralama kimlikleri: sunucu sırrıyla HMAC; öğrenciye özel, sıradan doğru eşleşme çıkarılamaz.
  if (typeof db.matchKey !== 'string' || db.matchKey.length < 32) { db.matchKey = crypto.randomBytes(32).toString('hex'); saveDb(); }
  const hid = (cid, qid, no, tag) => crypto.createHmac('sha256', db.matchKey).update(`${cid}|${qid}|${no}|${tag}`).digest('hex');

  // Eşleştirmede tekrarlı sağ etiketler (sınıflandırma) desteklenir: sağ seçenekler tekilleştirilir.
  function uniqueRights(q) {
    const out = [];
    const seen = new Map();
    for (const p of q.pairs) {
      const k = normKey(p.right);
      if (!seen.has(k)) { seen.set(k, out.length); out.push(p.right); }
    }
    return out;
  }
  function correctRightIdx(q, leftIdx) {
    const ur = uniqueRights(q);
    const target = normKey(q.pairs[leftIdx]?.right);
    return ur.findIndex((r) => normKey(r) === target);
  }
  function matchView(cid, q, no) {
    const ur = uniqueRights(q);
    const leftIds = q.pairs.map((_, i) => 'L' + hid(cid, q.id, no, 'L' + i).slice(0, 10));
    const rightIds = ur.map((_, i) => 'R' + hid(cid, q.id, no, 'R' + i).slice(0, 10));
    const order = [...Array(ur.length).keys()].sort((a, b) => hid(cid, q.id, no, 'S' + a).localeCompare(hid(cid, q.id, no, 'S' + b)));
    return {
      leftIds, rightIds, uniqueRights: ur,
      left: q.pairs.map((p, i) => ({ id: leftIds[i], text: p.left })),
      right: order.map((i) => ({ id: rightIds[i], text: ur[i] })),
    };
  }
  // Sıralama sorusu görünümü: deterministik karışık öğeler
  function orderView(cid, q, no) {
    const n = q.items.length;
    const itemIds = q.items.map((_, i) => 'O' + hid(cid, q.id, no, 'O' + i).slice(0, 10));
    const order = [...Array(n).keys()].sort((a, b) => hid(cid, q.id, no, 'SO' + a).localeCompare(hid(cid, q.id, no, 'SO' + b)));
    return {
      itemIds,
      items: order.map((i) => ({ id: itemIds[i], text: q.items[i] })),
    };
  }
  // Teslimden önce öğrenciye giden güvenli soru gövdesi (cevap / eşleşme / sıralama / açıklama / örnek cevap YOK)
  function safeQuestion(cid, q, no) {
    const t = qType(q);
    const o = { id: q.id, type: t, text: q.text };
    if (q.difficulty) o.difficulty = q.difficulty;
    if (q.curriculum) o.curriculum = q.curriculum;
    if (t === 'mc') o.options = q.options;
    else if (t === 'match') { const v = matchView(cid, q, no); o.left = v.left; o.right = v.right; }
    else if (t === 'order') { const v = orderView(cid, q, no); o.items = v.items; }
    else if (t === 'open') o.maxLen = q.maxLen || LIMITS.openDefault;
    return o;
  }
  // Teslim sonrası öğrenci görünümü: güvenli gövde + doğru cevap + varsa açıklama
  function revealedQuestion(cid, q, no) {
    const o = safeQuestion(cid, q, no);
    const t = o.type;
    if (q.explanation) o.explanation = q.explanation;
    if (t === 'mc' || t === 'tf') o.answer = q.answer;
    else if (t === 'fill') { o.answer = q.answer; o.accepted = q.accepted || [q.answer]; }
    else if (t === 'match') {
      const v = matchView(cid, q, no);
      o.pairs = q.pairs.map((p) => ({ left: p.left, right: p.right }));
      o.answerMap = Object.fromEntries(v.leftIds.map((id, i) => [id, v.rightIds[correctRightIdx(q, i)]]));
    } else if (t === 'order') {
      const v = orderView(cid, q, no);
      o.correctOrder = q.items.slice();
      o.answerIds = v.itemIds.slice();
    } // open: öğretmenin örnek cevabı / anahtar kelimeleri öğrenciye hiçbir zaman gönderilmez
    return o;
  }
  // Kayıtlı eşleştirme cevabı: {solIndeks: tekilSagIndeksi}; boş/eksik = boş
  const matchEntries = (v) => (v && typeof v === 'object' && !Array.isArray(v)
    ? Object.entries(v).filter(([, r]) => Number.isInteger(r)) : []);

  // Tek soru puanı → {result, points}; points=null → değerlendirme bekliyor
  function scoreOne(q, v, gr) {
    switch (qType(q)) {
      case 'tf':
        return typeof v !== 'boolean' ? { result: 'blank', points: 0 } : v === q.answer ? { result: 'correct', points: 1 } : { result: 'wrong', points: 0 };
      case 'fill': {
        if (typeof v !== 'string' || !v.trim()) return { result: 'blank', points: 0 };
        const norm = normKey(v);
        const acc = Array.isArray(q.accepted) && q.accepted.length ? q.accepted : [q.answer];
        return acc.some((a) => normKey(a) === norm) ? { result: 'correct', points: 1 } : { result: 'wrong', points: 0 };
      }
      case 'match': {
        const e = matchEntries(v);
        if (!e.length) return { result: 'blank', points: 0 };
        const right = e.filter(([l, r]) => correctRightIdx(q, Number(l)) === r).length;
        const n = q.pairs.length;
        if (right === n) return { result: 'correct', points: 1 };
        if (right === 0) return { result: 'wrong', points: 0 };
        return { result: 'partial', points: right / n };
      }
      case 'order': {
        if (!Array.isArray(v) || !v.some((x) => Number.isInteger(x))) return { result: 'blank', points: 0 };
        const n = q.items.length;
        let right = 0;
        for (let i = 0; i < n; i++) if (v[i] === i) right++;
        if (right === n) return { result: 'correct', points: 1 };
        if (right === 0) return { result: 'wrong', points: 0 };
        return { result: 'partial', points: right / n };
      }
      case 'open': {
        if (typeof v !== 'string' || !v.trim()) return { result: 'blank', points: 0 };
        if (gr && POINTS[gr.result] !== undefined) return { result: gr.result, points: POINTS[gr.result] };
        return { result: 'pending', points: null };
      }
      default:
        return !Number.isInteger(v) ? { result: 'blank', points: 0 } : v === q.answer ? { result: 'correct', points: 1 } : { result: 'wrong', points: 0 };
    }
  }

  // Öğretmen görünümü için okunabilir given/answer
  function readable(q, v, gr, sc) {
    const t = qType(q);
    const o = { qid: q.id, type: t, text: q.text };
    if (q.difficulty) o.difficulty = q.difficulty;
    if (q.curriculum) o.curriculum = q.curriculum;
    if (q.explanation) o.explanation = q.explanation;
    if (t === 'mc') Object.assign(o, { options: q.options, given: Number.isInteger(v) ? v : null, answer: q.answer });
    else if (t === 'tf') Object.assign(o, { given: typeof v === 'boolean' ? v : null, answer: q.answer });
    else if (t === 'fill') Object.assign(o, { given: typeof v === 'string' && v.trim() ? v : null, answer: q.answer, accepted: q.accepted || [q.answer] });
    else if (t === 'match') {
      const ur = uniqueRights(q);
      const map = new Map(matchEntries(v).map(([l, r]) => [Number(l), r]));
      o.given = q.pairs.map((p, i) => {
        const r = map.has(i) ? map.get(i) : null;
        const okMatch = r !== null && r === correctRightIdx(q, i);
        return { left: p.left, givenRight: r === null || ur[r] === undefined ? null : ur[r], correctRight: p.right, ok: okMatch };
      });
      o.answer = q.pairs.map((p) => ({ left: p.left, right: p.right }));
      o.correctPairs = o.given.filter((x) => x.ok).length;
      o.totalPairs = q.pairs.length;
    } else if (t === 'order') {
      const hasAny = Array.isArray(v) && v.some((x) => Number.isInteger(x));
      o.given = hasAny ? q.items.map((_, i) => (Number.isInteger(v[i]) && q.items[v[i]] !== undefined ? q.items[v[i]] : null)) : null;
      o.answer = q.items.slice();
    } else if (t === 'open') {
      Object.assign(o, { given: typeof v === 'string' && v.trim() ? v : null, answer: q.sample || null, keywords: q.keywords || null, maxLen: q.maxLen || LIMITS.openDefault });
      o.feedback = gr && gr.feedback ? gr.feedback : null;
      o.gradedAt = gr && gr.gradedAt ? gr.gradedAt : null;
    }
    o.result = sc.result;
    o.points = sc.points === null ? null : Math.round(sc.points * 100) / 100;
    return o;
  }

  function grade(c, s) {
    const qs = c.assignment.questions;
    const cnt = { correct: 0, partial: 0, wrong: 0, blank: 0, pending: 0 };
    let sum = 0, evaluated = 0;
    const grades = (s && s.grades) || {};
    const perQuestion = qs.map((q) => {
      const v = s && s.answers ? s.answers[q.id] : null;
      const sc = scoreOne(q, v, grades[q.id]);
      cnt[sc.result]++;
      if (sc.points !== null) { sum += sc.points; evaluated++; }
      const r = readable(q, v, grades[q.id], sc);
      r.reason = (s && s.reasons && s.reasons[q.id]) || null; // Sözleşme 4: öğrencinin seçtiği yanlış nedeni
      return r;
    });
    return {
      ...cnt, pendingCount: cnt.pending, scoreFinal: cnt.pending === 0,
      // Bekleyen soru paydaya girmez; hiç değerlendirilmiş soru yoksa puan yok
      scorePct: evaluated ? Math.round((100 * sum) / evaluated) : null,
      perQuestion,
    };
  }
  const scoreSummary = (g) => ({ correct: g.correct, partial: g.partial, wrong: g.wrong, blank: g.blank, pending: g.pending,
    pendingCount: g.pendingCount, scorePct: g.scorePct, scoreFinal: g.scoreFinal });
  // Değerlendirme bekleyen açık uçlu cevaplar (gönderilmiş ya da geri çekilmiş ödevler)
  function pendingItems(cid) {
    const out = [];
    for (const c of db.contents) {
      if (c.type !== 'assignment' || c.status === 'draft' || (cid && c.id !== cid)) continue;
      const opens = c.assignment.questions.filter((q) => qType(q) === 'open');
      if (!opens.length) continue;
      for (const sub of db.submissions) {
        if (sub.contentId !== c.id || !sub.submittedAt) continue;
        const st = student(sub.studentNo);
        for (const q of opens) {
          const v = sub.answers ? sub.answers[q.id] : null;
          if (scoreOne(q, v, (sub.grades || {})[q.id]).result !== 'pending') continue;
          out.push({ contentId: c.id, contentTitle: c.title, qid: q.id, questionText: q.text, sample: q.sample || null,
            keywords: q.keywords || null, curriculum: q.curriculum || null,
            studentNo: sub.studentNo, name: st ? fullName(st) : sub.studentNo, text: v, submittedAt: sub.submittedAt });
        }
      }
    }
    return out.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt) || a.qid.localeCompare(b.qid, 'en', { numeric: true }));
  }
  const assignmentStatus = (c, no) => { const s = subOf(c.id, no); return !s ? 'not_started' : s.submittedAt ? 'done' : 'in_progress'; };

  function videoProgressOf(no) {
    const vids = db.contents.filter((c) => c.type === 'video' && visibleTo(c, no)).sort(bySentDesc);
    for (const c of vids) {
      const v = viewOf(c.id, no);
      if (!v) continue;
      const total = v.totalSteps || (Array.isArray(c.video?.steps) ? c.video.steps.length : 0);
      return {
        contentId: c.id,
        title: c.title,
        step: v.lastStep || (v.completedAt && total ? total : 0),
        total,
        done: !!(v.completedAt || v.reachedEnd),
        completedAt: v.completedAt || null,
      };
    }
    return null;
  }

  function meta(c) {
    const o = {
      id: c.id, topicId: c.topicId, topic: topicTitle(c.topicId), type: c.type, title: c.title, status: c.status,
      createdAt: c.createdAt, sentAt: c.sentAt || null, dueAt: c.dueAt || null, withdrawnAt: c.withdrawnAt || null,
      targets: c.targets,
    };
    if (c.type === 'assignment') { o.questionCount = c.assignment.questions.length; o.optional = !!c.optional; }
    return o;
  }
  // Öğretmen görünümü: tam içerik (doğru cevaplar dahil)
  function teacherContent(c) {
    const o = meta(c);
    if (c.type === 'assignment') o.assignment = { questions: c.assignment.questions.map((q) => ({ ...q, type: qType(q) })) };
    else o.video = { ...c.video, src: mediaSrc(c) };
    if (c.status !== 'draft') {
      const nos = targetNos(c);
      o.targetCount = nos.length;
      o.doneCount = nos.filter((no) => (c.type === 'assignment'
        ? assignmentStatus(c, no) === 'done' : !!(viewOf(c.id, no) || {}).completedAt)).length;
      if (c.type === 'assignment') o.pendingCount = pendingItems(c.id).length;
    }
    return o;
  }

  // ---------- Doğrulama ----------
  const str = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  function validDue(v) {
    if (v === undefined || v === null || v === '') return { ok: true, value: null };
    if (typeof v !== 'string' || Number.isNaN(Date.parse(v))) return { ok: false };
    return { ok: true, value: new Date(v).toISOString() };
  }
  // Tek soruyu türüne göre doğrular → {error} | {q}
  function parseQuestion(raw, i) {
    const q = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const n = i + 1;
    const t = q.type === undefined || q.type === null || q.type === '' ? 'mc' : q.type;
    if (!['mc', 'tf', 'match', 'fill', 'order', 'open'].includes(t)) return { error: `${n}. sorunun türü geçersiz.` };
    if (!str(q.text, LIMITS.qText)) return { error: `${n}. sorunun metni boş ya da çok uzun.` };
    const out = { id: 'q' + n, type: t, text: q.text.trim() };
    if (q.bankId && typeof q.bankId === 'string') out.bankId = q.bankId.slice(0, 40);
    if (['kolay', 'orta', 'zor'].includes(q.difficulty)) out.difficulty = q.difficulty;
    if (typeof q.explanation === 'string' && q.explanation.trim()) {
      if (q.explanation.length > LIMITS.explanation) return { error: `${n}. sorunun açıklaması çok uzun.` };
      out.explanation = q.explanation.trim();
    }
    if (q.curriculum && typeof q.curriculum === 'object' && !Array.isArray(q.curriculum)) {
      const cu = {};
      if (typeof q.curriculum.code === 'string' && q.curriculum.code.trim()) cu.code = q.curriculum.code.trim().slice(0, 40);
      if (typeof q.curriculum.theme === 'string' && q.curriculum.theme.trim()) cu.theme = q.curriculum.theme.trim().slice(0, 160);
      if (typeof q.curriculum.outcome === 'string' && q.curriculum.outcome.trim()) cu.outcome = q.curriculum.outcome.trim().slice(0, 300);
      if (Object.keys(cu).length) out.curriculum = cu;
    }

    if (t === 'mc') {
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4 || !q.options.every((o) => str(o, LIMITS.option))) {
        return { error: `${n}. soruda 3 ya da 4 dolu seçenek olmalı.` };
      }
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) return { error: `${n}. sorunun doğru cevabı seçilmeli.` };
      out.options = q.options.map((o) => o.trim());
      out.answer = q.answer;
    } else if (t === 'tf') {
      if (typeof q.answer !== 'boolean') return { error: `${n}. soruda "Doğru" ya da "Yanlış" seçilmeli.` };
      out.answer = q.answer;
    } else if (t === 'fill') {
      const rawAcc = Array.isArray(q.accepted) ? q.accepted : (q.answer ? [q.answer] : []);
      const acc = rawAcc.filter((x) => str(x, LIMITS.fillMax)).map((x) => x.trim());
      const ans = str(q.answer, LIMITS.fillMax) ? q.answer.trim() : (acc[0] || '');
      if (!ans) return { error: `${n}. soruda doğru cevap yazılmalı.` };
      if (!acc.some((x) => normKey(x) === normKey(ans))) acc.unshift(ans);
      out.answer = ans;
      out.accepted = [...new Set(acc)];
    } else if (t === 'match') {
      const ps = q.pairs;
      if (!Array.isArray(ps) || ps.length < LIMITS.pairsMin || ps.length > LIMITS.pairsMax) {
        return { error: `${n}. soruda ${LIMITS.pairsMin}–${LIMITS.pairsMax} eşleştirme çifti olmalı.` };
      }
      if (!ps.every((p) => p && str(p.left, LIMITS.option) && str(p.right, LIMITS.option))) {
        return { error: `${n}. sorudaki eşleştirme çiftlerinde sol ve sağ dolu olmalı.` };
      }
      if (new Set(ps.map((p) => normKey(p.left))).size !== ps.length) return { error: `${n}. soruda sol taraf tekrar edemez.` };
      if (new Set(ps.map((p) => normKey(p.right))).size < 2) return { error: `${n}. soruda sağ tarafta en az 2 farklı seçenek olmalı.` };
      out.pairs = ps.map((p) => ({ left: p.left.trim(), right: p.right.trim() }));
    } else if (t === 'order') {
      const its = q.items;
      if (!Array.isArray(its) || its.length < LIMITS.orderMin || its.length > LIMITS.orderMax || !its.every((x) => str(x, LIMITS.option))) {
        return { error: `${n}. soruda ${LIMITS.orderMin}–${LIMITS.orderMax} dolu sıralama adımı olmalı.` };
      }
      out.items = its.map((x) => x.trim());
    } else {
      let maxLen = LIMITS.openDefault;
      if (q.maxLen !== undefined && q.maxLen !== null && q.maxLen !== '') {
        if (!Number.isInteger(q.maxLen) || q.maxLen < LIMITS.openMin || q.maxLen > LIMITS.openMax) {
          return { error: `${n}. soruda cevap uzunluğu ${LIMITS.openMin}–${LIMITS.openMax} karakter olmalı.` };
        }
        maxLen = q.maxLen;
      }
      out.maxLen = maxLen;
      if (q.sample !== undefined && q.sample !== null && q.sample !== '') {
        if (typeof q.sample !== 'string' || q.sample.length > LIMITS.sample) return { error: `${n}. sorunun örnek cevabı çok uzun.` };
        if (q.sample.trim()) out.sample = q.sample.trim();
      }
      if (Array.isArray(q.keywords)) {
        const kw = q.keywords.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim().slice(0, 60)).slice(0, 12);
        if (kw.length) out.keywords = kw;
      }
    }
    return { q: out };
  }

  // Gövdeden içerik alanlarını doğrular → {error} | {fields}
  function parseContentBody(b, type) {
    if (!str(b.title, LIMITS.title)) return { error: `Başlık 1–${LIMITS.title} karakter olmalı.` };
    if (!db.topics.some((t) => t.id === b.topicId)) return { error: 'Konu bulunamadı.' };
    const due = validDue(b.dueAt);
    if (!due.ok) return { error: 'Son tarih geçersiz.' };
    const f = { title: b.title.trim(), topicId: b.topicId, dueAt: due.value };
    if (type === 'assignment') {
      const qs = b.assignment && b.assignment.questions;
      if (!Array.isArray(qs) || qs.length < 1 || qs.length > LIMITS.questions) {
        return { error: `Ödevde 1–${LIMITS.questions} soru olmalı.` };
      }
      const out = [];
      for (let i = 0; i < qs.length; i++) {
        const r = parseQuestion(qs[i], i);
        if (r.error) return r;
        out.push(r.q);
      }
      f.assignment = { questions: out };
      f.optional = b.optional === true; // isteğe bağlı test: öğrencinin sıradaki işine girmez
    } else {
      const v = b.video || {};
      const video = { file: null };
      if (v.file !== undefined && v.file !== null && v.file !== '') {
        const n = typeof v.file === 'string' ? v.file.replace(/^media\//, '') : '';
        if (!media.exists(n)) return { error: 'Video dosyası bulunamadı. Önce yükle.' };
        video.file = 'media/' + n;
      }
      if (v.url !== undefined && v.url !== null && v.url !== '') {
        if (typeof v.url !== 'string' || v.url.length > 500 || !/^https?:\/\//i.test(v.url)) return { error: 'Video bağlantısı geçersiz.' };
        video.url = v.url;
      }
      if (v.durationSec !== undefined && v.durationSec !== null) {
        if (!Number.isFinite(v.durationSec) || v.durationSec < 0 || v.durationSec > 24 * 3600) return { error: 'Video süresi geçersiz.' };
        video.durationSec = Math.round(v.durationSec);
      }
      if (v.note !== undefined && v.note !== null && v.note !== '') {
        if (typeof v.note !== 'string' || v.note.length > LIMITS.videoNote) return { error: 'Video notu çok uzun.' };
        video.note = v.note.trim();
      }
      if (v.anim !== undefined && v.anim !== null && v.anim !== '') {
        if (!ANIM_IDS.includes(v.anim)) return { error: 'Hazır anlatım bulunamadı.' };
        video.anim = v.anim;
      }
      if (Array.isArray(v.steps)) {
        if (v.steps.length > 12) return { error: 'En fazla 12 anlatım adımı eklenebilir.' };
        const steps = [];
        for (const st of v.steps) {
          if (!st || !str(st.title, 120) || !str(st.text, 600)) return { error: 'Her adımda başlık ve metin dolu olmalı.' };
          const item = { title: st.title.trim(), text: st.text.trim() };
          if (st.simple && typeof st.simple === 'string' && st.simple.trim()) item.simple = st.simple.trim().slice(0, 400);
          if (st.desc && typeof st.desc === 'string' && st.desc.trim()) item.desc = st.desc.trim().slice(0, 600);
          steps.push(item);
        }
        if (steps.length) video.steps = steps;
      }
      f.video = video;
    }
    return { fields: f };
  }

  // Öğrenci cevabını türüne göre doğrular → {value} (kayıt biçimi) | {error}
  function parseAnswer(cid, q, no, v) {
    const t = qType(q);
    if (v === undefined || v === null) return { value: null };
    if (t === 'mc') return Number.isInteger(v) && v >= 0 && v < q.options.length ? { value: v } : { error: 'Geçersiz cevap.' };
    if (t === 'tf') return typeof v === 'boolean' ? { value: v } : { error: 'Doğru/Yanlış cevabı geçersiz.' };
    if (t === 'fill') {
      if (typeof v !== 'string') return { error: 'Boşluk doldurma cevabı metin olmalı.' };
      if (v.length > LIMITS.fillMax) return { error: `Cevap en fazla ${LIMITS.fillMax} karakter olabilir.` };
      return { value: v.trim() ? v.trim() : null };
    }
    if (t === 'open') {
      if (typeof v !== 'string') return { error: 'Açık uçlu cevap metin olmalı.' };
      const max = q.maxLen || LIMITS.openDefault;
      if (v.length > max) return { error: `Cevap en fazla ${max} karakter olabilir.` };
      return { value: v.trim() ? v.trim() : null };
    }
    if (t === 'order') {
      if (!Array.isArray(v) || v.length !== q.items.length) return { error: 'Sıralama cevabı geçersiz.' };
      const ov = orderView(cid, q, no);
      const out = [];
      for (const id of v) {
        if (id === null || id === undefined || id === '') { out.push(null); continue; }
        const idx = typeof id === 'string' ? ov.itemIds.indexOf(id) : -1;
        if (idx < 0) return { error: 'Sıralama cevabı geçersiz.' };
        out.push(idx);
      }
      return { value: out.some((x) => x !== null) ? out : null };
    }
    // match: {leftId: rightId|null}; kayıtta {solIndeks: tekilSagIndeksi}
    if (typeof v !== 'object' || Array.isArray(v)) return { error: 'Eşleştirme cevabı geçersiz.' };
    const mv = matchView(cid, q, no);
    const out = {};
    for (const [lid, rid] of Object.entries(v)) {
      const li = mv.leftIds.indexOf(lid);
      if (li < 0) return { error: 'Eşleştirme cevabı geçersiz.' };
      if (rid === null || rid === undefined || rid === '') continue;
      const ri = typeof rid === 'string' ? mv.rightIds.indexOf(rid) : -1;
      if (ri < 0) return { error: 'Eşleştirme cevabı geçersiz.' };
      out[li] = ri;
    }
    return { value: Object.keys(out).length ? out : null };
  }
  // Teslim sonrası öğrencinin kendi soru sonucu (kimlikler öğrencinin gördüğü kimlikler)
  function studentPerQuestion(cid, q, no, sub, pq) {
    const o = { qid: q.id, type: pq.type, result: pq.result, points: pq.points,
      reason: pq.reason || null, reasonAllowed: ['wrong', 'partial', 'blank'].includes(pq.result) };
    if (q.explanation) o.explanation = q.explanation;
    if (q.curriculum) o.curriculum = q.curriculum;
    if (pq.type === 'match') {
      const mv = matchView(cid, q, no);
      const stored = sub.answers ? sub.answers[q.id] : null;
      const map = new Map(matchEntries(stored).map(([l, r]) => [Number(l), r]));
      o.given = Object.fromEntries([...map].filter(([, r]) => mv.rightIds[r]).map(([l, r]) => [mv.leftIds[l], mv.rightIds[r]]));
      o.answer = Object.fromEntries(mv.leftIds.map((id, i) => [id, mv.rightIds[correctRightIdx(q, i)]]));
      o.rows = pq.given.map((x, i) => ({ leftId: mv.leftIds[i], ...x }));
      o.correctPairs = pq.correctPairs; o.totalPairs = pq.totalPairs;
    } else if (pq.type === 'order') {
      o.given = pq.given;
      o.answer = pq.answer;
    } else {
      o.given = pq.given; o.answer = pq.type === 'open' ? null : pq.answer; // örnek cevap öğrenciye gitmez
      if (pq.type === 'open') o.teacherFeedback = pq.feedback;
    }
    return o;
  }

  // ---------- Rol kontrolü ----------
  const ROLE_MSG = { teacher: 'Bu işlem sadece öğretmen içindir.', student: 'Bu işlem sadece öğrenci içindir.', parent: 'Bu işlem sadece veli içindir.' };
  function guard(ctx, res, role) {
    const s = currentSession(ctx);
    if (!s) { err(res, 401, 'unauthorized', 'Önce giriş yapmalısın.'); return null; }
    if (s.acc.role !== role) { err(res, 403, 'forbidden', ROLE_MSG[role]); return null; }
    if (role === 'student' && !db.systemOpen) { err(res, 423, 'system_closed', 'Ders henüz başlamadı.'); return null; }
    return s;
  }

  // JSON gövdesi okunmadan önce: video yükleme ucu
  function handleRaw(ctx, req, res, pathname) {
    if (pathname !== '/api/teacher/media' || req.method !== 'POST') return false;
    const drop = () => setImmediate(() => req.destroy()); // gövdeyi okumadan bağlantıyı kapat
    res.once('finish', drop);
    if (!guard(ctx, res, 'teacher')) return true;
    res.removeListener('finish', drop);
    media.upload(req, res, (name, size, type) => {
      sendJson(res, 201, { ok: true, file: 'media/' + name, src: '/media/' + name, size, type });
    });
    return true;
  }

  // GET /media/<ad> yetkisi: öğretmen her dosya; öğrenci/veli yalnız kendisine gönderilmiş içeriklerin dosyası
  function canAccessMedia(ctx, res, name) {
    const s = currentSession(ctx);
    if (!s) { err(res, 401, 'unauthorized', 'Önce giriş yapmalısın.'); return false; }
    if (s.acc.role === 'teacher') return true;
    const linked = db.contents.filter((c) => c.status === 'sent' && mediaName(c) === name);
    if (s.acc.role === 'student') {
      if (!db.systemOpen) { err(res, 423, 'system_closed', 'Ders henüz başlamadı.'); return false; }
      if (linked.some((c) => isTargeted(c, s.acc.studentNo))) return true;
    } else if (s.acc.role === 'parent') {
      const nos = s.acc.rec.studentNos || [];
      if (linked.some((c) => nos.some((no) => isTargeted(c, no)))) return true;
    }
    err(res, 404, 'not_found', 'Dosya bulunamadı.');
    return false;
  }

  // ---------- Yönlendirme: işlendiyse true ----------
  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const ok = (status, obj) => { sendJson(res, status, obj); return true; };
    const no = (status, code, msg, extra) => { err(res, status, code, msg, extra); return true; };
    const query = new URL(req.url, 'http://x').searchParams;
    let m;

    // ================= ÖĞRETMEN =================
    if (pathname.startsWith('/api/teacher/')) {
      const s = guard(ctx, res, 'teacher');
      if (!s) return true;

      if (pathname === '/api/teacher/class' && method === 'GET') {
        return ok(200, db.students.map((st) => {
          const asg = db.contents.filter((c) => c.type === 'assignment' && visibleTo(c, st.studentNo));
          const vids = db.contents.filter((c) => c.type === 'video' && visibleTo(c, st.studentNo));
          let done = 0, inProgress = 0, notStarted = 0;
          const scores = [], durs = [];
          let pendingCount = 0;
          for (const c of asg) {
            const stt = assignmentStatus(c, st.studentNo);
            if (stt === 'done') {
              done++;
              const sub = subOf(c.id, st.studentNo);
              const g = grade(c, sub);
              scores.push(g.scorePct);
              pendingCount += g.pendingCount;
              durs.push(durationSec(sub));
            } else if (stt === 'in_progress') inProgress++; else notStarted++;
          }
          return {
            studentNo: st.studentNo, name: fullName(st),
            summary: {
              assigned: asg.length, done, inProgress, notStarted,
              avgScorePct: avg(scores), avgDurationSec: avg(durs),
              pendingCount, scoreFinal: pendingCount === 0,
              videosAssigned: vids.length,
              videosWatched: vids.filter((c) => (viewOf(c.id, st.studentNo) || {}).completedAt).length,
            },
            unreadNotes: db.notes.filter((n) => n.studentNo === st.studentNo && !n.readAt).length,
            ...(hooks.classRow ? hooks.classRow(st.studentNo) : {}),
          };
        }));
      }

      if ((m = pathname.match(/^\/api\/teacher\/students\/(\d{1,10})$/)) && method === 'GET') {
        const st = student(m[1]);
        if (!st) return no(404, 'not_found', 'Öğrenci bulunamadı.');
        const items = db.contents
          .filter((c) => c.status !== 'draft' && isTargeted(c, st.studentNo)
            && (c.status === 'sent' || subOf(c.id, st.studentNo) || viewOf(c.id, st.studentNo)))
          .sort(bySentDesc)
          .map((c) => {
            if (c.type === 'video') {
              const v = viewOf(c.id, st.studentNo);
              const totalSteps = (v && v.totalSteps) || (Array.isArray(c.video?.steps) ? c.video.steps.length : 0);
              return { content: meta(c), status: v && v.completedAt ? 'video_watched' : 'video_not_opened',
                openedAt: v ? v.firstOpenedAt : null, completedAt: v && v.completedAt ? v.completedAt : null,
                lastStep: v && v.lastStep ? v.lastStep : 0, totalSteps, reachedEnd: !!(v && (v.reachedEnd || v.completedAt)) };
            }
            const sub = subOf(c.id, st.studentNo);
            const status = assignmentStatus(c, st.studentNo);
            const it = { content: meta(c), status, source: sub ? sub.source || 'app' : null, startedAt: sub ? sub.startedAt : null,
              submittedAt: sub && sub.submittedAt ? sub.submittedAt : null, durationSec: durationSec(sub) };
            if (status === 'done') Object.assign(it, grade(c, sub));
            else Object.assign(it, { correct: null, partial: null, wrong: null, blank: null, pending: null, pendingCount: 0,
              scorePct: null, scoreFinal: null, perQuestion: [] });
            return it;
          });
        const notes = db.notes.filter((n) => n.studentNo === st.studentNo).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return ok(200, { student: { studentNo: st.studentNo, name: fullName(st) }, items,
          notes: hooks.decorateNotes ? hooks.decorateNotes(notes) : notes,
          ...(hooks.studentDetail ? hooks.studentDetail(st.studentNo) : {}) });
      }

      if ((m = pathname.match(/^\/api\/teacher\/contents\/([\w-]{1,40})\/results$/)) && method === 'GET') {
        const c = content(m[1]);
        if (!c || c.status === 'draft') return no(404, 'not_found', 'Gönderilmiş içerik bulunamadı.');
        const nos = db.students.map((x) => x.studentNo)
          .filter((sn) => isTargeted(c, sn) || subOf(c.id, sn) || viewOf(c.id, sn));
        if (c.type === 'video') {
          const totalSteps = Array.isArray(c.video?.steps) ? c.video.steps.length : 0;
          return ok(200, { content: meta(c), questions: [], students: nos.map((sn) => {
            const v = viewOf(c.id, sn);
            return { studentNo: sn, name: fullName(student(sn)), status: v && v.completedAt ? 'video_watched' : 'video_not_opened',
              openedAt: v ? v.firstOpenedAt : null, completedAt: v && v.completedAt ? v.completedAt : null,
              lastStep: v && v.lastStep ? v.lastStep : 0, totalSteps: (v && v.totalSteps) || totalSteps, reachedEnd: !!(v && (v.reachedEnd || v.completedAt)) };
          }) });
        }
        const qs = c.assignment.questions.map((q) => {
          const t = qType(q);
          const o = { qid: q.id, type: t, text: q.text, curriculum: q.curriculum || null, correct: 0, partial: 0, wrong: 0, blank: 0, pending: 0, reasonCounts: {} };
          if (t === 'mc') Object.assign(o, { options: q.options, answer: q.answer, wrongOptionCounts: q.options.map(() => 0), commonWrongOption: null });
          else if (t === 'tf') o.answer = q.answer;
          else if (t === 'fill') Object.assign(o, { answer: q.answer, _wrong: new Map(), commonWrongText: null });
          else if (t === 'order') Object.assign(o, { items: q.items });
          else if (t === 'match') Object.assign(o, { pairs: q.pairs, confusions: [], mostConfused: null, _conf: new Map() });
          else if (t === 'open') Object.assign(o, { sample: q.sample || null, keywords: q.keywords || null });
          return o;
        });
        const students = nos.map((sn) => {
          const sub = subOf(c.id, sn);
          const status = assignmentStatus(c, sn);
          const row = { studentNo: sn, name: fullName(student(sn)), status, source: sub ? sub.source || 'app' : null, durationSec: durationSec(sub),
            scorePct: null, scoreFinal: null, correct: null, partial: null, wrong: null, blank: null, pending: null, pendingCount: 0 };
          if (status === 'done') {
            const g = grade(c, sub);
            Object.assign(row, scoreSummary(g));
            g.perQuestion.forEach((pq, i) => {
              const r = qs[i];
              r[pq.result]++;
              if (pq.reason) r.reasonCounts[pq.reason] = (r.reasonCounts[pq.reason] || 0) + 1;
              if (pq.type === 'mc' && pq.result === 'wrong' && r.wrongOptionCounts[pq.given] !== undefined) r.wrongOptionCounts[pq.given]++;
              if (pq.type === 'fill' && pq.result === 'wrong' && pq.given) {
                r._wrong.set(pq.given, (r._wrong.get(pq.given) || 0) + 1);
              }
              if (pq.type === 'match') {
                for (const x of pq.given) {
                  if (x.ok || x.givenRight === null) continue;
                  const k = x.left + '\u0000' + x.givenRight;
                  r._conf.set(k, (r._conf.get(k) || 0) + 1);
                }
              }
            });
          }
          return row;
        });
        for (const q of qs) {
          if (q.type === 'mc') {
            let best = null;
            q.wrongOptionCounts.forEach((n, i) => { if (n > 0 && (best === null || n > q.wrongOptionCounts[best])) best = i; });
            q.commonWrongOption = best;
          } else if (q.type === 'fill') {
            const top = [...q._wrong].sort((a, b) => b[1] - a[1])[0];
            q.commonWrongText = top ? { text: top[0], count: top[1] } : null;
            delete q._wrong;
          } else if (q.type === 'match') {
            q.confusions = [...q._conf].map(([k, count]) => { const [left, wrongRight] = k.split('\u0000'); return { left, wrongRight, count }; })
              .sort((x, y) => y.count - x.count);
            q.mostConfused = q.confusions[0] || null;
            delete q._conf;
          }
        }
        const done = students.filter((r) => r.status === 'done');
        return ok(200, { content: meta(c), questions: qs, students,
          summary: { targeted: students.length, done: done.length,
            avgScorePct: avg(done.map((r) => r.scorePct)), avgDurationSec: avg(done.map((r) => r.durationSec)),
            pendingCount: done.reduce((x, r) => x + r.pendingCount, 0) } });
      }

      if (pathname === '/api/teacher/grading') {
        if (method === 'GET') {
          const cid = query.get('contentId');
          if (cid && !content(cid)) return no(404, 'not_found', 'İçerik bulunamadı.');
          return ok(200, pendingItems(cid || null));
        }
        if (method === 'POST') {
          const c = content(String(b.contentId || ''));
          if (!c || c.type !== 'assignment' || c.status === 'draft') return no(404, 'not_found', 'Ödev bulunamadı.');
          const q = c.assignment.questions.find((x) => x.id === b.qid);
          if (!q || qType(q) !== 'open') return no(400, 'bad_request', 'Yalnız açık uçlu sorular değerlendirilir.');
          const sub = subOf(c.id, String(b.studentNo || ''));
          if (!sub || !sub.submittedAt) return no(404, 'not_found', 'Teslim bulunamadı.');
          if (typeof b.result !== 'string' || !Object.hasOwn(POINTS, b.result)) return no(400, 'bad_request', 'Sonuç "correct", "partial" ya da "wrong" olmalı.');
          let feedback = null;
          if (b.feedback !== undefined && b.feedback !== null && b.feedback !== '') {
            if (typeof b.feedback !== 'string' || b.feedback.length > LIMITS.feedback) return no(400, 'bad_request', `Geri bildirim en fazla ${LIMITS.feedback} karakter olabilir.`);
            feedback = b.feedback.trim() || null;
          }
          const v = sub.answers ? sub.answers[q.id] : null;
          if (typeof v !== 'string' || !v.trim()) return no(409, 'blank_answer', 'Boş bırakılan cevap değerlendirilemez.');
          sub.grades ||= {};
          sub.grades[q.id] = { result: b.result, feedback, gradedAt: nowIso(), by: `${s.acc.name} ${s.acc.surname || ''}`.trim() };
          saveDb();
          const g = grade(c, sub);
          return ok(200, { ok: true, contentId: c.id, studentNo: sub.studentNo, qid: q.id, result: b.result, feedback,
            summary: scoreSummary(g), remaining: pendingItems(c.id).length, remainingAll: pendingItems(null).length });
        }
      }

      if (pathname === '/api/teacher/topics') {
        if (method === 'GET') return ok(200, db.topics);
        if (method === 'POST') {
          if (!str(b.title, LIMITS.topic)) return no(400, 'bad_request', `Konu adı 1–${LIMITS.topic} karakter olmalı.`);
          const title = b.title.trim();
          const dup = db.topics.find((t) => t.title.toLocaleLowerCase('tr') === title.toLocaleLowerCase('tr'));
          if (dup) return ok(200, dup);
          const t = { id: newId('t-'), title };
          db.topics.push(t); saveDb();
          return ok(201, t);
        }
      }

      if (pathname === '/api/teacher/contents') {
        if (method === 'GET') {
          const st = query.get('status');
          if (st && !['draft', 'sent', 'withdrawn'].includes(st)) return no(400, 'bad_request', 'Geçersiz durum.');
          return ok(200, db.contents.filter((c) => !st || c.status === st).sort(bySentDesc).map(teacherContent));
        }
        if (method === 'POST') {
          if (b.type !== 'assignment' && b.type !== 'video') return no(400, 'bad_request', 'Tür "assignment" ya da "video" olmalı.');
          const p = parseContentBody(b, b.type);
          if (p.error) return no(400, 'bad_request', p.error);
          const c = { id: newId('c-'), type: b.type, status: 'draft', createdAt: nowIso(), targets: 'all', ...p.fields };
          db.contents.push(c); saveDb();
          return ok(201, teacherContent(c));
        }
      }

      if ((m = pathname.match(/^\/api\/teacher\/contents\/([\w-]{1,40})$/))) {
        const c = content(m[1]);
        if (!c) return no(404, 'not_found', 'İçerik bulunamadı.');
        if (method === 'GET') return ok(200, teacherContent(c));
        if (method === 'PUT') {
          if (c.status !== 'draft') return no(409, 'not_draft', 'Yalnız taslak düzenlenebilir.');
          const p = parseContentBody({ title: c.title, topicId: c.topicId, dueAt: c.dueAt, assignment: c.assignment, video: c.video, optional: c.optional, ...b }, c.type);
          if (p.error) return no(400, 'bad_request', p.error);
          const oldFile = mediaName(c);
          Object.assign(c, p.fields, { updatedAt: nowIso() });
          if (oldFile && oldFile !== mediaName(c) && !db.contents.some((x) => mediaName(x) === oldFile)) media.remove(oldFile);
          saveDb();
          return ok(200, teacherContent(c));
        }
        if (method === 'DELETE') {
          if (c.status !== 'draft') return no(409, 'not_draft', 'Yalnız taslak silinebilir. Gönderilmişi geri çek.');
          db.contents = db.contents.filter((x) => x !== c);
          const f = mediaName(c);
          if (f && !db.contents.some((x) => mediaName(x) === f)) media.remove(f);
          saveDb();
          return ok(200, { ok: true });
        }
      }

      if ((m = pathname.match(/^\/api\/teacher\/contents\/([\w-]{1,40})\/(send|withdraw)$/)) && method === 'POST') {
        const c = content(m[1]);
        if (!c) return no(404, 'not_found', 'İçerik bulunamadı.');
        if (m[2] === 'send') {
          if (c.status === 'sent') return no(409, 'already_sent', 'Bu içerik zaten gönderildi.');
          let targets;
          if (b.targets === 'all') targets = 'all';
          else if (Array.isArray(b.targets) && b.targets.length > 0) {
            targets = [...new Set(b.targets.map(String))];
            if (!targets.every((sn) => student(sn))) return no(400, 'bad_request', 'Listede olmayan öğrenci var.');
          } else return no(400, 'bad_request', 'Hedef seçilmeli: tüm sınıf ya da öğrenciler.');
          if (c.type === 'assignment' && !(c.assignment.questions || []).length) return no(400, 'bad_request', 'Ödevde soru yok.');
          c.targets = targets; c.status = 'sent'; c.sentAt = nowIso(); delete c.withdrawnAt;
          saveDb();
          return ok(200, { ok: true, status: c.status, targets, targetCount: targetNos(c).length });
        }
        if (c.status !== 'sent') return no(409, 'not_sent', 'Yalnız gönderilmiş içerik geri çekilebilir.');
        c.status = 'withdrawn'; c.withdrawnAt = nowIso();
        saveDb();
        return ok(200, { ok: true, status: c.status });
      }

      if (pathname === '/api/teacher/notes') {
        if (method === 'GET') {
          const sn = query.get('studentNo');
          return ok(200, db.notes.filter((n) => !sn || n.studentNo === sn).sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
        }
        if (method === 'POST') {
          const sn = String(b.studentNo || '');
          if (!student(sn)) return no(400, 'bad_request', 'Öğrenci bulunamadı.');
          if (!str(b.text, LIMITS.note)) return no(400, 'bad_request', `Not 1–${LIMITS.note} karakter olmalı.`);
          const n = { id: newId('n-'), studentNo: sn, fromTeacher: `${s.acc.name} ${s.acc.surname || ''}`.trim(),
            text: b.text.trim(), createdAt: nowIso() };
          db.notes.push(n); saveDb();
          return ok(201, n);
        }
      }
      return no(404, 'not_found', 'Böyle bir adres yok.');
    }

    // ================= ÖĞRENCİ =================
    if (pathname.startsWith('/api/student/')) {
      const s = guard(ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;

      if (pathname === '/api/student/contents' && method === 'GET') {
        return ok(200, db.contents.filter((c) => visibleTo(c, me)).sort(bySentDesc).map((c) => {
          let status;
          if (c.type === 'assignment') status = assignmentStatus(c, me);
          else { const v = viewOf(c.id, me); status = !v ? 'not_started' : v.completedAt ? 'done' : 'in_progress'; }
          return { id: c.id, type: c.type, title: c.title, topic: topicTitle(c.topicId), dueAt: c.dueAt || null, sentAt: c.sentAt, status, optional: c.type === 'assignment' && !!c.optional };
        }));
      }

      m = pathname.match(/^\/api\/student\/contents\/([\w-]{1,40})(?:\/(submit|video-complete|video-progress))?$/);
      if (m) {
        const c = content(m[1]);
        // Gönderilmemiş, geri çekilmiş ya da hedeflenmemiş içerik "yok" sayılır
        if (!c || !visibleTo(c, me)) return no(404, 'not_found', 'Ödev bulunamadı.');
        const base = { id: c.id, type: c.type, title: c.title, topicId: c.topicId, topic: topicTitle(c.topicId), dueAt: c.dueAt || null };

        if (!m[2] && method === 'GET') {
          if (c.type === 'video') {
            let v = viewOf(c.id, me);
            if (!v) { v = { contentId: c.id, studentNo: me, firstOpenedAt: nowIso() }; db.videoViews.push(v); saveDb(); }
            const steps = Array.isArray(c.video.steps) ? c.video.steps : [];
            return ok(200, { ...base, status: v.completedAt ? 'done' : 'in_progress',
              video: { src: mediaSrc(c), url: c.video.url || null, durationSec: c.video.durationSec || null, note: c.video.note || null,
                diagram: c.video.diagram || null, steps, anim: c.video.anim || null },
              lastStep: v.lastStep || 0, totalSteps: v.totalSteps || steps.length, reachedEnd: !!(v.reachedEnd || v.completedAt),
              watched: !!v.completedAt });
          }
          let sub = subOf(c.id, me);
          if (!sub) { sub = { contentId: c.id, studentNo: me, startedAt: nowIso(), answers: {} }; db.submissions.push(sub); saveDb(); }
          if (!sub.submittedAt) {
            // Teslimden önce doğru cevap / eşleşme / örnek cevap ASLA gönderilmez
            return ok(200, { ...base, status: 'in_progress',
              questions: c.assignment.questions.map((q) => safeQuestion(c.id, q, me)) });
          }
          const g = grade(c, sub);
          return ok(200, { ...base, status: 'done',
            questions: c.assignment.questions.map((q) => revealedQuestion(c.id, q, me)),
            enrichment: c.assignment.enrichment || null,
            result: { ...scoreSummary(g), durationSec: durationSec(sub), source: sub.source || 'app', reasons: { ...(sub.reasons || {}) },
              perQuestion: c.assignment.questions.map((q, i) => studentPerQuestion(c.id, q, me, sub, g.perQuestion[i])) } });
        }

        if (m[2] === 'submit' && method === 'POST') {
          if (c.type !== 'assignment') return no(400, 'bad_request', 'Bu içerik ödev değil.');
          const sub = subOf(c.id, me);
          if (!sub) return no(409, 'not_opened', 'Önce ödevi aç.');
          if (sub.submittedAt) return no(409, 'already_submitted', 'Bu ödevi zaten teslim ettin.');
          const a = b.answers;
          if (!a || typeof a !== 'object' || Array.isArray(a)) return no(400, 'bad_request', 'Cevaplar eksik.');
          const answers = {};
          for (const q of c.assignment.questions) {
            const r = parseAnswer(c.id, q, me, a[q.id]);
            if (r.error) return no(400, 'bad_request', r.error);
            answers[q.id] = r.value;
          }
          sub.answers = answers;
          sub.submittedAt = nowIso(); // süre sunucu saatiyle
          saveDb();
          const g = grade(c, sub);
          return ok(200, { ...scoreSummary(g), durationSec: durationSec(sub) });
        }

        if (m[2] === 'video-complete' && method === 'POST') {
          if (c.type !== 'video') return no(400, 'bad_request', 'Bu içerik video değil.');
          let v = viewOf(c.id, me);
          if (!v) { v = { contentId: c.id, studentNo: me, firstOpenedAt: nowIso() }; db.videoViews.push(v); }
          const steps = Array.isArray(c.video?.steps) ? c.video.steps : [];
          if (steps.length) { v.lastStep = steps.length; v.totalSteps = steps.length; v.reachedEnd = true; }
          v.completedAt ||= nowIso();
          saveDb();
          return ok(200, { ok: true, watched: true });
        }

        if (m[2] === 'video-progress' && method === 'POST') {
          if (c.type !== 'video') return no(400, 'bad_request', 'Bu içerik video değil.');
          const step = Number(b.step);
          const total = Number(b.total);
          if (!Number.isInteger(step) || !Number.isInteger(total) || step < 1 || total < 1 || total > 24 || step > total) {
            return no(400, 'bad_request', 'Adım bilgisi geçersiz.');
          }
          let v = viewOf(c.id, me);
          if (!v) { v = { contentId: c.id, studentNo: me, firstOpenedAt: nowIso() }; db.videoViews.push(v); }
          v.lastStep = step;
          v.totalSteps = total;
          v.maxStep = Math.max(v.maxStep || 0, step);
          if (step >= total) v.reachedEnd = true;
          v.updatedAt = nowIso();
          saveDb();
          return ok(200, { ok: true, step: v.lastStep, total: v.totalSteps, reachedEnd: !!v.reachedEnd });
        }
      }
      return no(404, 'not_found', 'Böyle bir adres yok.');
    }

    // ================= VELİ =================
    if (pathname.startsWith('/api/parent/')) {
      const s = guard(ctx, res, 'parent');
      if (!s) return true;
      const myNos = s.acc.rec.studentNos || [];

      if (pathname === '/api/parent/overview' && method === 'GET') {
        return ok(200, myNos.map(student).filter(Boolean).map((st) => {
          const sn = st.studentNo;
          const done = [], notDone = [];
          for (const c of db.contents.filter((x) => x.type === 'assignment' && x.status !== 'draft' && isTargeted(x, sn)).sort(bySentDesc)) {
            const sub = subOf(c.id, sn);
            if (sub && sub.submittedAt) {
              done.push({ title: c.title, topic: topicTitle(c.topicId), submittedAt: sub.submittedAt,
                durationSec: durationSec(sub), ...(({ scorePct, scoreFinal, pendingCount }) => ({ scorePct, scoreFinal, pendingCount }))(grade(c, sub)) });
            } else if (c.status === 'sent') {
              notDone.push({ title: c.title, topic: topicTitle(c.topicId), dueAt: c.dueAt || null,
                status: sub ? 'in_progress' : 'not_started' });
            }
          }
          const videos = db.contents.filter((c) => c.type === 'video' && visibleTo(c, sn)).sort(bySentDesc)
            .map((c) => ({ title: c.title, watched: !!(viewOf(c.id, sn) || {}).completedAt }));
          let notes = db.notes.filter((n) => n.studentNo === sn).sort((x, y) => y.createdAt.localeCompare(x.createdAt))
            .map((n) => ({ id: n.id, text: n.text, fromTeacher: n.fromTeacher, createdAt: n.createdAt, readAt: n.readAt || null }));
          if (hooks.decorateNotes) notes = hooks.decorateNotes(notes, { forParent: true });
          const base = { student: { no: sn, name: fullName(st) }, done, notDone, videos, notes };
          return { ...base, ...(hooks.parentChild ? hooks.parentChild(sn, base) : {}) };
        }));
      }

      if ((m = pathname.match(/^\/api\/parent\/notes\/([\w-]{1,40})\/read$/)) && method === 'POST') {
        const n = db.notes.find((x) => x.id === m[1]);
        if (!n || !myNos.includes(n.studentNo)) return no(404, 'not_found', 'Not bulunamadı.');
        n.readAt ||= nowIso();
        saveDb();
        return ok(200, { ok: true, readAt: n.readAt });
      }
      return no(404, 'not_found', 'Böyle bir adres yok.');
    }

    return false;
  }

  // Sözleşme 4 modülleri için ortak yardımcılar
  const helpers = { LIMITS, nowIso, newId, student, fullName, topicTitle, content, isTargeted, targetNos, visibleTo, subOf, viewOf,
    videoProgressOf, durationSec, avg, bySentDesc, qType, matchView, orderView, uniqueRights, correctRightIdx, safeQuestion, revealedQuestion, scoreOne, grade, scoreSummary,
    assignmentStatus, meta, parseQuestion, parseAnswer, guard, str, matchEntries, pendingItems };
  return { handle, handleRaw, canAccessMedia, helpers };
}

module.exports = { createClassroom };
