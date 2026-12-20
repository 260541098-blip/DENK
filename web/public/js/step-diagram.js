// Erişilebilir etkileşimli adım adım şema/anlatım oynatıcısı (Sıra Arkadaşı eşdeğeri, Eşit Sınıf tasarım diliyle).
// Öğrencinin tercihlerine uyarlanır:
//  - standart: kendiliğinden ilerleyebilir (Oynat / Durdur), altında anlatım metni
//  - altyazı (captions): şemanın altında belirgin altyazı şeridi
//  - kalıcı metin (transcript): tüm adımların metni yan sütunda açık durur
//  - sesli betimleme (audioDesc): ekrandakini betimler, sesli okuma bittiğinde ilerler
//  - adım adım (stepByStep) / hareketi azalt (calm): otomatik geçiş kapalı, kendi hızında
//  - sade anlatım (simple): kısa cümleler + "Daha ayrıntılı oku / Kısa anlatıma dön"
//  - renk yanında desen (pattern): SVG desen dolguları
import { esc, icon, tts } from './common.js';

function fotosentezSvg(stepIdx, total, title, desc, pattern) {
  const s = stepIdx + 1;
  const lampX = s === 2 ? 235 : s === 3 ? 75 : 155;
  const rayOpacity = s === 2 ? 0.95 : s === 3 ? 0.25 : 0.6;
  const bubbleCount = s === 2 ? 7 : s === 3 ? 2 : s === 1 ? 3 : 0;
  const fillLight = pattern ? 'url(#es-pat-dot)' : 'var(--tag)';
  const fillWater = pattern ? 'url(#es-pat-grid)' : 'var(--action-subtle)';
  const fillLeaf = pattern ? 'url(#es-pat-wave)' : 'var(--success-subtle)';
  const summary = s >= 4;

  const bubbles = Array.from({ length: bubbleCount }, (_, k) => {
    const cx = 445 + (k % 3) * 28 - (k % 2) * 8;
    const cy = 240 - k * 24;
    return `<circle class="dg-bubble" cx="${cx}" cy="${cy}" r="${k % 2 ? 7 : 5}" fill="var(--surface)" stroke="var(--action)" stroke-width="2.2"/>`;
  }).join('');

  return `<svg class="dg-svg" viewBox="0 0 760 360" role="img" aria-labelledby="dg-t dg-d">
    <title id="dg-t">${esc(title)}</title>
    <desc id="dg-d">${esc(desc || title)}</desc>
    <defs>
      <pattern id="es-pat-dot" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="var(--tag)"/><circle cx="5" cy="5" r="2" fill="var(--text)" opacity=".45"/></pattern>
      <pattern id="es-pat-grid" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="var(--action-subtle)"/><path d="M12 0H0V12" fill="none" stroke="var(--action)" stroke-width="1" opacity=".35"/></pattern>
      <pattern id="es-pat-wave" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="var(--success-subtle)"/><path d="M0 4 Q4 0 8 4 T16 4" fill="none" stroke="var(--success)" stroke-width="1.3" opacity=".55"/></pattern>
      <marker id="es-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text)"/></marker>
    </defs>
    <rect x="4" y="4" width="752" height="352" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
    ${summary ? `
      <text x="380" y="54" text-anchor="middle" class="dg-h">F.8.6.2.2 · Işık şiddeti ve fotosentez özeti</text>
      <rect x="44" y="96" width="210" height="170" rx="6" fill="${fillWater}" stroke="var(--action)" stroke-width="2"/>
      <text x="149" y="134" text-anchor="middle" class="dg-sub">Girdiler</text>
      <text x="149" y="172" text-anchor="middle" class="dg-txt">Işık enerjisi</text>
      <text x="149" y="202" text-anchor="middle" class="dg-txt">Karbondioksit (CO₂)</text>
      <text x="149" y="232" text-anchor="middle" class="dg-txt">Su (H₂O)</text>

      <line x1="262" y1="181" x2="314" y2="181" stroke="var(--text)" stroke-width="2.5" marker-end="url(#es-arr)"/>
      <rect x="322" y="118" width="120" height="126" rx="6" fill="${fillLeaf}" stroke="var(--success)" stroke-width="2"/>
      <text x="382" y="174" text-anchor="middle" class="dg-sub">Klorofil</text>
      <text x="382" y="204" text-anchor="middle" class="dg-txt">(Yeşil yaprak)</text>
      <line x1="450" y1="181" x2="502" y2="181" stroke="var(--text)" stroke-width="2.5" marker-end="url(#es-arr)"/>

      <rect x="510" y="96" width="210" height="170" rx="6" fill="${fillLight}" stroke="var(--border-strong)" stroke-width="2"/>
      <text x="615" y="138" text-anchor="middle" class="dg-sub">Çıktılar</text>
      <text x="615" y="182" text-anchor="middle" class="dg-txt">Besin (Glikoz)</text>
      <text x="615" y="216" text-anchor="middle" class="dg-txt">Oksijen (O₂ kabarcığı)</text>

      <text x="380" y="318" text-anchor="middle" class="dg-cap">Işık şiddeti belirli bir noktaya kadar arttıkça fotosentez hızlanır.</text>
    ` : `
      <!-- Masa çizgisi -->
      <line x1="40" y1="304" x2="720" y2="304" stroke="var(--border-strong)" stroke-width="2"/>
      <!-- Masa lambası -->
      <g class="dg-lamp" transform="translate(${lampX}, 0)">
        <rect x="-28" y="286" width="56" height="18" rx="3" fill="var(--surface-2)" stroke="var(--text)" stroke-width="2"/>
        <line x1="0" y1="286" x2="0" y2="165" stroke="var(--text)" stroke-width="3"/>
        <path d="M-8 165 L28 145 L28 205 L-8 185 Z" fill="${fillLight}" stroke="var(--text)" stroke-width="2"/>
        <circle cx="28" cy="175" r="10" fill="${fillLight}" stroke="var(--text)" stroke-width="1.8"/>
        <text x="0" y="330" text-anchor="middle" class="dg-cap">Lamba (${s === 2 ? 'yakın' : s === 3 ? 'uzak' : 'orta'})</text>
      </g>
      <!-- Işık ışınları -->
      <g opacity="${rayOpacity}">
        <line x1="${lampX + 44}" y1="158" x2="368" y2="142" stroke="var(--warning)" stroke-width="2.5" stroke-dasharray="6 4"/>
        <line x1="${lampX + 44}" y1="175" x2="368" y2="175" stroke="var(--warning)" stroke-width="3" stroke-dasharray="6 4"/>
        <line x1="${lampX + 44}" y1="192" x2="368" y2="208" stroke="var(--warning)" stroke-width="2.5" stroke-dasharray="6 4"/>
      </g>
      <!-- Cam kap ve su -->
      <rect x="380" y="92" width="190" height="212" rx="6" fill="none" stroke="var(--text)" stroke-width="2.5"/>
      <rect x="383" y="130" width="184" height="171" fill="${fillWater}"/>
      <text x="475" y="78" text-anchor="middle" class="dg-sub">Cam kap ve su bitkisi</text>
      <!-- Su bitkisi -->
      <path d="M475 294 L475 186" stroke="var(--success)" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="452" cy="242" rx="22" ry="11" transform="rotate(-24 452 242)" fill="${fillLeaf}" stroke="var(--success)" stroke-width="2"/>
      <ellipse cx="498" cy="228" rx="22" ry="11" transform="rotate(24 498 228)" fill="${fillLeaf}" stroke="var(--success)" stroke-width="2"/>
      <ellipse cx="454" cy="204" rx="20" ry="10" transform="rotate(-20 454 204)" fill="${fillLeaf}" stroke="var(--success)" stroke-width="2"/>
      <ellipse cx="496" cy="194" rx="20" ry="10" transform="rotate(20 496 194)" fill="${fillLeaf}" stroke="var(--success)" stroke-width="2"/>
      ${bubbles}
      <!-- Durum etiketi -->
      <rect x="596" y="128" width="136" height="114" rx="6" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.5"/>
      <text x="664" y="160" text-anchor="middle" class="dg-cap">Oksijen kabarcığı</text>
      <text x="664" y="198" text-anchor="middle" class="dg-h">${s === 2 ? 'Hızlı (Çok)' : s === 3 ? 'Yavaş (Az)' : 'Başlangıç'}</text>
      <text x="664" y="226" text-anchor="middle" class="dg-cap">Adım ${s} / ${total}</text>
    `}
  </svg>`;
}

