// Müfredat ve soru bankası: 2026–2027 MEB öğretim programları (1–8. sınıf, TYMM + önceki programlar)
// ve 1.795 soruluk çevrimdışı örnek soru bankası. Seçilen sorular taslak ödev olarak aktarılır.
import { esc, icon, toast, LETTERS, TYPE_LABEL, DIFF_LABEL } from './common.js';
import { get, addTopic, errorBox, ic } from './t-store.js';

let metaCache = null;
let cur = { kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri', secmeli: false, modul: '', dil: '', tip: '', zorluk: '', q: '' };
let initializedFromProfile = false;
const picked = new Set();

function questionPreview(q) {
  if (q.type === 'mc') {
    return `<ul class="cur-opts">${(q.options || []).map((o, i) => `<li class="${i === q.answer ? 'is-ans' : ''}"><strong>${LETTERS[i]})</strong> ${esc(o)}${i === q.answer ? ` ${icon('check', 16)}` : ''}</li>`).join('')}</ul>`;
  }
  if (q.type === 'tf') {
    return `<p class="hint"><strong>Doğru cevap:</strong> ${q.answer ? 'Doğru' : 'Yanlış'}</p>`;
  }
  if (q.type === 'fill') {
    return `<p class="hint"><strong>Doğru cevap:</strong> ${esc(q.answer)}${q.accepted?.length > 1 ? ` (kabul edilenler: ${esc(q.accepted.join(', '))})` : ''}</p>`;
  }
  if (q.type === 'match') {
    return `<ul class="cur-opts">${(q.pairs || []).map((p) => `<li>${esc(p.left)} → <strong>${esc(p.right)}</strong></li>`).join('')}</ul>`;
  }
  if (q.type === 'order') {
    return `<ol class="cur-opts">${(q.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ol>`;
  }
  return `${q.sample ? `<p class="hint"><strong>Örnek cevap:</strong> ${esc(q.sample)}</p>` : ''}
    ${q.keywords?.length ? `<p class="hint"><strong>Anahtar kelimeler:</strong> ${esc(q.keywords.join(', '))}</p>` : ''}`;
}

