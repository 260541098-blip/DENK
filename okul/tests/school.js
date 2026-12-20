'use strict'
// Exercise production pages against the real request handler without opening a TCP socket.
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  vm = require('node:vm')
const { Readable, Writable } = require('node:stream')
const { JSDOM, VirtualConsole } = require('jsdom')
const assert = require('node:assert/strict')
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'denk-school-'))
process.env.DATA_DIR = temp
process.env.DENK_DB = path.join(temp, 'denk.sqlite')
process.env.DEMO_LOCAL = '1'
const app = require('../server')
const errors = [],
  windows = []
const wait = async (condition, label) => {
  for (let i = 0; i < 200; i++) {
    if (errors.length) throw errors[0]
    if (condition()) return
    await new Promise((resolve) => setTimeout(resolve, 15))
  }
  throw Error('Beklenen işlem tamamlanmadı ' + label)
}
function client() {
  const cookies = {}
  async function fetch(url, opts = {}) {
    const request = Readable.from(opts.body ? [Buffer.from(opts.body)] : [])
    Object.assign(request, {
      method: opts.method || 'GET',
      url,
      headers: {
        ...opts.headers,
        'content-type': 'application/json',
        host: 'school.local',
        origin: 'http://school.local',
        cookie: Object.entries(cookies)
          .map(([k, v]) => k + '=' + v)
          .join('; '),
      },
      socket: { remoteAddress: '127.0.0.1' },
    })
    const headers = {},
      parts = []
    let status
    const res = new Writable({
      write(d, _, cb) {
        parts.push(d)
        cb()
      },
    })
    Object.assign(res, {
      getHeader: (k) => headers[k],
      setHeader: (k, v) => (headers[k] = v),
      writeHead(n, h) {
        status = n
        Object.assign(headers, h)
      },
    })
    const done = new Promise((resolve, reject) => {
      res.on('finish', resolve)
      res.on('error', reject)
    })
    await app.handler(request, res)
    await done
    for (const c of headers['Set-Cookie'] || []) {
      const [k, v] = c.split(';')[0].split('=')
      cookies[k] = v
    }
    const text = Buffer.concat(parts).toString()
    if (status >= 500) throw Error(url + ' ' + status + ' ' + text)
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => JSON.parse(text),
      text: async () => text,
    }
  }
  async function api(url, data, status = 200, method = data ? 'POST' : 'GET') {
    const r = await fetch('/api/' + url, { method, body: data ? JSON.stringify(data) : undefined })
    assert.equal(r.status, status, url + ' ' + (await r.text()).slice(0, 140))
    return r.json()
  }
  async function page(url) {
    const html = await fetch(url.split('#')[0])
    assert.equal(html.status, 200, url)
    const vc = new VirtualConsole()
    vc.on('jsdomError', (e) => {
      if (e.type !== 'not-implemented' || !/navigation/i.test(e.message)) errors.push(e)
    })
    const dom = new JSDOM(await html.text(), {
      url: 'http://school.local' + url,
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      virtualConsole: vc,
    })
    const w = dom.window
    windows.push(w)
    Object.defineProperty(w, 'crypto', { value: require('node:crypto').webcrypto })
    Object.assign(w, {
      TextEncoder,
      TextDecoder,
      AbortSignal,
      confirm: () => true,
      setInterval: () => 0,
      matchMedia: () => ({ matches: false }),
      CSS: { escape: (s) => s },
    })
    w.HTMLElement.prototype.scrollIntoView = () => {}
    w.HTMLDialogElement.prototype.showModal = function () {
      this.open = true
    }
    w.HTMLDialogElement.prototype.close = function () {
      this.open = false
      this.dispatchEvent(new w.Event('close'))
    }
    const pending = new Set()
    w.fetch = async (u, o) => {
      const p = fetch(u, o)
      pending.add(p)
      try {
        return await p
      } finally {
        pending.delete(p)
      }
    }
    const cache = new Map()
    const mod = async (id) => {
      if (!cache.has(id))
        cache.set(
          id,
          (async () => {
            const res = await fetch(id)
            assert.equal(res.status, 200, id)
            return new vm.SourceTextModule(await res.text(), {
              context: dom.getInternalVMContext(),
              identifier: id,
            })
          })(),
        )
      return cache.get(id)
    }
    for (const el of w.document.querySelectorAll('script[src],link[rel=stylesheet]')) {
      const id = new URL(el.src || el.href).pathname
      if (el.type === 'module') {
        const entry = await mod(id)
        await entry.link((dep, ref) => mod(path.posix.resolve(path.posix.dirname(ref.identifier), dep)))
        await entry.evaluate()
      } else {
        const asset = await fetch(id)
        assert.equal(asset.status, 200, id)
        if (el.src)
          new vm.Script(await asset.text(), { filename: id }).runInContext(dom.getInternalVMContext())
      }
    }
    const $ = (q) => w.document.querySelector(q)
    async function settle() {
      await new Promise((r) => setTimeout(r, 20))
      await wait(() => !pending.size, url)
      await new Promise((r) => setTimeout(r, 10))
      if (errors.length) throw errors[0]
    }
    await settle()
    return {
      w,
      $,
      settle,
      click: async (q) => {
        assert($(q), q)
        $(q).click()
        await settle()
      },
    }
  }
  return { api, fetch, page }
}
async function login(c, role, prefix) {
  const home = await c.page('/')
  assert.equal(home.w.document.querySelectorAll('#people button').length, 3)
  await home.click('[data-role="' + role + '"]')
  assert(!home.$('#door-' + role).hidden)
  await home.click('#' + prefix + '-form summary')
  await home.click('#' + prefix + '-form .examples button')
  await home.click('#' + prefix + '-submit')
  assert.equal((await c.api('state')).me?.role, role, home.$('#' + prefix + '-err').textContent)
}
async function run() {
  const t = client(),
    s = client(),
    p = client()
  const shell = await (await t.fetch('/sw.js')).text()
  const entries = JSON.parse(
    shell
      .match(/const SHELL_ASSETS = (\[[^;]+\]);/)[1]
      .replace(/'/g, '"')
      .replace(/,\s*\]/, ']'),
  )
  for (const url of entries) assert.equal((await t.fetch(url)).status, 200, url)
  const tts = await t.api('tts/status')
  if (tts.engines?.piper) {
    const audio = await t.fetch('/api/tts', {
      method: 'POST',
      body: JSON.stringify({ text: 'Merhaba sınıf', voice: 'auto' }),
    })
    assert.equal(audio.status, 200)
    assert.equal((await audio.text()).slice(0, 4), 'RIFF')
    console.log('Okul • yerel Piper ses dosyası üretildi')
  }
  await t.api('denk/state', null, 401)
  await login(t, 'teacher', 'te')
  await login(s, 'student', 'st')
  await login(p, 'parent', 'pa')
  const wrongOwner = await s.fetch('/api/student/contents',{headers:{'x-denk-learner':'1042'}})
  assert.equal(wrongOwner.status,403)
  assert.equal((await wrongOwner.json()).error,'learner_changed')
  const appearance = 'student/appearance'
  await t.api(appearance, null, 403)
  await p.api(appearance, {}, 403, 'PUT')
  await client().api(appearance, null, 401)
  assert.equal((await s.fetch('/api/'+appearance,{headers:{'x-denk-learner':'1042'}})).status,403)
  const style = {theme:3,accent:-1,tone:2,simple:false,name:'pixel',pet:'bilge',paused:true}
  const prior = await s.api(appearance)
  const edit = {revision:prior.revision,style}
  await s.api(appearance,{...edit,style:{...style,pet:'invalid'}},400,'PUT')
  const savedAppearance = await s.api(appearance, edit, 200, 'PUT')
  assert.deepEqual(savedAppearance,{revision:prior.revision+1,style})
  assert.deepEqual(await s.api(appearance,edit,409,'PUT'),savedAppearance)
  assert.deepEqual(await s.api(appearance),savedAppearance)
  console.log('Okul • öğrenci görünümü, rol sınırları ve çakışan kayıtlar geçti')
  await s.api('teacher/class', null, 403)
  await s.api('denk/start', {}, 403)
  await p.api('denk/session', {}, 404)
  const state = await t.api('denk/state')
  assert.equal(state.kids.length, 4)
  assert.equal(state.links.length, 2)
  for (const route of [
    'teacher/class',
    'teacher/contents',
    'teacher/curriculum/meta',
    'teacher/curriculum/bank',
    'teacher/dashboard',
    'teacher/live',
    'teacher/diagrams',
    'teacher/inbox',
    'teacher/seating',
    'teacher/suggestions',
    'teacher/topics',
    'teacher/connect',
    'devices',
    'requests',
    'me/prefs',
  ])
    await t.api(route)
  for (const route of [
    'contents',
    'mentor',
    'outcomes',
    'feed',
    'support',
    'progress',
    'practice/meta',
    'practice/questions',
    'glossary',
    'diagrams',
    'explore',
  ])
    await s.api('student/' + route)
  console.log('Okul • ortak giriş, sınıf listesi, rol sınırları ve mevcut bölüm API’leri geçti')
  const panel = await t.page('/ogretmen.html')
  assert(panel.$('#lesson-link').href.endsWith('/ders/#studio'))
  await panel.click('.section-picker')
  assert.equal(panel.$('.section-picker').getAttribute('aria-expanded'), 'true')
  await panel.click('[data-tab="sinif"]')
  assert.equal(panel.$('.section-picker').getAttribute('aria-expanded'), 'false')
  assert.equal(panel.$('#sys-switch').textContent,'Sınıfı kapat')
  await panel.click('#sys-switch')
  assert.equal((await s.api('state')).systemOpen,false)
  await panel.click('#sys-switch')
  assert.equal((await s.api('state')).systemOpen,true)
  for (const section of ['mufredat', 'icerik', 'sonuc', 'destek', 'gelen', 'sistem', 'sinif']) {
    panel.w.location.hash = section
    await panel.settle()
    assert(!panel.$('#sec-' + section).hidden, section)
    assert(panel.$('#sec-' + section).textContent.trim().length > 15, section)
  }
  for (const route of ['yeni-odev', 'yeni-video', 'canli']) {
    panel.w.location.hash='icerik/'+route
    await panel.settle()
    const section=panel.$('#icerik-box')
    assert(section.textContent.trim().length>30,route)
    if(route!=='canli') assert(section.querySelector('#ed-title'),route)
  }
  const topic=(await t.api('teacher/topics'))[0]
  const task=await t.api('teacher/contents',{
    title:'Birleştirme denemesi',topicId:topic.id,type:'assignment',
    assignment:{questions:[{type:'mc',text:'İki artı iki kaçtır?',options:['Üç','Dört','Beş'],answer:1}]}
  },201)
  await t.api('teacher/contents/'+task.id+'/send',{targets:['1041']})
  const url='student/contents/'+task.id
  const question=(await s.api(url)).questions[0]
  assert(!Object.hasOwn(question,'answer'))
  assert.equal((await s.api(url+'/submit',{answers:{[question.id]:1}})).correct,1)
  await t.api('teacher/contents/'+task.id+'/report')
  await t.api('teacher/contents/'+task.id+'/print')
  console.log('Okul • ödev oluşturma, öğrenciye gönderme, teslim, rapor ve yazdırma verileri geçti')
  const studio = await t.page('/ders/#studio')
  await studio.click('#start [name=ok]')
  await studio.click('#start [type=submit]')
  assert.equal(studio.w.document.body.dataset.page, 'live', studio.$('#notice').textContent)
  const controls = await t.page('/ogretmen.html')
  assert.match(controls.$('#lesson-brief').textContent,/1\. soru.*4 öğrenciden 0 yanıtladı/)
  assert(!controls.$('#lesson-pause').hidden)
  await controls.click('#lesson-pause')
  const paused = (await s.api('state')).lesson
  assert.equal(paused.status,'paused')
  assert(!Object.hasOwn(paused,'answered'))
  assert(!Object.hasOwn(paused,'waiting'))
  const pausedStudent = await s.page('/ogrenci.html')
  assert.match(pausedStudent.$('#lesson-link').textContent,/ara verildi/)
  await controls.click('#lesson-pause')
  assert.equal((await s.api('state')).lesson.status,'active')
  console.log('Okul • bölüm menüsü, sınıfı açma, kapatma, derse ara verme ve devam etme geçti')
  const homework = await s.page('/ogrenci.html')
  assert(!homework.$('#completed').open)
  await homework.click('#completed summary')
  assert(homework.$('#completed').open)
  assert(homework.$('#completed .task'))
  assert(!homework.$('#lesson-actions').hidden)
  // Öğrenci menüsü 4 bölüm: Planım ve Keşfet "Diğer" altında (çocuklar için sadeleştirildi).
  const tabOf = { mentor: 'diger', kesfet: 'diger' }
  for (const tab of ['mentor', 'sinav', 'deney', 'kesfet', 'diger', 'odevler']) {
    homework.w.location.hash = tab
    await homework.settle()
    assert(homework.$('[data-stab="' + (tabOf[tab] || tab) + '"][aria-current]'), tab)
    assert(homework.$('#stage').textContent.trim().length > 15, tab)
  }
  const work = await s.page('/ders/#learn')
  assert(work.$('#answer'))
  assert(work.$('[data-do=panel]'))
  await work.click('[data-do=help]')
  await work.click('#help button[type=submit]')
  assert.equal((await t.api('state')).lesson.waiting, 1)
  await work.click('#answer input[value="1/4"]')
  await work.click('#answer button[type=submit]')
  await wait(() => work.$('main').textContent.includes('Yanıt alındı'), 'yanıt')
  assert.equal((await t.api('denk/state')).replies.length, 1)
  const updated = await t.page('/ogretmen.html')
  assert.match(updated.$('#lesson-brief').textContent,/4 öğrenciden 1 yanıtladı/)
  assert.match(updated.$('#lesson-help').textContent,/1/)
  await s.api('denk/history', null, 403)
  for (const hash of ['sonuc', 'sinif/1041']) {
    panel.w.location.hash = hash
    await panel.settle()
    assert.match(panel.$('#sec-' + hash.split('/')[0] + ' .lesson-history').textContent, /1\/4/)
  }
  await studio.click('[data-do=sections]')
  assert.equal(studio.w.document.querySelectorAll('.school-links a').length, 7)
  await studio.click('[data-do=close]')
  console.log('Okul • 7 öğretmen, 5 öğrenci bölümü, ders başlatma, yardım ve yanıt geçti')
  const note = await t.api('denk/reports', {
    child: '1041',
    text: 'Örnek ders notu',
    home: 'Ev etkinliği',
  })
  const link = state.links.find((l) => l.child === '1041')
  await t.api('denk/reports/' + note.id + '/publish', { rev: note.rev, links: [link.id] })
  const parent = await p.page('/veli.html')
  assert.match(parent.$('#kids').textContent, /Örnek ders notu/)
  const other = client()
  await other.api('login', { role: 'parent', user: 'veli1042', secret: 'veli2026' })
  assert(!JSON.stringify(await other.api('denk/state')).includes('Örnek ders notu'))
  await t.api('denk/reports/' + note.id + '/withdraw', { rev: 2 })
  assert(!JSON.stringify(await p.api('denk/state')).includes('Örnek ders notu'))
  updated.w.confirm = () => false
  await updated.click('#sys-switch')
  assert.equal((await s.api('denk/state')).lesson.status,'active')
  updated.w.confirm = () => true
  await updated.click('#sys-switch')
  assert.equal((await s.api('state')).systemOpen,false)
  assert(updated.$('#lesson-pause').hidden)
  assert.equal((await s.api('denk/state')).lesson.status, 'ended')
  await work.click('[data-do=logout]')
  await s.api('student/contents', null, 401)
  await s.api('denk/state', null, 401)
  console.log('Okul • seçili veliye gönderme, geri çekme, sınıfı kapatma ve ortak çıkış geçti')
}
run()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => {
    for (const w of windows) w.close()
    app.close()
    fs.rmSync(temp, { recursive: true, force: true })
  })
