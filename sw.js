/* 선로(仙路) 서비스워커 — 오프라인 캐시 */

const VERSION = 'seonro-v4';
const PRECACHE = [
  './',
  './index.html',
  './css/base.css',
  './css/components.css',
  './css/views.css',
  './js/main.js',
  './js/core/util.js',
  './js/core/state.js',
  './js/core/save.js',
  './js/core/log.js',
  './js/core/runtime.js',
  './js/core/audio.js',
  './js/data/realms.js',
  './js/data/regions.js',
  './js/data/techniques.js',
  './js/data/items.js',
  './js/data/world.js',
  './js/data/events.js',
  './js/data/cave.js',
  './js/systems/progression.js',
  './js/systems/combat.js',
  './js/systems/economy.js',
  './js/systems/world.js',
  './js/systems/events.js',
  './js/systems/daily.js',
  './js/systems/cave.js',
  './js/systems/logbook.js',
  './js/systems/graph.js',
  './js/systems/devtools.js',
  './js/ui/shell.js',
  './js/ui/views-cultivate.js',
  './js/ui/views-growth.js',
  './js/ui/views-world.js',
  './js/ui/views-combined.js',
  './js/ui/views-events.js',
  './js/ui/views-daily.js',
  './js/ui/views-cave.js',
  './js/ui/views-logbook.js',
  './js/ui/views-graph.js',
  './js/ui/views-share.js',
  './js/ui/views-system.js',
  './img/title.webp',
  './img/hero.webp',
  './img/bg-mountain.webp',
  './img/bg-bamboo.webp',
  './img/bg-desert.webp',
  './img/bg-snow.webp',
  './img/bg-celestial.webp',
  './img/bg-volcano.webp',
  './img/boss-dragon.webp',
  './img/boss-fox.webp',
  './img/monsters/r0_wild_dog.png',
  './img/monsters/r0_wandering_swordsman.png',
  './img/monsters/r0_bandit.png',
  './img/monsters/r0_boss_gon.png',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './manifest.webmanifest',
  './manus-routes.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .catch((err) => console.warn('[sw] precache 일부 실패', err))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 문서 요청: 네트워크 우선, 실패하면 캐시
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./'))),
    );
    return;
  }

  const isCode = /\.(?:js|css|json|webmanifest)$/.test(url.pathname);

  // 코드는 네트워크 우선(항상 최신), 실패하면 캐시
  if (isCode) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  // 이미지 등 정적 자원: 캐시 우선 + 백그라운드 갱신
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
