const CACHE = 'miminko-v7';
const FILES = ['./', 'index.html', 'config.js', 'firebase.js', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'pdf/jspdf.umd.min.js', 'pdf/jspdf.plugin.autotable.min.js', 'pdf/roboto-regular.ttf', 'pdf/roboto-bold.ttf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Jen vlastní soubory aplikace: síť napřed (kvůli aktualizacím), cache jako záloha offline.
// Spojení na databázi (jiná doména) service worker nechává být.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // cache:'no-cache' = vždy se zeptat serveru, ať se nové verze projeví hned
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
