// Keeps a copy of the app itself on the device, so it opens without a connection.
// VERSION and FILES are filled in by tools/build.mjs. Expenses are stored by Firestore, not here.
const VERSION = '73a12e93ffe9';
const FILES = ["./","index.html","style.css","app.js","store.js","settle.js","skin.js","settings.js","manifest.webmanifest","vendor/firebase.js","fonts/manrope-greek-wght-normal.woff2","fonts/manrope-latin-ext-wght-normal.woff2","fonts/manrope-latin-wght-normal.woff2","fonts/unbounded-latin-wght-normal.woff2","icons/180.png","icons/192.png","icons/512.png"];
const CACHE = 'app-' + VERSION;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
