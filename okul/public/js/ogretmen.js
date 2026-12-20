// Öğretmen paneli: bölüm gezintisi + sistem anahtarı, bekleyen istekler, cihaz listesi (5 sn'de bir yenilenir).
// Sınıfım / İçerikler / Sonuçlar ayrı modüllerde.
import { compactTabs, api, icon, hydrateIcons, initA11y, loadPrefs, esc, toast, timeAgo, connBanner, logout } from './common.js';
import { renderClass } from './t-sinif.js';
import { renderCurriculum } from './t-mufredat.js';
import { renderContents } from './t-icerik.js';
import { renderMentor } from './t-mentor.js';
import { renderResults } from './t-sonuc.js';
import { renderSupport } from './t-destek.js';
import { renderInbox } from './t-gelen.js';
import { openBag } from './bag.js';
document.addEventListener('click',event=>{
  if(event.target.closest('[data-school]'))openBag({teacher:true,api,qrSvg});
});
import { openConnect, openReset, qrSvg } from './t-baglan.js';
import { ic, setBadge } from './t-store.js';

const $ = (id) => document.getElementById(id);
let systemOpen = false;
let changingClass = false;
let changingLesson = false;
let currentLesson = null;
let stateRevision = 0;

function showLesson(lesson) {
  currentLesson = lesson;
  const running = !!lesson && lesson.status !== 'ended';
  const paused = lesson?.status === 'paused';
  $('lesson-link').href = running ? '/ders/#live' : '/ders/#studio';
  $('lesson-link').textContent = running ? lesson.subject + ' dersine dön' : 'Ders hazırla';
  $('last-lesson').hidden = !lesson || running;
  $('lesson-help').hidden = !running;
  $('lesson-help').textContent = lesson?.waiting ? 'Yardım istekleri (' + lesson.waiting + ')' : 'Yardım istekleri';
  $('lesson-help').classList.toggle('attention', running && lesson.waiting > 0);
  $('lesson-brief').hidden = !running;
  $('lesson-pause').hidden = !running;
  $('lesson-pause').disabled = changingLesson || changingClass;
  $('lesson-pause').textContent = paused ? 'Derse devam et' : 'Ara ver';
  $('main').classList.toggle('has-lesson', running);
  const message = running ? [paused ? 'Ara verildi' : 'Canlı ders', lesson.subject,
    (lesson.stage + 1) + '. soru', lesson.total + ' öğrenciden ' + lesson.answered + ' yanıtladı'].join(' · ') : '';
  if ($('lesson-brief').textContent !== message) $('lesson-brief').textContent = message;
}

async function pauseLesson() {
  const l = currentLesson;
  if (!l || l.status === 'ended' || changingLesson || changingClass) return;
  changingLesson = true;
  stateRevision++;
  $('lesson-pause').disabled = true;
  const result = await api('/api/denk/sessions/' + encodeURIComponent(l.id) + '/status', {
    method: 'POST', body: { seq:l.seq, status:l.status === 'paused' ? 'active' : 'paused' }
  });
  if (authFail(result)) return;
  if (result.status !== 200) toast(result.data?.message || 'Ders durumu güncellenemedi.');
  changingLesson = false;
  $('lesson-pause').disabled = false;
  await refresh();
}

let lessonStartedAt = null;
let lessonEndedAt = null;
let lastDashKey = '';
let lastReq = '';
let lastDev = '';
let confirmOpen = null; // id_short of row with open confirm

function elapsedLabel() {
  if (!lessonStartedAt) return '';
  const start = Date.parse(lessonStartedAt);
  if (!start) return '';
  const end = systemOpen ? Date.now() : (Date.parse(lessonEndedAt) || Date.now());
  const dk = Math.max(0, Math.floor((end - start) / 60000));
  return dk>=60 ? ` · ${Math.floor(dk/60)} sa ${dk%60} dk` : ` · ${dk} dk`;
}

function authFail(r) {
  if (r.status === 401 || r.status === 403) { location.replace('/'); return true; }
  return false;
}

/* ---------- odak koruma: yeniden çizimde aynı denetime dön ---------- */
function keepFocus(box, render) {
  const key = box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  render();
  if (key) box.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus();
}

