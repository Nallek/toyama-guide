const CACHE_NAME = 'toyama-guide-v7';
const ASSETS = [
  './',
  './index.html',
  './phone.html',
  './css/styles.css',
  './js/data.js',
  './js/custom-route.js',
  './js/app.js',
  './manifest.json',
  './assets/icons/master.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-256.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first strategy: always shows the latest live updates & photos when online,
// and seamlessly falls back to cache when offline on Toyama trains/mountain buses!
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
