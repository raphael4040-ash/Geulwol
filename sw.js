// 글월 오프라인 캐시 (자동 생성)
const CACHE = 'geulwol-my2myq4g'
const FILES = ["./","./pad/","./assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","./assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","./assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","./assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","./assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","./assets/KaTeX_Main-Bold-Cx986IdX.woff2","./assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","./assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","./assets/KaTeX_Main-Regular-B22Nviop.woff2","./assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","./assets/KaTeX_Math-Italic-t53AETM-.woff2","./assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","./assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","./assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","./assets/KaTeX_Script-Regular-D3wIWfF6.woff2","./assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","./assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","./assets/KaTeX_Size3-Regular-gV2CO0n9.woff2","./assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","./assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","./assets/main-C7E3I7ZI.js","./assets/main-D3-cxbsO.css","./assets/mathlive-static-DlyCrmEk.css","./assets/mathlive.min-DQI6TdzY.js","./assets/pad-2r5A0RvT.js","./assets/pad-tmORIbyU.css","./assets/selftest-DL11QjgN.js","./icons/icon-192.png","./icons/icon-512-maskable.png","./icons/icon-512.png","./icons/icon.svg","./index.html","./manifest.webmanifest","./pad/index.html","./pad/manifest.webmanifest"]
// 새 판을 받을 때 브라우저 HTTP 캐시(깃허브 페이지는 10분)를 거치지 않는다: 거치면 새 캐시에 옛 index.html 이 들어가 한 판 늦은 화면이 계속 나온다
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())) })
// 바로 앞 판의 캐시는 하나 남겨 둔다: 이미 열려 있던 옛 화면이 수식 편집기 같은 나중 파일을 계속 불러올 수 있게
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => { const old = ks.filter(k => k.startsWith('geulwol-') && k !== CACHE).sort((a, b) => parseInt(b.slice(8), 36) - parseInt(a.slice(8), 36)); return Promise.all([...old.slice(1)].map(k => caches.delete(k))) }).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  // 같은 사이트 안 다른 앱 폴더(예: 셈판)는 건드리지 않는다
  const rel = req.url.startsWith(self.registration.scope) ? req.url.slice(self.registration.scope.length) : null
  if (rel == null || (/^[^?#]*\//.test(rel) && !/^(assets|icons|pad)\//.test(rel))) return
  // 지금 판의 캐시를 먼저 본다. caches.match 는 먼저 만든(옛) 캐시부터 찾으므로 그대로 쓰면 한 판 늦은 화면이 나온다
  const own = () => caches.open(CACHE)
  e.respondWith(own().then(c => c.match(req, { ignoreSearch: true })).then(hit => hit || caches.keys().then(ks => ks.filter(k => k.startsWith('geulwol-')).reduce((p, k) => p.then(h => h || caches.open(k).then(c => c.match(req, { ignoreSearch: true }))), Promise.resolve(undefined)))).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); own().then(c => c.put(req, copy)) } return res }).catch(() => req.mode === 'navigate' ? own().then(c => c.match(/^pad(\/|$|[?#])/.test(rel) ? './pad/' : './')) : Response.error())))
})
