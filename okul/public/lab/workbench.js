import {reader as deneySesi} from '/js/speech.js';
// Denk · Sanal Laboratuvar — ortak 3B motor (yerel three.js, %100 çevrimdışı)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function start(KUR){
const META = JSON.parse(document.getElementById('lab-meta').textContent);
const $ = id => document.getElementById(id);
const kutu = $('sahne');
kutu.appendChild($('inset'));
const modelCanvas = document.createElement('canvas');
const modelContext = modelCanvas.getContext('webgl2', {antialias:true});
if (!modelContext) {
  $('help-open').hidden=true
  $('baslik').textContent = $('bslBaslik').textContent = META.baslik;
  $('bslAmac').textContent = '3B sahne açılamadı. Sesli metin için rehberli deneyi aç.';
  $('baslaBtn').hidden = true;
  $('bslYardim').hidden = true;
  document.querySelector('.ust-araclar').hidden = true;
  document.querySelector('aside').hidden = true;
  $('yukleniyor').remove();
  $('baslangic').querySelector('a').focus();
} else {
const renderer = new THREE.WebGLRenderer({canvas:modelCanvas, context:modelContext, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
kutu.appendChild(renderer.domElement);
const etiketR = new CSS2DRenderer(); etiketR.domElement.className = 'etiket-katman'; kutu.appendChild(etiketR.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 900);
const controls = new OrbitControls(camera, etiketR.domElement);
controls.enableDamping = false; controls.enableRotate = false; controls.enablePan = false; controls.minDistance = 2; controls.maxDistance = 45; controls.maxPolarAngle = Math.PI * 0.48;


const W = { THREE, RoundedBoxGeometry, CSS2DObject, scene, camera, controls, renderer, meta: META };
window.W = W;
W.grup = new THREE.Group(); scene.add(W.grup);
W.azalt = () => document.body.classList.contains('hareket-az')
  || document.documentElement.classList.contains('calm')
  || matchMedia('(prefers-reduced-motion: reduce)').matches;
W.DOKU_KOK = '';

// ---------- ekran okuyucu yardımcısı ----------
function duyur(metin) {
  const el = $('ekranOkuyucu');
  if (!el || !metin) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = metin; });
}

// ---------- yardımcılar ----------
W.rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20260);
W.doku = (w, h, fn, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (!o.veri) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.tekrar) { t.wrapS = t.wrapT = o.ayna ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(...o.tekrar); } return t; };
W.gurultu = (w = 256, h = 256, olcek = 1, tekrar = [4, 4]) => W.doku(w, h, (c, w, h) => { const im = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 128 + (W.rnd() - .5) * 255 * olcek; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); }, { veri: true, tekrar });
W.ahsap = (renk = '#8a6234', tekrar = [2, 1]) => W.doku(1024, 512, (c, w, h) => { c.fillStyle = renk; c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { const y = W.rnd() * h; c.strokeStyle = `rgba(${W.rnd() < .5 ? '42,24,10' : '232,196,148'},${.05 + W.rnd() * .12})`; c.lineWidth = 1 + W.rnd() * 4; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / 90 + i) * 6 + Math.sin(x / 23) * 1.5); c.stroke(); } }, { tekrar, ayna: true });
W.yazi = (metin, o = {}) => W.doku(o.w || 256, o.h || 256, (c, w, h) => { if (o.arka) { c.fillStyle = o.arka; c.fillRect(0, 0, w, h); } c.fillStyle = o.renk || '#2a2118'; c.font = `${o.kalin === false ? '' : 'bold'} ${o.boyut || 120}px ${o.yazi || '"Lexend", system-ui, sans-serif'}`; c.textAlign = 'center'; c.textBaseline = 'middle'; (Array.isArray(metin) ? metin : [metin]).forEach((m, i, a) => c.fillText(m, w / 2, h / 2 + (i - (a.length - 1) / 2) * (o.satir || (o.boyut || 120) * 1.15))); });
// Tamamen çevrimdışı: dış CDN doku isteği yapılmaz; yüksek kaliteli yerel yordamsal dokular kullanılır.
W.dokuYukle = () => {};
W.golge = (o, c = true, r = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = c; m.receiveShadow = r; } }); return o; };
W.ekle = (...o) => { W.grup.add(...o); return o[0]; };
W.mat = (renk, o = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: .5, ...o });
W.fmt = (x, b = 1) => Number(x).toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b });

