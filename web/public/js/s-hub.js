import { petImage } from './pets.js';
// Öğrenci Öğrenme Merkezi Modülleri:
//  1) Kişisel AI Mentor, Günlük/Haftalık Çalışma Planı, Ön Koşul Kontrolü ve Kazanım Bazlı Gelişim Grafiği
//  2) Ücretsiz Sınav Hazırlığı (1.795 soruluk MEB 2026–2027 bankası) + 3 Kademeli İpucu
//  3) Keşfet & Arşiv: Dil Köprüsü, Kız Çocukları İçin STEM Keşfi & Mesleki Görevler, Dijital Okuryazarlık, Açık Kaynak Arşivi
import { api, esc, icon, listenBtn, resultTag, LETTERS, TYPE_LABEL, qType, curriculumTag, getPrefs, toast } from './common.js';
import { offlineGet, offlinePost } from './offline.js';
import { voiceBtn, wireVoiceAnswer, speakResultIfVoice } from './sesli-cevap.js';

/* ===================== 1. AI MENTOR, ÇALIŞMA PLANI & GELİŞİM GRAFİĞİ ===================== */
function reviewPlan(study){
  const tasks=study?.tasks||[]
  if(!tasks.length)return `<div class="study-focus"><h3>${study?.attempts?'Şu an tekrar bekleyen soru yok.':'İlk çalışmanla başla'}</h3>
    <p>Ödevlerini teslim ettikçe ve alıştırma çözdükçe tekrar konuların burada görünecek.</p>
    <a class="btn btn-primary" href="#sinav">Soru çöz</a></div>`
  const pending=tasks.filter(t=>!t.done),done=tasks.filter(t=>t.done)
  const item=(t,i)=>{
    const {wrong,partial,blank}=t.counts
    const evidence=[wrong&&wrong+' yanlış',blank&&blank+' boş',partial&&partial+' kısmen doğru'].filter(Boolean).join(' · ')
    const mins=5+Math.min(10,2*wrong+partial+blank)
    const details=`<p class="study-evidence">${esc(evidence)}${t.reason?' · “'+esc(t.reason)+'”':''}</p>
      <p data-method="${esc(t.id)}">${esc(t.method)}</p>
      <div class="study-links">
        ${t.questionCount?`<a href="${esc(t.action)}" class="btn btn-primary">${t.questionCount} soru çöz</a>`:''}
        ${t.review?`<a href="${esc(t.review.hash)}" class="btn btn-secondary">${t.review.number}. soruyu incele</a>`:''}
        <button class="btn btn-quiet" type="button" data-plan-done="${esc(t.id)}" data-val="${t.done?'0':'1'}">${t.done?'Tekrar çalış':'Çalıştım'}</button>
      </div>`
    const day=t.done?'Tamamlandı':(['Bugün','Yarın','3. gün'][i]||'Sonraki tekrar')
    const label=`<span class="study-day">${day} · ${mins} dk</span><strong>${esc(t.theme)}</strong>`
    return i===0&&!t.done?`<section class="study-focus">${petImage('study-pet')}${label}${details}</section>`:`<details class="study-item"><summary>${label}</summary>${details}</details>`
  }
  return `<div class="study-progress"><span>Çalışma planım</span><small>${done.length} / ${tasks.length} konu tamamlandı</small><progress aria-label="Tekrar ilerlemesi" max="${tasks.length}" value="${done.length}"></progress></div>
    ${pending.length?item(pending[0],0):'<p>Tüm tekrarları tamamladın. Yeni bir alıştırmayla kendini dene.</p>'}
    ${pending.length>1?`<h3 class="next-title">Sıradaki konular</h3>${pending.slice(1,3).map((t,i)=>item(t,i+1)).join('')}`:''}
    ${pending.length>3?`<details class="study-extra"><summary>Diğer konular (${pending.length-3})</summary>${pending.slice(3).map((t,i)=>item(t,i+3)).join('')}</details>`:''}
    ${done.length?`<details class="study-extra"><summary>Çalıştıklarım (${done.length})</summary>${done.map(item).join('')}</details>`:''}
    <details class="study-extra"><summary>Planım nasıl hazırlanıyor?</summary><p>Ödev ve alıştırmalardaki son yanıtlarına göre yanlış, boş ve kısmen doğru soruların öncelik kazanır. Aynı soruyu doğru çözünce listeden çıkar.</p><p class="hint" role="status" id="strategy-status"></p></details>`
}
async function personalize(stage,study,cached){
  const status=stage.querySelector('#strategy-status')
  if(!status||!study.tasks.some(t=>!t.done))return
  if(cached){status.textContent='Son kaydedilen plan gösteriliyor.';return}
  status.textContent='Mentörün ilk tekrarların için çalışma yöntemlerini seçiyor…'
  const r=await api('/api/student/mentor/strategy',{method:'POST',body:{}})
  if(!status.isConnected)return
  let count=0
  if(r.data?.ai)for(const step of r.data.steps){
    const el=stage.querySelector('[data-method="'+step.id+'"]')
    if(el){el.textContent=step.method;count++}
  }
  status.textContent=count?'Yerel yapay zekâ '+count+' konu için çalışma yöntemi seçti.':'Hata türlerine göre hazır çalışma yöntemleri gösteriliyor.'
}
export async function renderMentor(stage) {
  stage.className = 'stage solve';
  stage.innerHTML = '<p class="loading">Kişisel çalışma planın hazırlanıyor…</p>';
  const r = await offlineGet('/api/student/mentor');
  if(location.hash.split('/')[0]!=='#mentor')return;
  if (r.status !== 200) {
    stage.innerHTML = '<h2 id="stage-h" tabindex="-1">Yapay zekâ mentörü</h2><p class="empty">Veriler yüklenemedi.</p>';
    return;
  }
  const d = r.data || {};
  const plan = Array.isArray(d.weeklyPlan) ? d.weeklyPlan : [];
  const outcomes = Array.isArray(d.outcomes) ? d.outcomes : [];
  const prereqs = Array.isArray(d.prerequisites) ? d.prerequisites : [];

  stage.innerHTML = `
    <header class="mentor-head">
      <a href="#" class="mentor-back">${icon('arrowLeft')} Öğrenci paneli</a>
      <div class="eq-row"><h2 id="stage-h" tabindex="-1">Yapay zekâ mentörü</h2><button type="button" class="btn btn-quiet" data-equal="student">${icon('book')}Eşit erişim</button></div>
      <div class="mentor-switch" role="group" aria-label="Mentör bölümleri">
        ${[['plan','book','Planım'],['ask','note','Soru sor'],['progress','flag','Gelişimim']].map(([key,ic,title])=>`<button type="button" data-mentor-view="${key}" aria-controls="mentor-${key}" aria-pressed="${key==='plan'}">${icon(ic)}${title}</button>`).join('')}
      </div>
    </header>
    <div id="mentor-ask" hidden>
    <button type="button" class="btn btn-secondary" data-ask aria-haspopup="dialog">${icon('sound')} Sesli soru sor</button>
    <section class="support-box" aria-labelledby="ask-h">
      <h3 id="ask-h">${icon('help', 20)}<span>Takıldın mı? Birlikte düşünelim</span></h3>
      <p class="hint">Bir örnek seç veya kendi sorunu yaz.</p>
      <div class="preset-grid">
        <button type="button" class="btn btn-quiet" data-m-q="Mevsimler neden Güneş'e uzaklıktan değil eksen eğikliğinden oluşur?">Mevsimler neden oluşur?</button>
        <button type="button" class="btn btn-quiet" data-m-q="Fotosentez ile solunum arasındaki farkı karıştırıyorum, nasıl ayırt ederim?">Fotosentez ve solunum farkı</button>
        <button type="button" class="btn btn-quiet" data-m-q="Katı basıncı yüzey alanı büyüyünce neden azalır?">Katı basıncı mantığı</button>
      </div>
      <form id="mentor-form" class="form" novalidate>
        <div class="field">
          <label for="mentor-q">Takıldığın yer nedir?</label>
          <textarea class="input textarea" id="mentor-q" rows="2" maxlength="300" placeholder="Ör. İklim ile hava olaylarını karıştırıyorum…"></textarea>
        </div>
        <div><button type="submit" class="btn btn-primary" id="mentor-send">${icon('send')}Adım adım yardım iste</button></div>
      </form>
      <div id="mentor-out" aria-live="polite"></div>
    </section>

    </div>
    <div id="mentor-plan" class="study-plan" aria-label="Çalışma planım">${reviewPlan(d.study)}
    <details class="study-extra"><summary>Hedef belirle veya konu seç</summary>
    <button type="button" class="btn btn-secondary" data-mentor-open="student">Başka bir konu için plan oluştur</button>
    <section class="support-box" aria-labelledby="goal-h">
      <h3 id="goal-h">${icon('flag', 20)}<span>Bu haftaki hedefim</span></h3>
      <form id="goal-form" class="goal-row" novalidate>
        <label class="visually-hidden" for="goal-in">Haftalık hedefin</label>
        <input class="input" id="goal-in" maxlength="160" value="${esc(d.goal || '')}" placeholder="Ör. Bu hafta Fotosentez ve Mevsimler kazanımlarını pekiştireceğim.">
        <button type="submit" class="btn btn-primary">Hedefi kaydet</button>
      </form>
    </section>

    </details>
    <details class="study-extra" ${plan.length?"":"hidden"}><summary>Ödevler ve videolar (${plan.length})</summary>
    <section class="journey" aria-labelledby="plan-h">
      <h3 id="plan-h">Yapacaklarım</h3>
      <ul class="support-list">${plan.map((p) => `<li class="support-item ${p.done ? 'is-done' : ''}">
        <p class="sup-kind"><span class="dev-code">${esc(p.day)} · ${esc(p.durationMin)} dk</span><span>${esc(p.kind)}</span></p>
        <p class="q-text">${esc(p.title)}</p>
        <p class="hint">${esc(p.reason)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center">
          <a class="btn btn-secondary" href="${esc(p.actionHash)}">Etkinliğe git</a>
          <button type="button" class="btn ${p.done ? 'btn-quiet' : 'btn-primary'}" data-plan-done="${esc(p.id)}" data-val="${p.done ? '0' : '1'}">${p.done ? 'Tamamlandı ✓ (Geri al)' : 'Yaptım'}</button>
        </div>
      </li>`).join('')}</ul>
    </section>

    </details>
    </div>
    <div id="mentor-progress" hidden>
    <section class="journey" aria-labelledby="out-h">
      <h3 id="out-h">Neler öğrendim?</h3>
      ${outcomes.length ? (() => {
        const learned = outcomes.filter((o) => (Number(o.pct) || 0) >= 80).length;
        // Eski kayıtlarda kazanım adı yerine soru metni durabilir: soruysa konu adını göster.
        const nameOf = (o) => (o.outcome && !/\?\s*$|_{3}/.test(o.outcome) ? o.outcome : (o.theme || o.outcome || o.code));
        return `<p class="ob-sum"><strong>${outcomes.length} konudan ${learned} tanesini öğrendin.</strong> <span class="hint">Yalnızca sen görürsün, kimseyle yarışmıyorsun.</span></p>
        <div class="ob-track ob-big" aria-hidden="true"><span class="ob-fill" style="width:${Math.max(6, Math.round((learned / outcomes.length) * 100))}%"></span></div>
        <details class="more-box"><summary>Konuları tek tek gör (${outcomes.length})</summary>
        <ul class="outcome-bars">${outcomes.map((o) => `<li class="ob-item">
          <div class="ob-head"><strong>${esc(nameOf(o))}</strong> <span class="ob-stage">${esc(o.stageLabel)}</span></div>
          <div class="ob-track" aria-hidden="true"><span class="ob-fill" style="width:${Math.max(8, Number(o.pct) || 0)}%"></span></div>
        </li>`).join('')}</ul></details>`;
      })()
      : '<p class="muted">Ödev ya da soru çözdükçe öğrendiklerin burada görünür.</p>'}
    </section>

    <section class="journey" aria-labelledby="pre-h">
      <details class="more-box"><summary><span id="pre-h">Eski konuları hatırla</span> <span class="hint">(${prereqs.length} soru, puana katılmaz)</span></summary>
      <p class="hint">Yeni konuda zorlanırsan önceki sınıfların bilgilerini buradan kontrol et.</p>
      ${prereqs.length ? `<ul class="support-list">${prereqs.map((pr) => {
        const q = pr.question;
        const done = pr.previousResult;
        return `<li class="support-item" data-pre="${esc(pr.bankId)}">
          <p class="sup-kind"><span class="dev-code">${esc(pr.gradeLabel)}</span>${done ? resultTag(done.result) : ''}</p>
          <p class="q-text">${esc(q.text)}</p>
          <div class="preset-grid">
            ${q.type === 'tf'
              ? `<button type="button" class="btn btn-secondary" data-pre-ans="true">Doğru</button><button type="button" class="btn btn-secondary" data-pre-ans="false">Yanlış</button>`
              : (q.options || []).map((opt, idx) => `<button type="button" class="btn btn-secondary" data-pre-ans="${idx}">${LETTERS[idx]}) ${esc(opt)}</button>`).join('')}
          </div>
          <p class="hint" data-pre-out aria-live="polite"></p>
        </li>`;
      }).join('')}</ul>` : '<p class="muted">Soru yüklenemedi.</p>'}
      </details>
    </section></div>`;
  const views=stage.querySelectorAll('[data-mentor-view]')
  views.forEach(button=>button.addEventListener('click',()=>{
    views.forEach(other=>{
      const selected=button===other
      other.setAttribute('aria-pressed',String(selected))
      stage.querySelector('#mentor-'+other.dataset.mentorView).hidden=!selected
    })
  }))
  personalize(stage,d.study,r.fromCache);
  stage.querySelector('#goal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = stage.querySelector('#goal-in').value.trim();
    if (!val) { toast('Önce bir hedef yaz.'); return; }
    const res = await offlinePost('/api/student/mentor/goal', { goal: val }, 'Haftalık hedef');
    if (res.status === 200) toast(res.queued ? 'Hedef çevrimdışı kaydedildi.' : 'Haftalık hedefin kaydedildi.');
  });

  stage.querySelectorAll('[data-plan-done]').forEach((b) => b.addEventListener('click', async () => {
    const done = b.dataset.val === '1';
    const res = await offlinePost('/api/student/mentor/plan-done', { itemId: b.dataset.planDone, done }, 'Plan maddesi');
    if (res.status === 200) { toast(done ? 'Harika, plan adımı tamamlandı.' : 'İşaret geri alındı.'); renderMentor(stage); }
  }));

  const askMentor = async (questionText) => {
    const out = stage.querySelector('#mentor-out');
    const btn = stage.querySelector('#mentor-send');
    btn.disabled = true;
    out.innerHTML = '<p class="loading">Mentor düşünüyor…</p>';
    const res = await offlinePost('/api/student/mentor/ask', { question: questionText }, 'Mentor sorusu');
    btn.disabled = false;
    const reply = res.data?.reply || 'Adım 1: Sorudaki temel kavramı sözlükten kontrol et. Adım 2: Günlük hayattan bir örnekle eşleştirip tekrar dene.';
    out.innerHTML = `<div class="enrichment">
      <h4>Adım adım rehber ${res.data?.source === 'ai' ? `<span class="dev-code">Yerel YZ (${esc(res.data.model || 'Ollama')})</span>` : '<span class="dev-code">Çevrimdışı rehber</span>'}</h4>
      <p class="lesson-body">${esc(reply)}</p>
      ${listenBtn(reply, 'Rehberi dinle')}
    </div>`;
  };
  stage.querySelectorAll('[data-m-q]').forEach((b) => b.addEventListener('click', () => {
    stage.querySelector('#mentor-q').value = b.dataset.mQ;
    askMentor(b.dataset.mQ);
  }));
  stage.querySelector('#mentor-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = stage.querySelector('#mentor-q').value.trim();
    if (!q) { toast('Önce takıldığın soruyu yaz.'); return; }
    askMentor(q);
  });

  stage.querySelectorAll('[data-pre-ans]').forEach((b) => b.addEventListener('click', async () => {
    const li = b.closest('[data-pre]');
    const bankId = li.dataset.pre;
    const raw = b.dataset.preAns;
    const answer = raw === 'true' ? true : raw === 'false' ? false : Number(raw);
    const out = li.querySelector('[data-pre-out]');
    out.textContent = 'Kontrol ediliyor…';
    const res = await offlinePost('/api/student/mentor/prereq-check', { bankId, answer }, 'Ön koşul kontrolü');
    if (res.status === 200) {
      out.innerHTML = res.queued
        ? 'Çevrimdışı kaydedildi; bağlantı gelince eşitlenecek.'
        : `${resultTag(res.data.result)} <span>${esc(res.data.message || '')} ${esc(res.data.explanation || '')}</span>`;
    }
  }));
}

