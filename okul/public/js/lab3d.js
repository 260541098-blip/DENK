// 3B deney odası: öğrenci deneyi izlemez, kendisi yapar.
// Dört deney, hazır anlatımlarla aynı konular: Ay'ın evreleri, maddenin hâlleri, denklem terazisi, çarpma.
// Kurallar: her işlem gerçek düğme ya da kaydırıcıyla yapılır (klavye, dokunma, anahtar), sahnede olan
// her şey yazıyla da anlatılır (görmeyen öğrenci için), WebGL yoksa deney yazılı olarak çalışmaya devam eder.
// three.js yerelden yüklenir (/vendor/three), internet gerekmez.
import { esc, icon, listenBtn, toast } from './common.js';
import { offlinePost } from './offline.js';
import { anlatimPlayer, wireAnlatim } from './anlatim-oynat.js';
import { ANLATIMLAR } from './anlatim-katalog.js';

const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const tr = (n) => String(n).replace('.', ',');

/* ================= deney tanımları (mantık: üç boyuttan bağımsız) ================= */

const AY_EVRE = [
  ['Yeni Ay', 'Ay, Dünya ile Güneş’in arasında. Güneş Ay’ın bize dönük olmayan yüzünü aydınlatıyor; Dünya’dan Ay görünmüyor.'],
  ['Hilal', 'Ay’ın sağ kenarında ince bir aydınlık şerit görünüyor. Aydınlık kısım her gece biraz büyüyecek.'],
  ['İlk Dördün', 'Ay’ın sağ yarısı aydınlık. Ay yörüngesinin dörtte birini dolandı.'],
  ['Şişkin Ay', 'Ay’ın yarısından fazlası aydınlık, sol kenarı hâlâ karanlık.'],
  ['Dolunay', 'Dünya, Güneş ile Ay’ın arasında. Ay’ın bize dönük yüzünün tamamı aydınlık.'],
  ['Şişkin Ay', 'Aydınlık kısım küçülmeye başladı; Ay’ın sağ kenarı karanlık.'],
  ['Son Dördün', 'Ay’ın sol yarısı aydınlık. Ay yörüngesinin dörtte üçünü dolandı.'],
  ['Hilal', 'Ay’ın sol kenarında ince bir aydınlık şerit kaldı. Yakında yeniden Yeni Ay olacak.'],
];

const MADDE = {
  kati: { ad: 'Buz', hal: 'katı' },
  sivi: { ad: 'Su', hal: 'sıvı' },
  gaz: { ad: 'Su buharı', hal: 'gaz' },
};
const KAP = { bardak: 'bardak', kase: 'kâse', kutu: 'kapalı kutu' };
const KAP_AT = { bardak: 'bardakta', kase: 'kâsede', kutu: 'kapalı kutuda' };
const SINIFLA = [
  ['Taş', 'kati'], ['Süt', 'sivi'], ['Balondaki hava', 'gaz'], ['Kalem', 'kati'], ['Meyve suyu', 'sivi'], ['Çaydanlıktan çıkan buhar', 'gaz'],
];

const DENKLEM = [[2, 5, 17], [3, 4, 19], [4, 2, 18], [1, 7, 12]];
const YE = { 1: '1’e', 2: '2’ye', 3: '3’e', 4: '4’e', 5: '5’e', 6: '6’ya', 7: '7’ye', 8: '8’e', 9: '9’a' };
const eqText = (s) => {
  const left = [s.lx ? `${s.lx === 1 ? '' : s.lx}x` : '', s.lu ? String(s.lu) : ''].filter(Boolean).join(' + ') || '0';
  return `${left} ${s.bal ? '=' : '≠'} ${s.ru}`;
};