// ---------- sahne hazırları ----------
W.laboratuvarKur = (o = {}) => {
  const koyu = document.documentElement.classList.contains('dark') && !document.documentElement.classList.contains('hc');
  scene.background = new THREE.Color(koyu ? '#1e2530' : (o.arka || document.body.style.getPropertyValue('--cx-card') || '#e8dfd0'));
  const source=new RoomEnvironment(),filter=new THREE.PMREMGenerator(renderer)
  scene.environment=filter.fromScene(source,.04).texture
  filter.dispose()
  source.dispose?.()
  const gun = new THREE.DirectionalLight('#fff6ea', o.isik ?? 2.3); gun.position.set(5, 11, 7); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  Object.assign(gun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 40 }); gun.shadow.bias = -0.0003; gun.shadow.normalBias = 0.02;
  scene.add(gun, new THREE.HemisphereLight('#fffaf0', '#8f7d67', .4));
  W.gunes = gun;
  const ust = o.zemin === 'ahsap'
    ? W.mat('#ffffff', { map: W.ahsap(o.ahsapRenk || '#a07242', [2, 1]), roughness: .52 })
    : new THREE.MeshPhysicalMaterial({ color: o.tezgah || '#3a3027', roughness: .42, clearcoat: .45, clearcoatRoughness: .35, bumpMap: W.gurultu(256, 256, .22, [6, 3]), bumpScale: .35 });
  const tezgah = new THREE.Mesh(new RoundedBoxGeometry(24, .5, 13, 4, .12), ust); tezgah.position.y = -.25; tezgah.receiveShadow = true; scene.add(tezgah);
  const fayans = W.doku(512, 512, (c, w, h) => {
    c.fillStyle = koyu ? '#232c38' : '#f4ecde';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = koyu ? '#334052' : '#ded1bc';
    c.lineWidth = 6;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); }
  }, { tekrar: [8, 3] });
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), W.mat('#ffffff', { map: fayans, roughness: .75 })); duvar.position.set(0, 10, -7); duvar.receiveShadow = true; scene.add(duvar);
  return tezgah;
};

W.uzayKur = () => {
  scene.background = new THREE.Color('#09101a'); controls.maxPolarAngle = Math.PI;
  const n = 3600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = W.rnd() * 2 - 1, a = W.rnd() * Math.PI * 2, r = 300 + W.rnd() * 60, s = Math.sqrt(1 - u * u); pos.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fbf7ef', size: 1.35, sizeAttenuation: false, transparent: true, opacity: .85 })));
};

W.gunesYap = (r = 2, parilti = 14) => {
  const p = W.doku(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,244,210,1)'); g.addColorStop(.22, 'rgba(245,198,90,.6)'); g.addColorStop(1, 'rgba(240,160,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: '#fff3cf' })));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: p, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(parilti); g.add(s); return g;
};

W.dunyaYap = (r = 1) => {
  const g = new THREE.Group();
  const yedek = W.doku(1024, 512, (c, w, h) => {
    c.fillStyle = '#255c99'; c.fillRect(0, 0, w, h);
    // Kıta kütleleri (yerel, çevrimdışı)
    const kitalar = [
      // Kuzey Amerika
      [210, 155, 105, 62, -.25, '#4b8352'], [265, 225, 42, 28, .2, '#69995a'],
      // Güney Amerika
      [300, 320, 48, 86, .15, '#4c864e'], [312, 340, 22, 42, .1, '#8d9b5e'],
      // Avrupa + Anadolu
      [535, 145, 65, 36, -.1, '#588c52'], [595, 182, 32, 16, .05, '#7e9956'],
      // Afrika
      [555, 270, 74, 92, -.05, '#b89b63'], [565, 290, 52, 55, .1, '#54864b'],
      // Asya
      [715, 165, 145, 76, .08, '#5a8b51'], [745, 200, 75, 38, -.1, '#a9935f'], [695, 235, 38, 42, .2, '#4d7f4b'],
      // Avustralya
      [840, 345, 58, 38, -.12, '#be8c54'],
      // Grönland
      [385, 80, 44, 24, -.2, '#dfe8ee']
    ];
    for (const [x, y, rx, ry, rot, col] of kitalar) {
      c.fillStyle = col;
      c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
    }
    for (let k = 0; k < 45; k++) {
      c.fillStyle = W.rnd() < .6 ? 'rgba(65,120,72,.35)' : 'rgba(176,144,92,.3)';
      c.beginPath(); c.ellipse(W.rnd() * w, h * (.15 + W.rnd() * .7), 8 + W.rnd() * 28, 6 + W.rnd() * 18, W.rnd() * 3, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#edf3f8'; c.fillRect(0, 0, w, h * .065); c.fillRect(0, h * .935, w, h * .065);
  });
  const m = new THREE.MeshStandardMaterial({ map: yedek, roughness: .78, metalness: 0 });
  const kure = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), m); g.add(kure);
  const bulutDoku = W.doku(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      c.fillStyle = `rgba(255,255,255,${.12 + W.rnd() * .25})`;
      c.beginPath(); c.ellipse(W.rnd() * w, h * (.12 + W.rnd() * .76), 14 + W.rnd() * 44, 5 + W.rnd() * 12, (W.rnd() - .5) * .4, 0, Math.PI * 2); c.fill();
    }
  });
  const bm = new THREE.MeshStandardMaterial({ map: bulutDoku, transparent: true, opacity: .65, depthWrite: false, color: '#ffffff' });
  const bulut = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 64, 48), bm); g.add(bulut);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 64, 48), new THREE.MeshBasicMaterial({ color: '#6ba8ee', transparent: true, opacity: .07, side: THREE.BackSide })));
  g.userData = { kure, bulut }; return g;
};

W.ayYap = (r = .4) => {
  const yedek = W.doku(1024, 512, (c, w, h) => {
    c.fillStyle = '#b4b1a8'; c.fillRect(0, 0, w, h);
    // Ay denizleri (maria)
    for (let i = 0; i < 16; i++) {
      c.fillStyle = 'rgba(112,110,104,.45)';
      c.beginPath(); c.ellipse(W.rnd() * w, h * (.18 + W.rnd() * .64), 30 + W.rnd() * 85, 22 + W.rnd() * 55, W.rnd() * 3, 0, Math.PI * 2); c.fill();
    }
    // Kraterler
    for (let i = 0; i < 420; i++) {
      const x = W.rnd() * w, y = W.rnd() * h, rr = 2 + Math.pow(W.rnd(), 3) * 28;
      c.fillStyle = 'rgba(72,70,66,.34)'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
      c.strokeStyle = 'rgba(232,228,220,.28)'; c.lineWidth = Math.max(1, rr * .12); c.beginPath(); c.arc(x, y, rr, 0, 7); c.stroke();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: yedek, bumpMap: yedek, bumpScale: .02, roughness: .94, metalness: 0 });
  return new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), m);
};

