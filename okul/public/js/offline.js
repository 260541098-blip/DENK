// Bağlantı Farkındalığı ve Çevrimdışı Eşitleme Kuyruğu.
// İnternet / yerel sunucu kesildiğinde önceden indirilen ders, soru ve cevap kayıtları çalışmaya devam eder;
// bağlantı geri geldiğinde bekleyen kayıtlar otomatik olarak sunucuya eşitlenir.
import { api } from './common.js';

// A shared tablet must not replay one learner's offline queue for another learner.
let learner='';
function activeLearnerMark() {
  try { const s = sessionStorage.getItem('es_student'); if (s !== null) return s; } catch {}
  try { return localStorage.getItem('es_student') || ''; } catch { return ''; }
}
export function selectLearner(no) {
  learner=no == null ? '' : String(no);
  try { sessionStorage.setItem('es_student', learner); } catch {}
  try { localStorage.setItem('es_student', learner); } catch {}
}
const scoped=key=>'es_student:'+learner+':'+key;
const CACHE_PFX = 'off_get:';
const QUEUE_KEY = 'sync_queue';
const META_KEY = 'off_meta';

function lsGet(k, def) { if (!learner) return def; try { const v = localStorage.getItem(scoped(k)); return v == null ? def : JSON.parse(v); } catch { return def; } }
function lsSet(k, v) {
  if (!learner) return false;
  try {
    const key = scoped(k), raw = JSON.stringify(v);
    localStorage.setItem(key, raw);
    return localStorage.getItem(key) === raw;
  } catch { return false; }
}

export function registerOfflineSw() {
  if (!navigator.serviceWorker) return;
  navigator.serviceWorker.register('/sw.js').then(() => shellReady()).catch(() => {});
}

export function getQueue() { return lsGet(QUEUE_KEY, []); }
export function queueCount() { return getQueue().length; }
export function getOfflineMeta() { return lsGet(META_KEY, null); }

export function cachePut(url, data) {
  return lsSet(CACHE_PFX + url, { at: Date.now(), data });
}
export function cacheGet(url) {
  const e = lsGet(CACHE_PFX + url, null);
  return e ? e.data : null;
}

// Ağ varsa canlı getir ve önbelleğe al; ağ kesikse önbellekten sun
export async function offlineGet(url) {
  const owner = learner;
  const r = await api(url, { learner: owner });
  if (!owner || learner !== owner) return { ...r, fromCache: false };
  if (r.status === 200) {
    return { ...r, fromCache: false, saved: cachePut(url, r.data) };
  }
  if (r.status === 0) {
    let cached = cacheGet(url);
    if (cached === null && url.startsWith('/api/student/glossary?topicId=')) {
      const all = cacheGet('/api/student/glossary');
      const id = new URL(url, location.origin).searchParams.get('topicId');
      if (Array.isArray(all)) cached = all.filter(entry => entry.topicId === id);
    }
    if (cached !== null) return { status: 200, data: cached, fromCache: true };
  }
  return { ...r, fromCache: false };
}

// Ağ varsa hemen gönder; ağ kesikse sıraya al (bağlantı gelince otomatik eşitlenir)
export async function offlinePost(url, body, label = 'Kayıt') {
  const owner = learner;
  const r = await api(url, { method: 'POST', body, learner: owner });
  if (r.status !== 0) return { ...r, queued: false };
  if (!owner) return r;
  const key = 'es_student:' + owner + ':' + QUEUE_KEY;
  let q;
  try { q = JSON.parse(localStorage.getItem(key) || '[]'); } catch { q = []; }
  q.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, url, body, label, at: new Date().toISOString() });
  try { localStorage.setItem(key, JSON.stringify(q)); } catch { return r; }
  return { status: 200, data: { ok: true, queued: true }, queued: true };
}

let flushing = false;
export async function flushQueue() {
  if (!learner || learner!==activeLearnerMark() || flushing) return { synced: 0, remaining: queueCount() };
  const owner = learner;
  const q = getQueue();
  if (!q.length) return { synced: 0, remaining: 0 };
  flushing = true;
  let synced = 0;
  try {
    for (const item of q) {
      if (learner !== owner || activeLearnerMark() !== owner) break;
      const r = await api(item.url, { method: 'POST', body: item.body, learner: owner });
      if (r.status < 200 || r.status >= 300) {
        if (r.status !== 409 || r.data?.error !== 'already_submitted') break;
      }
      const key = 'es_student:' + owner + ':' + QUEUE_KEY;
      let current;
      try { current = JSON.parse(localStorage.getItem(key) || '[]'); } catch { break; }
      try { localStorage.setItem(key, JSON.stringify(current.filter(entry => entry.id !== item.id))); } catch { break; }
      synced++;
    }
  } finally {
    flushing = false;
  }
  let remaining = 0;
  try { remaining = JSON.parse(localStorage.getItem('es_student:' + owner + ':' + QUEUE_KEY) || '[]').length; } catch {}
  return { synced, remaining };
}

