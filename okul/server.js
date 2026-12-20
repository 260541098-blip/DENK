// Eşit Sınıf — giriş prototipi sunucusu. Node 22, sıfır npm bağımlılığı.
// Çalıştır: node server.js   (PORT ortam değişkeni, varsayılan 8088)
'use strict';
const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createMedia } = require('./lib/media');
const { createClassroom } = require('./lib/classroom');
const { createPrefs } = require('./lib/prefs');
const { createGlossary } = require('./lib/glossary');
const { createLive } = require('./lib/live');
const { createComm } = require('./lib/comm');
const { createFamily } = require('./lib/family');
const { createSupport } = require('./lib/support');
const { createReports } = require('./lib/reports');
const { createMentor } = require('./lib/mentor');
const { createCurriculum } = require('./lib/curriculum');
const { createEcosystem } = require('./lib/ecosystem');
const { createTts } = require('./lib/tts');
const { buildSeedData } = require('./seed');

const PORT = Number(process.env.PORT) || 8088;
const HOST = process.env.HOST || '0.0.0.0';
const secure = !!(process.env.DENK_KEY || process.env.DENK_CERT);
const protocol = secure ? 'https' : 'http';
function interfaces() {
  try { return os.networkInterfaces(); } catch { return {}; }
}
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data'); // testler için ayrı klasör
const DB_FILE = path.join(DATA_DIR, 'db.json');
const MEDIA_DIR = path.join(DATA_DIR, 'media');

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };
const DEVICE_MAX_AGE = 400 * 24 * 3600; // 400 gün (sn)
const SESSION_MAX_AGE = 12 * 3600; // 12 saat (sn)
const BODY_LIMIT = 10 * 1024;
const CONTENT_BODY_LIMIT = 128 * 1024; // ödev oluşturma/düzenleme (30 soruya kadar)
// Demo kolaylığı: sunucunun çalıştığı bilgisayardaki tarayıcı "paylaşımlı cihaz" sayılır,
// böylece aynı bilgisayardan öğretmen/öğrenci/veli sırayla denenebilir. Kapatmak için: DEMO_LOCAL=0
const DEMO_LOCAL = process.env.DEMO_LOCAL !== '0';
// Hızlı hesap seçici (öğrenci/veli listeden seç, öğretmen tek tıkla gir): kapatmak için DENK_STRICT_LOGIN=1
const QUICK_LOGIN = process.env.DENK_STRICT_LOGIN !== '1';
const RL_MAX_FAILS = 5;
const RL_LOCK_MS = 60 * 1000;
const RL_IP_MAX_FAILS = 15; // çerez silip denemeyi sürdürmeye karşı IP başına üst sınır

// ---------- Veri ----------
fs.mkdirSync(DATA_DIR, {recursive:true});
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE,JSON.stringify(buildSeedData(),null,2)+'\n',{flag:'wx',mode:0o600});
let db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
db.devices ||= {};
db.requests ||= [];

function saveDb() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2) + '\n');
  fs.renameSync(tmp, DB_FILE);
}
let saveTimer = null;
function saveSoon() { // sadece "son görülme" gibi önemsiz güncellemeler için
  if (saveTimer) return;
  saveTimer = setTimeout(() => { saveTimer = null; saveDb(); }, 2000);
}

const accountKey = (role, id) => ({ teacher: 't:', student: 's:', parent: 'p:' })[role] + id;
function getAccount(key) {
  if (!key) return null;
  const [p, id] = [key.slice(0, 2), key.slice(2)];
  if (p === 't:') {
    const t = db.teachers.find((x) => x.username === id);
    return t && { key, role: 'teacher', name: t.name, surname: t.surname, rec: t };
  }
  if (p === 's:') {
    const s = db.students.find((x) => x.studentNo === id);
    return s && { key, role: 'student', name: s.name, surname: s.surname, studentNo: s.studentNo, rec: s };
  }
  if (p === 'p:') {
    const v = (db.parents || []).find((x) => x.user === id);
    if (!v) return null;
    const parts = String(v.name).trim().split(/\s+/);
    return { key, role: 'parent', name: parts[0], surname: parts.slice(1).join(' '), rec: v };
  }
  return null;
}
function mask(acc) {
  const first = acc.name ? acc.name[0] + '***' : '***';
  const last = acc.surname ? ' ' + acc.surname[0] + '.' : '';
  return first + last;
}
const shortId = (id) => id.slice(0, 8).toUpperCase();
function findDeviceByShort(sid) {
  sid = String(sid || '').toUpperCase();
  return Object.values(db.devices).find((d) => shortId(d.id) === sid) || null;
}
function deviceBoundTo(key) {
  return Object.values(db.devices).find((d) => !d.shared && d.boundAccount === key) || null;
}
function deviceLabel(ua) {
  ua = ua || '';
  let kind = 'Cihaz';
  if (/iPad/i.test(ua)) kind = 'iPad';
  else if (/iPhone/i.test(ua)) kind = 'iPhone';
  else if (/Android/i.test(ua)) kind = /Mobile/i.test(ua) ? 'Android telefon' : 'Android tablet';
  else if (/CrOS/i.test(ua)) kind = 'Chromebook';
  else if (/Windows/i.test(ua)) kind = 'Windows PC';
  else if (/Macintosh/i.test(ua)) kind = 'Mac';
  else if (/Linux/i.test(ua)) kind = 'Linux PC';
  else if (/curl/i.test(ua)) kind = 'curl';
  return kind;
}
function ensureDeviceRecord(ctx) {
  let d = db.devices[ctx.deviceId];
  if (!d) {
    d = db.devices[ctx.deviceId] = {
      id: ctx.deviceId,
      label: deviceLabel(ctx.req.headers['user-agent']) + ' ' + shortId(ctx.deviceId).slice(0, 4),
      boundAccount: null,
      shared: false,
      createdAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
    };
  }
  return d;
}

