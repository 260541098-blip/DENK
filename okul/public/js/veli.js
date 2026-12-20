// Veli sayfası: yalnız kendi çocuğunun özeti. Telefona öncelikli, sade.
// Sözleşme 4: öğretmene mesaj + not altına yanıt, aile görevi ("Yaptık"), kural tabanlı özet, sayfayı sesli oku.
import { api, icon, hydrateIcons, initA11y, esc, connBanner, logout, fmtDate, fmtDur, toast, roleHome, loadPrefs, tts, NO_TR_VOICE, listenBtn } from './common.js';

import {familyCard,wireFamily} from './participation.js'
import {watchParentLook} from './study-look.js'
watchParentLook()
const $ = (id) => document.getElementById(id);
let data = [];
let prefsLoaded = false;

const PREF_LABEL = {
  text: 'Büyük yazı', font: 'Standart yazı tipi', lang: 'Dil köprüsü', hc: 'Yüksek karşıtlık', spacing: 'Geniş aralık', calm: 'Hareketi azalt',
  dark: 'Koyu ekran', lineFocus: 'Okunan satırı vurgula', bigButtons: 'Büyük düğmeler',
  patterns: 'Renk yanında desen', tts: 'Sesli okuma', simple: 'Kısa ve sade anlatım',
  audioDesc: 'Sesli betimleme', captions: 'Altyazı', transcript: 'Kalıcı metin',
  stepByStep: 'Adım adım ilerleme', visualAlerts: 'Görsel bildirim',
};

const seenTag = (m) => (m.seenAt
  ? `<span class="st st-done">${icon('check', 18)}<span>Öğretmen gördü · ${esc(fmtDate(m.seenAt))}</span></span>`
  : `<span class="st st-pending">${icon('clock', 18)}<span>Gönderildi, henüz görülmedi</span></span>`);
function replyForm(id, label, max, extra = '') {
  return `<form class="msg-form" data-msg ${extra} novalidate>
    <div class="field">
      <label for="${id}">${label}</label>
      <textarea class="input textarea" id="${id}" maxlength="${max}" rows="3" aria-describedby="${id}-c"></textarea>
      <span class="hint char-count" id="${id}-c">0 / ${max}</span>
    </div>
    <div><button type="submit" class="btn btn-primary">${icon('send')}Gönder</button></div>
    <p class="help-msg" role="status"></p>
  </form>`;
}
function noteItem(n, sno) {
  const replies = n.replies || [];
  return `<li class="note ${n.readAt ? '' : 'is-new'}">
    <p class="note-meta">${n.readAt ? '' : '<strong class="new-mark">Yeni</strong> · '}${esc(fmtDate(n.createdAt, true))}${n.fromTeacher ? ` · ${esc(n.fromTeacher)}` : ''}</p>
    <p>${esc(n.text)}</p>
    ${n.readAt
      ? `<p class="st st-done">${icon('check', 18)}<span>Okudunuz · ${esc(fmtDate(n.readAt))}</span></p>`
      : `<button type="button" class="btn btn-secondary" data-read="${esc(n.id)}">Okudum<span class="visually-hidden">: ${esc(fmtDate(n.createdAt))} tarihli not</span></button>`}
    ${replies.length ? `<details class="reply-history"><summary>Yanıtlarım (${replies.length})</summary><ul class="reply-list" aria-label="Yanıtlarınız">${replies.map((m) => `<li><p class="note-meta">Yanıtınız · ${esc(fmtDate(m.createdAt, true))}</p><p>${esc(m.text)}</p><p>${seenTag(m)}</p></li>`).join('')}</ul></details>` : ''}
    <details class="reply-box"><summary>${icon('chevron')}Yanıt yaz<span class="visually-hidden">: ${esc(fmtDate(n.createdAt))} tarihli not</span></summary>
      ${replyForm(`rp-${esc(n.id)}`, 'Yanıtınız', 500, `data-note="${esc(n.id)}" data-sno="${esc(sno)}"`)}
    </details>
  </li>`;
}

