import { mountProfile, profileOwner } from './profile.js';
import { startAppearance, flushAppearance } from './appearance.js';
import { mountColors, setColorOwner } from './colors.js';
import { initSkins, paintHome } from './skins.js';
// Öğrenci ekranı: Ödevlerim (yapılacak / devam eden / bitti), ödev çözme, sonuç, video.
// Her 5 sn durum + akış (duyuru, destek, görülen mesaj, canlı soru) yoklar; sistem kapalıysa "Ders henüz başlamadı".
// Süre sayacı öğrenciye gösterilmez. Sözleşme 4: Destek kutusu, Yolculuğun, yanlışın nedeni, sözlük, Yardım, duyuru, canlı soru.
import { compactTabs, api, icon, hydrateIcons, initA11y, esc, connBanner, logout, fmtDate, confirmBox, resultTag, LETTERS, roleHome, qType, tfText, matchRows, toast, loadPrefs, listenBtn, tts, getPrefs, curriculumTag } from './common.js';
import { mountStepDiagram } from './step-diagram.js';
import { selectLearner, registerOfflineSw, offlineGet, offlinePost, flushQueue, queueCount, precacheStudentPack } from './offline.js';
import { closeVirtualLab, renderVirtualLab } from './s-lab.js';
import { anlatimPlayer, wireAnlatim } from './anlatim-oynat.js';
import { renderMentor, renderExamPrep, renderExplore } from './s-hub.js';
import { voiceBtn, wireVoiceAnswer } from './sesli-cevap.js';

import { openBag } from './bag.js';
// Pass only the class level and subject priorities into the separate journal.
document.addEventListener('click',async event=>{
  const a=event.target.closest('a[data-crisis]');
  if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey)return;
  event.preventDefault();
  const link=new URL(a.href);
  try{
    const owner=sessionStorage.getItem('es_student');
    sessionStorage.removeItem('denk.start');
    const r=await Promise.race([api('/api/student/esitlik',{method:'POST',body:{action:'suggest'}}),new Promise(resolve=>setTimeout(resolve,1200))]);
    const grade=Number(r?.data?.grade);
    if(owner&&owner===sessionStorage.getItem('es_student')&&Number.isInteger(grade)&&grade>0&&grade<=8){
      link.searchParams.set('sinif',grade);
      const picks=r.data.suggestions||[];
      if(picks.length&&navigator.onLine){
        const rows=await Promise.race([fetch('/hafta/'+grade+'.json',{cache:'force-cache'}).then(r=>r.json()).then(o=>o.rows),new Promise(resolve=>setTimeout(resolve,1200,[]))]);
        const subjects=picks.map(p=>rows.find(row=>row[0]===p.index)?.[1]);
        const mask=['Matematik','Türkçe',grade<3?'Hayat Bilgisi':'Fen Bilimleri'].reduce((m,item,i)=>subjects.includes(item)?m|(1<<i):m,0);
        sessionStorage.setItem('denk.start',JSON.stringify({owner,grade,mask}));
      }
    }
  }catch{}
  location.assign(link);
});
if(document.documentElement.dataset.saver!=='on')
  document.querySelectorAll('img[data-art]').forEach(img=>img.src=img.dataset.art);
const $ = (id) => document.getElementById(id);
let lastMode = '';
let listKey = '';
let busy = false;
let activeDiagram = null;
let curVideoData = null;
const st = () => $('stage');
function destroyDiagram() { if (activeDiagram) { activeDiagram.destroy(); activeDiagram = null; } }
function setConnPill(ok) {
  const el = $('conn-pill');
  if (!el) return;
  const qn = queueCount();
  if (ok && navigator.onLine !== false) {
    el.textContent = qn ? `Bağlı · Eşitleniyor (${qn})` : 'Bağlı';
    el.classList.remove('is-off');
    el.classList.toggle('is-quiet', !qn); // her şey yolundaysa söylenecek bir şey yok
  } else {
    el.textContent = qn ? `Çevrimdışı · Kuyrukta ${qn}` : 'Çevrimdışı mod';
    el.classList.remove('is-quiet');
    el.classList.add('is-off');
  }
}
import {future,flexLink,updateInvitation} from './future.js'
import {bridge,syncLangBar} from './bridge.js'
import {normalizeFill} from './bridge-menu.js'
import {arabic} from './bridge-ar.js'
let who = '';
let meNo = '';
const simple = () => document.documentElement.classList.contains('simple');
const T = (normal, short) => (simple() ? short : normal); // kısa ve sade anlatım tercihi
const saveKey = (id) => `es_ans_${who}_${id}`; // kişiye özel: paylaşımlı tablette başka öğrenci görmesin
const loadAns = (id) => { try { return JSON.parse(localStorage.getItem(saveKey(id)) || '{}'); } catch { return {}; } };
const storeAns = (id, a) => { try { localStorage.setItem(saveKey(id), JSON.stringify(a)); } catch { /* yoksay */ } };
const dropAns = (id) => { try { localStorage.removeItem(saveKey(id)); } catch { /* yoksay */ } };

function setStatus(open) {
  $('status').className = `status-line ${open ? 'is-open' : 'is-closed'}`;
  $('status').innerHTML = `<span class="dot" aria-hidden="true"></span>${open ? 'Sınıf açık' : 'Sınıf kapalı'}`;
}

function renderClosed() {
  $('main').classList.add('class-closed');
  setStatus(false);
  if (lastMode === 'closed') return;
  lastMode = 'closed';
  listKey = '';
  const s = st();
  s.className = 'stage is-closed';
  s.innerHTML = `
    <span class="clock">${icon('clock', 72)}</span>
    <h2 id="stage-h">Ders henüz başlamadı</h2>
    <p class="lesson-body">Öğretmenin dersi açınca bu ekran kendiliğinden değişir. Sayfayı yenilemene gerek yok.</p>
    <p class="lesson-body muted">Yarım bıraktığın cevaplar bu tablette saklı.</p>
    <p class="poll-note">Her 5 saniyede bir kontrol ediliyor.</p>`;
}

function failBox(title, msg) {
  lastMode = 'fail';
  const s = st();
  s.className = 'stage';
  s.innerHTML = `<p><a class="back-link" href="#">${icon('arrowLeft')}Ödevlerim</a></p>
    <h2 id="stage-h" tabindex="-1">${esc(title)}</h2><p class="lesson-body">${esc(msg)}</p>`;
  s.querySelector('h2').focus();
}

// API ortak: 401/403 → giriş, 423 → kapalı ekran, ağ kesikse çevrimdışı önbellek/kuyruk
async function call(path, opts) {
  const isPost = opts && opts.method === 'POST';
  const r = isPost ? await offlinePost(path, opts.body || {}, path) : await offlineGet(path);
  if (r.status === 401 || r.status === 403) { location.replace('/'); return null; }
  if (r.status === 423) { renderClosed(); return null; }
  if (r.status === 0) { connBanner(true); setConnPill(false); return null; }
  if (r.fromCache || r.queued) { setConnPill(false); }
  else { connBanner(false); setConnPill(true); }
  return r;
}

/* ---------------- liste ---------------- */
const GROUP = { not_started: 'todo', video_not_opened: 'todo', in_progress: 'doing', done: 'done', video_watched: 'done' };
function row(c) {
  const isVideo = c.type === 'video';
  const g = GROUP[c.status] || 'todo';
  const verb = isVideo ? (g === 'done' ? 'Tekrar izle' : 'İzle') : g === 'done' ? 'Sonucu gör' : g === 'doing' ? 'Devam et' : 'Başla';
  const href = `#${isVideo ? 'video' : 'odev'}/${encodeURIComponent(c.id)}`;
  const meta = [isVideo ? 'Video' : c.optional ? 'İsteğe bağlı test' : 'Ödev', c.topic].filter(Boolean).map(esc).join(' · ');
  return `<li><a class="task" href="${href}">
    <span class="task-ic">${icon(isVideo ? 'play' : 'doc', 26)}</span>
    <span class="task-main"><span class="task-title">${esc(c.title)}</span>
      <span class="task-meta">${meta}${c.dueAt && g !== 'done' ? ` · Son gün ${esc(fmtDate(c.dueAt))}` : ''}</span></span>
    <span class="task-go">${verb}</span>
  </a></li>`;
}

function nextCard(c) {
  const isVideo = c.type === 'video';
  const doing = (GROUP[c.status] || 'todo') === 'doing';
  const href = `#${isVideo ? 'video' : 'odev'}/${encodeURIComponent(c.id)}`;
  const meta = [isVideo ? 'Video' : 'Ödev', c.topic, c.dueAt ? `Son gün ${fmtDate(c.dueAt)}` : ''].filter(Boolean).map(esc).join(' · ');
  return `<section class="next-up" aria-labelledby="next-t">
    <p class="next-label">${doing ? 'Kaldığın yerden devam et' : 'Sıradaki işin'}</p>
    <p class="next-title" id="next-t">${esc(c.title)}</p>
    <p class="next-meta">${meta}</p>
    <a class="btn next-go" href="${href}">${icon(isVideo ? 'play' : 'doc', 24)}<span>${isVideo ? 'İzle' : doing ? 'Devam et' : 'Başla'}</span></a>
  </section>`;
}

/* "Diğer": çocukların her gün kullanmadığı bölümler tek yerde. */
function renderMore() {
  const s = st();
  s.className = 'stage more';
  const item = (href, ic, t, h) => `<li><a class="task" href="${href}"><span class="task-ic">${icon(ic, 26)}</span>
    <span class="task-main"><span class="task-title">${t}</span><span class="task-meta">${h}</span></span><span class="task-go">Aç</span></a></li>`;
  s.innerHTML = `<h2 id="stage-h" tabindex="-1">Diğer</h2>
    <div class="study-links"><button class="btn btn-secondary" data-oer aria-haspopup="dialog">${icon('book',20)}Açık Kütüphane</button><a href="#mentor" class="btn btn-primary">Çalışma planım</a><button type="button" class="btn btn-secondary" data-tools>Etkinliklerim</button><button type="button" class="btn btn-secondary" data-ask aria-haspopup="dialog">Sesli soru sor</button></div>
    <ul class="task-list">

      ${item('#gelecek','flag','Geleceğimi keşfediyorum','8 meslek ve uygulamalı görevler')}
      ${item('#esnek','clock','Esnek ders','5, 10 veya 15 dakika')}
      ${item('#kesfet', 'book', 'Keşfet', 'Meslekler, kitaplar, güvenilir kaynaklar')}
    </ul>`;
  s.querySelector('h2').focus();
}

