const test = require('node:test'),
  assert = require('node:assert/strict')
const { open } = require('../denk/core')
const { generate, valid } = require('../denk/ai')
const { materials } = require('../denk/materials')
async function session(db, id, pass) {
  const { cookie } = await db.request('POST', '/api/session', { id, pass })
  return (path = '/state', b, method) =>
    db.request(method || (b ? 'POST' : 'GET'), '/api' + path, b, cookie)
}
const fails = (p, n) => assert.rejects(p, (e) => e.status === n)
const start = { material: 'K1', approved: true, version: 1, mode: 'Gelişmiş' }
test('T01 T02 T05 T06 T22 T24 T26 T27 T34 • sınıf sınırı, yanıtlar ve kalıcılık', async (t) => {
  const fs = require('fs'),
    dir = fs.mkdtempSync('/tmp/denk-check-'),
    file = dir + '/test.sqlite'
  let db = open(file)
  t.after(() => {
    db.close()
    fs.rmSync(dir, { recursive: true })
  })
  const teacher = await session(db, 'ogretmen', 'sinif2026')
  const kids = await Promise.all(
    [0, 1, 2, 3].map((i) => session(db, String(i + 1041), String(i + 1).repeat(4))),
  )
  const [a, b] = kids
  await fails(a('/start', start), 403)
  const { id } = await teacher('/start', start),
    base = '/sessions/' + id + '/'
  for (const k of kids) {
    const s = await k()
    assert.equal(s.lesson.id, id)
    assert(!s.lesson.tasks[0].answers)
    assert(!s.materials)
  }
  const other = await session(db, 'ogretmen2', 'sinif2026')
  await fails(other(base + 'advance', { seq: 1 }), 404)
  await a(base + 'help', { message: 'Taramayı göremedim' })
  assert.equal((await b()).lesson.privateSeq, 0)
  assert.equal((await b()).lesson.help, undefined)
  assert.equal((await teacher()).lesson.help['1041'].status, 'Alındı')
  const support = { ...start, targets: ['1042'], text: 'Örnek' }
  await teacher(base + 'support', support)
  await b(base + 'hint', {})
  const answer = { owner: '1041', submission: 'first', stage: 0, value: '1/4', version: 1 }
  assert.equal((await a(base + 'answers', answer)).hint, false)
  assert.equal((await b(base + 'answers', { ...answer, owner: '1042' })).hint, true)
  await teacher(base + 'advance', { seq: 1 })
  await fails(teacher(base + 'support', support), 403)
  assert.equal((await b()).lesson.support, null)
  assert.equal((await kids[2](base + 'answers', { ...answer, owner: '1043' })).result, 'İncelemede')
  await kids[2](base + 'answers', { ...answer, owner: '1043' })
  await a(base + 'answers', answer)
  await fails(a(base + 'answers', { ...answer, value: '3/4' }), 409)
  assert.equal((await teacher()).replies.length, 3)
  db.close()
  db = open(file)
  const tc = await session(db, 'ogretmen', 'sinif2026')
  assert.equal((await tc()).replies.length, 3)
  await tc(base + 'status', { seq: 2, status: 'ended' })
  const exam = await tc('/start', { ...start, exam: true })
  await fails(tc('/sessions/' + exam.id + '/support', support), 403)
})
test('T07 T08 T22 T28 • rapor sürümü, alıcı, iptal', async (t) => {
  const db = open()
  t.after(() => db.close())
  const tc = await session(db, 'ogretmen', 'sinif2026')
  const [a, b, c, d] = await Promise.all(
    ['veli1041', 'veli1042', 'veli2', 'baglantisiz'].map((x) => session(db, x, 'veli2026')),
  )
  const draft = { child: '1041', text: 'Hafta', home: 'Katla' }
  const r = await tc('/reports', draft),
    path = '/reports/' + r.id
  assert.equal((await a()).children[0].reports.length, 0)
  await fails(a(path + '/publish', { rev: 1 }), 403)
  await fails(tc(path + '/publish', { rev: 1, links: ['veli1042-1042'] }), 403)
  const publish = (rev) => tc(path + '/publish', { rev, links: ['veli1041-1041'] })
  await publish(1)
  await fails(publish(1), 409)
  assert.equal((await d()).children.length, 0)
  for (const f of [b, c]) assert.equal((await f()).children[0].reports.length, 0)
  await tc(path, { ...draft, rev: 2, text: 'Yeni' }, 'PATCH')
  assert.equal((await a()).children[0].reports[0].text, 'Hafta')
  await publish(3)
  assert.equal((await a()).children[0].reports[0].text, 'Yeni')
  await tc(path + '/withdraw', { rev: 4 })
  assert.equal((await a()).children[0].reports.length, 0)
  await tc(path, { ...draft, rev: 5 }, 'PATCH')
  await publish(6)
  await tc('/links/veli1041-1041', {})
  assert.equal((await a()).children.length, 0)
})
test('T14 T35 • kurgusal hatalı sağlayıcı', async () => {
  const m = materials.K1
  const draft = {
    id: 'K1',
    version: 1,
    quote: m.source,
    observation: 'Örnek',
    uncertainty: 'Belirsiz',
    check: 'Neyi saydın?',
    alternative: 'Desen kullan',
    follow: 'İki eş parçadan biri?',
    key: '1/2',
  }
  assert(valid(draft, m))
  assert(!valid({ ...draft, version: 2 }, m))
  const fake = async () => ({
    ok: true,
    json: async () => ({ response: JSON.stringify({ ...draft, quote: 'Hayali alıntı' }) }),
  })
  assert.equal((await generate(m, '', fake)).verified, false)
  assert.equal(
    (
      await generate(m, '', async () => {
        throw new Error()
      })
    ).verified,
    false,
  )
})
module.exports = { session }
test('T09 T19 T32 • oturum, kişisel tercihler ve üç düzen', async (t) => {
  const db = open()
  t.after(() => db.close())
  const a = await session(db, '1041', '1111')
  const b = await session(db, '1042', '2222')
  const tc = await session(db, 'ogretmen', 'sinif2026')
  await a('/prefs', { theme: 'dark', size: 2, lang: 'ar', simple: true })
  assert.equal((await a()).me.prefs.lang, 'ar')
  assert.deepEqual((await b()).me.prefs, {})
  await a('/session', {}, 'DELETE')
  await fails(a(), 401)
  await fails(db.request('POST', '/api/session', { role: 'parent', id: '1042', pass: '2222' }), 401)
  for (const mode of ['Temel', 'Standart', 'Gelişmiş']) {
    const l = await tc('/start', { ...start, mode })
    assert.equal((await b()).lesson.mode, mode)
    assert.deepEqual((await tc()).replies, [])
    await tc('/sessions/' + l.id + '/status', { seq: 1, status: 'ended' })
  }
})
test('T25 T35 • karışan hesap ve eski onay reddedilir', async (t) => {
  const db = open()
  t.after(() => db.close())
  const a = await session(db, '1041', '1111'),
    tc = await session(db, 'ogretmen', 'sinif2026')
  await fails(tc('/start', { ...start, version: 0 }), 409)
  const { id } = await tc('/start', start)
  await fails(
    a('/sessions/' + id + '/answers', {
      owner: '1042',
      value: '1/4',
      submission: 'x',
      stage: 0,
      version: 1,
    }),
    403,
  )
  await fails(tc('/sessions/' + id + '/support', { ...start, targets: ['2041'], text: 'Deneme' }), 422)
  assert.equal((await a()).lesson.support, null)
})
