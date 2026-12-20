// Destek önerileri: kural tabanlı öneriler, kanıt ve belirsizlik, öğretmen düzenlemesi,
// isteğe bağlı yerel Ollama ile uyarlama, kontrol sorusu düzenleme ve onay/reddet/ben hallederim.
import { esc, icon, fmtDate, fmtDur, toast, LETTERS, qType, TYPE_LABEL } from './common.js';
import { get, errorBox, ic, setBadge, bindCounts, pct } from './t-store.js';

const KIND_LABEL = {
  control_question: 'Destek notu + kontrol sorusu',
  resend_simplified: 'Sadeleştirilmiş anlatım',
  video: 'Konu videosu önerisi',
  support_note: 'Destek notu',
};
const CONF_PCT = { 'yüksek': 85, 'orta': 55, 'düşük': 28 };
const DECIDED_LABEL = {
  approved: ['check', 'Onaylandı ve gönderildi', 'st-done'],
  self: ['users', 'Ben ilgileneceğim', 'st-in_progress'],
  rejected: ['wrong', 'Reddedildi', 'st-not_started'],
};

let filterStatus = 'open';

function controlQuestionEditor(sg) {
  const q = sg.action?.question;
  if (sg.action?.kind !== 'control_question' || !q) return '';
  const t = qType(q);
  const k = `cq-${esc(sg.id)}`;
  let body = '';
  if (t === 'mc') {
    const opts = q.options || ['', '', '', ''];
    body = `<div class="opts">${opts.map((opt, i) => `<div class="opt-row">
      <label class="opt-letter" for="${k}-o${i}">${LETTERS[i]}</label>
      <input class="input" id="${k}-o${i}" data-cq-opt="${i}" value="${esc(opt || '')}" maxlength="200">
      <label class="opt-correct"><input type="radio" name="${k}-ans" value="${i}" ${q.answer === i ? 'checked' : ''}><span>Doğru</span></label>
    </div>`).join('')}</div>`;
  } else if (t === 'tf') {
    body = `<fieldset class="target-set"><legend>Doğru cevap</legend><div class="grade-opts">
      <label class="opt-correct"><input type="radio" name="${k}-tf" value="true" ${q.answer === true ? 'checked' : ''}><span>Doğru</span></label>
      <label class="opt-correct"><input type="radio" name="${k}-tf" value="false" ${q.answer === false ? 'checked' : ''}><span>Yanlış</span></label>
    </div></fieldset>`;
  } else if (t === 'fill') {
    body = `<div class="field">
      <label for="${k}-fa">Doğru cevap</label>
      <input class="input" id="${k}-fa" data-cq-fill value="${esc(q.answer || '')}" maxlength="200">
    </div>`;
  } else if (t === 'order') {
    const items = q.items || [];
    body = `<div class="pairs"><div class="pair-list">${items.map((it, i) => `<div class="pair-row ft-step-row">
      <span class="opt-letter" aria-hidden="true">${i + 1}</span>
      <input class="input" data-cq-ord value="${esc(it)}" maxlength="200">
      <span></span>
    </div>`).join('')}</div></div>`;
  } else if (t === 'match') {
    const pairs = q.pairs || [];
    body = `<div class="pairs">
      <div class="pair-head" aria-hidden="true"><span></span><span>Sol</span><span>Sağ (eşi)</span><span></span></div>
      <div class="pair-list">${pairs.map((p, i) => `<div class="pair-row" data-cq-pair>
        <span class="opt-letter" aria-hidden="true">${i + 1}</span>
        <label class="visually-hidden" for="${k}-l${i}">Çift ${i + 1} sol</label>
        <input class="input" id="${k}-l${i}" data-cq-left value="${esc(p.left || '')}" maxlength="200">
        <label class="visually-hidden" for="${k}-r${i}">Çift ${i + 1} sağ</label>
        <input class="input" id="${k}-r${i}" data-cq-right value="${esc(p.right || '')}" maxlength="200">
        <span></span>
      </div>`).join('')}</div>
    </div>`;
  }
  return `<details class="q-details ctrl-editor">
    <summary>Kontrol sorusunu incele / düzenle (${esc(TYPE_LABEL[t])})<span>${icon('chevron')}</span></summary>
    <div class="ctrl-editor-body" data-cq-type="${esc(t)}">
      <p class="hint">Öğrenci bu soruyu ipucu olmadan, bir kez çözer. Başarı ilk denemeyle karşılaştırılır.</p>
      <div class="field">
        <label for="${k}-txt">Kontrol sorusu metni</label>
        <textarea class="input textarea" id="${k}-txt" rows="2" maxlength="500" data-cq-text>${esc(q.text || '')}</textarea>
      </div>
      ${body}
    </div>
  </details>`;
}

