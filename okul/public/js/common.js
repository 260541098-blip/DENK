import {setLanguage,tabLanguage,translate} from './i18n.js';
// Ortak: API çağrısı, ikonlar, okuma ayarları paneli, bildirim.
const TAB_TOK_KEY = 'es_tab_session';
const ACCESS_KEY = 'es_tab_access';
export function getTabToken() {
  try { return sessionStorage.getItem(TAB_TOK_KEY) || ''; } catch { return ''; }
}
export function setTabToken(tok) {
  try {
    sessionStorage.removeItem(ACCESS_KEY);
    if (tok) sessionStorage.setItem(TAB_TOK_KEY, String(tok));
    else sessionStorage.removeItem(TAB_TOK_KEY);
  } catch { /* sessionStorage kapalı olabilir */ }
}

export async function api(path, { method = 'GET', body, learner, tabCheck, roleHint } = {}) {
  try {
    const tok = getTabToken();
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(learner ? { 'x-denk-learner': String(learner) } : {}),
        ...(tok ? { 'x-denk-session': tok } : {}),
        ...(tabCheck && !tok ? { 'x-denk-tab': '1' } : {}),
        ...(roleHint && !tok ? { 'x-denk-role': String(roleHint) } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch { /* boş gövde */ }
    return { status: res.status, data };
  } catch {
    return { status: 0, data: { error: 'network', message: 'Sunucuya ulaşılamadı.' } };
  }
}

const P = {
  student: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  teacher: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4M7 9h6M7 12h4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="M21 6H9l-6 6 6 6h12z"/><path d="m16 10-4 4M12 10l4 4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  text: '<path d="M4 19 9 5l5 14M5.8 14h6.4"/><path d="M15 19l3-8 3 8M15.8 17h4.4"/>',
  cookie: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="14" cy="15" r="1"/><circle cx="15" cy="9" r="1"/>',
  wifi: '<path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M19 13a10 10 0 0 0-2-1.6M12 20h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  device: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
  parent: '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><circle cx="17.5" cy="10" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>',
  wrong: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  blank: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/><path d="M8.5 12h7"/>',
  doc: '<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h7M9 16h5"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  note: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M3 11 21 3l-8 18-2-8z"/><path d="m11 13 4-4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 13.8c2 .9 3.5 3 3.5 6.2"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ear: '<path d="M6 8.5a6 6 0 0 1 12 0c0 3.5-3 4.5-3 7.5a3 3 0 0 1-5.6 1.5"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3.5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  live: '<circle cx="12" cy="12" r="3"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  partial: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
};
export function icon(name, size = 20, label = '') {
  const a = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return `<svg ${a} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
}
export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 20);
  });
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let toastTimer;
export function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.hidden = false;
  el.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
}

export function connBanner(show) {
  let el = document.getElementById('conn');
  if (!el && show) {
    el = document.createElement('div');
    el.id = 'conn';
    el.className = 'conn';
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="wrap">${icon('wifi')}<span>Bağlantı koptu. Öğretmen bilgisayarı açık mı? Tekrar deneniyor…</span></div>`;
    document.querySelector('.topbar')?.after(el);
  }
  if (el) el.hidden = !show;
}

/* ---------- Okuma ayarları (Sözleşme 4 + tam erişilebilirlik tercihleri) ----------
   localStorage es_a11y yalnız önbellek (a11y-boot ilk boyamada uygular); sunucu: GET/PUT /api/me/prefs. */
const KEY = 'es_a11y';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
let pagePrefs = read();
const studentLanguage=()=>{
 try { const id=sessionStorage.getItem('es_student');return id&&JSON.parse(localStorage.getItem('denk.bridge.1.'+id)||'{}').lang }catch{return null}
}
const loginChanges = {};
if(document.body?.classList.contains('index')){
 // A language picked on this tab survives a reload, but is consumed on login.
 const supported=['tr','ar','en','de','fr']
 let pending,display
 try{pending=sessionStorage.getItem('denk.entry.pending')}catch{}
 try{display=localStorage.getItem('denk.entry.locale')}catch{}
 if(supported.includes(pending))loginChanges.lang=pending
 pagePrefs.lang=loginChanges.lang||(supported.includes(display)?display:'tr')
 setLanguage(pagePrefs.lang)
}else if(document.body?.matches('.ogrenci,.ogretmen,.veli')){
 setLanguage(tabLanguage())
}