// ---------- animasyon ----------
let tweens = [], zamanlar = [], kareler = [];
const EASE = { io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), lin: t => t };
W.stopTween = target=>{tweens=tweens.filter(x=>x.hedef!==target)};
W.tw = (hedef, deger, sure = 1, gecikme = 0, e = 'io', bitti) => { if (W.azalt() || sure === 0) { Object.assign(hedef, deger); bitti && bitti(); return; } tweens.push({ hedef, deger, sure, t: -gecikme, e: EASE[e] || EASE.io, bitti }); };
W.zamanla = (sn, fn) => zamanlar.push({ t: sn, fn });
W.herKare = fn => { kareler.push(fn); return fn; };
W.kamera = (p, h, s = .6) => { W.stopTween(camera.position); W.stopTween(controls.target); if (W.azalt() || s === 0) { camera.position.set(...p); controls.target.set(...h); return; } W.tw(camera.position, { x: p[0], y: p[1], z: p[2] }, s); W.tw(controls.target, { x: h[0], y: h[1], z: h[2] }, s); };
W.gorunum = (ad, p, h) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.onclick = () => { rotateMode(false); W.kamera(p, h); }; $('gorunumler').appendChild(b); return b; };

// ---------- etiket ----------
const labels=new WeakMap();
W.etiket = (metin, konum, o = {}) => { const d = document.createElement('div'); d.className = 'etk ' + (o.sinif || ''); d.textContent = metin; const e = new CSS2DObject(d); if(o.tut||o.ebeveyn)labels.set(d,o.tut||o.ebeveyn); e.position.set(...konum); (o.ebeveyn || W.grup).add(e); let last=metin; e.yaz = t => { if(last!==t){last=t;d.textContent=t} }; e.sinif = s => { d.className = 'etk ' + s; }; return e; };

// ---------- inset (ikinci kamera) ----------
W.inset = null;
W.insetAc = (kam, baslik) => { W.inset = kam; $('inset').hidden = false; $('insetBaslik').textContent = baslik; };
W.insetGizle = v => $('inset').classList.toggle('kapali', v);

