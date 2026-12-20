import { mountColors } from './colors.js';
// Giriş ekranı: cihaz durumuna göre rol seçimini kurar, giriş sonuçlarını gösterir.
import { setPrefs, api, icon, hydrateIcons, initA11y, esc, roleHome, cachePrefs, setTabToken, getTabToken } from './common.js';
import qrcode from '../vendor/qrcode-generator/qrcode.mjs';

const $ = (id) => document.getElementById(id);
// A restored pre-v58 document can still contain a second language control.
function reconcileEntry() {
  if ($('app-language')) $('entry-ar')?.remove();
}
reconcileEntry();
window.addEventListener('pageshow',reconcileEntry);
const POLL_MS = 5000;
const DOOR = { st: 'door-student', te: 'door-teacher', pa: 'door-parent' };
const PFX = { student: 'st', teacher: 'te', parent: 'pa' };

// Türkçe yönelme eki: Elif'e, Baran'a, Ayşe'ye
function dative(name) {
  const n = String(name || '').trim();
  const lower = n.toLocaleLowerCase('tr');
  const vowels = [...lower].filter((c) => 'aıoueiöü'.includes(c));
  const last = vowels[vowels.length - 1] || 'e';
  const suf = 'aıou'.includes(last) ? 'a' : 'e';
  const endsVowel = 'aıoueiöü'.includes(lower.slice(-1));
  return `${n}’${endsVowel ? 'y' : ''}${suf}`;
}
function genitive(name) {
  const n = String(name || '').trim();
  const lower = n.toLocaleLowerCase('tr');
  const vowels = [...lower].filter((c) => 'aıoueiöü'.includes(c));
  const last = vowels[vowels.length - 1] || 'e';
  const v = 'aı'.includes(last) ? 'ı' : 'ei'.includes(last) ? 'i' : 'ou'.includes(last) ? 'u' : 'ü';
  const endsVowel = 'aıoueiöü'.includes(lower.slice(-1));
  return `${n}’${endsVowel ? 'n' : ''}${v}n`;
}

let state = null;
let waitTimer = null;
let lockTimer = null;
let pending = null; // onay beklerken: {role, user, secret?}

