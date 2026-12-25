const version = 'kiki-room-v40';
const assets = [
  './',
  'index.html',
  'manifest.json',
  'styles.css?v=37',
  'platform.css?v=32',
  'platform.js?v=32',
  'practice.js?v=37',
  'levels.js?v=40',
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
  'KikisRoom_Observatory_Assets/background/observatory_empty.png',
  'KikisRoom_Observatory_Assets/reference/original_observatory.png',
  'KikisRoom_Observatory_Assets/sprites/characters/chester.png',
  'KikisRoom_Observatory_Assets/sprites/characters/kiki.png',
  'KikisRoom_Observatory_Assets/sprites/characters/kiki_with_spyglass.png',
  'KikisRoom_Observatory_Assets/sprites/decor/comet_plush.png',
  'KikisRoom_Observatory_Assets/sprites/decor/hanging_star.png',
  'KikisRoom_Observatory_Assets/sprites/decor/knitted_blanket.png',
  'KikisRoom_Observatory_Assets/sprites/decor/moon_phase_rug.png',
  'KikisRoom_Observatory_Assets/sprites/decor/moon_pillow.png',
  'KikisRoom_Observatory_Assets/sprites/decor/night_blooming_plant.png',
  'KikisRoom_Observatory_Assets/sprites/decor/planetary_mobile.png',
  'KikisRoom_Observatory_Assets/sprites/decor/star_garland.png',
  'KikisRoom_Observatory_Assets/sprites/desk/armillary_sphere.png',
  'KikisRoom_Observatory_Assets/sprites/desk/compass.png',
  'KikisRoom_Observatory_Assets/sprites/desk/diary.png',
  'KikisRoom_Observatory_Assets/sprites/desk/handheld_spyglass.png',
  'KikisRoom_Observatory_Assets/sprites/desk/hot_chocolate.png',
  'KikisRoom_Observatory_Assets/sprites/desk/moon_lamp.png',
  'KikisRoom_Observatory_Assets/sprites/desk/open_star_atlas.png',
  'KikisRoom_Observatory_Assets/sprites/desk/star_cookies.png',
  'KikisRoom_Observatory_Assets/sprites/furniture/bookcase.png',
  'KikisRoom_Observatory_Assets/sprites/furniture/telescope.png',
  'KikisRoom_Observatory_Assets/sprites/furniture/upholstered_bench.png',
  'KikisRoom_Observatory_Assets/sprites/furniture/writing_desk.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/celestial_globe.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/crystal_cloche.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/single_book.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/stacked_books.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/star_lamp.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/storage_box.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/trailing_plant.png',
  'KikisRoom_Observatory_Assets/sprites/shelf/upright_books.png',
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