export async function renderCurriculum(box, rest, opts = {}) {
  if (!metaCache) {
    box.innerHTML = '<p class="loading">2026–2027 müfredat ve soru bankası yükleniyor…</p>';
    const r = await get('/api/teacher/curriculum/meta');
    if (r.redirected) return;
    if (!r.ok) { box.innerHTML = errorBox(r.msg); box.querySelector('[data-retry]').onclick = () => renderCurriculum(box, rest, opts); return; }
    metaCache = r.data;
  }
  const prof = metaCache.profile || {};
  if (!initializedFromProfile && prof.kademe) {
    cur.kademe = prof.kademe;
    cur.sinif = String(prof.sinif || (prof.kademe === 'ilkokul' ? '1' : '8'));
    cur.ders = prof.ders || '';
    cur.secmeli = !!prof.secmeli;
    cur.modul = prof.modul || '';
    cur.dil = prof.dil || '';
    initializedFromProfile = true;
  }

  const index = metaCache.index || [];
  const grades = cur.kademe === 'ilkokul' ? ['1', '2', '3', '4'] : ['5', '6', '7', '8'];
  if (!grades.includes(cur.sinif)) cur.sinif = grades[0];

  const courses = index.filter((x) => x.kademe === cur.kademe && x.sinif === cur.sinif);
  let activeCourse = courses.find((x) => x.ders === cur.ders && x.secmeli === cur.secmeli) || courses[0];
  if (activeCourse) {
    cur.ders = activeCourse.ders;
    cur.secmeli = activeCourse.secmeli;
    if (cur.modul && !activeCourse.moduller.includes(cur.modul)) cur.modul = '';
    if (cur.dil && !activeCourse.diller.includes(cur.dil)) cur.dil = '';
  }

  const pQs = new URLSearchParams({ kademe: cur.kademe, sinif: cur.sinif, ders: cur.ders, secmeli: cur.secmeli ? '1' : '0' });
  const bQs = new URLSearchParams({ kademe: cur.kademe, sinif: cur.sinif, ders: cur.ders, secmeli: cur.secmeli ? '1' : '0' });
  if (cur.modul) bQs.set('modul', cur.modul);
  if (cur.dil) bQs.set('dil', cur.dil);
  if (cur.tip) bQs.set('tip', cur.tip);
  if (cur.zorluk) bQs.set('zorluk', cur.zorluk);
  if (cur.q) bQs.set('q', cur.q);

  const [pr, br] = await Promise.all([
    get(`/api/teacher/curriculum/program?${pQs}`),
    get(`/api/teacher/curriculum/bank?${bQs}`),
  ]);
  if (pr.redirected || br.redirected) return;
  const prog = pr.ok ? pr.data : { temalar: [] };
  const bank = br.ok ? br.data : { questions: [], moduller: [], diller: [], total: 0 };
  const questions = bank.questions || [];
  const temalar = prog.temalar || [];
  const cizelge = metaCache.cizelge?.[cur.kademe];

  const isActiveProf = prof.kademe === cur.kademe && String(prof.sinif) === cur.sinif && prof.ders === cur.ders && !!prof.secmeli === cur.secmeli;
  const courseKey = (c) => `${c.ders}__${c.secmeli ? '1' : '0'}`;

  box.innerHTML = `
    <div class="sg-head-row">
      <p class="sec-lead">2026–2027 MEB resmî öğretim programları (${esc(metaCache.setSayisi)} set · ${esc(metaCache.soruSayisi)} örnek soru, çevrimdışı).</p>
      <span class="ai-status is-on">${icon('check', 18)}<span>Aktif sınıf: ${esc(prof.sinif)}. sınıf · ${esc(prof.ders)}</span></span>
    </div>

    <section class="editor form cur-filter" aria-label="Sınıf ve ders seçimi">
      <div class="ed-row">
        <div class="field">
          <label for="cur-kad">Kademe</label>
          <select class="input" id="cur-kad">
            <option value="ilkokul" ${cur.kademe === 'ilkokul' ? 'selected' : ''}>İlkokul (1–4. sınıf)</option>
            <option value="ortaokul" ${cur.kademe === 'ortaokul' ? 'selected' : ''}>Ortaokul (5–8. sınıf)</option>
          </select>
        </div>
        <div class="field">
          <label for="cur-sinif">Sınıf</label>
          <select class="input" id="cur-sinif">
            ${grades.map((g) => `<option value="${g}" ${g === cur.sinif ? 'selected' : ''}>${g}. sınıf</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cur-ders">Ders</label>
          <select class="input" id="cur-ders">
            ${courses.map((c) => `<option value="${esc(courseKey(c))}" ${c.ders === cur.ders && c.secmeli === cur.secmeli ? 'selected' : ''}>${esc(c.ders)}${c.secmeli ? ' (Seçmeli)' : ''} · ${c.questionCount} soru</option>`).join('')}
          </select>
        </div>
      </div>

      ${(activeCourse?.moduller?.length || activeCourse?.diller?.length) ? `<div class="ed-row">
        ${activeCourse.moduller.length ? `<div class="field">
          <label for="cur-mod">Modül</label>
          <select class="input" id="cur-mod">
            <option value="">Tüm modüller</option>
            ${activeCourse.moduller.map((m) => `<option value="${esc(m)}" ${m === cur.modul ? 'selected' : ''}>${esc(m)}</option>`).join('')}
          </select>
        </div>` : ''}
        ${activeCourse.diller.length ? `<div class="field">
          <label for="cur-dil">Dil / Lehçe</label>
          <select class="input" id="cur-dil">
            <option value="">Tüm diller</option>
            ${activeCourse.diller.map((d) => `<option value="${esc(d)}" ${d === cur.dil ? 'selected' : ''}>${esc(d)}</option>`).join('')}
          </select>
        </div>` : ''}
      </div>` : ''}

      <div class="cur-prog-meta">
        <div>
          <strong>${esc(activeCourse?.programAd || prog.programAd || cur.ders)}</strong>
          <p class="item-meta">
            <span>${esc(activeCourse?.programTur || prog.programTur || '2026–2027 Programı')}</span>
            ${(activeCourse?.haftalikSaat ?? prog.haftalikSaat) ? `<span>· Haftada ${esc(activeCourse?.haftalikSaat ?? prog.haftalikSaat)} ders saati</span>` : ''}
            ${cur.secmeli ? '<span>· Seçmeli ders</span>' : '<span>· Zorunlu ders</span>'}
          </p>
        </div>
        <div>
          ${isActiveProf
            ? `<span class="st st-done">${icon('check', 18)}<span>Aktif sınıfınız</span></span>`
            : `<button type="button" class="btn btn-secondary" id="cur-set-prof">Aktif sınıfım yap</button>`}
        </div>
      </div>
    </section>

    <section aria-labelledby="cur-prog-h">
      <h3 id="cur-prog-h" class="sub-h">Temalar / Üniteler ve Öğrenme Çıktıları (${temalar.length})</h3>
      ${temalar.length ? `<ul class="item-list">${temalar.map((t, i) => `<li class="item">
        <div class="item-head">
          <div>
            <h4>${esc(t.baslik)}</h4>
            <p class="item-meta">
              ${t.sureSaat ? `<span>Önerilen süre: ${esc(t.sureSaat)} ders saati</span>` : ''}
              ${t.kazanimlar?.length ? `<span>· ${t.kazanimlar.length} öğrenme çıktısı / kazanım</span>` : (t.ciktiSayisi ? `<span>· ${esc(t.ciktiSayisi)} çıktı</span>` : '')}
            </p>
          </div>
          <div class="item-actions">
            <button type="button" class="btn btn-quiet" data-add-topic="${i}">${icon('plus', 18)}Konu olarak ekle</button>
          </div>
        </div>
        ${t.kazanimlar?.length ? `<details class="q-details">
          <summary>Öğrenme çıktıları / kazanımlar (${t.kazanimlar.length})<span>${icon('chevron')}</span></summary>
          <ul class="cur-outcomes">${t.kazanimlar.map((k) => `<li><span class="dev-code">${esc(k.kod)}</span> ${esc(k.metin)}</li>`).join('')}</ul>
        </details>` : ''}
      </li>`).join('')}</ul>` : '<p class="muted">Bu seçmeli/modüler dersin tema tablosu soru bankası setlerinde özetlenmiştir.</p>'}

      ${cizelge ? `<details class="q-details" style="margin-top:var(--s3)">
        <summary>2026–2027 ${cur.kademe === 'ilkokul' ? 'İlkokul' : 'Ortaokul'} Haftalık Ders Çizelgesi (TTKB 115)<span>${icon('chevron')}</span></summary>
        <table class="dev-table data-table" style="margin-top:var(--s2)">
          <thead><tr>${cizelge.header.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${cizelge.rows.map((r) => `<tr>${r.map((c, idx) => `<td class="${idx === 0 ? 'first' : 'num'}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </details>` : ''}
    </section>

    <section aria-labelledby="cur-bank-h">
      <div class="block-head">
        <h3 id="cur-bank-h">Örnek Soru Bankası (${questions.length} soru)</h3>
        <p class="muted">Soruları seçip tek tıkla taslak ödev oluşturun. Öğrencilere ancak İçerikler’den gönderdiğinizde gider.</p>
      </div>

      <div class="ed-row cur-subfilter">
        <div class="field">
          <label for="cur-tip">Soru türü</label>
          <select class="input" id="cur-tip">
            <option value="">Tüm türler</option>
            ${Object.entries(TYPE_LABEL).map(([v, l]) => `<option value="${v}" ${v === cur.tip ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cur-zor">Zorluk</label>
          <select class="input" id="cur-zor">
            <option value="">Tümü</option>
            ${Object.entries(DIFF_LABEL).map(([v, l]) => `<option value="${v}" ${v === cur.zorluk ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cur-q">Sorularda ara</label>
          <input class="input" type="search" id="cur-q" value="${esc(cur.q)}" placeholder="Kelime ya da kod (ör. F.8.1.)">
        </div>
      </div>

      <div class="cur-import-bar">
        <div class="field" style="flex:1 1 260px">
          <label for="cur-draft-title">Oluşturulacak taslak ödev başlığı</label>
          <input class="input" id="cur-draft-title" maxlength="120" value="${esc(`${cur.sinif}. Sınıf ${cur.ders} — Örnek Çalışma`)}">
        </div>
        <div class="sec-actions">
          <button type="button" class="btn btn-quiet" id="cur-sel-all">Tümünü seç</button>
          <button type="button" class="btn btn-quiet" id="cur-sel-none">Seçimi temizle</button>
          <button type="button" class="btn btn-primary" id="cur-import" ${picked.size ? '' : 'disabled'}>${icon('plus')}Taslak ödev oluştur (<span id="cur-pick-n">${picked.size}</span>)</button>
        </div>
      </div>

      ${questions.length ? `<ul class="item-list">${questions.map((q) => {
        const checked = picked.has(q.bankId);
        return `<li class="item cur-q-card ${checked ? 'is-picked' : ''}">
          <div class="item-head">
            <label class="choice cur-q-check">
              <input type="checkbox" data-pick="${esc(q.bankId)}" ${checked ? 'checked' : ''}>
              <span><strong>${esc(q.text)}</strong></span>
            </label>
            <div class="item-state">
              <span class="q-type">${esc(TYPE_LABEL[q.type] || q.type)}</span>
              ${q.difficulty ? `<span class="dev-code">${esc(DIFF_LABEL[q.difficulty] || q.difficulty)}</span>` : ''}
              ${q.curriculum?.code ? `<span class="this-dev">${esc(q.curriculum.code)}</span>` : ''}
            </div>
          </div>
          ${q.curriculum?.theme || q.curriculum?.outcome ? `<p class="item-meta"><span>${esc([q.curriculum.theme, q.curriculum.outcome].filter(Boolean).join(' · '))}</span></p>` : ''}
          ${questionPreview(q)}
          ${q.explanation ? `<p class="hint"><strong>Açıklama:</strong> ${esc(q.explanation)}</p>` : ''}
        </li>`;
      }).join('')}</ul>` : '<p class="empty">Bu filtrelerle eşleşen soru bulunamadı.</p>'}
      <p class="hint">${esc(metaCache.kullanim?.sinirlar || '')}</p>
    </section>`;

  const updPick = () => {
    const nEl = box.querySelector('#cur-pick-n');
    const btn = box.querySelector('#cur-import');
    if (nEl) nEl.textContent = String(picked.size);
    if (btn) btn.disabled = picked.size === 0;
  };

  box.querySelector('#cur-kad').addEventListener('change', (e) => {
    cur.kademe = e.target.value;
    cur.sinif = cur.kademe === 'ilkokul' ? '1' : '5';
    cur.ders = ''; cur.modul = ''; cur.dil = '';
    picked.clear();
    renderCurriculum(box, rest, opts);
  });
  box.querySelector('#cur-sinif').addEventListener('change', (e) => {
    cur.sinif = e.target.value; cur.modul = ''; cur.dil = '';
    picked.clear();
    renderCurriculum(box, rest, opts);
  });
  box.querySelector('#cur-ders').addEventListener('change', (e) => {
    const [d, s] = e.target.value.split('__');
    cur.ders = d; cur.secmeli = s === '1'; cur.modul = ''; cur.dil = '';
    picked.clear();
    renderCurriculum(box, rest, opts);
  });
  box.querySelector('#cur-mod')?.addEventListener('change', (e) => { cur.modul = e.target.value; renderCurriculum(box, rest, opts); });
  box.querySelector('#cur-dil')?.addEventListener('change', (e) => { cur.dil = e.target.value; renderCurriculum(box, rest, opts); });
  box.querySelector('#cur-tip').addEventListener('change', (e) => { cur.tip = e.target.value; renderCurriculum(box, rest, opts); });
  box.querySelector('#cur-zor').addEventListener('change', (e) => { cur.zorluk = e.target.value; renderCurriculum(box, rest, opts); });
  let qTm;
  box.querySelector('#cur-q').addEventListener('input', (e) => {
    clearTimeout(qTm);
    qTm = setTimeout(() => { cur.q = e.target.value.trim(); renderCurriculum(box, rest, opts); }, 350);
  });

  box.querySelector('#cur-set-prof')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    const res = await get('/api/teacher/curriculum/profile', {
      method: 'PUT',
      body: { kademe: cur.kademe, sinif: cur.sinif, ders: cur.ders, secmeli: cur.secmeli, modul: cur.modul || null, dil: cur.dil || null },
    });
    if (res.redirected) return;
    if (!res.ok) { e.target.disabled = false; toast(res.msg); return; }
    metaCache.profile = res.data;
    toast(`Aktif sınıf güncellendi: ${res.data.sinif}. sınıf ${res.data.ders}.`);
    renderCurriculum(box, rest, opts);
  });

  box.querySelectorAll('[data-add-topic]').forEach((b) => b.addEventListener('click', async () => {
    const t = temalar[Number(b.dataset.addTopic)];
    if (!t) return;
    const title = `${cur.sinif}. Sınıf ${cur.ders} · ${t.baslik}`.slice(0, 80);
    b.disabled = true;
    const res = await get('/api/teacher/topics', { method: 'POST', body: { title } });
    b.disabled = false;
    if (res.redirected) return;
    if (!res.ok) { toast(res.msg); return; }
    addTopic(res.data);
    toast(`“${res.data.title}” konularınıza eklendi.`);
  }));

  box.addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-pick]');
    if (!cb) return;
    if (cb.checked) picked.add(cb.dataset.pick); else picked.delete(cb.dataset.pick);
    cb.closest('.cur-q-card')?.classList.toggle('is-picked', cb.checked);
    updPick();
  });

  box.querySelector('#cur-sel-all').addEventListener('click', () => {
    questions.slice(0, 30).forEach((q) => picked.add(q.bankId));
    box.querySelectorAll('input[data-pick]').forEach((cb) => {
      const on = picked.has(cb.dataset.pick);
      cb.checked = on;
      cb.closest('.cur-q-card')?.classList.toggle('is-picked', on);
    });
    updPick();
  });
  box.querySelector('#cur-sel-none').addEventListener('click', () => {
    picked.clear();
    box.querySelectorAll('input[data-pick]').forEach((cb) => {
      cb.checked = false;
      cb.closest('.cur-q-card')?.classList.remove('is-picked');
    });
    updPick();
  });

  box.querySelector('#cur-import').addEventListener('click', async (e) => {
    if (!picked.size) return;
    const title = box.querySelector('#cur-draft-title').value.trim();
    e.target.disabled = true;
    const res = await get('/api/teacher/curriculum/import', {
      method: 'POST',
      body: { title, questionIds: [...picked] },
    });
    if (res.redirected) return;
    if (!res.ok) { e.target.disabled = false; toast(res.msg); return; }
    picked.clear();
    if (res.data?.topic) addTopic(res.data.topic);
    toast(`“${res.data.content.title}” taslak olarak oluşturuldu. Düzenleyip gönderebilirsiniz.`);
    location.hash = `#icerik/duzenle/${encodeURIComponent(res.data.content.id)}`;
  });
}