// ---------- Parola ----------
function scryptAsync(secret, saltHex) {
  return new Promise((resolve, reject) =>
    crypto.scrypt(String(secret), Buffer.from(saltHex, 'hex'), SCRYPT.keylen,
      { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p }, (e, k) => (e ? reject(e) : resolve(k))));
}
const DUMMY = { salt: crypto.randomBytes(16).toString('hex'), hash: crypto.randomBytes(32).toString('hex') };
async function verify(rec, secret) {
  const r = rec || DUMMY; // hesap yoksa da aynı süreyi harca
  const got = await scryptAsync(secret, r.salt);
  const want = Buffer.from(r.hash, 'hex');
  return got.length === want.length && crypto.timingSafeEqual(got, want) && !!rec;
}

// ---------- Oturum, canlı varlık (presence) ve hız sınırı (bellekte) ----------
const sessions = new Map(); // token -> {key, deviceId, expires}
function killSessions(pred) { for (const [t, s] of sessions) if (pred(s)) sessions.delete(t); }
const presence = new Map(); // accountKey -> lastSeenMs
const PRESENCE_TTL_MS = 20 * 1000;
const touchPresence = (key) => { if (key) presence.set(key, Date.now()); };
const isOnline = (key) => { const t = presence.get(key); return !!t && (Date.now() - t) < PRESENCE_TTL_MS; };
let aiCache = { at: 0, data: { available: false, model: process.env.OLLAMA_MODEL || 'qwen2.5:3b' } };
async function getAiCached() {
  if (Date.now() - aiCache.at > 30000 && reports?.checkOllama) {
    aiCache = { at: Date.now(), data: await reports.checkOllama() };
  }
  return aiCache.data;
}
function lanUrls() {
  if (HOST === '127.0.0.1' || HOST === 'localhost' || HOST === '::1') return [];
  if (HOST !== '0.0.0.0' && HOST !== '::') return [`${protocol}://${HOST}:${PORT}`];
  const urls = [];
  const ifs = interfaces();
  for (const list of Object.values(ifs)) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) urls.push(`${protocol}://${a.address}:${PORT}`);
    }
  }
  return urls;
}

const fails = new Map(); // anahtar -> {count, until}
function rlCheck(keys) {
  const now = Date.now();
  let wait = 0;
  for (const k of keys) {
    const e = fails.get(k);
    if (e && e.until > now) wait = Math.max(wait, e.until - now);
  }
  return wait ? Math.ceil(wait / 1000) : 0;
}
function rlFail(key, max) {
  const now = Date.now();
  const e = fails.get(key) || { count: 0, until: 0 };
  if (e.until && e.until <= now) { e.count = 0; e.until = 0; }
  e.count += 1;
  if (e.count >= max) { e.count = 0; e.until = now + RL_LOCK_MS; }
  fails.set(key, e);
}
setInterval(() => {
  const now = Date.now();
  for (const [t, s] of sessions) if (s.expires <= now) sessions.delete(t);
  for (const [k, e] of fails) if (!e.until || e.until <= now) { if (e.until) fails.delete(k); }
}, 60 * 1000).unref();

// ---------- HTTP yardımcıları ----------
function parseCookies(h) {
  const out = {};
  for (const part of String(h || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
const cookie = (name, val, maxAge) =>
  `${name}=${val}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Strict`;

function addCookie(res, c) {
  const prev = res.getHeader('Set-Cookie') || [];
  res.setHeader('Set-Cookie', [...prev, c]);
}
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}
const err = (res, status, code, message, extra) => sendJson(res, status, { error: code, message, ...extra });

function readJson(req, limit = BODY_LIMIT) {
  return new Promise((resolve) => {
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    const chunks = [];
    let size = 0, done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { finish({ error: 'too_large' }); req.resume(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (done) return;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return finish({ body: {} });
      if (!ct.startsWith('application/json')) return finish({ error: 'not_json' });
      try {
        const v = JSON.parse(raw);
        if (!v || typeof v !== 'object' || Array.isArray(v)) return finish({ error: 'not_json' });
        finish({ body: v });
      } catch { finish({ error: 'not_json' }); }
    });
    req.on('error', () => finish({ error: 'not_json' }));
  });
}

function sameOrigin(req) {
  const host = String(req.headers.host || '').toLowerCase();
  const src = req.headers.origin || req.headers.referer;
  if (!src || !host) return false;
  try { return new URL(src).host.toLowerCase() === host; } catch { return false; }
}

function isProxied(req) {
  return !!(req.headers['x-forwarded-for'] || req.headers['cf-connecting-ip'] || req.headers['forwarded']);
}
function isLoopback(req) {
  if (isProxied(req)) return false;
  const a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}
// İstek sunucunun kendi bilgisayarından mı? (localhost ya da bu makinenin LAN IP'si)
function isLocalMachine(req) {
  if (isProxied(req)) return false;
  if (isLoopback(req)) return true;
  const a = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  return Object.values(interfaces()).flat().some((i) => i && i.address === a);
}

// ---------- Statik dosyalar ----------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.map': 'application/json; charset=utf-8',
};
function serveStatic(req, res, pathname) {
  const lessonAsset = /^\/ders\/(?:index\.html|(?:app|icons|queue)\.js|style\.css|(?:room|people|logo)\.svg|lexend-latin(?:-ext)?\.woff2)?$/.test(pathname);
  const base = lessonAsset ? path.join(ROOT,'denk','web') : PUBLIC_DIR;
  if (lessonAsset) pathname = pathname.slice('/ders'.length);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end();
  }
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400); return res.end(); }
  if (rel.includes('\0') || rel === '/graphify-out' || rel.startsWith('/graphify-out/')) { res.writeHead(404); return res.end('Sayfa bulunamadı.'); }
  let file = path.normalize(path.join(base, rel));
  if (file !== base && !file.startsWith(base + path.sep)) {
    res.writeHead(403); return res.end();
  }
  fs.stat(file, (e, st) => {
    if (!e && st.isDirectory()) { file = path.join(file, 'index.html'); return fs.stat(file, send); }
    send(e, st);
  });
  function send(e, st) {
    if (e || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Sayfa bulunamadı.');
    }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': st.size,
      'Cache-Control': type.startsWith('font/') ? 'public, max-age=300' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  }
}