async function renderList(force) {
  destroyDiagram();
  const [r, sp] = await Promise.all([call('/api/student/contents'), api('/api/student/support')]);
  if (/^#(dil|gelecek|esnek)(\/|$)/.test(location.hash)||!r || $('main').classList.contains('class-closed')) return;
  setStatus(true);
  if (r.status !== 200) { failBox('Ödevler yüklenemedi', r.data?.message || 'Biraz sonra tekrar dene.'); return; }
  const list = Array.isArray(r.data) ? r.data : [];
  const support = sp.status === 200 && Array.isArray(sp.data) ? sp.data : [];
  const key = JSON.stringify([list, support, simple()]);
  if (!force && lastMode === 'list' && key === listKey) return;
  if (!force && lastMode === 'list' && st().contains(document.activeElement) && document.activeElement.closest('.support-item form')) return; // kontrol sorusunu yanıtlarken bozma
  const wasFocusIn = st().contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
  lastMode = 'list';
  listKey = key;
  const completedOpen = !!st().querySelector('#completed[open]');
  const groups = { todo: [], doing: [], done: [] };
  list.forEach((c) => groups[GROUP[c.status] || 'todo'].push(c));
  const s = st();
  s.className = 'stage tasks';
  // Ana ekran tek soruya cevap verir: "Şimdi ne yapayım?" Önce tek büyük kart, sonra gerisi.
  // İsteğe bağlı testler sıradaki işe girmez; ayrı listede durur.
  const pending = [...groups.doing, ...groups.todo];
  const queue = pending.filter((c) => !c.optional);
  const optionals = pending.filter((c) => c.optional);
  const next = queue[0];
  const later = queue.slice(1);
  const door = (href, ic, t, h) => `<a class="kdoor" href="${href}"><span class="kdoor-ic">${icon(ic, 28)}</span><span class="kdoor-t">${t}</span><span class="kdoor-h">${h}</span></a>`;
  s.innerHTML = `<h2 id="stage-h" tabindex="-1" class="visually-hidden">Ödevlerim</h2>
    <div class="home-grid">
      <div class="home-main">
        ${next ? nextCard(next) : `<section class="next-up is-empty" aria-label="Bugün">
          <p class="next-label">Bugün</p>
          <p class="next-title">${list.length ? 'Bekleyen ödevin yok. Aferin!' : T('Şimdilik ödev yok. Öğretmenin gönderince burada görünür.', 'Şimdilik ödev yok.')}</p>
          <a class="btn next-go" href="#sinav">${icon('check', 24)}<span>Soru çöz</span></a>
        </section>`}
        ${flexLink()}
        ${supportBox(support)}
        ${later.length ? `<section class="task-group" aria-labelledby="g-later">
          <h3 id="g-later">Sonra yapacakların <span class="count-badge">${later.length}</span></h3>
          <ul class="task-list">${later.map(row).join('')}</ul>
        </section>` : ''}
        ${optionals.length ? `<section class="task-group" aria-labelledby="g-opt">
          <h3 id="g-opt">İsteğe bağlı testler <span class="count-badge">${optionals.length}</span></h3>
          <p class="hint">İstersen çöz. Öğretmenin kendini denemen için gönderdi.</p>
          <ul class="task-list">${optionals.map(row).join('')}</ul>
        </section>` : ''}
      </div>
      <aside class="home-side" aria-label="Özet ve kısa yollar">
        <section class="shelf" aria-labelledby="g-shelf">
          <h3 id="g-shelf">Rafın</h3>
          <p class="shelf-say">${groups.done.length} ödevi bitirdin${queue.length ? `, ${queue.length} ödev bekliyor` : ''}.</p>
          <div class="shelf-row" aria-hidden="true">${groups.done.slice(0, 12).map((_, k) => `<i class="b${k % 4}" style="--k:${k}"></i>`).join('')}${queue.slice(0, 6).map(() => '<i class="slot"></i>').join('')}</div>
        </section>
        <section class="kdoors" aria-labelledby="g-doors">
          <h3 id="g-doors">Bugün keşfet</h3>
          <a class="kdoor" href="/minik/?rol=ogrenci"><span class="kdoor-ic"><img width="44" height="44" src="/img/pets/pati.webp" alt=""></span><span class="kdoor-t">Minik Denk</span><span class="kdoor-h">4–6 yaş için sesli oyunlar</span></a>
          <button type="button" class="kdoor" data-oer aria-haspopup="dialog"><span class="kdoor-ic">${icon('book',26)}</span><span class="kdoor-t">Açık Kütüphane</span><span class="kdoor-h">Oku, dinle veya indir</span></button>
          <button type="button" class="kdoor" data-ask aria-haspopup="dialog"><span class="kdoor-ic">${icon('help',26)}</span><span class="kdoor-t">Ders yardımcısı</span><span class="kdoor-h">Sesli veya yazılı soru sor</span></button>
          ${door('#gelecek','flag','Geleceğimi keşfediyorum','8 meslek ve uygulamalı görevler')}
          ${door('#kesfet', 'book', 'Keşfet', 'Dil kartları ve meslekler')}
          <a class="kdoor" href="/kriz.html?rol=ogrenci" data-crisis><span class="kdoor-ic">${icon('book',26)}</span><span class="kdoor-t">Kriz modu</span><span class="kdoor-h">Kısa dersler ve telafi planı</span></a>
          <button class="kdoor" type="button" data-bag aria-haspopup="dialog"><span class="kdoor-ic">${icon('wifi',26)}</span><span class="kdoor-t">Eğitim çantam</span><span class="kdoor-h">İndir, internetsiz çalış</span></button>
          <button class="kdoor" type="button" data-equal="student"><span class="kdoor-ic">${icon('sound',26)}</span><span class="kdoor-t">Yapay zekâ ile eşit erişim</span><span class="kdoor-h">Sadeleştir, dinle veya kaydet</span></button>
        </section>
        ${groups.done.length ? `<details class="completed" id="completed" ${completedOpen ? 'open' : ''}><summary>Bitirdiklerim (${groups.done.length})</summary>
          <ul class="task-list">${groups.done.map(row).join('')}</ul></details>` : ''}
      </aside>
    </div>`;
  paintHome();
  supportData = support;
  if (wasFocusIn) s.querySelector(`a[href="${CSS.escape(wasFocusIn)}"]`)?.focus();
}

/* ---------------- Destek kutusu (farklılaştırılmış etkinlikler + kademeli kontrol sorusu) ---------------- */
let supportData = [];
const ctrlAns = {}; // kontrol sorusu taslak cevapları (yeniden çizimde kaybolmasın)
function interventionBody(it) {
  const p = it.payload || {};
  if (it.interventionType === 'comparison' && p.table) {
    const tb = p.table;
    return `<table class="sup-table">
      ${tb.caption ? `<caption class="visually-hidden">${esc(tb.caption)}</caption>` : ''}
      <thead><tr>${(tb.headers || []).map((h, i) => (i === 0 ? '<td></td>' : `<th scope="col">${esc(h)}</th>`)).join('')}</tr></thead>
      <tbody>${(tb.rows || []).map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody>
    </table>`;
  }
  if (it.interventionType === 'keywords' && Array.isArray(p.keywords)) {
    return `<div class="sup-keywords">${p.keywords.map((kw) => `<div class="sup-kw"><strong>${esc(kw.word)}</strong><span>${esc(kw.meaning)}</span></div>`).join('')}</div>`;
  }
  if (it.interventionType === 'chain' && Array.isArray(p.chain)) {
    return `<ol class="sup-chain" aria-label="Kavram zinciri">${p.chain.map((n, i) => `${i > 0 ? '<li class="ch-arrow" aria-hidden="true">→</li>' : ''}<li class="ch-node"><strong>${esc(n.step)}</strong><small>${esc(n.sub || '')}</small></li>`).join('')}</ol>`;
  }
  if (it.interventionType === 'static_review' && Array.isArray(p.steps)) {
    return `<ol class="sup-static-steps">${p.steps.map((s) => `<li><strong>${esc(s.title)}:</strong> ${esc(s.text)}</li>`).join('')}</ol>`;
  }
  return '';
}

function supportItem(it) {
  if (it.kind === 'control') {
    if (it.lockedByNoteId && !it.done) return ''; // Önce destek etkinliğini inceleyip "Hazırım" deyince açılır
    const q = it.question || {};
    if (it.done) {
      const ok = it.result === 'correct';
      return `<li class="support-item is-done">
        <p class="sup-kind">${icon('flag', 18)}<span>Kontrol sorusu</span></p>
        <p class="q-text">${esc(q.text)}</p>
        <p>${resultTag(it.result || 'blank')}</p>
        <p class="lesson-body">${ok ? 'Süper! Bu soruyu tamamen kendi başına çözdün. Öğretmenin de görecek.' : T('Cevabın kaydedildi. Bu konuya öğretmeninle birlikte bir kez daha bakacaksınız.', 'Sorun değil. Öğretmenin yardım edecek.')}</p>
        ${!ok ? reviewBody({ ...q, given: it.myAnswer, answer: it.answer, result: it.result }) : ''}
      </li>`;
    }
    return `<li class="support-item">
      <p class="sup-kind">${icon('flag', 18)}<span>${esc(it.text || 'Kontrol sorusu (ipucusuz)')}</span></p>
      <p class="hint">${T('Bu soruyu ipucu olmadan, kendi başına çöz. Bir kez cevaplayabilirsin.', 'Kendin çöz. Bir kez cevap verirsin.')}</p>
      <form class="q-list" data-ctrl="${esc(it.id)}" novalidate>
        ${qField({ ...q, id: it.id }, 'Kontrol sorusu', 0, ctrlAns[it.id] || {})}
        <div><button type="submit" class="btn btn-primary">Cevabı gönder</button></div>
        <p class="form-err" role="alert"></p>
      </form>
    </li>`;
  }
  // Yapay zekâ bazen kendisine verilen talimatı geri yazıyordu ("Soru: … Olası neden: … Destek notu: …").
  // Böyle kayıtlı eski metinler öğrenciye gösterilmez; adımlar zaten aşağıda.
  const noteText = /(^|\s)(Olası neden|Destek notu)\s*:/i.test(it.text || '') ? '' : (it.text || '');
  const srcNote = it.source === 'ai' ? 'Öğretmenin onayladı, yapay zekâ sana göre uyarladı' : 'Öğretmenin senin için seçti';
  return `<li class="support-item ${it.done ? 'is-done' : ''}">
    <p class="sup-kind">${icon('note', 18)}<span>${esc(it.title || 'Öğretmeninden destek')}</span><span class="dev-code">${esc(srcNote)}</span><span class="muted">· ${esc(fmtDate(it.createdAt))}</span></p>
    ${noteText ? `<p class="lesson-body">${markGlossary(noteText)}</p>` : ''}
    ${interventionBody(it)}
    ${listenBtn(noteText || (it.title || ''), 'Açıklamayı dinle')}
    ${it.done
      ? `<p class="st st-done">${icon('check', 18)}<span>Tamamlandı</span></p>`
      : `<div style="display:flex;flex-wrap:wrap;gap:var(--s3);align-items:center">
          <button type="button" class="btn ${it.hasPairedControl ? 'btn-primary' : 'btn-secondary'}" data-sup-read="${esc(it.id)}">${it.hasPairedControl ? 'Hazırım, kontrol sorusuna geç' : 'Okudum'}</button>
          ${it.hasPairedControl ? '<span class="hint">İstediğin kadar incele. Hazır olduğunda ipucusuz kontrol sorusu açılacak.</span>' : ''}
        </div>`}
  </li>`;
}
function supportBox(items) {
  if (!items.length) return '';
  const open = items.filter((x) => !x.done && !(x.kind === 'control' && x.lockedByNoteId));
  const done = items.filter((x) => x.done);
  return `<section class="support-box" aria-labelledby="sup-h">
    <h3 id="sup-h">${icon('heart', 22)}<span>Öğretmeninden sana özel</span> ${open.length ? `<span class="count-badge">${open.length}</span>` : ''}</h3>
    <p class="hint">Puanına katılmaz.</p>
    ${open.length ? `<ul class="support-list">${open.map(supportItem).join('')}</ul>` : '<p class="muted">Yeni destek etkinliği yok.</p>'}
    ${done.length ? `<details class="sup-done"><summary>${icon('chevron')}Tamamlananlar (${done.length})</summary><ul class="support-list">${done.map(supportItem).join('')}</ul></details>` : ''}
  </section>`;
}

// Destek: "Okudum" ve kontrol sorusu cevabı
function wireSupport() {
  const s = st();
  s.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-sup-read]');
    if (!b) return;
    b.disabled = true;
    const r = await call(`/api/student/support/${encodeURIComponent(b.dataset.supRead)}/answer`, { method: 'POST', body: {} });
    if (r && r.status === 200) {
      const it = supportData.find((x) => x.id === b.dataset.supRead);
      toast(it?.hasPairedControl ? 'Kontrol sorusu açıldı. Kendi başına deneyebilirsin.' : 'Not okundu olarak işaretlendi.');
      await renderList(true);
      $('sup-h')?.setAttribute('tabindex', '-1');
      $('sup-h')?.focus();
    } else { b.disabled = false; if (r) toast(r.data?.message || 'Kaydedilemedi. Tekrar dene.'); }
  });
  s.addEventListener('change', (e) => {
    const form = e.target.closest('form[data-ctrl]');
    if (!form) return;
    const id = form.dataset.ctrl;
    const f = e.target.closest('fieldset[data-qid]');
    const a = ctrlAns[id] || (ctrlAns[id] = {});
    readInto(a, f, e.target, { ...supportData.find((x) => x.id === id)?.question, id });
  });
  s.addEventListener('input', (e) => {
    const form = e.target.closest('form[data-ctrl]');
    if (!form || !e.target.matches('textarea[data-open], input[data-fill]')) return;
    const a = ctrlAns[form.dataset.ctrl] || (ctrlAns[form.dataset.ctrl] = {});
    a[e.target.closest('fieldset').dataset.qid] = e.target.value;
  });
  s.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-ctrl]');
    if (!form) return;
    e.preventDefault();
    const id = form.dataset.ctrl;
    const it = supportData.find((x) => x.id === id);
    const q = { ...(it?.question || {}), id };
    const a = ctrlAns[id] || {};
    const answer = outAnswer(q, a[q.id]);
    if (answer === null) {
      const ok = await confirmBox({ title: 'Cevap boş', body: '<p>Boş olarak gönderilsin mi? Bir kez gönderebilirsin.</p>', ok: 'Boş gönder', cancel: 'Soruya dön' });
      if (!ok) return;
    }
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    const r = await call(`/api/student/support/${encodeURIComponent(id)}/answer`, { method: 'POST', body: { answer } });
    if (!r) { btn.disabled = false; return; }
    if (r.status === 200 || r.data?.error === 'already_answered') {
      delete ctrlAns[id];
      toast(r.data?.result === 'correct' ? 'Cevabın kaydedildi. Kendi başına çözdün.' : 'Cevabın kaydedildi.');
      await renderList(true);
      $('sup-h')?.setAttribute('tabindex', '-1');
      $('sup-h')?.focus();
      return;
    }
    btn.disabled = false;
    form.querySelector('.form-err').textContent = r.data?.message || 'Gönderilemedi. Tekrar dene.';
  });
}
// bir fieldset değişikliğini cevap nesnesine yaz (ödev, kontrol ve canlı soru ortak)
function readInto(ans, f, target, q) {
  if (!f) return;
  const qid = f.dataset.qid;
  const t = f.dataset.type;
  if (t === 'match') {
    const cur = { ...(ans[qid] && typeof ans[qid] === 'object' ? ans[qid] : {}) };
    if (target.value) cur[target.dataset.left] = target.value; else delete cur[target.dataset.left];
    ans[qid] = cur;
    refreshMatch(f, q, cur);
  } else if (t === 'order') {
    const n = (q?.items || []).length;
    const cur = Array.isArray(ans[qid]) && ans[qid].length === n ? ans[qid].slice() : Array(n).fill('');
    cur[Number(target.dataset.pos)] = target.value || '';
    ans[qid] = cur;
    refreshOrder(f, q, cur);
  } else if (t === 'open' || t === 'fill') {
    ans[qid] = target.value;
  } else if (target.value === 'blank') ans[qid] = null;
  else if (t === 'tf') ans[qid] = target.value === 'true';
  else ans[qid] = Number(target.value);
}