/* ---------- sistem ---------- */
function renderSystem() {
  const sw = $('sys-switch');
  sw.disabled = changingClass;
  sw.textContent = systemOpen ? 'Sınıfı kapat' : 'Sınıfı aç';
  const status = $('sys-mini');
  const label = systemOpen ? 'Sınıf açık' + elapsedLabel() : 'Sınıf kapalı';
  if (status.textContent !== label) {
    status.className = 'sys-mini status-line ' + (systemOpen ? 'is-open' : 'is-closed');
    status.innerHTML = '<span class="dot" aria-hidden="true"></span>' + esc(label);
  }
  $('sys-state').innerHTML = systemOpen
    ? '<strong>Sınıf açık.</strong> Öğrenciler giriş yapınca dersi görür.'
    : '<strong>Sınıf kapalı.</strong> Öğrenciler giriş yapabilir ama “Ders henüz başlamadı” ekranını görür.';
}

async function toggleSystem() {
  const sw = $('sys-switch');
  if (changingClass || changingLesson) return;
  const want = !systemOpen;
  if (!want && !$('lesson-help').hidden && !confirm('Sınıfı kapatınca canlı ders de bitecek. Devam edilsin mi?')) return;
  changingClass = true;
  stateRevision++;
  sw.disabled = true;
  const r = await api('/api/system', { method: 'POST', body: { open: want } });
  changingClass = false;
  if (authFail(r)) return;
  if (r.status === 200) {
    systemOpen = !!r.data.systemOpen;
    lessonStartedAt = r.data.lessonStartedAt || lessonStartedAt;
    lessonEndedAt = r.data.lessonEndedAt || null;
    renderSystem();
    await refresh();
    toast(systemOpen ? 'Sınıf açıldı. Öğrenci ekranları 5 saniye içinde değişir.' : 'Sınıf kapatıldı. Öğrenciler bekleme ekranını görecek.');
  } else {
    sw.disabled = false;
    toast(r.data.message || 'Sistem değiştirilemedi. Tekrar deneyin.');
  }
  sw.focus({preventScroll:true});
}

/* ---------- istekler ---------- */
function renderRequests(list) {
  $('req-count').textContent = String(list.length);
  $('req-count').classList.toggle('zero', list.length === 0);
  $('req-count-tab').textContent = String(list.length);
  $('req-count-tab').classList.toggle('zero', list.length === 0);
  const box = $('req-box');
  keepFocus(box, () => {
    if (!list.length) { box.innerHTML = '<p class="empty">Bekleyen istek yok.</p>'; return; }
    box.innerHTML = `<ul class="req-list">${list.map((r) => {
      const a = r.account || {};
      const who = `${esc(a.name || 'Bilinmeyen hesap')}${a.studentNo ? ` · No ${esc(a.studentNo)}` : a.role === 'teacher' ? ' · Öğretmen' : ''}`;
      const from = r.fromDevice ? `${esc(r.fromDevice.label)} (${esc(r.fromDevice.id_short)})` : 'eski cihaz';
      const to = r.toDevice ? `${esc(r.toDevice.label)} (${esc(r.toDevice.id_short)})` : 'yeni cihaz';
      return `<li class="req">
        <div>
          <p class="req-who">${who}</p>
          <p class="req-meta">Eski: ${from} → Yeni: ${to} · ${esc(timeAgo(r.createdAt))}</p>
        </div>
        <div class="req-actions">
          <button type="button" class="btn btn-primary" data-key="ok-${esc(r.id)}" data-req="${esc(r.id)}" data-approve="1" data-name="${esc(a.name || '')}">Yeni tableti onayla</button>
          <button type="button" class="btn btn-quiet" data-key="no-${esc(r.id)}" data-req="${esc(r.id)}" data-approve="0" data-name="${esc(a.name || '')}">Reddet</button>
        </div>
      </li>`;
    }).join('')}</ul>`;
  });
}

async function decide(btn) {
  const approve = btn.dataset.approve === '1';
  const name = btn.dataset.name;
  btn.disabled = true;
  const r = await api(`/api/requests/${encodeURIComponent(btn.dataset.req)}`, { method: 'POST', body: { approve } });
  if (authFail(r)) return;
  if (r.status === 200) toast(approve ? `${name} yeni tablete bağlandı. Eski tabletin bağı kalktı.` : `${name} için istek reddedildi.`);
  else toast(r.data.message || 'İşlem yapılamadı. Tekrar deneyin.');
  lastReq = ''; lastDev = '';
  await refresh();
  $('req-h').focus?.();
}

/* ---------- cihazlar ---------- */
function boundCell(d) {
  if (d.shared) return '<span class="muted">Paylaşımlı, kimseye bağlı değil</span>';
  if (!d.bound) return '<span class="muted">Bağlı değil</span>';
  const extra = d.bound.studentNo ? ` <span class="dev-code">No ${esc(d.bound.studentNo)}</span>` : d.bound.role === 'teacher' ? ' <span class="dev-code">Öğretmen</span>' : '';
  return `<span>${esc(d.bound.name)}${extra}</span>`;
}

