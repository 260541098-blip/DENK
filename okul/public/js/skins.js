import { applyPet, initPets, syncPets, petScene, petImage } from './pets.js';
import { themes, tokens } from './skin-art.js';

const keys = ['forest', 'space', 'sketch', 'ocean', 'pixel'];
const titles = ['Orman', 'Yörünge', 'Çizim defteri', 'Okyanus', 'Piksel'];
const cues = ['Fidanı büyüt', 'Yörüngeye çık', 'Çiçek çiz', 'Baloncuk çıkar', 'Yıldızı yakala'];
const variants = ['Tilki ve filiz', 'Küçük astronot', 'Çizer kalem', 'Meraklı ahtapot', 'Piksel kuşu'];
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const motionBlocked = () => document.documentElement.dataset.saver==='on'||reduced?.matches || document.documentElement.classList.contains('calm');
const open = document.getElementById('skin-open');
const all = selector => document.querySelectorAll(selector);
let key, theme = -1, paused = false, dialog;
export function applyDesign(value) {
  paused=value.paused;
  theme=keys.indexOf(value.name);
  applyPet(value.pet);
  paintHome();
}
function save(field='paused') {
  document.dispatchEvent(new CustomEvent('denk:style',{detail:field==='name'?{name:keys[theme]||'classic'}:{paused}}));
  if (!key) return;
  try { localStorage.setItem(key, JSON.stringify({name: keys[theme] || 'classic', paused})); } catch {}
}
export function initSkins(id) {
  const next = id ? 'denk-skin-v1:' + id : '';
  if (key === next || !open) return;
  key = next;
  let pref;
  try { if (key) pref = JSON.parse(localStorage.getItem(key)); } catch {}
  paused = pref?.paused === true;
  theme = keys.indexOf(pref?.name);
  initPets(id, paintHome, value => {
    paused = value;
    save();
    paintHome();
  });
  open.disabled = false;
  open.onclick = showPicker;
  paintHome();
}

