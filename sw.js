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
  './img/sect/sect_cheongun.webp',
  './img/sect/sect_hyeoldo.webp',
  './img/sect/sect_muryang.webp',
  './img/sect/scene_cheongun.webp',
  './img/sect/scene_hyeoldo.webp',
  './img/sect/scene_muryang.webp',
  './img/monsters/r0m0.webp',
  './img/monsters/r0m1.webp',
  './img/monsters/r0m2.webp',
  './img/monsters/r0b.webp',
  './img/monsters/r1m0.webp',
  './img/monsters/r1m1.webp',
  './img/monsters/r1m2.webp',
  './img/monsters/r1b.webp',
  './img/monsters/r2m0.webp',
  './img/monsters/r2m1.webp',
  './img/monsters/r2m2.webp',
  './img/monsters/r2b.webp',
  './img/monsters/r3m0.webp',
  './img/monsters/r3m1.webp',
  './img/monsters/r3m2.webp',
  './img/monsters/r3b.webp',
  './img/monsters/r4m0.webp',
  './img/monsters/r4m1.webp',
  './img/monsters/r4m2.webp',
  './img/monsters/r4b.webp',
  './img/monsters/r5m0.webp',
  './img/monsters/r5m1.webp',
  './img/monsters/r5m2.webp',
  './img/monsters/r5b.webp',
  './img/monsters/r6m0.webp',
  './img/monsters/r6m1.webp',
  './img/monsters/r6m2.webp',
  './img/monsters/r6b.webp',
  './img/monsters/r7m0.webp',
  './img/monsters/r7m1.webp',
  './img/monsters/r7m2.webp',
  './img/monsters/r7b.webp',
  './img/monsters/r8m0.webp',
  './img/monsters/r8m1.webp',
  './img/monsters/r8m2.webp',
  './img/monsters/r8b.webp',
  './img/monsters/r9m0.webp',
  './img/monsters/r9m1.webp',
  './img/monsters/r9m2.webp',
  './img/monsters/r9b.webp',
  './img/monsters/r10m0.webp',
  './img/monsters/r10m1.webp',
  './img/monsters/r10m2.webp',
  './img/monsters/r10b.webp',
  './img/monsters/r11m0.webp',
  './img/monsters/r11m1.webp',
  './img/monsters/r11m2.webp',
  './img/monsters/r11b.webp',
  './img/monsters/r12m0.webp',
  './img/monsters/r12m1.webp',
  './img/monsters/r12m2.webp',
  './img/monsters/r12b.webp',
  './img/monsters/r13m0.webp',
  './img/monsters/r13m1.webp',
  './img/monsters/r13m2.webp',
  './img/monsters/r13b.webp',
  './img/monsters/r14m0.webp',
  './img/monsters/r14m1.webp',
  './img/monsters/r14m2.webp',
  './img/monsters/r14b.webp',
  './img/monsters/r15m0.webp',
  './img/monsters/r15m1.webp',
  './img/monsters/r15m2.webp',
  './img/monsters/r15b.webp',
  './img/monsters/r16m0.webp',
  './img/monsters/r16m1.webp',
  './img/monsters/r16m2.webp',
  './img/monsters/r16b.webp',
  './img/monsters/r17m0.webp',
  './img/monsters/r17m1.webp',
  './img/monsters/r17m2.webp',
  './img/monsters/r17b.webp',
  './img/monsters/r18m0.webp',
  './img/monsters/r18m1.webp',
  './img/monsters/r18m2.webp',
  './img/monsters/r18b.webp',
  './img/monsters/r19m0.webp',
  './img/monsters/r19m1.webp',
  './img/monsters/r19m2.webp',
  './img/monsters/r19b.webp',
  './img/monsters/r20m0.webp',
  './img/monsters/r20m1.webp',
  './img/monsters/r20m2.webp',
  './img/monsters/r20b.webp',
  './img/monsters/r21m0.webp',
  './img/monsters/r21m1.webp',
  './img/monsters/r21m2.webp',
  './img/monsters/r21b.webp',
  './img/monsters/r22m0.webp',
  './img/monsters/r22m1.webp',
  './img/monsters/r22m2.webp',
  './img/monsters/r22b.webp',
  './img/monsters/r23m0.webp',
  './img/monsters/r23m1.webp',
  './img/monsters/r23m2.webp',
  './img/monsters/r23b.webp',
  './img/monsters/r24m0.webp',
  './img/monsters/r24m1.webp',
  './img/monsters/r24m2.webp',
  './img/monsters/r24b.webp',
  './img/monsters/r25m0.webp',
  './img/monsters/r25m1.webp',
  './img/monsters/r25m2.webp',
  './img/monsters/r25b.webp',
  './img/monsters/r26m0.webp',
  './img/monsters/r26m1.webp',
  './img/monsters/r26m2.webp',
  './img/monsters/r26b.webp',
  './img/monsters/r27m0.webp',
  './img/monsters/r27m1.webp',
  './img/monsters/r27m2.webp',
  './img/monsters/r27b.webp',
  './img/monsters/r28m0.webp',
  './img/monsters/r28m1.webp',
  './img/monsters/r28m2.webp',
  './img/monsters/r28b.webp',
  './img/monsters/r29m0.webp',
  './img/monsters/r29m1.webp',
  './img/monsters/r29m2.webp',
  './img/monsters/r29b.webp',
  './img/monsters/r30m0.webp',
  './img/monsters/r30m1.webp',
  './img/monsters/r30m2.webp',
  './img/monsters/r30b.webp',
  './img/monsters/r31m0.webp',
  './img/monsters/r31m1.webp',
  './img/monsters/r31m2.webp',
  './img/monsters/r31b.webp',
  './img/monsters/r32m0.webp',
  './img/monsters/r32m1.webp',
  './img/monsters/r32m2.webp',
  './img/monsters/r32b.webp',
  './img/monsters/r33m0.webp',
  './img/monsters/r33m1.webp',
  './img/monsters/r33m2.webp',
  './img/monsters/r33b.webp',
  './img/monsters/r34m0.webp',
  './img/monsters/r34m1.webp',
  './img/monsters/r34m2.webp',
  './img/monsters/r34b.webp',
  './img/monsters/r35m0.webp',
  './img/monsters/r35m1.webp',
  './img/monsters/r35m2.webp',
  './img/monsters/r35b.webp',
  './img/monsters/r36m0.webp',
  './img/monsters/r36m1.webp',
  './img/monsters/r36m2.webp',
  './img/monsters/r36b.webp',
  './img/monsters/r37m0.webp',
  './img/monsters/r37m1.webp',
  './img/monsters/r37m2.webp',
  './img/monsters/r37b.webp',
  './img/monsters/r38m0.webp',
  './img/monsters/r38m1.webp',
  './img/monsters/r38m2.webp',
  './img/monsters/r38b.webp',
  './img/npc/bond_baega.webp',
  './img/npc/bond_harin.webp',
  './img/npc/bond_jinmu.webp',
  './img/npc/bond_mukhyeon.webp',
  './img/npc/bond_seolhyang.webp',
  './img/npc/bond_soyeon.webp',
  './img/npc/duel_d1.webp',
  './img/npc/duel_d2.webp',
  './img/npc/duel_d3.webp',
  './img/npc/duel_d4.webp',
  './img/npc/duel_d5.webp',
  './img/npc/duel_d6.webp',
  './img/npc/duel_d7.webp',
  './img/npc/duel_d8.webp',
  './img/npc/duel_d9.webp',
  './img/npc/duel_d10.webp',
  './img/npc/duel_d11.webp',
  './img/npc/duel_d12.webp',
  './img/npc/duel_d13.webp',
  './img/npc/duel_d14.webp',
  './img/npc/duel_d15.webp',
  './img/npc/duel_d16.webp',
  './img/npc/duel_d17.webp',
  './img/npc/duel_d18.webp',
  './img/npc/duel_d19.webp',
  './img/npc/duel_d20.webp',
  './img/npc/duel_d21.webp',
  './img/npc/duel_d22.webp',
  './img/npc/duel_d23.webp',
  './img/npc/duel_d24.webp',
  './img/npc/duel_d25.webp',
  './img/npc/duel_d26.webp',
  './img/npc/duel_d27.webp',
  './img/npc/duel_d28.webp',
  './img/npc/duel_geumui.webp',
  './img/npc/duel_d30.webp',
  './img/npc/duel_d31.webp',
  './img/npc/duel_d32.webp',
  './img/npc/duel_d33.webp',
  './img/npc/duel_d34.webp',
  './img/npc/duel_d35.webp',
  './img/npc/duel_d36.webp',
  './img/npc/duel_d37.webp',
  './img/npc/duel_d38.webp',
  './img/npc/duel_d39.webp',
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
