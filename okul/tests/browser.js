// Offline DOM integration test. Actual application HTTP handler, no listening TCP socket.
const { JSDOM } = require('jsdom'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const { Readable } = require('node:stream')
const core = require('../denk/core').open(':memory:', async () => {
  throw Error('test model offline')
})
const handler = require('../denk/server').handler(core)
const windows = []
const file = (f) => fs.readFileSync(__dirname + '/../denk/web/' + f, 'utf8')
const wait = () => new Promise((r) => setTimeout(r, 25))
async function client(role, id, pass) {
  const dom = new JSDOM(file('index.html'), { runScripts: 'outside-only', url: 'https://denk.local/' })
  const w = dom.window,
    d = w.document
  windows.push(w)
  let cookie = '',
    connected = true
  const $ = (q) => d.querySelector(q)
  const missing = (q) =>
    q + ' bulunamadı ' + $('#notice').textContent + ' ' + $('main').textContent.slice(0, 180)
  const click = async (q) => {
    assert($(q), missing(q))
    $(q).click()
    const deadline = Date.now() + 5000
    do {
      await wait()
      assert(Date.now() < deadline, 'İşlem süresi aşıldı ' + q)
    } while (w.isBusyForTest())
  }
  const act = (k) => click('[data-do="' + k + '"]')
  const set = (q, v) => {
    assert($(q), missing(q))
    $(q).value = v
    $(q).dispatchEvent(new w.Event('input', { bubbles: true }))
  }
  const send = (k) => click('#' + k + ' [type=submit]')
  Object.defineProperty(w, 'crypto', { value: require('node:crypto').webcrypto })
  Object.assign(w, { TextEncoder, TextDecoder, AbortSignal, confirm: () => true, setInterval: () => 0 })
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new w.Event('close'))
  }
  w.fetch = async (url, opts) => {
    if (!connected) throw Error('offline')
    const req = Readable.from(opts.body ? [Buffer.from(opts.body)] : [])
    Object.assign(req, {
      method: opts.method,
      url,
      headers: {
        host: 'denk.local',
        origin: 'http://denk.local',
        'content-type': 'application/json',
        cookie,
      },
      socket: { remoteAddress: id },
    })
    let status, out
    await handler(req, {
      setHeader(k, v) {
        if (k === 'Set-Cookie') cookie = v.split(';')[0]
      },
      writeHead(n) {
        status = n
      },
      end(data) {
        out = JSON.parse(data)
      },
    })
    return { ok: status === 200, status, json: () => out }
  }
  w.eval(
    ['icons.js', 'queue.js', 'app.js'].map(file).join('\n') +
      '\nwindow.tickTest=tick; window.isBusyForTest=()=>busy;',
  )
  await wait()
  async function login(role, id, pass) {
    if ($('#login')) await act('roles')
    await act('role:' + role)
    set('[name=username]', id)
    set('[name=pass]', pass)
    // HTMLFormElement named properties can mask form.id in real browsers.
    // jsdom does not expose controls this way, so simulate the browser lookup.
    const form = $('#login')
    assert.equal(form.elements.namedItem('id'), null)
    Object.defineProperty(form, 'id', { value: form.elements.namedItem('username'), configurable: true })
    await send('login')
  }
  assert.equal(d.querySelectorAll('.people button').length, 3)
  assert(!$('#login'))
  await act('role:' + role)
  assert.equal($('#login input[name=pass]').type, 'password')
  await act('reveal')
  assert.equal($('#login input[name=pass]').type, 'text')
  await act('reveal')
  assert.equal($('#login input[name=pass]').type, 'password')
  await click('.gate summary')
  await act('fill:0')
  assert($('#login input[name=username]').value)
  assert($('#login input[name=pass]').value)
  assert.equal(cookie, '')
  await act('roles')
  if (role === 'teacher') {
    await login(role, id, 'invalid-demo-password')
    assert.match($('#notice').textContent, /Giriş bilgilerini kontrol et/)
    assert.equal($('#login [type=submit]').disabled, false)
    assert.equal(cookie, '')
  }
  await login(role, id, pass)
  assert(!$('#login'), missing('login'))
  assert.equal(d.body.dataset.role, role)
  assert.match(cookie, /^denk=.+/)
  assert.equal($('#notice').textContent, '')
  return { $, set, click, send, act, login, w, tick: () => w.tickTest(), net: (v) => (connected = v) }
}
async function main() {
  const t = await client('teacher', 'ogretmen', 'sinif2026')
  const a = await client('student', '1041', '1111')
  const b = await client('student', '1042', '2222')
  const p = await client('parent', 'veli1041', 'veli2026')
  await t.act('go:studio')
  await t.act('pattern')
  await t.click('[name=ok]')
  await t.send('start')
  assert(t.$('#start'))
  await t.act('pattern')
  await t.click('[name=ok]')
  await t.send('start')
  assert(t.$('#write'))
  for (const c of [a, b]) {
    await c.tick()
    await c.act('go:learn')
    await c.act('help')
    if (c === b) await c.click('#help summary')
    await c.click(
      '[name=message][value="' + (c === a ? 'Taramayı göremedim' : 'Boş olanları saydım') + '"]',
    )
    await c.send('help')
  }
  await t.tick()
  await t.act('go:support')
  assert.match(t.$('main').textContent, /Desenli hücreler/)
  assert.match(t.$('main').textContent, /Karşılaştırma/)
  assert(!a.$('main').textContent.includes('Boş olanları saydım'))
  assert.equal(t.$('#aiOptions').open, false)
  const normal = t.w.fetch
  let count = 0
  t.w.fetch = async (url, opts) => {
    if (url !== '/api/ai') return normal(url, opts)
    count++
    return new Promise((_, reject) =>
      opts.signal.addEventListener('abort', () => reject(Error('cancelled'))),
    )
  }
  await t.tick()
  assert.equal(count, 0)
  await t.click('#aiOptions summary')
  await t.send('ai')
  await t.send('ai')
  assert.equal(count, 1)
  assert(t.$('#ai [type=submit]').disabled)
  await t.click('[name=targets][value="1042"]')
  t.set('#support textarea', 'Soru hangi bölümü soruyor?')
  await t.act('stopAI')
  assert(!t.$('#ai [type=submit]').disabled)
  t.w.fetch = normal
  await t.send('ai')
  assert.match(t.$('main').textContent, /Model yanıtı alınamadı/)
  assert.equal(t.$('#support textarea').value, 'Soru hangi bölümü soruyor?')
  assert(t.$('[name=targets][value="1042"]').checked)
  console.log('DOM • rol seçimi, örnek hesap, çift dokunma, iptal ve destek metni koruma geçti')
  await t.click('#support [name=ok]')
  await t.send('support')
  await b.tick()
  await b.act('hint')
  await b.click('[value="1/4"]')
  await b.send('answer')
  assert.match(b.$('main').textContent, /Yanıt alındı/)
  await a.click('[value="1/4"]')
  await t.act('go:live')
  await t.click('details:has(#write) summary')
  t.set('#write textarea', 'Hücreleri sırayla incele')
  await t.send('write')
  await a.tick()
  assert.match(a.$('#instruction').textContent, /sırayla/)
  await t.act('present')
  assert(!t.$('#sheet').textContent.includes('Elif'))
  assert(!t.$('#sheet').textContent.includes('Taramayı göremedim'))
  await t.act('close')
  a.$('[value="1/4"]').focus()
  await t.act('advance')
  await a.tick()
  assert.equal(a.w.document.activeElement, a.$('[value="1/4"]'))
  assert(a.$('[value="1/4"]').checked)
  a.net(false)
  await a.send('answer')
  assert.match(a.$('main').textContent, /Gönderim bekliyor/)
  await a.act('logout')
  await a.act('lock')
  a.net(true)
  await a.login('student', '1042', '2222')
  assert.match(a.$('#notice').textContent, /başka bir öğrenci/)
  await a.login('student', '1041', '1111')
  assert.equal(a.w.localStorage.length, 0)
  await a.act('go:learn')
  if (a.$('[data-do=next]')) await a.act('next')
  assert(a.$('[value="2/5"]'))
  await a.click('[value="2/5"]')
  await a.send('answer')
  await t.tick()
  assert.match(t.$('main').textContent, /İncelemede/)
  await t.act('end')
  await t.act('go:reports')
  t.set('#draft [name=text]', 'Eş parça gözlemi')
  await t.send('draft')
  await t.click('[name=links]')
  await t.click('[id^=publish-] [type=submit]')
  await p.tick()
  assert.match(p.$('main').textContent, /Eş parça gözlemi/)
  await t.click('[data-do^="withdraw:"]')
  await p.tick()
  assert(!p.$('main').textContent.includes('Eş parça gözlemi'))
  console.log('DOM • üç rol, K1, özel yardım, AI yedeği, devir, geç yanıt, yayın ve geri çekme geçti')
  for (const id of ['F1', 'D1']) {
    await t.act('go:studio')
    await t.act('pick:' + id)
    await t.click('[name=ok]')
    await t.send('start')
    await b.tick()
    await b.act('go:learn')
    for (let i = 0; i < 2; i++) {
      if (id === 'D1')
        b.set('#answer textarea', i ? 'Paylaşmak başkalarına fayda sağlar.' : 'Okuyucu sayısı arttı.')
      else await b.click('[value="' + (i ? 'Gövde' : 'Kök') + '"]')
      if (id === 'D1' && !i) {
        await b.act('access')
        b.set('#prefs [name=lang]', 'ar')
        b.set('#prefs [name=size]', '2')
        await b.send('prefs')
        assert.equal(b.w.document.documentElement.dir, 'rtl')
        assert.equal(b.$('#answer textarea').value, 'Okuyucu sayısı arttı.')
        await t.act('advance')
        b.$('#answer textarea').focus()
        await b.tick()
        assert.equal(b.w.document.activeElement, b.$('#answer textarea'))
        assert.equal(b.$('#answer textarea').value, 'Okuyucu sayısı arttı.')
      }
      await b.send('answer')
      assert.match(b.$('#work').textContent, /Yanıt alındı/)
      if (!i) {
        if (id !== 'D1') await t.act('advance')
        await b.tick()
        await b.act('next')
      }
    }
    await t.tick()
    await t.act('end')
    console.log('DOM • ' + id + ' ve takip sorusu geçti')
  }
}
main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => {
    windows.forEach((w) => w.close())
    core.close()
  })