/* ---------------- ödev çöz ---------------- */
// Cevap biçimi (localStorage es_ans_<who>_<id> ile aynı): mc → index|null, tf → true|false|null,
// match → {leftId: rightId}, open → metin|null
// Metin içinde sözlük terimleri geçiyorsa tıklanabilir düğmeye çevir (yalnız ilk geçiş)
function markGlossary(text) {
  const html=markTurkish(text)
  return text?`<span class="db-original" lang="tr" dir="ltr" data-skip-lang>${html}</span><span class="db-local" hidden data-label="${esc(text)}"></span>`:html
}
function markTurkish(text) {
  let html = esc(text);
  if (!gloss.length || !text) return html;
  const terms = [...gloss].sort((a, b) => b.term.length - a.term.length);
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}>])(${terms.map((g) => escRe(g.term)).join('|')})(\\p{L}*)`, 'giu');
  const used = new Set();
  return html.replace(re, (full, root) => {
    const g = gloss.find((x) => x.term.toLocaleLowerCase('tr') === root.toLocaleLowerCase('tr'));
    if (!g || used.has(g.term)) return full;
    used.add(g.term);
    return `<button type="button" class="inline-term" data-gl-term="${esc(g.term)}" aria-label="${esc(full)}: sözlükte aç">${full}</button>`;
  });
}
const legend = (q, i, total) => `<legend><span class="q-count">${total ? `Soru ${i + 1} / ${total}` : esc(i)} ${curriculumTag(q)}</span><span class="q-text">${markGlossary(q.text)}</span></legend><div class="say-row">${listenBtn(sayText(q), 'Dinle')}${voiceBtn(qType(q))}</div>`;
// sesli okuma metni: soru + seçenekler
function sayText(q) {
  const t = qType(q);
  let x = q.text || '';
  if (t === 'mc') x += '. ' + (q.options || []).map((o, k) => `${LETTERS[k]}: ${o}`).join('. ');
  if (t === 'tf') x += '. Doğru mu, yanlış mı?';
  if (t === 'fill') x += '. Boşluğa gelecek kelimeyi yaz.';
  if (t === 'match') x += '. Eşleştir: ' + (q.left || []).map((l) => l.text).join(', ') + '. Seçenekler: ' + (q.right || []).map((r) => r.text).join(', ');
  if (t === 'order') x += '. Sırala: ' + (q.items || []).map((it) => it.text).join(', ');
  return x;
}
const blankOpt = (name, on) => `<label class="q-opt q-blank"><input type="radio" name="${name}" value="blank" ${on ? 'checked' : ''}><span class="q-letter" aria-hidden="true">${icon('blank', 22)}</span><span>Boş bırak</span></label>`;

function matchSelects(q, given) {
  const used = new Map(); // rightId → leftId
  Object.entries(given || {}).forEach(([l, r]) => { if (r) used.set(r, l); });
  return (q.left || []).map((l, n) => {
    const sid = `m-${esc(q.id)}-${n}`;
    const cur = given?.[l.id] || '';
    return `<li class="match-row ${cur ? 'is-set' : ''}">
      <label for="${sid}">${esc(l.text)}</label>
      <select class="input" id="${sid}" data-left="${esc(l.id)}">
        <option value="">Seç…</option>
        ${(q.right || []).map((r) => {
          const by = used.get(r.id);
          return `<option value="${esc(r.id)}" ${cur === r.id ? 'selected' : ''}>${esc(r.text)}${by && by !== l.id ? ' (kullanıldı)' : ''}</option>`;
        }).join('')}
      </select>
    </li>`;
  }).join('');
}

function orderSelects(q, given) {
  const items = q.items || [];
  const curArr = Array.isArray(given) && given.length === items.length ? given : Array(items.length).fill('');
  const used = new Map();
  curArr.forEach((id, pos) => { if (id) used.set(id, pos); });
  return items.map((_, pos) => {
    const sid = `o-${esc(q.id)}-${pos}`;
    const cur = curArr[pos] || '';
    return `<li class="match-row ${cur ? 'is-set' : ''}">
      <label for="${sid}">${pos + 1}. sıra</label>
      <select class="input" id="${sid}" data-pos="${pos}">
        <option value="">Seç…</option>
        ${items.map((it) => {
          const by = used.get(it.id);
          return `<option value="${esc(it.id)}" ${cur === it.id ? 'selected' : ''}>${esc(it.text)}${by !== undefined && by !== pos ? ' (kullanıldı)' : ''}</option>`;
        }).join('')}
      </select>
    </li>`;
  }).join('');
}

function qField(q, i, total, ans) {
  const name = `q-${esc(q.id)}`;
  const val = ans[q.id];
  const t = qType(q);
  const head = `<fieldset class="q" data-qid="${esc(q.id)}" data-type="${t}">${legend(q, i, total)}`;
  if (t === 'tf') {
    return `${head}<div class="q-opts">
      <label class="q-opt"><input type="radio" name="${name}" value="true" ${val === true ? 'checked' : ''}><span class="q-letter" aria-hidden="true">D</span><span>Doğru</span></label>
      <label class="q-opt"><input type="radio" name="${name}" value="false" ${val === false ? 'checked' : ''}><span class="q-letter" aria-hidden="true">Y</span><span>Yanlış</span></label>
      ${blankOpt(name, val === null)}
    </div></fieldset>`;
  }
  if (t === 'fill') {
    const txt = typeof val === 'string' ? val : '';
    return `${head}<div class="field open-field">
      <label for="${name}-f">Boşluğa gelecek cevap</label>
      <input class="input" type="text" id="${name}-f" maxlength="200" data-fill value="${esc(txt)}" autocomplete="off" aria-describedby="${name}-fh">
      <span class="hint" id="${name}-fh">Kısa cevabını yaz. Bilmiyorsan boş bırakabilirsin.</span>
    </div></fieldset>`;
  }
  if (t === 'match') {
    const g = val && typeof val === 'object' ? val : {};
    return `${head}<p class="hint">Soldaki her madde için sağdan eşini seç. Bilmediğini “Seç…” olarak bırakabilirsin.</p>
      <ul class="match-list">${matchSelects(q, g)}</ul>
      <div class="match-tools"><button type="button" class="btn btn-quiet" data-clear>Temizle<span class="visually-hidden">: soru ${i + 1}</span></button></div>
    </fieldset>`;
  }
  if (t === 'order') {
    const g = Array.isArray(val) ? val : [];
    return `${head}<p class="hint">Öğeleri doğru sırayla 1’den başlayarak seç. Bilmediğini “Seç…” olarak bırakabilirsin.</p>
      <ul class="match-list">${orderSelects(q, g)}</ul>
      <div class="match-tools"><button type="button" class="btn btn-quiet" data-clear>Temizle<span class="visually-hidden">: soru ${i + 1}</span></button></div>
    </fieldset>`;
  }
  if (t === 'open') {
    const max = Number(q.maxLen) || 1000;
    const txt = typeof val === 'string' ? val : '';
    return `${head}<div class="field open-field">
      <label for="${name}-t">Cevabın</label>
      <textarea class="input textarea" id="${name}-t" rows="5" maxlength="${max}" data-open aria-describedby="${name}-h ${name}-c">${esc(txt)}</textarea>
      <span class="hint" id="${name}-h">Bilmiyorsan boş bırakabilirsin.</span>
      <span class="hint char-count" id="${name}-c" aria-live="polite">${txt.length} / ${max}</span>
    </div></fieldset>`;
  }
  return `${head}<div class="q-opts">
      ${(q.options || []).map((o, k) => `<label class="q-opt"><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''}><span class="q-letter" aria-hidden="true">${LETTERS[k]}</span><span>${esc(o)}</span></label>`).join('')}
      ${blankOpt(name, val === null)}
    </div>
  </fieldset>`;
}

// Bir sorunun cevabı var mı?
function hasAnswer(q, v) {
  const t = qType(q);
  if (t === 'tf') return typeof v === 'boolean';
  if (t === 'match') return !!v && typeof v === 'object' && Object.values(v).some(Boolean);
  if (t === 'order') return Array.isArray(v) && v.some(Boolean);
  if (t === 'open' || t === 'fill') return typeof v === 'string' && v.trim().length > 0;
  return typeof v === 'number';
}
function counts(qs, ans) {
  let a = 0; let b = 0; let part = 0;
  qs.forEach((q) => {
    if (hasAnswer(q, ans[q.id])) {
      a++;
      if (qType(q) === 'match' && Object.values(ans[q.id]).filter(Boolean).length < (q.left || []).length) part++;
      if (qType(q) === 'order' && ans[q.id].filter(Boolean).length < (q.items || []).length) part++;
    } else b++;
  });
  return { answered: a, blank: b, partMatch: part };
}
// Sunucuya giden cevap: boşlar null
function outAnswer(q, v) {
  if (!hasAnswer(q, v)) return null;
  const t = qType(q);
  if (t === 'match') return Object.fromEntries(Object.entries(v).filter(([, r]) => r));
  if (t === 'order') return v.map((x) => x || null);
  if (t === 'open' || t === 'fill') return v.trim();
  return v;
}

async function renderSolve(id) {
  destroyDiagram();
  busy = true;
  const r = await call(`/api/student/contents/${encodeURIComponent(id)}`);
  busy = false;
  if (!r) return;
  setStatus(true);
  if (r.status === 404) return failBox('Bu ödev artık yok', 'Öğretmenin geri çekmiş olabilir. Ödevlerim listesine dön.');
  if (r.status !== 200) return failBox('Ödev açılamadı', r.data?.message || 'Biraz sonra tekrar dene.');
  const c = r.data;
  if (c.type === 'video') { location.replace(`#video/${encodeURIComponent(id)}`); return; }
  await prepGlossary(c);
  if ($('main').classList.contains('class-closed')) return;
  if (c.status === 'done' || c.result) return renderResult(c);
  lastMode = `solve:${id}`;
  const qs = c.questions || [];
  const ans = loadAns(id);
  const s = st();
  s.className = 'stage solve';
  s.innerHTML = `<p><a class="back-link" href="#">${icon('arrowLeft')}Ödevlerim</a></p>
    <div class="solve-head">
      <h2 id="stage-h" tabindex="-1">${esc(c.title)}</h2>
      ${c.topic ? `<p class="muted">${esc(c.topic)}</p>` : ''}
      <p class="lesson-body">${T('Bilmediğin soruyu <strong>Boş bırak</strong> ile geçebilirsin. Cevapların bu tablette saklanır; teslim edene kadar değiştirebilirsin.', 'Bilmiyorsan <strong>Boş bırak</strong>. Teslim edene kadar değiştirebilirsin.')}</p>
      ${glossaryBtn()}
    </div>
    <form id="solve" class="q-list" novalidate>
      ${qs.map((q, i) => qField(q, i, qs.length, ans)).join('')}
      <div class="solve-foot">
        <p id="solve-count" class="solve-count"></p>
        <button type="submit" class="btn btn-primary btn-block">Teslim et</button>
      </div>
    </form>`;
  s.querySelector('h2').focus();
  const glRow = s.querySelector('.gl-open-row');
  if (glRow) glRow.hidden = !gloss.length;
  const form = s.querySelector('#solve');
  wireVoiceAnswer(form);
  const upd = () => {
    if (!form.isConnected || !$('solve-count')) return;
    const k = counts(qs, ans);
    $('solve-count').textContent = `${qs.length} sorudan ${k.answered} tanesini cevapladın${k.blank ? `, ${k.blank} tanesi boş` : ''}.`;
  };
  upd();
  form.addEventListener('change', (e) => {
    const f = e.target.closest('fieldset[data-qid]');
    if (!f) return;
    const qid = f.dataset.qid;
    const t = f.dataset.type;
    if (t === 'match') {
      const cur = { ...(ans[qid] && typeof ans[qid] === 'object' ? ans[qid] : {}) };
      if (e.target.value) cur[e.target.dataset.left] = e.target.value; else delete cur[e.target.dataset.left];
      ans[qid] = cur;
      refreshMatch(f, qs.find((q) => q.id === qid), cur);
    } else if (t === 'order') {
      const q = qs.find((x) => x.id === qid);
      const n = (q?.items || []).length;
      const cur = Array.isArray(ans[qid]) && ans[qid].length === n ? ans[qid].slice() : Array(n).fill('');
      cur[Number(e.target.dataset.pos)] = e.target.value || '';
      ans[qid] = cur;
      refreshOrder(f, q, cur);
    } else if (t === 'open' || t === 'fill') {
      return;
    } else if (e.target.value === 'blank') ans[qid] = null;
    else if (t === 'tf') ans[qid] = e.target.value === 'true';
    else ans[qid] = Number(e.target.value);
    storeAns(id, ans);
    upd();
  });
  // açık uçlu ve boşluk doldurma: her tuşta kaydet
  const timers = {};
  form.addEventListener('input', (e) => {
    if (!e.target.matches('textarea[data-open], input[data-fill]')) return;
    const f = e.target.closest('fieldset[data-qid]');
    const qid = f.dataset.qid;
    ans[qid] = e.target.value;
    storeAns(id, ans);
    clearTimeout(timers[qid]);
    timers[qid] = setTimeout(() => {
      const cc = f.querySelector('.char-count');
      if (cc) cc.textContent = `${e.target.value.length} / ${e.target.maxLength}`;
      upd();
    }, 400);
  });
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-clear]');
    if (!b) return;
    const f = b.closest('fieldset[data-qid]');
    const q = qs.find((x) => x.id === f.dataset.qid);
    if (f.dataset.type === 'order') {
      const empty = Array((q?.items || []).length).fill('');
      ans[f.dataset.qid] = empty;
      storeAns(id, ans);
      refreshOrder(f, q, empty);
    } else {
      ans[f.dataset.qid] = {};
      storeAns(id, ans);
      refreshMatch(f, q, {});
    }
    upd();
    f.querySelector('select')?.focus();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const k = counts(qs, ans);
    const ok = await confirmBox({
      title: k.blank ? `${k.blank} soru boş. Yine de teslim edilsin mi?` : 'Ödevi teslim et',
      body: `<p>${k.blank ? `${qs.length} sorudan ${k.answered} tanesini cevapladın.` : `${qs.length} sorunun hepsini cevapladın.`}</p>${k.partMatch ? `<p>${k.partMatch} eşleştirme sorusunda eşi seçilmemiş madde var.</p>` : ''}<p>Teslim ettikten sonra cevaplarını değiştiremezsin.</p>`,
      ok: 'Teslim et', cancel: k.blank ? 'Sorulara dön' : 'Vazgeç',
    });
    if (!ok) return;
    const answers = {};
    qs.forEach((q) => { const value=outAnswer(q,ans[q.id]); answers[q.id]=qType(q)==='fill'?normalizeFill(q,value):value; });
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Teslim ediliyor…';
    const res = await call(`/api/student/contents/${encodeURIComponent(id)}/submit`, { method: 'POST', body: { answers } });
    if (!res) { btn.disabled = false; btn.textContent = 'Teslim et'; return; }
    if (res.queued) {
      toast('Çevrimdışı teslim kuyruğa alındı. Bağlantı geri gelince otomatik eşitlenecek.');
      setConnPill(false);
      location.hash = '#';
      return;
    }
    if (res.status === 200 || (res.status === 409 && res.data?.error === 'already_submitted')) {
      dropAns(id);
      const again = await call(`/api/student/contents/${encodeURIComponent(id)}`);
      if (again && again.status === 200) return renderResult(again.data, true);
      return renderResult({ ...c, result: res.data, questions: [] }, true);
    }
    btn.disabled = false;
    btn.textContent = 'Teslim et';
    $('solve-count').textContent = res.data?.message || 'Teslim edilemedi. Tekrar dene.';
  });
}

