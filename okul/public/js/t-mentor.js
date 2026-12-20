// Yapay zekâ mentör: sınıf özeti (kim destek bekliyor) + öğrenci ayrıntısı (bulgular, kanıtlar, öneriler, yapay zekâ notu).
import { esc, icon, toast } from './common.js';
import { get, ic, backLink, errorBox } from './t-store.js';

const RISK = { high: 'risk-high', watch: 'risk-watch', ok: 'risk-ok' };

export async function renderMentor(box, rest = []) {
  if (rest[0]) return renderStudent(box, rest[0]);
  box.innerHTML = '<p class="loading">Sınıf çözümleniyor…</p>';
  const r = await get('/api/teacher/mentor');
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderMentor(box, rest); return; }
  const list = r.data.students || [];
  const n = (k) => list.filter((s) => s.risk === k).length;
  box.innerHTML = `
    <button type="button" class="btn btn-primary" data-mentor-open="teacher">Yapay zekâyla ders tasarla</button>
    <p class="sec-lead">Mentör, öğrencilerin ödev cevaplarını, yanlış seçimlerini, kendi yazdıkları “neden yanlış yaptım” cevaplarını, alıştırma ve ipucu kullanımını çözümler. Sayılar ve bulgular kurala dayalıdır; yapay zekâ yalnız istediğinizde bunlardan kısa bir not yazar.</p>
    <ul class="mt-sum" aria-label="Sınıf özeti">
      <li class="risk-high"><strong>${n('high')}</strong><span>Destek gerekli</span></li>
      <li class="risk-watch"><strong>${n('watch')}</strong><span>İzlenmeli</span></li>
      <li class="risk-ok"><strong>${n('ok')}</strong><span>Yolunda</span></li>
    </ul>
    <ul class="mt-list">${list.map((s) => `<li><a class="mt-row" href="#mentor/${encodeURIComponent(s.studentNo)}">
      <span class="mt-badge ${RISK[s.risk]}">${esc(s.riskLabel)}</span>
      <span class="mt-main"><span class="mt-name">${esc(s.name)} <span class="muted">No ${esc(s.studentNo)}</span></span>
        <span class="mt-find">${esc(s.topFinding || 'Henüz yeterli veri yok.')}</span></span>
      <span class="mt-num">${s.accuracy == null ? '—' : `%${s.accuracy}`}<span class="muted">doğru</span></span>
      ${icon('chevron', 18)}
    </a></li>`).join('')}</ul>`;
}

