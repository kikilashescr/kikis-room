const version = 'kiki-room-v38';
const assets = [
  './',
  'index.html',
  'manifest.json',
  'styles.css?v=37',
  'platform.css?v=32',
  'platform.js?v=32',
  'practice.js?v=37',
  'levels.js?v=38',
  'app.js?v=36',
  'generated_images/atico.png',
  'generated_images/piezas.png',
  'generated_images/cajas.png',
  'generated_images/portada.png',
  'generated_images/kiki-cozy.png',
  'generated_images/locales.png',
  'generated_images/kiki-locales.png',
  'generated_images/cafe.png',
  'generated_images/pociones.png',
  'generated_images/jardin-mariposas.png',
  'generated_images/jardin-piezas.png',
  'generated_images/biblioteca.png',
  'generated_images/biblioteca-piezas.png',
  'generated_images/lago.png',
  'generated_images/lago-piezas.png',
  'generated_images/panaderia.png',
  'generated_images/panaderia-piezas.png',
  'generated_images/invernadero.png',
  'generated_images/invernadero-piezas.png',
  'generated_images/estudio.png',
  'generated_images/estudio-piezas.png',
  'generated_images/musica.png',
  'generated_images/musica-piezas.png',
  'generated_images/costura.png',
  'generated_images/costura-piezas.png',
  'generated_images/tren.png',
  'generated_images/tren-piezas.png',
  'generated_images/kiki-outfits-1.png',
  'generated_images/kiki-outfits-2.png',
  'generated_images/kiki-outfits-3.png',
  'generated_images/chester.png',
  'generated_images/icon-180.png',
  'generated_images/icon-192.png',
  'generated_images/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(version)
      .then(cache => cache.addAll(assets.map(path => new Request(path, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== version).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(version).then(async cache => {
      const cached = await cache.match(event.request, {
        ignoreSearch: event.request.mode === 'navigate'
      });
      if (cached) return cached;
      try {
        return await fetch(event.request);
      } catch (err) {
        if (event.request.mode === 'navigate') {
          return (await cache.match('./')) || (await cache.match('index.html'));
        }
        throw err;
      }
    })
  );
});
