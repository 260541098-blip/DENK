// İçerikler: taslaklar / gönderilenler, ödev düzenleyici, video yükleme (+ adım adım altyazı),
// gönder ve geri çek, kâğıt yazdırma, canlı soru ("Şimdi sor"), terim sözlüğü (TR/EN/AR).
// Kural: kaydetmek göndermez. Öğrenciye yalnız "Öğrencilere gönder" onayından sonra gider.
import { esc, icon, fmtDate, toast, confirmBox, LETTERS, qType, TYPE_LABEL, getTabToken } from './common.js';
import { ANLATIMLAR } from './anlatim-katalog.js';
import { renderTestWizard } from './t-test.js';
import { get, getClass, getTopics, addTopic, errorBox, invalidateClass, ic, backLink } from './t-store.js';

const MAX_VIDEO = 200 * 1024 * 1024;
let cache = [];
let liveTimer = null;

function stopLivePoll() {
  if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
}
window.addEventListener('hashchange', () => {
  if (!location.hash.startsWith('#icerik/canli')) stopLivePoll();
});

export async function renderContents(box, rest, opts = {}) {
  stopLivePoll();
  const [view, id] = rest;
  if (view === 'hazirla') return renderTestWizard(box, { code: id || null, zorluk: rest[2] || null, label: rest[3] || null });
  if (view === 'yeni-odev') return renderEditor(box, 'assignment', null, { ...opts, optional: false });
  if (view === 'yeni-test') return renderEditor(box, 'assignment', null, { ...opts, optional: true });
  if (view === 'yeni-video') return renderEditor(box, 'video', null, opts);
  if (view === 'duzenle' && id) return renderEditor(box, null, id, opts);
  if (view === 'canli') return renderLivePanel(box, opts);
  if (view === 'sozluk') return renderGlossaryPanel(box, opts);
  if (view === 'gorsel') return renderDiagramPanel(box, opts);
  return renderList(box, opts);
}

/* ---------------- liste ---------------- */
const targetText = (t) => (t === 'all' || t == null ? 'Tüm sınıf' : Array.isArray(t) ? `${t.length} öğrenci` : String(t));
const qCount = (c) => c.questionCount ?? c.assignment?.questions?.length ?? null;

function card(c) {
  const isVideo = c.type === 'video';
  const meta = [isVideo ? 'Video' : c.optional ? 'İsteğe bağlı test' : 'Ödev', c.topic || '', !isVideo && qCount(c) != null ? `${qCount(c)} soru` : ''].filter(Boolean);
  const id = esc(c.id);
  const title = esc(c.title || 'Adsız');
  const printLink = isVideo ? '' : `<a class="btn btn-quiet" href="/yazdir.html?content=${id}" target="_blank" rel="noopener">${ic('print', 18)}Yazdır<span class="visually-hidden">: ${title}</span></a>`;
  const liveBtn = isVideo ? '' : `<button type="button" class="btn btn-quiet" data-ask-live="${id}">${ic('live', 18)}Şimdi sor<span class="visually-hidden">: ${title}</span></button>`;

  let when = '';
  let actions = '';
  if (c.status === 'draft') {
    when = `Taslak · ${esc(fmtDate(c.createdAt))} oluşturuldu`;
    actions = `
      <button type="button" class="btn btn-primary" data-send="${id}">${icon('send')}Öğrencilere gönder<span class="visually-hidden">: ${title}</span></button>
      <a class="btn btn-quiet" href="#icerik/duzenle/${id}">Düzenle<span class="visually-hidden">: ${title}</span></a>
      ${liveBtn}${printLink}
      <button type="button" class="btn btn-text-danger" data-del="${id}">Sil<span class="visually-hidden">: ${title}</span></button>`;
  } else if (c.status === 'sent') {
    const n = c.targetCount ?? (Array.isArray(c.targets) ? c.targets.length : null);
    const doneTxt = c.doneCount != null && n != null ? ` · ${c.doneCount} / ${n} ${isVideo ? 'izledi' : 'teslim etti'}` : '';
    when = `${esc(fmtDate(c.sentAt, true))} gönderildi · ${esc(targetText(c.targets))}${doneTxt}${c.dueAt ? ` · Son gün ${esc(fmtDate(c.dueAt))}` : ''}`;
    actions = `
      <a class="btn btn-secondary" href="#sonuc/${id}">Sonuçları gör<span class="visually-hidden">: ${title}</span></a>
      ${isVideo ? '' : `<a class="btn btn-quiet" href="#sonuc/rapor/${id}">Rapor<span class="visually-hidden">: ${title}</span></a>`}
      ${liveBtn}${printLink}
      <button type="button" class="btn btn-text-danger" data-withdraw="${id}">Geri çek<span class="visually-hidden">: ${title}</span></button>`;
  } else {
    when = `Geri çekildi · öğrenciler görmüyor${c.sentAt ? ` · ${esc(fmtDate(c.sentAt))} gönderilmişti` : ''}`;
    actions = `<button type="button" class="btn btn-secondary" data-send="${id}">${icon('send')}Yeniden gönder<span class="visually-hidden">: ${title}</span></button>
      <a class="btn btn-quiet" href="#sonuc/${id}">Sonuçları gör<span class="visually-hidden">: ${title}</span></a>
      ${isVideo ? '' : `<a class="btn btn-quiet" href="#sonuc/rapor/${id}">Rapor<span class="visually-hidden">: ${title}</span></a>`}
      ${printLink}`;
  }
  return `<li class="item content-card is-${esc(c.status)}">
    <div class="item-head">
      <div>
        <h4>${title}</h4>
        <p class="item-meta">${icon(isVideo ? 'play' : 'doc', 18)}<span>${meta.map(esc).join(' · ')}</span></p>
        <p class="item-meta">${when}</p>
      </div>
      <div class="item-actions">${actions}</div>
    </div>
  </li>`;
}

async function renderList(box, opts) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const r = await get('/api/teacher/contents');
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderList(box, opts); return; }
  cache = Array.isArray(r.data) ? r.data : [];
  const drafts = cache.filter((c) => c.status === 'draft').sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const sent = cache.filter((c) => c.status === 'sent').sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt));
  const gone = cache.filter((c) => c.status === 'withdrawn');

  box.innerHTML = `
    <div class="sec-actions">
      <a class="btn btn-primary" href="#icerik/hazirla">${ic('spark', 18)}Müfredattan test hazırla</a>
      <a class="btn btn-secondary" href="#icerik/yeni-odev">${icon('plus')}Boş ödev</a>
      <a class="btn btn-secondary" href="#icerik/yeni-test">${icon('plus')}Boş test (isteğe bağlı)</a>
      <a class="btn btn-secondary" href="#mufredat">${ic('book', 18)}Müfredat ve soru bankası</a>
      <a class="btn btn-secondary" href="#icerik/yeni-video">${icon('upload')}Video ekle</a>
      <a class="btn btn-quiet" href="#icerik/canli">${ic('live', 18)}Canlı soru</a>
      <a class="btn btn-quiet" href="#icerik/gorsel">${ic('eye', 18)}Görselden öğrenme</a>
      <a class="btn btn-quiet" href="#icerik/sozluk">${ic('book', 18)}Terim sözlüğü</a>
    </div>
    <p class="sec-lead">Kaydettiğiniz her şey önce taslak olur. Öğrenciler yalnız gönderdiklerinizi görür.</p>

    <section class="content-group" aria-labelledby="dr-h">
      <h3 id="dr-h" class="sub-h" tabindex="-1">Taslaklar <span class="count-badge ${drafts.length ? '' : 'zero'}">${drafts.length}</span></h3>
      <p class="muted">Yalnız siz görürsünüz.</p>
      ${drafts.length ? `<ul class="item-list">${drafts.map(card).join('')}</ul>` : '<p class="empty">Taslak yok. Yeni ödev ya da video ekleyin.</p>'}
    </section>

    <section class="content-group" aria-labelledby="se-h">
      <h3 id="se-h" class="sub-h" tabindex="-1">Gönderilenler <span class="count-badge zero">${sent.length}</span></h3>
      <p class="muted">Öğrenciler bunları görüyor.</p>
      ${sent.length ? `<ul class="item-list">${sent.map(card).join('')}</ul>` : '<p class="empty">Henüz öğrencilere bir şey göndermediniz.</p>'}
    </section>

    ${gone.length ? `<details class="q-details gone">
      <summary>Geri çekilenler (${gone.length})<span>${icon('chevron')}</span></summary>
      <ul class="item-list">${gone.map(card).join('')}</ul>
    </details>` : ''}`;

  box.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.send) sendFlow(box, b.dataset.send);
    else if (b.dataset.withdraw) withdrawFlow(box, b.dataset.withdraw);
    else if (b.dataset.del) deleteFlow(box, b.dataset.del);
    else if (b.dataset.askLive) pickLiveQuestion(b.dataset.askLive);
  };
}