// ---------- sürükle ve tıkla ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const suruk = new Map(), tikla = new Map();
function isinAt(e) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); }
// Touch targets may be narrower than a fingertip, e.g. a wire or a thermometer.
W.ekran=v=>{
  const r=kutu.getBoundingClientRect(),q=v.clone().project(camera)
  return new THREE.Vector2(r.left+r.width*(q.x+1)/2,r.top+r.height*(1-q.y)/2)
}
W.izle=(obj,e,ref)=>{
  isinAt(e)
  const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),ref)
  const pos=ray.ray.intersectPlane(plane,new THREE.Vector3())
  if(!pos)return obj.getWorldPosition(new THREE.Vector3())
  obj.position.copy(obj.parent.worldToLocal(pos.clone()))
  return pos
}
// A label belongs to its handle even when it is offset from the mesh.
function labelHit(e){
  for(const d of etiketR.domElement.querySelectorAll('.etk[data-handle]')){
    if(d.style.visibility==='hidden')continue
    const r=d.getBoundingClientRect()
    if(!r.width||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)continue
    const owner=labels.get(d)
    const kok=kokBul(owner,suruk)||kokBul(owner,tikla)
    if(kok&&gorunur(kok))return {kok,nokta:kok.getWorldPosition(new THREE.Vector3()),tap:!suruk.has(kok)}
  }
}
function nearest(){
  const drag=vur(suruk), tap=vur(tikla)
  if(tap&&(!drag||tap.distance<drag.distance))return {...tap,tap:true}
  return drag
}
function pick(e){
  const exact=labelHit(e)||nearest()
  if(exact||controls.enableRotate)return exact
  const original=ndc.clone()
  let hit=null
  const radii=e.pointerType==='touch'?[6,12,19,24]:[4,9]
  const w=kutu.clientWidth,h=kutu.clientHeight
  for(const r of radii){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      ndc.set(original.x+2*r*Math.cos(a)/w,original.y+2*r*Math.sin(a)/h)
      ray.setFromCamera(ndc,camera)
      hit=nearest()
      if(hit)break
    }
    if(hit)break
  }
  ndc.copy(original)
  ray.setFromCamera(ndc,camera)
  return hit
}
let hideHandles
function showHandles(){
  clearTimeout(hideHandles)
  kutu.classList.add('show-handles')
  hideHandles=setTimeout(()=>kutu.classList.remove('show-handles'),1900)
}
const turn=document.createElement('button')
turn.type='button'
turn.id='rotateLab'
turn.setAttribute('aria-controls','sahne')
function rotateMode(on){
  controls.enableRotate=on
  turn.setAttribute('aria-pressed',String(on))
  turn.textContent=on?'Sabitle':'Kamera'
  turn.title=on?'Kamerayı sabitle':'Boş alanda sürükleyerek kamerayı döndür'
  kutu.classList.toggle('orbit',on)
  if($('deneyIpucu'))$('deneyIpucu').textContent=on?'Bakış açısını değiştirmek için boş alanı sürükle.':META.yardim
}
turn.onclick=()=>rotateMode(!controls.enableRotate)
function gorunur(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function kokBul(o, h) { while (o) { if (h.has(o)) return o; o = o.parent; } return null; }
function vur(h) { if (!h.size) return null; const s = ray.intersectObjects([...h.keys()], true); for (const x of s) { if (!gorunur(x.object) || x.object.userData.isinGecirir) continue; const k = kokBul(x.object, h); if (k) return { kok: k, nokta: x.point, distance:x.distance }; } return null; }
W.surukle = (obj, o = {}) => { suruk.set(obj, o); return obj; };
W.suruklemeBirak = obj => suruk.delete(obj);
W.tikla = (obj, fn) => { tikla.set(obj, fn); return obj; };
let aktif = null; const duz = new THREE.Plane(), nokta = new THREE.Vector3(), fark = new THREE.Vector3();
kutu.addEventListener('pointerdown', e => {
  if (aktif) {e.stopPropagation();return}
  if (e.button !== 0 || !e.isPrimary) return
  scene.updateMatrixWorld(true)
  isinAt(e);
  W.stopTween(camera.position); W.stopTween(controls.target)
  const s = pick(e);
  if(s&&controls.enableRotate)rotateMode(false)
  if(s?.tap){
    e.stopPropagation()
    tikla.get(s.kok)(s.kok,s.nokta,e)
    return
  }
  if (s) {
    let kok = s.kok, o = suruk.get(kok);
    const generated=!!o.uret
    if (o.uret) { kok = o.uret(s.nokta,e); if (!kok || !suruk.has(kok)) return; o = suruk.get(kok); }
    e.stopPropagation(); controls.enabled = false;
    const wp = kok.getWorldPosition(new THREE.Vector3()); const h = o.yukseklik ?? wp.y;
    duz.set(new THREE.Vector3(0, 1, 0), -h);
    if (ray.ray.intersectPlane(duz, nokta)) { fark.copy(wp).sub(nokta); fark.y = 0; } else fark.set(0, 0, 0);
    if (generated) fark.set(0, 0, 0);
    aktif = { kok, o, h, pointer:e.pointerId, x:e.clientX, y:e.clientY }; kutu.setPointerCapture(e.pointerId); kutu.style.cursor = 'grabbing';
    kutu.classList.remove('show-handles'); o.basla && o.basla(kok,e); return;
  }
  if(!controls.enableRotate)showHandles();
}, { capture: true });
kutu.addEventListener('pointermove', e => {
  isinAt(e);
  if (aktif) {
    if(e.pointerId!==aktif.pointer)return
    if(aktif.o.gesture){
      aktif.o.gesture(e.clientX-aktif.x,e.clientY-aktif.y,e)
      return
    }
    if (ray.ray.intersectPlane(duz, nokta)) { const p = nokta.clone().add(fark); p.y = aktif.h; if (aktif.o.sinirla) aktif.o.sinirla(p, aktif.kok,e); const yer = aktif.kok.parent.worldToLocal(p.clone()); aktif.kok.position.copy(yer); aktif.o.hareket && aktif.o.hareket(aktif.kok, p,e); }
    return;
  }
  if (e.pointerType === 'mouse') kutu.style.cursor = (vur(suruk) || vur(tikla) || labelHit(e)) ? 'grab' : '';
});
const birak = e => { if (!aktif||e.pointerId!==aktif.pointer) return; const a = aktif; aktif = null; controls.enabled = true; kutu.style.cursor = ''; try { kutu.releasePointerCapture(e.pointerId); } catch (_) { } a.o.birak && a.o.birak(a.kok, a.kok.getWorldPosition(new THREE.Vector3()),e); };
kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak); kutu.addEventListener('lostpointercapture',birak);