// ---------- API ----------
function sessionFromToken(tok, ctx) {
  if (!tok) return null;
  const s = sessions.get(tok);
  if (!s || s.expires <= Date.now() || s.deviceId !== ctx.deviceId) return null;
  const acc = getAccount(s.key);
  if (!acc) return null;
  touchPresence(s.key);
  return { token: tok, ...s, acc };
}
function roleHintFromReq(req) {
  const h = String(req?.headers?.['x-denk-role'] || '').toLowerCase();
  if (h === 'teacher' || h === 'student' || h === 'parent') return h;
  const ref = String(req?.headers?.referer || '');
  try {
    const p = new URL(ref).pathname;
    if (p.startsWith('/ogretmen') || p.startsWith('/yazdir')) return 'teacher';
    if (p.startsWith('/ogrenci') || p.startsWith('/lab') || p.startsWith('/oyun')) return 'student';
    if (p.startsWith('/veli')) return 'parent';
  } catch {}
  return '';
}
function currentSession(ctx) {
  const hdr = String(ctx.req?.headers?.['x-denk-session'] || '').trim();
  if (hdr) return sessionFromToken(hdr, ctx);
  if (ctx.req?.headers?.['x-denk-tab'] === '1') return null;
  const hint = roleHintFromReq(ctx.req);
  if (hint && ctx.cookies[`es_session_${hint}`]) {
    const byRole = sessionFromToken(ctx.cookies[`es_session_${hint}`], ctx);
    if (byRole) return byRole;
  }
  return sessionFromToken(ctx.cookies.es_session, ctx);
}
function quickAccountsList() {
  const stuName = (no) => {
    const s = (db.students || []).find((x) => x.studentNo === no);
    return s ? [s.name, s.surname].filter(Boolean).join(' ') : no;
  };
  return {
    teachers: (db.teachers || []).map((t) => ({ id: t.username, name: [t.name, t.surname].filter(Boolean).join(' ') })),
    students: (db.students || []).map((s) => ({ id: s.studentNo, no: s.studentNo, name: [s.name, s.surname].filter(Boolean).join(' ') })),
    parents: (db.parents || []).map((p) => ({
      id: p.user,
      name: p.name,
      children: (p.studentNos || []).map(stuName),
    })),
  };
}
function requireTeacher(ctx, res) {
  const s = currentSession(ctx);
  if (!s) { err(res, 401, 'unauthorized', 'Önce giriş yapmalısın.'); return null; }
  if (s.acc.role !== 'teacher') { err(res, 403, 'forbidden', 'Bu işlem sadece öğretmen içindir.'); return null; }
  return s;
}
function boundInfo(d) {
  if (!d || d.shared || !d.boundAccount) return null;
  const acc = getAccount(d.boundAccount);
  if (!acc) return null;
  const o = { role: acc.role, name: acc.name, masked: mask(acc) };
  if (acc.studentNo) o.studentNo = acc.studentNo;
  return o;
}
function createRequest(key, fromDev, toDev) {
  let r = db.requests.find((x) => x.status === 'pending' && x.account === key && x.toDevice === toDev.id);
  if (!r) {
    r = { id: crypto.randomBytes(6).toString('hex'), account: key, fromDevice: fromDev.id,
      toDevice: toDev.id, status: 'pending', createdAt: new Date().toISOString() };
    db.requests.push(r);
  }
  return r;
}