// Girişte yalnızca açıkça değişen alanları taşı. Ortak tabletin önceki ayarlarını kopyalama.

function tabPrefs(role) {
  try {
    const entry = JSON.parse(sessionStorage.getItem(ACCESS_KEY));
    if (entry?.role === role) return entry.patch;
  } catch { /* tek sekme ayarı yok */ }
  return {};
}
const FLAGS = ['hc', 'spacing', 'calm', 'dark', 'line', 'big', 'pattern', 'tts', 'simple',
  'audioDesc', 'captions', 'transcript', 'stepByStep', 'visualAlerts'];
function apply(s) {
  const h = document.documentElement;
  if ([2, 3, 4].includes(Number(s.text))) h.setAttribute('data-text', String(s.text)); else h.removeAttribute('data-text');
  h.classList.toggle('font-std', s.font === 'standard');
  FLAGS.forEach((k) => h.classList.toggle(k, !!s[k]));
  if (s.line) ensureRuler();
  if(!document.body.classList.contains('ogrenci'))setLanguage(s.lang)
  document.dispatchEvent(new CustomEvent('es:prefs', { detail: s }));
}
function cache(s) { pagePrefs = { ...s }; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* yoksay */ } }
let serverPrefs = false; // girişli kullanıcının ayarları sunucuda saklanıyor mu
let putTimer;
function themePreference() {
  try {
    const theme = localStorage.getItem('denk-theme');
    return theme ? {dark: theme === 'dark'} : {};
  } catch { return {}; }
}
function save(s, fromProfile = false) {
  if (document.getElementById('access')) {
    const before = getPrefs();
    for (const key of ['text', 'font', 'lang', 'voice', 'rate', ...FLAGS]) {
      const next = FLAGS.includes(key) ? !!s[key] : s[key];
      if (next !== (FLAGS.includes(key) ? !!before[key] : before[key])) loginChanges[key] = next;
    }
  } else if (serverPrefs) {
    try { sessionStorage.removeItem(ACCESS_KEY); } catch { /* yoksay */ }
  }
  if (!!s.dark !== !!getPrefs().dark) {
    try { localStorage.setItem('denk-theme', s.dark ? 'dark' : 'light'); } catch {}
  }
  if(document.getElementById('access')){
    if(loginChanges.lang)try{sessionStorage.setItem('denk.entry.pending',loginChanges.lang)}catch{}
    try{localStorage.setItem('denk.entry.locale',s.lang)}catch{}
  }
  cache(s);
  apply(s);
  if (serverPrefs) {
    const role=document.body.classList.contains('veli')?'parent':document.body.classList.contains('ogretmen')?'teacher':'student'
    if(role!=='student')try{sessionStorage.setItem('denk.lang.'+role,s.lang)}catch{}
    clearTimeout(putTimer);
    const persist = () => api('/api/me/prefs', { method: 'PUT', body: toServer(s) });
    if(fromProfile) {
      persist().then(r => toast(r.status === 200 ? 'Öğrenme ayarların kaydedildi.' : 'Ayarlar uygulandı. Kayıt için bağlantını kontrol et.'));
    } else putTimer = setTimeout(persist, 400);
  } else if(fromProfile) toast('Ayarlar bu cihazda uygulandı.');
}
// sunucu biçimi (API-4 §6) ↔ istemci sınıf adları
const SRV = {
  hc: 'hc', spacing: 'spacing', calm: 'calm', dark: 'dark', line: 'lineFocus', big: 'bigButtons',
  pattern: 'patterns', tts: 'tts', simple: 'simple',
  audioDesc: 'audioDesc', captions: 'captions', transcript: 'transcript', stepByStep: 'stepByStep', visualAlerts: 'visualAlerts',
};
function fromServer(p = {}) {
  const o = {
    text: [1, 2, 3, 4].includes(Number(p.text)) ? Number(p.text) : 1,
    font: p.font === 'standard' ? 'standard' : 'lexend',
    lang: ['tr', 'en', 'ar', 'fr', 'de'].includes(p.lang) ? p.lang : 'tr',
    voice: ['auto', 'emel', 'ahmet', 'dfki'].includes(p.ttsVoice) ? p.ttsVoice : 'auto',
  };
  FLAGS.forEach((k) => { o[k] = !!p[SRV[k]]; });
  const r = Number(p.ttsRate);
  o.rate = r >= 0.5 && r <= 2 ? Math.round(r * 10) / 10 : 1;
  return { ...o, ...themePreference() };
}
function toServer(s) {
  const o = {
    text: [1, 2, 3, 4].includes(Number(s.text)) ? Number(s.text) : 1,
    font: s.font === 'standard' ? 'standard' : 'lexend',
    lang: ['tr', 'en', 'ar', 'fr', 'de'].includes(s.lang) ? s.lang : 'tr',
    ttsVoice: ['auto', 'emel', 'ahmet', 'dfki'].includes(s.voice) ? s.voice : 'auto',
    ttsRate: Math.min(2, Math.max(0.5, Number(s.rate) || 1)),
  };
  FLAGS.forEach((k) => { o[SRV[k]] = !!s[k]; });
  return { prefs: o };
}
export const getPrefs = () => ({ text: 1, font: 'lexend', lang: 'tr', voice: 'auto', rate: 1, ...pagePrefs, ...themePreference() });
// Erişim şeridi ve sesli rehber kullanır: ayarların bir kısmını değiştirir, kaydeder ve uygular.
export function setPrefs(patch = {}) { save({ ...getPrefs(), ...patch }); }
// Girişten sonra çağrılır: sunucudaki ayarları getirir, önbelleğe yazar ve uygular.
// Bu oturumda girişte seçilen erişim ayarları, okuma ayarları kaydedilene kadar öncelikli.
export async function loadPrefs(role = 'student') {
  const r = await api('/api/me/prefs');
  if (r.status !== 200 || !r.data || typeof r.data !== 'object') return null;
  serverPrefs = true;
  const p = r.data.prefs || r.data;
  const s = { ...fromServer(p), ...tabPrefs(role) };
  if(role==='student')s.lang=studentLanguage()||s.lang;
  else if(!tabPrefs(role)?.lang){
    try{s.lang=sessionStorage.getItem('denk.lang.'+role)||s.lang}catch{}
  }
  if(role!=='student'&&s.lang!==p.lang&&tabPrefs(role)?.lang)api('/api/me/prefs',{method:'PUT',body:{prefs:{lang:s.lang}}})
  cache(s);
  apply(s);
  return s;
}
// Giriş ekranı kullanır: sunucudaki ayarları yalnız önbelleğe yazar (sonraki sayfa ilk boyamada uygular).
export async function cachePrefs(role) {
  try{
   const entry=loginChanges.lang||null
   sessionStorage.removeItem('denk.entry.pending')
   if(role!=="student")sessionStorage.removeItem("denk.lang."+role)
   if(role==='student'&&entry)sessionStorage.setItem('denk.entry.lang',entry)
   else sessionStorage.removeItem('denk.entry.lang')
  }catch{}
  try { sessionStorage.setItem(ACCESS_KEY, JSON.stringify({ role, patch: loginChanges })); } catch { /* yoksay */ }
  const r = await api('/api/me/prefs');
  if (r.status !== 200 || !r.data || typeof r.data !== 'object') return;
  const p = r.data.prefs || r.data;
  cache({ ...fromServer(p), ...loginChanges });
}