// Sesli okuma soruyla birlikte şıkları da okur (görmeyen öğrenci şıkları da duymalı).
function sayText(q, t) {
  if (t === 'mc') return `${q.text} ${(q.options || []).map((o, k) => `${LETTERS[k]} şıkkı: ${o}.`).join(' ')}`;
  if (t === 'tf') return `${q.text} Doğru mu, yanlış mı?`;
  return q.text;
}

/* ===================== 2. ÜCRETSİZ SINAV HAZIRLIĞI + 3 KADEMELİ İPUCU ===================== */
let prState = { sinif: '8', ders: 'Fen Bilimleri', zorluk: '' };

export async function renderExamPrep(stage, target) {
  stage.className = 'stage solve';
  stage.innerHTML = '<p class="loading">Sorular hazırlanıyor…</p>';
  const metaRes = await offlineGet('/api/student/practice/meta');
  if (metaRes.status !== 200) {
    stage.innerHTML = '<h2 id="stage-h" tabindex="-1">Soru çöz</h2><p class="empty">Sorular yüklenemedi. Biraz sonra tekrar dene.</p>';
    return;
  }
  const meta = metaRes.data || {};
  const grades = Array.isArray(meta.grades) ? meta.grades : [];
  // Sınıf öğrencinin kendi sınıfıdır (öğretmenin sınıf ayarı); öğrenci değiştirmez.
  if (meta.profile) prState.sinif = String(meta.profile.sinif || prState.sinif);
  if (meta.profile && !prState._init) {
    prState.ders = String(meta.profile.ders || 'Fen Bilimleri');
    prState._init = true;
  }
  const curGrade = grades.find((g) => g.sinif === prState.sinif) || grades[grades.length - 1] || { sinif: '8', dersler: [] };
  if (curGrade.dersler.length && !curGrade.dersler.some((d) => d.ders === prState.ders)) {
    prState.ders = curGrade.dersler[0].ders;
  }

  const qUrl = target ? `/api/student/practice/questions?study=${encodeURIComponent(target)}` : `/api/student/practice/questions?sinif=${encodeURIComponent(prState.sinif)}&ders=${encodeURIComponent(prState.ders)}&zorluk=${encodeURIComponent(prState.zorluk)}&limit=6`;
  const qRes = await offlineGet(qUrl);
  if(!location.hash.startsWith("#sinav"))return;
  const qs = (qRes.status === 200 && Array.isArray(qRes.data?.questions)) ? qRes.data.questions : [];
  const totalMatch = qRes.data?.totalMatching ?? qs.length;

  stage.innerHTML = `
    <div class="solve-head">
      ${petImage('solve-mascot')}
      <h2 id="stage-h" tabindex="-1">Soru çöz</h2>
      <p class="lesson-body">Soruları tek tek çöz. Zorlanırsan <strong>İpucu al</strong> düğmesine bas; cevabı hemen söylemeyiz. Bu sorular notunu etkilemez.</p>
    </div>

    <details class="more-box pr-filter" ${target?"hidden":""}>
      <summary>${esc(prState.sinif)}. sınıf · ${esc(prState.ders)}${prState.zorluk ? ` · ${esc(prState.zorluk)}` : ''} <span class="hint">(değiştir)</span></summary>
      <div class="lab-controls">
        <div class="field">
          <label for="pr-ders">Ders</label>
          <select class="input" id="pr-ders">${curGrade.dersler.map((d) => `<option value="${esc(d.ders)}" ${d.ders === prState.ders ? 'selected' : ''}>${esc(d.ders)} (${d.count})</option>`).join('')}</select>
        </div>
        <div class="field">
          <label for="pr-zor">Zorluk</label>
          <select class="input" id="pr-zor">
            <option value="" ${!prState.zorluk ? 'selected' : ''}>Tümü</option>
            <option value="kolay" ${prState.zorluk === 'kolay' ? 'selected' : ''}>Kolay</option>
            <option value="orta" ${prState.zorluk === 'orta' ? 'selected' : ''}>Orta</option>
            <option value="zor" ${prState.zorluk === 'zor' ? 'selected' : ''}>Zor</option>
          </select>
        </div>
      </div>
      <p class="hint">Bu derste ${esc(totalMatch)} soru var. Şimdi ${qs.length} tanesini çözeceksin.</p>
    </details>

    ${qs.length ? `<ol class="q-list" id="pr-list">${qs.map((q, idx) => {
      const t = qType(q);
      const name = `pq-${idx}`;
      let inputHtml = '';
      if (t === 'mc') {
        inputHtml = `<div class="q-opts">${(q.options || []).map((o, k) => `<label class="q-opt"><input type="radio" name="${name}" value="${k}"><span class="q-letter" aria-hidden="true">${LETTERS[k]}</span><span>${esc(o)}</span></label>`).join('')}</div>`;
      } else if (t === 'tf') {
        inputHtml = `<div class="q-opts">
          <label class="q-opt"><input type="radio" name="${name}" value="true"><span class="q-letter" aria-hidden="true">D</span><span>Doğru</span></label>
          <label class="q-opt"><input type="radio" name="${name}" value="false"><span class="q-letter" aria-hidden="true">Y</span><span>Yanlış</span></label>
        </div>`;
      } else if (t === 'fill') {
        inputHtml = `<div class="field"><label for="${name}-f">Boşluğa gelecek kelime</label><input class="input" id="${name}-f" data-pr-fill maxlength="200"></div>`;
      } else if (t === 'match') {
        inputHtml = `<ul class="match-list">${(q.left || []).map((l, li) => `<li class="match-row"><label for="${name}-m${li}">${esc(l.text)}</label>
          <select class="input" id="${name}-m${li}" data-pr-left="${esc(l.id)}"><option value="">Seç…</option>${(q.right || []).map((r) => `<option value="${esc(r.id)}">${esc(r.text)}</option>`).join('')}</select></li>`).join('')}</ul>`;
      } else if (t === 'order') {
        inputHtml = `<ul class="match-list">${(q.items || []).map((_, pi) => `<li class="match-row"><label for="${name}-o${pi}">${pi + 1}. sıra</label>
          <select class="input" id="${name}-o${pi}" data-pr-pos="${pi}"><option value="">Seç…</option>${(q.items || []).map((it) => `<option value="${esc(it.id)}">${esc(it.text)}</option>`).join('')}</select></li>`).join('')}</ul>`;
      } else {
        inputHtml = `<div class="field"><label for="${name}-o">Kısa cevabın</label><textarea class="input textarea" id="${name}-o" rows="3" maxlength="600" data-pr-open></textarea></div>`;
      }
      return `<li class="support-item" data-pr-card="${esc(q.bankId)}" data-pr-type="${t}" data-hints-shown="0">
        <p class="sup-kind"><span class="dev-code">Soru ${idx + 1} · ${esc(TYPE_LABEL[t])}</span>${curriculumTag(q)}${q.difficulty ? `<span class="diff diff-${esc(q.difficulty)}">${esc(q.difficulty)}</span>` : ''}</p>
        <p class="q-text">${esc(q.text)}</p>
        <div class="say-row">${listenBtn(sayText(q, t), 'Soruyu dinle')}${voiceBtn(t)}</div>
        ${inputHtml}
        <div class="hint-area" data-hint-box></div>
        <div style="display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center">
          <button type="button" class="btn btn-primary" data-pr-check>Cevabı kontrol et</button>
          <button type="button" class="btn btn-secondary" data-pr-hint>${icon('info', 18)}İpucu al (1 / 3)</button>
        </div>
        <div data-pr-res aria-live="polite" style="width:100%"></div>
      </li>`;
    }).join('')}</ol>` : '<p class="empty">Bu filtrede soru bulunamadı.</p>'}`;


  if(target){
    stage.querySelector('#stage-h').textContent=qRes.data?.theme||'Konu tekrarı'
    const back=document.createElement('a')
    back.href='#mentor';back.className='back-link';back.textContent='← Çalışma planım'
    stage.prepend(back)
    if(!qs.length)stage.querySelector('.empty').textContent='Bu tekrar güncellenmiş olabilir. Planına dönüp yeniden seç.'
  }
  wireVoiceAnswer(stage);
  stage.querySelector('#pr-ders').addEventListener('change', (e) => { prState.ders = e.target.value; renderExamPrep(stage); });
  stage.querySelector('#pr-zor').addEventListener('change', (e) => { prState.zorluk = e.target.value; renderExamPrep(stage); });

  // Çocuklar için: aynı anda tek soru (kaydırma yok), büyük Önceki/Sonraki düğmeleri.
  pageQuestions(stage.querySelector('#pr-list'));
  stage.querySelector('#pr-list')?.addEventListener('click', async (e) => {
    const hBtn = e.target.closest('[data-pr-hint]');
    if (hBtn) {
      const card = hBtn.closest('[data-pr-card]');
      const q = qs.find((x) => x.bankId === card.dataset.prCard);
      const shown = Number(card.dataset.hintsShown || 0);
      const hints = q?.hints || [];
      if (shown < hints.length) {
        const next = shown + 1;
        card.dataset.hintsShown = String(next);
        card.querySelector('[data-hint-box]').innerHTML = hints.slice(0, next).map((h, i) => `<p class="hint-box"><strong>${i + 1}. İpucu:</strong> ${esc(h)}</p>`).join('');
        hBtn.textContent = next < hints.length ? `Sonraki ipucu (${next + 1} / ${hints.length})` : 'Tüm ipuçları açıldı';
        if (next >= hints.length) hBtn.disabled = true;
      }
      return;
    }

    const cBtn = e.target.closest('[data-pr-check]');
    if (cBtn) {
      const card = cBtn.closest('[data-pr-card]');
      const bankId = card.dataset.prCard;
      const t = card.dataset.prType;
      let answer = null;
      if (t === 'mc') { const r = card.querySelector('input:checked'); answer = r ? Number(r.value) : null; }
      else if (t === 'tf') { const r = card.querySelector('input:checked'); answer = r ? r.value === 'true' : null; }
      else if (t === 'fill') { answer = card.querySelector('[data-pr-fill]')?.value.trim() || null; }
      else if (t === 'open') { answer = card.querySelector('[data-pr-open]')?.value.trim() || null; }
      else if (t === 'match') {
        const m = {}; card.querySelectorAll('[data-pr-left]').forEach((s) => { if (s.value) m[s.dataset.prLeft] = s.value; });
        answer = Object.keys(m).length ? m : null;
      } else if (t === 'order') {
        const arr = [...card.querySelectorAll('[data-pr-pos]')].map((s) => s.value || null);
        answer = arr.some(Boolean) ? arr : null;
      }
      if (answer === null) { toast('Önce bir cevap seç ya da yaz.'); return; }
      cBtn.disabled = true;
      const hintsUsed = Number(card.dataset.hintsShown || 0);
      const res = await offlinePost('/api/student/practice/check', { bankId, answer, hintsUsed }, 'Alıştırma cevabı');
      cBtn.disabled = false;
      const out = card.querySelector('[data-pr-res]');
      if (res.queued) {
        out.innerHTML = `<p class="hint-box">Çevrimdışı modda kaydedildi. Bağlantı gelince otomatik eşitlenecek.</p>`;
        return;
      }
      if (res.status === 200) {
        const d = res.data;
        const ansText = Array.isArray(d.correctAnswer)
          ? d.correctAnswer.map((x) => (typeof x === 'object' ? `${x.left} → ${x.right}` : x)).join(' · ')
          : d.correctAnswer;
        const cheer = d.result === 'correct'
          ? `<div class="cheer" aria-hidden="true">${petImage('cheer-mascot')}${'<i></i>'.repeat(10)}</div>`
          : '';
        out.innerHTML = `${cheer}<div class="q-exp">
          <p>${resultTag(d.result)}${hintsUsed ? ` <span class="hint">(${hintsUsed} ipucu kullanıldı)</span>` : ''}</p>
          ${d.result !== 'correct' && ansText ? `<p><strong>Doğru cevap:</strong> ${esc(ansText)}</p>` : ''}
          ${d.sample ? `<p><strong>Örnek cevap:</strong> ${esc(d.sample)}</p>` : ''}
          ${d.explanation ? `<p><strong>Açıklama:</strong> ${esc(d.explanation)}</p>` : ''}
        </div>`;
        if(target||d.result!=='correct')out.insertAdjacentHTML('beforeend','<a class="btn btn-secondary" href="#mentor">Güncel planımı gör</a>')
        speakResultIfVoice(card, out.querySelector('.q-exp'));
      }
    }
  });
}