/* ---------------- Şimdi sor (canlı soru başlatma penceresi) ---------------- */
async function pickLiveQuestion(cid) {
  let c = cache.find((x) => x.id === cid);
  if (!c || !c.assignment?.questions) {
    const r = await get(`/api/teacher/contents/${encodeURIComponent(cid)}`);
    if (r.redirected) return;
    if (!r.ok) { toast(r.msg); return; }
    c = r.data;
  }
  const qs = c?.assignment?.questions || [];
  if (!qs.length) { toast('Bu ödevde soru yok.'); return; }
  let picked = qs[0].id;
  const ok = await confirmBox({
    title: `Canlı soru başlat: ${c.title}`,
    body: `<p>Seçtiğiniz soru tüm öğrencilerin ekranının üstünde açılır. Puana katılmaz, dağılımı anlık görürsünüz.</p>
      <fieldset class="target-set">
        <legend>Hangi soruyu soralım?</legend>
        ${qs.map((q, i) => `<label class="choice"><input type="radio" name="lq-pick" value="${esc(q.id)}" ${i === 0 ? 'checked' : ''}><span><strong>${i + 1}.</strong> ${esc(q.text)} <span class="q-type">${esc(TYPE_LABEL[qType(q)])}</span></span></label>`).join('')}
      </fieldset>`,
    ok: 'Şimdi sor',
    onBuild(d) {
      d.classList.add('wide-dialog');
      d.addEventListener('change', () => { picked = d.querySelector('input[name="lq-pick"]:checked')?.value || picked; });
    },
  });
  if (!ok) return;
  const res = await get('/api/teacher/live', { method: 'POST', body: { contentId: c.id, qid: picked } });
  if (res.redirected) return;
  if (!res.ok) { toast(res.msg); return; }
  toast('Canlı soru sınıfa gönderildi.');
  location.hash = '#icerik/canli';
}

/* ---------------- #icerik/canli (Canlı soru paneli, 2 sn yoklama) ---------------- */
function renderDist(lv) {
  const q = lv.question || {};
  const t = qType(q);
  const d = lv.distribution || {};
  if (t === 'mc') {
    const counts = d.mc || [0, 0, 0, 0];
    const max = Math.max(1, ...counts);
    return `<div class="dist-bars">${(q.options || []).map((opt, i) => {
      const n = counts[i] || 0;
      const isRight = i === q.answer;
      return `<div class="dist-row ${isRight ? 'is-right' : ''}">
        <span class="dist-label"><strong>${LETTERS[i]})</strong> ${esc(opt)}${isRight ? ` <span class="st st-done">${icon('check', 16)}Doğru</span>` : ''}</span>
        <span class="dist-track" aria-hidden="true"><span class="dist-fill" style="width:${(n / max) * 100}%"></span></span>
        <span class="dist-num">${n} kişi</span>
      </div>`;
    }).join('')}${d.blank ? `<p class="hint">Boş bırakan: ${d.blank} kişi</p>` : ''}</div>`;
  }
  if (t === 'tf') {
    const tf = d.tf || { true: 0, false: 0 };
    const max = Math.max(1, tf.true || 0, tf.false || 0);
    return `<div class="dist-bars">${[['true', 'Doğru', q.answer === true], ['false', 'Yanlış', q.answer === false]].map(([k, lbl, ok]) => {
      const n = tf[k] || 0;
      return `<div class="dist-row ${ok ? 'is-right' : ''}">
        <span class="dist-label">${lbl}${ok ? ` <span class="st st-done">${icon('check', 16)}Doğru</span>` : ''}</span>
        <span class="dist-track" aria-hidden="true"><span class="dist-fill" style="width:${(n / max) * 100}%"></span></span>
        <span class="dist-num">${n} kişi</span>
      </div>`;
    }).join('')}${d.blank ? `<p class="hint">Boş bırakan: ${d.blank} kişi</p>` : ''}</div>`;
  }
  if (t === 'match' || t === 'order') {
    const m = d[t] || { correct: 0, partial: 0, wrong: 0 };
    const max = Math.max(1, m.correct, m.partial, m.wrong);
    return `<div class="dist-bars">${[['Tam doğru', m.correct, true], ['Kısmen doğru', m.partial, false], ['Yanlış', m.wrong, false]].map(([lbl, n, ok]) => `
      <div class="dist-row ${ok ? 'is-right' : ''}">
        <span class="dist-label">${lbl}</span>
        <span class="dist-track" aria-hidden="true"><span class="dist-fill" style="width:${(n / max) * 100}%"></span></span>
        <span class="dist-num">${n} kişi</span>
      </div>`).join('')}</div>`;
  }
  if (t === 'fill') {
    const f = d.fill || { correct: 0, wrong: 0, samples: [] };
    const max = Math.max(1, f.correct, f.wrong);
    return `<div class="dist-bars">${[['Doğru', f.correct, true], ['Yanlış', f.wrong, false]].map(([lbl, n, ok]) => `
      <div class="dist-row ${ok ? 'is-right' : ''}">
        <span class="dist-label">${lbl}</span>
        <span class="dist-track" aria-hidden="true"><span class="dist-fill" style="width:${(n / max) * 100}%"></span></span>
        <span class="dist-num">${n} kişi</span>
      </div>`).join('')}</div>
      ${f.samples?.length ? `<p class="hint" style="margin-top:var(--s2)">Gelen cevaplar (isimsiz): ${f.samples.map((x) => `«${esc(x)}»`).join(', ')}</p>` : ''}`;
  }
  const openList = Array.isArray(d.open) ? d.open : [];
  return openList.length
    ? `<ul class="item-list">${openList.map((txt) => `<li class="item"><p class="answer-text">${esc(txt)}</p></li>`).join('')}</ul>`
    : '<p class="muted">Henüz açık uçlu cevap gelmedi.</p>';
}

