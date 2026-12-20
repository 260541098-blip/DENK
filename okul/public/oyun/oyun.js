import {reader} from '/js/speech.js'
import '/js/learning-look.js';
import {buildBronze} from '/js/bronze.js';
// Denk · Bronz Muhafız · Soru Sor
// %100 çevrimdışı çalışır (yerel /vendor/three/three.module.js + yerel görseller).
import * as THREE from '/vendor/three/three.module.js';

const $ = (id) => document.getElementById(id);
const form = $('soruForm');
const box = form.querySelector('textarea');
const btn = form.querySelector('button[type="submit"]');
const menu = $('menu');
const logEl = $('log');
const srStatus = $('sr-status');

/* ===================== SESLİ OKUMA & ERİŞİLEBİLİRLİK ===================== */
let autoTts = document.documentElement.classList.contains('tts');
const hasSpeech=reader.supported
function speak(text){reader.speak(text,{lang:'tr'})}

function announce(text) {
  if (!srStatus || !text) return;
  srStatus.textContent = '';
  requestAnimationFrame(() => { srStatus.textContent = text; });
}

const ttsBtn = $('ttsBtn');
ttsBtn.setAttribute('aria-pressed', String(autoTts));
ttsBtn.onclick = () => {
  autoTts = !autoTts;
  ttsBtn.setAttribute('aria-pressed', String(autoTts));
  if (!autoTts && hasSpeech) reader.stop();
};

const calmBtn = $('calmBtn');
let calmManual = document.documentElement.classList.contains('calm')
  || matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCalm = () => calmManual
  || document.documentElement.classList.contains('calm')
  || matchMedia('(prefers-reduced-motion: reduce)').matches;
if (calmManual) {
  document.body.classList.add('sakin');
  calmBtn.setAttribute('aria-pressed', 'true');
}

/* ===================== SORU-CEVAP MOTORU (%100 ÇEVRİMDIŞI) ===================== */
import { topics, picks, ask } from '/js/answers.js';
function list(el, items, icons = []) {
  items.forEach(([q], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = (icons[i] ? icons[i] + ' ' : '') + q;
    b.onclick = () => {
      if (btn.disabled) return;
      box.value = q;
      form.requestSubmit();
    };
    el.append(b);
  });
}

list($('picks'), picks, ['🌈', '🐝', '🚀', '🌙', '🦋', '🌱']);
for (const [title, ...qs] of topics) {
  const d = document.createElement('details');
  const label = document.createElement('summary');
  label.textContent = title;
  d.append(label);
  list(d, qs);
  menu.append(d);
  d.ontoggle = () => {
    if (d.open) {
      for (const el of menu.querySelectorAll('details')) if (el !== d) el.open = false;
      d.scrollIntoView({ block: 'nearest' });
    }
  };
}

$('again').onclick = () => {
  menu.hidden = false;
  $('again').hidden = true;
  logEl.hidden = true;
};

function addMessage(text, me = false) {
  const wrap = document.createElement('div');
  wrap.className = me ? 'msg me' : 'msg';
  const p = document.createElement('p');
  p.textContent = text;
  wrap.append(p);
  if (!me && hasSpeech) {
    const dBtn = document.createElement('button');
    dBtn.type = 'button';
    dBtn.className = 'msg-dinle';
    dBtn.textContent = '🔊 Dinle';
    dBtn.setAttribute('aria-label', 'Bu cevabı sesli dinle');
    dBtn.onclick = () => speak(p.textContent);
    wrap.append(dBtn);
  }
  logEl.append(wrap);
  wrap.scrollIntoView({ block: 'nearest' });
  return p;
}