function genericSvg(steps, stepIdx, title, desc, pattern) {
  const n = Math.min(steps.length, 6);
  const w = Math.floor(680 / Math.max(n, 1));
  const fillCur = pattern ? 'url(#es-g-dot)' : 'var(--action-subtle)';
  const fillDone = pattern ? 'url(#es-g-wave)' : 'var(--success-subtle)';
  const nodes = steps.slice(0, n).map((st, idx) => {
    const x = 40 + idx * w;
    const isCur = idx === stepIdx;
    const isPast = idx < stepIdx;
    const fill = isCur ? fillCur : isPast ? fillDone : 'var(--surface-2)';
    const stroke = isCur ? 'var(--action)' : isPast ? 'var(--success)' : 'var(--border-strong)';
    const shortT = st.title.length > 22 ? st.title.slice(0, 21) + '…' : st.title;
    return `<g>
      <rect x="${x + 6}" y="90" width="${w - 12}" height="120" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 3 : 1.5}"/>
      <text x="${x + w / 2}" y="130" text-anchor="middle" class="dg-h">${idx + 1}</text>
      <text x="${x + w / 2}" y="166" text-anchor="middle" class="dg-cap">${esc(shortT)}</text>
    </g>`;
  }).join('');
  return `<svg class="dg-svg" viewBox="0 0 760 280" role="img" aria-labelledby="dg-t dg-d">
    <title id="dg-t">${esc(title)}</title>
    <desc id="dg-d">${esc(desc || title)}</desc>
    <defs>
      <pattern id="es-g-dot" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="var(--action-subtle)"/><circle cx="5" cy="5" r="1.8" fill="var(--action)" opacity=".45"/></pattern>
      <pattern id="es-g-wave" width="14" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="8" fill="var(--success-subtle)"/><path d="M0 4 Q3.5 0 7 4 T14 4" fill="none" stroke="var(--success)" stroke-width="1.2" opacity=".5"/></pattern>
    </defs>
    <rect x="4" y="4" width="752" height="272" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
    <text x="380" y="50" text-anchor="middle" class="dg-h">${esc(title)}</text>
    ${nodes}
    <text x="380" y="246" text-anchor="middle" class="dg-cap">Adım ${stepIdx + 1} / ${steps.length}</text>
  </svg>`;
}

