// Sonuçlar: içerik seç → soru analizi (en çok yanlış + boş üstte, en sık yanlış seçenek, yanlış nedenleri) + öğrenci listesi + ödev raporu.
import { esc, icon, fmtDur, fmtDate, toast, qType, TYPE_LABEL, curriculumTag } from './common.js';
import { lessonHistory, get, errorBox, statusTag, pct, answerText, gradeFields, bindCounter, readGrade, postGrade, ic, REASON } from './t-store.js';
import { renderReport } from './t-rapor.js';

const G_LABEL = { correct: 'Doğru', partial: 'Kısmen', wrong: 'Yanlış' };

// Soru başına "en sık yanlış" sütunu, türe göre
function detailCell(q) {
  const t = qType(q);
  if (t === 'tf') return q.wrong ? `${esc(q.wrong)} kişi yanlış dedi` : '<span class="muted">—</span>';
  if (t === 'fill') {
    const w = q.commonWrongText;
    return w ? `«${esc(w.text)}» <span class="muted">(${esc(w.count)} kişi)</span>` : '<span class="muted">—</span>';
  }
  if (t === 'order') {
    const bits = [];
    if (q.partial) bits.push(`${esc(q.partial)} kısmen`);
    if (q.wrong) bits.push(`${esc(q.wrong)} yanlış`);
    return bits.length ? bits.join(' · ') : '<span class="muted">—</span>';
  }
  if (t === 'match') {
    const m = q.mostConfused || q.commonWrongPair || q.confusedPair;
    return m && m.left ? `<span class="mr-left">${esc(m.left)}:</span> ${esc(m.wrongRight)}${m.count ? ` <span class="muted">(${esc(m.count)} kişi)</span>` : ''}` : '<span class="muted">—</span>';
  }
  if (t === 'open') {
    const bits = [];
    if (q.pending) bits.push(`<strong>${esc(q.pending)} cevap değerlendirme bekliyor</strong>`);
    return bits.length ? bits.join(' · ') : '<span class="muted">—</span>';
  }
  return wrongOpt(q.commonWrongOption, q);
}

