// Yazdırılabilir kâğıt ödev: /yazdir.html?content=<id>
import { api, esc, fmtDate, LETTERS } from './common.js';

const sheet = document.getElementById('sheet');
const id = new URLSearchParams(location.search).get('content');

document.getElementById('do-print').addEventListener('click', () => window.print());

function renderQuestion(q) {
  let body = '';
  if (q.type === 'mc') {
    body = `<div class="pq-opts">${(q.options || []).map((o, i) => `<div class="pq-opt"><span class="pq-circle" aria-hidden="true"></span><span><strong>${LETTERS[i]})</strong> ${esc(o)}</span></div>`).join('')}</div>`;
  } else if (q.type === 'tf') {
    body = `<div class="pq-tf"><div class="pq-opt"><span class="pq-circle" aria-hidden="true"></span><span>Doğru</span></div><div class="pq-opt"><span class="pq-circle" aria-hidden="true"></span><span>Yanlış</span></div></div>`;
  } else if (q.type === 'match') {
    body = `<div class="pq-match">
      <div><h3>Sol sütun</h3><ol>${(q.left || []).map((l) => `<li><strong>${esc(l.num)}.</strong> ${esc(l.text)}</li>`).join('')}</ol></div>
      <div><h3>Sağ sütun</h3><ul>${(q.right || []).map((r) => `<li><strong>${esc(r.letter)})</strong> ${esc(r.text)}</li>`).join('')}</ul></div>
    </div>
    <div class="pq-match-ans">${(q.left || []).map((l) => `<span>${esc(l.num)} → ____</span>`).join('')}</div>`;
  } else if (q.type === 'fill') {
    body = `<p style="margin-top:8px"><strong>Cevap:</strong> ______________________________</p>`;
  } else if (q.type === 'order') {
    const items = q.items || [];
    body = `<div class="pq-opts">${items.map((it) => `<div class="pq-opt"><strong>${esc(it.letter)})</strong> <span>${esc(it.text)}</span></div>`).join('')}</div>
      <div class="pq-match-ans"><strong>Doğru sıra:</strong> ${items.map((_, i) => `<span>${i + 1} → ____</span>`).join('')}</div>`;
  } else if (q.type === 'open') {
    const lines = Math.max(4, Math.min(12, Number(q.lines) || 6));
    body = `<div class="pq-lines" aria-hidden="true">${'<span></span>'.repeat(lines)}</div>`;
  }
  const code = q.curriculum?.code ? ` <span style="font-weight:400;font-size:10pt;color:#444">[${esc(q.curriculum.code)}]</span>` : '';
  return `<li class="pq"><p class="pq-stem">${esc(q.n)}. ${esc(q.text)}${code}</p>${body}</li>`;
}

async function load() {
  if (!id) { sheet.innerHTML = '<p>Yazdırılacak ödev seçilmedi. İçerikler bölümünden bir ödevin “Yazdır” düğmesine tıklayın.</p>'; return; }
  const r = await api(`/api/teacher/contents/${encodeURIComponent(id)}/print`, { roleHint: 'teacher' });
  if (r.status === 401 || r.status === 403) { location.replace('/'); return; }
  if (r.status !== 200) { sheet.innerHTML = `<p>${esc(r.data?.message || 'Ödev yüklenemedi.')}</p>`; return; }

  const { content = {}, studySteps = [], questions = [], glossary = [] } = r.data || {};
  document.title = `${content.title || 'Kâğıt ödev'} · Yazdır · Denk`;
  const hasOpen = questions.some((q) => q.type === 'open');

  sheet.innerHTML = `
    <header class="sheet-head">
      <h1>${esc(content.title || 'Ödev')}</h1>
      <span class="sheet-brand">Denk</span>
    </header>
    <p class="sheet-sub">${content.topic ? `<strong>Konu:</strong> ${esc(content.topic)}` : ''}${content.dueAt ? ` · <strong>Son gün:</strong> ${esc(fmtDate(content.dueAt))}` : ''}</p>
    <div class="sheet-meta">
      <span>Ad Soyad:</span>
      <span>Öğrenci No:</span>
      <span>Tarih:</span>
    </div>
    ${studySteps.length ? `<section class="sheet-sec">
      <h2>Konu adım adım</h2>
      <ol>${studySteps.map((st) => `<li><strong>${esc(st.title)}.</strong> ${esc(st.text)}</li>`).join('')}</ol>
    </section>` : ''}
    <p class="sheet-sub">Bilmediğin soruyu boş bırakabilirsin. Zorlandığın bir soru varsa yanına kısa bir not yazabilirsin.</p>
    <ol class="pq-list">${questions.map(renderQuestion).join('')}</ol>
    ${hasOpen ? '' : `<section class="sheet-sec">
      <h2>Kendi cümlelerinle anlat</h2>
      <p>Bu ödevdeki ana fikri ya da zorlandığın bir noktayı kendi cümlelerinle kısaca yaz:</p>
      <div class="reflect-box" aria-hidden="true"></div>
    </section>`}
    ${glossary.length ? `<section class="sheet-sec">
      <h2>Terim sözlüğü</h2>
      <table class="gl-table">
        <thead><tr><th>Terim</th><th>Açıklama</th><th>English</th><th>العربية</th></tr></thead>
        <tbody>${glossary.map((g) => `<tr>
          <td><strong>${esc(g.term)}</strong></td>
          <td>${esc(g.tr)}</td>
          <td lang="en">${esc(g.en || '')}</td>
          <td lang="ar" dir="rtl">${esc(g.ar || '')}</td>
        </tr>`).join('')}</tbody>
      </table>
    </section>` : ''}
    <p class="sheet-foot">Cevaplarını öğretmenine teslim et; öğretmenin sonuçları sisteme girebilir.</p>`;
}

load();