box.oninput = () => {
  box.style.height = 'auto';
  box.style.height = Math.min(140, box.scrollHeight) + 'px';
};
box.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    form.requestSubmit();
  }
};
form.onsubmit = async (e) => {
  e.preventDefault();
  const q = box.value.trim();
  if (!q || btn.disabled) return;
  menu.hidden = true;
  $('again').hidden = false;
  logEl.hidden = false;
  addMessage(q, true);
  box.value = '';
  box.oninput();
  btn.disabled = true;
  try {
    const waiting = document.createElement('p');
    waiting.textContent = 'Bronz Muhafız düşünüyor…';
    logEl.append(waiting);
    const result = await ask(q);
    waiting.remove();
    const reply = result.text;
    const source=document.createElement('small');
    source.textContent=result.source;
    logEl.append(source);
    addMessage(reply, false);
    announce('Bronz Muhafız yanıtladı: ' + reply);
    if (autoTts) speak(reply);
  } finally {
    btn.disabled = false;
    box.focus();
    logEl.scrollTop = logEl.scrollHeight;
  }
};

/* ===================== 3B BRONZ MUHAFIZ & ÖZELLEŞTİRME ===================== */
(() => {
  try {
    const T = THREE;
    const stage = $('stage');
    const compact = matchMedia('(max-width: 700px)').matches;
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: !compact });
    const canvas = renderer.domElement;
    const scene = new T.Scene();
    const cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
    const pivot = new T.Group();
    const base = new T.Group();

    stage.prepend(canvas);
    canvas.addEventListener('webglcontextlost', () => { $('guardianPreview').style.display = 'block'; });
    scene.add(pivot);
    pivot.add(base);
    cam.position.z = 14;

    const defaults = {
      B: '#ae8059', O: '#daaa73', C: '#ff7106', W: '#8b6445',
      face: 0, motion: 0, bg: 0, eye: 1, fur: true, patch: true, teeth: true, size: 1, rate: 1,
    };
    const s = { ...defaults };
    let tab = 0;
    const zoom = 1;
    let yaw = 0;
    let pitch = 0.016;
    let ms = 0;
    let last = performance.now();
    let dirty = true;

    try {
      s.bg = JSON.parse(localStorage.softlem1 || '{}').bg ?? 0;
      Object.assign(s, JSON.parse(localStorage.guardianBronze1 || '{}'));
    } catch { /* yoksay */ }

    const {materials,root,head,crown,beltGem,bag,stance}=buildBronze(scene,base,s);
    const worlds = ['Uzay', 'Buz', 'Gökyüzü', 'Orman', 'Okyanus', 'Gün Batımı', 'Gökkuşağı', 'Kutup Işıkları', 'Çöl', 'Ay Işığı', 'Bahar', 'Şeker Diyarı'];
    const thumbs = worlds.map((_, i) => `img/bg-${i}.png`);
    const focus = ['68% 50%', '50% 50%', '50% 50%', '50% 63%', '50% 50%', '36% 90%', '50% 10%', '50% 54%', '82% 48%', '50% 0%', '50% 46%', '50% 64%'];

    function background() {
      const idx = Math.max(0, Math.min(thumbs.length - 1, Number(s.bg) || 0));
      stage.style.backgroundImage = `url("${thumbs[idx]}")`;
      stage.style.backgroundSize = 'cover';
      stage.style.backgroundPosition = focus[idx];
      scene.background = null;
    }

    renderer.shadowMap.enabled = !compact;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const sun = scene.children.find((o) => o.isDirectionalLight);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.012;
    sun.shadow.bias = -0.0003;
    sun.shadow.intensity = 0.78;
    root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

    function apply() {
      for (const k of 'BOCW') materials[k].color.set(s[k]);
      materials.C.emissive.set(s.C);
      crown.visible = s.fur;
      beltGem.visible = s.patch;
      bag.visible = s.teeth;
      head.scale.setScalar(s.size);
      background();
      dirty = true;
    }

    function pose(t) {
      stance(t);
      pivot.rotation.set(pitch, yaw, 0, 'YXZ');
    }

    const edit = $('edit');
    const toggle = $('switch');
    const fields = $('fields');

    function resize(w = stage.clientWidth, h = stage.clientHeight) {
      if (!w || !h) return;
      const a = w / h;
      const d = Math.max(2.86, 2.73 / a) / zoom;
      cam.left = -d * a;
      cam.right = d * a;
      cam.top = d + 0.03;
      cam.bottom = -d + 0.03;
      cam.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1 : 1.5));
      renderer.setSize(w, h, false);
      dirty = true;
    }

    let drag = null;
    canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      yaw += (e.clientX - drag[0]) * 0.009;
      pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.clientY - drag[1]) * 0.009));
      drag = [e.clientX, e.clientY];
      dirty = true;
    };
    canvas.onlostpointercapture = () => { drag = null; };

    // Klavye / dokunmatik döndürme düğmeleri
    $('rotLeft').onclick = () => { yaw -= 0.45; dirty = true; };
    $('rotRight').onclick = () => { yaw += 0.45; dirty = true; };
    $('rotReset').onclick = () => { yaw = 0; pitch = 0.016; ms = 0; dirty = true; };

    calmBtn.onclick = () => {
      calmManual = !calmManual;
      document.body.classList.toggle('sakin', calmManual);
      calmBtn.setAttribute('aria-pressed', String(calmManual));
      if (calmManual) { ms = 0; }
      dirty = true;
    };

    /* ---------- Özelleştirme & Matematik Kilidi ---------- */
    function button(parent, title, click, on = false) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = title;
      b.onclick = click;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
      parent.append(b);
      return b;
    }
    function node(tag, cls = '', label = '') {
      const el = document.createElement(tag);
      el.className = cls;
      el.textContent = label;
      fields.append(el);
      return el;
    }

    const progressKey = 'lemming.quiz.v1';
    // Ahşap oyuncak uyumlu renk paleti (mor / neon yok)
    const palette = [defaults.B, defaults.O, defaults.W, defaults.C, '#c4473d', '#2f62b0', '#2d6a56'];
    const names = ['Bronz', 'Altın', 'Ceviz', 'Turuncu', 'Kırmızı', 'Mavi', 'Yeşil'];
    let ledger = { won: [], partial: {} };
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey));
      if (Array.isArray(saved?.won) && saved.partial) ledger = saved;
    } catch { /* yoksay */ }

    const won = new Set(ledger.won);
    const quiz = $('quiz');
    const isColor = (id) => /^[BOWC]:#/.test(id);
    const cost = (id) => 2 + (isColor(id) ? [...won].filter(isColor).length : 0);
    const lockSvg = '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6 8V6a4 4 0 0 1 8 0v2M10 12v2"/></svg>';

    function persist() {
      try { localStorage.setItem(progressKey, JSON.stringify({ won: [...won], partial: ledger.partial })); } catch { /* yoksay */ }
    }
    function idFor(k, v) { return ['fur', 'patch', 'teeth', 'size'].includes(k) ? k : k + ':' + String(v).toLowerCase(); }
    function permit(settings) {
      for (const k of Object.keys(defaults)) {
        if (settings[k] !== defaults[k] && !won.has(idFor(k, settings[k]))) settings[k] = defaults[k];
      }
    }
    permit(s);

    let task = null;
    function gate(id, title, run) {
      if (won.has(id)) { run(); return; }
      task = { id, title, run };
      $('reward').textContent = title;
      quiz.showModal();
      question();
    }
    $('quit').onclick = () => quiz.close();
    $('mixCancel').onclick = () => $('mixBox').close();

    const rnd = (n) => Math.floor(Math.random() * n);
    function question() {
      const { id } = task;
      const goal = cost(id);
      const done = ledger.partial[id] || [];
      $('goal').textContent = goal + ' soruyu doğru cevaplarsan kilit açılır.';
      $('count').textContent = done.length + ' / ' + goal + ' doğru';
      $('meter').max = goal;
      $('meter').value = done.length;
      let q; let n;
      do {
        let a = 1 + rnd(20);
        const b = 1 + rnd(10);
        const op = rnd(4);
        if (op === 0) { q = a + ' + ' + b; n = a + b; }
        if (op === 1) { q = (a + b) + ' − ' + b; n = a; }
        if (op === 2) { a = 1 + rnd(10); q = a + ' × ' + b; n = a * b; }
        if (op === 3) { a = 1 + rnd(10); q = (a * b) + ' ÷ ' + b; n = a; }
      } while (done.includes(q));
      $('sum').textContent = q + ' = ?';
      $('feedback').textContent = '';
      $('nextQ').hidden = true;
      const choices = $('choices');
      choices.replaceChildren();
      const nums = new Set([n]);
      while (nums.size < 3) nums.add(Math.abs(n + 1 + rnd(5) * (rnd(2) ? 1 : -1)));
      const arr = [...nums];
      const j = rnd(3);
      [arr[0], arr[j]] = [arr[j], arr[0]];
      for (const v of arr) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = v;
        choices.append(b);
        b.onclick = () => {
          if (v !== n) {
            b.disabled = true;
            b.className = 'wrong';
            $('feedback').textContent = 'Bir daha dene. Yapabilirsin!';
            return;
          }
          for (const item of choices.children) item.disabled = true;
          b.className = 'right';
          done.push(q);
          $('meter').value = done.length;
          $('count').textContent = done.length + ' / ' + goal + ' doğru';
          const complete = done.length >= goal;
          if (complete) {
            won.add(id);
            delete ledger.partial[id];
            task.run();
            controls();
          } else {
            ledger.partial[id] = done;
          }
          persist();
          $('feedback').textContent = complete ? 'Tebrikler! Kilidi açtın.' : 'Harika, doğru cevap!';
          $('nextQ').textContent = complete ? 'Tamam' : 'Sonraki soru';
          $('nextQ').hidden = false;
          $('nextQ').onclick = () => (complete ? quiz.close() : question());
          $('nextQ').focus();
        };
      }
    }

    function decorate(el, id, title) {
      el.setAttribute('aria-label', title);
      if (won.has(id)) return;
      el.classList.add('locked');
      el.insertAdjacentHTML('beforeend', lockSvg);
      el.title = title + ' · ' + cost(id) + ' doğru cevap';
      el.setAttribute('aria-label', el.title);
    }

    function opts(k, title, labels, values = labels.map((_, i) => i)) {
      node('h3', '', title);
      const row = node('div', 'opts');
      labels.forEach((l, i) => {
        const val = values[i];
        const id = idFor(k, val);
        const b = button(row, l, () => gate(id, l, () => { s[k] = val; apply(); controls(); }), s[k] === val);
        decorate(b, id, l);
      });
    }

    function worldMenu() {
      node('h3', '', 'Sahne');
      const row = node('div', 'worlds');
      worlds.forEach((title, i) => {
        const b = button(row, '', () => gate('bg:' + i, title, () => { s.bg = i; apply(); controls(); }), s.bg === i);
        const img = document.createElement('img');
        img.src = thumbs[i];
        img.loading = 'lazy';
        img.style.objectPosition = focus[i];
        img.alt = '';
        const cap = document.createElement('span');
        cap.textContent = title;
        b.append(img, cap);
        decorate(b, 'bg:' + i, title);
      });
    }

    function controls() {
      $('tabs').replaceChildren();
      fields.replaceChildren();
      ['Renkler', 'Karakter', 'Hareket'].forEach((l, i) => {
        const b = button($('tabs'), l, () => { tab = i; controls(); }, tab === i);
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(tab === i));
      });
      node('div', 'costNote', tab === 0
        ? 'Her yeni renk için ' + cost('B:#') + ' doğru cevap gerekiyor. Her renk açıldığında bu sayı 1 artar.'
        : 'Her kilit için 2 soruyu doğru cevapla.');
      if (tab === 0) {
        for (const [k, title] of Object.entries({ B: 'Zırh', O: 'Altın işlemeler', W: 'Kol zırhı', C: 'Gözler ve taşlar' })) {
          node('h3', '', title);
          const row = node('div', 'swatches');
          const choose = (c) => gate(idFor(k, c), title + ' · ' + (names[palette.indexOf(c)] || c), () => { s[k] = c; apply(); controls(); });
          for (const c of new Set([defaults[k], ...palette, ...[...won].filter((id) => id.startsWith(k + ':#')).map((id) => id.slice(2))])) {
            const b = button(row, '', () => choose(c), s[k] === c);
            b.style.background = c;
            decorate(b, idFor(k, c), title + ' · ' + (names[palette.indexOf(c)] || c));
          }
          const custom = button(row, '+', () => {
            $('mix').value = s[k];
            $('mixTitle').textContent = title + ' · Özel renk';
            $('mixBox').showModal();
            $('pick').onclick = () => { const c = $('mix').value; $('mixBox').close(); choose(c); };
          });
          custom.className = 'custom';
          custom.title = 'Özel renk seç';
          custom.setAttribute('aria-label', title + ' için özel renk seç');
          custom.insertAdjacentHTML('beforeend', lockSvg);
        }
        node('hr');
        worldMenu();
      } else if (tab === 1) {
        opts('face', 'Yüz ifadesi', ['Normal', 'Göz kırp', 'Şaşkın']);
        node('h3', '', 'Yüz boyutu');
        const row = node('div', 'row');
        const slider = document.createElement('input');
        const value = document.createElement('span');
        slider.type = 'range';
        slider.min = 95;
        slider.max = 105;
        slider.value = Math.round(s.size * 100);
        value.textContent = slider.value + '%';
        slider.setAttribute('aria-label', 'Yüz boyutu');
        slider.oninput = () => {
          s.size = slider.value / 100;
          head.scale.setScalar(s.size);
          value.textContent = slider.value + '%';
          dirty = true;
        };
        row.append(slider, value);
        if (!won.has('size')) {
          slider.disabled = true;
          const b = button(row, 'Aç', () => gate('size', 'Yüz boyutu', controls));
          decorate(b, 'size', 'Yüz boyutu');
        }
        node('hr');
        for (const [k, title] of Object.entries({ fur: 'Boynuzlar', patch: 'Göğüs çekirdeği', teeth: 'Sırt ünitesi' })) {
          const r = node('div', 'row', title);
          if (!won.has(k)) {
            const b = button(r, 'Aç', () => gate(k, title, () => { s[k] = !s[k]; apply(); controls(); }));
            decorate(b, k, title);
          } else {
            const c = document.createElement('input');
            c.type = 'checkbox';
            c.checked = s[k];
            c.setAttribute('aria-label', title);
            c.onchange = () => { s[k] = c.checked; apply(); };
            r.append(c);
          }
        }
      } else {
        opts('motion', 'Animasyon', ['El salla', 'Zıpla', '360° dön']);
        opts('rate', 'Hız', ['0,5×', '1×', '1,5×', '2×'], [0.5, 1, 1.5, 2]);
      }
    }

    function switchPanel(open) {
      edit.hidden = !open;
      $('chat').hidden = open;
      toggle.style.display = open ? 'none' : 'inline-flex';
      toggle.setAttribute('aria-expanded', String(open));
      $('switchLabel').textContent = open ? 'Sorulara dön' : 'Karakterini Özelleştir';
      if (open) { controls(); edit.scrollTop = 0; }
      resize();
    }
    toggle.onclick = () => switchPanel(edit.hidden);
    $('back').onclick = () => switchPanel(false);
    $('save').onclick = () => {
      try {
        localStorage.guardianBronze1 = JSON.stringify(s);
        $('save').textContent = 'Kaydedildi ✓';
        announce('Karakter ayarları kaydedildi.');
        setTimeout(() => { $('save').textContent = 'Kaydet'; }, 1600);
      } catch {
        announce('Tarayıcı ayarları kaydetmeye izin vermedi.');
      }
    };

    new ResizeObserver(() => resize()).observe(stage);
    apply();
    resize();

    function frame(now) {
      const calm = isCalm() || document.hidden || (compact && document.activeElement === box);
      if (!calm && now - last >= (compact ? 65 : 32)) {
        ms = (ms + Math.min(100, now - last) * s.rate) % 4000;
        last = now;
        dirty = true;
      } else if (calm) {
        last = now;
      }
      if (dirty) {
        dirty = false;
        pose(calm ? 0 : ms / 4000);
        renderer.render(scene, cam);
        $('guardianPreview').style.display = 'none';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  } catch (e) {
    console.error(e);
    $('guardianPreview').style.display = 'block';
  }
})();
