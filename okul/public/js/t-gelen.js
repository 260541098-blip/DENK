// Gelen kutusu: öğrenci yardım mesajları ve veli mesajları ("Gördüm"),
// sınıfa yazılı duyuru gönderme/kaldırma, "Evde 10 dakika" aile görevleri yönetimi.
import { esc, icon, fmtDate, timeAgo, toast, confirmBox } from './common.js';
import { get, getClass, getTopics, errorBox, ic, setBadge, bindCounts } from './t-store.js';

let onlyUnseen = false;

function msgRow(m) {
  const isParent = m.from === 'parent';
  const body = [m.presetLabel, m.text].filter(Boolean).join(' — ');
  return `<li class="item inbox-item ${m.seenAt ? 'is-seen' : 'is-unread'}">
    <div class="item-head">
      <div>
        <h4>
          <a class="row-link" href="#sinif/${esc(m.studentNo)}">${esc(m.name)}</a>
          ${isParent ? `<span class="this-dev">Veli · ${esc(m.childName || m.studentNo)}</span>` : `<span class="dev-code">No ${esc(m.studentNo)}</span>`}
        </h4>
        <p class="lesson-body">${esc(body)}</p>
        <p class="item-meta">${icon('clock', 18)}<span>${esc(timeAgo(m.createdAt))} · ${esc(fmtDate(m.createdAt, true))}${m.noteId ? ' · öğretmen notuna yanıt' : ''}</span></p>
      </div>
      <div class="item-actions">
        ${m.seenAt
          ? `<span class="st st-done">${icon('check', 18)}<span>Görüldü</span></span>`
          : `<button type="button" class="btn btn-primary" data-seen="${esc(m.id)}">${ic('eye', 18)}Gördüm</button>`}
      </div>
    </div>
  </li>`;
}

function annRow(a) {
  return `<li class="item">
    <div class="item-head">
      <div>
        <p>${esc(a.text)}</p>
        <p class="item-meta">${esc(fmtDate(a.createdAt, true))}${a.active ? ' · Öğrenci ekranlarında görünür' : ' · Kaldırıldı'}</p>
      </div>
      <div class="item-actions">
        ${a.active ? `<button type="button" class="btn btn-text-danger" data-ann-del="${esc(a.id)}">Kaldır</button>` : '<span class="muted">Pasif</span>'}
      </div>
    </div>
  </li>`;
}

function ftCard(t) {
  return `<li class="item ft-card">
    <div class="item-head">
      <div>
        <h4>${esc(t.title)}</h4>
        <p class="item-meta">${ic('home', 18)}<span>${t.topic ? `${esc(t.topic)} · ` : ''}${esc(fmtDate(t.createdAt))} · ${esc(t.doneCount)} / ${esc(t.targetCount)} veli yaptı</span></p>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-text-danger" data-ft-del="${esc(t.id)}">Geri çek</button>
      </div>
    </div>
    <ol class="ft-steps">${(t.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    <p><strong>Sohbet sorusu:</strong> ${esc(t.talkQuestion)}</p>
    <p class="hint">${esc(t.note)}</p>
    <details class="q-details">
      <summary>Veli dönüşleri (${t.doneCount} / ${t.targetCount})<span>${icon('chevron')}</span></summary>
      <ul class="plain-list">${(t.done || []).map((d) => `<li>
        <span class="pl-title">${esc(d.name)}</span>
        <span class="pl-meta">${d.done
          ? `<span class="st st-done">${icon('check', 18)}<span>Yaptı${d.at ? ` · ${esc(fmtDate(d.at))}` : ''}</span></span>`
          : `<span class="st st-not_started">${icon('blank', 18)}<span>Henüz işaretlenmedi</span></span>`}
          ${d.note ? `<span>Not: “${esc(d.note)}”</span>` : ''}</span>
      </li>`).join('')}</ul>
    </details>
  </li>`;
}

function stepInputRow(n, val = '') {
  return `<div class="pair-row ft-step-row">
    <span class="opt-letter" aria-hidden="true">${n}</span>
    <label class="visually-hidden" for="fts-${n}">Adım ${n}</label>
    <input class="input" id="fts-${n}" data-ft-step maxlength="200" value="${esc(val)}" placeholder="Kısa, günlük hayattan bir adım…">
    <button type="button" class="btn btn-text-danger" data-ft-delstep>${icon('trash', 18)}<span class="visually-hidden">Adım ${n} sil</span></button>
  </div>`;
}

