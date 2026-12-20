// Sözleşme 4 §6: okuma ve ses ayarları hesaba bağlı saklanır (paylaşımlı tablette ayarlar kişiye gider).
// db.prefs = { "<hesap anahtarı ör. s:1041>": { prefs:{…}, updatedAt } }
'use strict';
const { obj, responder, roleGuard } = require('./c4util');

const DEFAULTS = {
  text: 1, font: 'lexend', lang: 'tr', ttsVoice: 'auto', hc: false, spacing: false, calm: false, dark: false, lineFocus: false, bigButtons: false,
  patterns: false, tts: false, ttsRate: 1, simple: false,
  audioDesc: false, captions: false, transcript: false, stepByStep: false, visualAlerts: false,
};
const BOOL_KEYS = Object.keys(DEFAULTS).filter((k) => typeof DEFAULTS[k] === 'boolean');

function createPrefs(env) {
  const { db, saveDb, err, sendJson } = env;

  // Gövdeyi doğrular → {prefs} | {error}
  function parse(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return { error: '"prefs" nesne olmalı.' };
    const out = { ...DEFAULTS };
    for (const [k, v] of Object.entries(p)) {
      if (!Object.hasOwn(DEFAULTS, k)) return { error: `Bilinmeyen ayar: ${String(k).slice(0, 30)}` };
      if (k === 'text') { if (![1, 2, 3, 4].includes(v)) return { error: 'Yazı boyutu 1, 2, 3 ya da 4 olmalı.' }; out.text = v; }
      else if (k === 'font') { if (!['lexend', 'standard'].includes(v)) return { error: 'Yazı tipi "lexend" ya da "standard" olmalı.' }; out.font = v; }
      else if (k === 'lang') { if (!['tr', 'en', 'ar', 'de', 'fr'].includes(v)) return { error: 'Dil "tr", "en", "de", "fr" ya da "ar" olmalı.' }; out.lang = v; }
      else if (k === 'ttsVoice') { if (!['auto', 'emel', 'ahmet', 'dfki'].includes(v)) return { error: 'Geçersiz ses seçimi.' }; out.ttsVoice = v; }
      else if (k === 'ttsRate') {
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 0.5 || v > 2) return { error: 'Okuma hızı 0.5–2 olmalı.' };
        out.ttsRate = Math.round(v * 100) / 100;
      } else { if (typeof v !== 'boolean') return { error: `"${k}" true ya da false olmalı.` }; out[k] = v; }
    }
    return { prefs: out };
  }

  const recOf = (key) => obj(db, 'prefs')[key] || null;
  const prefsOf = (key) => ({ ...DEFAULTS, ...((recOf(key) || {}).prefs || {}) });
  // Varsayılan dışı ayar anahtarları (öğretmen görünümü için; ttsRate/ttsVoice tek başına sayılmaz)
  const activeOf = (studentNo) => {
    const p = prefsOf('s:' + studentNo);
    return Object.keys(DEFAULTS).filter((k) => k !== 'ttsRate' && k !== 'ttsVoice' && p[k] !== DEFAULTS[k]);
  };

  function handle(ctx, req, res, pathname) {
    if (pathname === '/api/student/appearance') {
      const { ok, no } = responder(err, sendJson, res);
      const session = roleGuard(env, ctx, res, 'student', { allowClosed: true });
      if (!session) return true;
      const key = session.acc.key;
      const table = obj(db, 'appearance');
      const previous = table[key] || { revision: 0, style: {} };
      if (req.method === 'GET') return ok(200, previous);
      if (req.method !== 'PUT') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const { revision, style } = ctx.body || {};
      const allowed = {
        theme:[0,1,2,3,4,5], accent:[-1,0,1,2,3,4,5], tone:[0,1,2], simple:[false,true],
        pet:['auto','pati','pof','bilge','tosbi','buz','bal'],
        name:['classic','forest','space','sketch','ocean','pixel'], paused:[false,true],
      };
      if (!Number.isSafeInteger(revision) || revision < 0 || !style || Array.isArray(style)
        || Object.keys(style).length !== Object.keys(allowed).length
        || Object.entries(allowed).some(([field, values])=>!values.includes(style[field])))
        return no(400, 'bad_request', 'Görünüm ayarlarını kontrol et.');
      if (revision !== previous.revision) return ok(409, previous);
      table[key] = { revision: revision + 1, style };
      saveDb();
      return ok(200, table[key]);
    }
    if (pathname !== '/api/me/prefs') return false;
    const { ok, no } = responder(err, sendJson, res);
    const s = roleGuard(env, ctx, res, null, { allowClosed: true });
    if (!s) return true;
    if (req.method === 'GET') {
      const r = recOf(s.acc.key);
      return ok(200, { prefs: prefsOf(s.acc.key), updatedAt: r ? r.updatedAt : null });
    }
    if (req.method === 'PUT') {
      const p = parse(ctx.body.prefs);
      if (p.error) return no(400, 'bad_request', p.error);
      const rec = { prefs: p.prefs, updatedAt: new Date().toISOString() };
      obj(db, 'prefs')[s.acc.key] = rec;
      saveDb();
      return ok(200, rec);
    }
    return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
  }

  return { handle, prefsOf, activeOf, DEFAULTS, BOOL_KEYS };
}

module.exports = { createPrefs, PREF_DEFAULTS: DEFAULTS };