/* okunan satırı vurgula: imlecin/dokunulan yerin satırında şerit */
let ruler;
function ensureRuler() {
  if (ruler) return;
  ruler = document.createElement('div');
  ruler.className = 'read-ruler';
  ruler.setAttribute('aria-hidden', 'true');
  document.body.append(ruler);
  const READ = '.q-text, .q-opt, .lesson-body, .review-item p, .review-item dd, .note p, .kid-block p, .kid-block li, .support-item p, .ann-text, .gl-item, .muted, .task-title';
  const at = (x, y, target) => {
    if (!document.documentElement.classList.contains('line')) return;
    const el = target?.closest?.(READ);
    if (!el) { ruler.classList.remove('on'); return; }
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 28;
    const r = el.getBoundingClientRect();
    const row = Math.max(0, Math.floor((y - r.top) / lh));
    ruler.style.top = `${r.top + row * lh}px`;
    ruler.style.height = `${lh}px`;
    ruler.classList.add('on');
  };
  document.addEventListener('pointermove', (e) => at(e.clientX, e.clientY, e.target), { passive: true });
  document.addEventListener('pointerdown', (e) => at(e.clientX, e.clientY, e.target), { passive: true });
  document.addEventListener('scroll', () => ruler.classList.remove('on'), { passive: true });
}

