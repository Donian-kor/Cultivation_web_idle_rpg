/* 선로(仙路) 서비스워커 — 오프라인 캐시 */

// 캐시 버전은 package.json 의 version 을 읽어 자동으로 만든다(seonro-<version>).
// package.json version 을 올리면 다음 설치 때 새 캐시 버킷이 생겨 갱신이 누락되지 않는다.
const CACHE_BASE = 'seonro';
let VERSION = CACHE_BASE;

async function resolveCacheVersion() {
  try {
    const res = await fetch('./package.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.version) return `${CACHE_BASE}-${data.version}`;
    }
  } catch {
    /* 실패 시 기본 버킷 유지 */
  }
  return VERSION;
}

const PRECACHE = [
  './',
  './index.html',
  './package.json',
  './css/base.css',
  './css/components.css',
  './css/views.css',
  './css/mobile.css',
  './fonts/GowunBatang-Regular.woff2',
  './fonts/SsolmweKimDaegeon-Light.woff2',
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
  './js/systems/alchemy.js',
  './js/systems/logbook.js',
  './js/systems/story.js',
  './js/data/story.js',
  './js/systems/graph.js',
  './js/systems/devtools.js',
  './js/systems/fire-effect.js',
  './js/tribulation-fx.js',
  './js/vendor/three.module.js',
  './js/ui/shell.js',
  './js/ui/views-cultivate.js',
  './js/ui/views-growth.js',
  './js/ui/views-world.js',
  './js/ui/tips.js',
  './js/ui/views-combined.js',
  './js/ui/views-daily.js',
  './js/ui/views-cave.js',
  './js/ui/views-alchemy.js',
  './js/ui/views-logbook.js',
  './js/ui/views-graph.js',
  './js/ui/views-share.js',
  './js/ui/views-system.js',
  './js/ui/title-screen.js',
  './js/ui/pager.js',
  './js/ui/views-patches.js',
  './js/core/version.js',
  './js/data/content.generated.js',
  './js/data/daeins.js',
  './js/data/patches.js',
  './img/title.webp',
  './img/bg-cultivate.webp',
  './img/bg-mountain.webp',
  './img/bg-bamboo.webp',
  './img/bg-desert.webp',
  './img/bg-snow.webp',
  './img/bg-swamp.webp',
  './img/bg-volcano.webp',
  './img/bg-cloud.webp',
  './img/bg-celestial.webp',
  './img/bg-ruin1.webp',
  './img/bg-ruin2.webp',
  './img/bg-ruin3.webp',
  './img/bg-ruin4.webp',
  './img/bg-ruin5.webp',
  './img/bg-ruin6.webp',
  './img/bg-cave.webp',
  './img/sect/sect_cheongun.png',
  './img/sect/sect_hyeoldo.png',
  './img/sect/sect_muryang.png',
  './img/sect/scene_cheongun.png',
  './img/sect/scene_hyeoldo.png',
  './img/sect/scene_muryang.png',
  './img/monsters/r0m0.png',
  './img/monsters/r0m1.png',
  './img/monsters/r0m2.png',
  './img/monsters/r0b.png',
  './img/monsters/r1m0.png',
  './img/monsters/r1m1.png',
  './img/monsters/r1m2.png',
  './img/monsters/r1b.png',
  './img/monsters/r2m0.png',
  './img/monsters/r2m1.png',
  './img/monsters/r2m2.png',
  './img/monsters/r2b.png',
  './img/monsters/r3m0.png',
  './img/monsters/r3m1.png',
  './img/monsters/r3m2.png',
  './img/monsters/r3b.png',
  './img/monsters/r4m0.png',
  './img/monsters/r4m1.png',
  './img/monsters/r4m2.png',
  './img/monsters/r4b.png',
  './img/monsters/r5m0.png',
  './img/monsters/r5m1.png',
  './img/monsters/r5m2.png',
  './img/monsters/r5b.png',
  './img/monsters/r6m0.png',
  './img/monsters/r6m1.png',
  './img/monsters/r6m2.png',
  './img/monsters/r6b.png',
  './img/monsters/r7m0.png',
  './img/monsters/r7m1.png',
  './img/monsters/r7m2.png',
  './img/monsters/r7b.png',
  './img/monsters/r8m0.png',
  './img/monsters/r8m1.png',
  './img/monsters/r8m2.png',
  './img/monsters/r8b.png',
  './img/monsters/r9m0.png',
  './img/monsters/r9m1.png',
  './img/monsters/r9m2.png',
  './img/monsters/r9b.png',
  './img/monsters/r10m0.png',
  './img/monsters/r10m1.png',
  './img/monsters/r10m2.png',
  './img/monsters/r10b.png',
  './img/monsters/r11m0.png',
  './img/monsters/r11m1.png',
  './img/monsters/r11m2.png',
  './img/monsters/r11b.png',
  './img/monsters/r12m0.png',
  './img/monsters/r12m1.png',
  './img/monsters/r12m2.png',
  './img/monsters/r12b.png',
  './img/monsters/r13m0.png',
  './img/monsters/r13m1.png',
  './img/monsters/r13m2.png',
  './img/monsters/r13b.png',
  './img/monsters/r14m0.png',
  './img/monsters/r14m1.png',
  './img/monsters/r14m2.png',
  './img/monsters/r14b.png',
  './img/monsters/r15m0.png',
  './img/monsters/r15m1.png',
  './img/monsters/r15m2.png',
  './img/monsters/r15b.png',
  './img/monsters/r16m0.png',
  './img/monsters/r16m1.png',
  './img/monsters/r16m2.png',
  './img/monsters/r16b.png',
  './img/monsters/r17m0.png',
  './img/monsters/r17m1.png',
  './img/monsters/r17m2.png',
  './img/monsters/r17b.png',
  './img/monsters/r18m0.png',
  './img/monsters/r18m1.png',
  './img/monsters/r18m2.png',
  './img/monsters/r18b.png',
  './img/monsters/r19m0.png',
  './img/monsters/r19m1.png',
  './img/monsters/r19m2.png',
  './img/monsters/r19b.png',
  './img/monsters/r20m0.png',
  './img/monsters/r20m1.png',
  './img/monsters/r20m2.png',
  './img/monsters/r20b.png',
  './img/monsters/r21m0.png',
  './img/monsters/r21m1.png',
  './img/monsters/r21m2.png',
  './img/monsters/r21b.png',
  './img/monsters/r22m0.png',
  './img/monsters/r22m1.png',
  './img/monsters/r22m2.png',
  './img/monsters/r22b.png',
  './img/monsters/r23m0.png',
  './img/monsters/r23m1.png',
  './img/monsters/r23m2.png',
  './img/monsters/r23b.png',
  './img/monsters/r24m0.png',
  './img/monsters/r24m1.png',
  './img/monsters/r24m2.png',
  './img/monsters/r24b.png',
  './img/monsters/r25m0.png',
  './img/monsters/r25m1.png',
  './img/monsters/r25m2.png',
  './img/monsters/r25b.png',
  './img/monsters/r26m0.png',
  './img/monsters/r26m1.png',
  './img/monsters/r26m2.png',
  './img/monsters/r26b.png',
  './img/monsters/r27m0.png',
  './img/monsters/r27m1.png',
  './img/monsters/r27m2.png',
  './img/monsters/r27b.png',
  './img/monsters/r28m0.png',
  './img/monsters/r28m1.png',
  './img/monsters/r28m2.png',
  './img/monsters/r28b.png',
  './img/monsters/r29m0.png',
  './img/monsters/r29m1.png',
  './img/monsters/r29m2.png',
  './img/monsters/r29b.png',
  './img/monsters/r30m0.png',
  './img/monsters/r30m1.png',
  './img/monsters/r30m2.png',
  './img/monsters/r30b.png',
  './img/monsters/r31m0.png',
  './img/monsters/r31m1.png',
  './img/monsters/r31m2.png',
  './img/monsters/r31b.png',
  './img/monsters/r32m0.png',
  './img/monsters/r32m1.png',
  './img/monsters/r32m2.png',
  './img/monsters/r32b.png',
  './img/monsters/r33m0.png',
  './img/monsters/r33m1.png',
  './img/monsters/r33m2.png',
  './img/monsters/r33b.png',
  './img/monsters/r34m0.png',
  './img/monsters/r34m1.png',
  './img/monsters/r34m2.png',
  './img/monsters/r34b.png',
  './img/monsters/r35m0.png',
  './img/monsters/r35m1.png',
  './img/monsters/r35m2.png',
  './img/monsters/r35b.png',
  './img/monsters/r36m0.png',
  './img/monsters/r36m1.png',
  './img/monsters/r36m2.png',
  './img/monsters/r36b.png',
  './img/monsters/r37m0.png',
  './img/monsters/r37m1.png',
  './img/monsters/r37m2.png',
  './img/monsters/r37b.png',
  './img/monsters/r38m0.png',
  './img/monsters/r38m1.png',
  './img/monsters/r38m2.png',
  './img/monsters/r38b.png',
  './img/npc/bond_baega.png',
  './img/npc/bond_harin.png',
  './img/npc/bond_jinmu.png',
  './img/npc/bond_mukhyeon.png',
  './img/npc/bond_seolhyang.png',
  './img/npc/bond_soyeon.png',
  './img/npc/duel_d1.png',
  './img/npc/duel_d2.png',
  './img/npc/duel_d3.png',
  './img/npc/duel_d4.png',
  './img/npc/duel_d5.png',
  './img/npc/duel_d6.png',
  './img/npc/duel_d7.png',
  './img/npc/duel_d8.png',
  './img/npc/duel_d9.png',
  './img/npc/duel_d10.png',
  './img/npc/duel_d11.png',
  './img/npc/duel_d12.png',
  './img/npc/duel_d13.png',
  './img/npc/duel_d14.png',
  './img/npc/duel_d15.png',
  './img/npc/duel_d16.png',
  './img/npc/duel_d17.png',
  './img/npc/duel_d18.png',
  './img/npc/duel_d19.png',
  './img/npc/duel_d20.png',
  './img/npc/duel_d21.png',
  './img/npc/duel_d22.png',
  './img/npc/duel_d23.png',
  './img/npc/duel_d24.png',
  './img/npc/duel_d25.png',
  './img/npc/duel_d26.png',
  './img/npc/duel_d27.png',
  './img/npc/duel_d28.png',
  './img/npc/duel_geumui.png',
  './img/npc/duel_d30.png',
  './img/npc/duel_d31.png',
  './img/npc/duel_d32.png',
  './img/npc/duel_d33.png',
  './img/npc/duel_d34.png',
  './img/npc/duel_d35.png',
  './img/npc/duel_d36.png',
  './img/npc/duel_d37.png',
  './img/npc/duel_d38.png',
  './img/npc/duel_d39.png',
  './favicon.png',
  './icon-192.png',
  './icon-512.png',
  './manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    resolveCacheVersion()
      .then((v) => {
        VERSION = v;
        return caches
          .open(VERSION)
          // cache:'reload' — 설치 시 브라우저 HTTP 캐시의 오래된 사본을 거르고
          // 반드시 네트워크에서 받아 저장한다(버전을 올려도 갱신이 안 되는 현상 방지).
          .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
          .catch((err) => console.warn('[sw] precache 일부 실패', err));
      })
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
