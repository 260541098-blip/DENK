// Sözleşme 4 modüllerinin ortak küçük yardımcıları.
'use strict';

const REASONS = {
  confused: 'Kavramları karıştırdım',
  misread: 'Soruyu anlamadım',
  slip: 'Yanlışlıkla bastım',
  unsure: 'Emin değildim / tahmin ettim',
  tech: 'Ses ya da görüntü sorunu vardı',
  follow: 'Anlatımı / videoyu takip edemedim',
  reading: 'Okumakta zorlandım',
  time: 'Vaktim yetmedi',
};
const RESULT_TR = { correct: 'doğru', partial: 'kısmen', wrong: 'yanlış', blank: 'boş', pending: 'değerlendirme bekliyor' };

// Diziyi yoksa oluşturur (demo sıfırlamasından sonra da çalışsın diye her erişimde)
const arr = (db, k) => (Array.isArray(db[k]) ? db[k] : (db[k] = []));
const obj = (db, k) => (db[k] && typeof db[k] === 'object' && !Array.isArray(db[k]) ? db[k] : (db[k] = {}));

// Metin doğrulama: zorunlu → dolu ve ≤max; isteğe bağlı → boş/yok null döner
function text(v, max, { optional = false } = {}) {
  if (v === undefined || v === null || (optional && v === '')) return optional ? { value: null } : { error: true };
  if (typeof v !== 'string' || v.length > max) return { error: true };
  const t = v.trim();
  if (!t) return optional ? { value: null } : { error: true };
  return { value: t };
}

function responder(err, sendJson, res) {
  return {
    ok: (status, o) => { sendJson(res, status, o); return true; },
    no: (status, code, msg, extra) => { err(res, status, code, msg, extra); return true; },
  };
}

// Oturum ve rol kontrolü (öğrencide sistem kapalı kontrolü isteğe bağlı)
function roleGuard({ currentSession, err, db }, ctx, res, role, { allowClosed = false } = {}) {
  const s = currentSession(ctx);
  if (!s) { err(res, 401, 'unauthorized', 'Önce giriş yapmalısın.'); return null; }
  if (role && s.acc.role !== role) {
    const msg = { teacher: 'Bu işlem sadece öğretmen içindir.', student: 'Bu işlem sadece öğrenci içindir.', parent: 'Bu işlem sadece veli içindir.' }[role];
    err(res, 403, 'forbidden', msg); return null;
  }
  if (s.acc.role === 'student' && !allowClosed && !db.systemOpen) { err(res, 423, 'system_closed', 'Ders henüz başlamadı.'); return null; }
  return s;
}

const teacherName = (s) => `${s.acc.name} ${s.acc.surname || ''}`.trim();
const query = (req) => new URL(req.url, 'http://x').searchParams;

module.exports = { REASONS, RESULT_TR, arr, obj, text, responder, roleGuard, teacherName, query };