async function handleApi(ctx, req, res, pathname) {
  const { method } = req;

  if (['POST','PUT','DELETE','PATCH'].includes(method)) {
    if (!sameOrigin(req)) return err(res, 403, 'bad_origin', 'İstek reddedildi.');
    if (pathname === '/api/listen' && method === 'POST') {
      if (!isLoopback(req) && !currentSession(ctx)) return err(res,403,'login','Önce giriş yapın.');
      return require('./lib/listen')(req,res,sendJson);
    }
    if (classroom.handleRaw(ctx, req, res, pathname)) return; // video yükleme: ham gövde, diske akış
    const big = pathname.startsWith('/api/teacher/contents')
      || pathname === '/api/teacher/curriculum/import'
      || /^\/api\/student\/contents\/[\w-]+\/submit$/.test(pathname); // açık uçlu cevaplar ve banka aktarımı uzun olabilir
    const r = await readJson(req, big ? CONTENT_BODY_LIMIT : BODY_LIMIT);
    if (r.error === 'too_large') return err(res, 413, 'too_large', 'İstek çok büyük.');
    if (r.error) return err(res, 415, 'not_json', 'İstek JSON olmalı.');
    ctx.body = r.body;
  }

  if (pathname.startsWith('/api/student/') && req.headers['x-denk-learner']) {
    const active = currentSession(ctx);
    if (!active) return err(res,401,'unauthorized','Yeniden giriş yap.');
    if (active.acc.role !== 'student' || active.acc.studentNo !== req.headers['x-denk-learner'])
      return err(res,403,'learner_changed','Öğrenci değişti. Bekleyen çalışma korunuyor.');
  }
  if (pathname.startsWith('/api/denk/')) {
    const session = currentSession(ctx);
    if (!session) return err(res,401,'unauthorized','Yeniden giriş yap.');
    const route = pathname.replace('/api/denk/', '/api/');
    try {
      const result = await lesson.request(method,route,ctx.body,ctx);
      if (route === '/api/state' && session.acc.role==='teacher') result.systemOpen=!!db.systemOpen;
      if (route === '/api/start' && !db.systemOpen) {
        db.systemOpen = true;
        db.lessonStartedAt = new Date().toISOString();
        db.lessonEndedAt = null;
        saveDb();
      }
      return sendJson(res,200,result);
    } catch (e) {
      if (!e.status) throw e;
      return err(res,e.status,'lesson_error',e.message);
    }
  }

  // GET /api/public/connect — giriş sayfası "Tabletler nasıl bağlanır?" için yerel ağ adresleri (kişisel veri yok)
  if (pathname === '/api/public/connect' && method === 'GET') {
    return sendJson(res, 200, { port: PORT, urls: lanUrls(), localUrl: `${protocol}://${HOST === '0.0.0.0' || HOST === '::' ? 'localhost' : HOST}:${PORT}` });
  }

  // GET /api/state
  if (pathname === '/api/state' && method === 'GET') {
    const d = db.devices[ctx.deviceId];
    if (d) { d.lastSeen = new Date().toISOString(); saveSoon(); }
    const s = currentSession(ctx);
    const pend = db.requests.find((x) => x.status === 'pending' && x.toDevice === ctx.deviceId);
    return sendJson(res, 200, {
      systemOpen: !!db.systemOpen,
      lesson: s ? lesson.summary(s.acc.role) : null,
      demo: !s && DEMO_LOCAL && isLoopback(req) ? {
        student: ['1041','1042','1043','1044'].map((n,i)=>[n,String(i+1).repeat(4)]),
        teacher: [['ogretmen','sinif2026']], parent: [['veli1041','veli2026'],['veli1042','veli2026']]
      } : null,
      quickAccounts: QUICK_LOGIN && isLoopback(req) ? quickAccountsList() : null,
      device: {
        id_short: shortId(ctx.deviceId),
        shared: !!(d && d.shared),
        bound: boundInfo(d),
        pendingRequest: pend ? { id: pend.id } : null,
      },
      me: s ? { role: s.acc.role, name: s.acc.name, ...(s.acc.studentNo ? { studentNo: s.acc.studentNo } : {}) } : null,
    });
  }

  if (pathname === '/api/guardian' && method === 'POST') {
    if (!isLoopback(req) && !currentSession(ctx)) return err(res,403,'login','Önce giriş yapın.');
    return require('./lib/guardian')(ctx.body, res, sendJson);
  }

  // POST /api/login
  if (pathname === '/api/login' && method === 'POST') {
    const { role, user, secret } = ctx.body;
    if ((role !== 'student' && role !== 'teacher' && role !== 'parent') || typeof user !== 'string' || typeof secret !== 'string'
      || !user.trim() || !secret || user.length > 64 || secret.length > 128) {
      return err(res, 400, 'bad_request', 'Bilgiler eksik.');
    }
    const ipKey = 'ip:' + (req.socket.remoteAddress || '');
    const devKey = 'dev:' + ctx.deviceId;
    const wait = rlCheck([devKey, ipKey]);
    if (wait) return err(res, 429, 'too_many', `Çok fazla deneme. ${wait} sn sonra tekrar dene.`, { retryAfter: wait });

    const id = user.trim();
    const rec = role === 'teacher' ? db.teachers.find((t) => t.username === id)
      : role === 'parent' ? (db.parents || []).find((p) => p.user === id)
        : db.students.find((s) => s.studentNo === id);
    const ok = await verify(rec, secret);
    if (!ok) {
      rlFail(devKey, RL_MAX_FAILS);
      rlFail(ipKey, RL_IP_MAX_FAILS);
      const w = rlCheck([devKey, ipKey]);
      if (w) return err(res, 429, 'too_many', `Çok fazla deneme. ${w} sn sonra tekrar dene.`, { retryAfter: w });
      return err(res, 401, 'bad_credentials', role === 'student'
        ? 'Öğrenci no ya da PIN yanlış.' : 'Kullanıcı adı ya da şifre yanlış.');
    }
    fails.delete(devKey);

    const key = accountKey(role, id);
    const acc = getAccount(key);
    const dev = ensureDeviceRecord(ctx);
    dev.lastSeen = new Date().toISOString();
    if (DEMO_LOCAL && !dev.shared && isLocalMachine(req)) {
      dev.shared = true; dev.boundAccount = null;
      if (!/demo/.test(dev.label)) dev.label = 'Sunucu bilgisayarı (demo) ' + shortId(dev.id).slice(0, 4);
    }

    if (!dev.shared) {
      if (dev.boundAccount && dev.boundAccount !== key) {
        const other = getAccount(dev.boundAccount);
        saveDb();
        return err(res, 403, 'device_locked', 'Bu cihaz başka bir hesaba bağlı. Öğretmeninden yardım iste.',
          { boundMasked: other ? mask(other) : '***' });
      }
      if (!dev.boundAccount) {
        const old = deviceBoundTo(key);
        if (old && old.id !== dev.id) {
          if (role === 'teacher' && isLoopback(req)) {
            // Öğretmen sunucunun çalıştığı bilgisayardan giriyorsa kendini kilitlemesin: bağ buraya taşınır.
            old.boundAccount = null;
            killSessions((s) => s.key === key);
            console.log(`[bilgi] Öğretmen hesabı yerel bilgisayardan girdi; bağ ${shortId(old.id)} -> ${shortId(dev.id)} taşındı.`);
          } else {
            const r = createRequest(key, old, dev);
            saveDb();
            console.log(`[istek] ${mask(acc)} yeni cihazdan girmek istiyor (istek ${r.id}).`);
            return err(res, 409, 'account_on_other_device',
              'Hesabın başka bir cihaza bağlı. Öğretmenine istek gönderildi.', { requestId: r.id });
          }
        }
        dev.boundAccount = key;
      }
    }
    saveDb();

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { key, deviceId: ctx.deviceId, expires: Date.now() + SESSION_MAX_AGE * 1000 });
    touchPresence(key);
    addCookie(res, cookie('es_session', token, SESSION_MAX_AGE));
    addCookie(res, cookie(`es_session_${role}`, token, SESSION_MAX_AGE));
    addCookie(res, cookie('es_device', ctx.deviceId, DEVICE_MAX_AGE));
    const redirect = { teacher: '/ogretmen.html', student: '/ogrenci.html', parent: '/veli.html' }[role];
    return sendJson(res, 200, { ok: true, role, redirect, token });
  }

  // POST /api/quick-login — tek tıkla rol/hesap seçimi ve aynı tarayıcıda çoklu pencere oturumu
  if (pathname === '/api/quick-login' && method === 'POST') {
    if (!QUICK_LOGIN || !isLoopback(req)) return err(res, 403, 'forbidden', 'Hızlı giriş kapalı.');
    const { role, id } = ctx.body || {};
    if ((role !== 'student' && role !== 'teacher' && role !== 'parent') || typeof id !== 'string' || !id.trim()) {
      return err(res, 400, 'bad_request', 'Hesap seçimi eksik.');
    }
    const clean = id.trim();
    const rec = role === 'teacher' ? (db.teachers || []).find((t) => t.username === clean)
      : role === 'parent' ? (db.parents || []).find((p) => p.user === clean)
        : (db.students || []).find((s) => s.studentNo === clean);
    if (!rec) return err(res, 404, 'not_found', 'Hesap bulunamadı.');
    const key = accountKey(role, clean);
    const dev = ensureDeviceRecord(ctx);
    dev.lastSeen = new Date().toISOString();
    dev.shared = true;
    dev.boundAccount = null;
    saveSoon();
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { key, deviceId: ctx.deviceId, expires: Date.now() + SESSION_MAX_AGE * 1000 });
    touchPresence(key);
    addCookie(res, cookie('es_session', token, SESSION_MAX_AGE));
    addCookie(res, cookie(`es_session_${role}`, token, SESSION_MAX_AGE));
    addCookie(res, cookie('es_device', ctx.deviceId, DEVICE_MAX_AGE));
    const redirect = { teacher: '/ogretmen.html', student: '/ogrenci.html', parent: '/veli.html' }[role];
    return sendJson(res, 200, { ok: true, role, redirect, token });
  }

  // POST /api/logout
  if (pathname === '/api/logout' && method === 'POST') {
    const hdr = String(req.headers['x-denk-session'] || '').trim();
    const tok = hdr || ctx.cookies.es_session;
    if (tok) {
      const prev = sessions.get(tok);
      sessions.delete(tok);
      const prevRole = prev ? prev.key.split(':')[0] : '';
      if (prevRole && ctx.cookies[`es_session_${prevRole}`] === tok) {
        addCookie(res, cookie(`es_session_${prevRole}`, '', 0));
      }
      if (!hdr || ctx.cookies.es_session === tok) {
        addCookie(res, cookie('es_session', '', 0));
      }
    } else {
      addCookie(res, cookie('es_session', '', 0));
    }
    return sendJson(res, 200, { ok: true });
  }

  // GET /api/lesson — öğrenci ders içeriği (sistem kapalıysa 423)
  if (pathname === '/api/lesson' && method === 'GET') {
    const s = currentSession(ctx);
    if (!s) return err(res, 401, 'unauthorized', 'Önce giriş yapmalısın.');
    if (s.acc.role === 'student' && !db.systemOpen) {
      return err(res, 423, 'system_closed', 'Ders henüz başlamadı.');
    }
    return sendJson(res, 200, {
      title: 'Kesirler: Eş parçalar',
      body: 'Bir bütünü eş parçalara bölelim. Pizzanın 8 diliminden 3’ünü yedik: 3/8.',
    });
  }

  // ---- Öğretmen uçları ----
  if (pathname === '/api/system' && method === 'POST') {
    if (!requireTeacher(ctx, res)) return;
    if (typeof ctx.body.open !== 'boolean') return err(res, 400, 'bad_request', '"open" true ya da false olmalı.');
    if(!ctx.body.open) lesson.endLesson();
    db.systemOpen = ctx.body.open;
    if (db.systemOpen) {
      db.lessonStartedAt = new Date().toISOString();
      db.lessonEndedAt = null;
    } else {
      db.lessonEndedAt = new Date().toISOString();
    }
    saveDb();
    return sendJson(res, 200, { ok: true, systemOpen: db.systemOpen, lessonStartedAt: db.lessonStartedAt || null, lessonEndedAt: db.lessonEndedAt || null });
  }

  // GET /api/teacher/dashboard — canlı özet cümleleri, ders akışı, bağlı sayısı, ders süresi ve yerel YZ durumu
  if (pathname === '/api/teacher/dashboard' && method === 'GET') {
    if (!requireTeacher(ctx, res)) return;
    const totalStudents = db.students.length;
    const onlineStudents = db.students.filter((st) => isOnline('s:' + st.studentNo)).length;
    const onlineParents = (db.parents || []).filter((p) => isOnline('p:' + p.user)).length;
    const sentVideos = db.contents.filter((c) => c.type === 'video' && c.status === 'sent').sort(classroom.helpers.bySentDesc);
    const sentAsgs = db.contents.filter((c) => c.type === 'assignment' && c.status === 'sent').sort(classroom.helpers.bySentDesc);
    const latestAsg = sentAsgs[0] || null;
    const latestVid = sentVideos[0] || null;
    const vidFinished = latestVid ? db.students.filter((st) => {
      const v = classroom.helpers.viewOf(latestVid.id, st.studentNo);
      return !!(v && (v.completedAt || v.reachedEnd));
    }).length : 0;
    const asgAnswered = latestAsg ? db.students.filter((st) => classroom.helpers.assignmentStatus(latestAsg, st.studentNo) === 'done').length : 0;
    const allSuggs = support.refresh();
    const openSuggs = allSuggs.filter((s) => s.status === 'open').length;
    const approvedSuggs = allSuggs.filter((s) => s.status === 'approved').length;
    const unreadInbox = comm.unseenCount();
    const pendingOpen = classroom.helpers.pendingItems(null).length;
    const passedControls = support.allControls().filter((it) => it.controlResult === 'correct' && it.firstResult !== 'correct').length;
    const liveActive = !!live.activeFor();

    const statusSentences = [];
    if (!db.systemOpen) {
      statusSentences.push({ tone: 'warn', text: 'Ders şu an kapalı. Öğrenciler “Ders henüz başlamadı” ekranında bekliyor.' });
    } else {
      statusSentences.push({ tone: 'info', text: `${onlineStudents} / ${totalStudents} öğrenci şu an bağlı${onlineParents ? `, ${onlineParents} veli ekranda` : ''}.` });
    }
    if (unreadInbox > 0) {
      statusSentences.push({ tone: 'warn', text: `${unreadInbox} görülmemiş öğrenci veya veli mesajı var.` });
    }
    if (openSuggs > 0) {
      statusSentences.push({ tone: 'warn', text: `${openSuggs} destek önerisi onayınızı bekliyor.` });
    }
    if (pendingOpen > 0) {
      statusSentences.push({ tone: 'info', text: `${pendingOpen} açık uçlu cevap değerlendirme bekliyor.` });
    }
    if (passedControls > 0) {
      statusSentences.push({ tone: 'ok', text: `${passedControls} öğrenci destek sonrası kontrol sorusunu kendi başına doğru çözdü.` });
    }
    if (liveActive) {
      statusSentences.push({ tone: 'ok', text: 'Canlı soru şu an tüm sınıfa açık.' });
    }
    if (statusSentences.length === 1 && db.systemOpen) {
      statusSentences.push({ tone: 'ok', text: 'Acil onay bekleyen bir durum yok; sınıf sakin ilerliyor.' });
    }

    const ai = await getAiCached();
    const flow = [
      {
        step: 1, key: 'open', title: 'Sınıfı aç',
        state: db.systemOpen ? 'done' : 'now',
        meta: db.systemOpen ? `${onlineStudents} / ${totalStudents} öğrenci bağlı.` : 'Öğrencilerin ödevleri görmesi için sistemi açın.',
      },
      {
        step: 2, key: 'content', title: 'Konu anlatımı ve ödev gönder',
        state: sentAsgs.length || sentVideos.length ? 'done' : (db.systemOpen ? 'now' : 'pending'),
        meta: latestVid
          ? `${sentAsgs.length} ödev, ${sentVideos.length} anlatım gönderildi (${vidFinished}/${totalStudents} anlatımı bitirdi).`
          : `${sentAsgs.length} ödev gönderildi (${asgAnswered}/${totalStudents} son ödevi teslim etti).`,
      },
      {
        step: 3, key: 'live', title: 'Canlı soru sor',
        state: liveActive ? 'now' : (db.live ? 'done' : (db.systemOpen ? 'now' : 'pending')),
        meta: liveActive ? 'Canlı soru şu an aktif; anlık dağılımı izleyebilirsiniz.' : (db.live ? 'Son canlı soru tamamlandı; yenisini başlatabilirsiniz.' : 'Sınıfa anlık yoklama sorusu gönderin.'),
      },
      {
        step: 4, key: 'support', title: 'Destek önerilerini onayla',
        state: openSuggs > 0 ? 'now' : (approvedSuggs > 0 ? 'done' : 'pending'),
        meta: openSuggs > 0 ? `${openSuggs} öneri onayınızı bekliyor.` : (approvedSuggs > 0 ? `${approvedSuggs} destek önerisi onaylandı.` : 'Yanlış cevap geldiğinde neden analizi burada toplanır.'),
      },
      {
        step: 5, key: 'report', title: 'Ödev raporunu incele / dersi bitir',
        state: !db.systemOpen && db.lessonEndedAt ? 'done' : (latestAsg ? 'now' : 'pending'),
        meta: latestAsg ? 'Sınıf özeti, tekrar planı, yapay zekâ özeti ve veli notları hazır.' : 'Gönderilmiş bir ödevden sonra rapor oluşur.',
      },
    ];

    return sendJson(res, 200, {
      systemOpen: !!db.systemOpen,
      lessonStartedAt: db.lessonStartedAt || null,
      lessonEndedAt: db.lessonEndedAt || null,
      classProfile: db.classProfile || null,
      onlineStudents, totalStudents, onlineParents,
      openSuggs, unreadInbox, pendingOpen, liveActive,
      latestAssignmentId: latestAsg ? latestAsg.id : null,
      ai,
      statusSentences,
      flow,
    });
  }

  if (pathname === '/api/devices' && method === 'GET') {
    if (!requireTeacher(ctx, res)) return;
    const list = Object.values(db.devices)
      .sort((a, b) => String(b.lastSeen).localeCompare(String(a.lastSeen)))
      .map((d) => {
        const acc = !d.shared && getAccount(d.boundAccount);
        return {
          id_short: shortId(d.id),
          label: d.label,
          bound: acc ? { name: `${acc.name} ${acc.surname}`.trim(), role: acc.role, ...(acc.studentNo ? { studentNo: acc.studentNo } : {}) } : null,
          shared: !!d.shared,
          lastSeen: d.lastSeen,
          isThisDevice: d.id === ctx.deviceId,
        };
      });
    return sendJson(res, 200, list);
  }

  let m = pathname.match(/^\/api\/devices\/([A-Za-z0-9]{1,32})\/(unbind|shared)$/);
  if (m && method === 'POST') {
    if (!requireTeacher(ctx, res)) return;
    const d = findDeviceByShort(m[1]);
    if (!d) return err(res, 404, 'not_found', 'Cihaz bulunamadı.');
    if (m[2] === 'unbind') {
      const key = d.boundAccount;
      d.boundAccount = null;
      if (key) killSessions((s) => s.key === key && s.deviceId === d.id && s.deviceId !== ctx.deviceId);
      db.requests = db.requests.filter((r) => !(r.status === 'pending' && r.fromDevice === d.id && r.account === key));
    } else {
      if (typeof ctx.body.shared !== 'boolean') return err(res, 400, 'bad_request', '"shared" true ya da false olmalı.');
      d.shared = ctx.body.shared;
      // Paylaşımlı cihaz kimseye bağlı sayılmaz; bağ temizlenir ki hesap başka cihaza da bağlanabilsin.
      d.boundAccount = null;
    }
    saveDb();
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/requests' && method === 'GET') {
    if (!requireTeacher(ctx, res)) return;
    const list = db.requests.filter((r) => r.status === 'pending').map((r) => {
      const acc = getAccount(r.account);
      const from = db.devices[r.fromDevice], to = db.devices[r.toDevice];
      return {
        id: r.id,
        account: acc ? { role: acc.role, name: `${acc.name} ${acc.surname}`.trim(), ...(acc.studentNo ? { studentNo: acc.studentNo } : {}) } : null,
        fromDevice: from ? { id_short: shortId(from.id), label: from.label } : null,
        toDevice: to ? { id_short: shortId(to.id), label: to.label } : null,
        createdAt: r.createdAt,
      };
    });
    return sendJson(res, 200, list);
  }

  m = pathname.match(/^\/api\/requests\/([a-f0-9]{1,32})$/);
  if (m && method === 'POST') {
    if (!requireTeacher(ctx, res)) return;
    const r = db.requests.find((x) => x.id === m[1] && x.status === 'pending');
    if (!r) return err(res, 404, 'not_found', 'İstek bulunamadı.');
    if (typeof ctx.body.approve !== 'boolean') return err(res, 400, 'bad_request', '"approve" true ya da false olmalı.');
    if (ctx.body.approve) {
      const to = db.devices[r.toDevice];
      if (!to) return err(res, 404, 'not_found', 'Cihaz bulunamadı.');
      if (!to.shared && to.boundAccount && to.boundAccount !== r.account) {
        return err(res, 409, 'device_locked', 'Yeni cihaz başka bir hesaba bağlı. Önce o bağı kaldır.');
      }
      for (const d of Object.values(db.devices)) if (d.boundAccount === r.account) d.boundAccount = null;
      if (!to.shared) to.boundAccount = r.account;
      killSessions((s) => s.key === r.account && s.deviceId !== to.id);
      r.status = 'approved';
      // Aynı hesabın diğer bekleyen istekleri geçersiz
      for (const o of db.requests) if (o !== r && o.status === 'pending' && o.account === r.account) o.status = 'superseded';
    } else {
      r.status = 'rejected';
    }
    r.decidedAt = new Date().toISOString();
    // Eski kararları sınırla
    const pending = db.requests.filter((x) => x.status === 'pending');
    const decided = db.requests.filter((x) => x.status !== 'pending').slice(-50);
    db.requests = [...decided, ...pending];
    saveDb();
    return sendJson(res, 200, { ok: true, status: r.status });
  }

  // ---- Sözleşme 4: bağlantı bilgisi ve demo sıfırlama ----
  if (pathname === '/api/teacher/connect' && method === 'GET') {
    if (!requireTeacher(ctx, res)) return;
    return sendJson(res, 200, { port: PORT, urls: lanUrls(), localUrl: `${protocol}://${HOST === '0.0.0.0' || HOST === '::' ? 'localhost' : HOST}:${PORT}` });
  }

  if (pathname === '/api/teacher/reset' && method === 'POST') {
    if (!requireTeacher(ctx, res)) return;
    if (typeof ctx.body.keepDevices !== 'boolean') {
      return err(res, 400, 'bad_request', '"keepDevices" true ya da false olmalı.');
    }
    const keepDevices = ctx.body.keepDevices;
    const prevDevices = keepDevices ? db.devices : {};
    const prevRequests = keepDevices ? db.requests : [];
    const fresh = buildSeedData();
    fresh.devices = prevDevices;
    fresh.requests = prevRequests;
    // Aynı db nesnesini yerinde güncelle ki tüm modüllerin referansı güncel kalsın
    for (const k of Object.keys(db)) delete db[k];
    Object.assign(db, fresh);
    lesson.endLesson();
    lesson.syncSchool();
    if (!keepDevices) {
      killSessions(() => true);
      addCookie(res, cookie('es_session', '', 0));
      addCookie(res, cookie('es_session_teacher', '', 0));
      addCookie(res, cookie('es_session_student', '', 0));
      addCookie(res, cookie('es_session_parent', '', 0));
    }
    saveDb();
    return sendJson(res, 200, { ok: true, keepDevices, loggedOut: !keepDevices });
  }

  // ---- Sözleşme 4 modülleri (classroom'dan önce: classroom eşleşmeyen /api/teacher|student|parent'a 404 döner) ----
  if (prefs.handle(ctx, req, res, pathname)) return;
  if (glossary.handle(ctx, req, res, pathname)) return;
  if (live.handle(ctx, req, res, pathname)) return;
  if (comm.handle(ctx, req, res, pathname)) return;
  if (family.handle(ctx, req, res, pathname)) return;
  if (support.handle(ctx, req, res, pathname)) return;
  if (reports.handle(ctx, req, res, pathname)) return;
  if (mentor.handle(ctx, req, res, pathname)) return;
  if (curriculum.handle(ctx, req, res, pathname)) return;
  if (ecosystem.handle(ctx, req, res, pathname)) return;
  if (ttsMod.handle(ctx, req, res, pathname)) return;

  // ---- Sözleşme 2: Sınıfım, içerikler, veli ----
  if (classroom.handle(ctx, req, res, pathname)) return;

  return err(res, 404, 'not_found', 'Böyle bir adres yok.');
}