import {reader} from './speech.js'
const hostedDemo=false
export const tts = {
  get supported(){return reader.supported},
  get busy(){return reader.busy},
  localVoice:reader.localVoice,
  async ready(lang=document.documentElement.lang||'tr'){
    return reader.ready(lang)||(!hostedDemo&&lang==='tr'&&reader.supported)
  },
  stop:reader.stop,
  unlock:reader.unlock,
  speak(text,options={}){
    const prefs=getPrefs()
    const {lang=document.documentElement.lang||'tr',voice=prefs.voice||'auto'}=options
    const rate=Number(options.rate)||Number(prefs.rate)||1
    const clean=translate(String(text||'').trim(),lang)
    const server=!hostedDemo&&lang==='tr'&&clean.length<=1200 ? signal=>{
      const token=getTabToken()
      return fetch('/api/tts',{method:'POST',credentials:'same-origin',
        headers:{'Content-Type':'application/json',...(token?{'x-denk-session':token}:{})},
        body:JSON.stringify({text:clean,voice,rate}),signal})
    }:null
    return reader.speak(clean,{...options,lang,rate,server})
  }
}
export const NO_TR_VOICE = 'Ses oynatılamadı. Bağlantını kontrol edip yeniden dene.';
// "Dinle" düğmesi: data-say metnini okur; ikinci basış durdurur.
export function listenBtn(text, label = 'Dinle') {
  return `<button type="button" class="btn btn-quiet listen-btn" data-say="${esc(text)}" aria-pressed="false">${icon('sound')}<span>${esc(label)}</span></button>`;
}
let listenWired = false;
export function wireListen() {
  if (listenWired) return;
  listenWired = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]');
    if (!b) return;
    if (b.getAttribute('aria-pressed') === 'true') { tts.stop(); b.setAttribute('aria-pressed', 'false'); return; }
    document.querySelectorAll('[data-say][aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    const ok = tts.speak(b.dataset.say, {
      onend: () => b.setAttribute('aria-pressed', 'false'),
      oncancel: () => b.setAttribute('aria-pressed','false'),
      onerror: () => {b.setAttribute('aria-pressed','false'); toast(NO_TR_VOICE)},
    });
    if (ok) b.setAttribute('aria-pressed', 'true'); else toast(tts.supported ? NO_TR_VOICE : 'Bu cihaz sesli okumayı desteklemiyor.');
  });
}

