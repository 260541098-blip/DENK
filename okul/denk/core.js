'use strict'
const { DatabaseSync } = require('node:sqlite')
const { randomUUID: uid, randomBytes, scryptSync, timingSafeEqual } = require('node:crypto')
const { materials, task } = require('./materials')
const { generate } = require('./ai')
const pupils = ['1041', '1042', '1043', '1044']
const people = [
  ['ogretmen', 'Selin', 'teacher', 'sinif2026', 'A'],
  ['ogretmen2', 'Can', 'teacher', 'sinif2026', 'B'],
  ...['Elif', 'Baran', 'Zeynep', 'Mert'].map((n, i) => [
    pupils[i],
    n,
    'student',
    String(i + 1).repeat(4),
    'A',
  ]),
  ['2041', 'Ece', 'student', '5555', 'B'],
  ...['Ayşe', 'Hakan', 'Deniz', 'Suna'].map((n, i) => [
    ['veli1041', 'veli1042', 'veli2', 'baglantisiz'][i],
    n,
    'parent',
    'veli2026',
    null,
  ]),
]
const need = (ok, status = 422, message = 'Bilgileri kontrol et.') => {
  if (!ok) throw Object.assign(Error(message), { status })
}
const clean = (v, n = 400) => {
  need(typeof v === 'string' && v.trim() && v.length <= n)
  return v.trim()
}
const allowed = (x, list) => {
  need(list.includes(x))
  return x
}
function open(file = ':memory:', provider, school) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS users(id PRIMARY KEY,name,role,room,salt,pw,k,prefs DEFAULT '{}');
 CREATE TABLE IF NOT EXISTS sessions(token PRIMARY KEY,id,expiry INTEGER);
 CREATE TABLE IF NOT EXISTS links(id PRIMARY KEY,parent,child,active DEFAULT 1);
 CREATE TABLE IF NOT EXISTS lessons(id PRIMARY KEY,room,doc);
 CREATE TABLE IF NOT EXISTS replies(student,submission,lesson,stage INTEGER,doc, PRIMARY KEY(student,submission), UNIQUE(student,lesson,stage));
 CREATE TABLE IF NOT EXISTS reports(id PRIMARY KEY,room,doc);`)
  const get = (q, ...a) => db.prepare(q).get(...a),
    run = (q, ...a) => db.prepare(q).run(...a),
    all = (q, ...a) => db.prepare(q).all(...a)
  function atomic(f) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const r = f()
      db.exec('COMMIT')
      return r
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  function syncSchool() {
    if (!school) return
    atomic(() => {
      for (const [id, name, role] of school.accounts()) {
        const prior = get('select role,room from users where id=?', id)
        const room = role === 'parent' ? null : 'A'
        if (prior && (prior.role !== role || prior.room !== room))
          throw Error('Canlı ders hesabı sınıf kaydıyla uyuşmuyor.')
        run(
          'insert into users(id,name,role,room,k) values(?,?,?,?,?) on conflict(id) do update set name=excluded.name',
          id,
          name,
          role,
          room,
          randomBytes(32).toString('base64'),
        )
      }
      for (const [parent, child] of school.links())
        run(
          'insert or ignore into links(id,parent,child) values(?,?,?)',
          parent + '-' + child,
          parent,
          child,
        )
    })
  }
  if (school) syncSchool()
  else
    atomic(() => {
      for (const [id, name, role, pass, room] of people) {
        if (get('select id from users where id=?', id)) continue
        const salt = uid()
        run(
          'insert into users(id,name,role,room,salt,pw,k) values(?,?,?,?,?,?,?)',
          id,
          name,
          role,
          room,
          salt,
          scryptSync(pass, salt, 32),
          randomBytes(32).toString('base64'),
        )
      }
      for (const [parent, child] of [
        ['veli1041', '1041'],
        ['veli1042', '1042'],
        ['veli2', '1041'],
      ])
        run(
          'insert or ignore into links(id,parent,child) values(?,?,?)',
          parent + '-' + child,
          parent,
          child,
        )
    })
  const roster = (room) =>
    school ? school.students() : all("select id,name from users where role='student' and room=?", room)
  const rows = (table, room) =>
    all(`select doc from ${table} where room=? order by rowid desc`, room).map((r) => JSON.parse(r.doc))
  const save = (table, v) =>
    run(
      `insert into ${table} values(?,?,?) on conflict(id) do update set doc=excluded.doc`,
      v.id,
      v.room,
      JSON.stringify(v),
    )
  const lookup = (table, id, room) => {
    const row = get(`select doc from ${table} where room=? and id=?`, room, clean(id, 80))
    need(row, 404, 'Kayıt bulunamadı.')
    return JSON.parse(row.doc)
  }
  const replies = (l) =>
    all('select doc from replies where lesson=?', l.id).map((r) => JSON.parse(r.doc))
  const person = (t) =>
    school
      ? schoolUser(t)
      : get(
          'select u.* from users u join sessions s on u.id=s.id where token=? and expiry>?',
          t || '',
          Date.now(),
        )
  function schoolUser(context) {
    const account = school.current(context)
    if (!account) return
    const u = get('select * from users where id=? and role=?', account.key.slice(2), account.role)
    if (u) u.prefs = JSON.stringify(school.prefs(account.key, JSON.parse(u.prefs)))
    return u
  }
  const links = () =>
    all('select l.*,u.name from links l join users u on u.id=l.parent where active=1').filter(
      (l) => !school || school.linked(l.parent, l.child),
    )
  const current = () => {
    const row = get("select doc from lessons where room='A' order by rowid desc limit 1")
    return row && JSON.parse(row.doc)
  }
  function endLesson() {
    const l = current()
    if (l && l.status !== 'ended') {
      l.status = 'ended'
      l.seq++
      save('lessons', l)
    }
  }
  function summary(role) {
    const l = current()
    if (!l || role === 'parent') return null
    const meta = { status: l.status, subject: materials[l.material].subject }
    if (role === 'teacher') {
      const students = new Set(roster(l.room).map(k=>k.id))
      meta.waiting = Object.values(l.help).filter((h) => h.status === 'Alındı').length
      meta.total = students.size
      meta.answered = replies(l).filter(a => a.stage === l.stage && students.has(a.student)).length
      meta.stage = l.stage
      meta.id = l.id
      meta.seq = l.seq
    }
    return meta
  }
  const presence = new Map()
  const attempts = new Map(),
    aiBusy = new Set()
  async function request(method, path, b = {}, token = '', device = 'test') {
    need(b && typeof b === 'object' && !Array.isArray(b))
    const post = method === 'POST'
    need(!school || path !== '/api/session', 404)
    if (path === '/api/session' && post) {
      const id = clean(b.id, 40),
        pass = clean(b.pass, 80),
        now = Date.now()
      const failures = (attempts.get(device) || []).filter((d) => now - d < 60000)
      need(failures.length < 5, 429, 'Bir dakika bekle.')
      const a = get('select * from users where id=?', id)
      if (!a || (b.role && a.role !== b.role) || !timingSafeEqual(scryptSync(pass, a.salt, 32), a.pw)) {
        attempts.set(device, [...failures, now])
        need(false, 401, 'Giriş bilgilerini kontrol et.')
      }
      attempts.delete(device)
      const fresh = uid()
      run('delete from sessions where token=? or expiry<=?', token, now)
      run('insert into sessions values(?,?,?)', fresh, id, now + 12 * 3600000)
      return { cookie: fresh, ok: true }
    }
    if (path === '/api/session' && method === 'DELETE') {
      run('delete from sessions where token=?', token)
      return { cookie: '', ok: true }
    }
    const u = person(token)
    need(u, 401, 'Yeniden giriş yap.')
    const { id, name, role, room } = u
    const me = { id, name, role, room, prefs: JSON.parse(u.prefs) }
    const teacher = () => need(role === 'teacher', 403, 'Yetkin yok.')
    const student = () => need(role === 'student', 403, 'Yetkin yok.')
    const children = () =>
      all(
        'select l.id as link,u.id,u.name,u.room from links l join users u on l.child=u.id where active=1 and parent=?',
        id,
      ).filter((c) => !school || school.linked(id, c.id))
    if (path === '/api/history' && method === 'GET') {
      teacher()
      const kids = new Map(roster(room).map((k) => [k.id, k.name]))
      return rows('lessons', room).map((l) => ({
        subject: materials[l.material].subject,
        startedAt: l.startedAt,
        status: l.status,
        answers: replies(l)
          .filter((a) => kids.has(a.student))
          .map((a) => ({
            student: a.student,
            name: kids.get(a.student),
            stage: a.stage,
            value: a.value,
            result: a.result,
            hint: a.hint,
          })),
      }))
    }
    if (path === '/api/me' && method === 'GET') return me
    if (path === '/api/prefs' && post) {
      const prefs = {
        theme: allowed(b.theme, ['light', 'dark', 'contrast']),
        lang: allowed(b.lang, ['tr', 'en', 'ar', 'ku', 'de', 'fr']),
        size: allowed(b.size, [1, 1.25, 1.5, 2]),
        calm: !!b.calm,
        spacing: !!b.spacing,
        simple: !!b.simple,
      }
      run('update users set prefs=? where id=?', JSON.stringify(prefs), id)
      if (school) school.savePrefs(role, id, prefs)
      return prefs
    }
    if (path === '/api/state' && method === 'GET') {
      if (role === 'parent')
        return {
          me,
          children: children().map((c) => ({
            id: c.id,
            name: c.name,
            reports: rows('reports', c.room)
              .filter((r) => r.child === c.id && r.published?.links.includes(c.link))
              .map((r) => r.published)
              .map(({ text, home, at, rev }) => ({ text, home, at, rev })),
          })),
        }
      const l = rows('lessons', room)[0]
      if (role === 'teacher') {
        const kids = roster(room).map((k) => {
          const last = presence.get(k.id)
          return {
            ...k,
            connected: !!last && Date.now() - last.at < 12000,
            working: !!l && last?.lesson === l.id && last?.stage === l.stage,
          }
        })
        return {
          me,
          kids,
          links: links().filter((a) => kids.some((k) => k.id === a.child)),
          materials,
          reports: rows('reports', room),
          lesson: l,
          replies: l ? replies(l) : [],
        }
      }
      const last = presence.get(id)
      presence.set(id, { ...last, at: Date.now() })
      const out = { me, key: u.k }
      if (l) {
        const m = materials[l.material]
        out.lesson = {
          id: l.id,
          stage: l.stage,
          seq: l.seq,
          privateSeq: l.privateSeq[id] || 0,
          status: l.status,
          mode: l.mode,
          exam: l.exam,
          instruction: l.instruction,
          tasks: [task(m, 0), ...(l.stage ? [task(m, 1)] : [])],
          help: l.help[id],
          support:
            l.stage || l.exam
              ? null
              : l.support[id]?.opened
                ? l.support[id]
                : l.support[id]
                  ? { opened: false }
                  : null,
          answers: replies(l).filter((a) => a.student === id),
        }
      }
      return out
    }
    if (path === '/api/ai' && post) {
      teacher()
      const m = materials[allowed(b.material, Object.keys(materials))]
      need(b.version === m.version, 409, 'Kaynak değişti.')
      // Free text is classified locally. Never send a student's original input.
      const text = clean(b.reason, 260).toLocaleLowerCase('tr')
      const reason = /emin değil|bilmiyor/.test(text)
        ? 'Emin değilim'
        : /boş/.test(text)
          ? 'Boş hücreleri sayma'
          : /göre|renk|tarama/.test(text)
            ? 'Görsel erişim'
            : /ters|payda/.test(text)
              ? 'Pay ve paydayı ters yazma'
              : /topla/.test(text)
                ? 'Parçaları toplama'
                : 'Yetersiz gözlem. Neden atama.'
      need(!aiBusy.has(id), 429, 'Önceki öneri hazırlanıyor.')
      aiBusy.add(id)
      try {
        const result = await generate(m, reason, provider)
        need(person(token), 401)
        return result
      } finally {
        aiBusy.delete(id)
      }
    }
    return atomic(() => {
      need(post || method === 'PATCH', 405)
      if (path === '/api/start') {
        teacher()
        const m = materials[allowed(b.material, Object.keys(materials))]
        need(b.approved === true && m.version === b.version, 409, 'Güncel önizlemeyi onayla.')
        const last = rows('lessons', room)[0]
        need(!last || last.status === 'ended', 409, 'Önce açık dersi bitir.')
        const l = {
          id: uid(),
          room,
          material: m.id,
          startedAt: Date.now(),
          version: m.version,
          stage: 0,
          seq: 1,
          privateSeq: {},
          status: 'active',
          mode: allowed(b.mode, ['Temel', 'Standart', 'Gelişmiş']),
          exam: !!b.exam,
          instruction: m.goal,
          help: {},
          support: {},
        }
        save('lessons', l)
        return { id: l.id }
      }
      const [, , area, key, op] = path.split('/')
      if (area === 'sessions') {
        need(post, 405)
        need(role !== 'parent', 403)
        const l = lookup('lessons', key, room),
          m = materials[l.material]
        need(m.version === l.version, 409, 'Materyal değişti. Yeniden inceleme gerekli.')
        const touch = (k) => (l.privateSeq[k] = (l.privateSeq[k] || 0) + 1)
        if (op === 'answers') {
          student()
          need(b.owner === id, 403)
          const submission = clean(b.submission, 90),
            stage = allowed(b.stage, [0, 1]),
            value = clean(b.value, 600)
          need(b.version === l.version && stage <= l.stage, 409, 'Etkinlik sürümü uyuşmuyor.')
          const old = get('select doc from replies where student=? and submission=?', id, submission)
          if (old) {
            const a = JSON.parse(old.doc)
            need(a.lesson === l.id && a.value === value && a.stage === stage, 409, 'Gönderim çakışması.')
            return a
          }
          need(
            !replies(l).some((a) => a.student === id && a.stage === stage),
            409,
            'Bu soru daha önce yanıtlandı.',
          )
          if (m.options) allowed(value, m.options[stage])
          const late = l.stage !== stage || l.status === 'ended'
          need(l.status !== 'paused' || late, 409, 'Ders duraklatıldı. Yanıtını daha sonra gönder.')
          const a = {
            student: id,
            submission,
            lesson: l.id,
            version: l.version,
            stage,
            value,
            at: Date.now(),
            hint: !!l.support[id]?.opened && stage === 0,
            late,
            result: late
              ? 'İncelemede'
              : !m.options
                ? 'Öğretmen incelemesi'
                : value === m.answers[stage]
                  ? 'Doğru'
                  : 'Yanlış',
          }
          run('insert into replies values(?,?,?,?,?)', id, submission, l.id, stage, JSON.stringify(a))
          return a
        }
        need(l.status !== 'ended' || op === 'grade', 409, 'Ders sona erdi.')
        if (op === 'join') {
          student()
          need(b.stage <= l.stage)
          presence.set(id, { at: Date.now(), lesson: l.id, stage: b.stage })
          return { ok: true }
        } else if (op === 'help') {
          student()
          l.help[id] = { message: clean(b.message, 240), status: 'Alındı', stage: l.stage }
          touch(id)
        } else if (op === 'hint') {
          student()
          need(l.support[id] && !l.stage && !l.exam, 403)
          l.support[id].opened = true
          touch(id)
        } else {
          teacher()
          const members = roster(room).map((k) => k.id)
          if (op === 'seen') {
            const k = allowed(b.student, members)
            need(l.help[k])
            l.help[k].status = allowed(b.status, ['Görüldü', 'Çözüldü'])
            touch(k)
          } else if (op === 'support') {
            need(!l.exam && !l.stage, 403, 'Bağımsız kontrolde ipucu kapalı.')
            need(
              b.approved === true &&
                b.version === m.version &&
                b.material === m.id &&
                l.version === m.version,
              409,
              'Kaynağı tekrar onayla.',
            )
            need(Array.isArray(b.targets) && b.targets.length)
            for (const k of b.targets) {
              allowed(k, members)
              l.support[k] = { text: clean(b.text, 650), opened: !!l.support[k]?.opened }
              touch(k)
            }
          } else if (op === 'grade') {
            const a = replies(l).find((x) => x.submission === b.submission && x.student === b.student)
            need(a && !a.late && !m.options)
            a.result = allowed(b.result, ['Doğru', 'Tekrar gerekli'])
            run(
              'update replies set doc=? where student=? and submission=?',
              JSON.stringify(a),
              a.student,
              a.submission,
            )
          } else {
            need(l.seq === b.seq, 409, 'Ders güncellendi.')
            if (op === 'advance') {
              need(!l.stage && l.status === 'active', 409)
              l.stage = 1
              l.instruction = m.goal
            } else if (op === 'write') l.instruction = clean(b.text, 300)
            else if (op === 'status') l.status = allowed(b.status, ['ended', 'paused', 'active'])
            else need(false, 404)
            l.seq++
          }
        }
        save('lessons', l)
        return { ok: true }
      }
      teacher()
      const kid = (k) =>
        allowed(
          k,
          roster(room).map((s) => s.id),
        )
      if (area === 'links') {
        need(post, 405)
        const link = links().find((a) => a.id === key)
        need(link, 404)
        kid(link.child)
        if (school) school.unlink(link.parent, link.child)
        run('update links set active=0 where id=?', key)
        return { ok: true }
      }
      if (area === 'reports') {
        need(op ? post : !key ? post : method === 'PATCH', 405)
        const r = key ? lookup('reports', key, room) : { id: uid(), room, child: kid(b.child), rev: 0 }
        need(!key || r.rev === b.rev, 409, 'Özet güncellendi. Tekrar kontrol et.')
        if (!op) {
          need(!key || method === 'PATCH')
          r.draft = { text: clean(b.text, 600), home: clean(b.home, 300) }
        } else if (op === 'publish') {
          need(r.draft && Array.isArray(b.links) && b.links.length)
          for (const k of b.links)
            need(
              links().some((a) => a.id === k && a.child === r.child),
              403,
              'Alıcı bağı geçersiz.',
            )
          r.published = { ...r.draft, links: b.links, rev: r.rev + 1, at: Date.now() }
          delete r.draft
        } else if (op === 'withdraw') {
          delete r.published
        } else need(false, 404)
        r.rev++
        save('reports', r)
        return r
      }
      need(false, 404)
    })
  }
  return { request, summary, endLesson, syncSchool, close: () => db.close() }
}
module.exports = { open }
