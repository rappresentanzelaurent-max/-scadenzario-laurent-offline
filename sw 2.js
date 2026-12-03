const cacheName = 'scadenzario-laurent-offline-v1';
const scope = self.registration.scope;
const page = new URL('./index.html', scope).href;
const assets = [
  page,
  ...['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
    .map(path => new URL(path, scope).href)
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('scadenzario-laurent-offline-') && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const isAppPage = url.pathname === new URL(scope).pathname || url.pathname === new URL(page).pathname;
  const key = request.mode === 'navigate' && isAppPage ? page : request.url;
  if (!assets.includes(key)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