// opts.student: öğrenciye özel notlar ve sesli okuma/sade anlatım satırları
export function initA11y(opts = {}) {
  const opener = document.getElementById('a11y-open');
  if (!opener) return;
  const stu = !!opts.student;
  const row = (name, label, small) => `<label class="switch-row"><span class="lbl">${label}<small>${small}</small></span><input class="switch" type="checkbox" role="switch" name="${name}"></label>`;
  const d = document.createElement('dialog');
  d.className = 'a11y-dialog';
  d.setAttribute('aria-labelledby', 'a11y-title');
  d.innerHTML = `
  <form method="dialog">
    <header>
      <h2 id="a11y-title">Okuma ayarları</h2>
      <button class="icon-btn" value="close" aria-label="Kapat">${icon('close')}</button>
    </header>
    ${stu ? `<p class="hint score-note">${icon('info', 18)}<span>Bu ayarları kullanman puanını etkilemez.</span></p>` : ''}
    <fieldset>
      <legend>Yazı boyutu</legend>
      <div class="sizes sizes-4">
        <label><input type="radio" name="text" value="1"><span><b style="font-size:18px">Aa</b>Normal</span></label>
        <label><input type="radio" name="text" value="2"><span><b style="font-size:22px">Aa</b>Büyük</span></label>
        <label><input type="radio" name="text" value="3"><span><b style="font-size:26px">Aa</b>Daha büyük</span></label>
        <label><input type="radio" name="text" value="4"><span><b style="font-size:30px">Aa</b>En büyük</span></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Yazı tipi</legend>
      <div class="sizes font-pick">
        <label><input type="radio" name="font" value="lexend"><span>Geniş harfli (Lexend)</span></label>
        <label><input type="radio" name="font" value="standard"><span style="font-family:system-ui,sans-serif">Standart okunaklı</span></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Dil desteği (Dil Köprüsü)</legend>
      <div class="sizes">
        <label><input type="radio" name="lang" value="tr"><span>Türkçe</span></label>
        <label><input type="radio" name="lang" value="en"><span>English</span></label>
        <label><input type="radio" name="lang" value="ar"><span lang="ar">العربية</span></label>
        <label><input type="radio" name="lang" value="de"><span>Deutsch</span></label>
        <label><input type="radio" name="lang" value="fr"><span>Français</span></label>
      </div>
    </fieldset>
    <div>
      <p class="a11y-group-h">Görünüm ve okuma</p>
      ${row('hc', 'Yüksek karşıtlık', 'Siyah yazı, beyaz zemin, kalın çizgiler')}
      ${row('dark', 'Koyu ekran', 'Koyu zemin, açık yazı. Göz yorgunluğunu azaltır.')}
      ${row('spacing', 'Geniş aralık', 'Harf, kelime ve satır arası açılır.')}
      ${row('line', 'Okunan satırı vurgula', 'Parmağının ya da imlecin olduğu satır renklenir')}
      ${row('big', 'Büyük düğmeler', 'Düğmeler ve seçenekler büyür, dokunmak kolaylaşır')}
      ${row('pattern', 'Renk yanında desen', 'Doğru, yanlış ve şemalar yalnız renkle değil desenle de ayrılır')}
      ${row('calm', 'Hareketi azalt', 'Geçiş ve dönen işaretler durur')}
      ${row('visualAlerts', 'Bildirimleri ekranda vurgula', 'Duyurular ve uyarılar belirgin çerçeveyle vurgulanır')}
      <p class="a11y-group-h">Ses</p>
      ${row('tts', 'Yazıları sesli oku', stu ? 'Soruların yanında “Dinle” düğmesi çıkar' : 'Sayfadaki “Dinle” düğmeleri çalışır')}
      ${stu ? row('audioDesc', 'Ekranda olanı sesli betimle', 'Şema ve anlatımdaki görseller sesli ve yazılı betimlenir') : ''}
      <div class="rate-row" data-rate>
        <label for="a11y-voice">Doğal Türkçe ses</label>
        <select class="input" id="a11y-voice" name="voice">
          <option value="auto">Doğal Türkçe (Otomatik · yerel)</option>
          <option value="emel">Emel · Metin çevrimiçi ses hizmetine gönderilir</option>
          <option value="ahmet">Ahmet · Metin çevrimiçi ses hizmetine gönderilir</option>
          <option value="dfki">Çevrimdışı doğal ses (Yerel Piper)</option>
        </select>
        <label for="a11y-rate">Okuma hızı</label>
        <div class="rate-slider-wrap">
          <input class="rate-slider" type="range" id="a11y-rate" name="rate" min="0.6" max="1.4" step="0.1" value="1">
          <span class="rate-val" data-rate-val>1.0×</span>
        </div>
        <p class="hint" data-voice-ok hidden>Sesli okuma hazır.</p>
        <p class="tts-note" data-novoice hidden>${icon('alert', 18)}<span>${NO_TR_VOICE}</span></p>
        <div><button type="button" class="btn btn-secondary" data-try>${icon('sound')}Sesi dene</button></div>
      </div>
      ${stu ? `
        <p class="a11y-group-h">Anlatım</p>
        ${row('captions', 'Altyazı', 'Konu anlatımında görselin altında altyazı şeridi görünür')}
        ${row('transcript', 'Tüm metni yanda göster', 'Anlatımın tüm adımları kalıcı metin olarak yanında durur')}
        ${row('stepByStep', 'Adım adım ilerle', 'Anlatım kendiliğinden geçmez, sen basınca ilerler')}
        ${row('simple', 'Kısa ve sade anlatım', 'Yönergeler ve konu adımları daha kısa cümlelerle yazılır')}
      ` : ''}
    </div>
    <p class="hint" data-where>${serverPrefs ? 'Ayarların hesabına kaydedilir; başka tablette girince de açılır.' : 'Ayarlar bu cihazda saklanır.'}</p>
    <div class="dialog-foot">
      <button type="button" class="btn btn-quiet" data-reset>Varsayılana dön</button>
      <button class="btn btn-primary" value="close">Tamam</button>
    </div>
  </form>`;
  document.body.append(d);
  const f = d.querySelector('form');
  const rateRow = d.querySelector('[data-rate]');
  const rateVal = d.querySelector('[data-rate-val]');
  let voiceCheck=0;
  const checkVoice = async () => {
    const lang=f.elements.lang?.value||document.documentElement.lang||'tr';
    const request=++voiceCheck;
    d.querySelectorAll('label[for=a11y-voice],#a11y-voice').forEach(el=>el.hidden=hostedDemo||lang!=='tr');
    const ok = await tts.ready(lang);
    if(request!==voiceCheck)return;
    d.querySelector('[data-novoice]').hidden = ok;
    d.querySelector('[data-voice-ok]').hidden = !ok;
    d.querySelector('[data-try]').hidden = !ok;
  };
  const showRate = (s) => !!(s.tts || s.audioDesc);
  const sync = () => {
    const s = readingDraft || getPrefs();
    f.elements.text.value = String([1, 2, 3, 4].includes(Number(s.text)) ? Number(s.text) : 1);
    f.elements.font.value = s.font === 'standard' ? 'standard' : 'lexend';
    if (f.elements.lang) f.elements.lang.value = ['tr', 'en', 'ar', 'fr', 'de'].includes(s.lang) ? s.lang : 'tr';
    if (f.elements.voice) f.elements.voice.value = ['auto', 'emel', 'ahmet', 'dfki'].includes(s.voice) ? s.voice : 'auto';
    FLAGS.forEach((k) => { if (f.elements[k]) f.elements[k].checked = !!s[k]; });
    const rv = Math.min(1.4, Math.max(0.6, Math.round((Number(s.rate) || 1) * 10) / 10));
    f.elements.rate.value = String(rv);
    rateVal.textContent = `${rv.toFixed(1)}×`;
    rateRow.hidden = !showRate(s);
    d.querySelector('[data-where]').textContent = serverPrefs ? 'Ayarların hesabına kaydedilir; başka tablette girince de açılır.' : 'Ayarlar bu cihazda saklanır.';
    if (showRate(s)) checkVoice();
  };
  // Renk paneli kullanılan sayfalarda okuma tercihlerini de Kaydet ile onayla.
  let readingDraft, fromProfile = false;
  const preview = s => {
    if (!opts.colors) return save(s);
    readingDraft = s;
    apply(s);
  };
  const colors = opts.colors?.(d, {
    current: () => ({...(readingDraft || getPrefs())}),
    choose: patch => { fromProfile=true; readingDraft = {...(readingDraft || getPrefs()), ...patch}; },
    save: () => { if (readingDraft) save(readingDraft,fromProfile); readingDraft = null; fromProfile=false; },
    cancel: () => { fromProfile=false; if (readingDraft) apply(getPrefs()); readingDraft = null; },
    reset: () => {
      preview({ text: 1, font: 'lexend', lang: 'tr', voice: 'auto', rate: 1 });
      sync();
    }
  });
  const commit = () => {
    const rv = Math.min(1.4, Math.max(0.6, Math.round((Number(f.elements.rate.value) || 1) * 10) / 10));
    rateVal.textContent = `${rv.toFixed(1)}×`;
    const lv = f.elements.lang ? f.elements.lang.value : 'tr';
    const vv = f.elements.voice ? f.elements.voice.value : 'auto';
    const s = { text: Number(f.elements.text.value) || 1, font: f.elements.font.value === 'standard' ? 'standard' : 'lexend', lang: ['tr', 'en', 'ar', 'fr', 'de'].includes(lv) ? lv : 'tr', voice: vv, rate: rv };
    FLAGS.forEach((k) => { s[k] = f.elements[k] ? f.elements[k].checked : !!getPrefs()[k]; });
    preview(s);
    rateRow.hidden = !showRate(s);
    if (showRate(s)) checkVoice(); else tts.stop();
  };
  f.addEventListener('change', e=>{ if(!e.target.closest('#cx-profile'))commit(); });
  f.elements.rate.addEventListener('input', () => { rateVal.textContent = `${Number(f.elements.rate.value).toFixed(1)}×`; });
  d.querySelector('[data-try]').addEventListener('click', () => {
    if (!tts.speak('Merhaba. Sesli okuma hazır.', { onerror:()=>toast(NO_TR_VOICE), lang:f.elements.lang?.value, rate: Number(f.elements.rate.value), voice: f.elements.voice?.value })) toast(NO_TR_VOICE);
  });
  if (!colors) d.querySelector('[data-reset]').addEventListener('click', () => { save({ text: 1, font: 'lexend', lang: 'tr', voice: 'auto', rate: 1 }); sync(); });
  d.addEventListener('close', () => { tts.stop(); opener.focus(); });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  opener.addEventListener('click', () => {
    sync();
    colors?.begin();
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    if (colors) colors.focus(); else f.querySelector('input:checked')?.focus();
  });
  wireListen();
  if (getPrefs().line) ensureRuler();
}