function renderDevices(list) {
  const box = $('dev-box');
  keepFocus(box, () => {
    if (!list.length) { box.innerHTML = '<p class="empty">Henüz cihaz yok. Bir tablet giriş sayfasını açınca burada görünür.</p>'; return; }
    box.innerHTML = `<table class="dev-table">
      <thead><tr><th scope="col">Cihaz</th><th scope="col">Bağlı hesap</th><th scope="col">Son görülme</th><th scope="col">Paylaşımlı</th><th scope="col"><span class="visually-hidden">İşlem</span></th></tr></thead>
      <tbody>${list.map((d) => {
        const id = esc(d.id_short);
        const label = esc(d.label || 'Cihaz');
        const isConfirm = confirmOpen === d.id_short;
        const unbind = !d.bound ? '' : isConfirm
          ? `<span class="confirm"><span>${esc(d.bound.name)} bu cihazdan çıkarılsın mı?</span>
              <button type="button" class="btn btn-danger" data-key="yes-${id}" data-unbind="${id}">Bağı kaldır</button>
              <button type="button" class="btn btn-quiet" data-key="cancel-${id}" data-cancel="${id}">Vazgeç</button></span>`
          : `<button type="button" class="btn btn-text-danger" data-key="ask-${id}" data-ask="${id}">Bağı kaldır<span class="visually-hidden">: ${label}</span></button>`;
        return `<tr>
          <td class="first"><span class="dev-name">${label}</span>${d.isThisDevice ? '<span class="this-dev">Bu cihaz</span>' : ''}<br><span class="dev-code">Kod ${id}</span></td>
          <td data-label="Bağlı hesap">${boundCell(d)}</td>
          <td data-label="Son görülme">${esc(timeAgo(d.lastSeen))}</td>
          <td data-label="Paylaşımlı"><label class="shared-toggle"><input class="switch" type="checkbox" role="switch" data-key="sh-${id}" data-shared="${id}" ${d.shared ? 'checked' : ''}><span class="visually-hidden">${label} paylaşımlı</span><span aria-hidden="true">${d.shared ? 'Açık' : 'Kapalı'}</span></label></td>
          <td class="unbind-cell">${unbind}</td>
        </tr>`;
      }).join('')}</tbody></table>`;
  });
}

let devCache = [];
async function setShared(input) {
  const id = input.dataset.shared;
  const want = input.checked;
  const d = devCache.find((x) => x.id_short === id);
  input.disabled = true;
  const r = await api(`/api/devices/${encodeURIComponent(id)}/shared`, { method: 'POST', body: { shared: want } });
  if (authFail(r)) return;
  if (r.status === 200) {
    const label = d?.label || id;
    toast(want
      ? `${label} artık paylaşımlı.${d?.bound ? ` ${d.bound.name} bu cihazdan çıkarıldı.` : ''}`
      : `${label} artık paylaşımlı değil. İlk giren hesaba bağlanacak.`);
  } else {
    input.disabled = false;
    input.checked = !want;
    toast(r.data.message || 'Değiştirilemedi. Tekrar deneyin.');
  }
  lastDev = '';
  await refresh();
}

async function unbind(id) {
  const d = devCache.find((x) => x.id_short === id);
  const r = await api(`/api/devices/${encodeURIComponent(id)}/unbind`, { method: 'POST' });
  if (authFail(r)) return;
  confirmOpen = null;
  if (r.status === 200) toast(`${d?.label || id} artık kimseye bağlı değil.`);
  else toast(r.data.message || 'Bağ kaldırılamadı. Tekrar deneyin.');
  lastDev = '';
  await refresh();
  $('dev-h').setAttribute('tabindex', '-1');
  $('dev-h').focus();
}