function refreshMatch(f, q, given) {
  if (!q) return;
  const focusId = f.contains(document.activeElement) ? document.activeElement.id : null;
  // seçenekleri yerinde güncelle: odak ve ekran okuyucu konumu kaybolmasın
  const used = new Map();
  Object.entries(given).forEach(([l, r]) => { if (r) used.set(r, l); });
  f.querySelectorAll('select[data-left]').forEach((sel) => {
    const l = sel.dataset.left;
    sel.value = given[l] || '';
    sel.closest('.match-row').classList.toggle('is-set', !!given[l]);
    [...sel.options].forEach((o) => {
      if (!o.value) return;
      const r = (q.right || []).find((x) => x.id === o.value);
      const by = used.get(o.value);
      o.textContent = `${r ? r.text : o.value}${by && by !== l ? ' (kullanıldı)' : ''}`;
    });
  });
  if (focusId) document.getElementById(focusId)?.focus();
}

function refreshOrder(f, q, given) {
  if (!q) return;
  const focusId = f.contains(document.activeElement) ? document.activeElement.id : null;
  const used = new Map();
  (given || []).forEach((id, pos) => { if (id) used.set(id, pos); });
  f.querySelectorAll('select[data-pos]').forEach((sel) => {
    const pos = Number(sel.dataset.pos);
    const val = given[pos] || '';
    sel.value = val;
    sel.closest('.match-row').classList.toggle('is-set', !!val);
    [...sel.options].forEach((o) => {
      if (!o.value) return;
      const it = (q.items || []).find((x) => x.id === o.value);
      const by = used.get(o.value);
      o.textContent = `${it ? it.text : o.value}${by !== undefined && by !== pos ? ' (kullanıldı)' : ''}`;
    });
  });
  if (focusId) document.getElementById(focusId)?.focus();
}