export const LABS = {
  ay: {
    title: 'Ay’ın evreleri',
    anim: 'VID-ORT-FEN-5',
    intro: 'Ay’ı Dünya’nın çevresinde sen dolandır. Güneş ışığı hep soldan sağa, aynı yönden gelir. Sol üstteki küçük pencere, Ay’ın Dünya’dan nasıl göründüğünü gösterir.',
    state: () => ({ pos: 0, seen: new Set([0]) }),
    controls: (s) => `
      <div class="field"><label for="l3-pos">Ay’ın yörüngedeki yeri: <strong>${s.pos + 1} / 8</strong></label>
        <input type="range" id="l3-pos" min="0" max="7" step="1" value="${s.pos}" data-set="pos" aria-valuetext="${AY_EVRE[s.pos][0]} konumu, ${s.pos + 1}. yer"></div>
      <div class="l3-row">
        <button type="button" class="btn btn-secondary" data-do="geri">◀ Geri dolandır</button>
        <button type="button" class="btn btn-primary" data-do="ileri">İleri dolandır ▶</button>
      </div>`,
    act: (s, d) => {
      if (d === 'ileri') s.pos = (s.pos + 1) % 8;
      if (d === 'geri') s.pos = (s.pos + 7) % 8;
      s.seen.add(s.pos);
    },
    read: (s) => {
      const [ad, ne] = AY_EVRE[s.pos];
      const pct = Math.round(((1 - Math.cos((s.pos * Math.PI) / 4)) / 2) * 100);
      return {
        head: ad,
        text: `${ne} Dünya’dan bakınca Ay’ın yüzünün yaklaşık %${pct}’i aydınlık görünüyor.`,
        summary: `Ay’ın evreleri · ${s.pos + 1}. konum → ${ad} (görünen aydınlık kısım ~%${pct})`,
        scene: `Ortada Dünya, solda uzakta Güneş, ışık soldan geliyor. Ay, Dünya’nın çevresinde ${s.pos + 1}. konumda. Küçük pencerede Dünya’dan görünüşü: ${ad}.`,
      };
    },
    tasks: [
      ['Ay’ı Dolunay konumuna getir.', (s) => s.pos === 4],
      ['Ay’ın sağ yarısının aydınlık göründüğü İlk Dördün konumunu bul.', (s) => s.pos === 2],
      ['Ay’ı bir tur dolandır: sekiz konumun hepsini gör.', (s) => s.seen.size === 8],
    ],
  },
  madde: {
    title: 'Maddenin hâlleri',
    anim: 'VID-ILK-FEN-3',
    intro: 'Suyu üç hâlde dene: buz, su ve su buharı. Her birini farklı kaplara koy ve şekline ne olduğuna bak.',
    state: () => ({ m: 'sivi', k: 'bardak', seen: new Set(['sivi:bardak']), sort: {} }),
    controls: (s) => `
      <fieldset class="l3-pick"><legend>Madde</legend>
        ${Object.entries(MADDE).map(([k, v]) => `<button type="button" class="btn ${s.m === k ? 'btn-primary' : 'btn-quiet'}" data-pick="m" data-v="${k}" aria-pressed="${s.m === k}">${v.ad} (${v.hal})</button>`).join('')}
      </fieldset>
      <fieldset class="l3-pick"><legend>Kap</legend>
        ${Object.entries(KAP).map(([k, v]) => `<button type="button" class="btn ${s.k === k ? 'btn-primary' : 'btn-quiet'}" data-pick="k" data-v="${k}" aria-pressed="${s.k === k}">${v[0].toLocaleUpperCase('tr') + v.slice(1)}</button>`).join('')}
      </fieldset>`,
    act: (s) => { s.seen.add(`${s.m}:${s.k}`); },
    read: (s) => {
      const m = MADDE[s.m];
      let ne = '';
      if (s.m === 'kati') ne = `Buz katıdır. ${KAP_AT[s.k][0].toLocaleUpperCase('tr') + KAP_AT[s.k].slice(1)} de kendi küp şeklini koruyor; kabın şeklini almıyor.`;
      else if (s.m === 'sivi') ne = s.k === 'kutu'
        ? 'Su sıvıdır. Kutunun dibine yayıldı ve kutunun şeklini aldı; kutunun hepsini doldurmadı.'
        : `Su sıvıdır. Aktı ve ${KAP[s.k]}ın şeklini aldı: ${s.k === 'bardak' ? 'dar ve yüksek' : 'geniş ve alçak'} duruyor.`;
      else ne = s.k === 'kutu'
        ? 'Su buharı gazdır. Kapalı kutunun her yanına yayıldı, kutuyu tamamen doldurdu.'
        : `Su buharı gazdır. Açık ${KAP[s.k]}tan yukarı ve dışarı yayılıyor; açık kapta durmuyor.`;
      return {
        head: `${m.ad} (${m.hal}) · ${KAP[s.k]}`,
        text: ne,
        summary: `Maddenin hâlleri · ${m.ad} (${m.hal}), ${KAP[s.k]} → ${ne}`,
        scene: `Masada ${KAP[s.k]}. İçinde ${m.ad}. Küçük toplar maddenin taneciklerini gösteriyor. ${ne}`,
      };
    },
    tasks: [
      ['Suyu önce bardağa, sonra kâseye koy. Şekli değişti mi?', (s) => s.seen.has('sivi:bardak') && s.seen.has('sivi:kase')],
      ['Buzu kâseye koy. Buz kabın şeklini aldı mı?', (s) => s.seen.has('kati:kase')],
      ['Su buharını kapalı kutuya koy.', (s) => s.seen.has('gaz:kutu')],
      ['Altı maddeyi katı, sıvı ya da gaz diye sınıflandır.', (s) => SINIFLA.every(([n, h]) => s.sort[n] === h)],
    ],
    extra: (s) => `
      <section class="l3-sort" aria-labelledby="l3-sort-h">
        <h4 id="l3-sort-h">Sınıflandır</h4>
        <ul>${SINIFLA.map(([n, h]) => {
          const got = s.sort[n];
          const mark = got ? (got === h ? '<span class="l3-ok">✓ Doğru</span>' : '<span class="l3-no">Tekrar dene</span>') : '';
          return `<li><span class="l3-sort-n">${esc(n)}</span><span class="l3-sort-b" role="group" aria-label="${esc(n)}">${Object.entries(MADDE).map(([k, v]) =>
            `<button type="button" class="btn btn-quiet" data-sort="${esc(n)}" data-v="${k}" aria-pressed="${got === k}">${v.hal[0].toLocaleUpperCase('tr') + v.hal.slice(1)}</button>`).join('')}</span>${mark}</li>`;
        }).join('')}</ul>
      </section>`,
  },
  terazi: {
    title: 'Denklem terazisi',
    anim: 'VID-ORT-MAT-7',
    intro: 'Mavi kutuların her biri x, sarı ağırlıkların her biri 1. Terazi dengede kalsın diye iki kefeye de aynı işlemi yap ve x’i yalnız bırak.',
    state: () => ({ q: 0, ...eqStart(0), hist: [], solved: new Set(), broke: false }),
    controls: (s) => {
      const k = s.lx > 1 && s.lu % s.lx === 0 && s.ru % s.lx === 0 ? s.lx : 0;
      return `
      <p class="l3-eq" aria-live="off"><span class="visually-hidden">Denklem: </span>${esc(eqText(s))}</p>
      <div class="l3-row">
        <button type="button" class="btn btn-primary" data-do="al" ${s.lu > 0 && s.ru > 0 ? '' : 'disabled'}>İki kefeden 1 ağırlık al</button>
        <button type="button" class="btn btn-secondary" data-do="koy" ${s.lu + s.ru < 40 ? '' : 'disabled'}>İki kefeye 1 ağırlık koy</button>
        <button type="button" class="btn btn-primary" data-do="bol" ${k ? '' : 'disabled'}>${k ? `İki kefeyi de ${YE[k] || k} böl` : 'İki kefeyi de böl'}</button>
      </div>
      <div class="l3-row">
        <button type="button" class="btn btn-quiet" data-do="tek" ${s.lu > 0 ? '' : 'disabled'}>Yalnız sol kefeden 1 al</button>
        <button type="button" class="btn btn-quiet" data-do="geri" ${s.hist.length ? '' : 'disabled'}>Geri al</button>
        <button type="button" class="btn btn-quiet" data-do="yeni">Yeni denklem</button>
      </div>`;
    },
    act: (s, d) => {
      const snap = () => s.hist.push({ lx: s.lx, lu: s.lu, ru: s.ru, bal: s.bal });
      if (d === 'al' && s.lu > 0 && s.ru > 0) { snap(); s.lu--; s.ru--; }
      if (d === 'koy') { snap(); s.lu++; s.ru++; }
      if (d === 'bol' && s.lx > 1 && s.lu % s.lx === 0 && s.ru % s.lx === 0) { snap(); const k = s.lx; s.lx = 1; s.lu /= k; s.ru /= k; }
      if (d === 'tek' && s.lu > 0) { snap(); s.lu--; s.bal = false; s.broke = true; }
      if (d === 'geri' && s.hist.length) Object.assign(s, s.hist.pop());
      if (d === 'yeni') { s.q = (s.q + 1) % DENKLEM.length; Object.assign(s, eqStart(s.q)); s.hist = []; }
      if (s.bal && s.lx === 1 && s.lu === 0) s.solved.add(s.q);
    },
    read: (s) => {
      const X = DENKLEM[s.q][0] ? (DENKLEM[s.q][2] - DENKLEM[s.q][1]) / DENKLEM[s.q][0] : 0;
      const L = s.lx * X + s.lu;
      const tilt = L === s.ru ? 'Terazi dengede.' : L > s.ru ? 'Sol kefe ağır bastı, terazi sola eğildi. Dengeyi bozdun: iki kefeye aynı işlemi yapmalısın. Geri al.' : 'Sağ kefe ağır bastı, terazi sağa eğildi. Geri al.';
      const done = s.bal && s.lx === 1 && s.lu === 0;
      return {
        head: eqText(s),
        text: done ? `Buldun! x = ${s.ru}. Kontrol: ${DENKLEM[s.q][0]} × ${s.ru} + ${DENKLEM[s.q][1]} = ${DENKLEM[s.q][2]}.` : `${tilt} Solda ${s.lx} x kutusu ve ${s.lu} ağırlık, sağda ${s.ru} ağırlık var.`,
        summary: `Denklem terazisi · ${DENKLEM[s.q][0]}x + ${DENKLEM[s.q][1]} = ${DENKLEM[s.q][2]} → şu an ${eqText(s)}${done ? ' (çözüldü)' : ''}`,
        scene: `Bir terazi. Sol kefede ${s.lx} mor x kutusu ve ${s.lu} turuncu ağırlık, sağ kefede ${s.ru} turuncu ağırlık. ${tilt}`,
        tiltSign: Math.sign(s.ru - L),
      };
    },
    tasks: [
      ['2x + 5 = 17 denkleminde iki kefeden de ağırlık alarak 2x = 12 elde et.', (s) => s.solved.has(0) || (s.q === 0 && s.bal && s.lx === 2 && s.lu === 0)],
      ['İki kefeyi de 2’ye bölerek x’i bul.', (s) => s.solved.has(0)],
      ['Yeni denklem seç ve onu da çöz.', (s) => [...s.solved].some((q) => q !== 0)],
    ],
  },
  carpma: {
    title: 'Çarpma: tabaklar ve elmalar',
    anim: 'VID-ILK-MAT-2',
    intro: 'Tabak sayısını ve her tabaktaki elma sayısını sen seç. Aynı sayıyı tekrar tekrar toplamak çarpmadır.',
    state: () => ({ t: 3, e: 2, seen: new Set(['3x2']) }),
    controls: (s) => `
      <div class="l3-stepper"><span id="l3-t-l">Tabak sayısı</span>
        <button type="button" class="btn btn-secondary" data-do="t-" aria-label="Bir tabak eksilt" ${s.t > 1 ? '' : 'disabled'}>−</button>
        <output aria-labelledby="l3-t-l">${s.t}</output>
        <button type="button" class="btn btn-secondary" data-do="t+" aria-label="Bir tabak ekle" ${s.t < 5 ? '' : 'disabled'}>+</button></div>
      <div class="l3-stepper"><span id="l3-e-l">Her tabakta elma</span>
        <button type="button" class="btn btn-secondary" data-do="e-" aria-label="Her tabaktan bir elma al" ${s.e > 1 ? '' : 'disabled'}>−</button>
        <output aria-labelledby="l3-e-l">${s.e}</output>
        <button type="button" class="btn btn-secondary" data-do="e+" aria-label="Her tabağa bir elma koy" ${s.e < 5 ? '' : 'disabled'}>+</button></div>`,
    act: (s, d) => {
      if (d === 't-' && s.t > 1) s.t--;
      if (d === 't+' && s.t < 5) s.t++;
      if (d === 'e-' && s.e > 1) s.e--;
      if (d === 'e+' && s.e < 5) s.e++;
      s.seen.add(`${s.t}x${s.e}`);
    },
    read: (s) => {
      const sum = Array(s.t).fill(s.e).join(' + ');
      const n = s.t * s.e;
      return {
        head: `${s.t} × ${s.e} = ${n}`,
        text: `${s.t} tabak var, her tabakta ${s.e} elma. ${s.t > 1 ? `${sum} = ${n}. Yani ${s.t} kere ${s.e}, ${n} eder.` : `1 kere ${s.e}, ${s.e} eder.`}`,
        summary: `Çarpma · ${s.t} tabak × ${s.e} elma = ${n}`,
        scene: `Masada ${s.t} tabak, her tabakta ${s.e} kırmızı elma. Toplam ${n} elma.`,
      };
    },
    tasks: [
      ['3 tabak yap, her tabağa 4 elma koy.', (s) => s.seen.has('3x4')],
      ['Toplam 10 elma olsun, her tabakta eşit sayıda.', (s) => s.seen.has('2x5') || s.seen.has('5x2')],
      ['2 tabakta 5’er elma ile 5 tabakta 2’şer elmayı dene. Toplam değişti mi?', (s) => s.seen.has('2x5') && s.seen.has('5x2')],
    ],
  },
};
function eqStart(q) { const [a, b, c] = DENKLEM[q]; return { lx: a, lu: b, ru: c, bal: true }; }

