const CACHE_NAME = 'sudoku-pwa-v5';
const urlsToCache = [
  './',
  './index.html',
  './css/styles.css',
  './js/sudoku.js',
  './js/timer.js',
  './js/storage.js',
  './js/app.js',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