/* ---------- değerlendirme kuyruğu: #sonuc/degerlendir[/contentId] ---------- */
async function renderQueue(box, cid) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const r = await get(`/api/teacher/grading${cid ? `?contentId=${encodeURIComponent(cid)}` : ''}`);
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderQueue(box, cid); return; }
  const list = Array.isArray(r.data) ? r.data : (r.data?.items || []);
  const head = `<p><a class="back-link" href="#sonuc">${icon('arrowLeft')}Sonuçlar</a></p>
    <h3 class="sub-h" id="gr-h" tabindex="-1">Değerlendirme bekleyen cevaplar <span class="count-badge ${list.length ? '' : 'zero'}" id="gr-n">${list.length}</span></h3>`;
  if (!list.length) {
    box.innerHTML = `${head}<p class="empty">Bekleyen açık uçlu cevap yok.</p>`;
    box.querySelector('#gr-h').focus();
    return;
  }
  box.innerHTML = `${head}
    <p class="sec-lead">Sırayla değerlendirin. Kaydedince puan güncellenir; öğrenci sonucu ve geri bildirimi görür.</p>
    <ol class="item-list grade-queue">${list.map((g, i) => `<li class="item" data-i="${i}">
      <div>
        <h4 id="gq-${i}" tabindex="-1">${esc(g.name)} <span class="dev-code">No ${esc(g.studentNo)}</span></h4>
        <p class="item-meta">${icon('doc', 18)}<span>${esc(g.contentTitle)}${g.submittedAt ? ` · ${esc(fmtDate(g.submittedAt, true))} teslim etti` : ''}</span></p>
      </div>
      <p class="q-text">${esc(g.questionText)}</p>
      <p class="answer-text">${esc(g.text)}</p>
      ${g.sample ? `<p class="hint"><strong>Örnek cevap:</strong> ${esc(g.sample)}</p>` : ''}
      ${Array.isArray(g.keywords) && g.keywords.length ? `<p class="hint"><strong>Anahtar kelimeler:</strong> ${esc(g.keywords.join(', '))}</p>` : ''}
      <form class="form grade-form" novalidate aria-labelledby="gq-${i}">
        ${gradeFields()}
        <p class="form-err" role="alert"></p>
        <div><button type="submit" class="btn btn-primary">Kaydet<span class="visually-hidden">: ${esc(g.name)}</span></button></div>
      </form>
    </li>`).join('')}</ol>`;
  bindCounter(box);
  box.querySelector('#gr-h').focus();
  let left = list.length;
  box.querySelectorAll('.grade-form').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const li = f.closest('li');
    const g = list[Number(li.dataset.i)];
    const v = readGrade(f);
    const err = f.querySelector('.form-err');
    if (!v.result) { err.innerHTML = `${icon('alert')}<span>Doğru, Kısmen ya da Yanlış seçin.</span>`; f.querySelector('input[type=radio]').focus(); return; }
    err.innerHTML = '';
    const btn = f.querySelector('button[type=submit]');
    btn.disabled = true;
    const res = await postGrade({ contentId: g.contentId, studentNo: g.studentNo, qid: g.qid, result: v.result, feedback: v.feedback || undefined });
    if (res.redirected) return;
    if (!res.ok) { btn.disabled = false; err.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
    left--;
    const n = box.querySelector('#gr-n');
    n.textContent = String(left);
    n.classList.toggle('zero', !left);
    f.outerHTML = `<p class="st st-done">${icon('check', 18)}<span>Kaydedildi: ${G_LABEL[v.result]}${v.feedback ? ' · geri bildirim eklendi' : ''}</span></p>`;
    const next = [...box.querySelectorAll('.grade-queue li')].find((x) => x.querySelector('.grade-form'));
    if (next) { toast(`Kaydedildi. ${left} cevap kaldı.`); next.querySelector('h4').focus(); }
    else { toast('Hepsi değerlendirildi.'); box.querySelector('#gr-h').focus(); }
  }));
}

function wrongOpt(w, q = {}) {
  if (w == null) return '<span class="muted">—</span>';
  if (typeof w === 'number') {
    const n = q.wrongOptionCounts?.[w];
    return `${esc(answerText(w, q.options))}${n ? ` <span class="muted">(${esc(n)} kişi)</span>` : ''}`;
  }
  if (typeof w === 'object') {
    const label = answerText(w.index ?? w.option ?? null, w.text != null ? { [w.index ?? w.option]: w.text } : null);
    return `${esc(label)}${w.count ? ` <span class="muted">(${esc(w.count)} kişi)</span>` : ''}`;
  }
  return esc(answerText(w));
}