const labState = {};
const getState = (kind) => (labState[kind] ||= LABS[kind].state());

/* ================= sayfa ================= */

export function lab3dCards() {
  return `<section class="l3-list" aria-labelledby="l3-list-h">
    <h3 id="l3-list-h">3B deney odası</h3>
    <p class="hint">Deneyi izleme, kendin yap. Her deneyin önce kısa bir anlatımı, sonra görevleri var.</p>
    <ul>${Object.entries(LABS).map(([k, L]) => {
      const a = ANLATIMLAR.find((x) => x.id === L.anim);
      return `<li><a href="#deney/adim-${k}"><span class="l3-card-t">${esc(L.title)}</span><span class="hint">${a ? `${a.sinif}. sınıf ${esc(a.ders)}` : ''}</span></a></li>`;
    }).join('')}</ul>
  </section>`;
}

export function renderLab3D(stage, kind) {
  const L = LABS[kind];
  const s = getState(kind);
  stage.className = 'stage solve';
  stage.innerHTML = `<div class="l3-root">
    <p><a class="back-link" href="#deney">${icon('back', 18)}Sanal deney</a></p>
    <div class="solve-head">
      <h2 id="stage-h" tabindex="-1">${esc(L.title)}</h2>
      <p class="lesson-body">${esc(L.intro)}</p>
    </div>
    <details class="l3-watch"><summary>Önce anlatımı izle</summary>${anlatimPlayer(L.anim, { labLink: false })}</details>
    <div class="lab3d">
      <div class="l3-view">
        <div class="l3-canvas" id="l3-canvas" role="img" aria-label=""></div>
        ${kind === 'ay' ? '<span class="l3-inset" id="l3-inset" aria-hidden="true"></span>' : ''}
        <p class="hint l3-drag">Sahneyi döndürmek için parmağını ya da fareni yana kaydır.</p>
        <button type="button" class="btn btn-quiet l3-reset" id="l3-reset">Görünümü sıfırla</button>
      </div>
      <div class="l3-panel">
        <div class="l3-controls" id="l3-controls"></div>
        <div class="l3-read" id="l3-read" aria-live="polite" aria-atomic="true"></div>
        <div class="l3-tasks" id="l3-tasks"></div>
        <div class="l3-row">
          <button type="button" class="btn btn-secondary" id="l3-save">${icon('check')}Gözlemimi kaydet</button>
          <span id="l3-listen"></span>
        </div>
      </div>
    </div>
    <div id="l3-extra"></div></div>`;
  const root = stage.querySelector('.l3-root');
  wireAnlatim(stage);
  stage.querySelector('h2').focus();

  let view = null;
  let doneBefore = new Set(L.tasks.map((t, i) => (t[1](s) ? i : -1)).filter((i) => i >= 0));
  const paint = (focusSel) => {
    const r = L.read(s);
    stage.querySelector('#l3-controls').innerHTML = L.controls(s);
    stage.querySelector('#l3-read').innerHTML = `<p class="l3-head">${esc(r.head)}</p><p>${esc(r.text)}</p>`;
    stage.querySelector('#l3-canvas').setAttribute('aria-label', r.scene);
    const inset = stage.querySelector('#l3-inset');
    if (inset) inset.textContent = `Dünya’dan görünüş: ${r.head}`;
    stage.querySelector('#l3-listen').innerHTML = listenBtn(`${r.head}. ${r.text}`, 'Dinle');
    const done = L.tasks.map((t) => t[1](s));
    const next = done.indexOf(false);
    stage.querySelector('#l3-tasks').innerHTML = `<h3>Görevler <span class="hint">${done.filter(Boolean).length} / ${L.tasks.length}</span></h3>
      <ol>${L.tasks.map((t, i) => `<li class="${done[i] ? 'is-done' : i === next ? 'is-next' : ''}">${done[i] ? '<span class="l3-ok" aria-hidden="true">✓</span>' : ''}<span>${esc(t[0])}</span>${done[i] ? '<span class="visually-hidden"> Tamamlandı.</span>' : ''}</li>`).join('')}</ol>
      ${next === -1 ? '<p class="l3-all">Bütün görevleri tamamladın. Gözlemini kaydetmeyi unutma.</p>' : ''}`;
    const fresh = done.map((d, i) => (d && !doneBefore.has(i) ? i : -1)).filter((i) => i >= 0);
    if (fresh.length) toast(`Görev tamam: ${L.tasks[fresh[0]][0]}`);
    doneBefore = new Set(done.map((d, i) => (d ? i : -1)).filter((i) => i >= 0));
    if (L.extra) stage.querySelector('#l3-extra').innerHTML = L.extra(s);
    if (focusSel) stage.querySelector(focusSel)?.focus();
    view?.update(s, r);
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || b.closest('.anim-player')) return;
    let sel = null;
    if (b.dataset.do) { L.act(s, b.dataset.do); sel = `[data-do="${b.dataset.do}"]`; }
    else if (b.dataset.pick) { s[b.dataset.pick] = b.dataset.v; L.act(s); sel = `[data-pick="${b.dataset.pick}"][data-v="${b.dataset.v}"]`; }
    else if (b.dataset.sort) { s.sort[b.dataset.sort] = b.dataset.v; sel = `[data-sort="${CSS.escape(b.dataset.sort)}"][data-v="${b.dataset.v}"]`; }
    else return;
    paint(sel);
    const again = stage.querySelector(sel);
    if (!again || again.disabled) { const rd = stage.querySelector('#l3-read'); rd.setAttribute('tabindex', '-1'); rd.focus(); }
  });
  root.addEventListener('input', (e) => {
    const inp = e.target.closest('input[data-set]');
    if (!inp) return;
    s[inp.dataset.set] = Number(inp.value);
    L.act(s);
    paint(`input[data-set="${inp.dataset.set}"]`);
  });
  stage.querySelector('#l3-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (btn.disabled) return;
    btn.disabled = true;
    const r = await offlinePost('/api/student/lab/trial', { lab: `3b-${kind}`, summary: L.read(s).summary }, '3B deney gözlemi');
    btn.disabled = false;
    if (r.status === 201 || r.status === 200) toast(r.queued ? 'Çevrimdışı kaydedildi; bağlantı gelince eşitlenecek.' : 'Gözlemin kaydedildi. Öğretmenin görebilir.');
    else toast('Kaydedilemedi. Biraz sonra tekrar dene.');
  });

  paint();
  mountView(stage.querySelector('#l3-canvas'), kind, s, L.read(s)).then((v) => {
    if (!stage.isConnected) return;
    view = v;
    if (!v) {
      const drag = stage.querySelector('.l3-drag'); if (drag) drag.hidden = true;
      const rst = stage.querySelector('#l3-reset'); if (rst) rst.hidden = true;
      const ins = stage.querySelector('#l3-inset'); if (ins) ins.hidden = true;
      const cv = stage.querySelector('#l3-canvas');
      if (cv) cv.innerHTML = document.documentElement.dataset.saver==='on'?'<p class="l3-nogl">Düşük veri açık. Deneyi düğmelerle yap, sonuçları oku veya dinle.</p>':'<p class="l3-nogl">Bu cihaz 3B görüntü gösteremiyor. Deney yine çalışır: düğmeleri kullan, ne olduğunu sağdaki yazıdan oku ya da Dinle’ye bas.</p>';
      return;
    }
    stage.querySelector('#l3-reset')?.addEventListener('click', () => v.resetView());
  });
}

