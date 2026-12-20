// Test sihirbazı: müfredattan ünite/kazanım seç → zorluk, soru sayısı, tür → önce soru bankası, eksiği yapay zekâ
// → önizle, çıkar, yenisini üret → taslak kaydet ya da hemen sınıfa gönder.
import { esc, icon, toast, LETTERS } from './common.js';
import { get, getTopics, addTopic, ic, backLink } from './t-store.js';

const ZOR = [['kolay', 'Kolay'], ['orta', 'Orta'], ['zor', 'Zor'], ['karisik', 'Karışık']];
const KIND = [['mc', 'Test (4 şık)'], ['tf', 'Doğru-yanlış'], ['mix', 'Karışık']];
const kademeOf = (s) => (Number(s) <= 4 ? 'ilkokul' : 'ortaokul');

// prefill: { code: 'F.8.1.', zorluk: 'kolay', optional }
export async function renderTestWizard(box, prefill = {}) {
  box.innerHTML = '<p class="loading">Müfredat yükleniyor…</p>';
  const meta = await get('/api/teacher/curriculum/meta');
  if (meta.redirected) return;
  if (!meta.ok) { box.innerHTML = `<p class="empty">${esc(meta.msg)}</p>`; return; }
  const prof = meta.data.profile || {};
  const index = Array.isArray(meta.data.index) ? meta.data.index.filter((x) => !x.secmeli) : [];
  const grades = [...new Set(index.map((x) => String(x.sinif)))].sort((a, b) => a - b);
  const st = {
    sinif: String(prof.sinif || grades[0] || '8'), ders: prof.ders || '',
    zorluk: ZOR.some(([v]) => v === prefill.zorluk) ? prefill.zorluk : 'orta', kind: 'mc', count: 10, optional: !!prefill.optional, useAi: true,
    picked: new Set(), program: null, questions: [], busy: false,
  };
  const dersler = () => index.filter((x) => String(x.sinif) === st.sinif).map((x) => x.ders);

  box.innerHTML = `
    ${backLink('#icerik', 'İçerikler')}
    <div class="wiz">
      <h3 id="wz-h" class="sub-h" tabindex="-1">${ic('spark', 22)} Test hazırla</h3>
      <p class="sec-lead">Müfredattan ünite ve kazanım seçin, zorluğu ve soru sayısını belirleyin. Sorular önce soru bankasından gelir, eksik kalanları yapay zekâ yazar. Göndermeden önce hepsini görürsünüz.</p>

      <section class="wiz-step" aria-labelledby="wz1">
        <h4 id="wz1" class="wiz-n"><span>1</span>Ders ve konu</h4>
        <div class="ed-row">
          <div class="field"><label for="wz-sinif">Sınıf</label><select class="input" id="wz-sinif">${grades.map((g) => `<option value="${g}">${g}. sınıf</option>`).join('')}</select></div>
          <div class="field"><label for="wz-ders">Ders</label><select class="input" id="wz-ders"></select></div>
        </div>
        <div id="wz-units" class="wz-units" aria-live="polite"></div>
      </section>

      <section class="wiz-step" aria-labelledby="wz2">
        <h4 id="wz2" class="wiz-n"><span>2</span>Zorluk, soru sayısı ve tür</h4>
        <fieldset class="seg" id="wz-zor"><legend>Zorluk</legend>${ZOR.map(([v, l]) => `<label><input type="radio" name="wz-zor" value="${v}" ${st.zorluk === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
        <fieldset class="seg" id="wz-count"><legend>Soru sayısı</legend>${[5, 10, 15, 20].map((n) => `<label><input type="radio" name="wz-count" value="${n}" ${n === st.count ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
        <fieldset class="seg" id="wz-kind"><legend>Soru türü</legend>${KIND.map(([v, l]) => `<label><input type="radio" name="wz-kind" value="${v}" ${st.kind === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
        <label class="choice"><input type="checkbox" id="wz-ai" checked><span>Bankada yeterli soru yoksa eksiği yapay zekâ yazsın <span class="muted">(bu bilgisayarda çalışır; bilgiyi soru bankasından alır)</span></span></label>
        <label class="choice"><input type="checkbox" id="wz-free"><span>Bankada bilgisi olmayan kazanımlar için de yazsın <span class="muted">(kaynaksız; yanlış bilgi içerebilir, her soruyu dikkatle kontrol edin)</span></span></label>
      </section>

      <div class="wiz-go"><button type="button" class="btn btn-primary btn-lg" id="wz-build">${ic('spark', 20)}Soruları hazırla</button>
        <p class="hint" id="wz-sel" aria-live="polite"></p></div>

      <section class="wiz-step" id="wz-prev" aria-labelledby="wz3" hidden>
        <h4 id="wz3" class="wiz-n" tabindex="-1"><span>3</span>Önizle ve gönder</h4>
        <div id="wz-status" role="status" aria-live="polite"></div>
        <ol class="wz-list" id="wz-list"></ol>
        <div class="ed-row">
          <div class="field"><label for="wz-title">Başlık</label><input class="input" id="wz-title" maxlength="120"></div>
          <div class="field"><label for="wz-due">Son gün <span class="muted">(isteğe bağlı)</span></label><input class="input" type="date" id="wz-due"></div>
        </div>
        <fieldset class="target-set kind-set"><legend>Bu ne?</legend><div class="grade-opts">
          <label class="opt-correct"><input type="radio" name="wz-type" value="hw" ${st.optional ? '' : 'checked'}><span>Ödev: herkes yapar</span></label>
          <label class="opt-correct"><input type="radio" name="wz-type" value="test" ${st.optional ? 'checked' : ''}><span>İsteğe bağlı test: öğrenci isterse çözer</span></label>
        </div></fieldset>
        <div class="ed-foot">
          <button type="button" class="btn btn-primary" id="wz-send" disabled>${icon('send')}Kaydet ve tüm sınıfa gönder</button>
          <button type="button" class="btn btn-secondary" id="wz-save" disabled>Taslak olarak kaydet</button>
          <p class="hint">Taslak olarak kaydederseniz “Ödev ve video” bölümünden düzenleyip sonra gönderebilirsiniz.</p>
        </div>
      </section>
    </div>`;

  const $ = (s) => box.querySelector(s);
  $('#wz-sinif').value = st.sinif;
  const fillDers = () => {
    const list = dersler();
    if (!list.includes(st.ders)) st.ders = list[0] || '';
    $('#wz-ders').innerHTML = list.map((d) => `<option ${d === st.ders ? 'selected' : ''}>${esc(d)}</option>`).join('');
  };
  const selText = () => {
    const n = st.picked.size;
    $('#wz-sel').textContent = n ? `${n} kazanım/ünite seçili.` : 'Önce en az bir ünite ya da kazanım seçin.';
    $('#wz-build').disabled = !n || st.busy;
  };
  async function loadProgram() {
    $('#wz-units').innerHTML = '<p class="loading">Üniteler yükleniyor…</p>';
    st.picked.clear(); selText();
    const r = await get(`/api/teacher/curriculum/program?kademe=${kademeOf(st.sinif)}&sinif=${encodeURIComponent(st.sinif)}&ders=${encodeURIComponent(st.ders)}`);
    if (r.redirected) return;
    st.program = r.ok ? r.data : null;
    const temalar = (st.program?.temalar || []).filter((t) => !/okul temelli/i.test(t.baslik));
    if (!temalar.length) { $('#wz-units').innerHTML = '<p class="empty">Bu ders için ünite listesi bulunamadı.</p>'; return; }
    $('#wz-units').innerHTML = `<p class="hint">Bir ünitenin tamamını ya da içinden kazanımları seçin.</p>` + temalar.map((t, ti) => {
      const ks = t.kazanimlar || [];
      return `<details class="wz-unit" ${prefillHit(t) ? 'open' : ''}>
        <summary><label class="wz-all"><input type="checkbox" data-unit="${ti}"><span>${esc(t.baslik)}</span></label><span class="muted">${ks.length ? `${ks.length} kazanım` : 'tüm ünite'}</span></summary>
        ${ks.length ? `<ul>${ks.map((k, ki) => `<li><label class="choice"><input type="checkbox" data-k="${ti}:${ki}"><span><strong>${esc(k.kod)}</strong> ${esc(k.metin.replace(/\s+[a-z]\.$/, ''))}</span></label></li>`).join('')}</ul>` : ''}
      </details>`;
    }).join('');
    $('#wz-units').querySelectorAll('.wz-all').forEach((lbl) => {
      lbl.addEventListener('click', (e) => { e.stopPropagation(); });
    });
    // ön seçim (mentör önerisinden)
    if (prefill.code) {
      temalar.forEach((t, ti) => { if (prefillHit(t)) { const cb = $(`[data-unit="${ti}"]`); cb.checked = true; toggleUnit(ti, true); } });
      prefill.code = null;
    }
    selText();
  }
  function prefillHit(t) {
    if (!prefill.code) return false;
    return (t.kazanimlar || []).some((k) => k.kod.startsWith(prefill.code)) || t.baslik.includes(prefill.label || '\u0000');
  }
  function toggleUnit(ti, on) {
    const t = st.program.temalar.filter((x) => !/okul temelli/i.test(x.baslik))[ti];
    const ks = t.kazanimlar || [];
    if (!ks.length) { if (on) st.picked.add(`u:${ti}`); else st.picked.delete(`u:${ti}`); return; }
    ks.forEach((_, ki) => { const id = `${ti}:${ki}`; const cb = $(`[data-k="${id}"]`); if (cb) cb.checked = on; if (on) st.picked.add(id); else st.picked.delete(id); });
  }
  $('#wz-units').addEventListener('change', (e) => {
    const u = e.target.closest('[data-unit]');
    if (u) { u.indeterminate = false; toggleUnit(Number(u.dataset.unit), u.checked); selText(); return; }
    const k = e.target.closest('[data-k]');
    if (k) {
      if (k.checked) st.picked.add(k.dataset.k); else st.picked.delete(k.dataset.k);
      const ti = Number(k.dataset.k.split(':')[0]);
      const ks = temalarList()[ti]?.kazanimlar || [];
      const ucb = $(`[data-unit="${ti}"]`);
      if (ucb && ks.length) {
        const cnt = ks.filter((_, ki) => st.picked.has(`${ti}:${ki}`)).length;
        ucb.checked = cnt === ks.length;
        ucb.indeterminate = cnt > 0 && cnt < ks.length;
      }
      selText();
    }
  });
  $('#wz-sinif').addEventListener('change', (e) => { st.sinif = e.target.value; fillDers(); loadProgram(); });
  $('#wz-ders').addEventListener('change', (e) => { st.ders = e.target.value; loadProgram(); });
  box.querySelectorAll('input[name=wz-zor]').forEach((r) => r.addEventListener('change', () => { st.zorluk = r.value; }));
  box.querySelectorAll('input[name=wz-count]').forEach((r) => r.addEventListener('change', () => { st.count = Number(r.value); }));
  box.querySelectorAll('input[name=wz-kind]').forEach((r) => r.addEventListener('change', () => { st.kind = r.value; }));
  $('#wz-ai').addEventListener('change', (e) => { st.useAi = e.target.checked; });
  $('#wz-free').addEventListener('change', (e) => { st.free = e.target.checked; });

  const temalarList = () => (st.program?.temalar || []).filter((x) => !/okul temelli/i.test(x.baslik));
  function selection() {
    const outcomes = []; const themes = [];
    for (const id of st.picked) {
      if (id.startsWith('u:')) { themes.push(temalarList()[Number(id.slice(2))].baslik); continue; }
      const [ti, ki] = id.split(':').map(Number);
      const t = temalarList()[ti];
      const k = t.kazanimlar[ki];
      outcomes.push({ code: k.kod, text: k.metin.replace(/\s+[a-z]\.$/, ''), theme: t.baslik });
    }
    return { outcomes, themes };
  }

  async function build(extra = {}) {
    const { outcomes, themes } = selection();
    return get('/api/teacher/tests/build', { method: 'POST', body: {
      sinif: st.sinif, ders: st.ders, outcomes, themes, zorluk: st.zorluk, kind: st.kind, count: st.count, useAi: st.useAi, allowUngrounded: !!st.free, ...extra,
    } });
  }

  $('#wz-build').addEventListener('click', async () => {
    st.busy = true; selText();
    st.questions = [];
    $('#wz-send').disabled = $('#wz-save').disabled = true;
    const prev = $('#wz-prev'); prev.hidden = false;
    $('#wz-list').innerHTML = '';
    $('#wz-status').innerHTML = `<p class="loading">Sorular hazırlanıyor… Yapay zekâ yazarken her soru birkaç saniye sürer; ${st.count} soru için 1–2 dakika bekleyebilirsiniz.</p>`;
    $('#wz3').focus();
    const r = await build();
    st.busy = false; selText();
    if (r.redirected) return;
    if (!r.ok) { $('#wz-status').innerHTML = `<div class="notice warn">${icon('alert')}<div class="notice-body"><strong>Sorular hazırlanamadı.</strong><span>${esc(r.msg)}</span></div></div>`; return; }
    st.questions = r.data.questions;
    const d = r.data;
    const sel = selection();
    const first = sel.outcomes[0]?.theme || sel.themes[0] || st.ders;
    $('#wz-title').value = `${st.sinif}. sınıf ${st.ders} · ${first.replace(/\s*\/.*$/, '')} · ${ZOR.find((z) => z[0] === st.zorluk)[1]}`.slice(0, 120);
    const short = d.questions.length < d.wanted;
    $('#wz-status').innerHTML = `<p class="${short ? 'notice warn' : 'st st-done'}">${icon(short ? 'alert' : 'check', 18)}<span>${d.questions.length} soru hazır: ${d.fromBank} tanesi soru bankasından, ${d.fromAi} tanesi yapay zekâdan.${short ? ` ${d.wanted} istendi; ${d.aiError || (st.useAi ? 'yapay zekânın yazdığı bazı sorular doğruluk ya da benzerlik kontrolünden geçemedi' : 'yapay zekâ kapalı')}.${d.noSource?.length ? ` Şu kazanımlar için soru bankasında bilgi yok, yapay zekâ yazmadı: ${d.noSource.join(', ')}.` : ''} “Bir soru daha üret” ile ekleyebilir ya da kaynaksız yazmayı açabilirsiniz.` : ''} Yapay zekâ sorularını okuyup kontrol edin.</span></p>`;
    renderList();
  });

  function qCard(q, i) {
    const isAi = q.source === 'ai';
    let body = '';
    if (q.type === 'mc') body = `<ul class="wz-opts">${q.options.map((o, k) => `<li class="${k === q.answer ? 'is-key' : ''}"><span class="q-letter">${LETTERS[k]}</span>${esc(o)}${k === q.answer ? `<span class="visually-hidden"> (doğru cevap)</span>${icon('check', 16)}` : ''}</li>`).join('')}</ul>`;
    else if (q.type === 'tf') body = `<p class="wz-tf">Doğru cevap: <strong>${q.answer ? 'Doğru' : 'Yanlış'}</strong></p>`;
    else if (q.type === 'fill') body = `<p class="wz-tf">Doğru cevap: <strong>${esc(q.answer)}</strong></p>`;
    else body = '<p class="hint">Bu soru türü düzenleyicide tam görünür.</p>';
    return `<li class="wz-q ${isAi ? 'is-ai' : ''}">
      <p class="wz-meta"><span class="wz-src">${isAi ? (q.ungrounded ? 'Yapay zekâ · kaynaksız, dikkatle kontrol edin' : 'Yapay zekâ · bankadaki bilgiye dayalı') : 'Soru bankası'}</span>${q.difficulty ? `<span>${esc(q.difficulty)}</span>` : ''}${q.curriculum?.code ? `<span>${esc(q.curriculum.code)}</span>` : ''}</p>
      <p class="wz-text"><span class="wz-num">${i + 1}.</span> ${esc(q.text)}</p>
      ${body}
      ${q.explanation ? `<p class="hint"><strong>Açıklama:</strong> ${esc(q.explanation)}</p>` : ''}
      <div class="wz-acts">
        <button type="button" class="btn btn-quiet" data-wz-del="${i}">Çıkar<span class="visually-hidden">: ${i + 1}. soru</span></button>
        <button type="button" class="btn btn-quiet" data-wz-re="${i}">${ic('spark', 16)}Yerine yenisini üret<span class="visually-hidden">: ${i + 1}. soru</span></button>
      </div>
    </li>`;
  }
  function renderList() {
    $('#wz-list').innerHTML = st.questions.map(qCard).join('') + `<li class="wz-more"><button type="button" class="btn btn-secondary" id="wz-more">${ic('spark', 18)}Bir soru daha üret</button></li>`;
    $('#wz-send').disabled = $('#wz-save').disabled = !st.questions.length;
  }
  async function oneMore(replaceAt) {
    const old = replaceAt != null ? st.questions[replaceAt] : null;
    const { outcomes, themes } = selection();
    const oc = old?.curriculum?.code ? outcomes.filter((o) => o.code === old.curriculum.code) : outcomes;
    const r = await get('/api/teacher/tests/build', { method: 'POST', body: {
      sinif: st.sinif, ders: st.ders, outcomes: oc.length ? oc : outcomes, themes, kind: old ? old.type : st.kind,
      zorluk: old?.difficulty || st.zorluk, count: 1, useAi: true, allowUngrounded: !!st.free, avoid: st.questions.map((q) => q.text),
    } });
    if (r.redirected) return null;
    if (!r.ok || !r.data.questions.length) { toast(r.ok ? 'Bu sefer doğruluk kontrolünden geçen soru çıkmadı. Tekrar deneyin.' : r.msg); return null; }
    return r.data.questions[0];
  }
  $('#wz-list').addEventListener('click', async (e) => {
    if (st.busy) return;
    const del = e.target.closest('[data-wz-del]');
    const re = e.target.closest('[data-wz-re]');
    const more = e.target.closest('#wz-more');
    if (del) { st.questions.splice(Number(del.dataset.wzDel), 1); renderList(); toast('Soru çıkarıldı.'); return; }
    const btn = re || more;
    if (!btn) return;
    st.busy = true; selText();
    btn.disabled = true; const label = btn.innerHTML; btn.textContent = 'Üretiliyor…';
    const idx = re ? Number(re.dataset.wzRe) : null;
    const q = await oneMore(idx);
    st.busy = false; selText();
    btn.disabled = false; btn.innerHTML = label;
    if (!q) return;
    if (re) st.questions[idx] = q; else st.questions.push(q);
    renderList();
    toast(re ? 'Soru yenilendi.' : 'Yeni soru eklendi.');
  });

  async function topicIdFor() {
    const { outcomes, themes } = selection();
    const theme = (outcomes[0]?.theme || themes[0] || st.ders).replace(/\s*\/.*$/, '').trim();
    const code = (outcomes[0]?.code || '').split('.').filter(Boolean).slice(0, 3).join('.');
    const title = (code ? `${theme} (${code}.)` : theme).slice(0, 80);
    const tr = await getTopics(true);
    const hit = (tr.data || []).find((t) => t.title === title || t.title.startsWith(theme));
    if (hit) return hit.id;
    const r = await get('/api/teacher/topics', { method: 'POST', body: { title } });
    if (!r.ok || !r.data?.id) return null;
    addTopic(r.data);
    return r.data.id;
  }
  async function save(send) {
    const title = $('#wz-title').value.trim();
    if (!title) { $('#wz-title').setAttribute('aria-invalid', 'true'); $('#wz-title').focus(); return; }
    const btns = [$('#wz-send'), $('#wz-save')]; btns.forEach((b) => { b.disabled = true; });
    const topicId = await topicIdFor();
    if (!topicId) { btns.forEach((b) => { b.disabled = false; }); toast('Konu oluşturulamadı.'); return; }
    const due = $('#wz-due').value;
    const questions = st.questions.map(({ source, aiSuggested, ungrounded, id, ...q }) => q);
    const r = await get('/api/teacher/contents', { method: 'POST', body: {
      type: 'assignment', title, topicId, optional: box.querySelector('input[name=wz-type]:checked').value === 'test',
      ...(due ? { dueAt: new Date(`${due}T23:59:00`).toISOString() } : {}), assignment: { questions },
    } });
    if (r.redirected) return;
    if (!r.ok) { btns.forEach((b) => { b.disabled = false; }); toast(`Kaydedilemedi: ${r.msg}`); return; }
    if (send) {
      const s = await get(`/api/teacher/contents/${encodeURIComponent(r.data.id)}/send`, { method: 'POST', body: { targets: 'all' } });
      if (!s.ok) { toast(`Taslak kaydedildi ama gönderilemedi: ${s.msg}`); location.hash = '#icerik'; return; }
      toast(`“${title}” ${s.data.targetCount} öğrenciye gönderildi.`);
    } else toast(`“${title}” taslak olarak kaydedildi.`);
    location.hash = '#icerik';
  }
  $('#wz-send').addEventListener('click', () => save(true));
  $('#wz-save').addEventListener('click', () => save(false));

  fillDers();
  await loadProgram();
  $('#wz-h').focus();
}