function readControlQuestion(card, sg) {
  const ed = card.querySelector('.ctrl-editor-body');
  if (!ed) return undefined;
  const t = ed.dataset.cqType || qType(sg.action.question);
  const text = (ed.querySelector('[data-cq-text]')?.value || '').trim();
  if (!text) return { error: 'Kontrol sorusu metni boş olamaz.' };
  if (t === 'mc') {
    const options = [...ed.querySelectorAll('[data-cq-opt]')].map((i) => i.value.trim());
    if (options.length < 3 || options.length > 4 || options.some((o) => !o)) return { error: 'Kontrol sorusunda tüm seçenekler dolu olmalı.' };
    const ans = ed.querySelector('input[type=radio]:checked');
    if (!ans) return { error: 'Kontrol sorusunun doğru cevabını işaretleyin.' };
    return { question: { type: 'mc', text, options, answer: Number(ans.value) } };
  }
  if (t === 'tf') {
    const ans = ed.querySelector('input[type=radio]:checked');
    if (!ans) return { error: 'Kontrol sorusunda Doğru ya da Yanlış seçin.' };
    return { question: { type: 'tf', text, answer: ans.value === 'true' } };
  }
  if (t === 'fill') {
    const answer = (ed.querySelector('[data-cq-fill]')?.value || '').trim();
    if (!answer) return { error: 'Kontrol sorusunun doğru cevabını yazın.' };
    return { question: { type: 'fill', text, answer, accepted: [answer] } };
  }
  if (t === 'order') {
    const items = [...ed.querySelectorAll('[data-cq-ord]')].map((i) => i.value.trim());
    if (items.length < 2 || items.some((x) => !x)) return { error: 'Sıralama adımları dolu olmalı.' };
    return { question: { type: 'order', text, items } };
  }
  if (t === 'match') {
    const pairs = [...ed.querySelectorAll('[data-cq-pair]')].map((r) => ({
      left: r.querySelector('[data-cq-left]').value.trim(),
      right: r.querySelector('[data-cq-right]').value.trim(),
    }));
    if (pairs.length < 2 || pairs.some((p) => !p.left || !p.right)) return { error: 'Eşleştirme çiftleri dolu olmalı.' };
    return { question: { type: 'match', text, pairs } };
  }
  return undefined;
}

const INTV_LABEL = {
  comparison: 'Karşılaştırma tablosu',
  keywords: 'Anahtar kelimeler kutuları',
  chain: 'Adım adım kavram zinciri',
  static_review: 'Sakin, statik adım incelemesi',
};
const SRC_LABEL = {
  template: 'Hazır şablon · öğretmen onayı gerekli',
  ai: 'Yerel yapay zekâ uyarladı · öğretmen onayı gerekli',
  teacher: 'Öğretmen düzenledi',
};