async function renderLivePanel(box, opts) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [lr, cr] = await Promise.all([get('/api/teacher/live'), get('/api/teacher/contents')]);
  if (lr.redirected) return;
  if (!lr.ok) { box.innerHTML = `${backLink('#icerik', 'İçerikler')}${errorBox(lr.msg)}`; return; }
  const assignments = (cr.ok && Array.isArray(cr.data) ? cr.data : []).filter((c) => c.type === 'assignment');
  cache = cr.ok && Array.isArray(cr.data) ? cr.data : cache;

  const drawLive = (lv) => {
    const has = lv && lv.question;
    box.innerHTML = `
      ${backLink('#icerik', 'İçerikler')}
      <h3 class="sub-h" id="lv-h" tabindex="-1">${ic('live', 22)} Canlı soru</h3>
      <p class="sec-lead">Tek bir soruyu anında tüm sınıfa sorup cevap dağılımını görebilirsiniz. Puana katılmaz.</p>
      ${has ? `<section class="item live-panel">
        <div class="item-head">
          <div>
            <p class="status-line ${lv.active ? 'is-open' : 'is-closed'}"><span class="dot" aria-hidden="true"></span>${lv.active ? 'Canlı soru açık · 2 saniyede bir güncelleniyor' : 'Son canlı soru bitirildi'}</p>
            <h4>${esc(lv.question.text)} <span class="q-type">${esc(TYPE_LABEL[qType(lv.question)])}</span></h4>
            <p class="item-meta">${esc(lv.answered)} / ${esc(lv.total)} öğrenci cevapladı</p>
          </div>
          <div class="item-actions">
            ${lv.active ? `<button type="button" class="btn btn-danger" id="lv-stop">Soruyu bitir</button>` : ''}
          </div>
        </div>
        ${renderDist(lv)}
        <div class="lv-students" aria-label="Katılım">${(lv.students || []).map((s) => `<span class="sg-chip ${s.answered ? 'is-ok' : ''}">${s.answered ? icon('check', 16) : icon('clock', 16)}${esc(s.name)}</span>`).join('')}</div>
      </section>` : '<p class="empty">Şu an aktif bir canlı soru yok.</p>'}
      ${assignments.length ? `<section class="editor form" style="margin-top:var(--s5)">
        <h4 class="sub-h2">Yeni canlı soru başlat</h4>
        <div class="field">
          <label for="lv-asg">Ödev seçin</label>
          <select class="input" id="lv-asg">${assignments.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}${c.status === 'draft' ? ' (taslak)' : ''}</option>`).join('')}</select>
        </div>
        <div><button type="button" class="btn btn-primary" id="lv-start">${ic('live', 18)}Soru seç ve başlat</button></div>
      </section>` : ''}`;

    box.querySelector('#lv-start')?.addEventListener('click', () => pickLiveQuestion(box.querySelector('#lv-asg').value));
    box.querySelector('#lv-stop')?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      const res = await get('/api/teacher/live', { method: 'DELETE' });
      if (res.redirected) return;
      if (!res.ok) { e.target.disabled = false; toast(res.msg); return; }
      stopLivePoll();
      toast('Canlı soru bitirildi.');
      drawLive(res.data);
    });
  };

  let lastKey = JSON.stringify(lr.data);
  drawLive(lr.data);
  box.querySelector('#lv-h')?.focus();

  if (lr.data?.active) {
    liveTimer = setInterval(async () => {
      if (!location.hash.startsWith('#icerik/canli')) { stopLivePoll(); return; }
      const next = await get('/api/teacher/live');
      if (!next.ok) return;
      const k = JSON.stringify(next.data);
      if (k !== lastKey) { lastKey = k; drawLive(next.data); }
      if (!next.data?.active) stopLivePoll();
    }, 2000);
  }
}

/* ---------------- #icerik/sozluk (Terim sözlüğü: TR / EN / AR) ---------------- */
async function renderGlossaryPanel(box, opts) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [gr, tr] = await Promise.all([get('/api/teacher/glossary'), getTopics()]);
  if (gr.redirected || tr.redirected) return;
  if (!gr.ok) { box.innerHTML = `${backLink('#icerik', 'İçerikler')}${errorBox(gr.msg)}`; return; }
  const topics = tr.ok && Array.isArray(tr.data) ? tr.data : [];
  let items = Array.isArray(gr.data) ? gr.data : [];
  let topicFilter = '';

  const draw = () => {
    const shown = topicFilter ? items.filter((g) => g.topicId === topicFilter) : items;
    box.innerHTML = `
      ${backLink('#icerik', 'İçerikler')}
      <h3 class="sub-h" id="gl-h" tabindex="-1">${ic('book', 22)} Terim sözlüğü (TR / EN / AR)</h3>
      <p class="sec-lead">Eklediğiniz terimler öğrencilerin ödev ve sonuç ekranındaki “Sözlük” penceresinde ve yazdırılan çalışma kâğıdında görünür.</p>

      <form id="gl-form" class="editor form" novalidate>
        <h4 class="sub-h2">Yeni terim ekle</h4>
        <div class="ed-row">
          <div class="field">
            <label for="gl-topic">Konu</label>
            <select class="input" id="gl-topic">${topics.map((t) => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label for="gl-term">Terim</label>
            <input class="input" id="gl-term" maxlength="60" placeholder="Ör. Mitokondri">
          </div>
        </div>
        <div class="field">
          <label for="gl-tr">Türkçe açıklama</label>
          <textarea class="input textarea" id="gl-tr" rows="2" maxlength="300" placeholder="Kısa ve anlaşılır tanım…"></textarea>
        </div>
        <div class="ed-row">
          <div class="field">
            <label for="gl-en">English <span class="muted">(isteğe bağlı)</span></label>
            <input class="input" id="gl-en" maxlength="300" lang="en" placeholder="Mitochondrion">
          </div>
          <div class="field">
            <label for="gl-ar">العربية <span class="muted">(isteğe bağlı)</span></label>
            <input class="input" id="gl-ar" maxlength="300" dir="rtl" lang="ar" placeholder="ميتوكوندريا">
          </div>
        </div>
        <p class="form-err" id="gl-err" role="alert"></p>
        <div><button type="submit" class="btn btn-primary">${icon('plus')}Terim ekle</button></div>
      </form>

      <div class="field pick-content" style="margin-top:var(--s5)">
        <label for="gl-filter">Konuya göre filtrele</label>
        <select class="input" id="gl-filter">
          <option value="">Tüm konular (${items.length})</option>
          ${topics.map((t) => `<option value="${esc(t.id)}" ${t.id === topicFilter ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
        </select>
      </div>

      ${shown.length ? `<ul class="item-list gl-admin-list">${shown.map((g) => `<li class="item">
        <div class="item-head">
          <div>
            <h4>${esc(g.term)} <span class="dev-code">${esc(g.topic)}</span></h4>
            <p>${esc(g.tr)}</p>
            ${g.en ? `<p class="item-meta"><span><strong>EN:</strong> <span lang="en">${esc(g.en)}</span></span></p>` : ''}
            ${g.ar ? `<p class="item-meta"><span><strong>AR:</strong> <span dir="rtl" lang="ar">${esc(g.ar)}</span></span></p>` : ''}
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-text-danger" data-gl-del="${esc(g.id)}">${icon('trash', 18)}Sil</button>
          </div>
        </div>
      </li>`).join('')}</ul>` : '<p class="empty">Bu konuda henüz sözlük terimi yok.</p>'}`;

    box.querySelector('#gl-filter').addEventListener('change', (e) => { topicFilter = e.target.value; draw(); });
    box.querySelector('#gl-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = box.querySelector('#gl-err');
      const topicId = box.querySelector('#gl-topic').value;
      const term = box.querySelector('#gl-term').value.trim();
      const trVal = box.querySelector('#gl-tr').value.trim();
      const en = box.querySelector('#gl-en').value.trim();
      const ar = box.querySelector('#gl-ar').value.trim();
      if (!term || !trVal) { err.innerHTML = `${icon('alert')}<span>Terim ve Türkçe açıklama zorunludur.</span>`; return; }
      err.innerHTML = '';
      const res = await get('/api/teacher/glossary', { method: 'POST', body: { topicId, term, tr: trVal, en: en || undefined, ar: ar || undefined } });
      if (res.redirected) return;
      if (!res.ok) { err.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
      items.push(res.data);
      items.sort((a, b) => a.term.localeCompare(b.term, 'tr'));
      toast(`“${term}” sözlüğe eklendi.`);
      draw();
    });
    box.querySelectorAll('[data-gl-del]').forEach((b) => b.addEventListener('click', async () => {
      b.disabled = true;
      const res = await get(`/api/teacher/glossary/${encodeURIComponent(b.dataset.glDel)}`, { method: 'DELETE' });
      if (res.redirected) return;
      if (!res.ok) { b.disabled = false; toast(res.msg); return; }
      items = items.filter((x) => x.id !== b.dataset.glDel);
      toast('Terim silindi.');
      draw();
    }));
  };
  draw();
  box.querySelector('#gl-h')?.focus();
}

/* ---------------- gönder ---------------- */
async function sendFlow(box, id) {
  const c = cache.find((x) => x.id === id);
  if (!c) return;
  if (c.type === 'video' && c.video && !c.video.file && !c.video.url && !c.video.anim && !(c.video.steps && c.video.steps.length)) {
    const go = await confirmBox({
      title: 'Bu videoda dosya yok',
      body: '<p>Öğrenciler yalnız başlığı ve notu görür, video oynamaz. Önce düzenleyip dosya yüklemeniz önerilir.</p>',
      ok: 'Yine de devam et', cancel: 'Vazgeç',
    });
    if (!go) return;
  }
  const cr = await getClass();
  if (cr.redirected) return;
  if (!cr.ok) { toast(cr.msg); return; }
  const studs = cr.data;
  const total = studs.length;
  let chosen = 'all';
  const body = `
    <p><strong>${esc(c.title)}</strong> · ${c.type === 'video' ? 'Video' : 'Ödev'}</p>
    <fieldset class="target-set">
      <legend>Kime gitsin?</legend>
      <label class="choice"><input type="radio" name="tg" value="all" checked><span>Tüm sınıf <span class="muted">(${total} öğrenci)</span></span></label>
      <label class="choice"><input type="radio" name="tg" value="some"><span>Seçili öğrenciler</span></label>
      <div class="pick" id="pick" hidden>
        ${studs.map((s) => `<label class="choice"><input type="checkbox" name="st" value="${esc(s.studentNo)}"><span>${esc(s.name)} <span class="muted">No ${esc(s.studentNo)}</span></span></label>`).join('')}
      </div>
    </fieldset>
    <p class="send-count" id="send-count" aria-live="polite"></p>
    <p class="hint">Gönderdikten sonra soruları değiştiremezsiniz. Gerekirse geri çekebilirsiniz.</p>`;
  const ok = await confirmBox({
    title: 'Öğrencilere gönder', body, ok: 'Gönder', cancel: 'Vazgeç',
    onBuild(d) {
      const okBtn = d.querySelector('[data-ok]');
      const upd = () => {
        const mode = d.querySelector('input[name=tg]:checked').value;
        d.querySelector('#pick').hidden = mode !== 'some';
        const picked = [...d.querySelectorAll('input[name=st]:checked')].map((x) => x.value);
        chosen = mode === 'all' ? 'all' : picked;
        const n = mode === 'all' ? total : picked.length;
        d.querySelector('#send-count').innerHTML = n
          ? `Bu içerik <strong>${n} öğrenciye</strong> gidecek.`
          : 'En az bir öğrenci seçin.';
        okBtn.disabled = n === 0;
        okBtn.textContent = n ? `${n} öğrenciye gönder` : 'Gönder';
      };
      d.addEventListener('change', upd);
      upd();
    },
  });
  if (!ok) return;
  const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}/send`, { method: 'POST', body: { targets: chosen } });
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  const n = r.data?.targetCount ?? (chosen === 'all' ? total : chosen.length);
  toast(`Gönderildi. ${n} öğrenci “${c.title}” içeriğini görecek.`);
  invalidateClass();
  await renderList(box);
  box.querySelector('#se-h')?.focus();
}

async function withdrawFlow(box, id) {
  const c = cache.find((x) => x.id === id);
  if (!c) return;
  const ok = await confirmBox({
    title: 'Geri çekilsin mi?',
    body: `<p><strong>${esc(c.title)}</strong> öğrencilerin listesinden kalkar.</p><p>Teslim edilmiş sonuçlar silinmez; Sonuçlar bölümünde kalır.</p>`,
    ok: 'Geri çek', danger: true,
  });
  if (!ok) return;
  const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}/withdraw`, { method: 'POST' });
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  toast(`“${c.title}” geri çekildi. Öğrenciler artık görmüyor.`);
  invalidateClass();
  await renderList(box);
  box.querySelector('#se-h')?.focus();
}

async function deleteFlow(box, id) {
  const c = cache.find((x) => x.id === id);
  if (!c) return;
  const ok = await confirmBox({
    title: 'Taslak silinsin mi?',
    body: `<p><strong>${esc(c.title)}</strong> kalıcı olarak silinir. Bu geri alınamaz.</p>`,
    ok: 'Sil', danger: true,
  });
  if (!ok) return;
  const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  toast('Taslak silindi.');
  await renderList(box);
  box.querySelector('#dr-h')?.focus();
}

