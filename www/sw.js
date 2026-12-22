// Offline support: keeps a copy of the app on the phone. Progress itself lives in localStorage.
const CACHE = 'spider-math-v19';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/styles.css',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/favicon-32.png',
  'js/art.js',
  'js/icons.js',
  'js/icon-data.js',
  'js/audio.js',
  'js/battle.js',
  'js/flags.js',
  'js/kingdom.js',
  'js/layout.js',
  'js/mapart.js',
  'js/main.js',
  'js/math.js',
  'js/sketch.js',
  'js/spiders.js',
  'js/storage.js',
  'js/util.js',
  'js/visuals.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first so updates show up right away; fall back to the saved copy when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