export async function renderResults(box, rest, opts = {}) {
  if (rest[0] === 'degerlendir') return renderQueue(box, rest[1]);
  if (rest[0] === 'rapor' && rest[1]) return renderReport(box, rest[1], opts);
  if (rest[1] === 'rapor' && rest[0]) return renderReport(box, rest[0], opts);
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [l, gq, history] = await Promise.all([get('/api/teacher/contents'), get('/api/teacher/grading'),get('/api/denk/history')]);
  if (l.redirected) return;
  if (!l.ok) { box.innerHTML = errorBox(l.msg); box.querySelector('[data-retry]').onclick = () => renderResults(box, rest, opts); return; }
  const list = (Array.isArray(l.data) ? l.data : []).filter((c) => c.status !== 'draft')
    .sort((a, b) => Date.parse(b.sentAt || 0) - Date.parse(a.sentAt || 0));
  if (!list.length) { box.innerHTML = lessonHistory(history)+'<p class="empty">Henüz gönderilmiş içerik yok. Sonuçlar, öğrencilere bir ödev gönderdikten sonra burada görünür.</p>'; return; }
  const asg = list.filter((c) => c.type !== 'video' && c.status === 'sent');
  const firstAsg = [...asg].sort((a, b) => (b.doneCount || 0) - (a.doneCount || 0))[0] || list[0];
  const id = rest[0] && list.some((c) => c.id === rest[0]) ? rest[0] : firstAsg.id;

  const pend = gq.ok ? (Array.isArray(gq.data) ? gq.data : (gq.data?.items || [])) : [];
  box.innerHTML = `
    ${lessonHistory(history)}
    ${pend.length ? `<div class="notice warn grade-box">${icon('clock')}<div class="notice-body"><strong>Değerlendirme bekleyen ${pend.length} cevap</strong>
      <span>Açık uçlu sorulara verilen cevaplar puanlanmayı bekliyor.</span>
      <span><a class="btn btn-primary" href="#sonuc/degerlendir">Sırayla değerlendir</a></span></div></div>` : ''}
    <div class="res-bar">
      <div class="field pick-content">
        <label for="res-pick">İçerik</label>
        <select class="input" id="res-pick">
          ${list.map((c) => `<option value="${esc(c.id)}" ${c.id === id ? 'selected' : ''}>${esc(c.title)} · ${c.type === 'video' ? 'Video' : 'Ödev'}${c.status === 'withdrawn' ? ' (geri çekildi)' : ''}</option>`).join('')}
        </select>
      </div>
      <div id="res-actions"></div>
    </div>
    <div id="res-body" aria-live="polite"><p class="loading">Yükleniyor…</p></div>`;
  box.querySelector('#res-pick').addEventListener('change', (e) => { location.hash = `#sonuc/${encodeURIComponent(e.target.value)}`; });

  const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}/results`);
  if (r.redirected) return;
  const body = box.querySelector('#res-body');
  if (!r.ok) { body.innerHTML = errorBox(r.msg); body.querySelector('[data-retry]').onclick = () => renderResults(box, [id], opts); return; }
  const d = r.data || {};
  const content = d.content || list.find((c) => c.id === id) || {};
  const qs = (Array.isArray(d.questions) ? d.questions : Array.isArray(d) ? d : []).map((q, i) => ({ ...q, n: i + 1 }));
  const studs = Array.isArray(d.students) ? d.students : [];
  const doneN = studs.filter((s) => s.status === 'done' || s.status === 'video_watched').length;

  let lead = '';
  if (content.type === 'video') {
    lead = `<p class="sec-lead">${studs.length} öğrenciden ${doneN} tanesi videoyu izledi olarak işaretledi.</p>`;
  } else {
    lead = `<p class="sec-lead">${studs.length} öğrenciden ${doneN} tanesi teslim etti.${content.sentAt ? ` ${esc(fmtDate(content.sentAt))} gönderildi.` : ''}</p>`;
  }

  const act = box.querySelector('#res-actions');
  if (act) {
    act.innerHTML = content.type !== 'video'
      ? `<a class="btn btn-secondary" href="#sonuc/rapor/${esc(id)}">${ic('print', 18)}Rapor ve tekrar planı</a>
         <a class="btn btn-quiet" href="/yazdir.html?content=${esc(id)}" target="_blank" rel="noopener">${ic('paper', 18)}Kâğıt ödev</a>`
      : '';
  }

  let qHtml = '';
  if (content.type !== 'video') {
    const miss = (q) => (q.wrong || 0) + (q.blank || 0) + (q.partial || 0) / 2;
    const sorted = [...qs].sort((a, b) => miss(b) - miss(a) || a.n - b.n);
    const top = sorted[0];
    const answered = top ? (top.correct || 0) + (top.wrong || 0) + (top.blank || 0) + (top.partial || 0) : 0;
    const anyPartial = qs.some((q) => q.partial);
    const takeaway = top && answered && (top.wrong || top.blank)
      ? `<p class="takeaway"><strong>En çok zorlanılan: Soru ${top.n}.</strong> ${answered} öğrenciden ${(top.wrong || 0) + (top.blank || 0)} tanesi yanlış yaptı ya da boş bıraktı${top.partial ? `, ${top.partial} tanesi kısmen doğru` : ''}.</p>`
      : (answered ? '<p class="takeaway">Teslim eden herkes bütün soruları doğru yaptı.</p>' : '');
    qHtml = `
      <h3 class="sub-h">Soru analizi</h3>
      ${takeaway}
      ${!qs.length ? '<p class="empty">Henüz teslim yok.</p>' : `
      <table class="dev-table data-table res-table">
        <caption class="visually-hidden">Sorular, en çok yanlış ve boş olandan aza doğru sıralı</caption>
        <thead><tr>
          <th scope="col">Soru</th>
          <th scope="col" class="num">Doğru</th>
          <th scope="col" class="num">Yanlış</th>
          <th scope="col" class="num">Boş</th>
          <th scope="col">En sık yanlış cevap</th>
        </tr></thead>
        <tbody>${sorted.map((q) => {
          const tot = (q.correct || 0) + (q.partial || 0) + (q.wrong || 0) + (q.blank || 0) || 1;
          const rc = Object.entries(q.reasonCounts || {}).filter(([, n]) => n > 0);
          const rcHtml = rc.length
            ? `<p class="hint reason-dist">Öğrenci nedenleri: ${rc.map(([k, n]) => `${esc(REASON[k] || k)} (${n})`).join(' · ')}</p>`
            : '';
          return `<tr>
            <td class="first"><span class="q-no">Soru ${q.n}.</span> ${esc(q.text)} <span class="q-type">${esc(TYPE_LABEL[qType(q)])}</span> ${curriculumTag(q)}
              <span class="bar" aria-hidden="true"><span class="b-c" style="width:${(100 * (q.correct || 0)) / tot}%"></span><span class="b-p" style="width:${(100 * (q.partial || 0)) / tot}%"></span><span class="b-w" style="width:${(100 * (q.wrong || 0)) / tot}%"></span><span class="b-b" style="width:${(100 * (q.blank || 0)) / tot}%"></span></span>
              ${rcHtml}</td>
            <td class="num" data-label="Doğru">${esc(q.correct ?? 0)}${q.partial ? `<span class="pend-note">+ ${esc(q.partial)} kısmen</span>` : ''}</td>
            <td class="num" data-label="Yanlış">${esc(q.wrong ?? 0)}</td>
            <td class="num" data-label="Boş">${esc(q.blank ?? 0)}</td>
            <td data-label="En sık yanlış">${detailCell(q)}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>
      <p class="hint bar-key" aria-hidden="true"><span class="k k-c"></span>doğru ${anyPartial ? '<span class="k k-p"></span>kısmen ' : ''}<span class="k k-w"></span>yanlış <span class="k k-b"></span>boş</p>`}`;
  }

  const sHtml = `
    <h3 class="sub-h">Öğrenciler</h3>
    ${!studs.length ? '<p class="empty">Bu içerik kimseye gönderilmemiş.</p>' : `
    <table class="dev-table data-table">
      <caption class="visually-hidden">Öğrenci bazında durum</caption>
      <thead><tr><th scope="col">Öğrenci</th><th scope="col">Durum</th>${content.type === 'video' ? '' : '<th scope="col" class="num">Süre</th><th scope="col" class="num">Puan</th>'}</tr></thead>
      <tbody>${studs.map((s) => `<tr>
        <td class="first"><a class="row-link" href="#sinif/${esc(s.studentNo)}">${esc(s.name)}</a></td>
        <td data-label="Durum">${statusTag(s.status)}</td>
        ${content.type === 'video' ? '' : `<td class="num" data-label="Süre">${s.status === 'done' ? (s.source === 'paper' ? 'Kâğıt' : fmtDur(s.durationSec)) : '—'}</td>
        <td class="num" data-label="Puan">${pct(s.scorePct)}${s.scoreFinal === false || s.pendingCount > 0 ? '<span class="pend-note">değerlendirme bekliyor</span>' : ''}</td>`}
      </tr>`).join('')}</tbody>
    </table>`}`;

  body.innerHTML = lead + qHtml + sHtml;
}