/* ---------------- düzenleyici ---------------- */
let qSeq = 0;
const MAX_PAIRS = 6;
const MIN_PAIRS = 2;
function pairRow(k, n, p = {}) {
  const id = `${k}-p${++qSeq}`;
  return `<div class="pair-row">
    <span class="opt-letter" aria-hidden="true">${n}</span>
    <label class="visually-hidden" for="${id}-l">Çift ${n}, sol</label>
    <input class="input" id="${id}-l" data-role="left" value="${esc(p.left || '')}" maxlength="200">
    <label class="visually-hidden" for="${id}-r">Çift ${n}, sağ</label>
    <input class="input" id="${id}-r" data-role="right" value="${esc(p.right || '')}" maxlength="200">
    <button type="button" class="btn btn-text-danger" data-delpair>${icon('trash', 18)}<span class="visually-hidden">Çift ${n} sil</span></button>
  </div>`;
}
function orderRow(k, n, val = '') {
  const id = `${k}-ord${++qSeq}`;
  return `<div class="pair-row ft-step-row order-row">
    <span class="opt-letter" aria-hidden="true">${n}</span>
    <label class="visually-hidden" for="${id}">Sıra ${n}</label>
    <input class="input" id="${id}" data-role="order-item" value="${esc(val)}" maxlength="200" placeholder="Doğru sıradaki ${n}. öğe…">
    <button type="button" class="btn btn-text-danger" data-delord>${icon('trash', 18)}<span class="visually-hidden">Sıra ${n} sil</span></button>
  </div>`;
}
function qBlock(q = {}) {
  const k = `q${++qSeq}`;
  const t = qType(q);
  const opts = t === 'mc' && q.options ? [q.options[0] || '', q.options[1] || '', q.options[2] || '', q.options[3] || ''] : ['', '', '', ''];
  const pairs = t === 'match' && Array.isArray(q.pairs) && q.pairs.length ? q.pairs : [{}, {}, {}];
  const ordItems = t === 'order' && Array.isArray(q.items) && q.items.length ? q.items : ['', '', ''];
  const accList = t === 'fill' && Array.isArray(q.accepted) ? q.accepted.filter((x) => x !== q.answer) : [];
  const curJson = q.curriculum ? esc(JSON.stringify(q.curriculum)) : '';
  return `<fieldset class="q-edit" data-q="${k}" data-qid="${esc(q.id || '')}" data-cur="${curJson}" data-diff="${esc(q.difficulty || '')}" data-bank="${esc(q.bankId || '')}">
    <legend>Soru <span class="q-num"></span>${q.curriculum?.code ? ` · ${esc(q.curriculum.code)}` : ''}</legend>
    <div class="field q-type-field">
      <label for="${k}-type">Soru türü</label>
      <select class="input" id="${k}-type" data-role="type">
        ${Object.entries(TYPE_LABEL).map(([v, l]) => `<option value="${v}" ${v === t ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label for="${k}-t">Soru metni</label>
      <textarea class="input textarea" id="${k}-t" rows="2" data-role="text">${esc(q.text || '')}</textarea>
    </div>
    <div class="opts" role="group" aria-label="Seçenekler ve doğru cevap" data-body="mc" ${t === 'mc' ? '' : 'hidden'}>
      <p class="hint">İlkokul için 3 seçenek (D boş bırakılabilir), ortaokul için 4 seçenek kullanabilirsiniz.</p>
      ${[0, 1, 2, 3].map((i) => `<div class="opt-row">
        <label class="opt-letter" for="${k}-o${i}">${LETTERS[i]}<span class="visually-hidden"> seçeneği</span></label>
        <input class="input" id="${k}-o${i}" data-role="opt" value="${esc(opts[i] || '')}" placeholder="${i === 3 ? 'İsteğe bağlı (4. şık)' : ''}">
        <label class="opt-correct"><input type="radio" id="${k}-a${i}" name="${k}-ans" value="${i}" ${t === 'mc' && q.answer === i ? 'checked' : ''}><span>Doğru<span class="visually-hidden"> cevap: ${LETTERS[i]}</span></span></label>
      </div>`).join('')}
    </div>
    <fieldset class="target-set" data-body="tf" ${t === 'tf' ? '' : 'hidden'}>
      <legend>Doğru cevap</legend>
      <div class="grade-opts">
        <label class="opt-correct"><input type="radio" id="${k}-tf1" name="${k}-tf" value="true" ${t === 'tf' && q.answer === true ? 'checked' : ''}><span>Doğru</span></label>
        <label class="opt-correct"><input type="radio" id="${k}-tf2" name="${k}-tf" value="false" ${t === 'tf' && q.answer === false ? 'checked' : ''}><span>Yanlış</span></label>
      </div>
    </fieldset>
    <div class="open-body" data-body="fill" ${t === 'fill' ? '' : 'hidden'}>
      <div class="field">
        <label for="${k}-fa">Doğru cevap</label>
        <input class="input" id="${k}-fa" data-role="fill-ans" maxlength="200" value="${esc(t === 'fill' ? q.answer || '' : '')}">
      </div>
      <div class="field">
        <label for="${k}-facc">Kabul edilen diğer yazımlar <span class="muted">(isteğe bağlı, virgülle ayırın)</span></label>
        <input class="input" id="${k}-facc" data-role="fill-acc" maxlength="400" value="${esc(accList.join(', '))}" placeholder="Ör. kış mevsimi">
      </div>
    </div>
    <div class="pairs" role="group" aria-label="Eşleşen çiftler" data-body="match" ${t === 'match' ? '' : 'hidden'}>
      <p class="hint">Her satıra birbirine ait iki şey yazın. Sınıflandırma için aynı sağ etiketi kullanabilirsiniz. ${MIN_PAIRS}–${MAX_PAIRS} çift.</p>
      <div class="pair-head" aria-hidden="true"><span></span><span>Sol</span><span>Sağ (eşi)</span><span></span></div>
      <div class="pair-list">${pairs.map((p, i) => pairRow(k, i + 1, p)).join('')}</div>
      <button type="button" class="btn btn-quiet" id="${k}-addp" data-addpair>${icon('plus', 18)}Çift ekle</button>
    </div>
    <div class="pairs" role="group" aria-label="Doğru sıralama" data-body="order" ${t === 'order' ? '' : 'hidden'}>
      <p class="hint">Öğeleri doğru sırayla yazın (2–8 öğe). Öğrenciye karışık sırada gösterilir.</p>
      <div class="order-list pair-list">${ordItems.map((it, i) => orderRow(k, i + 1, it)).join('')}</div>
      <button type="button" class="btn btn-quiet" id="${k}-addo" data-addord>${icon('plus', 18)}Adım ekle</button>
    </div>
    <div class="open-body" data-body="open" ${t === 'open' ? '' : 'hidden'}>
      <div class="field">
        <label for="${k}-s">Örnek cevap (öğrenci görmez)</label>
        <textarea class="input textarea" id="${k}-s" rows="3" maxlength="2000" data-role="sample" aria-describedby="${k}-sh">${esc(t === 'open' ? q.sample || '' : '')}</textarea>
        <span class="hint" id="${k}-sh">İsteğe bağlı. Değerlendirirken size hatırlatılır.</span>
      </div>
      <div class="field max-field">
        <label for="${k}-m">En fazla karakter</label>
        <input class="input" type="number" id="${k}-m" data-role="maxlen" min="50" max="2000" step="50" inputmode="numeric" value="${esc(t === 'open' && q.maxLen ? q.maxLen : 1000)}" aria-describedby="${k}-mh">
        <span class="hint" id="${k}-mh">50 ile 2000 arası.</span>
      </div>
    </div>
    <div class="field">
      <label for="${k}-exp">Açıklama <span class="muted">(isteğe bağlı, teslimden sonra öğrenci görür)</span></label>
      <input class="input" id="${k}-exp" data-role="explanation" maxlength="600" value="${esc(q.explanation || '')}" placeholder="Doğru cevabın kısa gerekçesi…">
    </div>
    <div class="q-foot"><button type="button" class="btn btn-text-danger" data-delq>${icon('trash', 18)}Bu soruyu sil</button></div>
  </fieldset>`;
}

function vStepBlock(st = {}) {
  const k = `vs${++qSeq}`;
  return `<fieldset class="q-edit vstep-edit">
    <legend>Adım <span class="vs-num"></span></legend>
    <div class="field"><label for="${k}-t">Başlık</label><input class="input" id="${k}-t" data-vs="title" maxlength="120" value="${esc(st.title || '')}"></div>
    <div class="field"><label for="${k}-x">Anlatım / Altyazı metni</label><textarea class="input textarea" id="${k}-x" rows="2" data-vs="text" maxlength="600">${esc(st.text || '')}</textarea></div>
    <div class="field"><label for="${k}-s">Kısa ve sade anlatım <span class="muted">(isteğe bağlı)</span></label><input class="input" id="${k}-s" data-vs="simple" maxlength="400" value="${esc(st.simple || '')}"></div>
    <div class="field"><label for="${k}-d">Sesli betimleme: ekranda ne var? <span class="muted">(isteğe bağlı)</span></label><input class="input" id="${k}-d" data-vs="desc" maxlength="600" value="${esc(st.desc || '')}"></div>
    <div class="q-foot"><button type="button" class="btn btn-text-danger" data-delvs>${icon('trash', 18)}Adımı sil</button></div>
  </fieldset>`;
}

function renumPairs(f) {
  const rows = [...f.querySelectorAll('[data-body=match] .pair-row')];
  rows.forEach((r, i) => {
    const n = i + 1;
    r.querySelector('.opt-letter').textContent = String(n);
    const [ll, rl] = r.querySelectorAll('label');
    ll.textContent = `Çift ${n}, sol`;
    rl.textContent = `Çift ${n}, sağ`;
    const del = r.querySelector('[data-delpair]');
    del.disabled = rows.length <= MIN_PAIRS;
    del.innerHTML = `${icon('trash', 18)}<span class="visually-hidden">Çift ${n} sil</span>`;
  });
  f.querySelector('[data-addpair]').disabled = rows.length >= MAX_PAIRS;
}

function renumOrder(f) {
  const rows = [...f.querySelectorAll('.order-row')];
  rows.forEach((r, i) => {
    r.querySelector('.opt-letter').textContent = String(i + 1);
    r.querySelector('[data-delord]').disabled = rows.length <= 2;
  });
  const add = f.querySelector('[data-addord]');
  if (add) add.disabled = rows.length >= 8;
}

function renumber(form) {
  const qs = [...form.querySelectorAll('.q-edit')];
  qs.forEach((f, i) => {
    f.querySelector('.q-num').textContent = String(i + 1);
    const del = f.querySelector('[data-delq]');
    del.disabled = qs.length === 1;
    del.innerHTML = `${icon('trash', 18)}Bu soruyu sil<span class="visually-hidden">: soru ${i + 1}</span>`;
    renumPairs(f);
    renumOrder(f);
  });
  form.querySelector('#q-total').textContent = `${qs.length} soru`;
}

function readQuestion(f, n, errs) {
  const t = f.querySelector('[data-role=type]').value;
  const tEl = f.querySelector('[data-role=text]');
  if (!tEl.value.trim()) errs.push([tEl, `Soru ${n}: soru metnini yazın.`]);
  const q = { type: t, text: tEl.value.trim() };
  const exp = (f.querySelector('[data-role=explanation]')?.value || '').trim();
  if (exp) q.explanation = exp;
  if (f.dataset.diff) q.difficulty = f.dataset.diff;
  if (f.dataset.bank) q.bankId = f.dataset.bank;
  if (f.dataset.cur) { try { q.curriculum = JSON.parse(f.dataset.cur); } catch {} }

  if (t === 'mc') {
    const oEls = [...f.querySelectorAll('[data-role=opt]')];
    const ans = f.querySelector(`input[name="${f.dataset.q}-ans"]:checked`);
    const vals = oEls.map((o) => o.value.trim());
    // İlk 3 şık dolu ve 4. şık boşsa 3 şıklı ilkokul testi olarak kaydet
    const use3 = vals[0] && vals[1] && vals[2] && !vals[3];
    const opts = use3 ? vals.slice(0, 3) : vals;
    const emptyOpt = (use3 ? oEls.slice(0, 3) : oEls).find((o) => !o.value.trim());
    if (emptyOpt) errs.push([emptyOpt, `Soru ${n}: en az ilk 3 seçeneği (ya da 4 seçeneği) doldurun.`]);
    const ansIdx = ans ? Number(ans.value) : null;
    if (ansIdx == null || ansIdx >= opts.length) errs.push([f.querySelector(`input[name="${f.dataset.q}-ans"]`), `Soru ${n}: dolu bir seçeneği doğru cevap olarak işaretleyin.`]);
    Object.assign(q, { options: opts, answer: ansIdx });
  } else if (t === 'tf') {
    const ans = f.querySelector(`input[name="${f.dataset.q}-tf"]:checked`);
    if (!ans) errs.push([f.querySelector(`input[name="${f.dataset.q}-tf"]`), `Soru ${n}: doğru cevap “Doğru” mu “Yanlış” mı, işaretleyin.`]);
    q.answer = ans ? ans.value === 'true' : null;
  } else if (t === 'fill') {
    const aEl = f.querySelector('[data-role=fill-ans]');
    const ans = aEl.value.trim();
    if (!ans) errs.push([aEl, `Soru ${n}: boşluk doldurma doğru cevabını yazın.`]);
    const extra = (f.querySelector('[data-role=fill-acc]').value || '').split(',').map((x) => x.trim()).filter(Boolean);
    q.answer = ans;
    q.accepted = [ans, ...extra].filter(Boolean);
  } else if (t === 'match') {
    const rows = [...f.querySelectorAll('.pair-row:not(.order-row)')];
    const pairs = rows.map((r) => ({ l: r.querySelector('[data-role=left]'), r: r.querySelector('[data-role=right]') }));
    const empty = pairs.flatMap((p) => [p.l, p.r]).find((x) => !x.value.trim());
    if (empty) errs.push([empty, `Soru ${n}: her çiftin iki tarafını da doldurun.`]);
    if (rows.length < MIN_PAIRS || rows.length > MAX_PAIRS) errs.push([f.querySelector('[data-addpair]'), `Soru ${n}: ${MIN_PAIRS}–${MAX_PAIRS} çift olmalı.`]);
    q.pairs = pairs.map((p) => ({ left: p.l.value.trim(), right: p.r.value.trim() }));
  } else if (t === 'order') {
    const els = [...f.querySelectorAll('[data-role=order-item]')];
    const empty = els.find((x) => !x.value.trim());
    if (empty) errs.push([empty, `Soru ${n}: tüm sıralama adımlarını doldurun.`]);
    q.items = els.map((x) => x.value.trim());
  } else {
    const mEl = f.querySelector('[data-role=maxlen]');
    const m = Number(mEl.value);
    if (!Number.isInteger(m) || m < 50 || m > 2000) errs.push([mEl, `Soru ${n}: en fazla karakter 50 ile 2000 arasında olmalı.`]);
    q.maxLen = m;
    const smp = f.querySelector('[data-role=sample]').value.trim();
    if (smp) q.sample = smp;
  }
  if (f.dataset.qid) q.id = f.dataset.qid;
  return q;
}

async function renderEditor(box, type, id, opts) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const tr = await getTopics();
  if (tr.redirected) return;
  if (!tr.ok) { box.innerHTML = errorBox(tr.msg); box.querySelector('[data-retry]').onclick = () => renderEditor(box, type, id, opts); return; }
  let c = null;
  if (id) {
    c = cache.find((x) => x.id === id);
    if (!c || (c.type === 'assignment' && !c.assignment) || (c.type === 'video' && !c.video)) {
      const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}`);
      if (r.redirected) return;
      if (r.ok && r.data?.id) c = r.data;
      else {
        const l = await get('/api/teacher/contents?status=draft');
        if (l.redirected) return;
        c = (Array.isArray(l.data) ? l.data : []).find((x) => x.id === id) || c;
      }
    }
    if (!c) { box.innerHTML = `<p><a class="back-link" href="#icerik">${icon('arrowLeft')}İçerikler</a></p><p class="empty">Bu içerik bulunamadı.</p>`; return; }
    if (c.status !== 'draft') { box.innerHTML = `<p><a class="back-link" href="#icerik">${icon('arrowLeft')}İçerikler</a></p><p class="empty">Gönderilmiş içerik düzenlenemez. Değiştirmek için geri çekip yeni bir taslak oluşturun.</p>`; return; }
    type = c.type;
  }
  const isVideo = type === 'video';
  const topics = tr.data;
  const topicId = c?.topicId || topics[0]?.id || '';
  const due = c?.dueAt ? new Date(c.dueAt).toISOString().slice(0, 10) : '';
  const optional = !isVideo && (c ? !!c.optional : !!opts?.optional);
  const heading = id ? (isVideo ? 'Video taslağını düzenle' : optional ? 'Test taslağını düzenle' : 'Ödev taslağını düzenle') : (isVideo ? 'Video ekle' : optional ? 'Yeni test (isteğe bağlı)' : 'Yeni ödev');
  let mediaFile = c?.video?.file || null;
  const existingSteps = Array.isArray(c?.video?.steps) ? c.video.steps : [];

  box.innerHTML = `
    <p><a class="back-link" href="#icerik">${icon('arrowLeft')}İçerikler</a></p>
    <form class="editor form" id="ed" novalidate>
      <h3 id="ed-h" class="sub-h" tabindex="-1">${heading}</h3>
      <div id="ed-errs" tabindex="-1"></div>
      <div class="ed-row">
        <div class="field">
          <label for="ed-title">Başlık</label>
          <input class="input" id="ed-title" value="${esc(c?.title || '')}" maxlength="120">
        </div>
        <div class="field">
          <label for="ed-topic">Konu</label>
          <select class="input" id="ed-topic">
            ${topics.map((t) => `<option value="${esc(t.id)}" ${t.id === topicId ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
            ${topics.length ? '' : '<option value="">Önce konu ekleyin</option>'}
          </select>
          <details class="new-topic">
            <summary>Yeni konu ekle</summary>
            <div class="inline-add">
              <label class="visually-hidden" for="ed-newtopic">Yeni konu adı</label>
              <input class="input" id="ed-newtopic" placeholder="Ör. Hücre bölünmesi" maxlength="80">
              <button type="button" class="btn btn-quiet" id="ed-addtopic">Ekle</button>
            </div>
          </details>
        </div>
        ${isVideo ? '' : `<div class="field">
          <label for="ed-due">Son gün <span class="muted">(isteğe bağlı)</span></label>
          <input class="input" type="date" id="ed-due" value="${esc(due)}">
        </div>`}
      </div>

      ${isVideo ? `
      <div class="field">
        <label for="ed-anim">Hazır animasyonlu anlatım <span class="muted">(isteğe bağlı)</span></label>
        <select class="input" id="ed-anim" aria-describedby="ed-anim-hint">
          <option value="">Yok, kendi videomu yükleyeceğim</option>
          ${ANLATIMLAR.map((a) => `<option value="${esc(a.id)}" ${c?.video?.anim === a.id ? 'selected' : ''}>${esc(a.sinif)}. sınıf ${esc(a.ders)} · ${esc(a.title)}</option>`).join('')}
        </select>
        <span class="hint" id="ed-anim-hint">Seslendirmeli, altyazılı ve sesli betimlemeli; 2B ve 3B sürümü var. Öğrenci ardından aynı konunun 3B deneyini kendisi yapabilir. Senaryolar yapay zekâ ile hazırlandı, göndermeden önce izleyip kontrol edin.</span>
      </div>
      <div class="field">
        <label for="ed-file">Video dosyası</label>
        <input class="input file" type="file" id="ed-file" accept="video/mp4,video/webm" aria-describedby="ed-file-hint ed-up">
        <span class="hint" id="ed-file-hint">MP4 ya da WebM, en fazla 200 MB. Dosya bu bilgisayardaki sunucuya yüklenir; internet gerekmez.</span>
        <div class="upload" id="ed-up" aria-live="polite">${mediaFile ? `<p class="st st-done">${icon('check', 18)}<span>Dosya yüklü.</span></p>` : ''}</div>
      </div>
      <div class="field">
        <label for="ed-note">Öğrencilere not <span class="muted">(isteğe bağlı)</span></label>
        <textarea class="input textarea" id="ed-note" rows="3" maxlength="500">${esc(c?.video?.note || '')}</textarea>
      </div>
      <details class="q-details" ${existingSteps.length ? 'open' : ''}>
        <summary>Adım adım yazılı anlatım, altyazı ve sesli betimleme (isteğe bağlı)<span>${icon('chevron')}</span></summary>
        <p class="hint" style="margin-block:var(--s2)">İşitme ya da görme desteğine ihtiyaç duyan öğrenciler için videonun adım adım yazılı metnini, sade sürümünü ve betimlemesini ekleyebilirsiniz.</p>
        <div id="vs-list" class="pair-list">${existingSteps.map(vStepBlock).join('')}</div>
        <div style="margin-top:var(--s2)"><button type="button" class="btn btn-secondary" id="vs-add">${icon('plus', 18)}Anlatım adımı ekle</button></div>
      </details>` : `
      <fieldset class="target-set kind-set">
        <legend>Bu ne?</legend>
        <div class="grade-opts">
          <label class="opt-correct"><input type="radio" name="ed-kind" value="hw" ${optional ? '' : 'checked'}><span>Ödev: herkes yapar, sıradaki işine eklenir</span></label>
          <label class="opt-correct"><input type="radio" name="ed-kind" value="test" ${optional ? 'checked' : ''}><span>İsteğe bağlı test: öğrenci isterse çözer</span></label>
        </div>
      </fieldset>

      <details class="q-details ai-gen" id="ai-gen">
        <summary>${ic('spark', 18)}Yapay zekâ ile soru oluştur<span>${icon('chevron')}</span></summary>
        <p class="hint">Bilgiler müfredat soru bankasından alınır, yapay zekâ soruyu yeniden yazar. Bu bilgisayarda çalışır, internet gerekmez. Öneriler aşağıya eklenir; kaydetmeden önce her birini okuyup düzeltin.</p>
        <div class="ed-row">
          <div class="field"><label for="ai-topic">Konu</label><input class="input" id="ai-topic" maxlength="120" placeholder="Ör. Mevsimlerin oluşumu"></div>
          <div class="field"><label for="ai-grade">Sınıf</label><select class="input" id="ai-grade">${[1, 2, 3, 4, 5, 6, 7, 8].map((g) => `<option value="${g}">${g}. sınıf</option>`).join('')}</select></div>
          <div class="field"><label for="ai-subject">Ders</label><input class="input" id="ai-subject" maxlength="60" placeholder="Ör. Fen Bilimleri"></div>
        </div>
        <div class="ed-row">
          <div class="field"><label for="ai-kind">Soru türü</label><select class="input" id="ai-kind"><option value="mc">Test (4 şık)</option><option value="tf">Doğru-yanlış</option></select></div>
          <div class="field"><label for="ai-diff">Zorluk</label><select class="input" id="ai-diff"><option value="kolay">Kolay</option><option value="orta" selected>Orta</option><option value="zor">Zor</option></select></div>
          <div class="field"><label for="ai-count">Kaç soru?</label><select class="input" id="ai-count">${[1, 2, 3, 4, 5].map((n) => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        </div>
        <button type="button" class="btn btn-primary" id="ai-go">Soru öner</button>
        <div id="ai-out" role="status" aria-live="polite"></div>
      </details>

      <div class="q-head"><h4 class="sub-h2">Sorular</h4><span class="muted" id="q-total"></span></div>
      <p class="hint">Her soru için türü seçin: test, doğru-yanlış, eşleştirme ya da açık uçlu. Doğru cevaplar öğrenciye teslimden sonra gösterilir. Açık uçlu cevapları siz değerlendirirsiniz.</p>
      <div id="q-list">${(c?.assignment?.questions?.length ? c.assignment.questions : [{}]).map(qBlock).join('')}</div>
      <button type="button" class="btn btn-secondary" id="q-add">${icon('plus')}Soru ekle</button>`}

      <div class="ed-foot">
        <button type="submit" class="btn btn-primary" id="ed-save">Taslak olarak kaydet</button>
        <a class="btn btn-quiet" href="#icerik">Vazgeç</a>
        <p class="hint">Kaydetmek öğrencilere göndermez. Göndermek için taslaklardan “Öğrencilere gönder”i seçin.</p>
      </div>
    </form>`;
  const form = box.querySelector('#ed');
  if (!isVideo) renumber(form);
  const renumVs = () => {
    [...form.querySelectorAll('.vstep-edit')].forEach((f, i) => { f.querySelector('.vs-num').textContent = String(i + 1); });
  };
  if (isVideo) renumVs();
  box.querySelector('#ed-h').focus();

  // yeni konu
  box.querySelector('#ed-addtopic').addEventListener('click', async () => {
    const inp = box.querySelector('#ed-newtopic');
    const title = inp.value.trim();
    if (!title) { inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
    const r = await get('/api/teacher/topics', { method: 'POST', body: { title } });
    if (r.redirected) return;
    if (!r.ok) { toast(r.msg); return; }
    const t = r.data?.id ? r.data : { id: r.data?.topic?.id, title };
    addTopic(t);
    const sel = box.querySelector('#ed-topic');
    sel.querySelector('option[value=""]')?.remove();
    sel.insertAdjacentHTML('beforeend', `<option value="${esc(t.id)}">${esc(t.title)}</option>`);
    sel.value = t.id;
    inp.value = '';
    inp.removeAttribute('aria-invalid');
    box.querySelector('.new-topic').open = false;
    toast(`“${t.title}” konusu eklendi ve seçildi.`);
    sel.focus();
  });

  if (isVideo) {
    box.querySelector('#vs-add').addEventListener('click', () => {
      const list = box.querySelector('#vs-list');
      if (list.children.length >= 12) return;
      list.insertAdjacentHTML('beforeend', vStepBlock());
      renumVs();
      list.lastElementChild.querySelector('input').focus();
    });
    box.querySelector('#vs-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-delvs]');
      if (!b) return;
      b.closest('.vstep-edit').remove();
      renumVs();
    });
  } else {
    // yapay zekâ ile soru önerisi
    const aiTopic = box.querySelector('#ai-topic');
    const syncTopic = () => { if (!aiTopic.dataset.touched) aiTopic.value = box.querySelector('#ed-topic')?.selectedOptions[0]?.textContent.trim() || ''; };
    syncTopic();
    aiTopic.addEventListener('input', () => { aiTopic.dataset.touched = '1'; });
    box.querySelector('#ed-topic').addEventListener('change', syncTopic);
    get('/api/teacher/curriculum/profile').then((p) => {
      if (!p.ok || !p.data) return;
      if (p.data.sinif) box.querySelector('#ai-grade').value = String(p.data.sinif);
      if (p.data.ders && !box.querySelector('#ai-subject').value) box.querySelector('#ai-subject').value = p.data.ders;
    });
    box.querySelector('#ai-go').addEventListener('click', async () => {
      const out = box.querySelector('#ai-out');
      const go = box.querySelector('#ai-go');
      if (aiTopic.value.trim().length < 2) { aiTopic.setAttribute('aria-invalid', 'true'); aiTopic.focus(); out.innerHTML = '<p class="hint">Önce konuyu yazın.</p>'; return; }
      aiTopic.removeAttribute('aria-invalid');
      go.disabled = true;
      out.innerHTML = '<p class="loading">Sorular hazırlanıyor… Bu 10–60 saniye sürebilir.</p>';
      const r = await get('/api/teacher/ai/questions', { method: 'POST', body: {
        topic: aiTopic.value.trim(), grade: box.querySelector('#ai-grade').value, subject: box.querySelector('#ai-subject').value.trim(),
        kind: box.querySelector('#ai-kind').value, difficulty: box.querySelector('#ai-diff').value, count: Number(box.querySelector('#ai-count').value),
      } });
      go.disabled = false;
      if (r.redirected) return;
      if (!r.ok) { out.innerHTML = `<div class="notice warn">${icon('alert')}<div class="notice-body"><strong>Soru önerilemedi.</strong><span>${esc(r.msg)}</span></div></div>`; return; }
      const list = box.querySelector('#q-list');
      // hiç dokunulmamış tek boş soruyu önerilerle değiştir
      const blocks = [...list.querySelectorAll('.q-edit')];
      if (blocks.length === 1 && !blocks[0].querySelector('[data-role=text]').value.trim()) blocks[0].remove();
      const before = list.querySelectorAll('.q-edit').length;
      list.insertAdjacentHTML('beforeend', r.data.questions.map((q) => qBlock(q)).join(''));
      [...list.querySelectorAll('.q-edit')].slice(before).forEach((f) => f.classList.add('is-ai'));
      renumber(form);
      const n = r.data.questions.length;
      const want = Number(box.querySelector('#ai-count').value);
      out.innerHTML = `<p class="st st-done">${icon('check', 18)}<span>${n} soru önerildi ve aşağıya eklendi${n < want ? ` (${want} istendi; diğerleri doğruluk kontrolünden geçemediği için eklenmedi)` : ''}${r.data.grounded ? '' : ' (bu konu soru bankasında bulunamadı; bilgileri özellikle kontrol edin)'}. Her birini okuyup gerekirse düzeltin.</span></p>`;
      list.querySelectorAll('.q-edit')[before]?.querySelector('[data-role=text]')?.focus();
    });

    box.querySelector('#q-add').addEventListener('click', () => {
      box.querySelector('#q-list').insertAdjacentHTML('beforeend', qBlock());
      renumber(form);
      const last = [...form.querySelectorAll('.q-edit')].pop();
      last.querySelector('select').focus();
    });
    const ql = box.querySelector('#q-list');
    ql.addEventListener('change', (e) => {
      if (!e.target.matches('[data-role=type]')) return;
      const f = e.target.closest('.q-edit');
      f.querySelectorAll('[data-body]').forEach((b) => { b.hidden = b.dataset.body !== e.target.value; });
    });
    ql.addEventListener('click', (e) => {
      const ap = e.target.closest('[data-addpair]');
      if (ap) {
        const f = ap.closest('.q-edit');
        const list = f.querySelector('.pair-list');
        if (list.children.length >= MAX_PAIRS) return;
        list.insertAdjacentHTML('beforeend', pairRow(f.dataset.q, list.children.length + 1));
        renumPairs(f);
        list.lastElementChild.querySelector('input').focus();
        return;
      }
      const dp = e.target.closest('[data-delpair]');
      if (dp) {
        const f = dp.closest('.q-edit');
        const row = dp.closest('.pair-row');
        const near = row.previousElementSibling || row.nextElementSibling;
        row.remove();
        renumPairs(f);
        toast('Çift silindi.');
        near?.querySelector('input')?.focus();
        return;
      }
      const ao = e.target.closest('[data-addord]');
      if (ao) {
        const f = ao.closest('.q-edit');
        const list = f.querySelector('.order-list');
        if (list.children.length >= 8) return;
        list.insertAdjacentHTML('beforeend', orderRow(f.dataset.q, list.children.length + 1));
        renumOrder(f);
        list.lastElementChild.querySelector('input').focus();
        return;
      }
      const dord = e.target.closest('[data-delord]');
      if (dord) {
        const f = dord.closest('.q-edit');
        dord.closest('.order-row').remove();
        renumOrder(f);
        return;
      }
      const b = e.target.closest('[data-delq]');
      if (!b) return;
      const f = b.closest('.q-edit');
      const prev = f.previousElementSibling || f.nextElementSibling;
      f.remove();
      renumber(form);
      toast('Soru silindi.');
      prev?.querySelector('textarea')?.focus();
    });
  }

  // hazır anlatım seçilince başlık boşsa anlatımın adını yaz
  box.querySelector('#ed-anim')?.addEventListener('change', (e) => {
    const a = ANLATIMLAR.find((x) => x.id === e.target.value);
    const t = box.querySelector('#ed-title');
    if (a && t && !t.value.trim()) t.value = a.title;
  });
  // video yükleme
  let xhr = null;
  if (isVideo) {
    const fileIn = box.querySelector('#ed-file');
    const up = box.querySelector('#ed-up');
    fileIn.addEventListener('change', () => {
      const f = fileIn.files[0];
      if (!f) return;
      if (!/^video\/(mp4|webm)$/.test(f.type)) { up.innerHTML = `<p class="form-err">${icon('alert')}<span>Bu dosya MP4 ya da WebM değil.</span></p>`; fileIn.value = ''; return; }
      if (f.size > MAX_VIDEO) { up.innerHTML = `<p class="form-err">${icon('alert')}<span>Dosya 200 MB’tan büyük (${Math.round(f.size / 1048576)} MB).</span></p>`; fileIn.value = ''; return; }
      xhr?.abort();
      mediaFile = null;
      const mb = f.size < 1048576 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1048576).toFixed(1).replace('.', ',')} MB`;
      up.innerHTML = `<div class="up-row"><progress id="up-bar" max="100" value="0" aria-label="Yükleme"></progress><span id="up-txt">%0</span>
        <button type="button" class="btn btn-quiet" id="up-cancel">İptal</button></div><p class="hint">${esc(f.name)} · ${mb}</p>`;
      const save = box.querySelector('#ed-save');
      save.disabled = true;
      let lastSpoken = 0;
      xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/teacher/media');
      xhr.setRequestHeader('Content-Type', f.type);
      xhr.upload.onprogress = (ev) => {
        if (!ev.lengthComputable) return;
        const p = Math.round((ev.loaded / ev.total) * 100);
        const bar = box.querySelector('#up-bar');
        if (bar) bar.value = p;
        const t = box.querySelector('#up-txt');
        if (t && (p - lastSpoken >= 25 || p === 100)) { lastSpoken = p; t.textContent = `%${p}`; }
      };
      xhr.onload = () => {
        save.disabled = false;
        let data = {};
        try { data = JSON.parse(xhr.responseText || '{}'); } catch { /* yoksay */ }
        if (xhr.status === 401 || xhr.status === 403) { location.replace('/'); return; }
        if (xhr.status >= 200 && xhr.status < 300) {
          mediaFile = data.file || data.path || (data.name ? `media/${data.name}` : null);
          up.innerHTML = `<p class="st st-done">${icon('check', 18)}<span>Yüklendi: ${esc(f.name)} (${mb}). Şimdi taslağı kaydedin.</span></p>`;
        } else {
          up.innerHTML = `<p class="form-err">${icon('alert')}<span>${esc(data.message || (xhr.status === 413 ? 'Dosya çok büyük.' : 'Yükleme başarısız. Tekrar deneyin.'))}</span></p>`;
          fileIn.value = '';
        }
      };
      xhr.onerror = () => { save.disabled = false; up.innerHTML = `<p class="form-err">${icon('alert')}<span>Bağlantı koptu, yükleme yarıda kaldı. Tekrar deneyin.</span></p>`; fileIn.value = ''; };
      xhr.onabort = () => { save.disabled = false; up.innerHTML = '<p class="hint">Yükleme iptal edildi.</p>'; fileIn.value = ''; };
      xhr.send(f);
      box.querySelector('#up-cancel').addEventListener('click', () => { xhr.abort(); fileIn.focus(); });
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    const errs = [];
    const titleEl = box.querySelector('#ed-title');
    const title = titleEl.value.trim();
    if (!title) errs.push([titleEl, 'Başlık yazın.']);
    const topicEl = box.querySelector('#ed-topic');
    if (!topicEl.value) errs.push([topicEl, 'Bir konu seçin ya da yeni konu ekleyin.']);
    const payload = { topicId: topicEl.value, type, title };
    if (isVideo) {
      const steps = [...form.querySelectorAll('.vstep-edit')].map((f, i) => {
        const tE = f.querySelector('[data-vs=title]'), xE = f.querySelector('[data-vs=text]');
        if (!tE.value.trim()) errs.push([tE, `Adım ${i + 1}: başlık yazın.`]);
        if (!xE.value.trim()) errs.push([xE, `Adım ${i + 1}: anlatım metni yazın.`]);
        return {
          title: tE.value.trim(), text: xE.value.trim(),
          simple: f.querySelector('[data-vs=simple]').value.trim() || undefined,
          desc: f.querySelector('[data-vs=desc]').value.trim() || undefined,
        };
      });
      payload.video = { file: mediaFile, note: box.querySelector('#ed-note').value.trim() || undefined, anim: box.querySelector('#ed-anim').value || undefined, ...(steps.length ? { steps } : {}) };
    } else {
      const dueV = box.querySelector('#ed-due').value;
      if (dueV) payload.dueAt = new Date(`${dueV}T23:59:00`).toISOString();
      const questions = [...form.querySelectorAll('.q-edit')].map((f, i) => readQuestion(f, i + 1, errs));
      payload.assignment = { questions };
      payload.optional = form.querySelector('input[name=ed-kind]:checked')?.value === 'test';
    }
    const eb = box.querySelector('#ed-errs');
    if (errs.length) {
      errs.forEach(([el]) => el.setAttribute('aria-invalid', 'true'));
      eb.innerHTML = `<div class="notice warn err-sum" role="alert">${icon('alert')}<div class="notice-body"><strong>Kaydetmeden önce ${errs.length} şeyi düzeltin:</strong>
        <ul>${errs.map(([el, m]) => `<li><a href="#${esc(el.id)}" data-jump="${esc(el.id)}">${esc(m)}</a></li>`).join('')}</ul></div></div>`;
      eb.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); box.querySelector(`#${CSS.escape(a.dataset.jump)}`)?.focus(); }));
      eb.focus();
      return;
    }
    eb.innerHTML = '';
    const btn = box.querySelector('#ed-save');
    btn.disabled = true;
    const r = id
      ? await get(`/api/teacher/contents/${encodeURIComponent(id)}`, { method: 'PUT', body: payload })
      : await get('/api/teacher/contents', { method: 'POST', body: payload });
    btn.disabled = false;
    if (r.redirected) return;
    if (!r.ok) { eb.innerHTML = `<div class="notice warn" role="alert">${icon('alert')}<div class="notice-body"><strong>Kaydedilemedi.</strong><span>${esc(r.msg)}</span></div></div>`; eb.focus(); return; }
    toast(`“${title}” taslak olarak kaydedildi. Henüz öğrencilere gitmedi.`);
    location.hash = '#icerik';
  });
}

