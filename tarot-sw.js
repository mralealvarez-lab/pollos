// Service worker de TarotPollo: red primero, caché como respaldo sin conexión.
// Solo controla tarot.html y solo toca sus propias cachés: el resto del sitio usa sw.js.
const PREFIJO = 'tarotpollo-';
const CACHE = PREFIJO + 'v1';
const ARCHIVOS = ['tarot.html', 'tarot.webmanifest', 'tarot-icon-180.png', 'tarot-icon-192.png', 'tarot-icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
