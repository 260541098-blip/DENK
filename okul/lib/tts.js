// Doğal Türkçe TTS modülü:
//  • Öncelikli: Doğal sinirsel Türkçe ses (Edge Neural tr-TR-EmelNeural / tr-TR-AhmetNeural)
//  • Çevrimdışı / yerel yedek: Piper ONNX sinirsel Türkçe ses (tr_TR-dfki-medium / tr_TR-fahrettin-medium)
//  • Disk önbelleği (data/tts-cache/): aynı cümle tekrar üretilmez, çevrimdışı anında çalar.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { responder } = require('./c4util');

const MAX_TEXT = 1200;
const VOICES = [
  { id: 'auto', label: 'Doğal Türkçe (Otomatik · yerel)' },
  { id: 'emel', label: 'Emel — Doğal kadın sesi' },
  { id: 'ahmet', label: 'Ahmet — Doğal erkek sesi' },
  { id: 'dfki', label: 'Çevrimdışı doğal ses (Yerel Piper)' },
];
const VALID_VOICES = new Set(VOICES.map((v) => v.id));

function createTts({ rootDir, dataDir, err, sendJson }) {
  const pyBin = process.env.DENK_PYTHON || path.join(rootDir, 'tts', '.venv', 'bin', 'python');
  const workerPath = path.join(rootDir, 'tts', 'worker.py');
  const cacheDir = path.join(dataDir, 'tts-cache');
  fs.mkdirSync(cacheDir, { recursive: true });

  let proc = null;
  let readyPromise = null;
  let reqSeq = 0;
  let buf = '';
  const pending = new Map();
  let caps = { piper: false, edge: false };

  function hasEngine() {
    return fs.existsSync(pyBin) && fs.existsSync(workerPath);
  }

  function startWorker() {
    if (!hasEngine()) return Promise.resolve(false);
    if (readyPromise) return readyPromise;
    readyPromise = new Promise((resolve) => {
      proc = spawn(pyBin, [workerPath], { stdio: ['pipe', 'pipe', 'pipe'] });
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      buf = '';
      proc.stdout.setEncoding('utf8');
      proc.stdout.on('data', (chunk) => {
        buf += chunk;
        let idx;
        while ((idx = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (!line) continue;
          let msg;
          try { msg = JSON.parse(line); } catch { continue; }
          if (msg.ready) {
            caps = { piper: !!msg.piper, edge: !!msg.edge };
            done(caps.piper || caps.edge);
            continue;
          }
          const cb = pending.get(msg.id);
          if (cb) { pending.delete(msg.id); cb(msg); }
        }
      });
      proc.on('exit', () => {
        proc = null;
        readyPromise = null;
        for (const [, cb] of pending) cb({ ok: false, error: 'TTS işçisi kapandı.' });
        pending.clear();
        done(false);
      });
      proc.on('error', () => { proc = null; readyPromise = null; done(false); });
      setTimeout(() => done(false), 12000).unref();
    });
    return readyPromise;
  }

  function synthesize(text, voice, rate) {
    const key = crypto.createHash('sha1').update(`${voice}|${rate.toFixed(1)}|${text}`).digest('hex').slice(0, 20);
    const base = path.join(cacheDir, key);
    for (const [ext, mime] of [['.mp3', 'audio/mpeg'], ['.wav', 'audio/wav']]) {
      const f = base + ext;
      if (fs.existsSync(f) && fs.statSync(f).size > 200) {
        return Promise.resolve({ ok: true, path: f, mime, engine: ext === '.mp3' ? 'edge-cache' : 'piper-cache' });
      }
    }
    return startWorker().then((up) => {
      if (!up || !proc) return { ok: false, error: 'Sunucu TTS motoru hazır değil.' };
      return new Promise((resolve) => {
        const id = ++reqSeq;
        const tm = setTimeout(() => {
          pending.delete(id);
          resolve({ ok: false, error: 'TTS zaman aşımı.' });
        }, 12000);
        pending.set(id, (msg) => { clearTimeout(tm); resolve(msg); });
        try {
          proc.stdin.write(JSON.stringify({ id, text, voice, rate, base }) + '\n');
        } catch {
          clearTimeout(tm);
          pending.delete(id);
          resolve({ ok: false, error: 'TTS isteği yazılamadı.' });
        }
      });
    });
  }

  function handle(ctx, req, res, pathname) {
    const { ok, no } = responder(err, sendJson, res);
    if (pathname === '/api/tts/status' && req.method === 'GET') {
      if (!hasEngine()) return ok(200, { available: false, engines: { piper: false, edge: false }, voices: [] });
      startWorker().then((up) => ok(200, { available: !!up, engines: caps, voices: up ? VOICES : [] }));
      return true;
    }
    if (pathname === '/api/tts' && req.method === 'POST') {
      const b = ctx.body || {};
      const raw = typeof b.text === 'string' ? b.text.replace(/\s+/g, ' ').trim() : '';
      if (!raw || raw.length > MAX_TEXT) return no(400, 'bad_request', `Metin 1–${MAX_TEXT} karakter olmalı.`);
      const choice = VALID_VOICES.has(b.voice) ? b.voice : 'auto';
      const voice = choice === 'auto' ? 'dfki' : choice;
      const rate = Number.isFinite(Number(b.rate)) ? Math.min(2, Math.max(0.5, Number(b.rate))) : 1;
      synthesize(raw, voice, rate).then((r) => {
        if (!r || !r.ok || !r.path || !fs.existsSync(r.path)) {
          return err(res, 503, 'tts_unavailable', (r && r.error) || 'Ses üretilemedi.');
        }
        const st = fs.statSync(r.path);
        res.writeHead(200, {
          'Content-Type': r.mime || 'audio/wav',
          'Content-Length': st.size,
          'Cache-Control': 'private, max-age=3600',
          'X-TTS-Engine': String(r.engine || 'neural'),
        });
        fs.createReadStream(r.path).pipe(res);
      });
      return true;
    }
    return false;
  }

  let warmup;
  function shutdown() {
    clearTimeout(warmup);
    if (proc) { try { proc.kill('SIGTERM'); } catch {} proc = null; }
  }

  // Sunucu açılışında arka planda ön ısıtma
  if (hasEngine()) warmup = setTimeout(() => startWorker(), 300).unref();

  return { handle, shutdown, VOICES };
}

module.exports = { createTts };
