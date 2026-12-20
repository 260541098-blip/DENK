import {lessons} from '/lab/lessons.js'
import {calcFotosentez} from '/lab/physics.js'
import {preview} from '/lab/badges.js';
// Sanal Deney Odası (3 değişkenli etkileşimli laboratuvar) + Görselden Öğrenme (Erişilebilir Şema ve Veri Tablosu).
// Eşit Sınıf tasarım dili belirteçleriyle, tamamen çevrimdışı çalışır.
import { esc, icon, listenBtn, toast } from './common.js';
import { offlineGet, offlinePost } from './offline.js';
import { LABS, renderLab3D, lab3dCards } from './lab3d.js';

let activeLab = 'fotosentez';
const state = {
  fotosentez: { light: 70, dist: 20, temp: 25, co2: 2 },
  mevsim: { tilt: 23.5, date: 'jun21' },
  basinc: { force: 40, area: 2 },
};

function calcMevsim({ tilt, date }) {
  const dates = {
    mar21: { label: '21 Mart (Ekinoks)', nAngle: 90 - 40, sAngle: 90 - 40, nSeas: 'İlkbahar', sSeas: 'Sonbahar' },
    jun21: { label: '21 Haziran (Gündönümü)', nAngle: Math.round(90 - Math.max(0, 40 - tilt)), sAngle: Math.round(90 - Math.min(85, 40 + tilt)), nSeas: tilt === 0 ? 'Mevsim farkı yok' : 'Yaz', sSeas: tilt === 0 ? 'Mevsim farkı yok' : 'Kış' },
    sep23: { label: '23 Eylül (Ekinoks)', nAngle: 90 - 40, sAngle: 90 - 40, nSeas: 'Sonbahar', sSeas: 'İlkbahar' },
    dec21: { label: '21 Aralık (Gündönümü)', nAngle: Math.round(90 - Math.min(85, 40 + tilt)), sAngle: Math.round(90 - Math.max(0, 40 - tilt)), nSeas: tilt === 0 ? 'Mevsim farkı yok' : 'Kış', sSeas: tilt === 0 ? 'Mevsim farkı yok' : 'Yaz' },
  };
  const d = dates[date] || dates.jun21;
  if(tilt===0)d.nSeas=d.sSeas='Mevsim farkı yok';
  // Approximate daylight at the two marked parallels, 40° N and 40° S.
  const declination=(date==='jun21'?1:date==='dec21'?-1:0)*tilt*Math.PI/180
  const north=Math.round(1440*Math.acos(-Math.tan(40*Math.PI/180)*Math.tan(declination))/Math.PI)
  const duration=minutes=>Math.floor(minutes/60)+' sa '+minutes%60+' dk'
  d.nDay=duration(north);d.sDay=duration(1440-north)
  const note = tilt === 0
    ? 'Eksen eğikliği 0° olsaydı yıl boyunca ışınların geliş açısı değişmez, mevsimler oluşmazdı.'
    : `${d.label} tarihinde Kuzey’e ışınlar ~${d.nAngle}° (${d.nSeas}), Güney’e ~${d.sAngle}° (${d.sSeas}) açıyla gelir.`;
  return { ...d, note };
}

function calcBasinc({ force, area }) {
  const pressure = Math.round((force / area) * 10) / 10;
  const note = area >= 4
    ? 'Yüzey alanı genişlediğinde (ör. kar ayakkabısı) aynı ağırlık daha geniş alana yayılır ve basınç azalır.'
    : area <= 1.5
      ? 'Yüzey alanı küçüldüğünde basınç keskin biçimde artar ve cisim kuma daha derine batar.'
      : `Katı basıncı P = F / S = ${force} N / ${area} m² = ${pressure} Pa.`;
  return { pressure, note };
}

