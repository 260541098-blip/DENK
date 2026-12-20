// Video dosyaları: diske akışla yükleme ve Range destekli sunum. Sıfır bağımlılık.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const MAX_BYTES = 200 * 1024 * 1024; // video: 200 MB
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // görsel şema: 8 MB
const TYPES = {
  'video/mp4': '.mp4', 'video/webm': '.webm',
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp',
};
const MIME = {
  '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
};
const NAME_RE = /^[a-f0-9]{32}\.(mp4|webm|png|jpg|webp)$/; // sunucu üretir; başka ad kabul edilmez

function createMedia(dir, { err, sendJson }) {
  fs.mkdirSync(dir, { recursive: true });
  // Yarım kalmış yüklemeleri temizle
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.part')) fs.unlink(path.join(dir, f), () => {});

  const fileOf = (name) => (NAME_RE.test(name) ? path.join(dir, name) : null);
  const exists = (name) => { const f = fileOf(name); return !!f && fs.existsSync(f); };
  const remove = (name) => { const f = fileOf(name); if (f) fs.unlink(f, () => {}); };

  // Hata yanıtı gönder, sonra bağlantıyı kapat (kalan gövdeyi okumaya gerek yok)
  function reject(req, res, status, code, msg) {
    if (res.headersSent) { req.destroy(); return; }
    res.setHeader('Connection', 'close');
    res.on('finish', () => setImmediate(() => req.destroy()));
    err(res, status, code, msg);
  }

  // Ham gövde → data/media/<rand>.<ext>; başarıda onDone(name, size) çağrılır
  function upload(req, res, onDone) {
    const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const ext = TYPES[ct];
    if (!ext) return reject(req, res, 415, 'bad_media_type', 'Yalnız MP4, WebM video ya da PNG, JPG, WebP görsel yüklenebilir.');
    const isImg = ct.startsWith('image/');
    const limit = isImg ? MAX_IMAGE_BYTES : MAX_BYTES;
    const declared = req.headers['content-length'];
    if (declared !== undefined && !(Number(declared) <= limit)) {
      return reject(req, res, 413, 'too_large', isImg ? 'Görsel en fazla 8 MB olabilir.' : 'Video en fazla 200 MB olabilir.');
    }
    const name = crypto.randomBytes(16).toString('hex') + ext;
    const final = path.join(dir, name);
    const tmp = final + '.part';
    const out = fs.createWriteStream(tmp, { flags: 'wx' });
    let size = 0, failed = false;

    const fail = (status, code, msg) => {
      if (failed) return;
      failed = true;
      req.unpipe(out);
      out.destroy();
      fs.unlink(tmp, () => {});
      reject(req, res, status, code, msg);
    };
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) fail(413, 'too_large', isImg ? 'Görsel en fazla 8 MB olabilir.' : 'Video en fazla 200 MB olabilir.');
    });
    req.on('aborted', () => fail(400, 'aborted', 'Yükleme yarıda kesildi.'));
    req.on('error', () => fail(400, 'aborted', 'Yükleme yarıda kesildi.'));
    out.on('error', () => fail(500, 'write_failed', 'Dosya yazılamadı.'));
    out.on('finish', () => {
      if (failed) return;
      if (size === 0) { fs.unlink(tmp, () => {}); return err(res, 400, 'empty', 'Dosya boş.'); }
      fs.rename(tmp, final, (e) => {
        if (e) { fs.unlink(tmp, () => {}); return err(res, 500, 'write_failed', 'Dosya yazılamadı.'); }
        onDone(name, size, MIME[ext]);
      });
    });
    req.pipe(out);
  }

  // GET/HEAD /media/<name> — yetki çağıranda kontrol edilir
  function serve(req, res, name) {
    const file = fileOf(name);
    if (!file) return err(res, 404, 'not_found', 'Dosya bulunamadı.');
    fs.stat(file, (e, st) => {
      if (e || !st.isFile()) return err(res, 404, 'not_found', 'Dosya bulunamadı.');
      const total = st.size;
      const headers = {
        'Content-Type': MIME[path.extname(name)],
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'private, no-cache',
      };
      const range = req.headers.range;
      let start = 0, end = total - 1, status = 200;
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim()); // tek aralık
        if (!m || (m[1] === '' && m[2] === '')) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` }); return res.end();
        }
        if (m[1] === '') { // son N bayt
          start = Math.max(0, total - Number(m[2]));
        } else {
          start = Number(m[1]);
          if (m[2] !== '') end = Math.min(Number(m[2]), total - 1);
        }
        if (start > end || start >= total) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` }); return res.end();
        }
        status = 206;
        headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
      }
      headers['Content-Length'] = end - start + 1;
      res.writeHead(status, headers);
      if (req.method === 'HEAD') return res.end();
      const rs = fs.createReadStream(file, { start, end });
      rs.on('error', () => res.destroy());
      rs.pipe(res);
    });
  }

  return { upload, serve, exists, remove, NAME_RE, MAX_BYTES };
}

module.exports = { createMedia };