/* ---------- yenileme ---------- */
async function refresh() {
  if (changingClass || changingLesson) return;
  const revision = ++stateRevision;
  const [s, rq, dv] = await Promise.all([api('/api/state'), api('/api/requests'), api('/api/devices')]);
  if (revision !== stateRevision) return;
  if (s.status === 0) { connBanner(true); return; }
  connBanner(false);
  if (!s.data.me || s.data.me.role !== 'teacher') { location.replace('/'); return; }
  if (authFail(rq) || authFail(dv)) return;
  $('who').textContent = `Merhaba, ${s.data.me.name}`;
  showLesson(s.data.lesson);
  $('sys-h').textContent='Sistem · Cihaz '+s.data.device.id_short;
  if (systemOpen !== s.data.systemOpen || $('sys-switch').disabled) { systemOpen = !!s.data.systemOpen; renderSystem(); }
  const reqs = Array.isArray(rq.data) ? rq.data : [];
  const devs = Array.isArray(dv.data) ? dv.data : [];
  devCache = devs;
  const rk = JSON.stringify(reqs);
  if (rk !== lastReq) { lastReq = rk; renderRequests(reqs); }
  const dk = JSON.stringify(devs.map((d) => ({ ...d, lastSeen: timeAgo(d.lastSeen) }))) + confirmOpen;
  if (dk !== lastDev) { lastDev = dk; renderDevices(devs); }
  refreshExtras(revision);
}

/* ---------- Sözleşme 4 + canlı özet cümleleri, ders akışı, YZ durumu ---------- */
let liveOn = null;
function renderDashboard(d) {
  if (!d) return;
  lessonStartedAt = d.lessonStartedAt || null;
  lessonEndedAt = d.lessonEndedAt || null;
  renderSystem();
  setBadge('inbox-count-tab', d.unreadInbox || 0);
  setBadge('sg-count-tab', d.openSuggs || 0);

  const aiEl = $('top-ai');
  if (aiEl && d.ai) {
    aiEl.className = `ai-status narrow-hide ${d.ai.available ? 'is-on' : ''}`;
    aiEl.innerHTML = d.ai.available
      ? `${icon('check', 16)}<span>YZ: ${esc(d.ai.model)}</span>`
      : `${icon('info', 16)}<span>YZ: hazır şablon</span>`;
  }

  const key = JSON.stringify([d.statusSentences, d.flow, d.latestAssignmentId, d.systemOpen]);
  if (key === lastDashKey) return;
  lastDashKey = key;

  const strip = $('status-strip');
  if (strip) {
    const icMap = { ok: 'check', warn: 'alert', info: 'info' };
    strip.innerHTML = (d.statusSentences || []).map((c) => `<p class="st-${esc(c.tone)}">${icon(icMap[c.tone] || 'info', 16)}<span>${esc(c.text)}</span></p>`).join('');
  }

  const flowSum = $('flow-summary');
  const flowBody = $('flow-body');
  if (flowSum && flowBody && Array.isArray(d.flow)) {
    const doneN = d.flow.filter((x) => x.state === 'done').length;
    const bar = $("lesson-completion");
    if (bar) { bar.max = d.flow.length || 1; bar.value = doneN; }
    const curStep = d.flow.find((x) => x.state === 'now') || d.flow[d.flow.length - 1];
    flowSum.textContent = `${doneN} / ${d.flow.length} adım · Sıradaki: ${curStep ? curStep.title : ''}`;
    const actionFor = (f) => {
      if (f.key === 'open') return `<button type="button" class="btn btn-quiet" data-flow-sys>${d.systemOpen ? 'Sınıfı kapat' : 'Sınıfı aç'}</button>`;
      if (f.key === 'content') return '<a class="btn btn-quiet" href="#icerik">İçeriklere git</a>';
      if (f.key === 'live') return '<a class="btn btn-quiet" href="#icerik/canli">Canlı soru</a>';
      if (f.key === 'support') return `<a class="btn btn-quiet" href="#destek">Destek önerileri${d.openSuggs ? ` (${d.openSuggs})` : ''}</a>`;
      if (f.key === 'report') return d.latestAssignmentId ? `<a class="btn btn-quiet" href="#sonuc/rapor/${encodeURIComponent(d.latestAssignmentId)}">Raporu aç</a>` : '<a class="btn btn-quiet" href="#sonuc">Sonuçlar</a>';
      return '';
    };
    flowBody.innerHTML = `<ol class="flow-steps">${d.flow.map((f) => `<li class="flow-step is-${esc(f.state)}">
      <h4><span>${esc(f.step)}. ${esc(f.title)}</span>${f.state === 'done' ? icon('check', 16) : ''}</h4>
      <p>${esc(f.meta)}</p>
      <div>${actionFor(f)}</div>
    </li>`).join('')}</ol>
    <div class="flow-quick">
      <a class="btn btn-quiet" href="#gelen">${ic('megaphone', 18)}Sınıfa duyuru gönder</a>
      ${d.latestAssignmentId ? `<a class="btn btn-quiet" href="/yazdir.html?content=${encodeURIComponent(d.latestAssignmentId)}" target="_blank" rel="noopener">${ic('paper', 18)}Yazdırılabilir çalışma kâğıdı</a>` : ''}
      <a class="btn btn-quiet" href="#mufredat">${ic('book', 18)}2026 Müfredat ve soru bankası</a>
    </div>`;
  }
}