export function timeAgo(iso) {
  const t = Date.parse(iso);
  if (!t) return 'bilinmiyor';
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return 'az önce';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} dk önce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} sa önce`;
  return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
}

export async function logout() {
  // teslim edilmemiş cevapları yalnız bu sekmedeki öğrenciden temizle (diğer sekmelere dokunma)
  let tabStu = '';
  try { tabStu = sessionStorage.getItem('es_student') || ''; } catch { /* yoksay */ }
  try {
    const pfx = tabStu ? `es_ans_${tabStu}_` : 'es_ans_';
    if (tabStu || !getTabToken()) {
      Object.keys(localStorage).filter((k) => k.startsWith(pfx)).forEach((k) => localStorage.removeItem(k));
    }
  } catch { /* yoksay */ }
  // ayarlar hesapta saklıysa önbelleği sil: paylaşımlı tablette sonraki kişi kendi ayarlarıyla başlasın
  if (serverPrefs) { try { localStorage.removeItem(KEY); } catch { /* yoksay */ } tts.stop(); }
  const result = await api('/api/logout', { method: 'POST' });
  if (result.status !== 200) { toast('Çıkış yapılamadı. Bağlantıyı kontrol edin.'); return; }
  setTabToken('');
  try { sessionStorage.removeItem('es_student'); } catch { /* yoksay */ }
  try { if (!tabStu || localStorage.getItem('es_student') === tabStu) localStorage.removeItem('es_student'); } catch { /* yoksay */ }
  location.href = '/?cikis=1';
}

/* ---------- biçim ---------- */
export function fmtDur(sec) {
  if (sec == null || !Number.isFinite(Number(sec))) return '—';
  const s = Math.max(0, Math.round(Number(sec)));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dk${s % 60 && m < 10 ? ` ${s % 60} sn` : ''}`;
  return `${Math.floor(m / 60)} sa ${m % 60} dk`;
}
export function fmtDate(iso, withTime = false) {
  const t = Date.parse(iso);
  if (!t) return '—';
  return new Date(t).toLocaleDateString('tr-TR', withTime
    ? { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'long' });
}
export const LETTERS = ['A', 'B', 'C', 'D'];

