const version = 'kiki-room-v23';
const assets = [
  'levels.js?v=23', 'generated_images/locales.png', 'generated_images/kiki-locales.png',
  'generated_images/cafe.png', 'generated_images/pociones.png',
  'generated_images/jardin-mariposas.png', 'generated_images/jardin-piezas.png', 'generated_images/chester.png',
  'generated_images/cajas.png',
  'generated_images/portada.png', 'generated_images/kiki-cozy.png',
  './', 'index.html', 'styles.css?v=23', 'app.js?v=23', 'practice.js?v=23', 'manifest.json',
  'generated_images/atico.png', 'generated_images/piezas.png',
  'generated_images/icon-180.png', 'generated_images/icon-192.png',
  'generated_images/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(assets.map(path => new Request(path, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['astronomer-v1', 'kiki-room-v2', 'kiki-room-v3', 'kiki-room-v4', 'kiki-room-v5', 'kiki-room-v6', 'kiki-room-v7', 'kiki-room-v8', 'kiki-room-v9', 'kiki-room-v10', 'kiki-room-v11', 'kiki-room-v12', 'kiki-room-v13', 'kiki-room-v14', 'kiki-room-v15', 'kiki-room-v16', 'kiki-room-v17', 'kiki-room-v18', 'kiki-room-v19', 'kiki-room-v20', 'kiki-room-v21', 'kiki-room-v22'].map(key => caches.delete(key))));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(event.request, { ignoreSearch: event.request.mode === 'navigate' })) || fetch(event.request)));
});
