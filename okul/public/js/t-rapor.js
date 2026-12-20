// Ödev sonu raporu: sınıf özeti, en zor sorular, benzer ihtiyaç grupları, ilk→kontrol karşılaştırması,
// aralıklı tekrar planı (1/3/7 gün) ve onaylı veli notu taslakları. Yazdırılabilir (print CSS).
import { esc, icon, fmtDur, fmtDate, resultTag, toast, TYPE_LABEL } from './common.js';
import { get, errorBox, statusTag, pct, ic, backLink, copyText, prefChips } from './t-store.js';

const DAY_LABEL = { 1: '1 gün sonra', 3: '3 gün sonra', 7: '7 gün sonra' };

export async function renderReport(box, id, opts = {}) {
  box.innerHTML = '<p class="loading">Rapor hazırlanıyor…</p>';
  const r = await get(`/api/teacher/contents/${encodeURIComponent(id)}/report`);
  if (r.redirected) return;
  if (!r.ok) {
    box.innerHTML = `${backLink('#sonuc', 'Sonuçlar')}${errorBox(r.msg)}`;
    box.querySelector('[data-retry]').onclick = () => renderReport(box, id, opts);
    return;
  }
  const d = r.data || {};
  const c = d.content || {};
  const sm = d.summary || {};
  const hardest = d.hardest || [];
  const groups = d.reasonGroups || [];
  const ctrls = d.controlComparison || [];
  const plan = d.reviewPlan || [];
  const studs = d.students || [];
  const drafts = d.parentNoteDrafts || [];
  const tips = d.nextLessonTips || [];
  const aiSum = d.aiSummary || null;

  box.innerHTML = `
    <div class="report-top no-print">
      ${backLink(`#sonuc/${encodeURIComponent(id)}`, 'Sonuçlara dön')}
      <div class="sec-actions">
        <a class="btn btn-quiet" href="/yazdir.html?content=${encodeURIComponent(id)}" target="_blank" rel="noopener">${ic('paper', 18)}Kâğıt ödev</a>
        <button type="button" class="btn btn-secondary" id="rep-ai">${ic('simple', 18)}${aiSum ? 'Yapay zekâ özetini yenile' : 'Yapay zekâ özeti oluştur'}</button>
        <button type="button" class="btn btn-primary" id="rep-print">${ic('print', 18)}Raporu yazdır</button>
      </div>
    </div>

    <article class="report-doc">
      <header class="detail-head">
        <h3 id="rep-h" tabindex="-1">Ödev raporu: ${esc(c.title || '')}</h3>
        <p class="muted">${c.topic ? `${esc(c.topic)} · ` : ''}Oluşturuldu: ${esc(fmtDate(d.generatedAt, true))}</p>
      </header>

      <div class="report-stats">
        <div class="report-stat"><strong>${esc(sm.done ?? 0)} / ${esc(sm.targeted ?? 0)}</strong><span>teslim etti</span></div>
        <div class="report-stat"><strong>${sm.firstAttemptCorrectPct != null ? `%${esc(sm.firstAttemptCorrectPct)}` : '—'}</strong><span>ilk denemede doğru</span></div>
        <div class="report-stat"><strong>${esc(sm.recoveredAfterSupportCount ?? 0)} / ${esc(sm.wrongStudentCount ?? 0)}</strong><span>destekten sonra kendi başına çözdü</span></div>
        <div class="report-stat"><strong>${sm.avgMasteryPct != null ? `%${esc(sm.avgMasteryPct)}` : '—'}</strong><span>ort. tahmini kavrama</span></div>
        <div class="report-stat"><strong>${pct(sm.avgScorePct)}</strong><span>ort. puan (100)</span></div>
        <div class="report-stat"><strong>${fmtDur(sm.avgDurationSec)}</strong><span>ort. süre (${esc(sm.paperCount ?? 0)} kâğıt)</span></div>
      </div>

      <section class="report-sec" id="rep-ai-sec" aria-labelledby="rh-ai" ${aiSum ? '' : 'hidden'}>
        <h4 id="rh-ai" class="sub-h">Yapay zekâ özeti</h4>
        <div class="ai-summary-box" id="rep-ai-box">
          ${aiSum ? `<p>${esc(aiSum.text)}</p><p class="hint">Yerel model (${esc(aiSum.model || 'Ollama')}) · öğrenci adı gönderilmeden anonim sınıf istatistiklerinden üretildi.</p>` : ''}
        </div>
      </section>

      ${tips.length ? `<section class="report-sec" aria-labelledby="rh-tips">
        <h4 id="rh-tips" class="sub-h">Sonraki ders için öneriler</h4>
        <ul class="item-list">${tips.map((x) => `<li class="item"><p>${esc(x)}</p></li>`).join('')}</ul>
      </section>` : ''}

      <section class="report-sec" aria-labelledby="rh-hard">
        <h4 id="rh-hard" class="sub-h">En çok zorlanılan sorular</h4>
        ${hardest.length ? `<ul class="item-list">${hardest.map((q) => {
          const tot = (q.correct || 0) + (q.partial || 0) + (q.wrong || 0) + (q.blank || 0) || 1;
          return `<li class="item">
            <p class="q-text">${esc(q.text)} <span class="q-type">${esc(TYPE_LABEL[q.type] || 'Test')}</span></p>
            <p class="item-meta"><span>Doğru: ${esc(q.correct)} · ${q.partial ? `Kısmen: ${esc(q.partial)} · ` : ''}Yanlış: ${esc(q.wrong)} · Boş: ${esc(q.blank)} · Zorlanma: %${Math.round((q.missRate || 0) * 100)}</span></p>
            <span class="bar" aria-hidden="true"><span class="b-c" style="width:${(100 * q.correct) / tot}%"></span><span class="b-p" style="width:${(100 * (q.partial || 0)) / tot}%"></span><span class="b-w" style="width:${(100 * q.wrong) / tot}%"></span><span class="b-b" style="width:${(100 * q.blank) / tot}%"></span></span>
          </li>`;
        }).join('')}</ul>` : '<p class="muted">Zorlanılan soru görünmüyor.</p>'}
      </section>

      <section class="report-sec" aria-labelledby="rh-grp">
        <h4 id="rh-grp" class="sub-h">Nedene göre benzer ihtiyaç grupları</h4>
        ${groups.length ? `<ul class="item-list">${groups.map((g) => `<li class="item">
          <div class="item-head">
            <div>
              <strong>${esc(g.causeLabel)}</strong> <span class="muted">(güven: ${esc(g.confidence)})</span>
              <p class="item-meta">${esc(g.questionText)}</p>
            </div>
            <span class="muted">${g.status === 'approved' ? 'Destek gönderildi' : g.status === 'self' ? 'Birebir' : g.status === 'rejected' ? 'Reddedildi' : 'Onay bekliyor'}</span>
          </div>
          <p>Öğrenciler: ${(g.students || []).map((s) => `<a href="#sinif/${esc(s.studentNo)}">${esc(s.name)}</a>`).join(', ')}</p>
        </li>`).join('')}</ul>` : '<p class="muted">Destek grubu oluşmadı.</p>'}
      </section>

      <section class="report-sec" aria-labelledby="rh-ctl">
        <h4 id="rh-ctl" class="sub-h">Müdahale sonrası bağımsız başarı (İlk → Kontrol)</h4>
        ${ctrls.length ? `<table class="dev-table data-table">
          <thead><tr><th scope="col">Öğrenci</th><th scope="col">Soru</th><th scope="col">İlk sonuç</th><th scope="col">Kontrol sorusu (ipucusuz)</th></tr></thead>
          <tbody>${ctrls.map((ct) => `<tr>
            <td class="first"><a class="row-link" href="#sinif/${esc(ct.studentNo)}">${esc(ct.name)}</a></td>
            <td data-label="Soru">${esc(ct.questionText)}</td>
            <td data-label="İlk sonuç">${ct.firstResult ? resultTag(ct.firstResult) : '—'}</td>
            <td data-label="Kontrol">${ct.controlResult ? resultTag(ct.controlResult) : '<span class="muted">Henüz cevaplamadı</span>'}</td>
          </tr>`).join('')}</tbody>
        </table>` : '<p class="muted">Bu ödev için henüz kontrol sorusu gönderilmedi.</p>'}
      </section>

      <section class="report-sec" aria-labelledby="rh-plan">
        <h4 id="rh-plan" class="sub-h">Aralıklı tekrar planı (1 / 3 / 7 gün)</h4>
        ${plan.length ? `<ul class="item-list review-plan">${plan.map((p) => `<li class="item">
          <div class="item-head">
            <div>
              <strong>${esc(DAY_LABEL[p.dayOffset] || `${p.dayOffset} gün sonra`)}</strong> <span class="muted">· ${esc(p.date)}</span>
              <p class="q-text">${esc(p.questionText)}</p>
            </div>
          </div>
          <p>${esc(p.why)}</p>
          <p><strong>Kimler:</strong> ${(p.students || []).map((s) => esc(s.name)).join(', ')}</p>
        </li>`).join('')}</ul>` : '<p class="muted">Tekrar planı gerektiren bir soru yok.</p>'}
      </section>

      ${studs.length ? `<section class="report-sec" aria-labelledby="rh-st">
        <h4 id="rh-st" class="sub-h">Öğrenciler özeti</h4>
        <table class="dev-table data-table">
          <thead><tr><th scope="col">Öğrenci</th><th scope="col">Son durum</th><th scope="col" class="num">Puan</th><th scope="col" class="num">Kavrama</th><th scope="col">Kontrol</th><th scope="col">Olası neden</th><th scope="col">Okuma tercihleri</th></tr></thead>
          <tbody>${studs.map((s) => `<tr>
            <td class="first"><a class="row-link" href="#sinif/${esc(s.studentNo)}">${esc(s.name)}</a>${s.source === 'paper' ? ' <span class="dev-code">Kâğıt</span>' : ''}</td>
            <td data-label="Son durum">${statusTag(s.status)}${s.lastState ? `<br><span class="hint">${esc(s.lastState)}</span>` : ''}</td>
            <td class="num" data-label="Puan">${pct(s.scorePct)}${s.scoreFinal === false ? '<span class="pend-note">değerlendirme bekliyor</span>' : ''}</td>
            <td class="num" data-label="Kavrama">${s.masteryPct != null ? `%${esc(s.masteryPct)}` : '—'}</td>
            <td data-label="Kontrol">${s.controlsTotal ? `${s.controlsPassed} / ${s.controlsTotal} doğru` : '<span class="muted">—</span>'}</td>
            <td data-label="Olası neden">${(s.causes || []).length ? esc(s.causes.join(', ')) : '<span class="muted">—</span>'}</td>
            <td data-label="Tercihler">${prefChips(s.activePrefs, true) || '<span class="muted">Standart</span>'}</td>
          </tr>`).join('')}</tbody>
        </table>
        <p class="hint">Erişilebilirlik araçları puanı etkilemez; tercihler teşhis değildir.</p>
      </section>` : ''}

      <section class="report-sec no-print" aria-labelledby="rh-parent">
        <h4 id="rh-parent" class="sub-h">Veli notu taslakları</h4>
        <p class="hint">Soru bazında detay ve karşılaştırma içermez. İsterseniz düzenleyip “Veliye gönder” ile onaylayarak iletebilirsiniz.</p>
        <ul class="item-list">${drafts.map((dr, i) => `<li class="item draft-card" data-sno="${esc(dr.studentNo)}">
          <div class="field">
            <label for="dr-${i}">${esc(dr.name)} <span class="dev-code">No ${esc(dr.studentNo)}</span></label>
            <textarea class="input textarea" id="dr-${i}" rows="3" maxlength="1000">${esc(dr.text)}</textarea>
          </div>
          <div class="sec-actions">
            <button type="button" class="btn btn-quiet" data-dr-copy>${ic('copy', 18)}Kopyala</button>
            <button type="button" class="btn btn-primary" data-dr-send>${icon('send', 18)}Veliye gönder</button>
            <span class="st st-done" data-dr-sent hidden>${icon('check', 18)}<span>Veliye gönderildi</span></span>
          </div>
        </li>`).join('')}</ul>
      </section>
    </article>`;

  box.querySelector('#rep-h')?.focus();
  box.querySelector('#rep-print').addEventListener('click', () => window.print());
  box.querySelector('#rep-ai')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const orig = btn.innerHTML;
    btn.textContent = 'Özet hazırlanıyor…';
    const res = await get(`/api/teacher/contents/${encodeURIComponent(id)}/report/ai-summary`, { method: 'POST', body: {} });
    btn.disabled = false;
    btn.innerHTML = orig;
    if (res.redirected) return;
    if (res.ok && res.data?.aiSummary) {
      const a = res.data.aiSummary;
      box.querySelector('#rep-ai-sec').hidden = false;
      box.querySelector('#rep-ai-box').innerHTML = `<p>${esc(a.text)}</p><p class="hint">Yerel model (${esc(a.model || 'Ollama')}) · öğrenci adı gönderilmeden anonim sınıf istatistiklerinden üretildi.</p>`;
      toast('Yerel yapay zekâ özeti oluşturuldu.');
    } else {
      toast(res.status === 503 ? 'Yerel yapay zekâ (Ollama) kapalı.' : (res.msg || 'Özet oluşturulamadı.'));
    }
  });

  box.onclick = async (e) => {
    const cp = e.target.closest('[data-dr-copy]');
    if (cp) {
      const card = cp.closest('.draft-card');
      const ta = card.querySelector('textarea');
      const ok = await copyText(ta.value.trim(), ta);
      toast(ok ? 'Veli notu kopyalandı.' : 'Kopyalanamadı; metni seçip elle kopyalayın.');
      return;
    }
    const sd = e.target.closest('[data-dr-send]');
    if (sd) {
      const card = sd.closest('.draft-card');
      const ta = card.querySelector('textarea');
      const text = ta.value.trim();
      if (!text) { toast('Not boş olamaz.'); ta.focus(); return; }
      sd.disabled = true;
      const res = await get('/api/teacher/notes', { method: 'POST', body: { studentNo: card.dataset.sno, text } });
      if (res.redirected) return;
      if (!res.ok) { sd.disabled = false; toast(res.msg); return; }
      sd.hidden = true;
      card.querySelector('[data-dr-sent]').hidden = false;
      toast('Not veliye gönderildi.');
    }
  };
}