// ---------- panel ----------
let idSay = 0;
const kontrolKutu = $('kontroller');
W.bolum = (baslik) => { const s = document.createElement('div'); s.className = 'kontrol-grup'; if (baslik) { const h = document.createElement('h3'); h.textContent = baslik; s.appendChild(h); } kontrolKutu.appendChild(s); return s; };
W.dugme = (eb, metin, fn, o = {}) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (o.sinif || ''); b.textContent = metin; if (o.aria) b.setAttribute('aria-label', o.aria); b.onclick = fn; eb.appendChild(b); return b; };
W.anahtar = (eb, metin, fn, acik = false) => { const b = W.dugme(eb, metin, () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); fn(v); }); b.setAttribute('aria-pressed', acik); return b; };
W.kaydirici = (eb, { etiket, min, max, adim = 1, deger, birim = '', bicim, degisti }) => {
  const id = 'k' + (++idSay); const d = document.createElement('div'); d.className = 'kaydirici';
  d.innerHTML = `<label for="${id}"><span></span><output for="${id}"></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${adim}" value="${deger}">`;
  d.querySelector('span').textContent = etiket; const inp = d.querySelector('input'), out = d.querySelector('output');
  const yaz = () => { const met = (bicim ? bicim(+inp.value) : inp.value) + birim; out.textContent = met; inp.setAttribute('aria-valuetext', met); };
  inp.oninput = () => { yaz(); degisti && degisti(+inp.value); }; yaz(); eb.appendChild(d);
  return { el: inp, get deger() { return +inp.value; }, set deger(v) { inp.value = v; yaz(); } };
};
W.secim = (eb, secenekler, fn, varsayilan) => {
  const ds = secenekler.map(s => { const b = W.dugme(eb, s.ad, () => sec(s.deger, true)); b.dataset.deger = s.deger; return b; });
  const sec = (v, kul) => { ds.forEach(b => b.setAttribute('aria-pressed', b.dataset.deger == v)); if (kul) fn(v); };
  if (varsayilan !== undefined) sec(varsayilan, false); return { sec, dugmeler: ds };
};
W.soru = (eb, metin, secenekler, dogru, fn) => {
  const d = document.createElement('div'); d.className = 'soru'; const p = document.createElement('p'); p.textContent = metin; d.appendChild(p);
  const s = document.createElement('div'); s.className = 'secenekler'; d.appendChild(s); const g = document.createElement('div'); g.className = 'geri'; g.setAttribute('aria-live', 'polite'); d.appendChild(g);
  let bitti = false;
  secenekler.forEach((x, i) => { const b = W.dugme(s, x, () => { if (bitti) return; const ok = i === dogru; b.classList.add(ok ? 'dogru' : 'yanlis'); g.textContent = ok ? '✔ Doğru!' : '✘ Tekrar düşün.'; if (ok) { bitti = true; } fn && fn(ok, i); }, { sinif: 'kucuk' }); });
  eb.appendChild(d); return d;
};
const olcumKayitlari = [];
W.olcum = (etiket) => {
  $('olcumBlok').hidden = false;
  const dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = etiket; dd.textContent = '–';
  $('olcumler').append(dt, dd);
  const kayit = { etiket, deger: '–' };
  olcumKayitlari.push(kayit);
  return v => {
    if(kayit.deger===String(v))return
    dd.textContent=v
    kayit.deger=String(v)
    if(kayit.summary)kayit.summary.textContent=v
  };
};
W.grafik = (eb, o) => {
  const c = document.createElement('canvas'); c.className = 'grafik'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.aria || 'Grafik'); eb.appendChild(c);
  const seriler = [];
  const ciz = () => {
    const cs = getComputedStyle(document.documentElement);
    const cMuted = cs.getPropertyValue('--muted').trim() || '#6b5d4f';
    const cText = cs.getPropertyValue('--text').trim() || '#2a2118';
    const cBorder = cs.getPropertyValue('--border').trim() || '#e0d4bf';
    const cStrong = cs.getPropertyValue('--border-strong').trim() || '#9a8a74';
    const r = c.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio, 2); c.width = Math.max(200, r.width * dpr); c.height = Math.max(120, r.height * dpr);
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const w = c.width / dpr, h = c.height / dpr, sol = 42, alt = 26, ust = 10, sag = 10;
    x.clearRect(0, 0, w, h); x.font = '11px "Lexend", system-ui, sans-serif'; x.fillStyle = cMuted; x.strokeStyle = cBorder; x.lineWidth = 1;
    const xMax = Math.max(o.xMax, ...seriler.flatMap(s => s.n.map(p => p[0])));
    const X = v => sol + (v / xMax) * (w - sol - sag), Y = v => ust + (1 - (v - o.yMin) / (o.yMax - o.yMin)) * (h - ust - alt);
    (o.yIzgara || []).forEach(v => { x.beginPath(); x.moveTo(sol, Y(v)); x.lineTo(w - sag, Y(v)); x.stroke(); x.fillText(v + (o.yBirim || ''), 4, Y(v) + 4); });
    x.strokeStyle = cStrong; x.beginPath(); x.moveTo(sol, ust); x.lineTo(sol, h - alt); x.lineTo(w - sag, h - alt); x.stroke();
    x.fillText(o.xEtiket || '', w - sag - x.measureText(o.xEtiket || '').width, h - 6); x.fillText('0', sol - 4, h - alt + 13);
    seriler.forEach(s => { if (!s.n.length) return; x.strokeStyle = s.renk; x.lineWidth = s.kalin || 2.5; x.setLineDash(s.kesik ? [6, 4] : []); x.beginPath(); s.n.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.stroke(); x.setLineDash([]); });
    let ly = ust + 4; seriler.filter(s => s.ad).forEach(s => { x.fillStyle = s.renk; x.fillRect(sol + 8, ly, 14, 3); x.fillStyle = cText; x.fillText(s.ad, sol + 26, ly + 5); ly += 14; });
  };
  new ResizeObserver(ciz).observe(c);
  return { seri: (ad, renk, o2 = {}) => { const s = { ad, renk, n: [], ...o2 }; seriler.push(s); return { ekle: (a, b) => s.n.push([a, b]), s }; }, ciz, seriler, temizle: () => { seriler.length = 0; ciz(); } };
};