/* ---------------- Görselden Öğrenme: şema yükle → ekran okuyucu açıklaması + erişilebilir veri tablosu ---------------- */
async function renderDiagramPanel(box, opts) {
  box.innerHTML = '<p class="loading">Erişilebilir şemalar yükleniyor…</p>';
  const r = await get('/api/teacher/diagrams');
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = `${backLink('#icerik', 'İçerikler')}${errorBox(r.msg)}`; return; }
  const list = Array.isArray(r.data) ? r.data : [];
  let uploadedSrc = null;

  box.innerHTML = `
    ${backLink('#icerik', 'İçerikler')}
    <div class="detail-head">
      <h3 id="dg-h" tabindex="-1">Görselden öğrenme — Erişilebilir şema ve veri tablosu</h3>
      <p class="muted">Yüklediğiniz şema ya da grafik için ekran okuyucuya uygun alt metin, uzun betimleme ve yapılandırılmış veri tablosu hazırlayıp onaylayın. Öğrenciler Sanal Deney bölümünde görür.</p>
    </div>

    <form id="dg-form" class="form editor" novalidate>
      <div class="field">
        <label for="dg-title">Şema başlığı</label>
        <input class="input" id="dg-title" maxlength="140" placeholder="Ör. Katı Basıncı – Yüzey Alanı İlişkisi Grafiği">
      </div>
      <div class="field">
        <label for="dg-img">Şema görseli (PNG, JPG, WebP — isteğe bağlı, en fazla 8 MB)</label>
        <input class="input" id="dg-img" type="file" accept="image/png,image/jpeg,image/webp">
        <span class="hint" id="dg-img-st">Görsel yüklemezseniz yalnız erişilebilir açıklama ve veri tablosu paylaşılır.</span>
      </div>
      <div class="field">
        <label for="dg-raw">Ham veri satırları (her satırda sütunları | ile ayırın)</label>
        <textarea class="input textarea" id="dg-raw" rows="4" maxlength="800" placeholder="Yüzey Alanı (m²) | Kuvvet (N) | Basınç (Pa)&#10;1 | 40 | 40&#10;2 | 40 | 20&#10;4 | 40 | 10"></textarea>
        <div><button type="button" class="btn btn-secondary" id="dg-gen">${ic('simple', 18)}Ekran okuyucu açıklaması ve tablo taslağı hazırla</button></div>
      </div>
      <div class="field">
        <label for="dg-alt">Kısa alt metin (altText)</label>
        <input class="input" id="dg-alt" maxlength="300" placeholder="Ekran okuyucunun ilk okuyacağı kısa özet">
      </div>
      <div class="field">
        <label for="dg-desc">Ayrıntılı ekran okuyucu betimlemesi</label>
        <textarea class="input textarea" id="dg-desc" rows="3" maxlength="1200" placeholder="Şemadaki eksenler, eğilim ve temel sonuç…"></textarea>
      </div>
      <p class="form-err" id="dg-err" role="alert"></p>
      <div><button type="submit" class="btn btn-primary">${icon('check')}Onayla ve öğrencilere yayınla</button></div>
    </form>

    <section class="content-group" aria-labelledby="dg-list-h">
      <h3 id="dg-list-h" class="sub-h">Yayınlanan erişilebilir şemalar (${list.length})</h3>
      ${list.length ? `<ul class="item-list">${list.map((d) => `<li class="item">
        <div class="item-head">
          <div>
            <h4>${esc(d.title)}</h4>
            <p class="hint"><strong>Alt metin:</strong> ${esc(d.altText)}</p>
          </div>
          <div class="item-actions"><button type="button" class="btn btn-text-danger" data-dg-del="${esc(d.id)}">Kaldır</button></div>
        </div>
        ${d.imageSrc ? `<p><img src="${esc(d.imageSrc)}" alt="${esc(d.altText)}" style="max-width:340px;max-height:180px;border:1px solid var(--border);border-radius:var(--r-sm)"></p>` : ''}
        <p>${esc(d.longDesc)}</p>
        ${d.table ? `<table class="dev-table data-table"><thead><tr>${(d.table.headers || []).map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${(d.table.rows || []).map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
      </li>`).join('')}</ul>` : '<p class="empty">Henüz şema eklenmedi.</p>'}
    </section>`;

  box.querySelector('#dg-img').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const st = box.querySelector('#dg-img-st');
    st.textContent = 'Görsel yükleniyor…';
    try {
      const tok = getTabToken();
      const res = await fetch('/api/teacher/media', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': file.type, ...(tok ? { 'x-denk-session': tok } : {}) }, body: file });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.src) { uploadedSrc = data.src; st.textContent = `Görsel yüklendi (${Math.round(file.size / 1024)} KB).`; }
      else { uploadedSrc = null; st.textContent = data.message || 'Görsel yüklenemedi.'; }
    } catch { uploadedSrc = null; st.textContent = 'Yükleme sırasında bağlantı hatası oluştu.'; }
  });

  let parsedHeaders = [], parsedRows = [];
  box.querySelector('#dg-gen').addEventListener('click', async () => {
    const title = box.querySelector('#dg-title').value.trim();
    const rawData = box.querySelector('#dg-raw').value.trim();
    if (!title) { toast('Önce şema başlığını yazın.'); box.querySelector('#dg-title').focus(); return; }
    const res = await get('/api/teacher/diagrams/describe', { method: 'POST', body: { title, rawData } });
    if (res.ok && res.data) {
      box.querySelector('#dg-alt').value = res.data.altText || '';
      box.querySelector('#dg-desc').value = res.data.longDesc || '';
      parsedHeaders = res.data.headers || [];
      parsedRows = res.data.rows || [];
      toast('Ekran okuyucu açıklaması ve veri tablosu taslağı hazırlandı. Düzenleyip onaylayabilirsiniz.');
    }
  });

  box.querySelector('#dg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = box.querySelector('#dg-err');
    const title = box.querySelector('#dg-title').value.trim();
    const altText = box.querySelector('#dg-alt').value.trim();
    const longDesc = box.querySelector('#dg-desc').value.trim();
    const rawData = box.querySelector('#dg-raw').value.trim();
    if (!parsedHeaders.length && rawData.includes('|')) {
      const lines = rawData.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length >= 2) {
        parsedHeaders = lines[0].split('|').map((x) => x.trim()).filter(Boolean);
        parsedRows = lines.slice(1).map((l) => l.split('|').map((x) => x.trim()));
      }
    }
    if (!title || !altText || !longDesc) {
      errEl.innerHTML = `${icon('alert')}<span>Başlık, kısa alt metin ve ayrıntılı açıklama dolu olmalı.</span>`;
      return;
    }
    const res = await get('/api/teacher/diagrams', {
      method: 'POST',
      body: { title, altText, longDesc, imageSrc: uploadedSrc, headers: parsedHeaders, rows: parsedRows, published: true },
    });
    if (res.redirected) return;
    if (!res.ok) { errEl.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
    toast('Erişilebilir şema ve veri tablosu öğrencilere yayınlandı.');
    renderDiagramPanel(box, opts);
  });

  box.onclick = async (e) => {
    const del = e.target.closest('[data-dg-del]');
    if (!del) return;
    const res = await get(`/api/teacher/diagrams/${encodeURIComponent(del.dataset.dgDel)}`, { method: 'DELETE' });
    if (res.ok) { toast('Şema kaldırıldı.'); renderDiagramPanel(box, opts); }
  };
}
