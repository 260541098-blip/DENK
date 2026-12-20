'use strict'
const fs = require('node:fs'),
  path = require('node:path'),
  { open } = require('./core')
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
}
function handler(core, secure = false) {
  return async (req, res) => {
    const route = req.url.split('?')[0]
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    )
    const send = (status, obj) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(obj))
    }
    try {
      if (!route.startsWith('/api/')) {
        const file = route === '/' ? 'index.html' : route.slice(1)
        if (!/^[a-z0-9-]+\.(html|css|js|woff2|svg)$/.test(file) || req.method !== 'GET')
          return send(404, {})
        const src = path.join(__dirname, 'web', file)
        if (!fs.existsSync(src)) return send(404, {})
        res.writeHead(200, { 'Content-Type': types[file.split('.')[1]] })
        return res.end(fs.readFileSync(src))
      }
      const cookie = req.headers.cookie?.match(/(?:^|; *)denk=([\w-]+)/)?.[1] || ''
      let body = {}
      if (req.method !== 'GET') {
        if (req.headers.origin !== (secure ? 'https' : 'http') + '://' + req.headers.host)
          return send(403, { message: 'İstek reddedildi.' })
        if (req.headers['content-type'] !== 'application/json') return send(415, {})
        const parts = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 16000) return send(413, {})
          parts.push(chunk)
        }
        try {
          body = JSON.parse(Buffer.concat(parts).toString() || '{}')
        } catch {
          return send(422, {})
        }
      }
      const out = await core.request(req.method, route, body, cookie, req.socket.remoteAddress)
      if (Object.hasOwn(out, 'cookie')) {
        res.setHeader(
          'Set-Cookie',
          `denk=${out.cookie}; Path=/; SameSite=Strict; HttpOnly; Max-Age=${out.cookie ? 43200 : 0}${secure ? '; Secure' : ''}`,
        )
        delete out.cookie
      }
      send(200, out)
    } catch (e) {
      send(e.status || 500, { message: e.status ? e.message : 'İşlem tamamlanamadı.' })
    }
  }
}
if (require.main === module) require('../server').start()
module.exports = { handler }