function masteryBlock(m, i) {
  if (!m || !Array.isArray(m.stages)) return '';
  return `<section class="kid-block" aria-labelledby="kl-${i}">
    <h3 id="kl-${i}">Öğrenme düzeyi</h3>
    <ol class="jr-steps is-4" aria-labelledby="kl-${i}">${m.stages.map((ad, k) => {
      const cls = k < m.stageIdx ? 'past' : k === m.stageIdx ? 'now' : 'next';
      return `<li class="jr-${cls}" ${cls === 'now' ? 'aria-current="step"' : ''}><span class="jr-mark" aria-hidden="true">${cls === 'next' ? '' : icon('check', 16)}</span><span>${esc(ad)}</span></li>`;
    }).join('')}</ol>
    <p class="hint"><strong>${esc(m.stageLabel)}:</strong> ${esc(m.stageDesc || '')}</p>
  </section>`;
}

function weeklyBlock(w, i) {
  if (!w) return '';
  return `<section class="kid-block week-panel" aria-labelledby="kw-${i}">
    <h3 id="kw-${i}">Haftalık gelişim özeti <span class="dev-code">${esc(w.periodLabel || 'Son 7 gün')}</span></h3>
    <div class="weekly-grid">
      <div class="wk-stat"><span class="wk-icon" aria-hidden="true">${icon('doc',21)}</span><strong>${esc(w.assignmentsDone ?? 0)}</strong><span>ödev teslimi</span></div>
      <div class="wk-stat"><span class="wk-icon" aria-hidden="true">${icon('play',21)}</span><strong>${esc(w.videosWatched ?? 0)}</strong><span>konu anlatımı</span></div>
      <div class="wk-stat"><span class="wk-icon" aria-hidden="true">${icon('check',21)}</span><strong>${esc(w.practiceCount ?? 0)}</strong><span>sınav alıştırması</span></div>
      <div class="wk-stat"><span class="wk-icon" aria-hidden="true">${icon('flag',21)}</span><strong>${esc((w.labTrialsCount ?? 0) + (w.exploreCount ?? 0))}</strong><span>deney &amp; STEM görevi</span></div>
    </div>
    ${(w.outcomes || []).length ? `<details class="family-outcomes"><summary>Kazanımlar</summary><ul class="pref-chips">${w.outcomes.map((o) => `<li><strong>${esc(o.code)}</strong> <span>${esc(o.stageLabel)}</span></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

function summaryBlock(sm, i) {
  if (!sm) return '';
  const good = sm.good || [];
  const att = sm.attention || [];
  return `<section class="kid-block" aria-labelledby="ks-${i}">
    <h3 id="ks-${i}">Genel durum</h3>
    <div class="sum-cols">
      <div><h4>${icon('check', 20)}<span>İyi gidenler</span></h4>${good.length ? `<ul class="sum-list">${good.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted">Henüz yeterli bilgi yok.</p>'}</div>
      <div><h4>${icon('info', 20)}<span>Dikkat edilebilecekler</span></h4>${att.length ? `<ul class="sum-list">${att.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted">Şu an dikkat edilecek bir şey görünmüyor.</p>'}</div>
    </div>
    <p class="hint sum-note">${icon('info', 18)}<span>${esc(sm.disclaimer || 'Bu kesin bir yargı değildir; öğretmenin gözlemleriyle birlikte düşünün.')}</span></p>
  </section>`;
}

function taskCard(t, sno) {
  const steps = t.steps || [];
  return `<li class="family-task" data-ft="${esc(t.id)}">
    <p class="pl-title">${esc(t.title)}</p>
    <p class="pl-meta">${t.topic ? `<span>${esc(t.topic)}</span>` : ''}<span>${esc(fmtDate(t.createdAt))}</span></p>
    <p class="ft-note">${icon('info', 18)}<span>${esc(t.note || 'Konuyu bilmeniz gerekmez.')}</span></p>
    ${steps.length ? `<ol class="ft-steps">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
    ${t.talkQuestion ? `<p><strong>Sohbet sorusu:</strong> ${esc(t.talkQuestion)}</p>` : ''}
    ${listenBtn(`${t.title}. ${t.note || ''} ${steps.map((x, k) => `${k + 1}. ${x}`).join(' ')} Sohbet sorusu: ${t.talkQuestion || ''}`, 'Dinle')}
    <div class="ft-done">
      ${t.done
        ? `<p class="st st-done">${icon('check', 18)}<span>Yaptınız${t.doneAt ? ` · ${esc(fmtDate(t.doneAt))}` : ''}</span></p>
           <button type="button" class="btn btn-quiet" data-ft-toggle="0" data-sno="${esc(sno)}">Geri al<span class="visually-hidden">: ${esc(t.title)}</span></button>`
        : `<button type="button" class="btn btn-primary" data-ft-toggle="1" data-sno="${esc(sno)}">${icon('check')}Yaptık<span class="visually-hidden">: ${esc(t.title)}</span></button>`}
    </div>
    <details class="reply-box" ${t.doneNote ? 'open' : ''}><summary>${icon('chevron')}Öğretmene kısa not (isteğe bağlı)</summary>
      <div class="field">
        <label for="ftn-${esc(t.id)}">Nasıl geçti?</label>
        <textarea class="input textarea" id="ftn-${esc(t.id)}" maxlength="300" rows="2">${esc(t.doneNote || '')}</textarea>
      </div>
      <div><button type="button" class="btn btn-secondary" data-ft-note data-sno="${esc(sno)}">Notu kaydet</button></div>
    </details>
  </li>`;
}


function kid(k, i) {
  const s = k.student || {};
  const done = k.done || [];
  const notDone = k.notDone || [];
  const videos = k.videos || [];
  const notes = [...(k.notes || [])].sort((a, b) => (!!a.readAt - !!b.readAt) || Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const unread = notes.filter((n) => !n.readAt).length;
  const total = done.length + notDone.length;
  const watched = videos.filter((v) => v.watched).length;
  const sno = s.no || '';
  const tasks = k.familyTasks || [];
  const msgs = (k.messages || []).filter((m) => !m.noteId);
  return `<section class="kid" data-student="${esc(sno)}" aria-labelledby="kid-${i}">
    <div class="kid-head">
      <div class="family-name"><span class="family-initial" aria-hidden="true">${esc((s.name||'').split(/\s+/).slice(0,2).map(word=>word[0]).join(''))}</span>
        <div><h2 id="kid-${i}">${esc(s.name || 'Öğrenci')}</h2><p class="muted">No ${esc(s.no || '')}</p></div>
      </div>
      <div class="family-totals">
        ${[[total,done.length,'Ödevler'],[videos.length,watched,'Videolar']].map(([max,n,label])=>max?`<div class="family-total"><span>${label}</span><bdi dir="ltr">${n} / ${max}</bdi><progress aria-label="${label}" max="${max}" value="${n}"></progress></div>`:'').join('')}
        ${total?'':'<span>Henüz ödev gönderilmedi.</span>'}
      </div>
      <svg class="family-art" width="196" height="126" viewBox="0 0 196 126" aria-hidden="true">
        <ellipse fill="currentColor" opacity=".09" cx="96" cy="113" rx="88" ry="8"/>
        <g transform="rotate(-6 87 75)">
          <path d="M18 86h114v26H18a13 13 0 0 1 0-26" fill="#2651ab"/>
          <path d="M25 91h103v16H25a8 8 0 0 1 0-16" fill="#f8f5e6"/>
          <path d="M32 98h90m-76 4h70" stroke="#dbd8ce" stroke-width="2"/>
          <path d="M26 66h97a10 10 0 1 1 0 20H26z" fill="#fdbd43"/>
          <path d="M31 70h84a6 6 0 1 1 0 12H31z" fill="#fff4d7"/>
          <path d="M48 70v21l7-6 7 6V70" fill="#f46e54"/>
          <rect x="17" y="51" width="103" height="16" rx="6" fill="#199885"/>
          <path d="M29 55v8m5-8v8m64-8v8" stroke="#b9ffda" stroke-width="3"/>
        </g>
        <path d="M153 79q-3-28-23-43m22 28q8-23 22-30m-24 22q-2-14 2-30" fill="none" stroke="#197468" stroke-width="4"/>
        <path d="M148 54q2-26-36-32 4 31 36 32" fill="#36b99a"/><path d="M152 64q13-30 41-23-14 26-41 23" fill="#299887"/>
        <path d="M151 39q-11-23 11-37 12 19-11 37" fill="#66c9a2"/>
        <path d="M130 77h46l-6 33q-1 5-6 5h-23q-5 0-6-5z" fill="#e97954"/>
        <rect x="127" y="71" width="52" height="11" rx="5" fill="#ffac77"/>
        <path d="M61 8q1 13 14 14-13 2-14 14-2-12-14-14Q59 21 61 8M94 25q0 8 9 9-9 2-9 9-1-7-9-9 8-1 9-9" fill="#fdbd43"/>
      </svg>
    </div>
    <nav class="family-menu" aria-label="${esc(s.name)} için bölümler">
    ${[['w','Gelişim',0],['n','Öğretmen notları',unread],['t','Ödevler',notDone.length],['f','Ev etkinlikleri',tasks.filter(t=>!t.done).length],['m','Mesajlar',0]].map(([code,label,count])=>`<button type="button" data-family="${code}">${icon(({n:'note',t:'book',f:'heart',m:'send',w:'flag'})[code],19)}${label}${count?`<span class="count-badge">${count}</span>`:''}</button>`).join('')}
    </nav>
    <div class="family-extras">
    <button type="button" data-equal="parent" data-child="${esc(sno)}">${icon('book',19)}Yapay zekâ ile eşit erişim</button>
    <button type="button" data-oer aria-haspopup="dialog">${icon('book',19)}Açık Kütüphane</button>
    <button type="button" data-tools>${icon("users",19)}Aile atölyesi</button>
    </div>
    <div class="family-content">
    ${k.lessonNotes?.length ? `<section class="kid-block" data-group="n"><h3>Canlı ders notları</h3>
    ${k.lessonNotes.map(n=>`<p>${esc(n.text)}</p><p><strong>Evde</strong> ${esc(n.home)}</p>`).join('')}</section>` : ''}


    <section class="kid-block" aria-labelledby="kn-${i}">
      <h3 id="kn-${i}">Öğretmen notları ${unread ? `<span class="count-badge">${unread} yeni</span>` : ''}</h3>
      ${notes.length ? `<ul class="note-list">${notes.map((n) => noteItem(n, sno)).join('')}</ul>` : '<p class="muted">Öğretmen henüz not bırakmadı.</p>'}
    </section>

    ${familyCard(sno)}
    <section class="kid-block" aria-labelledby="kf-${i}">
      <h3 id="kf-${i}">Evde 10 dakika</h3>
      <p class="muted">Öğretmenin önerdiği kısa aile etkinliği.</p>
      ${tasks.length ? `<ul class="plain-list">${tasks.map((t) => taskCard(t, sno)).join('')}</ul>` : '<p class="muted">Henüz ev etkinliği yok.</p>'}
    </section>

    <section class="kid-block" aria-labelledby="km-${i}">
      <h3 id="km-${i}">Öğretmene mesaj</h3>
      ${msgs.length ? `<ul class="plain-list">${msgs.map((m) => `<li><p class="note-meta">${esc(fmtDate(m.createdAt, true))}</p><p>${esc(m.text)}</p><p class="pl-meta">${seenTag(m)}</p></li>`).join('')}</ul>` : ''}
      ${replyForm(`msg-${esc(sno)}`, 'Mesajınız', 500, `data-sno="${esc(sno)}"`)}
    </section>

    <section class="kid-block" aria-labelledby="kt-${i}">
      <h3 id="kt-${i}">Bekleyen ödevler <span class="count-badge zero">${notDone.length}</span></h3>
      ${notDone.length ? `<ul class="plain-list">${notDone.map((a) => `<li>
        <p class="pl-title">${esc(a.title)}</p>
        <p class="pl-meta">${a.status === 'in_progress'
          ? `<span class="st st-in_progress">${icon('clock', 18)}<span>Başladı, bitirmedi</span></span>`
          : `<span class="st st-not_started">${icon('blank', 18)}<span>Başlamadı</span></span>`}
          ${a.topic ? `<span>${esc(a.topic)}</span>` : ''}${a.dueAt ? `<span>Son gün ${esc(fmtDate(a.dueAt))}</span>` : ''}</p>
      </li>`).join('')}</ul>` : '<p class="muted">Bekleyen ödev yok.</p>'}
    </section>

    <section class="kid-block" aria-labelledby="kd-${i}">
      <h3 id="kd-${i}">Yapılan ödevler <span class="count-badge zero">${done.length}</span></h3>
      ${done.length ? `<ul class="plain-list">${done.map((a) => `<li>
        <p class="pl-title">${esc(a.title)}</p>
        <p class="pl-meta"><span class="st st-done">${icon('check', 18)}<span>Teslim etti · ${esc(fmtDate(a.submittedAt))}</span></span>
          <span>Puan <strong>${a.scorePct ?? '—'}</strong> / 100</span>${a.scoreFinal === false || a.pendingCount > 0 ? `<span class="st st-pending">${icon('clock', 18)}<span>Değerlendirme bekliyor</span></span>` : ''}<span>Süre ${esc(fmtDur(a.durationSec))}</span></p>
      </li>`).join('')}</ul>` : '<p class="muted">Henüz teslim edilen ödev yok.</p>'}
    </section>

    ${videos.length ? `<section class="kid-block" aria-labelledby="kv-${i}">
      <h3 id="kv-${i}">Videolar</h3>
      <ul class="plain-list">${videos.map((v) => `<li>
        <p class="pl-title">${esc(v.title)}</p>
        <p class="pl-meta">${v.watched
          ? `<span class="st st-done">${icon('check', 18)}<span>İzledi</span></span>`
          : `<span class="st st-not_started">${icon('blank', 18)}<span>İzlemedi</span></span>`}</p>
      </li>`).join('')}</ul>
    </section>` : ''}

    ${weeklyBlock(k.weekly, i)}
    ${summaryBlock(k.summary, i)}
    ${masteryBlock(k.mastery, i)}
    ${(k.activePrefs || []).filter((p) => PREF_LABEL[p]).length ? `<section class="kid-block" aria-labelledby="kp-${i}">
      <h3 id="kp-${i}">Derste kullandığı okuma ayarları</h3>
      <p>${esc(s.name || 'Öğrenci')} derste şu ayarları kullanıyor: <strong>${esc(k.activePrefs.filter((p) => PREF_LABEL[p]).map((p) => PREF_LABEL[p]).join(', '))}</strong>. Evde çalışırken de benzer kolaylıklar işine yarayabilir. Bu ayarlar puanını etkilemez.</p>
    </section>` : ''}
    </div>
  </section>`;
}

const chosen = new Map()
function familyView(kid, code){
  for (const button of kid.querySelectorAll('[data-family]')) button.setAttribute('aria-pressed', String(button.dataset.family===code))
  for(const item of kid.querySelectorAll('.family-content > section')){
    const key=item.dataset.group || item.getAttribute('aria-labelledby')?.[1]
    const group=({n:'n',m:'m',f:'f',t:'t',d:'t',v:'t'})[key]||'w'
    item.hidden=group!==code
  }
  if(code==='f')wireFamily(kid)
  chosen.set(kid.dataset.student,code)
}
$('kids').addEventListener('click',e=>{
  const button=e.target.closest('[data-family]')
  if(button)familyView(button.closest('.kid'),button.dataset.family)
})
let lastDataJson = '';
function render() {
  const box = $('kids');
  const active = document.activeElement;
  const activeId = active?.tagName === 'TEXTAREA' ? active.id : '';
  const selection = activeId ? [active.selectionStart, active.selectionEnd] : null;
  const drafts = new Map([...box.querySelectorAll('textarea')].filter(ta => ta.value !== ta.defaultValue).map(ta => [ta.id, ta.value]));
  const open = new Set([...box.querySelectorAll('details[open]')].map(d => d.querySelector('textarea')?.id).filter(Boolean));
  if (!data.length) { box.innerHTML = '<p class="empty">Hesabınıza bağlı öğrenci yok. Öğretmenle görüşün.</p>'; return; }
  box.innerHTML = data.map(kid).join('');
  for (const section of box.querySelectorAll('.kid')) familyView(section,chosen.get(section.dataset.student)||'w')
  for (const [id, value] of drafts) { const ta = $(id); if (ta) { ta.value = value; const count = ta.closest('form')?.querySelector('.char-count'); if (count) count.textContent = `${value.length} / ${ta.maxLength}`; } }
  for (const id of open) { const details = $(id)?.closest('details'); if (details) details.open = true; }
  if (activeId && $(activeId)) { $(activeId).focus(); $(activeId).setSelectionRange(...selection); }
}

async function load(quiet = false) {
  const [s, r, lesson] = await Promise.all([api('/api/state'), api('/api/parent/overview'), api('/api/denk/state')]);
  if (s.status === 0 || r.status === 0) {
    connBanner(true);
    if (!quiet) {
      $('kids').innerHTML = `<div class="notice warn">${icon('wifi')}<div class="notice-body"><strong>Sunucuya ulaşılamadı.</strong><span>Okul sunucusu açık mı? <button type="button" class="btn btn-quiet" id="retry">Tekrar dene</button></span></div></div>`;
      $('retry').addEventListener('click', () => load(false));
    }
    return;
  }
  connBanner(false);
  if (!s.data?.me) { location.replace('/'); return; }
  if (s.data.me.role !== 'parent') { location.replace(roleHome(s.data.me.role)); return; }
  if (r.status === 401 || r.status === 403) { location.replace('/'); return; }
  $('hello').textContent = `Merhaba, ${s.data.me.name}`;
  if (!prefsLoaded) { prefsLoaded = true; loadPrefs('parent'); }
  if (r.status !== 200) { if (!quiet) $('kids').innerHTML = `<p class="empty">${esc(r.data?.message || 'Bilgiler yüklenemedi. Biraz sonra tekrar deneyin.')}</p>`; return; }
  const next = Array.isArray(r.data) ? r.data : [];
  for (const k of next) {
    k.lessonNotes=lesson.data?.children?.find(c=>c.id===k.student.no)?.reports || [];
  }
  const j = JSON.stringify(next);
  if (quiet && j === lastDataJson) return;
  // Revoke access immediately even if a message is being drafted.
  const lostChild = data.some(k=>!next.some(n=>n.student.no===k.student.no));
  if(lostChild) {
    tts.stop();
    $('read-page').setAttribute('aria-pressed','false');
  }
  lastDataJson = j;
  data = next;
  render(!quiet || lostChild);
}

$('kids').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-read]');
  if (!b) return;
  b.disabled = true;
  const r = await api(`/api/parent/notes/${encodeURIComponent(b.dataset.read)}/read`, { method: 'POST' });
  if (r.status === 401 || r.status === 403) { location.replace('/'); return; }
  if (r.status !== 200) { b.disabled = false; toast(r.data?.message || 'Kaydedilemedi. Tekrar deneyin.'); return; }
  for (const k of data) for (const n of k.notes || []) if (n.id === b.dataset.read) n.readAt = r.data.readAt || new Date().toISOString();
  const hid = b.closest('.kid-block')?.getAttribute('aria-labelledby');
  render();
  toast('Not okundu olarak işaretlendi.');
  const h = hid && $(hid);
  if (h) { h.tabIndex = -1; h.focus(); }
});

// yeniden yükleyip odağı aynı bölüme geri koy
async function reloadKeep(el) {
  const hid = el.closest('.kid-block')?.getAttribute('aria-labelledby');
  await load();
  const h = hid && $(hid);
  if (h) { h.tabIndex = -1; h.focus(); }
}
const tooMany = (r) => `Az önce mesaj gönderdiniz. ${Number(r.data?.retryAfter) || 30} saniye sonra tekrar deneyin.`;

$('kids').addEventListener('submit', async (e) => {
  const f = e.target.closest('form[data-msg]');
  if (!f) return;
  e.preventDefault();
  const ta = f.querySelector('textarea');
  const out = f.querySelector('.help-msg');
  const text = ta.value.trim();
  if (!text) { out.className = 'help-msg is-warn'; out.textContent = 'Önce mesajınızı yazın.'; ta.focus(); return; }
  const btn = f.querySelector('button[type=submit]');
  btn.disabled = true;
  const body = { text };
  if (f.dataset.note) body.noteId = f.dataset.note;
  if (f.dataset.sno) body.studentNo = f.dataset.sno;
  const r = await api('/api/parent/messages', { method: 'POST', body });
  btn.disabled = false;
  if (r.status === 401 || r.status === 403) { location.replace('/'); return; }
  if (r.status === 201 || r.status === 200) { ta.value = ''; toast('Mesajınız öğretmene gönderildi.'); await reloadKeep(f); return; }
  out.className = 'help-msg is-warn';
  out.textContent = r.status === 429 ? tooMany(r) : (r.data?.message || 'Gönderilemedi. Tekrar deneyin.');
});
$('kids').addEventListener('input', (e) => {
  const ta = e.target.closest('form[data-msg] textarea');
  if (ta) ta.closest('form').querySelector('.char-count').textContent = `${ta.value.length} / ${ta.maxLength}`;
});
$('kids').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-ft-toggle], [data-ft-note]');
  if (!b) return;
  const li = b.closest('[data-ft]');
  const id = li.dataset.ft;
  const t = data.flatMap((k) => k.familyTasks || []).find((x) => x.id === id) || {};
  const note = li.querySelector('textarea')?.value.trim() || '';
  const done = b.hasAttribute('data-ft-toggle') ? b.dataset.ftToggle === '1' : !!t.done;
  b.disabled = true;
  const body = { done, studentNo: b.dataset.sno || undefined };
  if (note || b.hasAttribute('data-ft-note')) body.note = note;
  const r = await api(`/api/parent/family-tasks/${encodeURIComponent(id)}`, { method: 'POST', body });
  b.disabled = false;
  if (r.status === 401 || r.status === 403) { location.replace('/'); return; }
  if (r.status !== 200) { toast(r.data?.message || 'Kaydedilemedi. Tekrar deneyin.'); return; }
  li.querySelector('textarea').defaultValue = li.querySelector('textarea').value;
  toast(b.hasAttribute('data-ft-note') ? 'Not kaydedildi.' : done ? 'Yaptınız olarak işaretlendi. Teşekkürler.' : 'İşaret geri alındı.');
  await reloadKeep(li);
});

