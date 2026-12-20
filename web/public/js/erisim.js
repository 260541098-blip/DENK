// Erişim katmanı: bütün sayfalarda yüklenir.
// 1) Sesli rehber: ekran okuyucusu olmayan görme engelli kullanıcı için odaklanılan
//    öğeyi ve ekrandaki önemli değişiklikleri sesli söyler. Cihaz ayarıdır (es_guide);
//    tablet tek öğrenciye bağlı olduğu için hesapla değil cihazla saklanır.
// 2) Işıklı uyarı: "Bildirimleri ekranda vurgula" açıkken uyarı ve bildirimlerde
//    ekran kenarı kısa süre renklenir (işitme engelli kullanıcı sesi kaçırmasın).
// 3) Giriş ekranındaki erişim şeridi (#access) bu ayarları tek dokunuşla açar.
import {translate} from './i18n.js';
import { tts, getPrefs, setPrefs, hydrateIcons } from './common.js';

const GKEY = 'es_guide';
const html = document.documentElement;
const guideOn = () => { try { return localStorage.getItem(GKEY) === '1'; } catch { return false; } };
function setGuide(on) {
  try { on ? localStorage.setItem(GKEY, '1') : localStorage.removeItem(GKEY); } catch { /* yoksay */ }
  html.classList.toggle('guide', on);
  if (on) {
    lastSaid = '';
    document.getElementById('guide-notice')?.remove();
  }
  syncStrip();
}
html.classList.toggle('guide', guideOn());

/* ---------- söyleme ---------- */
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
let lastSaid = '', lastAt = 0;
function say(text) {
  const t = clean(text).slice(0, 400);
  if (!t) return;
  const now = Date.now();
  if (t === lastSaid && now - lastAt < 1500) return; // aynı şeyi üst üste söyleme
  lastSaid = t; lastAt = now;
  tts.speak(t, { onerror: () => {
    if (!guideOn() || !navigator.userActivation?.hasBeenActive || document.getElementById('guide-notice')) return;
    const note = document.createElement('p');
    note.id = 'guide-notice';
    note.className = 'notice';
    note.setAttribute('role', 'status');
    const host = document.getElementById('access') || document.querySelector('main');
    if (host) host.prepend(note);
    note.textContent = 'Ses oynatılamadı. Bağlantını kontrol edip yeniden dene.';
  } });
}

function labelOf(el) {
  const by = el.getAttribute('aria-labelledby');
  if (by) {
    const t = by.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ');
    if (clean(t)) return clean(t);
  }
  if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
  if (el.labels && el.labels[0]) return el.labels[0].textContent;
  if (el.tagName === 'SELECT') return el.options[el.selectedIndex]?.textContent || '';
  const vis = el.querySelector?.('.visually-hidden');
  const txt = (el.innerText || el.textContent || '').replace(/\n+/g, '. ');
  return txt || el.getAttribute('title') || el.placeholder || (vis && vis.textContent) || '';
}

function describe(el) {
  let name = clean(labelOf(el));
  const tag = el.tagName;
  const type = (el.getAttribute('type') || '').toLowerCase();
  const role = el.getAttribute('role');
  if (/^[0-9]$/.test(name)) return name; // tuş takımı: yalnız rakam
  let kind = '';
  if (tag === 'A') kind = 'bağlantı';
  else if (tag === 'BUTTON' || role === 'button') kind = 'düğme';
  else if (tag === 'SUMMARY') kind = el.parentElement?.open ? 'açık bölüm, kapatmak için seç' : 'kapalı bölüm, açmak için seç';
  else if (tag === 'SELECT') kind = 'seçim listesi';
  else if (type === 'checkbox' || role === 'switch') kind = el.checked ? 'açık' : 'kapalı';
  else if (type === 'radio') kind = el.checked ? 'seçili' : 'seçili değil';
  else if (tag === 'TEXTAREA' || tag === 'INPUT') {
    kind = type === 'password' ? 'gizli yazı alanı' : 'yazı alanı';
    if (el.id === 'lp-words' || el.closest('#bm-form')) return name + ', yazı alanı';
    if (el.value && type !== 'password') kind += ', yazılan: ' + el.value;
    else if (el.value) kind += ', ' + el.value.length + ' karakter yazıldı';
  } else if (/^H[1-6]$/.test(tag)) kind = 'başlık';
  const pressed = el.getAttribute('aria-pressed');
  if (pressed === 'true') kind += ', açık';
  else if (pressed === 'false' && el.dataset.access) kind += ', kapalı';
  if (el.getAttribute('aria-expanded') === 'true') kind += ', açık';
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') kind += ', şu an kullanılamaz';
  if (el.getAttribute('aria-invalid') === 'true') kind += ', hatalı';
  const hint = el.getAttribute('aria-describedby')?.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ');
  const end = (t) => (t && !/[.!?:…]$/.test(t) ? t + '.' : t);
  return clean([end(clean(name)), end(kind.split(', ').map(k=>translate(k)).join(', ')), clean(hint)].filter(Boolean).join(' '));
}