function builtInDiagramSvg(kind) {
  if (kind === 'fotosentez_chart') {
    return `<svg class="dg-svg" viewBox="0 0 680 240" aria-hidden="true">
      <rect x="4" y="4" width="672" height="232" rx="6" fill="var(--surface)" stroke="var(--border)"/>
      <line x1="70" y1="194" x2="620" y2="194" stroke="var(--text)" stroke-width="2"/>
      <line x1="70" y1="30" x2="70" y2="194" stroke="var(--text)" stroke-width="2"/>
      <polyline points="70,194 205,148 340,94 475,48 610,40" fill="none" stroke="var(--action)" stroke-width="3.5"/>
      ${[[70,194,'0%','0'],[205,148,'25%','12'],[340,94,'50%','26'],[475,48,'75%','38'],[610,40,'100%','40']].map(([x,y,lx,ly]) =>
        `<circle cx="${x}" cy="${y}" r="5.5" fill="var(--action)"/><text x="${x}" y="216" text-anchor="middle" class="dg-cap">${lx}</text><text x="${x}" y="${y-10}" text-anchor="middle" class="dg-cap">${ly}</text>`).join('')}
      <text x="345" y="232" text-anchor="middle" class="dg-cap">Işık şiddeti (%) → Dakikadaki O₂ kabarcığı</text>
    </svg>`;
  }
  if (kind === 'mevsim_chart') {
    return `<svg class="dg-svg" viewBox="0 0 680 210" aria-hidden="true">
      <rect x="4" y="4" width="672" height="202" rx="6" fill="var(--surface)" stroke="var(--border)"/>
      <rect x="30" y="34" width="290" height="140" rx="6" fill="var(--action-subtle)" stroke="var(--action)" stroke-width="2"/>
      <text x="175" y="70" text-anchor="middle" class="dg-sub">21 Haziran</text>
      <text x="175" y="106" text-anchor="middle" class="dg-txt">Kuzey: Yaz (dik açı)</text>
      <text x="175" y="138" text-anchor="middle" class="dg-txt">Güney: Kış (eğik açı)</text>
      <rect x="360" y="34" width="290" height="140" rx="6" fill="var(--warning-subtle)" stroke="var(--warning)" stroke-width="2"/>
      <text x="505" y="70" text-anchor="middle" class="dg-sub">21 Aralık</text>
      <text x="505" y="106" text-anchor="middle" class="dg-txt">Kuzey: Kış (eğik açı)</text>
      <text x="505" y="138" text-anchor="middle" class="dg-txt">Güney: Yaz (dik açı)</text>
    </svg>`;
  }
  return '';
}

function sanalLabCatalogHtml() {
  return `<section class="slab-sec" aria-labelledby="slab-10-h">
    <div class="slab-head"><div><h3 id="slab-10-h">Deney masaları</h3>
      <p class="hint">Bir deney seç. Masadaki nesneleri tutup sürükle.</p></div>
      <a class="btn btn-primary slab-all" href="/lab/">12 deneyi keşfet</a></div>
    <ul class="slab-grid">${Object.entries(lessons).map(([id,d])=>`<li><a class="slab-card" data-table="${id}" href="${document.documentElement.dataset.saver==='on'?'/lab/#rehber/'+id:'/lab/deneyler/'+id+'.html'}"><span aria-hidden="true">${preview(id)}</span><span class="slab-t">${esc(d.title)}</span></a></li>`).join('')}</ul>
  </section>`;
}

let roomVersion=0,apparatus
export function closeVirtualLab(){
  roomVersion++
  apparatus?.destroy()
  apparatus=null
}