async function refreshExtras(revision = stateRevision) {
  const [dbRes, lv] = await Promise.all([
    api('/api/teacher/dashboard'),
    api('/api/teacher/live'),
  ]);
  if (revision !== stateRevision) return;
  if (dbRes.status === 200 && dbRes.data) renderDashboard(dbRes.data);
  const on = lv.status === 200 && !!lv.data?.active;
  if (on !== liveOn) {
    liveOn = on;
    let el = document.getElementById('live-mini');
    if (!el) { el = document.createElement('p'); el.id = 'live-mini'; el.className = 'live-mini'; el.setAttribute('role', 'status'); $('sys-mini').after(el); }
    el.hidden = !on;
    el.innerHTML = on ? `<span class="status-line is-open">${ic('live', 18)}<span>Canlı soru açık</span></span> <a href="#icerik/canli">Cevapları gör</a>` : '';
  }
}

/* ---------- bölümler: #sinif, #sinif/1041, #icerik, #icerik/yeni-odev, #sonuc/c1, #sistem ---------- */
const TABS = { sinif: renderClass, mufredat: renderCurriculum, icerik: renderContents, sonuc: renderResults, mentor: renderMentor, destek: renderSupport, gelen: renderInbox, sistem: null };
let curTab = '';
function route(focus) {
  const [tab0, ...rest] = location.hash.replace(/^#/, '').split('/');
  const tab = Object.hasOwn(TABS,tab0) ? tab0 : 'sinif';
  const home = tab === 'sinif' && !rest.length;
  $('main').classList.toggle('away',!home);
  $('lesson-flow').hidden = !home;
  for (const t of Object.keys(TABS)) $(`sec-${t}`).hidden = t !== tab;
  document.querySelectorAll('.tabs a').forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const changed = tab !== curTab;
  curTab = tab;
  const run = TABS[tab];
  if (focus && changed) $(`${tab}-h`).focus();
  if (run) run($(`${tab}-box`), rest.map(decodeURIComponent), { changed, focus: focus && !changed });
}
window.addEventListener('hashchange', () => route(true));

compactTabs();
hydrateIcons();
document.querySelectorAll('[data-ic4]').forEach((el) => { el.innerHTML = ic(el.dataset.ic4); });
initA11y();
loadPrefs('teacher');
$('connect-open').addEventListener('click', openConnect);
$('top-connect')?.addEventListener('click', openConnect);
if ($('top-connect')) $('top-connect').disabled = false;
$('reset-open').addEventListener('click', openReset);
$('lesson-flow')?.addEventListener('click', (e) => { if (e.target.closest('[data-flow-sys]')) toggleSystem(); });
route(false);
$('logout').addEventListener('click', logout);
$('sys-switch').addEventListener('click', toggleSystem);
$('lesson-pause').addEventListener('click', pauseLesson);
setInterval(() => { if (lessonStartedAt) renderSystem(); }, 20000);
$('req-h').setAttribute('tabindex', '-1');
$('req-box').addEventListener('click', (e) => { const b = e.target.closest('button[data-req]'); if (b) decide(b); });
$('dev-box').addEventListener('change', (e) => { if (e.target.matches('input[data-shared]')) setShared(e.target); });
$('dev-box').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.ask) { confirmOpen = b.dataset.ask; renderDevices(devCache); $('dev-box').querySelector(`[data-key="yes-${CSS.escape(b.dataset.ask)}"]`)?.focus(); lastDev = ''; }
  else if (b.dataset.cancel) { const id = b.dataset.cancel; confirmOpen = null; renderDevices(devCache); $('dev-box').querySelector(`[data-key="ask-${CSS.escape(id)}"]`)?.focus(); lastDev = ''; }
  else if (b.dataset.unbind) { b.disabled = true; unbind(b.dataset.unbind); }
});
refresh();
setInterval(refresh, 5000);

const moreActions = document.querySelector('.teacher-more')
document.addEventListener('click',e=>{
 if (moreActions.open && (!moreActions.contains(e.target)||e.target.closest('a'))) moreActions.open=false
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && moreActions.open){moreActions.open=false;moreActions.querySelector('summary').focus()}
})