function reviewBody(q) {
  const t = qType(q);
  const exp = q.explanation ? `<p class="hint q-exp"><strong>Açıklama:</strong> ${markGlossary(q.explanation)}</p>` : '';
  if (t === 'match') {
    const rows = matchRows(q);
    return `<ul class="match-review">${rows.map((r) => `<li>
      <span class="mr-pair"><span class="mr-left">${esc(r.left)}:</span><span class="visually-hidden">senin seçimin</span><strong>${r.givenRight != null ? esc(r.givenRight) : 'Boş bıraktın'}</strong></span>
      ${resultTag(r.givenRight == null ? 'blank' : r.ok ? 'correct' : 'wrong')}
      ${!r.ok && r.correctRight != null ? `<span class="mr-fix">Doğrusu: ${esc(r.correctRight)}</span>` : ''}
    </li>`).join('')}</ul>${exp}`;
  }
  if (t === 'order') {
    const ans = Array.isArray(q.answer) ? q.answer : (Array.isArray(q.correctOrder) ? q.correctOrder : []);
    const giv = Array.isArray(q.given) ? q.given : null;
    return `<dl class="review-dl">
      <div><dt>Senin sıran</dt><dd>${giv ? esc(giv.map((x, i) => `${i + 1}. ${x ?? 'Boş'}`).join(' → ')) : 'Boş bıraktın'}</dd></div>
      ${q.result !== 'correct' && ans.length ? `<div><dt>Doğru sıra</dt><dd>${esc(ans.map((x, i) => `${i + 1}. ${x}`).join(' → '))}</dd></div>` : ''}
    </dl>${exp}`;
  }
  if (t === 'fill') {
    const txt = typeof q.given === 'string' && q.given.trim() ? q.given : 'Boş bıraktın';
    return `<dl class="review-dl">
      <div><dt>Senin cevabın</dt><dd>${esc(txt)}</dd></div>
      ${q.result !== 'correct' && q.answer ? `<div><dt>Doğru cevap</dt><dd>${esc(q.answer)}</dd></div>` : ''}
    </dl>${exp}`;
  }
  if (t === 'open') {
    const txt = typeof q.given === 'string' && q.given.trim() ? q.given : null;
    const fb = q.teacherFeedback || q.feedback;
    return `<dl class="review-dl">
      <div><dt>Senin cevabın</dt>${txt ? `<dd class="answer-text">${esc(txt)}</dd>` : '<dd>Boş bıraktın</dd>'}</div>
    </dl>
    ${q.result === 'pending' ? '<p class="muted">Öğretmeninin değerlendirmesi bekleniyor.</p>' : ''}
    ${fb ? `<dl class="review-dl"><div><dt>Öğretmeninin notu</dt><dd>${esc(fb)}</dd></div></dl>` : ''}${exp}`;
  }
  let given; let right;
  if (t === 'tf') {
    given = typeof q.given === 'boolean' ? tfText(q.given) : 'Boş bıraktın';
    right = typeof q.answer === 'boolean' ? tfText(q.answer) : '';
  } else {
    given = typeof q.given === 'number' ? `${LETTERS[q.given]}) ${q.options?.[q.given] ?? ''}` : 'Boş bıraktın';
    right = typeof q.answer === 'number' ? `${LETTERS[q.answer]}) ${q.options?.[q.answer] ?? ''}` : '';
  }
  return `<dl class="review-dl">
    <div><dt>Senin cevabın</dt><dd>${esc(given)}</dd></div>
    ${q.result !== 'correct' && right ? `<div><dt>Doğru cevap</dt><dd>${esc(right)}</dd></div>` : ''}
  </dl>${exp}`;
}

function renderResult(c, fresh) {
  lastMode = `result:${c.id}`;
  const res = c.result || {};
  const reasons = res.reasons || {};
  const pq = Object.fromEntries((res.perQuestion || []).map((p) => [p.qid, p]));
  const qs = (c.questions || []).map((q) => ({ ...q, ...(pq[q.id] || {}) }));
  const n = (k) => res[k] ?? qs.filter((q) => q.result === k).length;
  const correct = n('correct'); const wrong = n('wrong'); const blank = n('blank');
  const partial = n('partial'); const pending = n('pending');
  const total = correct + wrong + blank + partial + pending || qs.length;
  const parts = [`<strong>${correct} doğru</strong>`];
  if (partial) parts.push(`${partial} kısmen`);
  parts.push(`${wrong} yanlış`, `${blank} boş`);
  const s = st();
  s.className = 'stage solve';
  s.innerHTML = `<p><a class="back-link" href="#">${icon('arrowLeft')}Ödevlerim</a></p>
    <div class="solve-head">
      <h2 id="stage-h" tabindex="-1">${fresh ? 'Teslim edildi' : esc(c.title)}</h2>
      <p class="muted">${fresh ? esc(c.title) : 'Bu ödevi teslim ettin.'}</p>
      <p class="result-line">${total} sorudan ${parts.join(', ')}.</p>
      ${wrong||blank||partial?'<a href="#mentor" class="btn btn-primary">Yanlışlarıma göre çalış</a>':''}
      ${pending ? `<p class="lesson-body">${pending} açık uçlu cevabın öğretmenin değerlendirmesini bekliyor.</p>` : ''}
      ${wrong || blank || partial ? `<p class="lesson-body">${T('Yanlış ve boş soruların doğru cevaplarını aşağıda görebilirsin. İstersen her biri için nedenini seç; öğretmenin sana daha iyi yardım eder.', 'Doğru cevaplar aşağıda. İstersen nedenini seç.')}</p>` : ''}
      ${c.enrichment && !wrong && !blank && !partial && !pending ? `<section class="enrichment" aria-labelledby="enr-h">
        <h3 id="enr-h">${esc(c.enrichment.title || 'Biliyor muydun?')}</h3>
        <p>${markGlossary(c.enrichment.text || '')}</p>
        ${c.enrichment.question ? `<p><strong>Düşün:</strong> ${esc(c.enrichment.question)}</p>` : ''}
      </section>` : ''}
      ${glossaryBtn()}
    </div>
    ${qs.length ? `<ol class="review">${qs.map((q, i) => `<li class="review-item">
        <p class="q-count">Soru ${i + 1} ${curriculumTag(q)}</p>
        <p class="q-text">${markGlossary(q.text)}</p>
        <p>${resultTag(q.result)}</p>
        ${listenBtn(sayText(q), 'Dinle')}
        ${reviewBody(q)}
        ${reasonPicker(c.id, q, reasons[q.id] ?? q.reason ?? null)}
      </li>`).join('')}</ol>` : ''}
    <p><a class="btn btn-secondary" href="#">Ödevlerime dön</a></p>`;
  s.querySelector('h2').focus();
  const glRow = s.querySelector('.gl-open-row');
  if (glRow) glRow.hidden = !gloss.length;
  if (!gloss.length) prepGlossary(c);
}

