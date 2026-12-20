// Kriz modunu doğrudan açan cihaz yalnızca kısa ders paketini indirir.
// Oyun, deney, 3B, diğer roller ve büyük görseller açıldıkça saklanır.
const SHELL_CACHE = 'esit-sinif-shell-v67';
const MINI_ASSETS = ['/minik/', '/minik/mini.css','/minik/play.js','/minik/audio.js','/minik/art.js','/minik/mini.js','/img/logo.svg',
  ...['pati','pof','bilge','tosbi','buz','bal'].map(id=>'/img/pets/'+id+'.webp')];
const LOCAL_UI=['/js/speech.js','/js/i18n.js','/js/i18n-start.js','/js/labels.js','/css/locales.css']
const SHELL_ASSETS = [
  '/js/speech.js',
  '/js/i18n.js','/js/i18n-start.js','/js/labels.js','/css/locales.css',
  '/css/mini-entry.css','/js/learning-look.js','/css/learning-look.css','/css/adult.css',
  '/lab/','/lab/lab.js','/lab/lab.css','/lab/badges.js','/lab/physics.js','/lab/workbench.js','/lab/tema.css','/lab/measure.js','/lab/depth.js','/js/lesson-3d.js','/lab/guide.js','/lab/voice.js','/lab/lessons.js',
  '/js/oer.js','/js/oer-analyze.js','/js/oer-editor.js','/js/oer-art.js','/css/oer.css','/oer-data.json',
  '/css/future.css','/js/future.js','/js/jobs.js','/js/participation.js',
  '/css/bridge.css','/js/bridge.js','/js/bridge-ar.js','/js/bridge-menu.js','/dil/lessons.json','/js/arabic-cards.js',
  '/js/study-look.js', '/css/study-look.css',
  '/kriz.html','/js/kriz.js','/js/lessons.js','/js/kriz-store.js','/css/kriz.css',
  '/', '/ogrenci.html', '/canta.html', '/book.svg', '/img/logo.svg', '/img/roles.svg', '/ders/people.svg',
  '/js/bag.js', '/js/reader.js', '/css/bag.css',
  '/js/login.js', '/js/ogrenci.js', '/js/a11y-boot.js', '/js/common.js', '/js/erisim.js',
  '/js/offline.js', '/js/profile.js', '/js/learning.js', '/js/appearance.js',
  '/js/skins.js', '/js/skin-art.js', '/js/pets.js', '/js/colors.js', '/js/color-art.js',
  '/js/guardian.js', '/js/voice.js', '/js/answers.js', '/js/paths.js', '/js/workshop.js',
  '/js/esitlik.js', '/js/card-languages.js', '/js/tour.js', '/js/sesli-cevap.js',
  '/js/s-hub.js', '/js/s-lab.js', '/js/lab3d.js', '/js/step-diagram.js',
  '/js/anlatim-katalog.js', '/js/anlatim-oynat.js', '/vendor/qrcode-generator/qrcode.mjs',
  '/css/app.css', '/css/student-4.css', '/css/denk.css', '/css/a11y-4.css',
  '/css/yuz.css', '/css/dil.css', '/css/cocuk.css', '/css/flow.css', '/css/guardian.css',
  '/css/workspace.css', '/css/skins.css', '/css/pets.css', '/css/colors.css', '/css/profile.css',
  '/fonts/lexend-latin.woff2', '/fonts/lexend-latin-ext.woff2',
  '/js/theme.js', '/css/theme.css',
];

