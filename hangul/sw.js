// 한글 편집기 오프라인 캐시. 연결돼 있으면 늘 새 판을 받고, 안 되거나 느리면 받아 둔 것을 연다.
const CACHE = 'hangul-62d6dc12aa', FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hangul-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(self.registration.scope)) return;
  const saved = u => caches.open(CACHE).then(c => c.match(u, { ignoreSearch: true }));
  if (q.mode !== 'navigate') { e.respondWith(saved(q).then(r => r || fetch(q))); return; }
  const home = [self.registration.scope, self.registration.scope + 'index.html'].includes(q.url.split(/[?#]/)[0]); if (!home) return;
  const net = fetch(q).then(async r => { if (r.ok && !r.redirected) { const copy = r.clone(); await (await caches.open(CACHE)).put('./', copy); } return r; });
  e.respondWith(Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, 4000, null))]).then(r => r || saved('./')).then(r => r || net)); e.waitUntil(net.catch(() => {}));
});
