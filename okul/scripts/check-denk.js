'use strict'
// Static production assets run directly under Node, without a bundler.
const fs = require('node:fs'),
  path = require('node:path'),
  { Script } = require('node:vm')
const { JSDOM } = require('jsdom'),
  assert = require('node:assert/strict')
const root = path.join(__dirname, '../denk'),
  web = path.join(root, 'web')
for (const dir of [root, web]) {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js')))
    new Script(fs.readFileSync(path.join(dir, file), 'utf8'), { filename: file })
}
const dom = new JSDOM(fs.readFileSync(path.join(web, 'index.html'), 'utf8'))
for (const asset of dom.window.document.querySelectorAll('[src],[href]')) {
  const rel = asset.getAttribute('src') || asset.getAttribute('href')
  const base = rel.startsWith('/') ? path.join(root,'../public') : web
  assert(fs.existsSync(path.join(base,rel)),rel)
}
const { materials, task } = require('../denk/materials')
for (const m of Object.values(materials)) {
  for (let i = 0; i < 2; i++) {
    const t = task(m, i)
    assert(t.question && t.goal && !t.answers && !t.source)
    if (t.options) assert(t.options.includes(m.answers[i]))
    if (t.shape) assert.equal(t.shape.reduce((a, b) => a + b) + '/' + t.shape.length, m.answers[i])
  }
}
for (const file of ['room.svg', 'people.svg']) {
  new JSDOM(fs.readFileSync(path.join(web, file), 'utf8'), { contentType: 'image/svg+xml' })
  assert(fs.readFileSync(path.join(web, 'sw.js'), 'utf8').includes('/' + file))
}
console.log('Denk • JavaScript, giriş dosyaları, SVG ve üç dersin veri kontrolleri geçti.')

const project = path.dirname(root)
for (const rel of [
  'server.js',
  'seed.js',
  'public/sw.js',
  ...fs
    .readdirSync(path.join(project, 'lib'))
    .filter((file) => file.endsWith('.js'))
    .map((file) => 'lib/' + file),
]) {
  new Script(fs.readFileSync(path.join(project, rel), 'utf8'), { filename: rel })
}
const { SourceTextModule } = require('node:vm')
for (const f of fs.readdirSync(path.join(project, 'public/js')).filter((f) => f.endsWith('.js'))) {
  new SourceTextModule(fs.readFileSync(path.join(project,'public/js',f),'utf8'), {identifier:f})
}
for (const page of ['index', 'ogretmen', 'ogrenci', 'veli', 'yazdir']) {
  const pageDom = new JSDOM(fs.readFileSync(path.join(project, 'public', page + '.html'), 'utf8'))
  const d = pageDom.window.document
  for (const asset of d.querySelectorAll('script[src],link[href]')) {
    const rel = asset.getAttribute('src') || asset.getAttribute('href')
    assert(fs.existsSync(path.join(project, 'public', rel)), rel)
  }
  const ids = Array.from(d.querySelectorAll('[id]'), (el) => el.id)
  assert.equal(ids.length, new Set(ids).size, page)
  pageDom.window.close()
}
console.log('Denk • Eşit Sınıf sunucusu, modüller ve beş sayfanın yerel dosyaları doğrulandı.')