export async function renderVirtualLab(stage, sub) {
  closeVirtualLab()
  const version=roomVersion
  const table={ay:'ay-evreleri',madde:'hal-degisimi',carpma:'carpma-tabaklari',terazi:'denklem-terazisi',mevsim:'mevsimler'}[sub]||sub
  if(table&&Object.hasOwn(lessons,table)&&navigator.onLine&&document.documentElement.dataset.saver!=='on'){
    location.replace('/lab/deneyler/'+table+'.html')
    return
  }
  if(sub?.startsWith('adim-'))sub=sub.slice(5)
  if (sub && LABS[sub]) return renderLab3D(stage, sub);
  if (sub && ['fotosentez', 'mevsim', 'basinc'].includes(sub)) activeLab = sub;
  stage.className = 'stage solve';
  stage.innerHTML = '<p class="loading">Sanal Deney Odası yükleniyor…</p>';

  const [exRes, dgRes] = await Promise.all([offlineGet('/api/student/explore'), offlineGet('/api/student/diagrams')]);
  if(version!==roomVersion)return
  const trials = (exRes.status === 200 && Array.isArray(exRes.data?.labTrials)) ? exRes.data.labTrials.slice() : [];
  const diagrams = (dgRes.status === 200 && Array.isArray(dgRes.data)) ? dgRes.data : [];

  const records=()=>`        <h3 id="tr-h">Deney Ölçüm Kayıtların (${trials.length})</h3>
        ${trials.length ? `<table class="sup-table"><thead><tr><th scope="col">#</th><th scope="col">Ölçüm özeti</th></tr></thead>
          <tbody>${trials.slice(0, 8).map((t, i) => `<tr><td>${i + 1}</td><td>${esc(t.summary)}</td></tr>`).join('')}</tbody></table>`
          : '<p class="muted">Değişkenleri ayarlayıp “Ölçümü kaydet” düğmesine basarak kendi deney tablonu oluşturabilirsin.</p>'}`
  function renderRecords(){stage.querySelector('[aria-labelledby="tr-h"]').innerHTML=records()}
  let params,summaryText,instance=0
  const draw = (refresh=false) => {
    if(version!==roomVersion)return
    let controls = '', readout = '', metrics = '';

    if (activeLab === 'fotosentez') {
      const p = state.fotosentez;
      const res = calcFotosentez(p);
      params={...p,rate:res.rate};
      metrics=`<span>O₂ <b>${res.rate} kabarcık/dk</b></span><span>${p.temp} °C</span><span>CO₂ <b>${['','Düşük','Normal','Yüksek'][p.co2]}</b></span>`
      readout = `Dakikada <strong>${res.rate} oksijen kabarcığı</strong> · ${esc(res.note)}`;
      summaryText = `Fotosentez · Işık %${p.light}, Mesafe ${p.dist} cm, Sıcaklık ${p.temp} °C, CO₂ ${['', 'Düşük', 'Normal', 'Yüksek'][p.co2]} → ${res.rate} kabarcık/dk`;
      controls = `<div class="lab-controls">
        <label class="field"><span>Işık şiddeti: <strong>%${p.light}</strong></span><input type="range" min="0" max="100" step="5" value="${p.light}" data-p="light"></label>
        <label class="field"><span>Lamba mesafesi: <strong>${p.dist} cm</strong></span><input type="range" min="10" max="50" step="5" value="${p.dist}" data-p="dist"></label>
        <label class="field"><span>Su sıcaklığı: <strong>${p.temp} °C</strong></span><input type="range" min="5" max="45" step="1" value="${p.temp}" data-p="temp"></label>
        <label class="field"><span>CO₂ düzeyi: <strong>${['', 'Düşük', 'Normal', 'Yüksek'][p.co2]}</strong></span><input type="range" min="1" max="3" step="1" value="${p.co2}" data-p="co2"></label>
      </div>`;
    } else if (activeLab === 'mevsim') {
      const p = state.mevsim;
      const res = calcMevsim(p);
      params={tilt:p.tilt,month:['mar21','jun21','sep23','dec21'].indexOf(p.date)};
      metrics=`<span><i></i><b>Kuzey</b> 40° · <b>${res.nDay}</b></span><span><i></i><b>Güney</b> 40° · <b>${res.sDay}</b></span>`
      readout = `${esc(res.note)}`;
      summaryText = `Mevsimler · Eğiklik ${p.tilt}°, ${res.label} → Kuzey: ${res.nSeas} (${res.nAngle}°), Güney: ${res.sSeas} (${res.sAngle}°)`;
      controls = `<div class="lab-controls">
        <label class="field"><span>Eksen eğikliği: <strong>${p.tilt}°</strong> (Dünya: 23.5°)</span><input type="range" min="0" max="35" step="0.5" value="${p.tilt}" data-p="tilt"></label>
        <div class="field"><span>Tarih seç</span><div class="preset-grid">
          ${[['mar21', '21 Mart'], ['jun21', '21 Haziran'], ['sep23', '23 Eylül'], ['dec21', '21 Aralık']].map(([k, lbl]) =>
            `<button type="button" class="btn ${p.date === k ? 'btn-primary' : 'btn-quiet'}" data-date="${k}" aria-pressed="${p.date===k}">${lbl}</button>`).join('')}
        </div></div>
      </div>`;
    } else {
      const p = state.basinc;
      const res = calcBasinc(p);
      params={...p};
      metrics=`<bdi dir="ltr">P = ${p.force} N / ${p.area} m² = ${res.pressure} Pa</bdi><span>Kumda batma: ${Math.min(16,Math.max(1,Math.round(res.pressure*.65/4)))} cm</span>`
      readout = `Katı basıncı <strong>${res.pressure} Pa</strong> · ${esc(res.note)}`;
      summaryText = `Katı Basıncı · Kuvvet ${p.force} N, Yüzey ${p.area} m² → ${res.pressure} Pa`;
      controls = `<div class="lab-controls">
        <label class="field"><span>Ağırlık / Kuvvet (F): <strong>${p.force} N</strong></span><input type="range" min="10" max="100" step="10" value="${p.force}" data-p="force"></label>
        <label class="field"><span>Temas yüzey alanı (S): <strong>${p.area} m²</strong></span><input type="range" min="1" max="5" step="0.5" value="${p.area}" data-p="area"></label>
      </div>`;
    }

    if(refresh){
      const template=document.createElement('template')
      template.innerHTML=controls
      for(const field of stage.querySelectorAll('input[data-p]')){
        const src=template.content.querySelector('[data-p="'+field.dataset.p+'"]')
        field.closest('label').querySelector('strong').textContent=src.closest('label').querySelector('strong').textContent
      }
      for(const b of stage.querySelectorAll('[data-date]')){
        const chosen=b.dataset.date===state.mevsim.date
        b.classList.toggle('btn-primary',chosen)
        b.classList.toggle('btn-quiet',!chosen)
        b.setAttribute('aria-pressed',String(chosen))
      }
      stage.querySelector('#measurement').innerHTML=readout
      stage.querySelector('.measure-lab [data-say]').dataset.say=summaryText
      stage.querySelector('.meter-row').innerHTML=metrics
      apparatus?.update(params)
      return
    }
    apparatus?.destroy()
    apparatus=null
    const ticket=++instance
    stage.innerHTML = `
      <div class="solve-head">
        <h2 id="stage-h" tabindex="-1">Sanal Deney Odası</h2>

      </div>
      ${sanalLabCatalogHtml()}
      <details><summary class="btn btn-quiet">Serbest 3B alıştırmalar</summary>${lab3dCards()}</details>
      <details class="quick-measure" ${Object.hasOwn(state,sub)||instance>1?'open':''}>
        <summary class="btn btn-quiet">Ölç ve kaydet</summary>
      <div class="solve-head measure-head">
        <div class="preset-grid" role="group" aria-label="Sanal deney seçimi">
          <button type="button" class="btn ${activeLab === 'fotosentez' ? 'btn-primary' : 'btn-quiet'}" data-lab="fotosentez" aria-pressed="${activeLab === 'fotosentez'}">Fotosentez Hızı (F.8.6.)</button>
          <button type="button" class="btn ${activeLab === 'mevsim' ? 'btn-primary' : 'btn-quiet'}" data-lab="mevsim" aria-pressed="${activeLab === 'mevsim'}">Mevsimler ve Eksen Eğikliği (F.8.1.)</button>
          <button type="button" class="btn ${activeLab === 'basinc' ? 'btn-primary' : 'btn-quiet'}" data-lab="basinc" aria-pressed="${activeLab === 'basinc'}">Katı Basıncı (F.8.3.)</button>
        </div>
      </div>

      <section class="step-lesson measure-lab">
        <div class="measure-view">
          <div class="measure-scene" id="apparatus"></div>
          <div class="meter-row">${metrics}</div>
          <div class="measure-bar">
            <span>Sürükleyerek döndür</span>
            <button class="btn btn-quiet" hidden id="motion-switch" type="button">Hareketi durdur</button>
            <button class="btn btn-quiet" id="model-reset" type="button">Görünümü sıfırla</button>
          </div>
          <p id="model-status" class="hint" role="status">3B hazırlanıyor…</p>
        </div>
        <div class="measure-values">
          ${controls}
          <p class="step-desc" id="measurement" aria-live="polite" aria-atomic="true">${readout}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:var(--s3);align-items:center">
          <button type="button" class="btn btn-primary" id="lab-save">${icon('check')}Ölçümü kaydet</button>
          ${listenBtn(summaryText, 'Ölçümü dinle')}
        </div>
      </section>

      </details>
      <section class="journey" aria-labelledby="tr-h">
        ${records()}
      </section>

      <section class="journey" aria-labelledby="vis-h">
        <h3 id="vis-h">Görselden Öğrenme — Erişilebilir Şemalar ve Veri Tabloları</h3>
        <p class="hint">Öğretmeninin paylaştığı her şema; ekran okuyucu betimlemesi, sesli okuma ve erişilebilir veri tablosuyla birlikte sunulur.</p>
        ${diagrams.length ? `<ul class="support-list">${diagrams.map((d) => `<li class="support-item">
          <p class="sup-kind">${icon('doc', 18)}<span>${esc(d.title)}</span></p>
          ${d.imageSrc ? `<img class="vis-img" src="${esc(d.imageSrc)}" alt="${esc(d.altText)}">` : builtInDiagramSvg(d.svgKind)}
          <p class="lesson-body"><strong>Kısa alt metin:</strong> ${esc(d.altText)}</p>
          <p class="step-desc"><strong>Ekran okuyucu açıklaması:</strong> ${esc(d.longDesc)}</p>
          ${listenBtn(`${d.title}. ${d.longDesc}`, 'Şemayı sesli dinle')}
          ${d.table ? `<table class="sup-table">
            <caption>${esc(d.table.caption || d.title)}</caption>
            <thead><tr>${(d.table.headers || []).map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>${(d.table.rows || []).map((r) => `<tr>${r.map((cell, ci) => ci === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>` : ''}
        </li>`).join('')}</ul>` : '<p class="muted">Henüz paylaşılmış erişilebilir şema yok.</p>'}
      </section>`;

    stage.querySelector('.slab-grid').onclick=async e=>{
      const a=e.target.closest('[data-table]')
      if(!a||navigator.onLine||e.metaKey||e.ctrlKey||e.shiftKey)return
      e.preventDefault()
      const page=await window.caches?.match(a.href).catch(()=>null)
      location.href=page?a.href:'/lab/#rehber/'+a.dataset.table
    }
    const host=stage.querySelector('#apparatus')
    const status=stage.querySelector('#model-status')
    const bar=stage.querySelector('.measure-bar')
    const valid=()=>roomVersion===version&&ticket===instance&&host.isConnected
    const fallback=()=>{
      if(!valid())return
      apparatus?.destroy();apparatus=null
      bar.hidden=host.hidden=true
      status.hidden=false
      status.textContent='3B görüntü açılamadı. Kontrolleri kullanarak sonucu okuyabilir veya dinleyebilirsin.'
    }
    async function show(){
      try{
        const {mountMeasure}=await import('/lab/measure.js')
        if(!valid())return
        apparatus=mountMeasure(host,activeLab,params,fallback)
        if(navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.active?.postMessage({type:'denk:lab-3d'})).catch(()=>{})
        const toggle=bar.querySelector('#motion-switch')
        if(apparatus.canPause){
          toggle.hidden=false
          toggle.onclick=()=>{toggle.textContent=apparatus.toggleMotion()?'Hareketi durdur':'Hareketi başlat'}
        }
        status.hidden=true
      }catch{fallback()}
    }
    bar.querySelector('#model-reset').onclick=()=>apparatus?.reset()
    if(document.documentElement.dataset.saver==='on'){
      bar.hidden=host.hidden=true
      status.innerHTML='<button class="btn btn-quiet" type="button">3B görünüm</button>'
      status.querySelector('button').onclick=()=>{
        bar.hidden=host.hidden=false
        status.textContent='3B hazırlanıyor…'
        show()
      }
    }else{
      const details=stage.querySelector('.quick-measure')
      if(details.open)show()
      else details.addEventListener('toggle',()=>{if(details.open&&valid())show()},{once:true})
    }
    stage.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{
      if(activeLab===b.dataset.lab)return
      activeLab=b.dataset.lab
      draw()
      stage.querySelector('[data-lab="'+activeLab+'"]').focus({preventScroll:true})
    })
    stage.querySelectorAll('input[data-p]').forEach(inp=>inp.oninput=()=>{
      state[activeLab][inp.dataset.p]=Number(inp.value)
      draw(true)
    })
    stage.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{
      state.mevsim.date=b.dataset.date
      draw(true)
    })
    stage.querySelector('#lab-save').onclick=async e=>{
      const button=e.currentTarget
      button.disabled=true
      const record={lab:activeLab,summary:summaryText}
      try{
        const r=await offlinePost('/api/student/lab/trial',record,'Sanal deney ölçümü')
        if(version!==roomVersion)return
        if(r.queued||r.status===201||r.status===200){
          trials.unshift(record)
          toast(r.queued?'Çevrimdışı kaydedildi; bağlantı gelince eşitlenecek.':'Deney ölçümü kaydedildi.')
          renderRecords()
        }else toast('Ölçüm kayıtlarına gönderilemedi.')
      }catch{if(version===roomVersion)toast('Ölçüm kayıtlarına gönderilemedi.')}
      finally{button.disabled=false}
    }
  }
  draw()
  if(Object.hasOwn(state,sub))stage.querySelector('.measure-head')?.scrollIntoView({block:'start'})
}
