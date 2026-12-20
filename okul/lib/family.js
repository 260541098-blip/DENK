// Sözleşme 4 §5: aile görevi ("Evde 10 dakika") ve kural tabanlı veli özeti.
// db.familyTasks = [{id, topicId, title, steps[], talkQuestion, note, targets, createdAt, active, done:{studentNo:{done,note,at}}}]
'use strict';
const crypto = require('node:crypto');
const { arr, text, responder, roleGuard } = require('./c4util');

const MAX = { title: 120, step: 200, steps: 5, talk: 300, note: 300 };
const DEFAULT_NOTE = 'Konuyu bilmeniz gerekmez.';
const DISCLAIMER = 'Bu kesin bir yargı değildir; öğretmenin gözlemleriyle birlikte düşünün.';

function createFamily(env) {
  const { db, saveDb, err, sendJson, h } = env;
  const tasks = () => arr(db, 'familyTasks');
  const targeted = (t, no) => t.targets === 'all' || (Array.isArray(t.targets) && t.targets.includes(no));
  const targetNos = (t) => db.students.map((s) => s.studentNo).filter((no) => targeted(t, no));

  function teacherView(t) {
    const nos = targetNos(t);
    const done = nos.map((no) => { const d = (t.done || {})[no]; return { studentNo: no, name: h.fullName(h.student(no)),
      done: !!(d && d.done), note: d && d.note ? d.note : null, at: d ? d.at : null }; });
    return { id: t.id, topicId: t.topicId || null, topic: t.topicId ? h.topicTitle(t.topicId) : '', title: t.title, steps: t.steps,
      talkQuestion: t.talkQuestion, note: t.note, targets: t.targets, createdAt: t.createdAt, active: t.active !== false,
      targetCount: nos.length, doneCount: done.filter((x) => x.done).length, done };
  }
  function parentView(t, no) {
    const d = (t.done || {})[no];
    return { id: t.id, title: t.title, topic: t.topicId ? h.topicTitle(t.topicId) : '', steps: t.steps, talkQuestion: t.talkQuestion,
      note: t.note, createdAt: t.createdAt, done: !!(d && d.done), doneNote: d && d.note ? d.note : null, doneAt: d && d.done ? d.at : null };
  }
  const tasksFor = (no) => tasks().filter((t) => t.active !== false && targeted(t, no))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((t) => parentView(t, no));

  // Kural tabanlı veli özeti — soru bazında detay yok, yalnız genel durum
  function summary(no, base) {
    const good = [], attention = [];
    const now = Date.now();
    const asg = db.contents.filter((c) => c.type === 'assignment' && c.status === 'sent' && h.isTargeted(c, no));
    const done = base.done || [], notDone = base.notDone || [];
    if (asg.length && notDone.length === 0) good.push('Gönderilen tüm ödevleri tamamladı.');
    const finals = done.filter((d) => d.scoreFinal && typeof d.scorePct === 'number').slice(0, 5);
    const avgScore = finals.length ? finals.reduce((x, d) => x + d.scorePct, 0) / finals.length : null;
    if (avgScore !== null && avgScore >= 70) good.push('Son ödevlerinde konuları büyük ölçüde kavramış görünüyor.');
    const watched = (base.videos || []).filter((v) => v.watched).length;
    if (watched) good.push(`${watched} konu videosunu izledi.`);
    const ctl = env.mods.support ? env.mods.support.controlsOf(no) : [];
    if (ctl.some((c) => c.controlResult === 'correct' && c.firstResult !== 'correct')) good.push('Öğretmen desteğinden sonra benzer bir soruyu kendi başına çözdü.');
    if (tasksFor(no).some((t) => t.done)) good.push('Evde aile görevini birlikte yaptınız.');

    const overdue = notDone.filter((d) => d.dueAt && Date.parse(d.dueAt) < now);
    if (overdue.length) attention.push(`Süresi geçmiş ${overdue.length} ödev henüz teslim edilmedi.`);
    const half = notDone.filter((d) => d.status === 'in_progress');
    if (half.length) attention.push(`${half.length} ödeve başladı ama bitirmedi.`);
    if (avgScore !== null && avgScore < 50) attention.push('Son ödevlerde zorlandığı noktalar var; öğretmen destek planlıyor.');
    const unwatched = (base.videos || []).filter((v) => !v.watched).length;
    if (unwatched) attention.push(`${unwatched} video henüz izlenmedi.`);
    if (!good.length) good.push('Henüz değerlendirilecek kadar veri yok.');
    if (!attention.length) attention.push('Şu an özellikle dikkat edilecek bir nokta görünmüyor.');
    return { good, attention, disclaimer: DISCLAIMER };
  }

  function parseTask(b) {
    if (b.topicId !== undefined && b.topicId !== null && b.topicId !== '' && !db.topics.some((t) => t.id === b.topicId)) return { error: 'Konu bulunamadı.' };
    const title = text(b.title, MAX.title);
    if (title.error) return { error: `Başlık 1–${MAX.title} karakter olmalı.` };
    if (!Array.isArray(b.steps) || b.steps.length < 1 || b.steps.length > MAX.steps) return { error: `1–${MAX.steps} adım olmalı.` };
    const steps = [];
    for (const st of b.steps) { const r = text(st, MAX.step); if (r.error) return { error: `Her adım 1–${MAX.step} karakter olmalı.` }; steps.push(r.value); }
    const talk = text(b.talkQuestion, MAX.talk);
    if (talk.error) return { error: `Sohbet sorusu 1–${MAX.talk} karakter olmalı.` };
    const note = text(b.note, MAX.note, { optional: true });
    if (note.error) return { error: `Not en fazla ${MAX.note} karakter olabilir.` };
    let targets;
    if (b.targets === 'all' || b.targets === undefined) targets = 'all';
    else if (Array.isArray(b.targets) && b.targets.length) {
      targets = [...new Set(b.targets.map(String))];
      if (!targets.every((no) => h.student(no))) return { error: 'Listede olmayan öğrenci var.' };
    } else return { error: 'Hedef: tüm sınıf ya da öğrenci listesi.' };
    return { task: { topicId: b.topicId || null, title: title.value, steps, talkQuestion: talk.value, note: note.value || DEFAULT_NOTE, targets } };
  }

  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    let m;
    if (pathname === '/api/teacher/family-tasks') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method === 'GET') return ok(200, tasks().filter((t) => t.active !== false).sort((a, c) => c.createdAt.localeCompare(a.createdAt)).map(teacherView));
      if (method === 'POST') {
        const p = parseTask(b);
        if (p.error) return no(400, 'bad_request', p.error);
        const t = { id: 'ft-' + crypto.randomBytes(5).toString('hex'), ...p.task, createdAt: new Date().toISOString(), active: true, done: {} };
        tasks().push(t); saveDb();
        return ok(201, teacherView(t));
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }
    if ((m = pathname.match(/^\/api\/teacher\/family-tasks\/([\w-]{1,40})$/))) {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method !== 'DELETE') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const t = tasks().find((x) => x.id === m[1] && x.active !== false);
      if (!t) return no(404, 'not_found', 'Görev bulunamadı.');
      t.active = false; saveDb();
      return ok(200, { ok: true });
    }
    if ((m = pathname.match(/^\/api\/parent\/family-tasks\/([\w-]{1,40})$/))) {
      const s = roleGuard(env, ctx, res, 'parent');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const myNos = s.acc.rec.studentNos || [];
      const sn = b.studentNo === undefined || b.studentNo === null || b.studentNo === '' ? myNos[0] : String(b.studentNo);
      const t = tasks().find((x) => x.id === m[1] && x.active !== false);
      if (!t || !sn || !myNos.includes(sn) || !targeted(t, sn)) return no(404, 'not_found', 'Görev bulunamadı.');
      if (typeof b.done !== 'boolean') return no(400, 'bad_request', '"done" true ya da false olmalı.');
      const note = text(b.note, MAX.note, { optional: true });
      if (note.error) return no(400, 'bad_request', `Not en fazla ${MAX.note} karakter olabilir.`);
      t.done ||= {};
      const prev = t.done[sn] || {};
      const wasDone = !!prev.done;
      t.done[sn] = { done: b.done, note: b.note === undefined ? prev.note || null : note.value, at: new Date().toISOString() };
      saveDb();
      if (b.done && !wasDone && env.mods.comm?.addParentTaskNotice) {
        env.mods.comm.addParentTaskNotice(s.acc.rec.id, sn, t.title, t.done[sn].note);
      }
      return ok(200, { ok: true, done: t.done[sn].done, note: t.done[sn].note, at: t.done[sn].at });
    }
    return false;
  }

  return { handle, tasksFor, summary };
}

module.exports = { createFamily };