/* ---------- soru sonucu: ikon + metin, asla yalnız renk ---------- */
const RES = {
  correct: ['check', 'Doğru'], wrong: ['wrong', 'Yanlış'], blank: ['blank', 'Boş'],
  partial: ['partial', 'Kısmen'], pending: ['clock', 'Değerlendirme bekliyor'],
};
export function resultTag(result) {
  const [ic, label] = RES[result] || RES.blank;
  return `<span class="res res-${result in RES ? result : 'blank'}">${icon(ic, 18)}<span>${label}</span></span>`;
}

/* ---------- onay penceresi ----------
   confirmBox({title, body(html), ok, danger, cancel}) → Promise<boolean>
   body içinde form denetimleri olabilir; onBuild(dialog) ile bağlanır. */
export function confirmBox({ title, body = '', ok = 'Tamam', cancel = 'Vazgeç', danger = false, onBuild } = {}) {
  return new Promise((resolve) => {
    const back = document.activeElement;
    const d = document.createElement('dialog');
    d.className = 'a11y-dialog confirm-dialog';
    d.setAttribute('aria-labelledby', 'cf-title');
    d.innerHTML = `
    <form method="dialog">
      <header>
        <h2 id="cf-title">${esc(title)}</h2>
        <button class="icon-btn" value="cancel" aria-label="Kapat">${icon('close')}</button>
      </header>
      <div class="cf-body">${body}</div>
      <div class="dialog-foot">
        <button class="btn btn-quiet" value="cancel">${esc(cancel)}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" value="ok" data-ok>${esc(ok)}</button>
      </div>
    </form>`;
    document.body.append(d);
    onBuild?.(d);
    d.addEventListener('close', () => {
      const yes = d.returnValue === 'ok';
      d.remove();
      back?.focus?.();
      resolve(yes);
    });
    d.addEventListener('click', (e) => { if (e.target === d) d.close('cancel'); });
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    (d.querySelector('.cf-body input') || d.querySelector('[data-ok]')).focus();
  });
}

