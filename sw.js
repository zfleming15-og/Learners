/* Critter Quest offline helper: keeps a copy of the game so it opens without internet.
   Network first (so updates show up right away), saved copy when offline. */
const CACHE = 'critter-quest-v6';
const FILES = ['./', './index.html', './critter.html', './icon-critter.png', './icon-192.png', './icon-512.png', './manifest.webmanifest', './privacy.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // never touch the cloud (Supabase) calls
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('./critter.html'))));
});