async function renderStudent(box, no) {
  box.innerHTML = '<p class="loading">Öğrenci çözümleniyor…</p>';
  const r = await get(`/api/teacher/mentor/${encodeURIComponent(no)}`);
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = `${backLink('#mentor', 'Mentör')}${errorBox(r.msg)}`; return; }
  const d = r.data;
  const s = d.summary;
  const units = d.units.filter((u) => u.total || u.practice);
  const act = (a) => {
    if (a.kind === 'test' || a.kind === 'stretch') {
      const href = `#icerik/hazirla/${encodeURIComponent(a.code || '-')}/${a.zorluk}/${encodeURIComponent(a.label || '')}`;
      return `<li>${esc(a.text)} <a class="btn btn-secondary btn-sm" href="${href}">${ic('spark', 16)}Bu konuda test hazırla</a></li>`;
    }
    return `<li>${esc(a.text)}</li>`;
  };
  box.innerHTML = `
    ${backLink('#mentor', 'Mentör: sınıf')}
    <div class="mt-head">
      <h3 class="sub-h" id="mt-h" tabindex="-1">${esc(d.name)} <span class="muted">No ${esc(d.studentNo)}</span></h3>
      <span class="mt-badge ${RISK[d.risk]}">${esc(d.riskLabel)}</span>
    </div>
    <ul class="mt-stats">
      <li><strong>${s.accuracy == null ? '—' : `%${s.accuracy}`}</strong><span>doğru (${s.questions} soru)</span></li>
      <li><strong>${s.submitted}</strong><span>teslim edilen ödev</span></li>
      <li><strong>${s.notStarted}</strong><span>süresi geçmiş, teslim edilmemiş</span></li>
      <li><strong>${s.blankRate == null ? '—' : `%${s.blankRate}`}</strong><span>boş bırakılan</span></li>
      <li><strong>${d.trend ? esc(d.trend.label) : '—'}</strong><span>${d.trend ? `%${d.trend.first} → %${d.trend.last}` : 'gidiş için veri az'}</span></li>
    </ul>

    <section class="mt-ai" aria-labelledby="mt-ai-h">
      <h4 id="mt-ai-h">${ic('spark', 18)} Mentör notu</h4>
      <div id="mt-ai-box">${d.ai ? aiHtml(d.ai) : `<p class="hint">${d.enoughData ? 'Aşağıdaki bulgulardan kısa bir yorum yazdırabilirsiniz. Öğrencinin adı yapay zekâya gönderilmez.' : 'Yorum için en az 3 cevaplanmış soru gerekiyor.'}</p>`}</div>
      ${d.enoughData ? `<button type="button" class="btn btn-secondary" id="mt-ai-go">${ic('spark', 18)}${d.ai ? 'Yeniden yaz' : 'Mentör notu yaz'}</button>` : ''}
    </section>

    <section aria-labelledby="mt-f-h">
      <h4 id="mt-f-h">Bulgular</h4>
      ${d.findings.length ? `<ul class="mt-find-list">${d.findings.map((f) => `<li class="f-${esc(f.kind)}">${esc(f.text)}</li>`).join('')}</ul>` : '<p class="empty">Henüz bulgu yok.</p>'}
    </section>

    <section aria-labelledby="mt-a-h">
      <h4 id="mt-a-h">Önerilen adımlar</h4>
      ${d.actions.length ? `<ul class="mt-act">${d.actions.map(act).join('')}</ul>` : '<p class="empty">Şimdilik ek adım gerekmiyor.</p>'}
    </section>

    ${units.length ? `<section aria-labelledby="mt-u-h">
      <h4 id="mt-u-h">Ünitelere göre</h4>
      <table class="mt-units"><thead><tr><th scope="col">Ünite</th><th scope="col">Ödev</th><th scope="col">Alıştırma</th><th scope="col">İpucu</th></tr></thead>
      <tbody>${units.map((u) => `<tr><th scope="row">${esc(u.label)}</th>
        <td>${u.total ? `<span class="mt-bar" aria-hidden="true"><span style="width:${u.accuracy}%"></span></span>%${u.accuracy} <span class="muted">(${u.correct}/${u.total})</span>` : '—'}</td>
        <td>${u.practice ? `%${u.practiceAccuracy} <span class="muted">(${u.practice})</span>` : '—'}</td>
        <td>${u.practice ? u.hints : '—'}</td></tr>`).join('')}</tbody></table>
    </section>` : ''}

    ${d.reasons.length ? `<section aria-labelledby="mt-r-h"><h4 id="mt-r-h">Öğrencinin kendi belirttiği nedenler</h4>
      <ul class="mt-reasons">${d.reasons.map((x) => `<li>${esc(x.label)} <strong>${x.n}</strong></li>`).join('')}</ul></section>` : ''}
    <p class="hint">Bu rapor öğretmenin kararına yardımcı olmak içindir; tanı ya da not yerine geçmez.</p>`;
  box.querySelector('#mt-h').focus();
  box.querySelector('#mt-ai-go')?.addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true;
    const out = box.querySelector('#mt-ai-box');
    out.innerHTML = '<p class="loading">Mentör notu yazılıyor…</p>';
    const g = await get(`/api/teacher/mentor/${encodeURIComponent(no)}/ai`, { method: 'POST', body: { refresh: !!d.ai } });
    b.disabled = false;
    if (g.redirected) return;
    if (!g.ok) { out.innerHTML = `<p class="notice warn">${icon('alert')}<span>${esc(g.msg)}</span></p>`; return; }
    d.ai = g.data;
    b.innerHTML = `${ic('spark', 18)}Yeniden yaz`;
    out.innerHTML = aiHtml(g.data);
    toast('Mentör notu hazır.');
  });
}

function aiHtml(a) {
  return `<div class="mt-note">${esc(a.text).split(/\n+/).filter(Boolean).map((p) => `<p>${p}</p>`).join('')}</div>
    <p class="hint">Yapay zekâ yazdı (${esc(a.model || 'yerel model')}). Bulgularla karşılaştırarak okuyun.</p>`;
}