/* ---------------- Yanlışın nedeni (isteğe bağlı, değiştirilebilir) ---------------- */
const REASONS = [
  ['confused', 'Kavramları karıştırdım'], ['misread', 'Soruyu anlamadım'], ['follow', 'Anlatımı / videoyu takip edemedim'],
  ['slip', 'Yanlışlıkla bastım'], ['unsure', 'Emin değildim / tahmin ettim'], ['tech', 'Ses ya da görüntü sorunu vardı'],
  ['reading', 'Okumakta zorlandım'], ['time', 'Vaktim yetmedi'],
];
function reasonPicker(cid, q, cur) {
  const allowed = q.reasonAllowed ?? ['wrong', 'partial', 'blank'].includes(q.result);
  if (!allowed) return '';
  const name = `rs-${esc(q.id)}`;
  return `<fieldset class="reason-pick" data-rqid="${esc(q.id)}" data-cid="${esc(cid)}">
    <legend>${T('Neden olmuş olabilir?', 'Neden?')} <span class="hint">İstersen seç, sonra değiştirebilirsin.</span></legend>
    <div class="reason-opts">${REASONS.map(([k, l]) => `<label class="choice"><input type="radio" name="${name}" value="${k}" ${cur === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <div class="reason-foot"><button type="button" class="btn btn-quiet" data-rclear ${cur ? '' : 'hidden'}>Seçimi kaldır</button>
    <p class="hint reason-msg" role="status">${cur ? 'Kaydedildi.' : ''}</p></div>
  </fieldset>`;
}
async function sendReason(f, code) {
  const qid = f.dataset.rqid;
  const msg = f.querySelector('.reason-msg');
  msg.textContent = 'Kaydediliyor…';
  const r = await call(`/api/student/contents/${encodeURIComponent(f.dataset.cid)}/reasons`, { method: 'POST', body: { reasons: { [qid]: code } } });
  if (r && r.status === 200) {
    msg.textContent = code ? 'Kaydedildi. Öğretmenin görecek.' : 'Seçim kaldırıldı.';
    f.querySelector('[data-rclear]').hidden = !code;
    if (!code) f.querySelectorAll('input').forEach((i) => { i.checked = false; });
  } else msg.textContent = r?.data?.message || 'Kaydedilemedi. Tekrar dene.';
}
function wireReasons() {
  st().addEventListener('change', (e) => {
    const f = e.target.closest('fieldset.reason-pick');
    if (f && e.target.matches('input[type=radio]')) sendReason(f, e.target.value);
  });
  st().addEventListener('click', (e) => {
    const b = e.target.closest('[data-rclear]');
    if (!b) return;
    const f = b.closest('fieldset.reason-pick');
    sendReason(f, null).then(() => f.querySelector('input')?.focus());
  });
}

/* ---------------- Sözlük (TR / EN / AR) ---------------- */
let gloss = [];
const glossaryBtn = () => `<p class="gl-open-row" hidden><button type="button" class="btn btn-secondary" data-gl-open>${icon('book')}Sözlük</button></p>`;
async function prepGlossary(c) {
  const r = await offlineGet(`/api/student/glossary${c.topicId ? `?topicId=${encodeURIComponent(c.topicId)}` : ''}`);
  gloss = r.status === 200 && Array.isArray(r.data) ? r.data : [];
  const row = st().querySelector('.gl-open-row');
  if (row) row.hidden = !gloss.length;
}
function glossaryItem(g) {
  return `<li class="gl-item" data-term="${esc(String(g.term).toLocaleLowerCase('tr'))}">
    <h3>${esc(g.term)}</h3>
    <p>${esc(g.tr)}</p>
    ${g.en ? `<p><span class="gl-lang">İngilizce</span> <span lang="en">${esc(g.en)}</span></p>` : ''}
    ${g.ar ? `<p><span class="gl-lang">Arapça</span> <span class="gl-ar" dir="rtl" lang="ar">${esc(g.ar)}</span></p>` : ''}
    ${listenBtn(`${g.term}. ${g.tr}`, 'Dinle')}
  </li>`;
}
function openGlossary(opener, highlightTerm = '') {
  const hiKey = String(highlightTerm || '').toLocaleLowerCase('tr');
  const d = document.createElement('dialog');
  d.className = 'a11y-dialog gl-drawer';
  d.setAttribute('aria-labelledby', 'gl-title');
  d.innerHTML = `<form method="dialog">
    <header><h2 id="gl-title">Sözlük</h2><button class="icon-btn" value="close" aria-label="Kapat">${icon('close')}</button></header>
    <div class="field"><label for="gl-q">Terim ara</label><input class="input" id="gl-q" type="search" autocomplete="off"></div>
    <ul class="gl-list">${gloss.map(glossaryItem).join('')}</ul>
    <p class="muted" data-gl-none hidden>Bu terim sözlükte yok.</p>
    <p class="gl-note">İngilizce ve Arapça karşılıklar okulda kullanılmadan önce öğretmen tarafından kontrol edilmelidir.</p>
  </form>`;
  document.body.append(d);
  d.querySelector('#gl-q').addEventListener('input', (e) => {
    const v = e.target.value.trim().toLocaleLowerCase('tr');
    let n = 0;
    d.querySelectorAll('.gl-item').forEach((li) => { const on = !v || li.dataset.term.includes(v) || li.textContent.toLocaleLowerCase('tr').includes(v); li.hidden = !on; n += on; });
    d.querySelector('[data-gl-none]').hidden = n > 0;
  });
  d.addEventListener('close', () => { tts.stop(); d.remove(); opener?.focus(); });
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.showModal();
  if (hiKey) {
    const match = [...d.querySelectorAll('.gl-item')].find((li) => li.dataset.term === hiKey);
    if (match) { match.classList.add('is-hi'); match.scrollIntoView({ block: 'center' }); }
  }
  d.querySelector('#gl-q').focus();
}

/* ---------------- video (+ erişilebilir etkileşimli şema, altyazı, sesli betimleme, kalıcı metin) ---------------- */
async function renderVideo(id) {
  destroyDiagram();
  busy = true;
  const r = await call(`/api/student/contents/${encodeURIComponent(id)}`);
  busy = false;
  if (!r) return;
  setStatus(true);
  if (r.status === 404) return failBox('Bu video artık yok', 'Öğretmenin geri çekmiş olabilir. Ödevlerim listesine dön.');
  if (r.status !== 200) return failBox('Video açılamadı', r.data?.message || 'Biraz sonra tekrar dene.');
  const c = r.data;
  if (c.type !== 'video') { location.replace(`#odev/${encodeURIComponent(id)}`); return; }
  await prepGlossary(c);
  lastMode = `video:${id}`;
  const v = c.video || {};
  const steps = Array.isArray(v.steps) ? v.steps : [];
  curVideoData = { id, steps, diagram: v.diagram || null, lastStep: c.lastStep || 0 };
  let src = v.src || v.url || null;
  if (src && !/^(\/|https?:)/.test(src)) src = `/${src}`;
  const watched = c.watched || c.status === 'done' || c.status === 'video_watched';
  const s = st();
  s.className = 'stage solve';
  s.innerHTML = `<p><a class="back-link" href="#">${icon('arrowLeft')}Ödevlerim</a></p>
    <div class="solve-head">
      <h2 id="stage-h" tabindex="-1">${esc(c.title)}</h2>
      ${c.topic ? `<p class="muted">${esc(c.topic)}</p>` : ''}
      ${glossaryBtn()}
    </div>
    ${v.anim ? anlatimPlayer(v.anim) : ''}
    ${src&&document.documentElement.dataset.saver==='on'?'<p class="hint">Düşük veri açık. Video yalnızca oynatınca yüklenir. '+(steps.length||v.note?'Aşağıdaki yazılı anlatımdan da çalışabilirsin.':'Bu video için yazılı anlatım eklenmemiş.')+'</p>':''}
    ${src
      ? `<video class="player" controls preload="${document.documentElement.dataset.saver==='on'?'none':'metadata'}" src="${esc(src)}">Bu tarayıcı videoyu oynatamıyor.</video>`
      : steps.length || v.anim ? '' : `<div class="notice warn">${icon('info')}<div class="notice-body"><strong>Video dosyası henüz yüklenmedi.</strong><span>Öğretmenine haber ver.</span></div></div>`}
    ${steps.length ? '<div id="step-lesson" class="step-lesson"></div>' : ''}
    ${v.note ? `<p class="lesson-body">${esc(v.note)}</p>` : ''}
    ${!src && !steps.length && !v.anim && !watched ? '' : `<div class="watch-foot" id="watch" aria-live="polite">${watched
      ? `<p class="st st-done">${icon('check', 18)}<span>İzledin olarak işaretlendi.</span></p>`
      : '<button type="button" class="btn btn-primary" id="watched">İzledim</button><p class="hint">Videoyu ya da anlatımı bitirince bu düğmeye bas. Öğretmenin tamamladığını görür.</p>'}</div>`}`;
  s.querySelector('h2').focus();
  const glRow = s.querySelector('.gl-open-row');
  if (glRow) glRow.hidden = !gloss.length;

  wireAnlatim(s);
  let lastReportedStep = 0;
  const mountCurDiagram = () => {
    destroyDiagram();
    if (!steps.length || !$('step-lesson')) return;
    activeDiagram = mountStepDiagram($('step-lesson'), {
      steps,
      diagram: v.diagram || null,
      prefs: getPrefs(),
      markGlossary,
      initialStep: Math.max(0, (curVideoData.lastStep || 1) - 1),
      onStep: (step, total) => {
        curVideoData.lastStep = step;
        if (step !== lastReportedStep) {
          lastReportedStep = step;
          api(`/api/student/contents/${encodeURIComponent(id)}/video-progress`, { method: 'POST', body: { step, total } });
        }
      },
    });
  };
  mountCurDiagram();
  curVideoData.remount = mountCurDiagram;

  $('watched')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    const res = await call(`/api/student/contents/${encodeURIComponent(id)}/video-complete`, { method: 'POST' });
    if (res && res.status === 200) {
      $('watch').innerHTML = `<p class="st st-done" tabindex="-1">${icon('check', 18)}<span>İzledin olarak işaretlendi.</span></p><p><a class="btn btn-secondary" href="#">Ödevlerime dön</a></p>`;
      $('watch').querySelector('p').focus();
    } else if (res) {
      e.target.disabled = false;
      e.target.insertAdjacentHTML('afterend', `<p class="form-err">${icon('alert')}<span>${esc(res.data?.message || 'Kaydedilemedi. Tekrar dene.')}</span></p>`);
    }
  });
}