/* ---------- oturum hataları: 401 → girişe, 403 → yanlış rol ---------- */
export function authRedirect(r) {
  if (r.status === 401) { location.replace('/'); return true; }
  if (r.status === 403 && r.data?.error !== 'device_locked') { location.replace('/'); return true; }
  return false;
}
export function roleHome(role) {
  return role === 'teacher' ? '/ogretmen.html' : role === 'parent' ? '/veli.html' : '/ogrenci.html';
}

/* ---------- soru türleri (Sözleşme 3 + 2026 MEB 6 soru türü) ---------- */
export const qType = (q) => (q && ['mc', 'tf', 'match', 'fill', 'order', 'open'].includes(q.type) ? q.type : 'mc');
export const TYPE_LABEL = { mc: 'Test', tf: 'Doğru-Yanlış', match: 'Eşleştirme', fill: 'Boşluk doldurma', order: 'Sıralama', open: 'Açık uçlu' };
export const DIFF_LABEL = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };
export const curriculumTag = (q) => (q?.curriculum?.code ? `<span class="dev-code cur-code" title="${esc(q.curriculum.outcome || q.curriculum.theme || '')}">${esc(q.curriculum.code)}</span>` : '');
export const tfText = (v) => (v === true ? 'Doğru' : v === false ? 'Yanlış' : 'Boş');
// Eşleştirme sonucunu tek biçime çevirir: [{left, givenRight, correctRight, ok}]
// Kabul: öğretmen biçimi (given/pairs zaten satır dizisi) ya da öğrenci biçimi (left/right listeleri + {leftId: rightId}).
export function matchRows(q = {}) {
  const isRows = (a) => Array.isArray(a) && a.length && typeof a[0] === 'object' && 'left' in a[0] && ('givenRight' in a[0] || 'ok' in a[0]);
  if (isRows(q.given)) return q.given;
  if (isRows(q.pairs)) return q.pairs;
  if (isRows(q.rows)) return q.rows;
  const txt = (list, id) => (Array.isArray(list) ? list.find((x) => x.id === id)?.text : null) ?? null;
  const given = q.given && typeof q.given === 'object' ? q.given : {};
  const ans = q.answer && typeof q.answer === 'object' && !Array.isArray(q.answer) ? q.answer : null;
  const lefts = Array.isArray(q.left) ? q.left : (Array.isArray(q.pairs) ? q.pairs.map((p, i) => ({ id: p.leftId ?? String(i), text: p.left })) : []);
  return lefts.map((l) => {
    const gR = txt(q.right, given[l.id]);
    let cR = ans ? txt(q.right, ans[l.id]) : null;
    if (cR == null && Array.isArray(q.pairs)) {
      const p = q.pairs.find((x) => (x.leftId != null && x.leftId === l.id) || x.left === l.text);
      cR = p ? (p.right ?? txt(q.right, p.rightId)) : null;
    }
    return { left: l.text, givenRight: gR, correctRight: cR, ok: gR != null && cR != null && gR === cR };
  });
}


// Keep the current activity visible on smaller screens. All routes remain standard links.
export function compactTabs() {
  const tabs = document.querySelector('nav.tabs');
  if (!tabs) return;
  tabs.id ||= 'panel-tabs';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn btn-secondary section-picker';
  trigger.setAttribute('aria-controls', tabs.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<span>Bölümler</span>' + icon('chevron', 18);
  tabs.before(trigger);
  const expand = open => {
    trigger.setAttribute('aria-expanded', String(open));
    tabs.classList.toggle('expanded',open);
  };
  trigger.addEventListener('click',()=>expand(!tabs.classList.contains('expanded')));
  tabs.addEventListener('click',event=>{
    const a = event.target.closest('a');
    if (!a || !tabs.classList.contains('expanded')) return;
    expand(false);
    trigger.focus({preventScroll:true});
  });
  tabs.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && tabs.classList.contains('expanded')) {
      expand(false);
      trigger.focus();
    }
  });
}