/* ================= üç boyutlu görünüm ================= */

let THREE = null;
async function loadThree() {
  if (THREE) return THREE;
  try { THREE = await import('/vendor/three/three.module.js'); } catch { THREE = null; }
  return THREE;
}
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

async function mountView(host, kind, s, r) {
  if (document.documentElement.dataset.saver==='on'||!hasWebGL()) return null;
  const T = await loadThree();
  if (!T || !host.isConnected) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 16 / 10, 0.1, 200);
  const lab = BUILD[kind](T, scene, renderer);
  // Keep the night sky dark where its moon is the object of study.
  const paint = () => {
    const css = document.body.style.getPropertyValue('--cx-card');
    if (kind !== 'ay' && /^#[a-f0-9]{6}$/i.test(css)) scene.background = new T.Color(css);
  };
  const paletteObserver = new MutationObserver(paint);
  paletteObserver.observe(document.body, { attributes:true, attributeFilter:['data-palette','style'] });
  paint();
  const orbit = { yaw: lab.view.yaw, pitch: lab.view.pitch, r: lab.view.r };
  const target = new T.Vector3(...lab.view.target);
  const place = () => {
    camera.position.set(
      target.x + orbit.r * Math.cos(orbit.pitch) * Math.sin(orbit.yaw),
      target.y + orbit.r * Math.sin(orbit.pitch),
      target.z + orbit.r * Math.cos(orbit.pitch) * Math.cos(orbit.yaw),
    );
    camera.lookAt(target);
  };
  place();

  // sürükleyerek döndür: dokunmada yalnız yatay (sayfa kaymaya devam etsin), farede iki eksen
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  let drag = null;
  el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, type: e.pointerType }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    orbit.yaw -= (e.clientX - drag.x) * 0.008;
    if (drag.type === 'mouse') orbit.pitch = Math.min(1.35, Math.max(0.05, orbit.pitch + (e.clientY - drag.y) * 0.006));
    drag.x = e.clientX; drag.y = e.clientY;
    place(); dirty = true;
  });
  const end = () => { drag = null; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  const size = () => {
    const w = host.clientWidth || 600;
    const h = Math.round(w * (window.innerWidth < 700 ? 0.8 : 0.62));
    renderer.setSize(w, h, false);
    el.style.width = '100%';
    el.style.height = 'auto';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  let dirty = true;
  const ro = new ResizeObserver(size);
  ro.observe(host);
  size();

  lab.update(s, r, true);
  const clock = new T.Clock();
  let raf = 0;
  const loop = () => {
    if (!host.isConnected) { cancelAnimationFrame(raf); ro.disconnect(); paletteObserver.disconnect(); renderer.dispose(); return; }
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta());
    const moving = calm() ? false : lab.tick(dt);
    if (!moving && !dirty) return;
    dirty = false;
    lab.render(renderer, scene, camera);
  };
  loop();

  return {
    update: (st, rr) => { lab.update(st, rr, calm()); dirty = true; },
    resetView: () => { orbit.yaw = lab.view.yaw; orbit.pitch = lab.view.pitch; orbit.r = lab.view.r; place(); dirty = true; },
  };
}