/* ---------------- yönlendirme ---------------- */
function setActiveTab(tab) {
  if (tab === 'mentor' || tab === 'kesfet') tab = 'diger';
  document.querySelectorAll('#stu-tabs a').forEach((a) => {
    if (a.dataset.stab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function route(e) {
  closeVirtualLab();
  if ($('main').classList.contains('class-closed')) return renderClosed();
  const [view, id] = location.hash.replace(/^#/, '').split('/');
  if (view === 'esnek' || view === 'gelecek') { destroyDiagram(); lastMode=view; setStatus(true); setActiveTab('diger'); return future(st(),view,id); }
  if (view === 'dil') { destroyDiagram(); lastMode = 'dil'; setStatus(true); st().className='stage'; setActiveTab('diger'); return bridge(st()); }
  if (view === 'odev' && id) { setActiveTab('odevler'); return renderSolve(decodeURIComponent(id)); }
  if (view === 'video' && id) { setActiveTab('odevler'); return renderVideo(decodeURIComponent(id)); }
  if (view === 'mentor') { destroyDiagram(); lastMode = 'mentor'; setActiveTab('mentor'); return renderMentor(st()); }
  if (view === 'sinav') { destroyDiagram(); lastMode = 'sinav'; setActiveTab('sinav'); return renderExamPrep(st(),id); }
  if (view === 'deney') { destroyDiagram(); lastMode = 'deney'; setActiveTab('deney'); return renderVirtualLab(st(), id ? decodeURIComponent(id) : null); }
  if (view === 'kesfet') { destroyDiagram(); lastMode = 'kesfet'; setActiveTab('kesfet'); return renderExplore(st(), id ? decodeURIComponent(id) : null); }
  if (view === 'diger') { destroyDiagram(); lastMode = 'diger'; setActiveTab('diger'); return renderMore(); }
  setActiveTab('odevler');
  return renderList(true).then(() => { if (e && lastMode === 'list') st().querySelector('h2')?.focus(); });
}

/* ---------------- Duyuru, görülen mesaj, destek sayısı, canlı soru (akış) ---------------- */
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yoksay */ } };
let annKey = '';
function renderAnnouncements(list) {
  const hidden = lsGet(`es_ann_${meNo}`, []);
  const show = (list || []).filter((a) => !hidden.includes(a.id));
  const key = show.map((a) => a.id + a.text).join('|');
  if (key === annKey) return;
  const wasInit = annKey !== '';
  annKey = key;
  $('ann').innerHTML = show.map((a, idx) => `<div class="notice ann ${wasInit && idx === 0 && getPrefs().visualAlerts ? 'is-flash' : ''}" data-ann="${esc(a.id)}">
    ${icon('info')}
    <div class="notice-body"><strong>Öğretmeninden duyuru</strong><span class="ann-text" id="ann-t-${idx}">${esc(a.text)}</span>${a.text.length > 90 ? `<button type="button" class="link-btn ann-more" aria-expanded="false" aria-controls="ann-t-${idx}">Devamını oku</button>` : ''}${listenBtn(`Öğretmeninden duyuru: ${a.text}`, 'Dinle')}</div>
    <button type="button" class="icon-btn" data-ann-close="${esc(a.id)}" aria-label="Duyuruyu kapat">${icon('close')}</button>
  </div>`).join('');
  if (wasInit && show.length && getPrefs().visualAlerts) {
    setTimeout(() => $('ann').querySelectorAll('.is-flash').forEach((x) => x.classList.remove('is-flash')), 4000);
  }
  if (show.length && getPrefs().tts && document.visibilityState === 'visible') tts.speak(`Öğretmeninden duyuru: ${show[0].text}`);
}
function seenNotices(list) {
  const known = lsGet(`es_seen_${meNo}`, []);
  const fresh = (list || []).filter((m) => !known.includes(m.id));
  if (!fresh.length) return;
  lsSet(`es_seen_${meNo}`, [...known, ...fresh.map((m) => m.id)].slice(-40));
  toast('Öğretmenin mesajını gördü.');
  if (getPrefs().tts) tts.speak('Öğretmenin mesajını gördü.');
  const n = $('help-seen');
  if (n) { n.hidden = false; }
}

/* canlı soru: öğretmen "Şimdi sor" deyince üstte açılır; puana katılmaz */
let liveKey = '';
let liveId = '';
let liveEdit = false;
let liveAns = {};
let liveQ = null;
async function renderLive(flag, force = false) {
  const box = $('live');
  if (!flag?.active) { if (liveId) { box.innerHTML = ''; liveKey = ''; liveId = ''; liveQ = null; liveEdit = false; } return; }
  if (!force && box.contains(document.activeElement) && flag.id === liveId) return; // cevaplarken bozma
  const r = await api('/api/student/live');
  if (r.status !== 200 || !r.data?.active) { box.innerHTML = ''; liveKey = ''; liveId = ''; return; }
  const L = r.data;
  const first = L.id !== liveId;
  if (first) { liveId = L.id; liveEdit = false; }
  const showForm = !L.answered || liveEdit;
  const key = `${L.id}:${showForm ? 'form' : 'ok'}`;
  if (!force && key === liveKey) return;
  liveKey = key;
  liveQ = { ...L.question, id: 'lq' };
  if (first || force) liveAns = L.myAnswer != null ? { lq: L.myAnswer } : {};
  box.innerHTML = `<section class="live-box" aria-labelledby="live-h">
    <h2 id="live-h" tabindex="-1">${icon('live', 22)}<span>Öğretmenin şimdi soruyor</span></h2>
    ${!showForm ? `<p class="st st-done live-ok">${icon('check', 18)}<span>Cevabın alındı.</span></p>
      <p class="hint">Öğretmen bitirene kadar değiştirebilirsin. Puana katılmaz.</p>
      <div><button type="button" class="btn btn-secondary" data-live-edit>Cevabımı değiştir</button></div>`
    : `<p class="hint">${T('Puana katılmaz. Cevabını seç ve gönder.', 'Puana katılmaz.')}</p>
      <form class="q-list" id="live-form" novalidate>
        ${qField(liveQ, 'Canlı soru', 0, liveAns)}
        <div><button type="submit" class="btn btn-primary">Gönder</button></div>
        <p class="form-err" role="alert"></p>
      </form>`}
  </section>`;
  if (first) {
    toast('Öğretmenin bir soru sordu. Sayfanın üstünde.');
    if (getPrefs().tts) tts.speak(`Öğretmenin bir soru sordu. ${sayText(liveQ)}`);
  }
}
function wireLive() {
  const box = $('live');
  box.addEventListener('change', (e) => { if (liveQ) readInto(liveAns, e.target.closest('fieldset[data-qid]'), e.target, liveQ); });
  box.addEventListener('input', (e) => { if (liveQ && e.target.matches('textarea[data-open], input[data-fill]')) liveAns.lq = e.target.value; });
  box.addEventListener('click', async (e) => {
    if (!e.target.closest('[data-live-edit]')) return;
    liveEdit = true;
    await renderLive({ active: true, id: liveId }, true);
    box.querySelector('input:checked, input, select, textarea')?.focus();
  });
  box.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = box.querySelector('button[type=submit]');
    btn.disabled = true;
    const r = await api('/api/student/live', { method: 'POST', body: { id: liveId, answer: outAnswer(liveQ, liveAns.lq) } });
    if (r.status === 200) {
      liveEdit = false;
      await renderLive({ active: true, id: liveId }, true);
      $('live-h')?.focus();
      return;
    }
    btn.disabled = false;
    box.querySelector('.form-err').textContent = r.data?.error === 'no_live' ? 'Öğretmen soruyu bitirdi.' : (r.data?.message || 'Gönderilemedi. Tekrar dene.');
  });
  $('ann').addEventListener('click', (e) => {
    const more = e.target.closest('.ann-more');
    if (more) {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Kısalt' : 'Devamını oku';
      more.closest('.ann').classList.toggle('is-open', open);
      return;
    }
    const b = e.target.closest('[data-ann-close]');
    if (!b) return;
    const hidden = lsGet(`es_ann_${meNo}`, []);
    lsSet(`es_ann_${meNo}`, [...hidden, b.dataset.annClose].slice(-30));
    annKey = '';
    const next = b.closest('.ann')?.nextElementSibling;
    b.closest('.ann')?.remove();
    (next?.querySelector('[data-ann-close]') || $('stage-h') || $('hello'))?.focus?.();
  });
}

/* ---------------- Yardım (konuşmadan öğretmene ulaşma) ---------------- */
const PRESETS = [['repeat', 'Tekrar anlatır mısınız?'], ['slower', 'Daha yavaş'], ['didnt_understand', 'Soruyu anlamadım'], ['break', 'Mola istiyorum'], ['understood', 'Anladım']];
function initHelp() {
  const opener = $('help-open');
  const d = document.createElement('dialog');
  d.className = 'a11y-dialog help-dialog';
  d.setAttribute('aria-labelledby', 'help-title');
  d.innerHTML = `<form method="dialog">
    <header><h2 id="help-title">Öğretmene yaz</h2><button class="icon-btn" value="close" aria-label="Kapat">${icon('close')}</button></header>
    <p class="hint">Konuşmadan öğretmenine haber verebilirsin. Yalnız öğretmenin görür.</p>
    <div class="notice ok" id="help-seen" hidden>${icon('check')}<div class="notice-body"><strong>Öğretmenin mesajını gördü.</strong></div></div>
    <fieldset><legend>Hazır mesajlar</legend>
      <div class="preset-grid">${PRESETS.map(([k, l]) => `<button type="button" class="btn btn-secondary" data-preset="${k}">${l}</button>`).join('')}</div>
    </fieldset>
    <div class="field">
      <label for="help-text">Kendi mesajın</label>
      <textarea class="input textarea" id="help-text" maxlength="300" rows="3" aria-describedby="help-count"></textarea>
      <span class="hint char-count" id="help-count">0 / 300</span>
    </div>
    <p class="help-msg" id="help-msg" role="status"></p>
    <div class="dialog-foot">
      <button class="btn btn-quiet" value="close">Kapat</button>
      <button type="button" class="btn btn-primary" data-send>${icon('send')}Gönder</button>
    </div>
  </form>`;
  document.body.append(d);
  const ta = d.querySelector('#help-text');
  const msg = d.querySelector('#help-msg');
  let cTimer;
  ta.addEventListener('input', () => { clearTimeout(cTimer); cTimer = setTimeout(() => { d.querySelector('#help-count').textContent = `${ta.value.length} / 300`; }, 300); });
  const send = async (body, btn) => {
    btn.disabled = true;
    msg.className = 'help-msg';
    msg.textContent = 'Gönderiliyor…';
    const r = await api('/api/student/messages', { method: 'POST', body });
    btn.disabled = false;
    if (r.status === 201 || r.status === 200) {
      msg.className = 'help-msg is-ok';
      msg.innerHTML = `${icon('check', 18)}<span>Mesajın öğretmenine gitti. Görünce burada yazar.</span>`;
      d.querySelector('#help-seen').hidden = true;
      if (body.text) { ta.value = ''; d.querySelector('#help-count').textContent = '0 / 300'; }
      if (getPrefs().tts) tts.speak('Mesajın öğretmenine gitti.');
    } else if (r.status === 429) {
      const sec = Number(r.data?.retryAfter) || 30;
      msg.className = 'help-msg is-warn';
      msg.innerHTML = `${icon('clock', 18)}<span>Az önce mesaj gönderdin. ${sec} saniye sonra tekrar gönderebilirsin.</span>`;
    } else {
      msg.className = 'help-msg is-warn';
      msg.innerHTML = `${icon('alert', 18)}<span>${esc(r.status === 0 ? 'Sunucuya ulaşılamadı. Tekrar dene.' : (r.data?.message || 'Gönderilemedi. Tekrar dene.'))}</span>`;
    }
  };
  d.addEventListener('click', (e) => {
    if (e.target === d) { d.close(); return; }
    const p = e.target.closest('[data-preset]');
    if (p) { send({ preset: p.dataset.preset }, p); return; }
    const sb = e.target.closest('[data-send]');
    if (sb) {
      const text = ta.value.trim();
      if (!text) { msg.className = 'help-msg is-warn'; msg.innerHTML = `${icon('alert', 18)}<span>Önce mesajını yaz ya da hazır bir mesaj seç.</span>`; ta.focus(); return; }
      send({ text }, sb);
    }
  });
  d.addEventListener('close', () => opener.focus());
  opener.addEventListener('click', () => { msg.textContent = ''; d.showModal(); d.querySelector('[data-preset]').focus(); });
}

let prefsLoaded = false;
let lastSupport = -1;
let knownContentIds = null;
function showNewActBanner(text, href, label) {
  const el = $('new-act');
  if (!el) return;
  el.innerHTML = `<div class="notice new-act">${icon('info')}<div class="notice-body"><strong>Yeni etkinlik geldi</strong><span>${esc(text)} Şu ankini bitirince geçebilirsin.</span></div>
    <div style="display:flex;gap:var(--s2);align-items:center">
      <a class="btn btn-primary" href="${esc(href)}" data-na-go>${esc(label)}</a>
      <button type="button" class="icon-btn" data-na-close aria-label="Bildirimi kapat">${icon('close')}</button>
    </div></div>`;
  if (getPrefs().tts) tts.speak(`Öğretmenin yeni bir etkinlik gönderdi. ${text}`);
}

async function tick() {
  const [r, fd] = await Promise.all([api('/api/state'), api('/api/student/feed')]);
  if (r.status !== 200) {
    connBanner(true);
    setConnPill(false);
    // Çevrimdışı modda daha önce indirilen dersler varsa kapalı ekrana düşmeden çalışmaya devam et
    if (lastMode === '') {
      // Çevrimdışı açılışta yalnızca bu sekmedeki öğrencinin görünümünü yükle.
      let offlineId = '';
      try { offlineId = sessionStorage.getItem('es_student') || ''; } catch {}
      if (!offlineId || r.status !== 0) {
        failBox('Dersler yüklenemedi', 'Öğrenci oturumun için okul ağına yeniden bağlan. İndirdiğin ders çantasını cihazından açabilirsin.');
        lastMode = 'offline-start';
        return;
      }
      selectLearner(offlineId);
      who = meNo = encodeURIComponent(offlineId);
      setColorOwner(encodeURIComponent(offlineId));
      initSkins(encodeURIComponent(offlineId));
      startAppearance(encodeURIComponent(offlineId));
      profileOwner(encodeURIComponent(offlineId));
      syncLangBar();
      route(null);
    }
    return;
  }
  connBanner(false);
  const s = r.data;
  if (!s.me) { location.replace('/'); return; }
  if (s.me.role !== 'student') { location.replace(roleHome(s.me.role)); return; }
  selectLearner(s.me.studentNo);
  // Bağlantı geri geldiyse çevrimdışı kuyruktaki kayıtları otomatik eşitle
  if (queueCount() > 0) {
    const fl = await flushQueue();
    if (fl.synced > 0) toast(`Bağlantı geri geldi: ${fl.synced} çevrimdışı kayıt sunucuya eşitlendi.`);
  }
  setConnPill(true);
  who = encodeURIComponent(s.me.studentNo || s.me.name || '');
  meNo = encodeURIComponent(s.me.no || s.me.studentNo || s.me.user || s.me.name || '');
  const visualId = s.me.studentNo ? encodeURIComponent(s.me.studentNo) : meNo;
  setColorOwner(visualId, s.me.name);
  initSkins(visualId);
  startAppearance(visualId);
  if (prefsLoaded !== visualId) {
    prefsLoaded = visualId;
    loadPrefs('student').then(()=>{ if(prefsLoaded===visualId)profileOwner(visualId); });
  }
  $('hello').textContent = `Merhaba, ${s.me.name}`;
  document.title = `Ödevlerim · ${s.me.name} · Denk`;
  const feed = fd.status === 200 ? fd.data : null;
  if (feed) {
    updateInvitation(feed.flexInvite);
    renderAnnouncements(feed.announcements);
    seenNotices(feed.seenMessages);
  }
  const activeLesson = s.lesson && s.lesson.status !== 'ended';
  $('lesson-actions').hidden=!s.lesson || !s.systemOpen;
  $('lesson-link').href=activeLesson?'/ders/#learn':'/ders/#progress';
  const paused = s.lesson?.status === 'paused';
  $('lesson-link').textContent = paused ? 'Derse ara verildi · Dersi gör' :
    activeLesson ? s.lesson.subject + ' dersine katıl' : 'Son çalışmamı gör';
  $('lesson-link').classList.toggle('btn-primary',!!activeLesson && !paused);
  $('lesson-link').classList.toggle('btn-secondary',!activeLesson || paused);
  $('main').classList.toggle('class-closed',!s.systemOpen);
  if (!s.systemOpen) { renderClosed(); renderLive(null); return; }
  if (feed) renderLive(feed.live);
  if (busy) return;
  if (lastMode === 'closed' || lastMode === '' || lastMode === 'offline-start') {
    if (feed && Array.isArray(feed.contentIds)) knownContentIds = new Set(feed.contentIds);
    if (feed) lastSupport = feed.supportCount;
    route(null);
    return;
  }
  // Yeni ödev/video veya destek geldiğinde öğrenci başka etkinlikteyse bölmeden üstten haber ver
  if (feed) {
    const newSup = lastSupport !== -1 && feed.supportCount > lastSupport;
    let freshContent = null;
    if (Array.isArray(feed.contentIds)) {
      if (knownContentIds) {
        const added = feed.contentIds.find((id) => !knownContentIds.has(id));
        if (added && feed.latestContent) freshContent = feed.latestContent;
      }
      knownContentIds = new Set(feed.contentIds);
    }
    if (lastMode !== 'list') {
      if (newSup) showNewActBanner('Öğretmenin sana özel bir destek etkinliği gönderdi.', '#', 'Destek kutusuna geç');
      else if (freshContent) {
        const href = `#${freshContent.type === 'video' ? 'video' : 'odev'}/${encodeURIComponent(freshContent.id)}`;
        showNewActBanner(`Yeni ${freshContent.type === 'video' ? 'anlatım' : 'ödev'}: ${freshContent.title}.`, href, 'Etkinliğe geç');
      }
    } else {
      const changed = (feed.supportCount !== lastSupport && lastSupport !== -1) || !!freshContent;
      renderList(changed);
    }
    lastSupport = feed.supportCount;
  }
}

compactTabs();
hydrateIcons();
registerOfflineSw();
initA11y({ student: true, colors: (dialog,reading)=>mountColors(dialog,reading,mountProfile) });
initHelp();
wireSupport();
wireReasons();
wireLive();
syncLangBar();

document.addEventListener('click',event=>{
  if(event.target.closest('#off-save,[data-bag]'))openBag({api,more:precacheStudentPack});
});
window.addEventListener('online', tick);
window.addEventListener('offline', () => setConnPill(false));

// Üst çubuktan Sözlük + alt hızlı yardım çubuğu + yeni etkinlik bildirimi
$('gl-top-open')?.addEventListener('click', async (e) => {
  if (!gloss.length) {
    const r = await offlineGet('/api/student/glossary');
    gloss = r.status === 200 && Array.isArray(r.data) ? r.data : [];
  }
  openGlossary(e.currentTarget);
});
$('new-act')?.addEventListener('click', (e) => {
  if (e.target.closest('[data-na-close], [data-na-go]')) $('new-act').innerHTML = '';
});
$('qh-toggle')?.addEventListener('click', (e) => {
  const box = $('qh-presets');
  box.hidden = !box.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!box.hidden));
});
document.querySelector('.quick-help-bar')?.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-qh]');
  if (!b || b.disabled) return;
  b.disabled = true;
  const r = await api('/api/student/messages', { method: 'POST', body: { preset: b.dataset.qh } });
  b.disabled = false;
  if (r.status === 201 || r.status === 200) {
    toast(`Mesajın öğretmenine gitti: "${b.textContent.trim()}"`);
    if (getPrefs().tts) tts.speak('Mesajın öğretmenine gitti.');
    $('qh-presets').hidden = true;
    $('qh-toggle').setAttribute('aria-expanded', 'false');
  } else if (r.status === 429) {
    toast(`Az önce mesaj gönderdin. ${Number(r.data?.retryAfter) || 30} saniye sonra tekrar dene.`);
  } else {
    toast(r.data?.message || 'Gönderilemedi. Tekrar dene.');
  }
});

