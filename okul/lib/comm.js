// Sözleşme 4 §4, §5 (veli mesajı), §11 (sıra düzeni): konuşmadan öğretmene ulaşma, gelen kutusu, duyurular,
// öğrenci akışı (feed), oturma düzeni.
// db.messages = [{id, from:"student"|"parent", studentNo, parentId?, preset?, text?, noteId?, createdAt, seenAt?}]
// db.announcements = [{id, text, createdAt, active}]   db.seating = {cols, order:[studentNo|null]}
'use strict';
const crypto = require('node:crypto');
const { arr, text, responder, roleGuard, query } = require('./c4util');

const PRESETS = {
  help: 'Yardıma ihtiyacım var',
  repeat: 'Tekrar anlatır mısınız?',
  slower: 'Daha yavaş',
  didnt_understand: 'Soruyu anlamadım',
  break: 'Mola istiyorum',
  understood: 'Anladım',
};
const MAX = { student: 300, parent: 500, announcement: 500 };
const GAP_MS = 30 * 1000; // hız sınırı: 30 sn'de 1 mesaj
const SEEN_WINDOW_MS = 24 * 3600 * 1000;

function createComm(env) {
  const { db, saveDb, err, sendJson, h } = env;
  const msgs = () => arr(db, 'messages');
  const anns = () => arr(db, 'announcements');
  const newId = (p) => p + crypto.randomBytes(5).toString('hex');
  const nameOf = (no) => { const st = h.student(no); return st ? h.fullName(st) : no; };

  // Kalıcı hız sınırı: aynı gönderenin son mesajı (db'de) → bekleme süresi sn
  function waitFor(pred) {
    const last = msgs().filter(pred).reduce((t, x) => Math.max(t, Date.parse(x.createdAt) || 0), 0);
    const left = last + GAP_MS - Date.now();
    return left > 0 ? Math.ceil(left / 1000) : 0;
  }

  function inboxItem(x) {
    const o = { id: x.id, from: x.from, kind: x.kind || null, studentNo: x.studentNo, preset: x.preset || null,
      presetLabel: x.preset ? PRESETS[x.preset] : null, text: x.text || null, createdAt: x.createdAt, seenAt: x.seenAt || null };
    if (x.from === 'parent') {
      const p = (db.parents || []).find((v) => v.id === x.parentId);
      o.name = p ? p.name : 'Veli'; o.childName = nameOf(x.studentNo); o.noteId = x.noteId || null;
    } else o.name = nameOf(x.studentNo);
    return o;
  }
  function addParentTaskNotice(parentId, studentNo, title, note) {
    const textVal = `Evde 10 dakika görevi tamamlandı (${title})${note ? `: "${note}"` : '.'}`;
    const x = { id: newId('m-'), from: 'parent', kind: 'family_task', parentId, studentNo, noteId: null, preset: null,
      text: textVal.slice(0, MAX.parent), createdAt: new Date().toISOString(), seenAt: null };
    msgs().push(x);
    if (msgs().length > 1000) db.messages = msgs().slice(-1000);
    saveDb();
    return x;
  }
  const unseenCount = () => msgs().filter((x) => !x.seenAt).length;
  const helpPending = (no) => msgs().filter((x) => x.from === 'student' && x.studentNo === no && !x.seenAt).length;
  const parentMsgView = (x) => ({ id: x.id, text: x.text, noteId: x.noteId || null, createdAt: x.createdAt, seenAt: x.seenAt || null });
  const parentMessagesOf = (no) => msgs().filter((x) => x.from === 'parent' && x.studentNo === no)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(parentMsgView);
  // Notlara veli yanıtlarını ekle ("öğretmen notu altında yanıt")
  function decorateNotes(notes) {
    return notes.map((n) => ({ ...n, replies: msgs().filter((x) => x.from === 'parent' && x.noteId === n.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((x) => ({ id: x.id, text: x.text, createdAt: x.createdAt, seenAt: x.seenAt || null })) }));
  }

  function seating() {
    const st = db.seating && typeof db.seating === 'object' ? db.seating : {};
    const all = db.students.map((s) => s.studentNo);
    const order = Array.isArray(st.order) ? st.order.filter((x) => x === null || all.includes(x)) : [];
    for (const no of all) if (!order.includes(no)) order.push(no);
    return { cols: Number.isInteger(st.cols) ? st.cols : 4, order };
  }

  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    let m;

    // ---------- Öğrenci ----------
    if (pathname === '/api/student/messages') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const me = s.acc.studentNo;
      const preset = b.preset === undefined || b.preset === null || b.preset === '' ? null : b.preset;
      if (preset !== null && (typeof preset !== 'string' || !Object.hasOwn(PRESETS, preset))) return no(400, 'bad_request', 'Bilinmeyen hazır mesaj.');
      const t = text(b.text, MAX.student, { optional: true });
      if (t.error) return no(400, 'bad_request', `Mesaj en fazla ${MAX.student} karakter olabilir.`);
      if (!preset && !t.value) return no(400, 'bad_request', 'Bir düğme seç ya da mesaj yaz.');
      const w = waitFor((x) => x.from === 'student' && x.studentNo === me);
      if (w) return no(429, 'too_many', `Mesajın öğretmenine ulaştı. Yeni mesaj için ${w} sn bekle.`, { retryAfter: w });
      const x = { id: newId('m-'), from: 'student', studentNo: me, preset, text: t.value, createdAt: new Date().toISOString(), seenAt: null };
      msgs().push(x);
      if (msgs().length > 1000) db.messages = msgs().slice(-1000);
      saveDb();
      return ok(201, { ok: true, message: { id: x.id, preset, text: x.text, createdAt: x.createdAt, seenAt: null } });
    }

    if (pathname === '/api/student/feed' && method === 'GET') {
      // Sistem kapalıyken de çalışır: duyuru "Ders henüz başlamadı" ekranında da görünsün
      const s = roleGuard(env, ctx, res, 'student', { allowClosed: true });
      if (!s) return true;
      const me = s.acc.studentNo;
      const since = Date.now() - SEEN_WINDOW_MS;
      const live = env.mods.live ? env.mods.live.activeFor() : null;
      const visible = db.systemOpen ? db.contents.filter((c) => h.visibleTo(c, me)).sort(h.bySentDesc) : [];
      const latest = visible[0] || null;
      const openSup = db.systemOpen && env.mods.support ? env.mods.support.openSupportFor(me) : [];
      return ok(200, {
        systemOpen: !!db.systemOpen,
        announcements: anns().filter((a) => a.active).sort((a, c) => c.createdAt.localeCompare(a.createdAt)).slice(0, 3)
          .map((a) => ({ id: a.id, text: a.text, createdAt: a.createdAt })),
        flexInvite: !!db.participation?.[me]?.invite,
        supportCount: openSup.length,
        latestSupport: openSup[0] ? { id: openSup[0].id, kind: openSup[0].kind, title: openSup[0].title || null } : null,
        contentIds: visible.map((c) => c.id),
        latestContent: latest ? { id: latest.id, type: latest.type, title: latest.title, sentAt: latest.sentAt || null } : null,
        seenMessages: msgs().filter((x) => x.from === 'student' && x.studentNo === me && x.seenAt && Date.parse(x.seenAt) >= since)
          .sort((a, c) => c.seenAt.localeCompare(a.seenAt)).slice(0, 5)
          .map((x) => ({ id: x.id, preset: x.preset || null, presetLabel: x.preset ? PRESETS[x.preset] : null, text: x.text || null, createdAt: x.createdAt, seenAt: x.seenAt })),
        live: db.systemOpen && live ? { active: true, id: live.id } : { active: false },
      });
    }

    // ---------- Veli ----------
    if (pathname === '/api/parent/messages') {
      const s = roleGuard(env, ctx, res, 'parent');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const myNos = s.acc.rec.studentNos || [];
      const t = text(b.text, MAX.parent);
      if (t.error) return no(400, 'bad_request', `Mesaj 1–${MAX.parent} karakter olmalı.`);
      let sn = b.studentNo === undefined || b.studentNo === null || b.studentNo === '' ? null : String(b.studentNo);
      let noteId = null;
      if (b.noteId !== undefined && b.noteId !== null && b.noteId !== '') {
        const n = db.notes.find((x) => x.id === b.noteId);
        if (!n || !myNos.includes(n.studentNo)) return no(404, 'not_found', 'Not bulunamadı.');
        noteId = n.id; sn ||= n.studentNo;
        if (sn !== n.studentNo) return no(400, 'bad_request', 'Not bu öğrenciye ait değil.');
      }
      sn ||= myNos[0];
      if (!sn || !myNos.includes(sn)) return no(404, 'not_found', 'Öğrenci bulunamadı.');
      const pid = s.acc.rec.id;
      const w = waitFor((x) => x.from === 'parent' && x.parentId === pid);
      if (w) return no(429, 'too_many', `Mesajınız iletildi. Yeni mesaj için ${w} sn bekleyin.`, { retryAfter: w });
      const x = { id: newId('m-'), from: 'parent', parentId: pid, studentNo: sn, noteId, preset: null, text: t.value,
        createdAt: new Date().toISOString(), seenAt: null };
      msgs().push(x); saveDb();
      return ok(201, { ok: true, message: parentMsgView(x) });
    }

    // ---------- Öğretmen ----------
    if (!pathname.startsWith('/api/teacher/')) return false;
    const isMine = pathname === '/api/teacher/inbox' || pathname.startsWith('/api/teacher/inbox/')
      || pathname === '/api/teacher/announcements' || pathname.startsWith('/api/teacher/announcements/')
      || pathname === '/api/teacher/seating';
    if (!isMine) return false;
    if (!roleGuard(env, ctx, res, 'teacher')) return true;

    if (pathname === '/api/teacher/inbox' && method === 'GET') {
      const unseen = query(req).get('unseen') === '1';
      return ok(200, { unread: unseenCount(), items: msgs().filter((x) => !unseen || !x.seenAt)
        .sort((a, c) => c.createdAt.localeCompare(a.createdAt)).slice(0, 100).map(inboxItem) });
    }
    if (pathname === '/api/teacher/inbox/seen-all' && method === 'POST') {
      const now = new Date().toISOString(); let count = 0;
      for (const x of msgs()) if (!x.seenAt) { x.seenAt = now; count++; }
      if (count) saveDb();
      return ok(200, { ok: true, count });
    }
    if ((m = pathname.match(/^\/api\/teacher\/inbox\/([\w-]{1,40})\/seen$/)) && method === 'POST') {
      const x = msgs().find((y) => y.id === m[1]);
      if (!x) return no(404, 'not_found', 'Mesaj bulunamadı.');
      x.seenAt ||= new Date().toISOString(); saveDb();
      return ok(200, { ok: true, seenAt: x.seenAt });
    }
    if (pathname === '/api/teacher/announcements') {
      if (method === 'GET') return ok(200, anns().slice().sort((a, c) => c.createdAt.localeCompare(a.createdAt)).slice(0, 20));
      if (method === 'POST') {
        const t = text(b.text, MAX.announcement);
        if (t.error) return no(400, 'bad_request', `Duyuru 1–${MAX.announcement} karakter olmalı.`);
        const a = { id: newId('an-'), text: t.value, createdAt: new Date().toISOString(), active: true };
        anns().push(a);
        if (anns().length > 50) db.announcements = anns().slice(-50);
        saveDb();
        return ok(201, a);
      }
    }
    if ((m = pathname.match(/^\/api\/teacher\/announcements\/([\w-]{1,40})$/)) && method === 'DELETE') {
      const a = anns().find((x) => x.id === m[1]);
      if (!a) return no(404, 'not_found', 'Duyuru bulunamadı.');
      a.active = false; saveDb();
      return ok(200, { ok: true });
    }
    if (pathname === '/api/teacher/seating') {
      if (method === 'GET') return ok(200, seating());
      if (method === 'PUT') {
        const cols = b.cols, order = b.order;
        if (!Number.isInteger(cols) || cols < 2 || cols > 8) return no(400, 'bad_request', 'Sütun sayısı 2–8 olmalı.');
        if (!Array.isArray(order) || order.length > 64) return no(400, 'bad_request', 'Sıra listesi geçersiz.');
        const seen = new Set();
        for (const x of order) {
          if (x === null) continue;
          if (typeof x !== 'string' || !h.student(x) || seen.has(x)) return no(400, 'bad_request', 'Listede bilinmeyen ya da tekrarlı öğrenci var.');
          seen.add(x);
        }
        db.seating = { cols, order: order.slice() };
        saveDb();
        return ok(200, seating());
      }
    }
    return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
  }

  return { handle, helpPending, unseenCount, decorateNotes, parentMessagesOf, addParentTaskNotice, PRESETS };
}

module.exports = { createComm, PRESETS };
