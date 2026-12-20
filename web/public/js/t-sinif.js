// Sınıfım: liste / sıra görünümü + öğrenci ayrıntısı (ödev ödev süre, soru soru sonuç + yanlış nedeni,
// kâğıttan cevap girişi, kontrol soruları ilk→kontrol, açık tercihler, veliye not + yanıtlar + aile görevi).
import { esc, icon, fmtDur, fmtDate, resultTag, toast, confirmBox, qType, TYPE_LABEL, LETTERS } from './common.js';
import { lessonHistory, get, getClass, errorBox, statusTag, pct, invalidateClass, answerCell, gradeFields, bindCounter, readGrade, postGrade, ic, prefChips, REASON } from './t-store.js';

import {participation} from './participation.js'
let viewMode = 'list'; // 'list' (varsayılan) | 'seating'
let editingSeating = false;

export async function renderClass(box, rest, opts = {}) {
  if (rest[0]) return renderStudent(box, rest[0], opts);
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [r, sr] = await Promise.all([
    getClass(true),
    viewMode === 'seating' ? get('/api/teacher/seating') : Promise.resolve(null),
  ]);
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderClass(box, rest, opts); return; }
  const list = r.data;
  if (!list.length) { box.innerHTML = '<p class="empty">Sınıfta henüz öğrenci yok.</p>'; return; }

  const assigned = Math.max(0, ...list.map((s) => s.summary?.assigned || 0));
  const onlineN = list.filter((s) => s.online).length;
  const noneDone = list.filter((s) => (s.summary?.assigned || 0) > 0 && !(s.summary?.done)).length;
  const inProg = list.filter((s) => s.summary?.inProgress).length;
  const helpTotal = list.reduce((a, s) => a + (s.helpPending || 0), 0);
  const summary = [
    [list.length,'Öğrenci',onlineN+' bağlı'],
    [assigned,'Ödev',inProg+' öğrenci çalışıyor'],
    [helpTotal,'Yardım isteği','Gelen kutusu →']
  ]
  const topControls = `
    <div class="class-top">
      <div class="class-snapshot">${summary.map(([value,title,hint],n)=>{
        const content=`<strong>${esc(value)}</strong><span>${esc(title)}</span><small>${esc(hint)}</small>`
        return n===2?`<a href="#gelen">${content}</a>`:`<div>${content}</div>`
      }).join('')}</div>
      ${noneDone?`<p class="hint">${noneDone} öğrenci henüz ödev teslim etmedi.</p>`:''}
      <div class="view-toggle" role="group" aria-label="Sınıf görünümü">
        <button type="button" class="btn ${viewMode === 'list' ? 'btn-primary' : 'btn-quiet'}" data-view="list" aria-pressed="${viewMode === 'list'}">${ic('list', 18)}Liste</button>
        <button type="button" class="btn ${viewMode === 'seating' ? 'btn-primary' : 'btn-quiet'}" data-view="seating" aria-pressed="${viewMode === 'seating'}">${ic('grid', 18)}Sıra görünümü</button>
        <button type="button" class="btn ${viewMode==='equal'?'btn-primary':'btn-quiet'}" data-view="equal" aria-pressed="${viewMode==='equal'}">${ic('users',18)}Eşit katılım</button>
      </div>
      ${viewMode==='list'?'<label class="extra-cols"><input type="checkbox"> Tüm sütunları göster</label>':''}
    </div>`;

  if (viewMode === 'equal') {
    box.innerHTML = topControls+'<section class="fp fp-host">Yükleniyor…</section>'
    wireViewSwitch(box,opts)
    return participation(box,list,()=>renderClass(box,[],opts))
  }
  if (viewMode === 'seating') {
    const seating = sr && sr.ok && sr.data ? sr.data : { cols: 4, order: list.map((s) => s.studentNo) };
    renderSeating(box, list, seating, topControls, opts);
    return;
  }

  editingSeating = false;
  box.innerHTML = `${topControls}

    <table class="dev-table data-table">
      <caption class="visually-hidden">Öğrenciler ve ödev özeti. Ayrıntı için öğrencinin adını seçin.</caption>
      <thead><tr>
        <th scope="col">Öğrenci</th>
        <th scope="col" class="num">Teslim edilen</th>
        <th scope="col" class="num">Yarım</th>
        <th scope="col" class="num">Başlamadı</th>
        <th scope="col" class="num">Ort. puan</th>
        <th scope="col" class="num">Kavrama</th>
        <th scope="col" class="num">Ort. süre</th>
        <th scope="col" class="num">Video</th>
      </tr></thead>
      <tbody>${list.map((s) => {
        const m = s.summary || {};
        const helpBadge = s.helpPending ? `<span class="desk-help" title="Görülmemiş yardım mesajı">${ic('hand', 16)}<span>${esc(s.helpPending)}</span></span>` : '';
        const pres = `<span class="presence-pill ${s.online ? 'is-on' : 'is-off'}">${s.online ? 'Bağlı' : 'Bağlı değil'}</span>`;
        const flowTag = s.flow ? `<span class="desk-flow is-${esc(s.flow.state)}">${esc(s.flow.label)}</span>` : '';
        return `<tr>
          <td class="first">
            <div class="st-cell-main">
              <a class="row-link" href="#sinif/${esc(s.studentNo)}">${esc(s.name)}</a>
              <span class="dev-code">No ${esc(s.studentNo)}</span>
              ${pres}
              ${helpBadge}
              ${flowTag}
            </div>
            ${prefChips(s.activePrefs, false)}
          </td>
          <td class="num" data-label="Teslim edilen">${esc(m.done ?? 0)} / ${esc(m.assigned ?? 0)}</td>
          <td class="num" data-label="Yarım">${esc(m.inProgress ?? 0)}</td>
          <td class="num" data-label="Başlamadı">${m.notStarted ? `<strong>${esc(m.notStarted)}</strong>` : '0'}</td>
          <td class="num" data-label="Ort. puan">${pct(m.avgScorePct)}${m.scoreFinal === false || m.pendingCount > 0 ? '<span class="pend-note">değerlendirme bekliyor</span>' : ''}</td>
          <td class="num" data-label="Kavrama">${s.bkt ? `%${esc(s.bkt.pct)}` : '—'}</td>
          <td class="num" data-label="Ort. süre">${fmtDur(m.avgDurationSec)}</td>
          <td class="num" data-label="Video">${m.videosAssigned != null ? `${esc(m.videosWatched ?? 0)} / ${esc(m.videosAssigned)}` : '—'}</td>
        </tr>`;
      }).join('')}</tbody>
    </table>
    <p class="hint">Puan 100 üzerinden; tahmini kavrama yalnızca ipucusuz cevaplarla güncellenir (BKT). Süre öğrenciye gösterilmez. Okuma ayarları tercihtir, puanı etkilemez.</p>`;

  wireViewSwitch(box, opts);
}

