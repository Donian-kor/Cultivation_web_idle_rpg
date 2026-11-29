const CACHE = 'seonro-v14';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/fonts.css',
  './styles/tokens.css',
  './styles/base.css',
  './styles/layout.css',
  './styles/game.css',
  './styles/inventory.css',
  './styles/content-ui.css',
  './assets/icon.svg',
  './assets/bg-xianxia.jpg',
  './assets/title-mountain.jpg',
  './data/content.json'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE);
    cache.put(request, response.clone());
    return response;
  } catch {
    return (await caches.match(request)) || (await caches.match('./index.html'));
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isData = url.pathname.includes('/data/');
  const isPage = event.request.mode === 'navigate';
  if (isData || isPage) {
    event.respondWith(networkFirst(event.request));
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(() => {});
      return response;
    }))
  );
});