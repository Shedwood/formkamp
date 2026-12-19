// Formkamp offline-støtte. Henter bare appens egne filer, sender aldri data ut.
// Nettet først (uten mellomlager), så oppdateringer kommer med en gang. Lagret kopi brukes bare uten nett.
const V = 'formkamp-v11';
const FILES = ['./', 'index.html', 'app.js', 'anim.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/archivo-latin-400-normal.woff2', 'fonts/archivo-latin-600-normal.woff2', 'fonts/archivo-latin-800-normal.woff2', 'fonts/archivo-black-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  const key = nav ? 'index.html' : u.pathname.endsWith('/') ? './' : e.request;
  e.respondWith(fetch(nav ? u.origin + u.pathname : u.href, { cache: 'no-cache', credentials: 'same-origin' })
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(key, c)); } return r; })
    .catch(() => caches.match(key).then(r => r || caches.match('index.html'))));
});
