// Offline-Cache für die App-Dateien: liefert sofort aus dem Cache und aktualisiert im Hintergrund.
const CACHE = 'chor-anstimmen-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  // Jede Datei einzeln, damit eine fehlende Datei nicht den ganzen Offline-Cache verhindert
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    let cached = await cache.match(req, { ignoreSearch: true });
    // Seitenaufruf (z.B. vom Startbildschirm) mit leicht anderer Adresse: trotzdem die App liefern
    if (!cached && req.mode === 'navigate') cached = await cache.match('index.html') || await cache.match('./');
    const net = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; })
      .catch(() => cached || new Response('Offline – App noch nicht gespeichert. Bitte einmal mit Internet öffnen.',
        { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    return cached || net;
  }));
});