const BENCH_DEPS=['/vendor/three/three.module.js',...['controls/OrbitControls','renderers/CSS2DRenderer','environments/RoomEnvironment','geometries/RoundedBoxGeometry'].map(s=>'/vendor/three/addons/'+s+'.js')]
const BENCH_UI=['/lab/workbench.js','/lab/tema.css','/lab/physics.js','/js/lesson-3d.js',...LOCAL_UI,'/js/learning-look.js','/css/learning-look.css','/js/study-look.js','/css/study-look.css','/js/color-art.js','/js/skin-art.js','/js/a11y-boot.js']
const isBench=p=>/^\/lab\/deneyler\/[a-z-]+\.html$/.test(p)
const VOICE_FILES=['/vendor/voice/worker.js','/vendor/voice/espeak-ng.js','/vendor/voice/espeak-ng.data']
const CRISIS_ASSETS = [
  ...LOCAL_UI,
  '/kriz.html', '/js/kriz.js', '/js/lessons.js', '/js/kriz-store.js', '/css/kriz.css',
  '/js/study-look.js', '/css/study-look.css', '/js/color-art.js', '/js/skin-art.js',
  '/js/a11y-boot.js', '/book.svg', '/fonts/lexend-latin.woff2', '/fonts/lexend-latin-ext.woff2'
];
const managed = key => key.startsWith('esit-sinif-') || key.startsWith('denk-shell-');

// Birden fazla sekme aynı anda indirirse tek işlemi paylaş. addAll kısmi
// dosyaları yayımlamaz. Bağlantı geri gelince eksikler yeniden denenebilir.
let preparing;
function prepareStudent() {
  if (!preparing) preparing = (async () => {
    const cache = await caches.open(SHELL_CACHE);
    const saved = new Set((await cache.keys()).map(r => r.url));
    const missing = SHELL_ASSETS.filter(path => !saved.has(new URL(path, self.location.origin).href));
    if (missing.length) await cache.addAll(missing.map(path=>new Request(path,{cache:'reload'})));
  })().finally(() => { preparing = null; });
  return preparing;
}