export function mountStepDiagram(container, { steps, diagram, prefs = {}, markGlossary = esc, onStep, initialStep = 0, staticMode = false }) {
  if (!container || !Array.isArray(steps) || !steps.length) return { destroy() {} };

  const reduced=!!prefs.calm||matchMedia('(prefers-reduced-motion: reduce)').matches
  const manualOnly = staticMode || !!prefs.stepByStep || reduced;
  const photo=diagram==='fotosentez'
  let model,loading=false,disposed=false,unavailable=false
  let showModel=!staticMode&&!prefs.pattern&&document.documentElement.dataset.saver!=='on'
  function failed(){
    if(disposed)return
    showModel=false;unavailable=true
    model?.destroy();model=null
    paintModel()
  }
  function paintModel(){
    if(disposed||staticMode)return
    const visual=container.querySelector('.dg-visual')
    const active=showModel&&!unavailable
    const mode=container.querySelector('[data-view="3b"]')
    mode.disabled=unavailable
    mode.setAttribute('aria-pressed',String(active))
    container.querySelector('[data-view="2b"]').setAttribute('aria-pressed',String(!active))
    for(const button of container.querySelectorAll('.dg-mode button')){
      const selected=button.getAttribute('aria-pressed')==='true'
      button.classList.toggle('btn-primary',selected)
      button.classList.toggle('btn-quiet',!selected)
    }
    container.querySelector('.dg-turn').hidden=!active
    container.querySelector('.dg-unavailable').hidden=!unavailable
    if(active&&!model&&!loading){
      loading=true
      import('./lesson-3d.js').then(({mountModel})=>{
        loading=false
        if(disposed||!showModel)return
        model=mountModel({photo,total:steps.length,reduced,onFailure:failed})
        paintModel()
      }).catch(failed)
    }
    if(!active&&model){model.destroy();model=null}
    visual.classList.toggle('has-model',!!model)
    if(model)model.attach(visual,cur,playing,steps[cur].desc||steps[cur].title)
  }
  function facts(){
    if(!photo)return ''
    if(cur===3)return `<div class="dg-facts"><div class="dg-eq"><b>Işık</b> + H₂O + CO₂ <span aria-hidden="true">→</span> <strong>Glikoz</strong> + O₂</div></div>`
    const power=[2,3,1][cur]
    const level=['','Az','Orta','Çok'][power]
    const bars=`<i aria-hidden="true">${[1,2,3].map(n=>`<b class="${n<=power?'lit':''}"></b>`).join('')}</i>`
    const light='<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>'
    const air='<circle cx="9" cy="15" r="6"/><circle cx="18" cy="6" r="3"/><circle cx="19" cy="17" r="2"/>'
    const meter=(pic,name)=>`<div class="dg-meter"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">${pic}</svg><span>${name}</span>${bars}<span>${level}</span></div>`
    return `<div class="dg-facts">${meter(light,'Işık')}${meter(air,'O₂')}</div>`
  }
  let cur = Math.max(0, Math.min(steps.length - 1, Number(initialStep) || 0));
  let playing = !manualOnly;
  let useSimple = !!prefs.simple || staticMode;
  let showDetail = false;
  let showDesc = !!prefs.audioDesc;
  let showCaptions = !!prefs.captions;
  let showTranscript = !!prefs.transcript && !staticMode;
  let timer = null;

  const stopTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };

  const modeBadge = () => {
    if (showDesc) return 'Sesli betimlemeli';
    if (manualOnly) return 'Adım adım';
    if (showCaptions) return 'Altyazılı';
    return 'Kendi hızında';
  };

  function render({ speakNow = false } = {}) {
    stopTimer();
    const lastButton=container.contains(document.activeElement)?document.activeElement.dataset.dg:null
    const a = steps[cur];
    const body = useSimple && !showDetail && a.simple ? a.simple : a.text;
    const say = `${a.title}. ${showDesc && a.desc ? `Ekranda: ${a.desc}. ` : ''}${body}`;
    const svg = diagram === 'fotosentez'
      ? fotosentezSvg(cur, steps.length, a.title, a.desc || body, !!prefs.pattern)
      : genericSvg(steps, cur, a.title, a.desc || body, !!prefs.pattern);

    container.innerHTML = `
      <div class="dg-wrap ${showTranscript ? 'has-side' : ''}">
        <div class="dg-main">
          <div class="step-tools" role="group" aria-label="Anlatım seçenekleri">
            <span class="dev-code">${esc(modeBadge())}</span>
            ${steps.some((x) => x.simple) ? `<button type="button" class="btn ${useSimple ? 'btn-primary' : 'btn-quiet'}" data-dg="simple" aria-pressed="${useSimple}">Sade anlatım</button>` : ''}
            ${steps.some((x) => x.desc) ? `<button type="button" class="btn ${showDesc ? 'btn-primary' : 'btn-quiet'}" data-dg="desc" aria-pressed="${showDesc}">Sesli betimleme</button>` : ''}
            <button type="button" class="btn ${showCaptions ? 'btn-primary' : 'btn-quiet'}" data-dg="captions" aria-pressed="${showCaptions}">Altyazı</button>
            ${staticMode ? '' : `<button type="button" class="btn ${showTranscript ? 'btn-primary' : 'btn-quiet'}" data-dg="transcript" aria-pressed="${showTranscript}">Tüm metin yanda</button>`}
          </div>

          <div class="dg-stage">
            ${staticMode?'':`<div class="dg-bar">
              <div class="dg-mode" role="group" aria-label="Anlatım görünümü">
                <button type="button" class="btn btn-quiet" data-view="3b">3B görünüm</button>
                <button type="button" class="btn btn-quiet" data-view="2b">Düz çizim</button>
              </div>
              <div class="dg-turn"><span>Sürükleyerek döndür</span>
                <button type="button" class="btn btn-quiet" data-view="reset" aria-label="Görünümü sıfırla" title="Görünümü sıfırla">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 1 7"/></svg></button>
              </div>
              <span class="hint dg-unavailable" hidden>Bu cihazda düz çizim kullanılıyor.</span>
            </div>`}
            <div class="dg-visual">${svg}${facts()}</div>
            ${showCaptions ? `<p class="dg-caption" aria-hidden="true">${esc(body)}</p>` : ''}
          </div>

          <div class="step-nav">
            <button type="button" class="btn btn-secondary" data-dg="prev" ${cur === 0 ? 'disabled' : ''}>Önceki adım</button>
            ${manualOnly ? '' : `<button type="button" class="btn btn-quiet" data-dg="play">${playing ? 'Durdur' : 'Oynat'}</button>`}
            <span class="step-dots" aria-label="Adım ${cur + 1} / ${steps.length}">
              ${steps.map((_, k) => `<span class="dg-dot ${k < cur ? 'is-past' : k === cur ? 'is-cur' : ''}" aria-hidden="true"></span>`).join('')}
              <span>${cur + 1} / ${steps.length}</span>
            </span>
            <button type="button" class="btn btn-primary" data-dg="next">${cur === steps.length - 1 ? 'Baştan izle' : 'Sonraki adım'}</button>
          </div>

          <div class="step-card" aria-live="polite">
            <p class="q-count">Adım ${cur + 1} / ${steps.length}</p>
            <h3>${esc(a.title)}</h3>
            <p class="lesson-body">${markGlossary(body)}</p>
            ${useSimple && a.simple ? `<button type="button" class="btn btn-quiet" data-dg="detail">${showDetail ? 'Kısa anlatıma dön' : 'Daha ayrıntılı oku'}</button>` : ''}
            ${showDesc && a.desc ? `<p class="step-desc"><strong>Ekranda:</strong> ${esc(a.desc)}</p>` : ''}
            <button type="button" class="btn btn-quiet listen-btn" data-say="${esc(say)}" aria-pressed="false">${icon('sound')}<span>Adımı dinle</span></button>
          </div>
        </div>
        ${showTranscript ? `<aside class="dg-side" aria-label="Anlatımın tüm metni">
          <h4>Anlatımın yazısı</h4>
          <ol class="step-all">${steps.map((x, idx) => `<li class="${idx === cur ? 'is-cur' : ''}" ${idx === cur ? 'aria-current="step"' : ''}><strong>${esc(x.title)}</strong><br>${esc(useSimple && x.simple ? x.simple : x.text)}</li>`).join('')}</ol>
        </aside>` : ''}
      </div>`;

    paintModel();
    if(lastButton){
      const target=Array.from(container.querySelectorAll('[data-dg]')).find(b=>b.dataset.dg===lastButton)
      ;(target?.disabled?container.querySelector('[data-dg="next"]'):target)?.focus({preventScroll:true})
    }
    if (onStep) onStep(cur + 1, steps.length);

    if (speakNow && (showDesc || prefs.tts)) {
      const minMs = Math.max(5000, say.length * 60);
      const started = Date.now();
      const spoke = tts.speak(say, {
        onend: () => {
          if(disposed)return;
          if (playing && cur < steps.length - 1) {
            timer = setTimeout(advance, Math.max(900, minMs - (Date.now() - started)));
          } else if (playing) {
            playing = false;
            render({ speakNow: false });
          }
        },
      });
      if (!spoke && playing) timer = setTimeout(advance, Math.max(6000, body.length * 75));
    } else if (playing) {
      timer = setTimeout(advance, Math.max(6000, body.length * 75));
    }
  }

  function advance() {
    if (cur < steps.length - 1) { cur++; showDetail = false; render({ speakNow: true }); }
    else { playing = false; render({ speakNow: false }); }
  }

  const onClick = (e) => {
    const view=e.target.closest('[data-view]')?.dataset.view
    if(view){
      if(view==='reset')model?.reset()
      else{showModel=view==='3b';paintModel()}
      return
    }
    const b = e.target.closest('[data-dg]');
    if (!b || b.disabled) return;
    const act = b.dataset.dg;
    if (act === 'prev' && cur > 0) { tts.stop(); cur--; showDetail = false; render({ speakNow: true }); }
    else if (act === 'next') { tts.stop(); cur = cur === steps.length - 1 ? 0 : cur + 1; showDetail = false; render({ speakNow: true }); }
    else if (act === 'play') {
      playing = !playing;
      if (!playing) { tts.stop(); stopTimer(); render({ speakNow: false }); }
      else { if (cur === steps.length - 1) cur = 0; render({ speakNow: true }); }
    } else if (act === 'simple') { useSimple = !useSimple; showDetail = false; render({ speakNow: false }); }
    else if (act === 'detail') { showDetail = !showDetail; render({ speakNow: false }); }
    else if (act === 'desc') { showDesc = !showDesc; render({ speakNow: false }); }
    else if (act === 'captions') { showCaptions = !showCaptions; render({ speakNow: false }); }
    else if (act === 'transcript') { showTranscript = !showTranscript; render({ speakNow: false }); }
  };

  container.addEventListener('click', onClick);
  render({ speakNow: !!(prefs.tts || prefs.audioDesc) });

  return {
    destroy() {
      disposed=true;model?.destroy();
      stopTimer();
      tts.stop();
      container.removeEventListener('click', onClick);
    },
  };
}