/* ---------- yardımcılar ---------- */
function textSprite(T, text, { h = 0.5, bg = 'rgba(25,33,61,0.88)', fg = '#ffffff' } = {}) {
  const c = document.createElement('canvas');
  const draw = (t) => {
    const fs = 56, pad = 22;
    const ctx = c.getContext('2d');
    ctx.font = `600 ${fs}px Lexend, system-ui, sans-serif`;
    c.width = Math.ceil(ctx.measureText(t).width) + pad * 2;
    c.height = fs + pad * 1.4;
    ctx.font = `600 ${fs}px Lexend, system-ui, sans-serif`;
    ctx.fillStyle = bg;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, 0, c.width, c.height, 14); else ctx.rect(0, 0, c.width, c.height); ctx.fill();
    ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillText(t, c.width / 2, c.height / 2 + 2);
  };
  draw(text);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.renderOrder = 10;
  const fit = () => sp.scale.set((h * c.width) / c.height, h, 1);
  fit();
  // boyut değişince eski GPU dokusu bırakılır, yenisi baştan yüklenir
  sp.userData.set = (t) => { draw(t); tex.dispose(); tex.needsUpdate = true; fit(); };
  return sp;
}
function lights(T, scene, { sun = [4, 8, 5], amb = 0.55 } = {}) {
  scene.add(new T.HemisphereLight(0xffffff, 0xd9d4c7, amb));
  const d = new T.DirectionalLight(0xffffff, 2.2);
  d.position.set(...sun);
  d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024);
  d.shadow.camera.left = -6; d.shadow.camera.right = 6; d.shadow.camera.top = 6; d.shadow.camera.bottom = -6;
  scene.add(d);
  return d;
}
function woodTable(T, w = 12, d = 7) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d9b88f'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(120,80,40,${0.05 + Math.random() * 0.08})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const y = Math.random() * 256; g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 4); g.stroke(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.BoxGeometry(w, 0.3, d), new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  m.position.y = -0.15; m.receiveShadow = true;
  return m;
}
const approach = (cur, to, k) => cur + (to - cur) * k;