export async function renderInbox(box, rest, opts = {}) {
  box.innerHTML = '<p class="loading">Yükleniyor…</p>';
  const [ib, an, ft, tp, cl] = await Promise.all([
    get(`/api/teacher/inbox${onlyUnseen ? '?unseen=1' : ''}`),
    get('/api/teacher/announcements'),
    get('/api/teacher/family-tasks'),
    getTopics(),
    getClass(),
  ]);
  if (ib.redirected || an.redirected || ft.redirected) return;
  if (!ib.ok) { box.innerHTML = errorBox(ib.msg); box.querySelector('[data-retry]').onclick = () => renderInbox(box, rest, opts); return; }

  const unread = ib.data?.unread ?? 0;
  const items = Array.isArray(ib.data?.items) ? ib.data.items : [];
  setBadge('inbox-count-tab', unread);

  const anns = an.ok && Array.isArray(an.data) ? an.data : [];
  const activeAnns = anns.filter((a) => a.active);
  const pastAnns = anns.filter((a) => !a.active);

  const tasks = ft.ok && Array.isArray(ft.data) ? ft.data : [];
  const topics = tp.ok && Array.isArray(tp.data) ? tp.data : [];
  const studs = cl.ok && Array.isArray(cl.data) ? cl.data : [];

  box.innerHTML = `
    <div class="panel-grid">
      <section aria-labelledby="inb-h">
        <div class="block-head">
          <h3 id="inb-h">Öğrenci ve veli mesajları <span class="count-badge ${unread ? '' : 'zero'}">${unread}</span></h3>
          <div class="sec-actions">
            <button type="button" class="btn ${!onlyUnseen ? 'btn-primary' : 'btn-quiet'}" data-inb-f="all" aria-pressed="${!onlyUnseen}">Tümü</button>
            <button type="button" class="btn ${onlyUnseen ? 'btn-primary' : 'btn-quiet'}" data-inb-f="unseen" aria-pressed="${onlyUnseen}">Okunmamış (${unread})</button>
            ${unread ? `<button type="button" class="btn btn-secondary" data-seen-all>Tümünü gördüm</button>` : ''}
          </div>
        </div>
        <p class="hint">“Gördüm” deyince öğrenciye “Öğretmenin mesajını gördü” bildirimi gider.</p>
        ${items.length
          ? `<ul class="item-list">${items.map(msgRow).join('')}</ul>`
          : `<p class="empty">${onlyUnseen ? 'Okunmamış mesaj yok.' : 'Henüz öğrenci ya da veli mesajı yok.'}</p>`}
      </section>

      <section aria-labelledby="ann-h">
        <div class="block-head">
          <h3 id="ann-h">${ic('megaphone', 22)} Sınıfa yazılı duyuru</h3>
          <p class="muted">İşitme güçlüğü yaşayan öğrenciler sözlü açıklamaları da görsün diye tüm öğrenci ekranlarının üstünde görünür.</p>
        </div>
        <form id="ann-form" class="form editor" novalidate>
          <div class="field">
            <label for="ann-text">Duyuru metni</label>
            <textarea class="input textarea" id="ann-text" rows="2" maxlength="500" data-count placeholder="Ör. 3. soruda sözlüğü kullanabilirsiniz." aria-describedby="ann-cnt ann-err"></textarea>
            <span class="hint char-count" id="ann-cnt">0 / 500</span>
          </div>
          <p class="form-err" id="ann-err" role="alert"></p>
          <div><button type="submit" class="btn btn-primary">${icon('send')}Duyuruyu gönder</button></div>
        </form>
        ${activeAnns.length ? `<h4 class="sub-h2" style="margin-top:var(--s4)">Aktif duyurular</h4><ul class="item-list">${activeAnns.map(annRow).join('')}</ul>` : ''}
        ${pastAnns.length ? `<details class="q-details" style="margin-top:var(--s3)"><summary>Kaldırılan duyurular (${pastAnns.length})<span>${icon('chevron')}</span></summary><ul class="item-list">${pastAnns.map(annRow).join('')}</ul></details>` : ''}
      </section>

      <section aria-labelledby="ft-h">
        <div class="block-head">
          <h3 id="ft-h">${ic('home', 22)} Evde 10 dakika — Aile görevleri</h3>
          <p class="muted">Velilerin konuyu bilmeden çocuklarıyla evde yapabileceği kısa sohbet ve gözlem etkinlikleri.</p>
        </div>
        ${tasks.length ? `<ul class="item-list">${tasks.map(ftCard).join('')}</ul>` : '<p class="empty">Henüz aktif aile görevi yok.</p>'}
        <details class="q-details" id="ft-new-wrap" style="margin-top:var(--s3)">
          <summary>${icon('plus', 18)}Yeni aile görevi gönder<span>${icon('chevron')}</span></summary>
          <form id="ft-form" class="form editor" style="margin-top:var(--s3)" novalidate>
            <div class="ed-row">
              <div class="field">
                <label for="ft-title">Görev başlığı</label>
                <input class="input" id="ft-title" maxlength="120" placeholder="Ör. Evde enerji sohbeti">
              </div>
              <div class="field">
                <label for="ft-topic">Konu</label>
                <select class="input" id="ft-topic">
                  <option value="">Genel</option>
                  ${topics.map((t) => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field">
              <label>Adımlar (1–5 adım)</label>
              <div id="ft-steps" class="pair-list">${stepInputRow(1)}${stepInputRow(2)}</div>
              <div><button type="button" class="btn btn-quiet" id="ft-addstep">${icon('plus', 18)}Adım ekle</button></div>
            </div>
            <div class="field">
              <label for="ft-talk">Sohbet sorusu</label>
              <input class="input" id="ft-talk" maxlength="300" placeholder="Ör. Bugün derste en çok şaşırdığın şey neydi?">
            </div>
            <div class="field">
              <label for="ft-note">Veliye not</label>
              <input class="input" id="ft-note" maxlength="300" value="Konuyu bilmeniz gerekmez.">
            </div>
            <fieldset class="target-set">
              <legend>Kime gitsin?</legend>
              <label class="choice"><input type="radio" name="ft-tg" value="all" checked><span>Tüm sınıf (${studs.length} öğrenci)</span></label>
              <label class="choice"><input type="radio" name="ft-tg" value="some"><span>Seçili öğrenciler</span></label>
              <div class="pick" id="ft-pick" hidden>
                ${studs.map((s) => `<label class="choice"><input type="checkbox" name="ft-st" value="${esc(s.studentNo)}"><span>${esc(s.name)} <span class="muted">No ${esc(s.studentNo)}</span></span></label>`).join('')}
              </div>
            </fieldset>
            <p class="form-err" id="ft-err" role="alert"></p>
            <div><button type="submit" class="btn btn-primary">${icon('send')}Velilere gönder</button></div>
          </form>
        </details>
      </section>
    </div>`;

  bindCounts(box);

  const renumSteps = () => {
    const rows = [...box.querySelectorAll('.ft-step-row')];
    rows.forEach((r, i) => {
      r.querySelector('.opt-letter').textContent = String(i + 1);
      r.querySelector('[data-ft-delstep]').disabled = rows.length <= 1;
    });
    const addBtn = box.querySelector('#ft-addstep');
    if (addBtn) addBtn.disabled = rows.length >= 5;
  };
  renumSteps();

  box.querySelector('#ft-form')?.addEventListener('change', (e) => {
    if (e.target.name === 'ft-tg') {
      box.querySelector('#ft-pick').hidden = e.target.value !== 'some';
    }
  });

  box.querySelector('#ann-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ta = box.querySelector('#ann-text');
    const err = box.querySelector('#ann-err');
    const txt = ta.value.trim();
    if (!txt) { err.innerHTML = `${icon('alert')}<span>Duyuru metnini yazın.</span>`; ta.focus(); return; }
    err.innerHTML = '';
    const btn = e.submitter || box.querySelector('#ann-form button[type=submit]');
    btn.disabled = true;
    const res = await get('/api/teacher/announcements', { method: 'POST', body: { text: txt } });
    btn.disabled = false;
    if (res.redirected) return;
    if (!res.ok) { err.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
    toast('Duyuru tüm öğrencilerin ekranına gönderildi.');
    await renderInbox(box, rest, opts);
  });

  box.querySelector('#ft-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = box.querySelector('#ft-err');
    const title = box.querySelector('#ft-title').value.trim();
    const topicId = box.querySelector('#ft-topic').value || undefined;
    const steps = [...box.querySelectorAll('[data-ft-step]')].map((x) => x.value.trim()).filter(Boolean);
    const talkQuestion = box.querySelector('#ft-talk').value.trim();
    const note = box.querySelector('#ft-note').value.trim();
    const mode = box.querySelector('input[name="ft-tg"]:checked').value;
    const targets = mode === 'all' ? 'all' : [...box.querySelectorAll('input[name="ft-st"]:checked')].map((x) => x.value);

    if (!title) { err.innerHTML = `${icon('alert')}<span>Görev başlığı yazın.</span>`; box.querySelector('#ft-title').focus(); return; }
    if (!steps.length) { err.innerHTML = `${icon('alert')}<span>En az bir adım yazın.</span>`; box.querySelector('[data-ft-step]').focus(); return; }
    if (!talkQuestion) { err.innerHTML = `${icon('alert')}<span>Sohbet sorusu yazın.</span>`; box.querySelector('#ft-talk').focus(); return; }
    if (targets !== 'all' && !targets.length) { err.innerHTML = `${icon('alert')}<span>En az bir öğrenci seçin.</span>`; return; }

    err.innerHTML = '';
    const btn = e.submitter || box.querySelector('#ft-form button[type=submit]');
    btn.disabled = true;
    const res = await get('/api/teacher/family-tasks', { method: 'POST', body: { topicId, title, steps, talkQuestion, note: note || undefined, targets } });
    btn.disabled = false;
    if (res.redirected) return;
    if (!res.ok) { err.innerHTML = `${icon('alert')}<span>${esc(res.msg)}</span>`; return; }
    toast('Aile görevi velilere gönderildi.');
    await renderInbox(box, rest, opts);
  });

  box.onclick = async (e) => {
    const fBtn = e.target.closest('[data-inb-f]');
    if (fBtn) { onlyUnseen = fBtn.dataset.inbF === 'unseen'; renderInbox(box, rest, opts); return; }

    const sBtn = e.target.closest('[data-seen]');
    if (sBtn) {
      sBtn.disabled = true;
      const res = await get(`/api/teacher/inbox/${encodeURIComponent(sBtn.dataset.seen)}/seen`, { method: 'POST' });
      if (res.redirected) return;
      if (!res.ok) { sBtn.disabled = false; toast(res.msg); return; }
      toast('Görüldü olarak işaretlendi.');
      await renderInbox(box, rest, opts);
      return;
    }

    if (e.target.closest('[data-seen-all]')) {
      const res = await get('/api/teacher/inbox/seen-all', { method: 'POST' });
      if (res.redirected) return;
      if (!res.ok) { toast(res.msg); return; }
      toast('Tüm mesajlar görüldü olarak işaretlendi.');
      await renderInbox(box, rest, opts);
      return;
    }

    const annDel = e.target.closest('[data-ann-del]');
    if (annDel) {
      annDel.disabled = true;
      const res = await get(`/api/teacher/announcements/${encodeURIComponent(annDel.dataset.annDel)}`, { method: 'DELETE' });
      if (res.redirected) return;
      if (!res.ok) { annDel.disabled = false; toast(res.msg); return; }
      toast('Duyuru kaldırıldı.');
      await renderInbox(box, rest, opts);
      return;
    }

    const ftDel = e.target.closest('[data-ft-del]');
    if (ftDel) {
      const ok = await confirmBox({ title: 'Aile görevi geri çekilsin mi?', body: '<p>Velilerin sayfasından kaldırılır.</p>', ok: 'Geri çek', danger: true });
      if (!ok) return;
      const res = await get(`/api/teacher/family-tasks/${encodeURIComponent(ftDel.dataset.ftDel)}`, { method: 'DELETE' });
      if (res.redirected) return;
      if (!res.ok) { toast(res.msg); return; }
      toast('Aile görevi geri çekildi.');
      await renderInbox(box, rest, opts);
      return;
    }

    if (e.target.closest('#ft-addstep')) {
      const list = box.querySelector('#ft-steps');
      if (list.children.length < 5) {
        list.insertAdjacentHTML('beforeend', stepInputRow(list.children.length + 1));
        renumSteps();
        list.lastElementChild.querySelector('input').focus();
      }
      return;
    }

    const delStep = e.target.closest('[data-ft-delstep]');
    if (delStep) {
      delStep.closest('.ft-step-row').remove();
      renumSteps();
    }
  };
}