async function needsStudent() {
  const pages = await self.clients.matchAll({ type:'window', includeUncontrolled:true });
  if (pages.some(p => /^\/ogrenci(?:\.html)?$/.test(new URL(p.url).pathname))) return true;
  // Güncelleme sırasında öğrencinin daha önce indirdiği kabuğu küçültme.
  for (const name of (await caches.keys()).filter(managed)) {
    if (await caches.match('/ogrenci.html', { cacheName:name, ignoreVary:true })) return true;
  }
  return false;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (await needsStudent()) await prepareStudent();
    else await (await caches.open(SHELL_CACHE)).addAll(CRISIS_ASSETS);
    // Keep the speech engine available offline, without blocking updates on a missing optional file.
    try{await (await caches.open(SHELL_CACHE)).addAll(VOICE_FILES)}catch{}
    // Refill previously downloaded language and game packs before replacing the old cache.
    const previous = (await caches.keys()).filter(k => k!==SHELL_CACHE && managed(k));
    if (previous.length) {
      const saved = new Set();
      for (const name of previous) {
        for (const req of await (await caches.open(name)).keys()) saved.add(new URL(req.url).pathname);
      }
      const wanted = new Set();
      if (saved.has('/js/i18n-packs.js')) LANG_FILES.forEach(x => wanted.add(x));
      if (saved.has('/vendor/three/three.module.js')) wanted.add('/vendor/three/three.module.js')
      for(const path of saved)if(isBench(path)){wanted.add(path);[...BENCH_DEPS,...BENCH_UI].forEach(dep=>wanted.add(dep))}
      for(const path of saved)if(/^\/(?:vendor\/voice\/(?:neural\/[a-z0-9.-]+|notes\/[a-f0-9]+\.mp3)|oer\/tr\d+\.mp3|dil\/ses\/tr[kw]?\d+\.mp3)$/.test(path))wanted.add(path)
      if (saved.has('/minik/')) MINI_ASSETS.forEach(x => wanted.add(x));
      for(const path of saved) if(/^\/(?:lab\/sesler\/[a-z-]+\.json|vendor\/voice\/tr\d+\.wav)$/.test(path))wanted.add(path)
      for (const path of saved) if (/^\/minik\/sound(?:-(?:ar|fr|en|de))?\.json$/.test(path)) wanted.add(path);
      const current=await caches.open(SHELL_CACHE);
      for(const path of wanted)if(await current.match(path,{ignoreVary:true}))wanted.delete(path);
      if(wanted.size)await current.addAll([...wanted]);
    }
    await self.skipWaiting();
  })());
});
const LANG_FILES=['/js/i18n-packs.js','/js/i18n-student.js','/js/i18n-lab.js','/js/i18n-ku.js','/js/bridge-ar.js']
self.addEventListener('message', event => {
  if(event.data?.type==='denk:cache-locales'){
    event.waitUntil((async()=>{
      const cache=await caches.open(SHELL_CACHE)
      const missing=(await Promise.all(LANG_FILES.map(async x=>await cache.match(x,{ignoreVary:true})?null:x))).filter(Boolean)
      if(missing.length)await cache.addAll(missing)
    })().catch(()=>{}))
    return
  }
  if (event.data?.type === 'denk:prepare-mini') {
    event.waitUntil((async()=>{
      const cache=await caches.open(SHELL_CACHE)
      const files=[...MINI_ASSETS,...LOCAL_UI,...CRISIS_ASSETS.filter(k=>k.startsWith('/fonts/')||k.includes('study-look')||k.includes('-art.js')||k.includes('a11y-boot'))]
      const locale=event.data.locale
      const local=['ar','en','de','fr'].includes(locale)
      if(local)files.push(...LANG_FILES)
      if(event.data.sound)files.push('/minik/sound'+(local?'-'+locale:'')+'.json')
      const missing=(await Promise.all(files.map(async x=>(await cache.match(x,{ignoreVary:true}))?null:x))).filter(Boolean)
      if(missing.length)await cache.addAll(missing)
    })().then(()=>event.ports[0]?.postMessage({ok:true}),()=>event.ports[0]?.postMessage({ok:false})))
    return
  }
  if(event.data?.type==='denk:bench'&&isBench(event.data.path)){
    event.waitUntil((async()=>{
      const cache=await caches.open(SHELL_CACHE)
      const paths=[...BENCH_DEPS,event.data.path,...BENCH_UI]
      const missing=(await Promise.all(paths.map(async path=>await cache.match(path,{ignoreVary:true})?null:path))).filter(Boolean)
      if(missing.length)await cache.addAll(missing)
    })().catch(()=>{}))
    return
  }
  if(event.data?.type==='denk:lab-3d'){
    event.waitUntil((async()=>{
      const cache=await caches.open(SHELL_CACHE)
      const path='/vendor/three/three.module.js'
      if(!await cache.match(path,{ignoreVary:true}))await cache.add(path)
    })().catch(()=>{}))
    return
  }
  if (event.data?.type === 'denk:prepare-lab') {
    event.waitUntil((async () => {
      const cache = await caches.open(SHELL_CACHE)
      const assets = [...SHELL_ASSETS.filter(x=>x.startsWith('/lab/')), '/js/lesson-3d.js', '/img/logo.svg','/js/offline.js','/js/common.js','/js/learning-look.js','/css/learning-look.css']
      const missing = (await Promise.all(assets.map(async x=>(await cache.match(x,{ignoreVary:true}))?null:x))).filter(Boolean)
      if (missing.length) await cache.addAll(missing)
    })())
    return
  }
  if (event.data?.type !== 'denk:prepare-student') return;
  event.waitUntil(prepareStudent().then(
    () => event.ports[0]?.postMessage({ cache:SHELL_CACHE }),
    () => event.ports[0]?.postMessage({ cache:null })
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k !== SHELL_CACHE && managed(k))
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Barındırma hizmeti .html uzantısını kaldırabilir. Sadece bilinen statik
// ekranlarda arama parametrelerini atla. Öğrenci verisi ve API burada saklanmaz.
function keyFor(url) {
  if(isBench(url.pathname+'.html'))return url.pathname+'.html';
  if(['/minik','/minik/','/minik/index','/minik/index.html'].includes(url.pathname))return '/minik/';
  if(url.pathname.startsWith('/minik/'))return url.pathname;
  if (['/lab','/lab/index','/lab/index.html'].includes(url.pathname)) return '/lab/';
  if (/^\/(?:index(?:\.html)?)?$/.test(url.pathname)) return '/';
  const page = /^\/(ogrenci|kriz|canta|ogretmen|veli|yazdir)(?:\.html)?$/.exec(url.pathname);
  if (page) return '/' + page[1] + '.html';
  if (/^\/(?:ders|simsek|lab|oyun)\/$/.test(url.pathname)) return url.pathname;
  if (/^\/(?:oer|anlatim|dil|css|ders|fonts|hafta|img|js|lab|oyun|simsek|vendor)\//.test(url.pathname)
      || SHELL_ASSETS.includes(url.pathname) || url.pathname === '/esitlik.json') return url.pathname + url.search;
  return null;
}
function directResponse(res) {
  // Navigasyon istekleri yönlendirme izi olan yanıtları kabul etmeyebilir.
  return res.redirected ? new Response(res.body, {status:res.status, statusText:res.statusText, headers:res.headers}) : res;
}
// İlk yüklemede SW henüz etkin değilse dekoratif görseller önbelleğe
// girmemiş olabilir. Metinlerin yanında küçük, çevrimdışı simgeler göster.
function imageFallback(key) {
  const icons = {
    '/img/nesne-odev.webp': 'M15 8h24v32H9V8h6m2 10h14m-14 7h14m-14 7h9',
    '/img/nesne-soru.webp': 'M6 24a18 18 0 1 1 36 0 18 18 0 1 1-36 0M18 19a6 6 0 1 1 9 5q-3 2-3 4m0 6v.1',
    '/img/nesne-deney.webp': 'M17 6h14M19 6v14L8 37q-2 4 3 4h26q5 0 3-4L29 20V6M15 27h18',
    '/img/nesne-kesfet.webp': 'M6 24a18 18 0 1 1 36 0 18 18 0 1 1-36 0M33 15l-6 12-12 6 6-12Z'
  };
  const symbol = key.startsWith('/img/pets/')
    ? '<g fill="#5846c5"><circle cx="10" cy="21" r="4"/><circle cx="19" cy="12" r="4"/><circle cx="29" cy="12" r="4"/><circle cx="38" cy="21" r="4"/><path d="M24 39q-18 6-10-10 10-15 20 0 8 16-10 10"/></g>'
    : icons[key] && '<path fill="none" stroke="#5846c5" stroke-width="3" stroke-linecap="round" d="' + icons[key] + '"/>';
  if (symbol) return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' + symbol + '</svg>',
    {headers:{'Content-Type':'image/svg+xml'}});
}
// Only the public, static entry document is network-first. Never store login
// parameters or accept a captive portal as the offline entry page.
async function entry(cache,hit) {
  const controller = new AbortController();
  const timer = hit && setTimeout(()=>controller.abort(),3500);
  try {
    const fresh = await fetch('/', {cache:'no-cache',signal:controller.signal});
    if (fresh.ok && !fresh.redirected && fresh.headers.get('content-type')?.includes('text/html')) {
      const html = await fresh.clone().text();
      if (html.includes('id="app-language"') && html.includes('id="people"') && !html.includes('id="entry-ar"')) {
        if(hit || await cache.match('/ogrenci.html',{ignoreVary:true})) {
          try { await cache.put('/', fresh.clone()); } catch {}
        }
        return fresh;
      }
    }
    if(!hit)return fresh;
  } catch(error) {
    if(!hit)throw error;
  } finally { clearTimeout(timer); }
  return directResponse(hit);
}
async function serve(request, key) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(key, {ignoreVary:true});
  if (key==='/' && request.mode==='navigate') return entry(cache,hit);
  if (hit && request.cache !== 'reload' && request.cache !== 'no-cache') return directResponse(hit);
  let res;
  try {
    res = await fetch(request);
  } catch (err) {
    if (hit) return directResponse(hit);
    const icon = imageFallback(key);
    if (icon) return icon;
    throw err;
  }
  if (res.status === 200 && res.type === 'basic' && !SHELL_ASSETS.includes(key)) {
    try { await cache.put(key, res.clone()); } catch { /* Kota doluysa ağ yanıtını göster. */ }
  }
  return res;
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('Range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const key = keyFor(url);
  if (key) event.respondWith(serve(req, key));
});