// ---------- Sözleşme 2–4 modülleri ----------
const media = createMedia(MEDIA_DIR, { err, sendJson });
const hooks = {};
const classroom = createClassroom({ db, saveDb, err, sendJson, currentSession, media, hooks });
const mods = {};
const c4env = { db, saveDb, err, sendJson, currentSession, h: classroom.helpers, mods };
const prefs = createPrefs(c4env);
c4env.prefs = prefs;
const glossary = createGlossary(c4env);
const live = createLive(c4env);
const comm = createComm(c4env);
const family = createFamily(c4env);
const support = createSupport(c4env);
const reports = createReports(c4env);
const curriculum = createCurriculum(c4env);
const ecosystem = createEcosystem(c4env);
const mentor = createMentor(c4env);
const ttsMod = createTts({ rootDir: ROOT, dataDir: DATA_DIR, err, sendJson });
Object.assign(mods, { prefs, glossary, live, comm, family, support, reports, curriculum, ecosystem, mentor, tts: ttsMod });

function parentOfStudent(studentNo) {
  return (db.parents || []).find((p) => Array.isArray(p.studentNos) && p.studentNos.includes(studentNo)) || null;
}

hooks.classRow = (studentNo) => {
  const asg = db.contents
    .filter((c) => c.type === 'assignment' && classroom.helpers.visibleTo(c, studentNo))
    .sort(classroom.helpers.bySentDesc)[0];
  const par = parentOfStudent(studentNo);
  const ctls = support.controlsOf(studentNo);
  return {
    online: isOnline('s:' + studentNo),
    parentUser: par ? par.user : null,
    parentOnline: par ? isOnline('p:' + par.user) : false,
    activePrefs: prefs.activeOf(studentNo),
    helpPending: comm.helpPending(studentNo),
    bkt: support.computeBkt(studentNo),
    flow: support.studentFlowState(studentNo),
    videoProgress: classroom.helpers.videoProgressOf(studentNo),
    controlBadges: ctls.filter((x) => x.controlResult).map((x) => ({ result: x.controlResult })),
    lastAssignment: asg ? { contentId: asg.id, title: asg.title, status: classroom.helpers.assignmentStatus(asg, studentNo) } : null,
  };
};
hooks.studentDetail = (studentNo) => {
  const par = parentOfStudent(studentNo);
  return {
    online: isOnline('s:' + studentNo),
    parent: par ? { user: par.user, name: par.name, online: isOnline('p:' + par.user) } : null,
    bkt: support.computeBkt(studentNo),
    outcomes: ecosystem.computeOutcomes(studentNo),
    hypotheses: support.studentHypotheses(studentNo),
    flow: support.studentFlowState(studentNo),
    activePrefs: prefs.activeOf(studentNo),
    controls: support.controlsOf(studentNo),
    support: support.supportOf(studentNo),
    familyTasks: family.tasksFor(studentNo),
    helpPending: comm.helpPending(studentNo),
  };
};
hooks.decorateNotes = (notes) => comm.decorateNotes(notes);
hooks.parentChild = (studentNo, base) => {
  const bkt = support.computeBkt(studentNo);
  return {
    mastery: {
      stageIdx: bkt.stageIdx, stageLabel: bkt.stageLabel, stageDesc: bkt.stageDesc, stages: bkt.stages,
    },
    weekly: ecosystem.weeklySummaryFor(studentNo),
    familyTasks: family.tasksFor(studentNo),
    summary: family.summary(studentNo, base),
    messages: comm.parentMessagesOf(studentNo),
    activePrefs: prefs.activeOf(studentNo),
  };
};

