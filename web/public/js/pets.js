// Maskot seçimi, tema ve hareket tercihinden bağımsızdır.
const animals = [
  ['Pati','Kızıl panda','#fce4d7','Pati’ye selam ver','M17 30C-8 15 4 1 13 6L17 10L21 6C30 1 42 15 17 30Z','#ff795c'],
  ['Pof','Tavşan','#efe8ff','Pof’u zıplat','M17 1L22 11L33 13L25 21L27 32L17 27L7 32L9 21L1 13L12 11Z','#ffcc31'],
  ['Bilge','Baykuş','#fff0c7','Bilge’yi uçur','M2 6Q9 3 16 9V30Q10 24 2 26ZM32 6Q25 3 18 9V30Q24 24 32 26Z','#33c8b1'],
  ['Tosbi','Kaplumbağa','#e3f4d8','Tosbi’yle yürü','M3 30Q-1 5 31 3Q32 32 7 31L22 13Z','#7fd464'],
  ['Buz','Penguen','#dff1ff','Buz’la dans et','M15 2H19V14L29 8L31 12L21 17L31 22L29 26L19 20V32H15V20L5 26L3 22L13 17L3 12L5 8L15 14Z','#75cfff'],
  ['Bal','Ayıcık','#fee4e8','Bal’la çiz','M4 30L6 21L22 5L29 12L13 28ZM24 3L27 0L34 7L31 10Z','#ffaa29']
].map(([name,kind,bg,action,path,color])=>({name,kind,bg,action,path,color,id:name.toLowerCase(),src:'/img/pets/'+name.toLowerCase()+'.webp'}));

