const CACHE_NAME = 'daily-bible-offline-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './bible-cunp.json',
  './2027Q1_daily.csv'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