// Önizleme ve ödev kartındaki renk geçişlerinin kimlikleri birbirinden bağımsız.
function picture(i, prefix) {
  const body = themes[i]().replace(/(id="|url\(#)/g, '$1' + prefix + '-');
  return '<svg aria-hidden="true" viewBox="0 0 400 360">' + body + '</svg>';
}
function showPicker() {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'skin-picker';
    dialog.setAttribute('aria-labelledby', 'skin-title');
    dialog.innerHTML = `<div class="skin-head"><h2 id="skin-title">Ödev kartını seç</h2>
      <button type="button" aria-label="Kapat" class="skin-close">×</button></div>
      <div class="skin-grid">${['Klasik Denk', ...titles].map((label,n) => `
        <button type="button" class="skin-option" data-design="${keys[n-1] || 'classic'}">
          <span class="skin-thumb">${n ? picture(n-1, 'sample'+n) : petImage('classic-sample')}</span>
          <span class="skin-name">${label}</span><span aria-hidden="true" class="skin-check">✓</span>
        </button>`).join('')}</div>
      <label class="skin-motion"><input type="checkbox"><span></span></label>`;
    document.body.append(dialog);
    dialog.querySelector('.skin-close').onclick = () => dialog.close();
    dialog.onclick = event => {
      const button = event.target.closest('.skin-option');
      if (button) {
        theme = keys.indexOf(button.dataset.design);
        save('name');
        dialog.close();
        paintHome();
      } else if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
      }
    };
    dialog.querySelector('input').onchange = e => {
      paused = !e.target.checked;
      save();
      paintHome();
    };
  }
  dialog.querySelectorAll('.skin-option').forEach((el,i) => el.setAttribute('aria-pressed',String(i === theme+1)));
  syncMotion();
  dialog.showModal();
  dialog.querySelector('[aria-pressed=true]').focus();
}
function syncMotion() {
  if (!dialog) return;
  const input = dialog.querySelector('input');
  input.disabled = !!motionBlocked();
  input.checked = !paused && !input.disabled;
  dialog.querySelector('.skin-motion span').textContent = input.disabled ?
    'Hareketler erişilebilirlik ayarlarında kapalı' : 'Karakterler hareket etsin';
}
export function paintHome() {
  const body = document.body;
  body.toggleAttribute('data-skin-paused', paused);
  if (theme < 0) delete body.dataset.skin;
  else body.dataset.skin = keys[theme];
  open.title = 'Ödev kartı seç · ' + (titles[theme] || 'Klasik Denk');
  if (dialog?.open) {
    dialog.querySelectorAll('.skin-option').forEach((el,i) => el.setAttribute('aria-pressed', String(i === theme+1)));
    syncMotion();
  }
  syncPets(theme, paused, !!motionBlocked());
  const hero = document.querySelector('#stage .next-up');
  if (!hero) return;
  hero.querySelector('.skin-scene')?.remove();
  const still = paused || motionBlocked();
  all('#stage .shelf-row i svg').forEach(el => reactions.get(el)?.cancel());
  all('#stage .shelf-row i:not(.slot)').forEach(el => {
    el.innerHTML = theme < 0 ? '' : '<svg viewBox="0 0 34 34">' + tokens[theme] + '</svg>';
  });
  if (petScene(hero, theme, still, tokens[theme])) return;
  if (theme < 0) return;
  const scene = document.createElement(still ? 'div' : 'button');
  scene.className = 'skin-scene';
  scene.innerHTML = picture(theme,'hero');
  if (!still) {
    scene.type = 'button';
    scene.setAttribute('aria-label', cues[theme] + ' · ' + variants[theme]);
    scene.insertAdjacentHTML('beforeend', `<span class="skin-cue"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M9 12V4a2 2 0 0 1 4 0v5l6 2q2 1 1 5l-1 5H9l-6-7q-1-3 2-3l4 3Z"/></svg>${cues[theme]}</span>`);
    scene.onclick = react;
  } else scene.setAttribute('aria-hidden','true');
  hero.append(scene);
}
function refreshMotion() {
  syncMotion();
  if (key !== undefined) paintHome();
}
reduced?.addEventListener?.('change', refreshMotion);
document.addEventListener('es:prefs', refreshMotion);
window.addEventListener('storage', e => {
  if (key && e.key === key) {
    const id = key.slice('denk-skin-v1:'.length);
    key = undefined;
    initSkins(id);
  }
});
// Sadece önceki dokunma tepkisini iptal et. CSS göz kırpma ve süzülmeyi sürdürür.
const reactions = new WeakMap();
function animate(el,k,d,opt={}){
 if(!el?.animate)return
 reactions.get(el)?.cancel()
 reactions.set(el, el.animate(k,{duration:d,easing:'cubic-bezier(.2,.68,.3,1)',...opt}))
}
function move(key,frames,d=850,origin='50% 50%',opts={}){
 all('.skin-scene .'+key).forEach((e,i)=>{
  e.style.transformOrigin=origin
  animate(e,{transform:frames},d,{delay:opts.gap?opts.gap*i:0,easing:'ease-in-out',...opts})
 })
}
function react(){
 const nil='none'
 all('.skin-scene .twinkle').forEach((e,i)=>animate(e,{transform:['scale(1)','scale(.3)','scale(1.6)','scale(1)'],opacity:[1,.3,1,1]},860,{delay:i*25}))
 move('eyes',[nil,'scaleY(.06)',nil],195)
 if(theme===0){
 move('plant',[nil,'scale(.75)','scale(1.45)','scale(1.36)','scale(1.36)',nil],2000,'50% 100%')
 move('fox',[nil,'rotate(-8deg)','rotate(6deg)',nil],1400,'50% 95%')
 move('tail',[nil,'rotate(15deg)','rotate(-8deg)','rotate(11deg)',nil],1350,'12% 88%')
 move('flutter',[nil,'translate(-21px,28px) rotate(-24deg)','translate(28px,38px) rotate(20deg)',nil],1900)
 }else if(theme===1){
 move('astro',[nil,'translateY(-18px) rotate(14deg)','translate(-10px,6px) rotate(-9deg)',nil],1770)
 move('wave',[nil,'rotate(34deg)','rotate(-18deg)','rotate(33deg)',nil],1340,'10% 90%')
 move('comet',[nil,'translate(-239px,153px) scale(.01)','translate(41px,-36px) scale(.01)',nil],1760)
 move('planet',[nil,'rotate(36deg)',nil],1450)
 }else if(theme===2){
 all('.skin-scene .draw path[stroke]').forEach((p,i)=>{if(!p.getTotalLength)return;let len=p.getTotalLength();animate(p,{strokeDasharray:[len+' '+len,len+' '+len],strokeDashoffset:[len,0]},i===0?650:460,{delay:i===0?0:360+i*64,fill:'backwards'})})
 move('draw',[nil,'scale(.84)',nil],1200,'50% 100%')
 move('pencil',[nil,'translate(-13px,18px) rotate(-11deg)','translate(14px,-8px) rotate(7deg)','rotate(-4deg)',nil],1280,'50% 95%')
 }else if(theme===3){
 move('tentacle',[nil,'rotate(-14deg)','rotate(9deg)',nil],1100,'10% 30%',{gap:54})
 move('octo',[nil,'translateY(13px) scale(1.05,.91)','translateY(-16px) scale(.98,1.05)',nil],1210)
 move('fish',[nil,'translate(55px,19px) rotate(-12deg)',nil],1500)
 all('.skin-scene .bubble').forEach((e,i)=>animate(e,{transform:['none','translate(15px,-90px) scale(1.3)','translate(-10px,-185px) scale(.1)'],opacity:[1,1,0]},1100,{delay:i*68}))
 }else{
 move('bird',[nil,'scale(1.08,.87)','translateY(-57px)','translateY(-57px)','scale(1.14,.9)',nil],1020,'50% 100%',{easing:'steps(9,end)'})
 move('reward',[nil,nil,'translateY(-12px) scale(1.24)','scale(.01)','scale(.01)',nil],1390,'50% 50%',{easing:'steps(6,end)'})
 move('scarf',[nil,'rotate(16deg)','rotate(-18deg)',nil],900,'100% 50%')
 }
 all('#stage .shelf-row i svg').forEach((el,i)=>animate(el,{transform:['none','translateY(-8px) rotate(10deg)','none']},510,{delay:200+i*80}))
}