function suggestionCard(sg, aiAvailable) {
  const isOpen = sg.status === 'open';
  const pct = sg.confidencePct || CONF_PCT[sg.confidence] || 50;
  const dec = DECIDED_LABEL[sg.status];
  const id = esc(sg.id);
  const intvTag = sg.action?.interventionType ? INTV_LABEL[sg.action.interventionType] : null;
  const stuEv = Array.isArray(sg.studentEvidence) && sg.studentEvidence.length
    ? `<ul class="sg-stu-ev">${sg.studentEvidence.map((se) => `<li><strong>${esc(se.name)}:</strong><ul>${(se.items || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')}</ul>`
    : `<ul>${(sg.evidence || []).map((ev) => `<li>${esc(ev)}</li>`).join('')}</ul>`;
  const hypBlock = Array.isArray(sg.hypotheses) && sg.hypotheses.length
    ? `<div class="hyp-list">${sg.hypotheses.map((h) => `<div class="hyp-row">
        <span>${esc(h.label)}</span>
        <span class="hyp-track" aria-hidden="true"><span class="hyp-fill" style="width:${esc(h.pct)}%"></span></span>
        <span class="hyp-pct">%${esc(h.pct)}</span>
      </div>`).join('')}</div>`
    : '';
  return `<li class="item sg-card is-${esc(sg.status)}" data-sg="${id}" data-src="${esc(sg.source || 'template')}">
    <div class="item-head">
      <div>
        <h4>${esc(sg.causeLabel)} · <span class="muted">${esc(sg.contentTitle)}</span></h4>
        <p class="item-meta">${icon('doc', 18)}<span>${esc(sg.questionText)}</span></p>
      </div>
      <div class="item-state">
        ${isOpen
          ? `<span class="sg-conf conf-${esc(sg.confidence)}">Tahmin güveni: <strong>${esc(sg.confidence)} · %${esc(pct)}</strong></span>`
          : `<span class="st ${dec[2]}">${ic(dec[0], 18)}<span>${dec[1]}</span></span>`}
      </div>
    </div>

    <div class="sg-meta">
      <div class="sg-students" aria-label="Gruptaki öğrenciler">
        ${(sg.group || []).map((no, i) => `<a class="sg-chip" href="#sinif/${esc(no)}">${esc(sg.groupNames?.[i] || no)}</a>`).join('')}
      </div>
      <div class="sg-conf-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <span class="muted sg-kind">${esc(KIND_LABEL[sg.action?.kind] || 'Destek')}${intvTag ? ` · ${esc(intvTag)}` : ''}</span>
    </div>

    ${sg.action?.title ? `<div class="sg-intv-preview"><strong>Önerilen destek etkinliği: ${esc(sg.action.title)}</strong><span class="hint">${esc(SRC_LABEL[sg.source || 'template'])}</span></div>` : ''}

    <details class="q-details" ${isOpen ? 'open' : ''}>
      <summary>Neden bu öneri? Kanıtlar ve olasılıklar (${(sg.evidence || []).length})<span>${icon('chevron')}</span></summary>
      <div class="sg-evidence">
        ${hypBlock}
        ${stuEv}
        <p class="hint sg-uncertainty">${icon('info', 18)}<span>${esc(sg.uncertainty)}</span></p>
      </div>
    </details>

    ${isOpen ? `
      <div class="field">
        <label for="sg-t-${id}">Öğrencilere gidecek destek notu</label>
        <textarea class="input textarea" id="sg-t-${id}" rows="3" maxlength="1000" data-sg-text data-count aria-describedby="sg-c-${id}">${esc(sg.action?.text || '')}</textarea>
        <span class="hint char-count" id="sg-c-${id}">${(sg.action?.text || '').length} / 1000</span>
      </div>
      ${controlQuestionEditor(sg)}
      <p class="form-err" data-sg-err role="alert"></p>
      <div class="sg-actions">
        <button type="button" class="btn btn-primary" data-decide="approve">${icon('check')}Onayla ve gönder</button>
        <button type="button" class="btn btn-secondary" data-adapt title="${aiAvailable ? 'Öğrenci adı gönderilmeden yerel yapay zekâ ile sadeleştirir' : 'Yerel Ollama çalışmıyorsa hazır şablon kalır'}">${ic('simple', 18)}Yapay zekâ ile uyarla</button>
        <button type="button" class="btn btn-quiet" data-decide="self">Ben hallederim</button>
        <button type="button" class="btn btn-text-danger" data-decide="reject">Reddet</button>
      </div>
    ` : `
      <p class="answer-text">${esc(sg.action?.text || '')}</p>
      ${sg.decidedAt ? `<p class="hint">Karar: ${esc(fmtDate(sg.decidedAt, true))}${sg.decidedBy ? ` · ${esc(sg.decidedBy)}` : ''}</p>` : ''}
    `}
  </li>`;
}

function fairnessHtml(f) {
  if (!f) return '<p class="empty">Adil AI denetim verisi yüklenemedi.</p>';
  const row = (g) => `<tr>
    <td class="first"><strong>${esc(g.label)}</strong></td>
    <td class="num" data-label="Öğrenci">${esc(g.studentCount)}</td>
    <td class="num" data-label="Ort. puan">${pct(g.avgScorePct)}</td>
    <td class="num" data-label="Kavrama">${g.avgMasteryPct != null ? `%${esc(g.avgMasteryPct)}` : '—'}</td>
    <td class="num" data-label="Tamamlama">${g.avgCompletionPct != null ? `%${esc(g.avgCompletionPct)}` : '—'}</td>
    <td class="num" data-label="Ort. süre">${fmtDur(g.avgDurationSec)}</td>
    <td data-label="Kontrol">${g.controlRecovery?.total ? `${g.controlRecovery.passed} / ${g.controlRecovery.total} doğru` : '<span class="muted">—</span>'}</td>
  </tr>`;
  return `
    <section class="report-sec" aria-labelledby="fair-h">
      <h3 id="fair-h" class="sub-h">Adil AI ve Erişim Eşitliği Kontrolü</h3>
      <p class="hint">Farklı erişilebilirlik tercihlerine sahip öğrencilerin sonuçlarını karşılaştırır; sistemin herhangi bir tercih grubunu dezavantajlı bırakıp bırakmadığını denetler.</p>
      <table class="dev-table data-table">
        <thead><tr><th scope="col">Grup</th><th scope="col" class="num">Öğrenci</th><th scope="col" class="num">Ort. puan</th><th scope="col" class="num">Kavrama</th><th scope="col" class="num">Tamamlama</th><th scope="col" class="num">Ort. süre</th><th scope="col">Kontrol başarısı</th></tr></thead>
        <tbody>
          ${(f.groups || []).map(row).join('')}
          ${(f.byPref || []).map(row).join('')}
        </tbody>
      </table>
      <div class="item">
        <h4>Eşitlik gözlemleri</h4>
        <ul class="sum-list">${(f.observations || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      </div>
      <div class="item">
        <h4>Doğrulanan Adil Yapay Zekâ kuralları</h4>
        <ul class="sum-list">${(f.invariants || []).map((inv) => `<li><span class="st st-done">${icon('check', 16)}<span>${esc(inv.rule)}</span></span></li>`).join('')}</ul>
      </div>
    </section>`;
}

export async function renderSupport(box, rest, opts = {}) {
  if (rest?.[0] === 'kararli') filterStatus = 'decided';
  else if (rest?.[0] === 'adil') filterStatus = 'fairness';
  else if (rest?.[0] === 'acik') filterStatus = 'open';
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [r, ai, fair] = await Promise.all([
    get('/api/teacher/suggestions'),
    get('/api/teacher/ai-status'),
    filterStatus === 'fairness' ? get('/api/teacher/fairness') : Promise.resolve(null),
  ]);
  if (r.redirected) return;
  if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderSupport(box, rest, opts); return; }
  const all = Array.isArray(r.data) ? r.data : [];
  const openList = all.filter((x) => x.status === 'open');
  const decidedList = all.filter((x) => x.status !== 'open');
  setBadge('sg-count-tab', openList.length);

  const aiOk = ai.ok && !!ai.data?.available;
  const aiModel = ai.ok && ai.data?.model ? ai.data.model : 'qwen2.5:3b';
  const shown = filterStatus === 'open' ? openList : decidedList;

  box.innerHTML = `
    <div class="sg-head-row">
      <p class="sec-lead">Sistem aynı yanlış cevaba sahip öğrencilerin farklı destek ihtiyaçlarını araştırır ve gruplar. Tek cevaptan kesin teşhis çıkarmaz; onayınız olmadan öğrenciye hiçbir şey gitmez.</p>
      <span class="ai-status ${aiOk ? 'is-on' : ''}">${icon(aiOk ? 'check' : 'info', 18)}<span>${aiOk ? `Yerel yapay zekâ: ${esc(aiModel)}` : 'Yerel yapay zekâ kapalı · hazır şablonlar'}</span></span>
    </div>
    <p class="hint">Öneriler olasılıktır, teşhis koymaz. Okuma ayarları yalnızca kanıt olarak gösterilir; puanı etkilemez.</p>
    <div class="view-toggle" role="tablist" aria-label="Öneri durumu">
      <button type="button" class="btn ${filterStatus === 'open' ? 'btn-primary' : 'btn-quiet'}" data-filter="open" aria-pressed="${filterStatus === 'open'}">Açık öneriler (${openList.length})</button>
      <button type="button" class="btn ${filterStatus === 'decided' ? 'btn-primary' : 'btn-quiet'}" data-filter="decided" aria-pressed="${filterStatus === 'decided'}">Karar verilenler (${decidedList.length})</button>
      <button type="button" class="btn ${filterStatus === 'fairness' ? 'btn-primary' : 'btn-quiet'}" data-filter="fairness" aria-pressed="${filterStatus === 'fairness'}">${ic('eye', 18)}Adil AI kontrolü</button>
    </div>
    ${filterStatus === 'fairness'
      ? fairnessHtml(fair && fair.ok ? fair.data : null)
      : shown.length
        ? `<ul class="item-list">${shown.map((s) => suggestionCard(s, aiOk)).join('')}</ul>`
        : `<p class="empty">${filterStatus === 'open' ? 'Şu an onay bekleyen destek önerisi yok.' : 'Henüz karar verilmiş öneri yok.'}</p>`}`;

  bindCounts(box);

  box.onclick = async (e) => {
    const fBtn = e.target.closest('button[data-filter]');
    if (fBtn) {
      filterStatus = fBtn.dataset.filter;
      renderSupport(box, [], opts);
      return;
    }

    const card = e.target.closest('li[data-sg]');
    if (!card) return;
    const id = card.dataset.sg;
    const sg = all.find((x) => x.id === id);
    if (!sg) return;
    const errEl = card.querySelector('[data-sg-err]');
    const ta = card.querySelector('[data-sg-text]');

    const adaptBtn = e.target.closest('button[data-adapt]');
    if (adaptBtn) {
      errEl.innerHTML = '';
      adaptBtn.disabled = true;
      const orig = adaptBtn.innerHTML;
      adaptBtn.textContent = 'Uyarlanıyor…';
      const res = await get(`/api/teacher/suggestions/${encodeURIComponent(id)}/adapt`, {
        method: 'POST',
        body: { text: ta.value.trim() || undefined },
      });
      adaptBtn.disabled = false;
      adaptBtn.innerHTML = orig;
      if (res.redirected) return;
      if (res.ok && res.data?.text) {
        ta.value = res.data.text;
        card.dataset.src = 'ai';
        const cnt = card.querySelector('.char-count');
        if (cnt) cnt.textContent = `${ta.value.length} / ${ta.maxLength}`;
        toast(`Taslak yerel yapay zekâ (${res.data.model || aiModel}) ile uyarlandı. İnceleyip onaylayabilirsiniz.`);
        ta.focus();
      } else {
        const msg = res.status === 503 || res.data?.error === 'ai_unavailable'
          ? 'Yerel yapay zekâ kapalı. Metni kendiniz düzenleyip onaylayabilirsiniz.'
          : (res.msg || 'Uyarlanamadı.');
        errEl.innerHTML = `${icon('info')}<span>${esc(msg)}</span>`;
      }
      return;
    }

    const decBtn = e.target.closest('button[data-decide]');
    if (decBtn) {
      const decision = decBtn.dataset.decide;
      errEl.innerHTML = '';
      const payload = { decision };
      if (decision === 'approve') {
        const txt = ta.value.trim();
        if (!txt) {
          errEl.innerHTML = `${icon('alert')}<span>Destek notu boş olamaz.</span>`;
          ta.focus();
          return;
        }
        payload.text = txt;
        payload.source = card.dataset.src === 'ai' ? 'ai' : (txt !== (sg.action?.text || '') ? 'teacher' : 'template');
        if (sg.action?.kind === 'control_question') {
          const cq = readControlQuestion(card, sg);
          if (cq?.error) {
            errEl.innerHTML = `${icon('alert')}<span>${esc(cq.error)}</span>`;
            return;
          }
          if (cq?.question) payload.question = cq.question;
        }
      }
      card.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      const res = await get(`/api/teacher/suggestions/${encodeURIComponent(id)}`, { method: 'POST', body: payload });
      if (res.redirected) return;
      if (!res.ok) {
        card.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        errEl.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`;
        return;
      }
      toast(decision === 'approve'
        ? `Onaylandı. ${sg.group.length} öğrencinin Destek kutusuna gönderildi.`
        : decision === 'self'
          ? 'İşaretlendi: birebir ilgileneceksiniz. Öğrenciye bir şey gönderilmedi.'
          : 'Öneri reddedildi.');
      await renderSupport(box, [], opts);
    }
  };
}