// Sayfa açıkken çalışmak ile cihazı yeniden başlatıp açabilmek farklıdır.
// HTTP ile erişilen okul ağında service worker kullanılamayabilir.
async function shellReady() {
  if (!navigator.serviceWorker || !window.caches) return false;
  let timer, channel;
  try {
    const timeout = new Promise(resolve => { timer = setTimeout(() => resolve(null), 15000); });
    const ready = await Promise.race([navigator.serviceWorker.ready, timeout]);
    if (!ready?.active) return false;
    // Kriz modu küçük bir kabuk kurmuş olabilir. Öğrenci varlıkları hazır
    // olana kadar bekle ve sadece etkin sürümün verdiği önbelleğe bak.
    channel = new MessageChannel();
    const prepared = new Promise(resolve => {
      channel.port1.onmessage = e => resolve(e.data?.cache);
      ready.active.postMessage({ type:'denk:prepare-student' }, [channel.port2]);
    });
    const name = await Promise.race([prepared, timeout]);
    if (!name || !(await caches.has(name))) return false;
    const cache = await caches.open(name);
    const paths = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
    return ['/', '/ogrenci.html', '/js/ogrenci.js', '/canta.html', '/js/reader.js',
      '/js/bag.js', '/css/bag.css', '/js/study-look.js', '/css/study-look.css']
      .every(path => paths.has(path));
  } catch { return false; }
  finally { clearTimeout(timer); channel?.port1.close(); }
}

export async function precacheStudentPack() {
  const owner = learner;
  const meta = { at: new Date().toISOString(), lessons: 0, packs: 0, ok: false, reason: '', shell: false };
  const current = () => owner && owner === learner && owner === activeLearnerMark();
  if (!current()) return { ...meta, reason: 'learner' };
  const shell = shellReady();
  async function save(url, lesson = false) {
    if (!current()) { meta.reason = 'learner'; return; }
    const r = await offlineGet(url);
    if (!current()) { meta.reason = 'learner'; return; }
    if (r.status !== 200 || r.fromCache) {
      if (!meta.reason) meta.reason = 'network';
      return;
    }
    if (!r.saved) { meta.reason = 'storage'; return; }
    if (lesson) meta.lessons++;
    else meta.packs++;
    return r.data;
  }
  const [contents, practice, mentor] = await Promise.all([
    'contents', 'practice/meta', 'mentor', 'support', 'progress',
    'glossary', 'outcomes', 'explore', 'diagrams'
  ].map(path => save('/api/student/' + path)));
  if (!Array.isArray(contents) || !practice?.grades || !mentor) {
    if (!meta.reason) meta.reason = 'network';
  } else if (!meta.reason) {
    // Soru çöz sekmesiyle aynı sınıf, ders ve URL kullanılır.
    const grade = String(practice.profile?.sinif || '8');
    const courses = practice.grades.find(g => g.sinif === grade)?.dersler || [];
    let course = practice.profile?.ders || 'Fen Bilimleri';
    if (courses.length && !courses.some(c => c.ders === course)) course = courses[0].ders;
    await save('/api/student/practice/questions?sinif=' + encodeURIComponent(grade)
      + '&ders=' + encodeURIComponent(course) + '&zorluk=&limit=6');
    // Öğrencinin sıradaki üç tekrarını ve kendi ödevlerini kaydet.
    const review = (mentor.study?.tasks || []).filter(t => t.id && !t.done).slice(0, 3);
    for (const task of review) {
      if (meta.reason) break;
      await save('/api/student/practice/questions?study=' + encodeURIComponent(task.id));
    }
    for (const item of contents) {
      if (meta.reason) break;
      await save('/api/student/contents/' + encodeURIComponent(item.id), true);
    }
  }
  meta.shell = await shell;
  if (!current()) meta.reason = 'learner';
  if (!meta.reason) {
    meta.ok = true;
    if (!lsSet(META_KEY, meta)) return { ...meta, ok: false, reason: 'storage' };
  }
  return meta;
}