// Okuma yazma güçlüğü olan veliler için: sayfanın özetini sesli okur
function pageText() {
  // Read the same translated summary as the panel, without menu controls.
  const lang=document.documentElement.lang;
  if(lang!=='tr'){
    const label=el=>el?.textContent?.trim()||'';
    return [...document.querySelectorAll('#kids .kid')].map(kid=>[
      label(kid.querySelector('h2')),
      ...[...kid.querySelectorAll('.family-total,.wk-stat')].map(row=>[...row.children].map(label).filter(Boolean).join(' ')),
      ...[...kid.querySelectorAll('.sum-cols h4,.sum-cols li,.jr-steps + .hint,.note.is-new p:nth-child(2)')].map(label)
    ].filter(Boolean).join('. ')).join('. ');
  }
  return data.map((k) => {
    const s = k.student || {};
    const done = (k.done || []).length; const nd = (k.notDone || []).length;
    const sm = k.summary || {};
    const parts = [`${s.name || 'Öğrenci'}.`, `${done + nd} ödevden ${done} tanesi yapıldı.`];
    const latest = k.lessonNotes?.[0];
    if (latest) parts.push('Öğretmenin son ders notu. '+latest.text+'. Evde birlikte deneyebilirsiniz. '+latest.home+'.');
    if (k.mastery) parts.push(`Öğrenme düzeyi: ${k.mastery.stageLabel}. ${k.mastery.stageDesc || ''}`);
    if (k.weekly) parts.push(`Son 7 günde ${k.weekly.assignmentsDone} ödev, ${k.weekly.practiceCount} alıştırma ve ${k.weekly.videosWatched} konu anlatımı tamamladı.`);
    if (nd) parts.push(`Yapılmayan ödevler: ${(k.notDone || []).map((a) => a.title).join(', ')}.`);
    if ((sm.good || []).length) parts.push(`İyi gidenler: ${sm.good.join(' ')}`);
    if ((sm.attention || []).length) parts.push(`Dikkat edilebilecekler: ${sm.attention.join(' ')}`);
    if (sm.good || sm.attention) parts.push('Bu kesin bir yargı değildir.');
    const unread = (k.notes || []).filter((n) => !n.readAt);
    if (unread.length) parts.push(`Öğretmenden ${unread.length} yeni not: ${unread.map((n) => n.text).join(' ')}`);
    (k.familyTasks || []).filter((t) => !t.done).forEach((t) => parts.push(`Evde 10 dakika: ${t.title}. ${t.note || 'Konuyu bilmeniz gerekmez.'} ${(t.steps || []).map((x, n) => `${n + 1}. ${x}`).join(' ')} Sohbet sorusu: ${t.talkQuestion || ''}`));
    const prefs = (k.activePrefs || []).filter((p) => PREF_LABEL[p]).map((p) => PREF_LABEL[p]);
    if (prefs.length) parts.push(`Derste kullandığı okuma ayarları: ${prefs.join(', ')}. Bu ayarlar puanını etkilemez.`);
    return parts.join(' ');
  }).join(' ');
}
$('read-page').addEventListener('click', async () => {
  const b = $('read-page');
  if (b.getAttribute('aria-pressed') === 'true') { tts.stop(); b.setAttribute('aria-pressed', 'false'); return; }
  if (!tts.supported) { toast('Bu cihaz sesli okumayı desteklemiyor.'); return; }
  tts.unlock();
  if (!(await tts.ready())) { toast(NO_TR_VOICE); return; }
  const reset=()=>b.setAttribute('aria-pressed','false');
  if (tts.speak(pageText() || 'Henüz okunacak bilgi yok.', { onend:reset, oncancel:reset, onerror:()=>{reset();toast(NO_TR_VOICE)} })) b.setAttribute('aria-pressed', 'true');
});

hydrateIcons();
initA11y();
$('logout').addEventListener('click', logout);

load(false);
setInterval(() => load(true), 10000);