document.addEventListener('focusin', (e) => {
  const el = e.target;
  if (el.id === 'guide-offer' && !guideOn()) { say('Sesli rehber kapalı. Açmak için Enter tuşuna bas.'); return; }
  if (!guideOn() || !(el instanceof HTMLElement) || el === document.body) return;
  say(describe(el));
});

// Seçim değişince (anahtar, radyo) yeni durumu söyle
document.addEventListener('change', (e) => {
  if (!guideOn()) return;
  const el = e.target;
  if (el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') say(describe(el));
});

/* ---------- canlı bölgeler: uyarı, durum, duyuru ---------- */
const LIVE = '[role="alert"], [role="status"], [aria-live]:not([aria-live="off"]), .toast';
let liveTimer, liveText = new Map();
function onLive(region) {
  const t = clean(region.textContent);
  if (!t || liveText.get(region) === t) return;
  liveText.set(region, t);
  const urgent = region.matches('[role="alert"], .toast, .ann-area, #ann') || region.closest?.('.ann-area');
  if (urgent) flash();
  if (!guideOn() || region.closest('#bm-chat,#guide-notice')) return;
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {if(guideOn()&&(urgent||!tts.busy))say(t)}, 300);
}
const mo = new MutationObserver((list) => {
  const seen = new Set();
  for (const m of list) {
    const node = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    const region = node?.closest?.(LIVE) || (m.addedNodes[0]?.nodeType === 1 && m.addedNodes[0].matches(LIVE) ? m.addedNodes[0] : null);
    if (region && !seen.has(region) && !region.hidden) { seen.add(region); onLive(region); }
  }
});

/* ---------- ışıklı uyarı ---------- */
let flashTimer;
function flash() {
  if (!getPrefs().visualAlerts) return;
  html.classList.remove('alert-flash');
  void html.offsetWidth; // animasyonu yeniden başlat
  html.classList.add('alert-flash');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => html.classList.remove('alert-flash'), 2200);
}

/* ---------- rehber düğmesi: her sayfada ilk odak ---------- */
function offer() {
  if (document.getElementById('guide-offer')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'guide-offer';
  b.className = 'skip guide-offer';
  const sync = () => { b.textContent = guideOn() ? 'Sesli rehberi kapat' : 'Sesli rehberi aç'; };
  sync();
  b.addEventListener('click', () => {
    const on = !guideOn();
    setGuide(on);
    sync();
    if (on) say(translate('Sesli rehber açık. Sekme tuşuyla ilerle, Enter tuşuyla seç.')+' '+pageIntro());
    else { tts.stop(); }
  });
  document.body.prepend(b);
}
function pageIntro() {
  const h = document.querySelector('main h1:not([hidden])');
  return h ? clean(h.textContent) + '.' : '';
}

/* ---------- giriş ekranı erişim şeridi ---------- */
function syncStrip() {
  const g = document.getElementById('guide-offer');
  if (g) g.textContent = guideOn() ? 'Sesli rehberi kapat' : 'Sesli rehberi aç';
  const strip = document.getElementById('access');
  if (!strip) return;
  const p = getPrefs();
  const state = {
    guide: guideOn(),
    visual: !!(p.visualAlerts && p.captions && p.transcript),
    big: Number(p.text) >= 3 && !!p.big,
  };
  strip.querySelectorAll('[data-access]').forEach((b) => b.setAttribute('aria-pressed', String(!!state[b.dataset.access])));
}
function wireStrip() {
  const strip = document.getElementById('access');
  if (!strip) return;
  hydrateIcons(strip);
  strip.addEventListener('click', (e) => {
    const b = e.target.closest('[data-access]');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    const k = b.dataset.access;
    if (k === 'guide') {
      setGuide(on);
      if (on) say('Sesli rehber açık. Sekme tuşuyla ilerle, Enter tuşuyla seç. Ekrana dokunduğunda da okurum.');
      else tts.stop();
    } else if (k === 'visual') {
      setPrefs({ visualAlerts: on, captions: on, transcript: on });
      if (on) flash();
    } else if (k === 'big') {
      setPrefs({ text: on ? 3 : 1, big: on });
    }
    syncStrip();
    if (guideOn() && k !== 'guide') say(describe(b));
  });
  document.addEventListener('es:prefs', syncStrip);
  syncStrip();
}

function start() {
  // #main bağlantısı, bölüm rotasını (#sinav, #mentor vb.) değiştirmemeli.
  document.querySelector('a.skip[href="#main"]')?.addEventListener('click', (e) => {
    const main = document.getElementById('main');
    if (!main) return;
    e.preventDefault();
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  });
  offer();
  wireStrip();
  mo.observe(document.body, { subtree: true, childList: true, characterData: true });
  if (guideOn()) setTimeout(() => {if(guideOn()&&!tts.busy&&navigator.userActivation?.hasBeenActive)say(pageIntro() + ' '+translate('Sesli rehber açık.'))}, 700);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
