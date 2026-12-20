// Sözleşme 4 §7: konu başına terim sözlüğü (TR / EN / AR). db.glossary = [{id, topicId, term, tr, en, ar}]
'use strict';
const crypto = require('node:crypto');
const { arr, text, responder, roleGuard, query } = require('./c4util');

const MAX = { term: 60, def: 300 };

function createGlossary(env) {
  const { db, saveDb, err, sendJson, h } = env;
  const view = (g) => ({ id: g.id, topicId: g.topicId, topic: h.topicTitle(g.topicId), term: g.term, tr: g.tr, en: g.en || null, ar: g.ar || null });
  const sorted = (list) => list.slice().sort((a, b) => a.term.localeCompare(b.term, 'tr'));
  const forTopics = (ids) => sorted(arr(db, 'glossary').filter((g) => ids.includes(g.topicId))).map(view);

  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const { ok, no } = responder(err, sendJson, res);
    let m;
    if (pathname === '/api/teacher/glossary') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method === 'GET') {
        const tid = query(req).get('topicId');
        return ok(200, sorted(arr(db, 'glossary').filter((g) => !tid || g.topicId === tid)).map(view));
      }
      if (method === 'POST') {
        const b = ctx.body;
        if (!db.topics.some((t) => t.id === b.topicId)) return no(400, 'bad_request', 'Konu bulunamadı.');
        const term = text(b.term, MAX.term), tr = text(b.tr, MAX.def);
        const en = text(b.en, MAX.def, { optional: true }), ar = text(b.ar, MAX.def, { optional: true });
        if (term.error) return no(400, 'bad_request', `Terim 1–${MAX.term} karakter olmalı.`);
        if (tr.error) return no(400, 'bad_request', `Türkçe açıklama 1–${MAX.def} karakter olmalı.`);
        if (en.error || ar.error) return no(400, 'bad_request', `İngilizce/Arapça en fazla ${MAX.def} karakter olabilir.`);
        const key = term.value.toLocaleLowerCase('tr');
        if (arr(db, 'glossary').some((g) => g.topicId === b.topicId && g.term.toLocaleLowerCase('tr') === key)) {
          return no(409, 'duplicate', 'Bu terim bu konuda zaten var.');
        }
        const g = { id: 'g-' + crypto.randomBytes(5).toString('hex'), topicId: b.topicId, term: term.value, tr: tr.value, en: en.value, ar: ar.value };
        db.glossary.push(g); saveDb();
        return ok(201, view(g));
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }
    if ((m = pathname.match(/^\/api\/teacher\/glossary\/([\w-]{1,40})$/))) {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method !== 'DELETE') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const list = arr(db, 'glossary');
      const i = list.findIndex((g) => g.id === m[1]);
      if (i < 0) return no(404, 'not_found', 'Terim bulunamadı.');
      list.splice(i, 1); saveDb();
      return ok(200, { ok: true });
    }
    if (pathname === '/api/student/glossary' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      // Yalnız öğrenciye gönderilmiş içeriklerin konuları
      const topics = [...new Set(db.contents.filter((c) => h.visibleTo(c, me)).map((c) => c.topicId))];
      const tid = query(req).get('topicId');
      return ok(200, forTopics(tid ? topics.filter((t) => t === tid) : topics));
    }
    return false;
  }

  return { handle, forTopics };
}

module.exports = { createGlossary };