// ---------- görevler, bildirim, ses, defter ----------
let student=''
try{student=sessionStorage.getItem('es_student')||''}catch{}
async function saveMeasurement(button){
 const summary=META.baslik+' · '+olcumKayitlari.map(x=>x.etiket+' '+x.deger).join(' · ')
 W.not(summary)
 if(!student)return
 button.disabled=true
 try{
  if(student!==sessionStorage.getItem('es_student'))return
  const {selectLearner,offlinePost}=await import('/js/offline.js')
  if(document.querySelector('script[data-demo]')){
    await import('/bytes.js')
    await import('/denk-demo.js')
  }
  if(student!==sessionStorage.getItem('es_student'))return
  selectLearner(student)
  const r=await offlinePost('/api/student/lab/trial',{lab:location.pathname.split('/').pop().split('.')[0],summary},'Sanal deney ölçümü')
  W.bildir(r.queued?'Bağlantı gelince ölçüm kayıtlarına eklenecek.':r.status===201?'Ölçüm kayıtlarına eklendi.':'Ölçüm kayıtlarına gönderilemedi.',r.queued||r.status===201?'basari':'uyari')
 }catch{W.bildir('Ölçüm kayıtlarına gönderilemedi.','uyari')}
 finally{button.disabled=false}
}
const durum = {}; META.gorevler.forEach(g => durum[g.id] = false);
let sesAcik=true;
W.soyle = metin => {
  if(sesAcik)deneySesi.speak(metin,{lang:'tr',rate:META.konusma_hizi||1,
    onerror:()=>W.bildir('Ses açılamadı. Yönergeleri ekrandan takip edebilirsin.')});
};
W.bildir = (metin, tur = 'bilgi', sure = 4500) => {
  const d = document.createElement('div'); d.className = 'bildirim ' + tur; d.textContent = metin;
  $('bildirimler').appendChild(d);
  while ($('bildirimler').children.length > 3) $('bildirimler').firstChild.remove();
  setTimeout(() => d.remove(), sure);
};
W.not = metin => { const li = document.createElement('li'); li.textContent = metin; $('defter').appendChild(li); $('defter').scrollTop = 1e6; };
function gorevCiz() {
  const ol = $('gorevler'); ol.innerHTML = ''; let ilkAcik = true; let n = 0;
  META.gorevler.forEach((g, i) => {
    const li = document.createElement('li'); if (durum[g.id]) { li.className = 'tamam'; n++; } else if (ilkAcik) { li.className = 'aktif'; ilkAcik = false; }
    li.append(document.createTextNode(`${i + 1}. ${g.metin}`));
    if (g.ipucu && !durum[g.id]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ipucu-btn'; b.textContent = 'İpucu'; b.onclick = () => { if (!li.querySelector('.ipucu')) { const s = document.createElement('span'); s.className = 'ipucu'; s.textContent = '💡 ' + g.ipucu; li.appendChild(s); duyur('İpucu: ' + g.ipucu); } }; li.appendChild(b); }
    li.setAttribute('aria-label', `Görev ${i + 1}${durum[g.id] ? ', tamamlandı' : ''}: ${g.metin}`); ol.appendChild(li);
  });
  $('gorevSayac').textContent = `${n} / ${META.gorevler.length}`; $('gorevCubuk').style.width = (n / META.gorevler.length * 100) + '%';
}
W.gorevTamam = (id, ek) => {
  if (durum[id] === undefined || durum[id]) return; durum[id] = true; gorevCiz();
  const g = META.gorevler.find(x => x.id === id);
  const mesaj = '✔ ' + g.metin + (ek ? ' — ' + ek : '');
  W.bildir(mesaj, 'basari', 5500);
  W.not('✔ Görev: ' + g.metin + (ek ? ' (' + ek + ')' : ''));
  const sonraki = META.gorevler.find(x => !durum[x.id]);
  const sesMetni = 'Harika! ' + (ek ? ek + '. ' : '') + (sonraki ? 'Sıradaki görev: ' + sonraki.metin : 'Tüm görevleri tamamladın.');
  duyur(sesMetni);
  W.soyle(sesMetni);
  if (!sonraki) setTimeout(() => { $('btsOzet').textContent = `"${META.baslik}" deneyindeki ${META.gorevler.length} görevin hepsini tamamladın. Gözlem defterindeki notlarla deney raporunu yazdırabilirsin.`; $('bitis').hidden = false; $('raporBtn2').focus(); }, 1600);
};
W.gorevYapildi = id => !!durum[id];

// Ölçümleri sesli okuma + ekran okuyucuya duyurma
$('olcumOkuBtn')?.addEventListener('click', () => {
  if (!olcumKayitlari.length) return;
  const ozet = olcumKayitlari.map(x => `${x.etiket}: ${x.deger}`).join('. ');
  duyur(ozet);
  const once = sesAcik; sesAcik = true; W.soyle(ozet); sesAcik = once;
});

// ---------- rapor ----------
function raporYap() {
  const r = $('rapor'); r.innerHTML = '';
  const h = document.createElement('h1'); h.textContent = 'Deney Raporu: ' + META.baslik; r.appendChild(h);
  const p = document.createElement('p'); p.textContent = `${META.siniflar} · ${META.ders} · Tarih: ${new Date().toLocaleDateString('tr-TR')} · Ad Soyad: ____________________`; r.appendChild(p);
  const a = document.createElement('p'); a.textContent = 'Amaç: ' + META.amac; r.appendChild(a);
  const kh = document.createElement('h2'); kh.textContent = 'Kazanımlar'; r.appendChild(kh); const ku = document.createElement('ul'); META.kazanimlar.forEach(k => { const li = document.createElement('li'); li.textContent = k.kod + ' ' + k.metin; ku.appendChild(li); }); r.appendChild(ku);
  const gh = document.createElement('h2'); gh.textContent = 'Görevler'; r.appendChild(gh); const gu = document.createElement('ul'); META.gorevler.forEach(g => { const li = document.createElement('li'); li.textContent = (durum[g.id] ? '☑ ' : '☐ ') + g.metin; gu.appendChild(li); }); r.appendChild(gu);
  const dh = document.createElement('h2'); dh.textContent = 'Gözlemler'; r.appendChild(dh); const du = document.createElement('ol'); [...$('defter').children].forEach(li => { const x = document.createElement('li'); x.textContent = li.textContent; du.appendChild(x); }); r.appendChild(du);
  const s = document.createElement('h2'); s.textContent = 'Sonuç (kendi cümlelerinle yaz)'; r.appendChild(s); const bos = document.createElement('p'); bos.textContent = '.'.repeat(400); r.appendChild(bos);
}
$('raporBtn').onclick = $('raporBtn2').onclick = () => { raporYap(); print(); };
$('kalBtn').onclick = () => { $('bitis').hidden = true; };

// ---------- üst çubuk ----------
$('baslik').textContent = META.baslik; document.title = META.baslik + ' · Sanal Laboratuvar · Denk';
[META.siniflar, META.ders].forEach(t => { const s = document.createElement('span'); s.className = 'rozet'; s.textContent = t; $('rozetler').appendChild(s); });
META.kazanimlar.forEach(k => { const li = document.createElement('li'); const c = document.createElement('code'); c.textContent = k.kod; li.append(c, ' ' + k.metin); $('kazanimlar').appendChild(li); });
(() => { const d = $('ogretmenNot'); const ek = (b, m) => { if (!m || !m.length) return; const p = document.createElement('p'); p.innerHTML = '<b></b>'; p.firstChild.textContent = b; d.appendChild(p); const u = document.createElement('ul'); (Array.isArray(m) ? m : [m]).forEach(x => { const li = document.createElement('li'); li.textContent = x; u.appendChild(li); }); d.appendChild(u); };
  ek('Üniteler', META.temalar); ek('Derste kullanım önerisi', META.ogretmen_onerisi); ek('Yakalanabilecek kavram yanılgıları', META.kavram_yanilgilari); ek('Modelin sınırlılıkları', META.sinirliliklar); })();
$('bslBaslik').textContent = META.baslik; $('bslAmac').textContent = META.amac;
META.nasil.forEach(n => { const li = document.createElement('li'); li.textContent = n; $('bslNasil').appendChild(li); });
const tip=document.createElement('span')
tip.id='deneyIpucu'
tip.textContent=META.yardim
const hintRow=document.createElement('div')
hintRow.className='ipucu-satiri'
hintRow.append(tip,$('bildirimler'))
$('yardimSerit').replaceChildren(hintRow)
const readings=document.createElement('div')
readings.className='anlik'
readings.setAttribute('aria-hidden','true')
$('yardimSerit').append(readings)
const summaryMetrics={
 'ay-evreleri':['Evre (Dünya\'dan)','Görünen aydınlık kısım'],
 'basinc':['Kuvvet','Basınç'],
 'mevsimler':['Tarih','Mevsim (Kuzey Yarım Küre)'],
 'fotosentez':['Lamba mesafesi','Oksijen'],
 'kup-acinimi':['Katlama açısı','Durum'],
 'kaldirac':['Yük kolu','Durum'],
 'denklem-terazisi':['Denklem','Terazi'],
 'carpma-tabaklari':['Çarpma ile','Toplam elma'],
 'hal-degisimi':['Sıcaklık','Maddenin hâli'],
 'miknatis':['Mıknatısın tuttuğu cisim','Kaptaki cisim'],
 'elektrik-devresi':['Devre','Pil gerilimi (toplam)'],
 'isik-golge':['Malzeme','Gölge boyu']
}
const experimentId=location.pathname.split('/').pop().split('.')[0]
function summary(){
  for(const name of summaryMetrics[experimentId]||[]){
    const item=olcumKayitlari.find(r=>r.etiket===name)
    if(!item)continue
    const span=document.createElement('span'),title=document.createElement('span'),val=document.createElement('strong')
    title.textContent=name.split(' (')[0]
    val.textContent=item.deger
    item.summary=val
    span.append(title,val)
    readings.append(span)
  }
}

gorevCiz();
const anahtarUst = (b, f) => { b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); f(v); }; };
anahtarUst($('sesBtn'), v => { sesAcik = v; if (!v) deneySesi.stop(); else W.soyle(META.yardim); });
anahtarUst($('hareketBtn'), v => document.body.classList.toggle('hareket-az', v));
if (W.azalt()) { $('hareketBtn').setAttribute('aria-pressed', 'true'); document.body.classList.add('hareket-az'); }
$('sifirlaBtn').onclick = () => location.reload();
$('baslaBtn').onclick = () => {
  $('baslangic').hidden = true;
  $('sahne').tabIndex = -1; $('sahne').focus({preventScroll:true});
  const g = META.gorevler[0];
  W.bildir('İlk görev: ' + g.metin, 'bilgi', 5500);
  duyur(META.baslik + '. İlk görev: ' + g.metin);
  W.soyle(META.baslik + '. İlk görev: ' + g.metin);

};
document.addEventListener('keydown', e => {
  if(e.key!=='Escape')return
  if(!$('baslangic').hidden){$('baslangic').hidden=true;$('help-open').focus()}
  $('bitis').hidden=true
  rotateMode(false)
});