/* ---------- yardımcılar ---------- */
function show(el, on) { el.hidden = !on; }
function setErr(el, msg) {
  el.innerHTML = msg ? `${icon('alert')}<span>${esc(msg)}</span>` : '';
}
function busy(btn, on, label) {
  if (on) {
    btn.dataset.label ||= btn.textContent;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span>${esc(label)}`;
  } else {
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    btn.textContent = btn.dataset.label || btn.textContent;
  }
}
function notice(kind, title, body = '') {
  const ic = kind === 'ok' ? 'check' : kind === 'warn' ? 'clock' : 'info';
  $('notice').innerHTML = title
    ? `<div class="notice ${kind}">${icon(ic)}<div class="notice-body"><strong>${esc(title)}</strong>${body ? `<span>${body}</span>` : ''}</div></div>`
    : '';
}

/* ---------- cihaz etiketi ---------- */
function renderTag() {
  const d = state.device;
  const code = `<span>Cihaz kodu ${esc(d.id_short)}</span>`;
  let html;
  if (d.shared) html = `<span><strong>Paylaşımlı cihaz.</strong> Herkes kendi hesabıyla girebilir.</span> · ${code}`;
  else if (d.bound) html = `<span>Bu cihaz <strong>${esc(d.bound.masked)}</strong> adına kayıtlı.</span> · ${code}`;
  else html = `<span>Bu cihaz henüz kimseye bağlı değil. İlk giren hesaba bağlanır.</span> · ${code}`;
  $('tag').innerHTML = html;
}

/* ---------- kartlar ---------- */
function resetDoors() {
  for (const p of ['st', 'te', 'pa']) {
    show($(`${p}-form`), true);
    show($(`${p}-state`), false);
    show($(`${p}-off`), false);
    show($(`${p}-welcome`), false);
    show($(`${p}-sub`), true);
    $(DOOR[p]).classList.remove('is-off');
  }
  show($('st-no-field'), true);
}

function offDoor(p, why, more) {
  show($(`${p}-form`), false);
  show($(`${p}-sub`), false);
  $(DOOR[p]).classList.add('is-off');
  const box = $(`${p}-off`);
  box.innerHTML = `<p class="why">${icon('lock')}<span>${esc(why)}</span></p><p class="muted">${more}</p>`;
  show(box, true);
}

function renderDoors() {
  resetDoors();
  const b = state.device.bound;
  if (b && b.role === 'student') {
    $('st-no').value = b.studentNo || '';
    show($('st-no-field'), false);
    show($('st-sub'), false);
    $('st-hello').textContent = `Tekrar hoş geldin, ${b.name}`;
    $('st-hello-sub').innerHTML = `Numaran ${esc(b.studentNo || '')}. Sadece PIN’ini yaz. <br><a href="#yardim">${esc(b.name)} değil misin?</a>`;
    show($('st-welcome'), true);
    setTarget($('st-pin'));
    offDoor('te', `Bu cihaz ${dative(b.name)} bağlı.`,
      'Öğretmen girişi için kendi bilgisayarınızı kullanın. Bu tableti öğrenciden ayırmak için panelde bağını kaldırabilirsiniz.');
    offDoor('pa', `Bu cihaz ${dative(b.name)} bağlı.`,
      'Veli girişi için kendi telefonunuzu ya da bilgisayarınızı kullanın.');
  } else if (b && b.role === 'teacher') {
    $('te-hello').textContent = `Tekrar hoş geldiniz, ${b.name}`;
    show($('te-welcome'), true);
    offDoor('st', 'Bu cihaz öğretmen cihazı.', 'Öğrenciler kendi tabletinden girer. Tablet sana ait değilse öğretmenine söyle.');
    offDoor('pa', 'Bu cihaz öğretmen cihazı.', 'Veli girişi için kendi telefonunuzu ya da bilgisayarınızı kullanın.');
  } else if (b && b.role === 'parent') {
    $('pa-hello').textContent = `Tekrar hoş geldiniz, ${b.name}`;
    show($('pa-welcome'), true);
    offDoor('st', 'Bu cihaz bir veli hesabına bağlı.', 'Öğrenciler okuldaki kendi tabletinden girer.');
    offDoor('te', 'Bu cihaz bir veli hesabına bağlı.', 'Öğretmen girişi için kendi bilgisayarınızı kullanın.');
  } else {
    setTarget($('st-no'));
  }
  if (state.device.pendingRequest && !(b && b.role === 'student')) showWaiting('student', null);
}

/* ---------- durum panelleri ---------- */
function stateBox(p, kind, title, body, actions = '') {
  stopWait();
  show($(`${p}-form`), false);
  show($(`${p}-welcome`), false);
  show($(`${p}-sub`), false);
  const box = $(`${p}-state`);
  const ic = kind === 'wait' ? 'clock' : kind === 'stop' ? 'lock' : 'check';
  box.className = `state is-${kind}`;
  box.innerHTML = `<h3 tabindex="-1">${icon(ic, 24)}<span>${esc(title)}</span></h3>${body}<div class="state-actions">${actions}</div>`;
  show(box, true);
  box.querySelector('h3').focus();
  box.querySelector('[data-back]')?.addEventListener('click', () => backToForm(p));
  return box;
}

function backToForm(p) {
  stopWait();
  pending = null;
  state.device.pendingRequest = null;
  renderDoors();
  const first = p === 'st' ? (state.device.bound ? $('st-pin') : $('st-no')) : $(`${p}-user`);
  first.focus();
}

function showLocked(p, masked) {
  if (p !== 'st') {
    stateBox(p, 'stop', 'Bu cihaz başka bir hesaba bağlı',
      `<p>Bu cihaz <strong>${esc(masked || '***')}</strong> adına kayıtlı. Her cihaz tek hesapla kullanılır.</p>
       <p class="muted">Kendi cihazınızdan girin ya da öğretmenden bu cihazın bağını kaldırmasını isteyin.</p>`,
      `<button type="button" class="btn btn-quiet" data-back>Geri dön</button>`);
    return;
  }
  stateBox(p, 'stop', 'Bu cihaz başka bir hesaba bağlı',
    `<p>Bu tablet <strong>${esc(masked || '***')}</strong> adına kayıtlı. Öğretmeninden yardım iste.</p>
     <p class="muted">Yanlış tablete oturmuş olabilirsin. Kendi tabletini bul ya da öğretmenin bu tableti paylaşımlı yapsın.</p>`,
    `<button type="button" class="btn btn-quiet" data-back>Geri dön</button>`);
}

function showWaiting(role, creds) {
  const p = PFX[role] || 'st';
  pending = creds ? { role, ...creds } : { role };
  const body = role === 'teacher'
    ? `<p>Hesabınız başka bir cihaza bağlı. Eski cihazınızdan panele girip bu cihazı onaylayın.</p>`
    : role === 'parent'
      ? `<p>Hesabınız başka bir cihaza bağlı. Öğretmene istek gönderildi. Öğretmen onaylayınca bu cihazdan girebilirsiniz.</p>`
      : `<p>Hesabın başka bir tablete bağlı. Öğretmenine istek gönderildi. Onaylayınca bu tabletten girebilirsin; eski tabletin bağı kalkar.</p>`;
  stateBox(p, 'wait', role === 'teacher' ? 'Yeni cihaz onayı bekleniyor' : role === 'parent' ? 'Öğretmen onayı bekleniyor' : 'Öğretmeninin onayı bekleniyor',
    `${body}<p class="hint" aria-live="polite" id="${p}-wait-note">Her 5 saniyede bir kontrol ediliyor.</p>`,
    `<button type="button" class="btn btn-quiet" data-back>Vazgeç</button>`);
  stopWait();
  waitTimer = setInterval(() => pollApproval(p), POLL_MS);
}
function stopWait() { clearInterval(waitTimer); waitTimer = null; }

async function pollApproval(p) {
  const r = await api('/api/state');
  if (r.status !== 200) { const n = $(`${p}-wait-note`); if (n) n.textContent = 'Bağlantı yok, tekrar deneniyor…'; return; }
  state = r.data;
  const b = state.device.bound;
  if (b && pending) {
    stopWait();
    renderTag();
    if (pending.secret) {
      const res = await api('/api/login', { method: 'POST', body: { role: pending.role, user: pending.user, secret: pending.secret } });
      if (res.status === 200) { if (res.data?.token) setTabToken(res.data.token); await cachePrefs(pending.role); enter(pending.role,res.data.redirect); return; }
    }
    const role = pending.role;
    pending = null;
    renderDoors();
    if (role === 'student') {
      notice('ok', 'Öğretmenin onayladı.', 'Bu tablet artık senin. PIN’ini yazıp gir.');
      $('st-pin').focus();
    } else {
      notice('ok', 'Onaylandı.', 'Şifrenizi yazıp girebilirsiniz.');
      $(`${PFX[role]}-pass`).focus();
    }
    return;
  }
  if (!state.device.pendingRequest && !b) {
    stopWait();
    const role = pending?.role;
    pending = null;
    stateBox(p, 'stop', 'İstek onaylanmadı',
      `<p>${role === 'teacher' ? 'İstek kapandı. Eski cihazınızdan kontrol edin.' : role === 'parent' ? 'Öğretmen bu cihazı onaylamadı. Öğretmenle görüşün.' : 'Öğretmenin bu tableti onaylamadı. Öğretmeninle konuş.'}</p>`,
      `<button type="button" class="btn btn-quiet" data-back>Geri dön</button>`);
  }
}

/* ---------- çok fazla deneme ---------- */
function startLock(seconds, errEl) {
  clearInterval(lockTimer);
  const btns = [$('st-submit'), $('te-submit'), $('pa-submit')];
  let left = Math.max(1, Math.round(seconds));
  setErr(errEl, `Çok fazla yanlış deneme. Bu cihaz ${left} saniye bekletiliyor.`);
  const tick = () => {
    btns.forEach((b) => { b.disabled = true; b.textContent = `Bekle: ${left} sn`; });
    if (left-- <= 0) {
      clearInterval(lockTimer);
      btns.forEach((b) => { b.disabled = false; b.textContent = b.dataset.label; });
      setErr(errEl, '');
      notice('ok', 'Tekrar deneyebilirsin.');
    }
  };
  tick();
  lockTimer = setInterval(tick, 1000);
}

/* ---------- giriş ---------- */
async function submit(role) {
  const p = PFX[role];
  const adult = role !== 'student';
  const userEl = adult ? $(`${p}-user`) : $('st-no');
  const secEl = adult ? $(`${p}-pass`) : $('st-pin');
  const errEl = $(`${p}-err`);
  const btn = $(`${p}-submit`);
  if (btn.disabled) return;
  const user = userEl.value.trim();
  const secret = secEl.value;
  [userEl, secEl].forEach((e) => e.removeAttribute('aria-invalid'));
  notice('', '');

  if (!user) {
    setErr(errEl, adult ? 'Kullanıcı adınızı yazın.' : 'Öğrenci numaranı yaz.');
    userEl.setAttribute('aria-invalid', 'true');
    (userEl.offsetParent ? userEl : secEl).focus();
    return;
  }
  if (role === 'student' && !/^\d{4}$/.test(secret)) {
    setErr(errEl, 'PIN 4 rakam olmalı.');
    secEl.setAttribute('aria-invalid', 'true');
    secEl.focus();
    return;
  }
  if (adult && !secret) {
    setErr(errEl, 'Şifrenizi yazın.');
    secEl.setAttribute('aria-invalid', 'true');
    secEl.focus();
    return;
  }
  setErr(errEl, '');
  busy(btn, true, 'Giriş yapılıyor…');
  const r = await api('/api/login', { method: 'POST', body: { role, user, secret } });
  busy(btn, false);

  const d = r.data || {};
  switch (r.status) {
    case 200:
      if (d.token) setTabToken(d.token);
      await cachePrefs(role); // ayarlar hesaptan gelir; sonraki sayfa ilk boyamada uygular
      enter(role,d.redirect);
      return;
    case 401:
      setErr(errEl, d.message || 'Bilgiler eşleşmedi.');
      secEl.value = '';
      secEl.setAttribute('aria-invalid', 'true');
      secEl.focus();
      return;
    case 403:
      secEl.value = '';
      showLocked(p, d.boundMasked);
      return;
    case 409:
      showWaiting(role, { user, secret });
      secEl.value = '';
      return;
    case 429:
      secEl.value = '';
      startLock(d.retryAfter || 60, errEl);
      return;
    case 0:
      setErr(errEl, 'Sunucuya ulaşılamadı. Öğretmen bilgisayarı açık mı? Biraz sonra tekrar dene.');
      return;
    default:
      setErr(errEl, d.message || 'Bir şeyler ters gitti. Tekrar dene.');
  }
}

/* ---------- tuş takımı ---------- */
let target = null;
function setTarget(el) {
  target = el;
  $('st-no').classList.toggle('is-target', el === $('st-no'));
  $('st-pin').classList.toggle('is-target', el === $('st-pin'));
  $('kp-target').textContent = el === $('st-pin') ? 'PIN’e' : 'öğrenci numarasına';
}
function keypad(e) {
  const k = e.target.closest('button[data-k]')?.dataset.k;
  if (!k || !target) return;
  const max = Number(target.maxLength) > 0 ? target.maxLength : 8;
  if (k === 'del') target.value = target.value.slice(0, -1);
  else if (k === 'clear') target.value = '';
  else if (target.value.length < max) target.value += k;
  target.removeAttribute('aria-invalid');
  // numara bittiyse ve kullanıcı PIN'e geçmek isterse: dokunarak seçer. Otomatik geçiş yok.
}

function choose(role, focus = true) {
  const selected = PFX[role];
  show($('people'), !selected);
  show($('choose-title'), !selected);
  show($('back'), !!selected);
  show(document.querySelector('.doors'), !!selected);
  for (const [prefix,id] of Object.entries(DOOR)) show($(id), prefix === selected);
  if (!focus) return;
  if (selected) {
    const title = $(selected + '-h');
    title.tabIndex = -1;
    title.focus();
  } else $('choose-title').focus();
}
let quickBusy = false;
async function quickLogin(role, id, triggerBtn) {
  if (quickBusy) return;
  quickBusy = true;
  if (triggerBtn) triggerBtn.setAttribute('aria-busy', 'true');
  notice('', '');
  const r = await api('/api/quick-login', { method: 'POST', body: { role, id } });
  quickBusy = false;
  if (triggerBtn) triggerBtn.removeAttribute('aria-busy');
  if (r.status === 200 && r.data?.ok) {
    if (r.data.token) setTabToken(r.data.token);
    await cachePrefs(role);
    enter(role, r.data.redirect);
    return;
  }
  notice('warn', 'Giriş yapılamadı.', r.data?.message || 'Lütfen tekrar dene.');
}

function renderQuickPickers() {
  const qa = state?.quickAccounts;
  const bound = state?.device?.bound;
  const multi = $('multi-open');
  if (multi) multi.hidden = !qa || !!bound;

  const paintStudent = !!(qa && !bound && qa.students?.length);
  const stPick = $('st-pick');
  const stAlt = $('st-alt');
  const stAltSum = $('st-alt-sum');
  if (stPick) {
    if (paintStudent) {
      stPick.innerHTML = `<div class="pick-grid" role="group" aria-label="Öğrenci hesapları">${qa.students.map((s, idx) => `
        <button type="button" class="pick-card pick-c${idx % 4}" data-quick-role="student" data-quick-id="${esc(s.id)}">
          <span class="pick-avatar" aria-hidden="true">${esc((s.name || '?')[0])}</span>
          <span class="pick-info">
            <span class="pick-name">${esc(s.name)}</span>
            <span class="pick-meta">Öğrenci No ${esc(s.no)}</span>
          </span>
          <span class="pick-go" aria-hidden="true">Gir →</span>
        </button>`).join('')}</div>`;
      stPick.hidden = false;
      if (stAlt) stAlt.open = false;
      if (stAltSum) stAltSum.hidden = false;
    } else {
      stPick.hidden = true;
      stPick.innerHTML = '';
      if (stAlt) stAlt.open = true;
      if (stAltSum) stAltSum.hidden = true;
    }
  }

  const paintParent = !!(qa && !bound && qa.parents?.length);
  const paPick = $('pa-pick');
  const paAlt = $('pa-alt');
  const paAltSum = $('pa-alt-sum');
  if (paPick) {
    if (paintParent) {
      paPick.innerHTML = `<div class="pick-grid" role="group" aria-label="Veli hesapları">${qa.parents.map((p, idx) => {
        const sub = p.children?.length ? p.children.map((c) => `${genitive(c)} velisi`).join(', ') : p.id;
        return `<button type="button" class="pick-card pick-p${idx % 2}" data-quick-role="parent" data-quick-id="${esc(p.id)}">
          <span class="pick-avatar" aria-hidden="true">${esc((p.name || '?')[0])}</span>
          <span class="pick-info">
            <span class="pick-name">${esc(p.name)}</span>
            <span class="pick-meta">${esc(sub)}</span>
          </span>
          <span class="pick-go" aria-hidden="true">Gir →</span>
        </button>`;
      }).join('')}</div>`;
      paPick.hidden = false;
      if (paAlt) paAlt.open = false;
      if (paAltSum) paAltSum.hidden = false;
    } else {
      paPick.hidden = true;
      paPick.innerHTML = '';
      if (paAlt) paAlt.open = true;
      if (paAltSum) paAltSum.hidden = true;
    }
  }
}

$('people').addEventListener('click', event => {
  const pick = event.target.closest('[data-role]');
  if (!pick) return;
  const role = pick.dataset.role;
  const qa = state?.quickAccounts;
  if (role === 'teacher' && qa && !state?.device?.bound && qa.teachers?.length === 1) {
    quickLogin('teacher', qa.teachers[0].id, pick);
    return;
  }
  choose(role);
});
document.querySelector('.doors').addEventListener('click', (event) => {
  const card = event.target.closest('[data-quick-role]');
  if (!card) return;
  quickLogin(card.dataset.quickRole, card.dataset.quickId, card);
});
$('back').addEventListener('click', () => {
  stopWait();
  pending = null;
  for (const p of Object.values(PFX)) {
    $(p + '-form').reset();
    setErr($(p+'-err'),'');
    if (p !== 'st' && $(p+'-pass').type === 'text') $(p+'-show').click();
  }
  if(state) { state.device.pendingRequest = null; renderDoors(); }
  choose(null);
});
function examples() {
  if (!state.demo || state.device.bound) return;
  for (const [role,accounts] of Object.entries(state.demo)) {
    const p=PFX[role];
    const details = document.createElement('details');
    details.className = 'examples';
    details.innerHTML = '<summary>Örnek hesap kullan</summary>';
    for (const [user,secret] of accounts) {
      const option = document.createElement('button');
      option.type='button';
      option.className='btn btn-secondary';
      option.textContent=user;
      option.onclick = () => {
        $(p==='st' ? 'st-no' : p+'-user').value=user;
        $(p==='st' ? 'st-pin' : p+'-pass').value=secret;
        details.open=false;
        $(p+'-submit').focus();
      };
      details.append(option);
    }
    $(p+'-form').append(details);
  }
}
$('app-language')?.addEventListener('change', e => setPrefs({lang:e.target.value}))
function enter(role, redirect) {
  try{sessionStorage.removeItem('denk.course.ku')}catch{}
  if (role === 'student') {
    try { sessionStorage.removeItem('es_student'); } catch {}
    if (!getTabToken()) localStorage.removeItem('es_student');
  }
  const resume = localStorage.getItem('denk-v2-private');
  localStorage.removeItem('denk-lock');
  if(role==='student' && resume) location.href='/ders/';
  else location.href=redirect || roleHome(role);
}
function revealHelp(){
  if (['#yardim','#cerez'].includes(location.hash)) document.querySelector('.login-help:not(#multi-open)').open=true;
  if (location.hash === '#cerez' && $('cerez')) $('cerez').open = true;
}
window.addEventListener('hashchange',revealHelp);
revealHelp();
/* ---------- başlat ---------- */
async function load() {
  const params = new URLSearchParams(location.search);
  const forceNew = params.has('yeni') || params.has('rol') || params.has('hizli');
  const r = await api('/api/state', { tabCheck: true });
  if (r.status !== 200) {
    $('tag').textContent = 'Cihaz bilgisi alınamadı.';
    notice('warn', 'Sunucuya ulaşılamadı.', 'Öğretmen bilgisayarı açık ve aynı ağda mı? <button type="button" class="btn btn-quiet" id="retry">Tekrar dene</button>');
    $('retry')?.addEventListener('click', load);
    return;
  }
  state = r.data;
  if (state.me && localStorage.getItem('denk-lock')) {
    const exit = await api('/api/logout',{method:'POST'});
    if (exit.status!==200) { notice('warn','Kilitli. Ağa bağlanıp sayfayı yenile.'); return; }
    setTabToken('');
    state.me = null;
  }
  if (state.me && !forceNew && getTabToken()) {
    location.replace(roleHome(state.me.role));
    return;
  }
  notice('', '');
  renderTag();
  renderDoors();
  renderQuickPickers();
  examples();
  const hizli = params.get('hizli');
  const rol = params.get('rol');
  if (hizli === 'teacher' && state.quickAccounts?.teachers?.length === 1 && !state.device.bound) {
    quickLogin('teacher', state.quickAccounts.teachers[0].id);
    return;
  }
  if (rol && ['student', 'parent', 'teacher'].includes(rol) && !state.device.bound) {
    choose(rol, true);
  } else if (state.device.bound || state.device.pendingRequest) {
    choose(state.device.bound?.role || 'student', false);
  }
  const b = state.device.bound;
  if (params.has('cikis')) {
    notice('ok', 'Çıkış yaptın.', b && b.role === 'student' ? `Bu tablet hâlâ ${dative(b.name)} bağlı. Bir dahaki girişte PIN yeterli.` : '');
    history.replaceState(null, '', location.pathname);
  } else if (params.has('kilit')) {
    notice('warn','Bekleyen çalışma var. Çalışmayı yapan öğrenci giriş yapmalı.');
  } else if (!state.systemOpen && b?.role === 'student') {
    notice('warn', 'Ders şu an kapalı.', 'Yine de giriş yapabilirsin. Öğretmenin dersi açınca ekranın kendiliğinden açılır.');
  }
}

hydrateIcons();
initA11y({ colors: mountColors });
$('st-form').addEventListener('submit', (e) => { e.preventDefault(); submit('student'); });
$('te-form').addEventListener('submit', (e) => { e.preventDefault(); submit('teacher'); });
$('pa-form').addEventListener('submit', (e) => { e.preventDefault(); submit('parent'); });
document.querySelector('.keypad').addEventListener('click', keypad);
$('st-no').addEventListener('focus', () => setTarget($('st-no')));
$('st-pin').addEventListener('focus', () => setTarget($('st-pin')));
for (const id of ['st-no', 'st-pin']) {
  $(id).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
}
for (const p of ['te', 'pa']) {
  $(`${p}-show`).addEventListener('click', (e) => {
    const on = $(`${p}-pass`).type === 'password';
    $(`${p}-pass`).type = on ? 'text' : 'password';
    e.target.textContent = on ? 'Gizle' : 'Göster';
    e.target.setAttribute('aria-pressed', String(on));
  });
}
[$('st-submit'), $('te-submit'), $('pa-submit')].forEach((b) => { b.dataset.label = b.textContent; });
load();
api('/api/public/connect').then((r) => {
  if (!$('pub-connect')) return;
  const isLocal = /^(localhost|127\.0\.0\.1|\[?::1\]?)$/i.test(location.hostname);
  const lan = r.status === 200 && Array.isArray(r.data?.urls) ? r.data.urls : [];
  const u = !isLocal ? location.origin : lan[0];
  if (!u) return;
  const q = qrcode(0, 'M'); q.addData(u); q.make();
  const n = q.getModuleCount(), m = 4;
  let d = '';
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) if (q.isDark(row, col)) d += `M${col + m},${row + m}h1v1h-1z`;
  const s = n + m * 2;
  $('pub-qr').innerHTML = `<svg width="120" height="120" role="img" aria-label="Giriş adresi kare kodu" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  $('pub-url').textContent = u;
  $('pub-connect').hidden = false;
});
