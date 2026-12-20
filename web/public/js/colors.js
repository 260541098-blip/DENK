import { presets, accents, landscape, mobileArt, ic } from './color-art.js';

const body = document.body;
const root = document.documentElement;
const login = body.classList.contains('index');
const defaults = () => ({ theme: 0, accent: -1, tone: 1, simple: false });
let key = login ? 'denk-colors-v1:entry' : '';
let owner = login ? 'Giriş ekranı' : 'Öğrenci';
let saved = read(), preview, editor, scenery, bar, artKey;
function read() {
  const next = defaults();
  try {
    const data = key && JSON.parse(localStorage.getItem(key));
    for (const [prop, min, max] of [['theme',0,5],['accent',-1,5],['tone',0,2]]) {
      const val = data?.[prop];
      if (Number.isInteger(val) && val >= min && val <= max) next[prop] = val;
    }
    next.simple = data?.simple === true;
  } catch {}
  return next;
}
const touched = new Set();
export function applyColors(value) {
  saved = {...value};
  // Keep the student's unfinished edits when a different device saves.
  if (preview) for (const [k,v] of Object.entries(value)) {
    if (!touched.has(k)) preview[k]=v;
  }
  paint();
}
function store(value) {
  if (!login) {
    const patch=Object.fromEntries(Object.entries(value).filter(([k])=>touched.has(k)));
    document.dispatchEvent(new CustomEvent('denk:style',{detail:patch}));
  }
  saved = {...value};
  try {
    if (key) {
      if(login && touched.size) localStorage.removeItem("denk-colors-v1:parent");
      localStorage.setItem(key, JSON.stringify(saved));
      return;
    }
  } catch {}
  const note = document.createElement('div');
  note.className = 'toast';
  note.setAttribute('role','status');
  note.textContent = 'Renkler bu oturumda geçerli. Tarayıcı tercihi kaydedemedi.';
  body.append(note);
  setTimeout(()=>note.remove(),4500);
}
export function setColorOwner(id, name) {
  const next = id ? 'denk-colors-v1:student:' + id : '';
  if (name) owner = name;
  if (next !== key) {
    if (editor?.open) editor.close();
    key = next;
    preview = null;
    saved = read();
    paint();
  }
  document.getElementById('a11y-open').disabled = false;
}
function mix(a,b,x) {
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-x)+parseInt(b.slice(i,i+2),16)*x).toString(16).padStart(2,'0')).join('');
}
function check(button, selected) {
  button.setAttribute('aria-pressed', String(selected));
  const tick = button.querySelector('.cx-check');
  if (tick) tick.hidden = !selected;
}
function paint() {
  if (!scenery) return;
  const p = preview || saved;
  const [name,bg,end,ink,sub,a,deep,soft,vivid] = presets[p.theme];
  const hc = root.classList.contains('hc');
  const dark = p.theme===5 || root.classList.contains('dark');
  const surface = [soft,vivid,mix(bg,soft,.39)][p.tone];
  const start = [mix(bg,soft,.47),bg,mix(bg,deep,.31)][p.tone];
  const accent = p.accent < 0 ? a : accents[p.accent][1];
  const nightInk = p.accent < 0 ? ['#a5daff','#96edbc','#ffc28b','#debeff','#89edfa','#ffcf69'][p.theme] : accents[p.accent][2];
  const props = {
    start: dark && p.theme!==5 ? mix('#101525',bg,.09) : start,
    end: dark && p.theme!==5 ? mix('#121737',deep,.3) : end,
    ink:dark?'#f5f6ff':ink, sub:dark?'#d6e0f6':sub, deep,
    card:dark ? (p.theme===5 ? [soft,vivid,'#354783'][p.tone] : mix('#142039',deep,[.09,.16,.24][p.tone])) : surface,
    accent:dark?nightInk:accent, on:dark?'#142249':'#fff'
  };
  for (const [k,v] of Object.entries(props)) body.style.setProperty('--cx-'+k,v);
  body.dataset.palette = String(p.theme);
  body.toggleAttribute('data-night',dark);
  const scene = p.simple || hc ? -1 : p.theme;
  if (scene !== artKey) {
    scenery.innerHTML = scene < 0 ? '' : landscape(scene)+mobileArt(scene);
    artKey = scene;
  }
  if (bar) {
    bar.querySelector('strong').textContent=name;
    bar.querySelectorAll('[data-quick-color]').forEach((button,i)=>check(button,i===p.theme));
  }
  if (!editor || !preview) return;
  editor.querySelector('#cx-owner').textContent=owner;
  editor.querySelector('#cx-value').textContent=name;
  editor.querySelectorAll('[data-color-theme]').forEach((el,i)=>check(el,i===p.theme));
  editor.querySelectorAll('[data-accent]').forEach((el,i)=>{
    el.style.setProperty('--c', i ? accents[i-1][dark?2:1] : (dark ? (p.theme===5?a:'#acdbff') : a));
    el.style.setProperty('--d', i ? 'var(--c)' : deep);
    check(el,i-1===p.accent);
  });
  editor.querySelectorAll('[data-tone]').forEach((el,i)=>check(el,i===p.tone));
  editor.querySelector('#cx-simple').checked=p.simple;
  const tip=editor.querySelector('#cx-note');
  tip.textContent=hc ? 'Yüksek karşıtlık açık. Seçtiğin renkleri görmek için Okuma ve ses bölümünden kapatabilirsin.' :
    dark && p.theme!==5 ? 'Koyu ekran açık. Seçilen temanın koyu renkleri gösteriliyor.' : '';
  tip.hidden=!tip.textContent;
}
const tick = '<span class="cx-check" hidden>'+ic('check',16)+'</span>';
function attachBar(opener) {
  bar = document.createElement('section');
  bar.className='cx-bar';
  bar.setAttribute('aria-label','Giriş ekranı renk teması');
  bar.innerHTML=`<div class="cx-label"><small>Renk teması</small><strong></strong></div>
    <div class="cx-dots">${presets.map(([name,bg,,, , ,deep],i)=>`<button type="button" data-quick-color="${i}" class="cx-dot" style="--c:${bg};--d:${deep}" title="${name}" aria-label="${name}">${tick}</button>`).join('')}</div>
    <button type="button" class="cx-customize" aria-haspopup="dialog">${ic('palette')}Özelleştir</button>`;
  document.getElementById('people').after(bar);
  bar.querySelector('.cx-customize').onclick=()=>opener.click();
  bar.querySelectorAll('[data-quick-color]').forEach((button,i)=>button.onclick=()=>{
    try{localStorage.removeItem('denk-colors-v1:parent')}catch{}
    store({...saved,theme:i});paint();
  });
}
export function mountColors(dialog, reading, mountProfile) {
  editor=dialog;
  const opener=document.getElementById('a11y-open');
  if(!login)opener.disabled=true;
  scenery=document.createElement('div');
  scenery.id='cx-scenery';
  scenery.setAttribute('aria-hidden','true');
  body.prepend(scenery);
  if(login)attachBar(opener);
  const form=dialog.querySelector('form');
  const header=form.querySelector('header');
  const footer=form.querySelector('.dialog-foot');
  const reset=footer.querySelector('[data-reset]');
  const save=footer.querySelector('.btn-primary');
  form.querySelector('#a11y-title').textContent='Ayarlar';
  header.querySelector('button').type='button';
  header.querySelector('button').onclick=()=>dialog.close();
  const readingPanel=document.createElement('div');
  readingPanel.id='cx-reading';
  for(const child of [...form.children])if(child!==header && child!==footer)readingPanel.append(child);
  dialog.id='cx-settings';
  const nav=document.createElement('div');
  nav.className='cx-tabs';
  nav.setAttribute('role','group');
  nav.setAttribute('aria-label','Ayar bölümleri');
  nav.innerHTML=`<button type="button" aria-controls="cx-colors">${ic('palette',19)}Renk teması</button>
    <button type="button" aria-controls="cx-reading">${ic('text',19)}Okuma ve ses</button>`;
  const section=document.createElement('div');
  section.id='cx-colors';
  section.innerHTML=`<div class="cx-owner"><strong id="cx-owner"></strong><span id="cx-value" aria-live="polite"></span></div>
    <p class="cx-tip" id="cx-note" hidden></p>
    <div class="cx-grid" role="group" aria-label="Renk temaları">${presets.map(([n,b,e],i)=>`
    <button type="button" data-color-theme="${i}" class="cx-tile">
      <span class="cx-mini" style="background:linear-gradient(${b},${e})">${landscape(i)}</span>${n}${tick}
    </button>`).join('')}</div>
    <fieldset><legend>Düğme rengi</legend><div class="cx-dots">${['Temaya uy',...accents.map(a=>a[0])].map((n,i)=>`<button type="button" data-accent="${i-1}" class="cx-dot" title="${n}" aria-label="${n}">${tick}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Renk yoğunluğu</legend><div class="cx-tones">${['Yumuşak','Dengeli','Canlı'].map((n,i)=>`<button type="button" data-tone="${i}">${n}</button>`).join('')}</div></fieldset>
    <label class="switch-row"><span class="lbl">Sade arka plan<small>Arka plandaki çizimleri gizler.</small></span>
    <input class="switch" id="cx-simple" type="checkbox" role="switch"></label>
    <p class="cx-storage" role="status">${login?'Bu tercih yalnızca giriş ekranını değiştirir. Her öğrenci kendi panelinden renklerini seçebilir.':'Görünümün yükleniyor…'}</p>
    <button type="button" class="cx-reset">${ic('undo',18)}Renkleri sıfırla</button>`;
  header.after(nav,section,readingPanel);
  reset.textContent='Okuma ayarlarını sıfırla';
  reset.onclick=reading.reset;
  readingPanel.append(reset);
  save.innerHTML=ic('check',19)+' Kaydet';
  const cancel=document.createElement('button');
  cancel.type='button';
  cancel.className='btn btn-quiet';
  cancel.textContent='Vazgeç';
  cancel.onclick=()=>{if(!profile?.back())dialog.close()};
  footer.prepend(cancel);
  const profile=mountProfile?.({nav,readingPanel,opener,save,cancel,reading});
  const tabs=[...nav.querySelectorAll('button')];
  function tab(i){
    tabs.forEach((b,j)=>check(b,i===j));
    section.hidden=i!==0;readingPanel.hidden=i!==1;profile?.show(i===2);
  }
  tabs.forEach((btn,i)=>btn.onclick=()=>tab(i));
  section.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button || !preview) return;
    if(button.matches('.cx-reset')){preview=defaults();Object.keys(preview).forEach(k=>touched.add(k))}
    for (const prop of ['colorTheme','accent','tone']) {
      if (prop in button.dataset) {
        const k=prop==='colorTheme'?'theme':prop;
        touched.add(k);
        preview[k]=Number(button.dataset[prop]);
      }
    }
    paint();
  });
  section.querySelector('#cx-simple').onchange=e=>{
    e.stopPropagation();
    touched.add('simple');
    preview.simple=e.target.checked;
    paint();
  };
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!preview)return;
    if(profile && !profile.submit())return;
    if(login || touched.size)store(preview);
    preview=null;
    reading.save();
    dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(preview){preview=null;reading.cancel();paint();}
    profile?.reset();
  });
  document.addEventListener('es:prefs',paint);
  window.addEventListener('storage',e=>{
    if(key && e.key===key){applyColors(read());}
    if(e.key==='denk-theme')paint();
  });
  paint();
  return {
    begin() {profile?.reset();touched.clear();preview={...saved};tab(0);paint();section.scrollTop=readingPanel.scrollTop=0;},
    focus() {tabs[0].focus({preventScroll:true});}
  };
}