function wireViewSwitch(box, opts) {
  box.querySelectorAll('[data-view]').forEach((b) => {
    b.addEventListener('click', () => {
      const next = b.dataset.view;
      if (next === viewMode) return;
      viewMode = next;
      editingSeating = false;
      renderClass(box, [], opts);
    });
  });
}

function renderSeating(box, list, seating, topControls, opts) {
  const byNo = new Map(list.map((s) => [s.studentNo, s]));
  let cols = seating.cols || 4;
  let order = Array.isArray(seating.order) ? seating.order.slice() : list.map((s) => s.studentNo);
  for (const s of list) if (!order.includes(s.studentNo)) order.push(s.studentNo);

  const draw = () => {
    const cards = order.map((no, idx) => {
      if (no === null) {
        if (!editingSeating) return '<div class="desk-card is-empty" aria-hidden="true"><span>Boş sıra</span></div>';
        return `<div class="desk-card is-empty">
          <span class="muted">Boş sıra</span>
          <div class="seat-btns">
            <button type="button" class="btn btn-quiet" data-mv="-1" data-i="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Sola taşı">←</button>
            <button type="button" class="btn btn-quiet" data-mv="1" data-i="${idx}" ${idx === order.length - 1 ? 'disabled' : ''} aria-label="Sağa taşı">→</button>
            <button type="button" class="btn btn-text-danger" data-rm="${idx}">Kaldır</button>
          </div>
        </div>`;
      }
      const s = byNo.get(no);
      if (!s) return '';
      const la = s.lastAssignment;
      const help = s.helpPending ? `<span class="desk-help" title="Görülmemiş yardım mesajı">${ic('hand', 16)}<span>${esc(s.helpPending)}</span></span>` : '';
      if (editingSeating) {
        return `<div class="desk-card is-edit">
          <div class="desk-head"><strong>${esc(s.name)}</strong><span class="dev-code">No ${esc(s.studentNo)}</span></div>
          <div class="seat-btns">
            <button type="button" class="btn btn-quiet" data-mv="-1" data-i="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="${esc(s.name)}: sola taşı">←</button>
            <button type="button" class="btn btn-quiet" data-mv="1" data-i="${idx}" ${idx === order.length - 1 ? 'disabled' : ''} aria-label="${esc(s.name)}: sağa taşı">→</button>
          </div>
        </div>`;
      }
      const vp = s.videoProgress;
      const vpLine = vp && vp.total
        ? `<span class="hint">${vp.done ? 'Anlatımı bitirdi' : `Anlatım: adım ${esc(vp.step)} / ${esc(vp.total)}`}</span>`
        : '';
      const ctlBadges = (s.controlBadges || []).map((k) => `<span class="dev-code">${k.result === 'correct' ? 'Kontrol ✓' : 'Kontrol ✗'}</span>`).join('');
      return `<a class="desk-card" href="#sinif/${esc(s.studentNo)}">
        <div class="desk-head"><strong>${esc(s.name)}</strong>${help}</div>
        <div class="desk-badges">
          <span class="presence-pill ${s.online ? 'is-on' : 'is-off'}">${s.online ? 'Bağlı' : 'Bağlı değil'}</span>
          ${s.bkt ? `<span class="dev-code">Kavrama %${esc(s.bkt.pct)}</span>` : ''}
          ${ctlBadges}
        </div>
        <span class="dev-code">No ${esc(s.studentNo)} · ${esc(s.summary?.done ?? 0)} / ${esc(s.summary?.assigned ?? 0)} ödev</span>
        ${vpLine}
        ${la ? `<span class="desk-last">${statusTag(la.status)}<span class="muted">${esc(la.title)}</span></span>` : '<span class="muted">Henüz ödev yok</span>'}
        ${s.flow ? `<span class="desk-flow is-${esc(s.flow.state)}">${esc(s.flow.label)}</span>` : ''}
        ${prefChips(s.activePrefs, false)}
      </a>`;
    }).join('');

    box.innerHTML = `${topControls}
      <div class="seating-tools">
        ${editingSeating ? `
          <label class="seat-cols">Sütun sayısı
            <select class="input" id="seat-cols">${[2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === cols ? 'selected' : ''}>${n}</option>`).join('')}</select>
          </label>
          <button type="button" class="btn btn-quiet" id="seat-add-empty">${icon('plus', 18)}Boş sıra ekle</button>
          <button type="button" class="btn btn-primary" id="seat-save">Düzeni kaydet</button>
          <button type="button" class="btn btn-quiet" id="seat-cancel">Vazgeç</button>
        ` : `
          <p class="hint">Ayrıntı görmek için bir öğrencinin sırasına tıklayın.</p>
          <button type="button" class="btn btn-quiet" id="seat-edit">Sırayı düzenle</button>
        `}
      </div>
      <div class="seating-board">
        <div class="board-bar" aria-hidden="true">Tahta</div>
        <div class="desk-grid" style="--cols:${cols}">${cards}</div>
      </div>`;

    wireViewSwitch(box, opts);
    box.querySelector('#seat-edit')?.addEventListener('click', () => { editingSeating = true; draw(); });
    box.querySelector('#seat-cancel')?.addEventListener('click', () => { editingSeating = false; renderClass(box, [], opts); });
    box.querySelector('#seat-cols')?.addEventListener('change', (e) => { cols = Number(e.target.value); draw(); });
    box.querySelector('#seat-add-empty')?.addEventListener('click', () => { if (order.length < 64) { order.push(null); draw(); } });
    box.querySelector('#seat-save')?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      const res = await get('/api/teacher/seating', { method: 'PUT', body: { cols, order } });
      if (res.redirected) return;
      if (!res.ok) { e.target.disabled = false; toast(res.msg); return; }
      editingSeating = false;
      toast('Oturma düzeni kaydedildi.');
      renderClass(box, [], opts);
    });
    box.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.i), d = Number(b.dataset.mv), j = i + d;
      if (j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      draw();
    }));
    box.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
      order.splice(Number(b.dataset.rm), 1);
      draw();
    }));
  };
  draw();
}

function tally(it) {
  return `<ul class="tally" aria-label="Sonuç">
    <li>${resultTag('correct')}<b>${esc(it.correct ?? 0)}</b></li>
    <li>${resultTag('wrong')}<b>${esc(it.wrong ?? 0)}</b></li>
    <li>${resultTag('blank')}<b>${esc(it.blank ?? 0)}</b></li>
    ${it.partial ? `<li>${resultTag('partial')}<b>${esc(it.partial)}</b></li>` : ''}
    ${it.pending ? `<li>${resultTag('pending')}<b>${esc(it.pending)}</b></li>` : ''}
  </ul>`;
}

const pendingOf = (it) => it.pendingCount ?? it.pending ?? (it.perQuestion || []).filter((q) => q.result === 'pending').length;

function resultCell(q, c) {
  const fb = q.feedback || q.teacherFeedback;
  const canGrade = qType(q) === 'open' && q.result !== 'blank';
  const rText = q.reason && REASON[q.reason] ? REASON[q.reason] : null;
  return `${resultTag(q.result)}
    ${rText ? `<p class="hint reason-tag">Öğrenci nedeni: <strong>${esc(rText)}</strong></p>` : ''}
    ${fb ? `<p class="hint">Geri bildirim: ${esc(fb)}</p>` : ''}
    ${canGrade ? `<button type="button" class="btn ${q.result === 'pending' ? 'btn-primary' : 'btn-quiet'} grade-btn" data-grade="${esc(q.qid)}" data-cid="${esc(c.id)}">${q.result === 'pending' ? 'Değerlendir' : 'Değiştir'}<span class="visually-hidden">: ${esc(c.title)}, ${esc(q.text)}</span></button>` : ''}`;
}

function itemCard(it, i) {
  const c = it.content || {};
  const isVideo = c.type === 'video';
  const kind = isVideo ? 'Video' : 'Ödev';
  const isPaper = it.source === 'paper';
  let body = '';
  if (!isVideo && it.status === 'done') {
    const pq = it.perQuestion || [];
    body = `${tally(it)}
      ${pq.length ? `<details class="q-details" ${pendingOf(it) ? 'open' : ''}>
        <summary>Soru soru gör<span data-icon="chevron">${icon('chevron')}</span></summary>
        <table class="dev-table data-table q-table">
          <caption class="visually-hidden">${esc(c.title)}: soru bazında sonuç</caption>
          <thead><tr><th scope="col">Soru</th><th scope="col">Verdiği cevap</th><th scope="col">Doğru cevap</th><th scope="col">Sonuç</th></tr></thead>
          <tbody>${pq.map((q, n) => `<tr>
            <td class="first"><span class="q-no">${n + 1}.</span> ${esc(q.text)} <span class="q-type">${esc(TYPE_LABEL[qType(q)])}</span></td>
            <td data-label="Verdiği cevap">${answerCell(q, 'given')}</td>
            <td data-label="Doğru cevap">${answerCell(q, 'answer')}</td>
            <td data-label="Sonuç">${resultCell(q, c)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </details>` : ''}`;
  } else if (!isVideo && it.status === 'in_progress') {
    body = '<p class="muted">Ödevi açtı ama teslim etmedi.</p>';
  } else if (!isVideo) {
    body = '<p class="muted">Ödevi henüz açmadı.</p>';
  } else if (it.completedAt) {
    body = `<p class="muted">${esc(fmtDate(it.completedAt, true))} izledi olarak işaretledi${it.totalSteps ? ` (${esc(it.totalSteps)} / ${esc(it.totalSteps)} adım)` : ''}.</p>`;
  } else if (it.openedAt) {
    body = `<p class="muted">${it.totalSteps && it.lastStep ? `Anlatım: adım ${esc(it.lastStep)} / ${esc(it.totalSteps)}${it.reachedEnd ? ' (sonuna kadar inceledi)' : ''}.` : 'Videoyu açtı ama “İzledim” demedi.'}</p>`;
  }
  const dur = !isVideo && it.status === 'done'
    ? (isPaper
      ? `<span class="item-dur">${ic('paper', 18)}<span><strong>Kâğıt</strong></span></span>`
      : `<span class="item-dur">${icon('clock', 18)}<span>Süre: <strong>${fmtDur(it.durationSec)}</strong></span></span>`)
    : '';
  const canPaper = !isVideo && (it.status !== 'done' || isPaper);
  const paperBtn = canPaper
    ? `<button type="button" class="btn btn-quiet" data-paper="${esc(c.id)}" data-overwrite="${isPaper ? '1' : '0'}">${ic('paper', 18)}${isPaper ? 'Kâğıttan güncelle' : 'Kâğıttan gir'}</button>`
    : '';

  return `<li class="item">
    <div class="item-head">
      <div>
        <h4 id="it-${i}">${esc(c.title)}</h4>
        <p class="item-meta">${icon(isVideo ? 'play' : 'doc', 18)}<span>${kind}${c.topic ? ` · ${esc(c.topic)}` : ''}${c.sentAt ? ` · ${esc(fmtDate(c.sentAt))} gönderildi` : ''}</span></p>
      </div>
      <div class="item-state">${statusTag(it.status)}${dur}${paperBtn}</div>
    </div>
    ${body}
  </li>`;
}

function noteList(notes) {
  if (!notes?.length) return '<p class="muted">Bu veliye henüz not bırakmadınız.</p>';
  return `<ul class="note-list">${[...notes].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).map((n) => `
    <li class="note">
      <p class="note-meta">${esc(fmtDate(n.createdAt, true))} · ${n.readAt
        ? `<span class="st st-done">${icon('check', 18)}<span>Velisi okudu</span></span>`
        : `<span class="st st-not_started">${icon('blank', 18)}<span>Henüz okunmadı</span></span>`}</p>
      <p>${esc(n.text)}</p>
      ${(n.replies || []).length ? `<ul class="reply-list">${n.replies.map((rp) => `<li><p class="note-meta">Veli yanıtı · ${esc(fmtDate(rp.createdAt, true))}</p><p>${esc(rp.text)}</p></li>`).join('')}</ul>` : ''}
    </li>`).join('')}</ul>`;
}

// Kâğıt cevap giriş penceresi (mc / tf / match harf-numara / open)
async function openPaperEntry(cid, studentNo, studentName, overwrite, onDone) {
  const r = await get(`/api/teacher/contents/${encodeURIComponent(cid)}/print`);
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  const { content = {}, questions = [] } = r.data || {};
  const qHtml = (q) => {
    const k = `pp-${esc(q.id)}`;
    if (q.type === 'mc') {
      return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="mc">
        <legend>${esc(q.n)}. ${esc(q.text)}</legend>
        <div class="grade-opts">
          ${(q.options || []).map((o, i) => `<label class="choice"><input type="radio" name="${k}" value="${i}"><span>${LETTERS[i]}) ${esc(o)}</span></label>`).join('')}
          <label class="choice"><input type="radio" name="${k}" value="blank" checked><span>Boş</span></label>
        </div>
      </fieldset>`;
    }
    if (q.type === 'tf') {
      return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="tf">
        <legend>${esc(q.n)}. ${esc(q.text)}</legend>
        <div class="grade-opts">
          <label class="choice"><input type="radio" name="${k}" value="true"><span>Doğru</span></label>
          <label class="choice"><input type="radio" name="${k}" value="false"><span>Yanlış</span></label>
          <label class="choice"><input type="radio" name="${k}" value="blank" checked><span>Boş</span></label>
        </div>
      </fieldset>`;
    }
    if (q.type === 'match') {
      const letters = (q.right || []).map((x) => x.letter);
      return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="match">
        <legend>${esc(q.n)}. ${esc(q.text)}</legend>
        <p class="hint">Yazdırılan kâğıttaki harfleri seçin: ${(q.right || []).map((x) => `${x.letter}) ${esc(x.text)}`).join(' · ')}</p>
        <ul class="match-list">${(q.left || []).map((l) => `<li class="match-row">
          <label for="${k}-${l.num}">${esc(l.num)}. ${esc(l.text)}</label>
          <select class="input" id="${k}-${l.num}" data-num="${l.num}">
            <option value="">Boş</option>
            ${letters.map((L) => `<option value="${L}">${L}</option>`).join('')}
          </select>
        </li>`).join('')}</ul>
      </fieldset>`;
    }
    if (q.type === 'fill') {
      return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="fill">
        <legend>${esc(q.n)}. ${esc(q.text)}</legend>
        <input class="input" type="text" maxlength="200" data-fill placeholder="Öğrencinin kâğıda yazdığı kelime/ifade">
      </fieldset>`;
    }
    if (q.type === 'order') {
      const letters = (q.items || []).map((x) => x.letter);
      return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="order">
        <legend>${esc(q.n)}. ${esc(q.text)}</legend>
        <p class="hint">Kâğıttaki harfler: ${(q.items || []).map((x) => `${x.letter}) ${esc(x.text)}`).join(' · ')}</p>
        <ul class="match-list">${letters.map((_, pos) => `<li class="match-row">
          <label for="${k}-o${pos}">${pos + 1}. sıra</label>
          <select class="input" id="${k}-o${pos}" data-pos="${pos}">
            <option value="">Boş</option>
            ${letters.map((L) => `<option value="${L}">${L}</option>`).join('')}
          </select>
        </li>`).join('')}</ul>
      </fieldset>`;
    }
    return `<fieldset class="paper-q" data-pq="${esc(q.id)}" data-pt="open">
      <legend>${esc(q.n)}. ${esc(q.text)}</legend>
      <textarea class="input textarea" rows="3" maxlength="${esc(q.maxLen || 1000)}" data-open placeholder="Öğrencinin kâğıda yazdığı cevap (boş bırakılabilir)"></textarea>
    </fieldset>`;
  };

  let answers = null;
  const ok = await confirmBox({
    title: `Kâğıttan gir: ${content.title || ''}`,
    body: `<p class="muted">${esc(studentName)} (No ${esc(studentNo)}) · Kayıt “kâğıt” olarak saklanır, süre yazılmaz.</p>
      <div class="paper-form">${questions.map(qHtml).join('')}</div>`,
    ok: 'Cevapları kaydet',
    onBuild(d) {
      d.classList.add('wide-dialog');
      const collect = () => {
        const out = {};
        d.querySelectorAll('.paper-q').forEach((f) => {
          const qid = f.dataset.pq, t = f.dataset.pt;
          if (t === 'mc') {
            const v = f.querySelector('input:checked')?.value;
            out[qid] = v && v !== 'blank' ? Number(v) : null;
          } else if (t === 'tf') {
            const v = f.querySelector('input:checked')?.value;
            out[qid] = v === 'true' ? true : v === 'false' ? false : null;
          } else if (t === 'match') {
            const m = {};
            f.querySelectorAll('select[data-num]').forEach((s) => { if (s.value) m[s.dataset.num] = s.value; });
            out[qid] = Object.keys(m).length ? m : null;
          } else if (t === 'fill') {
            const v = f.querySelector('input[data-fill]')?.value.trim() || '';
            out[qid] = v || null;
          } else if (t === 'order') {
            const arr = [...f.querySelectorAll('select[data-pos]')].map((s) => s.value || null);
            out[qid] = arr.some(Boolean) ? arr : null;
          } else {
            const v = f.querySelector('textarea')?.value.trim() || '';
            out[qid] = v || null;
          }
        });
        answers = out;
      };
      d.addEventListener('change', collect);
      d.addEventListener('input', collect);
      collect();
    },
  });
  if (!ok || !answers) return;
  const res = await get(`/api/teacher/contents/${encodeURIComponent(cid)}/paper`, {
    method: 'POST',
    body: { studentNo, answers, overwrite },
  });
  if (res.redirected) return;
  if (!res.ok) { toast(res.msg); return; }
  toast('Kâğıt cevapları kaydedildi.');
  invalidateClass();
  onDone();
}

function bktCurveSvg(values) {
  if (!Array.isArray(values) || values.length < 2) return '';
  const w = 300, h = 64, pad = 6;
  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - Math.max(0, Math.min(1, v)) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const y80 = (h - pad - 0.8 * (h - pad * 2)).toFixed(1);
  return `<svg class="bkt-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Tahmini kavrama eğrisi">
    <line x1="0" y1="${y80}" x2="${w}" y2="${y80}" stroke="var(--success)" stroke-width="1.2" stroke-dasharray="4 4" opacity=".65"/>
    <polyline points="${pts}" fill="none" stroke="var(--action)" stroke-width="3" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

async function renderStudent(box, no, opts) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [r,history] = await Promise.all([get(`/api/teacher/students/${encodeURIComponent(no)}`),get('/api/denk/history')]);
  if (r.redirected) return;
  if (r.status === 404) { box.innerHTML = `<p><a class="back-link" href="#sinif">${icon('arrowLeft')}Sınıf listesi</a></p><p class="empty">Bu numarada öğrenci yok.</p>`; return; }
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderStudent(box, no, opts); return; }
  const { student = {}, items = [], notes = [], activePrefs = [], controls = [], support = [], familyTasks = [], online = false, parent = null, bkt = null, outcomes = [], hypotheses = null, flow = null } = r.data;
  const fullName = [student.name, student.surname].filter(Boolean).join(' ') || `No ${no}`;
  const asg = items.filter((x) => x.content?.type !== 'video');
  const done = asg.filter((x) => x.status === 'done');
  const totQ = done.reduce((a, x) => a + (x.correct || 0) + (x.wrong || 0) + (x.blank || 0) + (x.partial || 0) + (x.pending || 0), 0);
  const totC = done.reduce((a, x) => a + (x.correct || 0), 0);
  const lead = [`${asg.length} ödevden ${done.length} tanesi teslim edildi`];
  if (totQ) lead.push(`toplam ${totQ} sorudan ${totC} doğru`);

  const bktHtml = bkt ? `<div class="bkt-box">
    <h4>Tahmini kavrama</h4>
    <div class="bkt-val">%${esc(bkt.pct)} <span class="dev-code">${esc(bkt.stageLabel)}</span></div>
    ${bktCurveSvg(bkt.pHistory)}
    <p class="hint">Yalnızca ipucusuz cevaplarla güncellenir (Bayesian Knowledge Tracing). Erişilebilirlik araçları puanı etkilemez.</p>
  </div>` : '';

  const parentBoxHtml = `<div class="bkt-box">
    <h4>Aile katılımı</h4>
    <p>${parent ? `Veli: <strong>${esc(parent.name)}</strong> (<span class="dev-code">${esc(parent.user)}</span>)` : 'Bağlı veli kaydı yok.'}</p>
    ${parent ? `<p><span class="presence-pill ${parent.online ? 'is-on' : 'is-off'}">${parent.online ? 'Veli şu an ekranda' : 'Veli şu an bağlı değil'}</span></p>` : ''}
    <p class="hint">${familyTasks.length
      ? `${familyTasks.filter((t) => t.done).length} / ${familyTasks.length} aile görevi tamamlandı.`
      : 'Henüz aile görevi atanmadı.'}</p>
  </div>`;

  const outHtml = Array.isArray(outcomes) && outcomes.length ? `
    <section class="stu-sub" aria-labelledby="out-t-h">
      <h3 id="out-t-h" class="sub-h">Kazanım bazlı gelişim grafiği</h3>
      <div class="item">
        <div class="hyp-list">${outcomes.map((o) => `<div class="hyp-row">
          <span title="${esc(o.outcome || o.theme || '')}"><strong>${esc(o.code)}</strong> <span class="muted">(${esc(o.correct)}/${esc(o.total)})</span></span>
          <span class="hyp-track" aria-hidden="true"><span class="hyp-fill" style="width:${esc(o.pct)}%"></span></span>
          <span class="hyp-pct">%${esc(o.pct)}</span>
        </div>`).join('')}</div>
      </div>
    </section>` : '';

  const hypHtml = hypotheses && Array.isArray(hypotheses.hypotheses) ? `
    <section class="stu-sub" aria-labelledby="hyp-h">
      <h3 id="hyp-h" class="sub-h">Yanlış cevabın olası nedenleri</h3>
      <div class="item">
        <p class="item-meta"><span>${esc(hypotheses.contentTitle)}</span> · <span>${esc(hypotheses.questionText)}</span></p>
        <div class="hyp-list">${hypotheses.hypotheses.map((h) => `<div class="hyp-row">
          <span>${esc(h.label)}</span>
          <span class="hyp-track" aria-hidden="true"><span class="hyp-fill" style="width:${esc(h.pct)}%"></span></span>
          <span class="hyp-pct">%${esc(h.pct)}</span>
        </div>`).join('')}</div>
        <p class="hint" style="margin-top:var(--s2)">${esc(hypotheses.uncertainty)}</p>
        <p class="hint">Bu bir teşhis değildir; eğitimsel bir tahmindir.</p>
      </div>
    </section>` : '';

  const controlsHtml = controls.length ? `
    <section class="stu-sub" aria-labelledby="ctl-h">
      <h3 id="ctl-h" class="sub-h">Kontrol soruları (İlk → Kontrol)</h3>
      <ul class="item-list">${controls.map((ct) => `<li class="item">
        <p class="q-text">${esc(ct.questionText)}</p>
        <p class="item-meta"><span>${esc(ct.contentTitle)}</span></p>
        <div class="ctl-compare">
          <span>İlk: ${ct.firstResult ? resultTag(ct.firstResult) : '—'}</span>
          ${ic('arrowRight', 18)}
          <span>Kontrol: ${ct.controlResult ? resultTag(ct.controlResult) : '<span class="muted">Henüz cevaplamadı</span>'}</span>
        </div>
      </li>`).join('')}</ul>
    </section>` : '';

  const supportNotes = support.filter((x) => x.kind === 'note');
  const supportHtml = supportNotes.length ? `
    <section class="stu-sub" aria-labelledby="spn-h">
      <h3 id="spn-h" class="sub-h">Gönderilen destek notları</h3>
      <ul class="item-list">${supportNotes.map((sp) => `<li class="item">
        <p>${esc(sp.text)}</p>
        <p class="item-meta">${esc(fmtDate(sp.createdAt, true))} · ${sp.done ? '<span class="st st-done">Öğrenci okudu</span>' : '<span class="muted">Henüz okunmadı</span>'}</p>
      </li>`).join('')}</ul>
    </section>` : '';

  const ftHtml = familyTasks.length ? `
    <h4 class="sub-h2">Evde 10 dakika (Aile görevleri)</h4>
    <ul class="note-list">${familyTasks.map((t) => `<li class="note">
      <p class="pl-title">${esc(t.title)}</p>
      <p class="note-meta">${t.done
        ? `<span class="st st-done">${icon('check', 18)}<span>Veli yaptı${t.doneAt ? ` · ${esc(fmtDate(t.doneAt))}` : ''}</span></span>`
        : `<span class="st st-not_started">${icon('blank', 18)}<span>Henüz işaretlenmedi</span></span>`}</p>
      ${t.doneNote ? `<p>Veli notu: “${esc(t.doneNote)}”</p>` : ''}
    </li>`).join('')}</ul>` : '';

  box.innerHTML = `
    <p><a class="back-link" href="#sinif">${icon('arrowLeft')}Sınıf listesi</a></p>
    <div class="detail-head">
      <div class="st-cell-main">
        <h3 id="stu-h" tabindex="-1">${esc(fullName)}</h3>
        <span class="presence-pill ${online ? 'is-on' : 'is-off'}">${online ? 'Bağlı' : 'Bağlı değil'}</span>
        ${flow ? `<span class="desk-flow is-${esc(flow.state)}">${esc(flow.label)}</span>` : ''}
      </div>
      <p class="muted">No ${esc(student.studentNo || no)} · ${esc(lead.join(' · '))}</p>
      ${activePrefs.length
        ? `<div class="stu-prefs">${prefChips(activePrefs, true)}<span class="hint">Açık okuma tercihleri (teşhis değil; puanı etkilemez).</span></div>`
        : '<p class="hint">Okuma ayarları standart.</p>'}
      ${lessonHistory(history,no)}
      <div class="stu-summary-grid">${bktHtml}${parentBoxHtml}</div>
    </div>
    <div class="detail-grid">
      <div>
        ${outHtml}
        ${hypHtml}
        <section aria-labelledby="items-h">
          <h3 id="items-h" class="sub-h">Ödevler ve videolar</h3>
          ${items.length ? `<ul class="item-list">${items.map(itemCard).join('')}</ul>` : '<p class="empty">Bu öğrenciye henüz içerik gönderilmedi.</p>'}
        </section>
        ${controlsHtml}
        ${supportHtml}
      </div>
      <aside class="note-box" aria-labelledby="note-h">
        <h3 id="note-h" class="sub-h">Veliye not bırak</h3>
        <form id="note-form" class="form" novalidate>
          <div class="field">
            <label for="note-text">Not</label>
            <textarea class="input textarea" id="note-text" maxlength="1000" rows="5" aria-describedby="note-hint note-count note-err"></textarea>
            <span class="hint" id="note-hint">Yalnız bu öğrencinin velisi görür. Veli okundu işaretleyebilir ve altına yanıt yazabilir.</span>
            <span class="hint" id="note-count" aria-live="polite">0 / 1000</span>
          </div>
          <p class="form-err" id="note-err" role="alert"></p>
          <button type="submit" class="btn btn-primary">${icon('send')}Notu gönder</button>
        </form>
        <h4 class="sub-h2">Önceki notlar</h4>
        <div id="note-list">${noteList(notes)}</div>
        ${ftHtml}
      </aside>
    </div>`;
  if (!opts.changed) box.querySelector('#stu-h').focus();

  // açık uçlu değerlendirme + kâğıttan cevap girişi
  box.querySelector('.item-list')?.addEventListener('click', async (e) => {
    const pb = e.target.closest('button[data-paper]');
    if (pb) {
      await openPaperEntry(pb.dataset.paper, student.studentNo || no, fullName, pb.dataset.overwrite === '1', () => renderStudent(box, no, { changed: true }));
      return;
    }
    const b = e.target.closest('button[data-grade]');
    if (!b) return;
    const it = items.find((x) => x.content?.id === b.dataset.cid);
    const q = (it?.perQuestion || []).find((x) => x.qid === b.dataset.grade);
    if (!q) return;
    let picked = null;
    const ok = await confirmBox({
      title: 'Açık uçlu cevabı değerlendir',
      body: `<p class="muted">${esc(it.content.title)} · ${esc(fullName)}</p>
        <p class="q-text">${esc(q.text)}</p>
        <p class="answer-text">${esc(q.given)}</p>
        ${q.sample || q.answer ? `<p class="hint"><strong>Örnek cevap:</strong> ${esc(q.sample || q.answer)}</p>` : ''}
        ${Array.isArray(q.keywords) && q.keywords.length ? `<p class="hint"><strong>Anahtar kelimeler:</strong> ${esc(q.keywords.join(', '))}</p>` : ''}
        ${gradeFields({ result: q.result === 'pending' ? null : q.result, feedback: q.feedback || q.teacherFeedback })}`,
      ok: 'Kaydet',
      onBuild(d) {
        const okBtn = d.querySelector('[data-ok]');
        bindCounter(d);
        const upd = () => { picked = readGrade(d); okBtn.disabled = !picked.result; };
        d.addEventListener('change', upd);
        d.addEventListener('input', upd);
        upd();
      },
    });
    if (!ok || !picked?.result) return;
    const res = await postGrade({ contentId: it.content.id, studentNo: student.studentNo || no, qid: q.qid, result: picked.result, feedback: picked.feedback || undefined });
    if (res.redirected) return;
    if (!res.ok) { toast(res.msg); return; }
    toast('Değerlendirme kaydedildi.');
    invalidateClass();
    await renderStudent(box, no, { changed: true });
    box.querySelector(`button[data-grade="${CSS.escape(q.qid)}"][data-cid="${CSS.escape(it.content.id)}"]`)?.focus();
  });

  const ta = box.querySelector('#note-text');
  const cnt = box.querySelector('#note-count');
  let cntTimer;
  ta.addEventListener('input', () => {
    ta.removeAttribute('aria-invalid');
    clearTimeout(cntTimer);
    cntTimer = setTimeout(() => { cnt.textContent = `${ta.value.length} / 1000`; }, 400);
  });
  box.querySelector('#note-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = box.querySelector('#note-err');
    const text = ta.value.trim();
    if (!text) { err.innerHTML = `${icon('alert')}<span>Notu yazın.</span>`; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; }
    err.innerHTML = '';
    const btn = e.submitter || box.querySelector('#note-form button');
    btn.disabled = true;
    const res = await get('/api/teacher/notes', { method: 'POST', body: { studentNo: student.studentNo || no, text } });
    btn.disabled = false;
    if (res.redirected) return;
    if (!res.ok) { err.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
    ta.value = '';
    cnt.textContent = '0 / 1000';
    notes.push(res.data?.id ? res.data : { text, createdAt: new Date().toISOString(), replies: [] });
    box.querySelector('#note-list').innerHTML = noteList(notes);
    toast('Not veliye gönderildi.');
    invalidateClass();
  });
}