// ---------- Sunucu ----------
const school = require('./lib/lesson-school')({db,currentSession,prefs,accountKey,saveDb});
const notebookDB = new (require('node:sqlite').DatabaseSync)(path.join(DATA_DIR,'continuity.sqlite'));
notebookDB.exec("CREATE TABLE IF NOT EXISTS continuity(learner TEXT PRIMARY KEY, tutor TEXT NOT NULL UNIQUE, grade INTEGER NOT NULL,revision INTEGER DEFAULT 0,history TEXT DEFAULT '[]')");
const notebookStore = {prepare(sql){
  const q=notebookDB.prepare(sql);
  return {bind(...args){return {first:()=>q.get(...args),run:()=>({meta:q.run(...args)})}}}
}};
const lesson = require('./denk/core').open(process.env.DENK_DB || path.join(DATA_DIR,'denk.sqlite'), undefined, school);
if (!db.systemOpen) lesson.endLesson();
async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');

  const cookies = parseCookies(req.headers.cookie);
  let deviceId = cookies.es_device;
  if (!/^[a-f0-9]{32}$/.test(deviceId || '')) {
    deviceId = crypto.randomBytes(16).toString('hex'); // 128 bit
    addCookie(res, cookie('es_device', deviceId, DEVICE_MAX_AGE));
  }
  const ctx = { req, cookies, deviceId, body: {} };

  let pathname;
  try { pathname = new URL(req.url, 'http://x').pathname; } catch { res.writeHead(400); return res.end(); }
  if (pathname.startsWith('/anlatim/') || pathname.startsWith('/lab/') || pathname.startsWith('/oyun/')) {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  }

  try {
    if (pathname === '/denk-kriz') {
      res.setHeader('Cache-Control','no-store');
      if(req.method!=='POST'||req.headers['content-type']!=='application/json')return sendJson(res,405,{});
      if(req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))return sendJson(res,403,{});
      const r=await readJson(req,16384);
      if(r.error)return sendJson(res,400,{});
      const {journal}=await import('./lib/continuity.mjs');
      const {status,data}=await journal(notebookStore,r.body);
      return sendJson(res,status,data);
    }
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
      return await handleApi(ctx, req, res, pathname);
    }
    if (pathname.startsWith('/media/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
      const name = pathname.slice('/media/'.length);
      if (!media.NAME_RE.test(name)) return err(res, 404, 'not_found', 'Dosya bulunamadı.');
      const sMedia = currentSession(ctx);
      if (!(sMedia && ecosystem.hasPublishedDiagramMedia(name)) && !classroom.canAccessMedia(ctx, res, name)) return;
      return media.serve(req, res, name);
    }
    return serveStatic(req, res, pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) err(res, 500, 'server_error', 'Sunucu hatası.');
    else res.end();
  }
}

function start() {
  const server = secure ? require('node:https').createServer({
    key:fs.readFileSync(process.env.DENK_KEY),cert:fs.readFileSync(process.env.DENK_CERT)
  },handler) : http.createServer(handler);
  server.listen(PORT, HOST, () => {
    console.log(`Denk · Eşit Sınıf  ${protocol}://${HOST === '0.0.0.0' || HOST === '::' ? '127.0.0.1' : HOST}:${PORT}`);
    for (const url of lanUrls()) console.log('Tablet bağlantısı',url);
  });
  const stop = () => server.close(() => { close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  return server;
}
function close() {
  if (saveTimer) { clearTimeout(saveTimer); saveDb(); }
  ttsMod.shutdown();
  lesson.close();
}
if (require.main === module) start();
module.exports = {handler, start, close};