/* ---------- sahneler ---------- */
const BUILD = {
  ay(T, scene) {
    scene.background = new T.Color('#0d1326');
    // yıldızlar
    const sg = new T.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 600; i++) { const v = new T.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 20); pts.push(v.x, v.y, v.z); }
    sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xcfd6ff, size: 0.25, sizeAttenuation: true })));
    // Güneş solda (−x), ışık +x yönünde ilerler
    const sunPos = new T.Vector3(-16, 0, 0);
    const sun = new T.Mesh(new T.SphereGeometry(1.6, 32, 16), new T.MeshBasicMaterial({ color: '#ffcf5a' }));
    sun.position.copy(sunPos); scene.add(sun);
    const sunL = textSprite(T, 'Güneş', { h: 0.55 }); sunL.position.set(-16, -2.5, 0); scene.add(sunL);
    const light = new T.DirectionalLight(0xffffff, 3.2); light.position.copy(sunPos); light.target.position.set(0, 0, 0);
    scene.add(light, light.target);
    scene.add(new T.AmbientLight(0x404a70, 0.18));
    // ışık okları
    const arrows = new T.Group();
    for (let i = -1; i <= 1; i++) {
      const a = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(-11, 0, i * 2.2), 3.4, 0xffd27a, 0.5, 0.3);
      arrows.add(a);
    }
    scene.add(arrows);
    const lightL = textSprite(T, 'Güneş ışığı', { h: 0.6, bg: 'rgba(80,60,10,0.85)' }); lightL.position.set(-9.2, 1.1, 2.2); scene.add(lightL);
    // Dünya
    const ec = document.createElement('canvas'); ec.width = 256; ec.height = 128;
    const eg = ec.getContext('2d'); eg.fillStyle = '#2f6db5'; eg.fillRect(0, 0, 256, 128);
    eg.fillStyle = '#5aa66a';
    [[40, 40, 30, 22], [70, 80, 18, 26], [140, 35, 34, 18], [150, 75, 22, 30], [210, 50, 26, 20]].forEach(([x, y, w, h]) => { eg.beginPath(); eg.ellipse(x, y, w, h, 0.4, 0, 7); eg.fill(); });
    eg.fillStyle = '#eef3f7'; eg.fillRect(0, 0, 256, 9); eg.fillRect(0, 119, 256, 9);
    const et = new T.CanvasTexture(ec); et.colorSpace = T.SRGBColorSpace;
    const earth = new T.Mesh(new T.SphereGeometry(1.1, 48, 32), new T.MeshStandardMaterial({ map: et, roughness: 0.8 }));
    scene.add(earth);
    const earthL = textSprite(T, 'Dünya', { h: 0.55 }); earthL.position.set(0, 1.8, 0); scene.add(earthL);
    // yörünge
    const R = 4.6;
    const ring = new T.Mesh(new T.TorusGeometry(R, 0.02, 8, 128), new T.MeshBasicMaterial({ color: '#7f8cc4' }));
    ring.rotation.x = Math.PI / 2; scene.add(ring);
    for (let i = 0; i < 8; i++) {
      const th = (i * Math.PI) / 4;
      const dot = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), new T.MeshBasicMaterial({ color: '#aab4e8' }));
      dot.position.set(R * Math.cos(th + Math.PI), 0, -R * Math.sin(th + Math.PI)); scene.add(dot);
    }
    // Ay
    const mc = document.createElement('canvas'); mc.width = 256; mc.height = 128;
    const mg = mc.getContext('2d'); mg.fillStyle = '#b9b9b4'; mg.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 70; i++) { mg.fillStyle = `rgba(80,80,80,${0.12 + Math.random() * 0.2})`; mg.beginPath(); mg.arc(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 9, 0, 7); mg.fill(); }
    const mt = new T.CanvasTexture(mc); mt.colorSpace = T.SRGBColorSpace;
    const moon = new T.Mesh(new T.SphereGeometry(0.42, 48, 32), new T.MeshStandardMaterial({ map: mt, roughness: 0.95 }));
    scene.add(moon);
    const moonL = textSprite(T, 'Ay', { h: 0.5 }); scene.add(moonL);
    // Dünya'dan görünüş penceresi
    const eye = new T.PerspectiveCamera(11, 1, 0.1, 50);
    let ang = Math.PI, angTo = Math.PI; // pos 0 → Ay Güneş tarafında (−x)
    const setMoon = () => {
      moon.position.set(R * Math.cos(ang), 0, -R * Math.sin(ang));
      moonL.position.set(moon.position.x, 0.85, moon.position.z);
      eye.position.set(0, 0, 0);
      eye.up.set(0, 1, 0);
      eye.lookAt(moon.position);
    };
    setMoon();
    return {
      view: { yaw: 0.35, pitch: 0.95, r: 16, target: [-1.5, 0, 0] },
      update(st, rr, instant) {
        void rr;
        angTo = Math.PI + (st.pos * Math.PI) / 4;
        // en kısa yoldan dön
        while (angTo - ang > Math.PI) angTo -= 2 * Math.PI;
        while (ang - angTo > Math.PI) angTo += 2 * Math.PI;
        if (instant) { ang = angTo; setMoon(); }
      },
      tick(dt) {
        earth.rotation.y += dt * 0.25;
        if (Math.abs(angTo - ang) > 0.001) { ang = approach(ang, angTo, Math.min(1, dt * 5)); setMoon(); }
        return true;
      },
      render(renderer, sc, cam) {
        const size = renderer.getSize(new T.Vector2());
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, size.x, size.y);
        moonL.visible = true;
        renderer.render(sc, cam);
        // köşe pencere
        const w = Math.round(Math.min(size.x, size.y) * 0.36);
        const x = 12, y = size.y - w - 40; // sol üst köşe; yazısı HTML’de üstünde
        renderer.setScissorTest(true);
        renderer.setScissor(x - 3, y - 3, w + 6, w + 6);
        renderer.setViewport(x - 3, y - 3, w + 6, w + 6);
        renderer.setClearColor('#f2eadc'); renderer.clear();
        renderer.setScissor(x, y, w, w);
        renderer.setViewport(x, y, w, w);
        renderer.setClearColor('#05070f'); renderer.clear();
        moonL.visible = false; earthL.visible = false; sunL.visible = false; lightL.visible = false;
        eye.aspect = 1; eye.updateProjectionMatrix();
        earth.visible = false; ring.visible = false; arrows.visible = false;
        renderer.render(sc, eye);
        earth.visible = true; ring.visible = true; arrows.visible = true;
        moonL.visible = true; earthL.visible = true; sunL.visible = true; lightL.visible = true;
        renderer.setScissorTest(false);
        renderer.setClearColor('#000000');
      },
    };
  },

  madde(T, scene) {
    scene.background = new T.Color('#eef1f6');
    lights(T, scene);
    scene.add(woodTable(T, 10, 6));
    const glassMat = new T.MeshStandardMaterial({ color: '#dfefff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: T.DoubleSide, depthWrite: false });
    const rimMat = new T.MeshStandardMaterial({ color: '#9fb6cf', roughness: 0.3 });
    const kaplar = {
      bardak: { shape: 'cyl', r: 0.85, h: 2.6, open: true },
      kase: { shape: 'cyl', r: 1.7, h: 1.0, open: true },
      kutu: { shape: 'box', r: 1.25, h: 2.5, open: false },
    };
    const kapMesh = {};
    for (const [k, d] of Object.entries(kaplar)) {
      const g = new T.Group();
      if (d.shape === 'cyl') {
        const wall = new T.Mesh(new T.CylinderGeometry(d.r, d.r * 0.92, d.h, 48, 1, true), glassMat); wall.position.y = d.h / 2; g.add(wall);
        const bottom = new T.Mesh(new T.CircleGeometry(d.r * 0.92, 48), glassMat); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.01; g.add(bottom);
        const rim = new T.Mesh(new T.TorusGeometry(d.r, 0.03, 8, 64), rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = d.h; g.add(rim);
      } else {
        const box = new T.Mesh(new T.BoxGeometry(d.r * 2, d.h, d.r * 2), glassMat); box.position.y = d.h / 2; g.add(box);
        const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(d.r * 2, d.h, d.r * 2)), new T.LineBasicMaterial({ color: '#7d93ad' })); edges.position.y = d.h / 2; g.add(edges);
      }
      g.visible = false;
      scene.add(g); kapMesh[k] = g;
    }
    const N = 64, pr = 0.13;
    const colors = { kati: '#bfe3ff', sivi: '#2f7fd6', gaz: '#c9ced8' };
    const mat = new T.MeshStandardMaterial({ color: colors.sivi, roughness: 0.25 });
    const inst = new T.InstancedMesh(new T.SphereGeometry(pr, 14, 10), mat, N);
    inst.castShadow = true; scene.add(inst);
    const cur = Array.from({ length: N }, () => new T.Vector3(0, 0.5, 0));
    const tgt = Array.from({ length: N }, () => new T.Vector3());
    const vel = Array.from({ length: N }, () => new T.Vector3().randomDirection().multiplyScalar(1.4));
    const label = textSprite(T, '', { h: 0.42 }); scene.add(label);
    let mode = 'sivi', kap = kaplar.bardak, t = 0;
    const dummy = new T.Object3D();
    const inside = (p, d, pad) => (d.shape === 'cyl' ? Math.hypot(p.x, p.z) < d.r * 0.9 - pad : Math.abs(p.x) < d.r - pad && Math.abs(p.z) < d.r - pad);
    const layout = () => {
      const sp = 0.3;
      if (mode === 'kati') {
        let i = 0;
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) tgt[i++].set((x - 1.5) * sp, 0.15 + y * sp, (z - 1.5) * sp);
      } else if (mode === 'sivi') {
        const cells = [];
        for (let y = 0; y < 20 && cells.length < N; y++) {
          const row = [];
          for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) { const p = new T.Vector3(x * sp, 0.15 + y * sp * 0.9, z * sp); if (inside(p, kap, 0.12)) row.push(p); }
          row.sort((a, b) => a.length() - b.length());
          cells.push(...row);
        }
        for (let i = 0; i < N; i++) tgt[i].copy(cells[i] || cells[cells.length - 1]);
      } else {
        for (let i = 0; i < N; i++) {
          let p; let n = 0;
          do { p = new T.Vector3((Math.random() * 2 - 1) * kap.r, 0.15 + Math.random() * (kap.h + (kap.open ? 2 : 0) - 0.3), (Math.random() * 2 - 1) * kap.r); n++; } while (!inside(p, kap, 0.1) && n < 30);
          tgt[i].copy(p);
        }
      }
    };
    const draw = () => {
      for (let i = 0; i < N; i++) { dummy.position.copy(cur[i]); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); }
      inst.instanceMatrix.needsUpdate = true;
    };
    draw();
    return {
      view: { yaw: 0.5, pitch: 0.45, r: 8.5, target: [0, 1.1, 0] },
      update(st, rr, instant) {
        mode = st.m; kap = kaplar[st.k];
        Object.entries(kapMesh).forEach(([k, g]) => { g.visible = k === st.k; });
        mat.color.set(colors[mode]);
        mat.transparent = mode === 'gaz'; mat.opacity = mode === 'gaz' ? 0.75 : 1;
        layout();
        label.userData.set(`${MADDE[mode].ad} · ${MADDE[mode].hal}`);
        label.position.set(0, kap.h + 0.7 + (kap.open && mode === 'gaz' ? 1.6 : 0), 0);
        if (instant) { for (let i = 0; i < N; i++) cur[i].copy(tgt[i]); draw(); }
      },
      tick(dt) {
        t += dt;
        for (let i = 0; i < N; i++) {
          if (mode === 'gaz') {
            cur[i].addScaledVector(vel[i], dt);
            const top = kap.h + (kap.open ? 2.2 : 0) - 0.15;
            if (cur[i].y < 0.15 || cur[i].y > top) { vel[i].y *= -1; cur[i].y = Math.min(top, Math.max(0.15, cur[i].y)); }
            if (!inside(cur[i], kap, 0.1) && cur[i].y < kap.h + 0.05) { vel[i].x *= -1; vel[i].z *= -1; cur[i].x *= 0.97; cur[i].z *= 0.97; }
            if (kap.open && cur[i].y > kap.h && Math.hypot(cur[i].x, cur[i].z) > kap.r * 1.5) { vel[i].x *= -1; vel[i].z *= -1; }
          } else {
            const j = mode === 'kati' ? 0.012 : 0.04;
            cur[i].lerp(tgt[i], Math.min(1, dt * 4));
            cur[i].x += Math.sin(t * 9 + i) * j * dt * 10; cur[i].z += Math.cos(t * 7 + i * 1.3) * j * dt * 10;
          }
        }
        draw();
        return true;
      },
      render(renderer, sc, cam) { renderer.render(sc, cam); },
    };
  },

  terazi(T, scene) {
    scene.background = new T.Color('#f1efe9');
    lights(T, scene, { sun: [3, 9, 6] });
    scene.add(woodTable(T, 12, 6));
    const metal = new T.MeshStandardMaterial({ color: '#8f98a8', metalness: 0.7, roughness: 0.35 });
    const base = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 0.25, 32), metal); base.position.y = 0.12; base.castShadow = true; scene.add(base);
    const pole = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 3, 16), metal); pole.position.y = 1.6; pole.castShadow = true; scene.add(pole);
    const beam = new T.Group(); beam.position.y = 3.1; scene.add(beam);
    const bar = new T.Mesh(new T.BoxGeometry(6.4, 0.14, 0.18), metal); bar.castShadow = true; beam.add(bar);
    const pivot = new T.Mesh(new T.SphereGeometry(0.18, 16, 12), metal); pivot.position.y = 3.1; scene.add(pivot);
    const eqL = textSprite(T, '', { h: 0.55 }); eqL.position.set(0, 4.3, 0); scene.add(eqL);
    const pans = [-3, 3].map((x) => {
      const g = new T.Group();
      const pan = new T.Mesh(new T.CylinderGeometry(1.45, 1.25, 0.1, 40), new T.MeshStandardMaterial({ color: '#c9cfd8', metalness: 0.5, roughness: 0.4 })); pan.receiveShadow = true; pan.castShadow = true; g.add(pan);
      const rod = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1.6, 8), metal);
      rod.position.set(0, 0.8, -1.05); g.add(rod);
      const arm = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 1.05), metal);
      arm.position.set(0, 1.6, -0.52); g.add(arm);
      g.userData.x = x;
      scene.add(g);
      const items = new T.Group(); g.add(items);
      return { g, items };
    });
    const xMat = new T.MeshStandardMaterial({ color: '#2f62b0', roughness: 0.45 });
    const uMat = new T.MeshStandardMaterial({ color: '#f0be45', roughness: 0.5 });
    const xGeo = new T.BoxGeometry(0.62, 0.62, 0.62);
    const uGeo = new T.CylinderGeometry(0.2, 0.2, 0.24, 20);
    let tilt = 0, tiltTo = 0;
    const fill = (items, nx, nu) => {
      items.traverse((o) => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } });
      items.clear();
      for (let i = 0; i < nx; i++) {
        const m = new T.Mesh(xGeo, xMat); m.castShadow = true;
        m.position.set((i % 2) * 0.7 - 0.35 * (nx > 1 ? 1 : 0), 0.36 + Math.floor(i / 2) * 0.64, -0.5);
        const l = textSprite(T, 'x', { h: 0.5, bg: 'rgba(0,0,0,0)' }); l.position.set(0, 0.02, 0.34); m.add(l);
        items.add(m);
      }
      for (let i = 0; i < nu; i++) {
        const m = new T.Mesh(uGeo, uMat); m.castShadow = true;
        const layer = Math.floor(i / 10), k = i % 10;
        m.position.set(((k % 5) - 2) * 0.44, 0.17 + layer * 0.25, (nx ? 0.35 : 0) + (Math.floor(k / 5) - 0.5) * 0.44);
        items.add(m);
      }
    };
    const place = () => {
      beam.rotation.z = tilt;
      pans.forEach((p) => {
        const x = p.g.userData.x;
        p.g.position.set(x * Math.cos(tilt), 3.1 + x * Math.sin(tilt) - 1.6, 0);
      });
    };
    place();
    return {
      view: { yaw: 0, pitch: 0.32, r: 10.5, target: [0, 2.2, 0] },
      update(st, rr, instant) {
        fill(pans[0].items, st.lx, st.lu);
        fill(pans[1].items, 0, st.ru);
        tiltTo = -(rr.tiltSign || 0) * 0.16; // sağ ağırsa sağ uç aşağı
        eqL.userData.set(eqText(st));
        if (instant) { tilt = tiltTo; place(); }
      },
      tick(dt) {
        if (Math.abs(tilt - tiltTo) < 0.0005) return false;
        tilt = approach(tilt, tiltTo, Math.min(1, dt * 4)); place();
        return true;
      },
      render(renderer, sc, cam) { renderer.render(sc, cam); },
    };
  },

  carpma(T, scene) {
    scene.background = new T.Color('#f4f1ea');
    lights(T, scene);
    scene.add(woodTable(T, 14, 6));
    const plateMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 });
    const plateGeo = new T.CylinderGeometry(0.95, 0.75, 0.08, 40);
    const appleMat = new T.MeshStandardMaterial({ color: '#c8322c', roughness: 0.35 });
    const stemMat = new T.MeshStandardMaterial({ color: '#6b4423' });
    const leafMat = new T.MeshStandardMaterial({ color: '#4f9a4a' });
    const appleGeo = new T.SphereGeometry(0.26, 24, 16); appleGeo.scale(1, 0.9, 1);
    const stemGeo = new T.CylinderGeometry(0.02, 0.025, 0.16, 6);
    const leafGeo = new T.SphereGeometry(0.08, 8, 6); leafGeo.scale(1.6, 0.3, 0.8);
    const root = new T.Group(); scene.add(root);
    const sumL = textSprite(T, '', { h: 0.55 }); sumL.position.set(0, 2.6, 0); scene.add(sumL);
    const drops = [];
    const makeApple = () => {
      const g = new T.Group();
      const a = new T.Mesh(appleGeo, appleMat); a.castShadow = true; g.add(a);
      const s = new T.Mesh(stemGeo, stemMat); s.position.y = 0.27; g.add(s);
      const l = new T.Mesh(leafGeo, leafMat); l.position.set(0.08, 0.3, 0); l.rotation.z = -0.5; g.add(l);
      return g;
    };
    return {
      view: { yaw: 0, pitch: 0.75, r: 10.5, target: [0, 0.4, 0.2] },
      update(st, rr, instant) {
        root.traverse((o) => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } });
        root.clear(); drops.length = 0;
        const gap = 2.3;
        for (let p = 0; p < st.t; p++) {
          const x = (p - (st.t - 1) / 2) * gap;
          const plate = new T.Mesh(plateGeo, plateMat); plate.position.set(x, 0.04, 0); plate.receiveShadow = true; plate.castShadow = true; root.add(plate);
          const nl = textSprite(T, String(st.e), { h: 0.42 }); nl.position.set(x, 1.35, 0); root.add(nl);
          for (let i = 0; i < st.e; i++) {
            const ap = makeApple();
            const a = st.e === 1 ? 0 : (i / st.e) * Math.PI * 2;
            const rr2 = st.e === 1 ? 0 : 0.48;
            ap.position.set(x + Math.cos(a) * rr2, 0.3, Math.sin(a) * rr2);
            ap.rotation.y = i;
            root.add(ap);
            if (!instant) { ap.userData.y = ap.position.y; ap.position.y += 1.2 + i * 0.15; drops.push(ap); }
          }
        }
        sumL.userData.set(`${Array(st.t).fill(st.e).join(' + ')} = ${st.t} × ${st.e} = ${st.t * st.e}`);
      },
      tick(dt) {
        let moving = false;
        for (const ap of drops) {
          if (ap.position.y > ap.userData.y + 0.001) { ap.position.y = Math.max(ap.userData.y, ap.position.y - dt * 4); moving = true; }
        }
        return moving;
      },
      render(renderer, sc, cam) { renderer.render(sc, cam); },
    };
  },
};