// ---------- döngü ----------
let boy = { w: 800, h: 450 };
function boyutla() { const w = Math.max(1, kutu.clientWidth), h = Math.max(1, kutu.clientHeight); boy = { w, h }; renderer.setSize(w, h); etiketR.setSize(w, h); camera.aspect = w / h;
  if(W.inset)$('inset').style.width=Math.round(Math.min(w*.245,h*.28))+4+'px'
  if(W.inset)camera.fov=2*Math.atan(Math.tan(Math.PI/9)*Math.max(1,1.37/camera.aspect))*180/Math.PI
  camera.updateProjectionMatrix(); }
new ResizeObserver(boyutla).observe(kutu);
function calistir() {
  boyutla();
  try { KUR(W);boyutla(); } catch (e) { console.error(e); W.bildir('Deney yüklenirken hata oluştu: ' + e.message, 'hata', 20000); }
  summary(); $('gorunumler').append(turn);rotateMode(false)
  if(olcumKayitlari.length){
    const save=W.dugme($('olcumBlok'),'Ölçümü kaydet',()=>saveMeasurement(save))
  }
  const saat = new THREE.Clock();
  let checkAt=0;
  function arrangeLabels(){
    const occupied=[]
    const area=kutu.getBoundingClientRect()
    if(!$('inset').hidden)occupied.push($('inset').getBoundingClientRect(),$('insetBaslik').getBoundingClientRect())
    const candidates=Array.from(etiketR.domElement.querySelectorAll('.etk'),node=>[node,node.getBoundingClientRect()])
    for(const [node,r] of candidates){
      const owner=labels.get(node)
      const handle=owner&&(kokBul(owner,suruk)||kokBul(owner,tikla))
      if(node.hasAttribute('data-handle')!==!!handle)node.toggleAttribute('data-handle',!!handle)
      const covered=r.width===0||r.left<area.left||r.right>area.right||r.top<area.top||r.bottom>area.bottom||
        occupied.some(q=>q.left<r.right+2&&q.right+2>r.left&&q.top<r.bottom+1&&q.bottom+1>r.top)
      if(!covered)occupied.push(r)
      node.style.visibility=covered?'hidden':''
    }
  }
  // Do not run a full 3D loop under the welcome dialog.
  let painted = false, lastFrame=-1;
  renderer.setAnimationLoop((now) => {
    if(document.hidden||(!aktif&&now-lastFrame<30))return
    lastFrame=now
    if (painted && !$('baslangic').hidden) return;
    painted = true;
    const dt = Math.min(saat.getDelta(), .05);
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; if (w.t < 0) continue; if (!w.bas) { w.bas = {}; for (const k in w.deger) w.bas[k] = w.hedef[k]; } const p = Math.min(1, w.t / w.sure), k = w.e(p); for (const key in w.deger) w.hedef[key] = w.bas[key] + (w.deger[key] - w.bas[key]) * k; if (p >= 1) { tweens.splice(i, 1); w.bitti && w.bitti(); } }
    const hazir = []; zamanlar.forEach(z => z.t -= dt); zamanlar = zamanlar.filter(z => { if (z.t <= 0) { hazir.push(z.fn); return false; } return true; }); hazir.forEach(f => f());
    const adt = W.azalt() ? 0 : dt; kareler.forEach(f => f(adt, dt));
    if (controls.enabled) controls.update();
    renderer.setScissorTest(false); renderer.setViewport(0, 0, boy.w, boy.h); renderer.render(scene, camera);
    if (W.inset && !$('inset').hidden) { const iw = Math.round(Math.min(boy.w*.245,boy.h*.28)), ih = Math.round(iw*.75), x = boy.w-iw-10, y = boy.h-ih-10; W.inset.aspect = iw / ih; W.inset.updateProjectionMatrix(); renderer.setScissorTest(true); renderer.setScissor(x, y, iw, ih); renderer.setViewport(x, y, iw, ih); renderer.render(scene, W.inset); renderer.setScissorTest(false); }
    etiketR.render(scene, camera);
    if(performance.now()>checkAt){checkAt=performance.now()+110;arrangeLabels()}
  });
  window.LAB_HAZIR = true; const y = $('yukleniyor'); if (y) y.remove(); if (innerWidth >= 920) $('bslYardim').open = true;
  $('baslangic').querySelector('.kart-dialog').tabIndex = -1;
  // The experiment opens at the workbench. Keep the instructions available on demand.
  $('baslangic').hidden=true
  $('sahne').tabIndex=0
  $('help-open').onclick=()=>{
    $('baslangic').hidden=false
    $('bslYardim').open=true
    $('baslangic').querySelector('.kart-dialog').focus({preventScroll:true})
  }
  W.basladi?.()
  if(navigator.serviceWorker)navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{
    const path=location.pathname.replace(/(?:\.html)?$/,'.html')
    r.active?.postMessage({type:'denk:bench',path})
  }).catch(()=>{})
  modelCanvas.addEventListener('webglcontextlost',()=>{
    $('baslangic').hidden=false
    $('bslAmac').textContent='3B sahne açılamadı. Sesli metin için rehberli deneyi aç.'
    $('baslaBtn').hidden=true
    $('baslangic').querySelector('a').focus()
  },{once:true})
}

calistir();
}
}