st().addEventListener('click', (e) => {
  const b = e.target.closest('[data-gl-open]');
  if (b) { openGlossary(b); return; }
  const tm = e.target.closest('[data-gl-term]');
  if (tm) openGlossary(tm, tm.dataset.glTerm);
});
document.addEventListener('es:prefs', () => {
  syncLangBar();
  if (lastMode === 'list') renderList(true);
  else if (lastMode.startsWith('video:') && curVideoData?.remount) curVideoData.remount();
  else if (lastMode === 'kesfet') renderExplore(st());
});
$('logout').addEventListener('click', async () => { await flushAppearance(); logout(); });
window.addEventListener('hashchange', route);
tick();
// Arka planda düşük veri seçeneği ile gereksiz yoklamaları durdur.
setInterval(()=>{if(!document.hidden||document.documentElement.dataset.saver!=='on')tick()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.documentElement.dataset.saver==='on')tick()});

// "Daha fazla" menüsü: bir şey seçilince, Esc'e basınca ya da dışarı tıklanınca kapanır.
(() => {
  const m = document.querySelector('.more-menu');
  if (!m) return;
  const close = (focus) => { if (m.open) { m.open = false; if (focus) m.querySelector('summary').focus(); } };
  m.querySelector('.more-pop').addEventListener('click', (e) => { if (e.target.closest('button')) close(false); });
  m.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
  m.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !m.contains(e.relatedTarget)) close(false);
  });
  document.addEventListener('click', (e) => { if (!m.contains(e.target)) close(false); });
})();
