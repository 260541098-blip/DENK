const shell = 'denk-shell-5'
const files = [
  '/',
  '/app.js',
  '/queue.js',
  '/style.css',
  '/icons.js',
  '/room.svg',
  '/people.svg',
  '/logo.svg',
  '/lexend-latin.woff2',
  '/lexend-latin-ext.woff2',
]
const optionalFiles = ['/img/logo.svg']
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(shell)
      .then((c) =>
        c
          .addAll(files)
          .then(() => Promise.all(optionalFiles.map((f) => c.add(f).catch(() => {})))),
      )
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all([
          ...keys.filter((k) => k !== shell && k.startsWith('denk-shell-')).map((k) => caches.delete(k)),
          self.clients.claim(),
        ]),
      ),
  ),
)
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (
    e.request.method === 'GET' &&
    u.origin === location.origin &&
    (files.includes(u.pathname) || optionalFiles.includes(u.pathname))
  ) {
    e.respondWith(fetch(e.request).catch(() => caches.match(u.pathname, { cacheName: shell })))
  }
})
