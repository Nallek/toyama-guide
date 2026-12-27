const CACHE_NAME = 'toyama-guide-v3';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/data.js',
  './js/app.js',
  './manifest.json',
  './assets/icons/master.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-256.png',
  './assets/img/hero-tateyama-bay.jpg',
  './assets/img/amaharashi-coast.jpg',
  './assets/img/gokayama-snow.jpg',
  './assets/img/toyama-cuisine.jpg',
  './assets/img/toyama-craft-glass.jpg',
  './assets/img/unazuki-shogawa.jpg',
  './assets/img/kansui-park.jpg',
  './assets/img/historic-street.jpg',
  './assets/img/tad-museum.jpg',
  './assets/img/hie-shrine.jpg',
  './assets/img/ikeda-apothecary.jpg',
  './assets/img/toyama-castle.jpg',
  './assets/img/city-hall-view.jpg',
  './assets/img/toyama-marche.jpg',
  './assets/img/masuizumi-sake.jpg',
  './assets/img/zuiryuji-temple.jpg',
  './assets/img/kanayamachi.jpg',
  './assets/img/takaoka-daibutsu.jpg',
  './assets/img/doraemon-tram.jpg',
  './assets/img/himi-banyagai.jpg',
  './assets/img/shinminato-crab.jpg',
  './assets/img/uchikawa-canal.jpg',
  './assets/img/shogawa-cruise.jpg',
  './assets/img/inami-woodcarving.jpg',
  './assets/img/saburomaru-whisky.jpg',
  './assets/img/etchu-yatsuo.jpg',
  './assets/img/alpine-snow-wall.jpg',
  './assets/img/kurobe-trolley.jpg',
  './assets/img/canal-lock-winter.jpg',
  './assets/img/firefly-squid-bay.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