/* ===================== 3. KEŞFET & ARŞİV (DİL KÖPRÜSÜ, STEM, DİJİTAL OKURYAZARLIK, AÇIK KAYNAK) ===================== */
let exploreTab = 'stem';

export async function renderExplore(stage, sub) {
  if (sub && ['stem', 'dijital', 'dil', 'arsiv'].includes(sub)) exploreTab = sub;
  stage.className = 'stage solve';
  stage.innerHTML = '<p class="loading">Keşfet ve Açık Kaynak Arşivi yükleniyor…</p>';
  const r = await offlineGet('/api/student/explore');
  if (!location.hash.startsWith('#kesfet')) return;
  if (r.status !== 200) {
    stage.innerHTML = '<h2 id="stage-h" tabindex="-1">Keşfet ve Açık Kaynak Arşivi</h2><p class="empty">İçerikler yüklenemedi.</p>';
    return;
  }
  const d = r.data || {};
  const prefLang = getPrefs().lang || 'tr';
  let bridgeLang = prefLang === 'en' ? 'en' : prefLang === 'ar' ? 'ar' : 'both';

  const draw = () => {
    let body = '';
    if (exploreTab === 'stem') {
      const list = d.stemMissions || [];
      body = `<p><a href="#gelecek" class="btn btn-primary">Geleceğimi keşfediyorum</a></p><p class="hint">Farklı bilim ve mühendislik alanlarındaki kadın rol modeller ve gerçek mesleklerle bağlantılı mini uygulamalı görevler.</p>
        <ul class="support-list">${list.map((m) => `<li class="support-item ${m.done ? 'is-done' : ''}" data-ex="${esc(m.id)}">
          <p class="sup-kind"><span class="dev-code">${esc(m.field)}</span><span>${esc(m.career)}</span><span class="dev-code">${esc(m.curriculumCode)}</span>${m.done ? `<span class="st st-done">${icon('check', 16)}Tamamlandı</span>` : ''}</p>
          <h4>${esc(m.roleModel)}</h4>
          <p class="hint">${esc(m.summary)}</p>
          <p class="q-text"><strong>Görev:</strong> ${esc(m.mission)}</p>
          <div class="q-opts" style="width:100%">${m.options.map((o, i) => `<button type="button" class="btn btn-secondary" style="justify-content:flex-start;text-align:left" data-ex-pick="${i}">${LETTERS[i]}) ${esc(o)}</button>`).join('')}</div>
          <p class="hint" data-ex-out aria-live="polite"></p>
        </li>`).join('')}</ul>`;
    } else if (exploreTab === 'dijital') {
      const list = d.digitalLiteracy || [];
      body = `<p class="hint">Güvenilir kaynak bulma 4 sorusu: <strong>Kim yazdı? Kanıtı ne? Güncel mi? Amacı ne?</strong></p>
        <ul class="support-list">${list.map((m) => `<li class="support-item ${m.done ? 'is-done' : ''}" data-ex="${esc(m.id)}">
          <p class="sup-kind"><span class="dev-code">${esc(m.curriculumCode)}</span>${m.done ? `<span class="st st-done">${icon('check', 16)}Tamamlandı</span>` : ''}</p>
          <h4>${esc(m.title)}</h4>
          <p class="step-desc">${esc(m.scenario)}</p>
          <ul class="sum-list">${m.clues.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          <p class="q-text">${esc(m.question)}</p>
          <div class="q-opts" style="width:100%">${m.options.map((o, i) => `<button type="button" class="btn btn-secondary" style="justify-content:flex-start;text-align:left" data-ex-pick="${i}">${LETTERS[i]}) ${esc(o)}</button>`).join('')}</div>
          <p class="hint" data-ex-out aria-live="polite"></p>
        </li>`).join('')}</ul>`;
    } else if (exploreTab === 'dil') {
      const cards = d.languageBridge || [];
      body = `<p><a class="btn btn-primary" href="#dil">Dil Köprüsü</a></p><div style="display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center">
          <span class="hint">Çift dilli görünüm:</span>
          <button type="button" class="btn ${bridgeLang === 'both' ? 'btn-primary' : 'btn-quiet'}" translate="no" data-bl="both">TR + EN + AR</button>
          <button type="button" class="btn ${bridgeLang === 'en' ? 'btn-primary' : 'btn-quiet'}" translate="no" data-bl="en">Türkçe + English</button>
          <button type="button" class="btn ${bridgeLang === 'ar' ? 'btn-primary' : 'btn-quiet'}" translate="no" data-bl="ar">Türkçe + العربية</button>
        </div>
        <div class="explore-grid">${cards.map((c) => `<article class="lb-card" translate="no">
          <p class="sup-kind"><span class="dev-code">${esc(c.code)}</span></p>
          <h4>${esc(c.tr)}</h4>
          <p>${esc(c.trDef)}</p>
          <p class="hint"><strong>Örnek:</strong> ${esc(c.trExample)}</p>
          <p class="step-desc"><strong>Görsel şema:</strong> ${esc(c.visualCue)}</p>
          ${bridgeLang !== 'ar' ? `<p><span class="gl-lang">English</span> <strong lang="en">${esc(c.en)}</strong> — <span lang="en">${esc(c.enDef)}</span></p>` : ''}
          ${bridgeLang !== 'en' ? `<p><span class="gl-lang">العربية</span> <span class="gl-ar" dir="rtl" lang="ar"><strong>${esc(c.ar)}</strong> — ${esc(c.arDef)}</span></p>` : ''}
          ${listenBtn(`${c.tr}. ${c.trDef} Örnek: ${c.trExample}`, 'Türkçesini dinle')}
        </article>`).join('')}</div>
        <p class="gl-note">İngilizce ve Arapça karşılıklar okulda kullanılmadan önce öğretmen tarafından kontrol edilmelidir.</p>`;
    } else {
      const arch = d.openArchive || [];
      body = `<button type="button" class="btn btn-primary" data-oer aria-haspopup="dialog">Açık Kütüphane</button>
        <h3>Ders notları ve alıştırmalar</h3><p class="hint">Bu eski notların yeniden kullanım izni doğrulanmadı. Lisanslı materyaller için Açık Kütüphane’yi aç.</p>
        <ul class="support-list">${arch.map((a) => `<li class="support-item">
          <p class="sup-kind"><span class="dev-code">${esc(a.grade)} · ${esc(a.subject)}</span><span class="dev-code">${esc(a.code)}</span><span class="hint">Yeniden kullanım izni doğrulanmadı</span></p>
          <h4>${esc(a.title)}</h4>
          <p class="lesson-body">${esc(a.summary)}</p>
          <ul class="sum-list">${a.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          <div style="display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center">
            ${listenBtn(`${a.title}. ${a.summary} ${a.bullets.join(' ')}`, 'Ders notunu dinle')}
            ${a.labAction ? `<a class="btn btn-secondary" href="${esc(a.labAction)}">Uygulamaya geç</a>` : ''}
          </div>
        </li>`).join('')}</ul>`;
    }

    stage.innerHTML = `
      <div class="solve-head">
        <h2 id="stage-h" tabindex="-1">Keşfet ve Açık Kaynak Arşivi</h2>
        <div class="preset-grid" role="tablist" aria-label="Keşfet bölümleri">
          <button type="button" class="btn ${exploreTab === 'stem' ? 'btn-primary' : 'btn-quiet'}" data-extab="stem" aria-pressed="${exploreTab === 'stem'}">Kız Çocukları İçin STEM & Meslekler</button>
          <button type="button" class="btn ${exploreTab === 'dijital' ? 'btn-primary' : 'btn-quiet'}" data-extab="dijital" aria-pressed="${exploreTab === 'dijital'}">Dijital Okuryazarlık</button>
          <button type="button" class="btn ${exploreTab === 'dil' ? 'btn-primary' : 'btn-quiet'}" data-extab="dil" aria-pressed="${exploreTab === 'dil'}">Dil Köprüsü</button>
          <button type="button" class="btn ${exploreTab === 'arsiv' ? 'btn-primary' : 'btn-quiet'}" data-extab="arsiv" aria-pressed="${exploreTab === 'arsiv'}">Açık Kaynak Arşivi</button>
        </div>
      </div>
      ${body}`;

    stage.querySelectorAll('[data-extab]').forEach((b) => b.addEventListener('click', () => { if(b.dataset.extab==='dil'&&['de','fr'].includes(document.documentElement.lang)){location.hash='dil';return} exploreTab = b.dataset.extab; draw(); }));
    stage.querySelectorAll('[data-bl]').forEach((b) => b.addEventListener('click', () => { bridgeLang = b.dataset.bl; draw(); }));
    stage.querySelectorAll('[data-ex-pick]').forEach((b) => b.addEventListener('click', async () => {
      const li = b.closest('[data-ex]');
      const id = li.dataset.ex;
      const choice = Number(b.dataset.exPick);
      const out = li.querySelector('[data-ex-out]');
      const res = await offlinePost('/api/student/explore/complete', { id, choice }, 'Keşfet görevi');
      if (res.queued) { out.textContent = 'Çevrimdışı kaydedildi; bağlantı gelince eşitlenecek.'; return; }
      if (res.status === 200) {
        if (res.data.correct) {
          out.innerHTML = `${resultTag('correct')} <span>Harika! ${esc(res.data.explanation || '')}</span>`;
          for (const arr of [d.stemMissions, d.digitalLiteracy]) { const it = (arr || []).find((x) => x.id === id); if (it) it.done = true; }
        } else {
          out.innerHTML = `${resultTag('wrong')} <span>Tekrar düşün: ${esc(res.data.explanation || '')}</span>`;
        }
      }
    }));
  };
  draw();
}

/* Bir listedeki soruları tek tek gösterir. Kartlar DOM'da kalır (cevaplar kaybolmaz), yalnızca gizlenir. */
export function pageQuestions(list) {
  if (!list || list.children.length < 2) return;
  const cards = [...list.children];
  const nav = document.createElement('div');
  nav.className = 'q-pager';
  nav.innerHTML = `<button type="button" class="btn btn-secondary" data-pg="-1">${icon('chevron')}<span>Önceki</span></button>
    <div class="q-pager-mid"><p class="q-pager-n" aria-live="polite"></p><ol class="q-dots" aria-hidden="true">${cards.map(() => '<li></li>').join('')}</ol></div>
    <button type="button" class="btn btn-primary" data-pg="1"><span>Sonraki</span>${icon('chevron')}</button>`;
  list.after(nav);
  list.classList.add('is-paged');
  const prev = nav.querySelector('[data-pg="-1"]'), next = nav.querySelector('[data-pg="1"]');
  const dots = [...nav.querySelectorAll('.q-dots li')];
  let i = 0;
  const show = (n, focus) => {
    i = Math.max(0, Math.min(cards.length - 1, n));
    cards.forEach((c, k) => { c.hidden = k !== i; });
    cards[i].classList.remove('q-in'); void cards[i].offsetWidth; cards[i].classList.add('q-in'); // yeni soru yerine oturur
    dots.forEach((d, k) => { d.className = k === i ? 'on' : (cards[k].querySelector('.res, .is-correct, [data-answered]') ? 'done' : ''); });
    nav.querySelector('.q-pager-n').textContent = `Soru ${i + 1} / ${cards.length}`;
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
    if (focus) {
      const t = cards[i].querySelector('.q-text');
      if (t) { t.tabIndex = -1; t.focus(); }
    }
  };
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pg]');
    if (b && !b.disabled) show(i + Number(b.dataset.pg), true);
  });
  show(0, false);
}