let storageKey, selected = -1, picker, repaint, setPaused, themed, paused, blocked;
const launcher = document.getElementById('pet-open');
const current = () => animals[selected] || animals[0];
const read = value => animals.findIndex(p => p.id === value);
export function petImage(className) {
  return `<img class="${className}" data-pet-img src="${current().src}" alt="" width="512" height="512" decoding="async">`;
}
export function applyPet(value) { selected=read(value); }
export function initPets(id, onChange, onMotion) {
  if (!launcher) return;
  const key = id ? 'denk-pet-v1:' + id : '';
  if (key === storageKey) return;
  storageKey = key;
  selected = -1;
  try { if (key) selected = read(localStorage.getItem(key)); } catch {}
  repaint = onChange;
  setPaused = onMotion;
  launcher.disabled = false;
  launcher.onclick = show;
}
window.addEventListener('storage', e => {
  if (storageKey && e.key === storageKey) {
    selected = read(e.newValue);
    repaint();
  }
});
function show() {
  if (!picker) {
    picker = document.createElement('dialog');
    picker.id = 'pet-picker';
    picker.setAttribute('aria-labelledby','pet-title');
    picker.innerHTML = `<div class="skin-head"><h2 id="pet-title">Maskotunu seç</h2>
      <button class="skin-close" type="button" aria-label="Kapat">×</button></div>
      <div class="skin-grid">${animals.map(p => `
        <button type="button" class="skin-option pet-option" data-pick="${p.id}" style="--pet-bg:${p.bg}">
          <span class="skin-thumb"><img loading="lazy" width="512" height="512" alt="" src="${p.src}"></span>
          <span class="skin-name">${p.name}</span><span class="pet-kind">${p.kind}</span>
          <span class="skin-check" aria-hidden="true">✓</span>
        </button>`).join('')}</div>
      <div class="pet-controls"><label class="skin-motion"><input type="checkbox"><span></span></label>
      <button class="pet-reset" type="button" data-pick="auto">Temanın karakterini kullan</button></div>`;
    document.body.append(picker);
    picker.querySelector('.skin-close').onclick=()=>picker.close();
    picker.querySelector('input').onchange=e=>setPaused(!e.target.checked);
    picker.onclick = e => {
      const btn = e.target.closest('[data-pick]');
      if (btn) {
        selected = read(btn.dataset.pick);
        document.dispatchEvent(new CustomEvent('denk:style',{detail:{pet:btn.dataset.pick}}));
        try {
          if (storageKey) localStorage.setItem(storageKey, btn.dataset.pick);
        } catch {}
        picker.close();
        repaint();
        document.querySelector('button.pet-scene')?.click();
      } else if (e.target === picker) {
        const r = picker.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) picker.close();
      }
    };
  }
  updatePicker();
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus();
}
function updatePicker() {
  if (!picker) return;
  const choice = selected < 0 && themed ? 'auto' : current().id;
  picker.querySelectorAll('[data-pick]').forEach(btn=>btn.setAttribute('aria-pressed',String(choice===btn.dataset.pick)));
  const reset = picker.querySelector('.pet-reset');
  reset.hidden = !themed && selected < 0;
  reset.textContent = themed ? 'Temanın karakterini kullan' : 'Maskotu temaya göre seç';
  const input=picker.querySelector('input');
  input.checked = !paused && !blocked;
  input.disabled = blocked;
  picker.querySelector('.skin-motion span').textContent = blocked ?
    'Hareketler erişilebilirlik ayarlarında kapalı' : 'Karakterler hareket etsin';
}
export function syncPets(theme, pause, block) {
  if (!launcher) return;
  themed = theme >= 0;
  paused = pause;
  blocked = block;
  const pet = current();
  document.body.dataset.pet = pet.id;
  launcher.toggleAttribute('data-auto',themed && selected < 0);
  launcher.title = 'Maskot seç · ' + (themed && selected < 0 ? 'Tema karakteri' : pet.name);
  document.querySelectorAll('#pet-open img, [data-pet-img]').forEach(img => {
    if (img.getAttribute('src') !== pet.src) img.src = pet.src;
  });
  updatePicker();
}
const icon = pet => `<path d="${pet.path}" fill="${pet.color}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>`;
const mark = shape => `<svg viewBox="0 0 34 34" aria-hidden="true">${shape}</svg>`;
// Animasyon bitince CSS'teki sakin hareket aynı noktadan devam eder.
function play(scene, pet) {
  if (paused || blocked || !scene.animate) return;
  const sprite = scene.querySelector('.pet-body');
  const particle = scene.querySelector('.pet-burst');
  scene.getAnimations?.({subtree:true}).forEach(a => {if (a.id==='pet-action') a.cancel()});
  const frames = {
    pati: [[0,0,0],[-3,-3,-9],[3,-2,8],[-2,-2,-6],[1,-1,4],[0,0,0]],
    pof: [[0,0,0],[-1,-10,-4],[-2,-14,-3],[-3,-10,0],[-4,0,3],[-3,-6,5],[-2,-8,4],[-1,-6,3],[0,0,0]],
    bilge: [[0,0,0],[3,-7,6],[1,-11,1],[-4,-9,-7],[-3,-5,-4],[0,0,0]],
    tosbi: [[0,0,0],[4,-3,6],[8,0,0],[4,-3,-6],[0,0,0],[-4,-3,-6],[-8,0,0],[-4,-3,6],[0,0,0]],
    buz: [[0,0,0],[-6,-2,-12],[0,-6,0],[6,-2,12],[0,0,0],[-5,-2,-10],[4,-2,9],[0,0,0]],
    bal: [[0,0,0],[3,-3,8],[-3,-5,-6],[5,-7,10],[-3,-5,-4],[4,-2,7],[0,0,0]]
  };
  sprite.animate(frames[pet.id].map(([x,y,r])=>({transform:`translate(${x}%,${y}%) rotate(${r}deg)`})),
    {id:'pet-action',duration:pet.id==='tosbi'?1600:1200,easing:'ease-in-out'});
  particle.innerHTML=Array.from({length:7},()=>mark(icon(pet))).join('');
  [...particle.children].forEach((el,i)=>{
    const angle=(i+1)*Math.PI/8, x=Math.cos(angle)*57, y=Math.sin(angle)*49;
    el.animate([
      {transform:'scale(.2)',opacity:0},
      {transform:`translate(${x*.74}cqw,${-y*.89}cqw) rotate(${x}deg)`,opacity:1,offset:.45},
      {transform:`translate(${x}cqw,${-y+7}cqw) rotate(${x*2}deg) scale(.55)`,opacity:0}
    ],{id:'pet-action',duration:940,delay:i*55,easing:'ease-out'});
  });
}
export function petScene(hero, theme, still, token) {
  if (themed && selected < 0) return false;
  const pet = current();
  const scene = document.createElement(still?'div':'button');
  scene.className = 'skin-scene pet-scene';
  const accent = token || icon(pet);
  scene.innerHTML = `<span class="pet-stage" aria-hidden="true">
    <span class="pet-accents">${mark(accent).repeat(3)}</span>
    <span class="pet-shadow"></span><span class="pet-body">${petImage('pet-photo')}</span>
    <span class="pet-burst"></span></span>`;
  if (!still) {
    scene.type='button';
    scene.setAttribute('aria-label',pet.action);
    scene.insertAdjacentHTML('beforeend',`<span class="skin-cue">${mark(icon(pet))}${pet.action}</span>`);
    scene.onclick=()=>play(scene,pet);
  } else {
    scene.setAttribute('role','img');
    scene.setAttribute('aria-label',pet.name+' · '+pet.kind);
  }
  hero.append(scene);
  return true;
}
