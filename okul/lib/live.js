// Sözleşme 4 §12: canlı soru (hafif). Öğretmen bir soruyu "Şimdi sor" ile yollar; öğrenciler cevaplar;
// öğretmen dağılımı 2 sn yoklamayla görür. Puana katılmaz; öğrenciye doğru cevap gösterilmez.
// db.live = {id, contentId, qid, question, startedAt, endedAt|null, answers:{studentNo: kayıtBiçimi}}
'use strict';
const crypto = require('node:crypto');
const { responder, roleGuard } = require('./c4util');

function createLive(env) {
  const { db, saveDb, err, sendJson, h } = env;
  const cur = () => (db.live && typeof db.live === 'object' ? db.live : null);
  const activeFor = () => { const l = cur(); return l && !l.endedAt ? l : null; };
  const cid = (l) => 'live:' + l.id;

  function teacherView(l) {
    if (!l) return { active: false };
    const q = l.question;
    const t = h.qType(q);
    const nos = db.students.map((s) => s.studentNo);
    const answers = l.answers || {};
    const dist = { blank: 0, correct: 0 };
    if (t === 'mc') dist.mc = q.options.map(() => 0);
    else if (t === 'tf') dist.tf = { true: 0, false: 0 };
    else if (t === 'match' || t === 'order') dist[t] = { correct: 0, partial: 0, wrong: 0 };
    else if (t === 'fill') dist.fill = { correct: 0, wrong: 0, samples: [] };
    else dist.open = [];
    let answered = 0;
    for (const no of nos) {
      if (!Object.hasOwn(answers, no)) continue;
      answered++;
      const v = answers[no];
      const sc = h.scoreOne(q, v, null);
      if (sc.result === 'blank') { dist.blank++; continue; }
      if (sc.result === 'correct') dist.correct++;
      if (t === 'mc') dist.mc[v]++;
      else if (t === 'tf') dist.tf[String(v)]++;
      else if (t === 'match' || t === 'order') dist[t][sc.result]++;
      else if (t === 'fill') { dist.fill[sc.result === 'correct' ? 'correct' : 'wrong']++; dist.fill.samples.push(v); }
      else dist.open.push(v); // isimsiz
    }
    return { active: !l.endedAt, id: l.id, contentId: l.contentId, qid: l.qid, startedAt: l.startedAt, endedAt: l.endedAt || null,
      question: { ...q, type: t }, answered, total: nos.length, distribution: dist,
      students: nos.map((no) => ({ studentNo: no, name: h.fullName(h.student(no)), answered: Object.hasOwn(answers, no) })) };
  }

  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);

    if (pathname === '/api/teacher/live') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method === 'GET') return ok(200, teacherView(cur()));
      if (method === 'POST') {
        const c = h.content(String(b.contentId || ''));
        if (!c || c.type !== 'assignment') return no(404, 'not_found', 'Ödev bulunamadı.');
        const q = c.assignment.questions.find((x) => x.id === b.qid);
        if (!q) return no(404, 'not_found', 'Soru bulunamadı.');
        const prev = activeFor();
        if (prev) prev.endedAt = new Date().toISOString();
        db.live = { id: 'lv-' + crypto.randomBytes(5).toString('hex'), contentId: c.id, qid: q.id, question: JSON.parse(JSON.stringify(q)),
          startedAt: new Date().toISOString(), endedAt: null, answers: {} };
        saveDb();
        return ok(201, teacherView(db.live));
      }
      if (method === 'DELETE') {
        const l = activeFor();
        if (!l) return no(409, 'no_live', 'Şu an canlı soru yok.');
        l.endedAt = new Date().toISOString(); saveDb();
        return ok(200, { ok: true, ...teacherView(l) });
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }

    if (pathname === '/api/student/live') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const l = activeFor();
      if (method === 'GET') {
        if (!l) return ok(200, { active: false });
        const answered = Object.hasOwn(l.answers, me);
        let myAnswer = null;
        if (answered && l.answerViews && Object.hasOwn(l.answerViews, me)) myAnswer = l.answerViews[me];
        return ok(200, { active: true, id: l.id, question: h.safeQuestion(cid(l), l.question, me), myAnswer, answered });
      }
      if (method === 'POST') {
        if (!l || (b.id !== undefined && b.id !== l.id)) return no(409, 'no_live', 'Canlı soru bitti.');
        const p = h.parseAnswer(cid(l), l.question, me, b.answer);
        if (p.error) return no(400, 'bad_request', p.error);
        l.answers[me] = p.value;
        l.answerViews ||= {};
        l.answerViews[me] = b.answer === undefined ? null : b.answer;
        saveDb();
        return ok(200, { ok: true });
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }
    return false;
  }

  return { handle, activeFor };
}

module.exports = { createLive };
