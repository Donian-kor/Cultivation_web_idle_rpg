// 화려한 선협(仙俠) 천겁/도겁(渡劫) 연출 — "진짜 벼락을 맞는 듯한" 풀스크린 이펙트.
// - 기본 강도(default intensity)
// - 길이: 6~9초 랜덤 (6000 + Math.random()*3000)
// - 28장 투명 PNG(img/lightning/frame01..28.png) + 먹구름(img/cloud.png) 하강 연계
// - 레이어: 암전/비네트/letterbox + 하강 먹구름 + 하늘 낙하→타격 플레어/스파크/피격 감전 + 화면 흔들림 + 줌 펀치
// - CSS 주입(index.html 수정 불필요), prefers-reduced-motion 배려

const FRAME_COUNT = 28;
const FRAMES = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `img/lightning/frame${String(i + 1).padStart(2, '0')}.png`
);
const CLOUD_SRC = 'img/cloud.png';

const DURATION_MIN = 7000; // 7초
const DURATION_MAX = 9000; // 9초
const MAX_BOLTS = 30; // 벼락 최대 개수 (상한)
const CLOUD_FALLBACK_WIDTH = 2172;
const CLOUD_FALLBACK_HEIGHT = 362;
const CLOUD_STOP_RATIO = 0.68;
const LIGHTNING_START_RATIO = 0.42;
const CLOUD_DESCEND_RATIO = 0.22;
const FIRST_STRIKE_RATIO = 0.16;
const LAST_STRIKE_RATIO = 0.82;
const FIRST_BOLT_DESCENT_SECONDS = 0.42;
const LAST_BOLT_DESCENT_SECONDS = 0.10;

function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function buildStrikeSchedule(duration, waves) {
  return waves.map((count, i) => {
    const progress = waves.length <= 1 ? 0 : i / (waves.length - 1);
    const acceleratedProgress = Math.pow(progress, 0.68);
    const timeRatio = FIRST_STRIKE_RATIO + (LAST_STRIKE_RATIO - FIRST_STRIKE_RATIO) * acceleratedProgress;
    const isClimax = i === waves.length - 1 && (waves.length >= 3 || count >= 3);
    return { t: duration * timeRatio, count, climax: isClimax, progress };
  });
}

function getCloudHeight(viewWidth, viewHeight, imageWidth, imageHeight) {
  const aspect = imageWidth > 0 && imageHeight > 0 ? imageHeight / imageWidth : CLOUD_FALLBACK_HEIGHT / CLOUD_FALLBACK_WIDTH;
  return Math.max(0, Math.min(viewHeight * 0.48, viewWidth * aspect));
}

export function getCloudStopY(viewWidth, viewHeight, imageWidth = CLOUD_FALLBACK_WIDTH, imageHeight = CLOUD_FALLBACK_HEIGHT) {
  return getCloudHeight(viewWidth, viewHeight, imageWidth, imageHeight) * CLOUD_STOP_RATIO;
}

export function getLightningStartY(viewWidth, viewHeight, imageWidth = CLOUD_FALLBACK_WIDTH, imageHeight = CLOUD_FALLBACK_HEIGHT) {
  return getCloudHeight(viewWidth, viewHeight, imageWidth, imageHeight) * LIGHTNING_START_RATIO;
}

const CSS = `
.tribfx-stage{
  position:fixed; inset:0; z-index:10000; pointer-events:none; overflow:hidden;
  background:
    radial-gradient(ellipse 21% 26% at var(--tribfx-focus-x, 50%) var(--tribfx-focus-y, 50%), rgba(30,36,64,0.38) 0%, rgba(7,11,26,0.68) 70%, rgba(0,0,0,0.82) 100%);
  animation:tribfx-in .28s ease-out; opacity:1;
}
.tribfx-stage.is-fail{ background:
  radial-gradient(ellipse 21% 26% at var(--tribfx-focus-x, 50%) var(--tribfx-focus-y, 50%), rgba(72,18,28,0.42) 0%, rgba(18,5,10,0.72) 70%, rgba(0,0,0,0.84) 100%); }
@keyframes tribfx-in{ from{opacity:0} to{opacity:1} }
.tribfx-cloud{
  position:absolute; z-index:2; top:0; left:0; display:block;
  width:100%; height:auto; max-width:none; max-height:48vh;
  object-fit:cover; object-position:50% 100%;
  margin:0; padding:0; opacity:0;
  transform:translate3d(0, calc(-100% - 12px), 0) scale(1.018);
  transform-origin:50% 0;
  filter:blur(7px);
  pointer-events:none; user-select:none; -webkit-user-drag:none;
  will-change:transform, opacity, filter;
}
.tribfx-cloud.is-ready{
  animation:tribfx-cloud-descend var(--tribfx-cloud-dur, 5000ms) cubic-bezier(.2,.8,.2,1) 0s 1 forwards;
}
@keyframes tribfx-cloud-descend{
  0%{
    opacity:0;
    transform:translate3d(0, calc(-100% - 12px), 0) scale(1.018);
    filter:blur(7px);
  }
  12%{
    opacity:.34;
    transform:translate3d(0, calc(-100% + var(--tribfx-cloud-mid-y, 0px)), 0) scale(1.01);
    filter:blur(4px);
  }
  36%{
    opacity:.82;
    transform:translate3d(0, calc(-100% + var(--tribfx-cloud-near-y, 0px)), 0) scale(1.005);
    filter:blur(1.8px);
  }
  100%{
    opacity:1;
    transform:translate3d(0, calc(-100% + var(--tribfx-cloud-stop-y, 0px)), 0) scale(1);
    filter:blur(0);
  }
}
.tribfx-canvas{position:absolute; inset:0; z-index:3; width:100%; height:100%; display:block;}
.tribfx-flash{position:absolute; inset:0; z-index:4; mix-blend-mode:screen; pointer-events:none; opacity:0;}
.tribfx-vignette{position:absolute; inset:0; z-index:5; box-shadow:inset 0 0 150px 45px rgba(0,0,0,.58); pointer-events:none;}
.tribfx-letterbox{position:absolute; left:0; right:0; z-index:1; height:8%; background:rgba(0,0,0,.72); pointer-events:none;}
.tribfx-letterbox.top{top:0;} .tribfx-letterbox.bottom{bottom:0;}
.tribfx-text{position:absolute; left:50%; top:50%; z-index:6; transform:translate(-50%,-50%); text-align:center;
  font-weight:800; color:#eaf2ff; text-shadow:0 0 18px rgba(120,180,255,.95),0 0 40px rgba(80,140,255,.7);
  letter-spacing:.08em; opacity:0; pointer-events:none; font-size:clamp(20px,4vw,40px);}
.tribfx-text .tribfx-sub{display:block; margin-top:.4em; font-size:.5em; letter-spacing:.04em; opacity:.85; font-weight:600;}
.tribfx-stage.is-fail .tribfx-text{color:#ffd9d9; text-shadow:0 0 18px rgba(255,80,80,.95),0 0 40px rgba(200,40,40,.7);}
@media (prefers-reduced-motion: reduce){
  .tribfx-stage{animation:none;}
  .tribfx-cloud.is-ready{
    animation:none;
    opacity:1;
    transform:translate3d(0, calc(-100% + var(--tribfx-cloud-stop-y, 0px)), 0) scale(1);
    filter:none;
  }
}
`;

let _stylesInjected = false;
function injectStyles() {
  if (_stylesInjected) return;
  const s = document.createElement('style');
  s.setAttribute('data-tribfx', '');
  s.textContent = CSS;
  document.head.appendChild(s);
  _stylesInjected = true;
}

const _imgs = [];
let _cloudImg = null;
let _preloaded = false;
export function preloadLightning() {
  if (_preloaded) return;
  _preloaded = true;
  FRAMES.forEach((src) => {
    const im = new Image();
    im.src = src;
    if (typeof im.decode === 'function') im.decode().catch(() => {});
    _imgs.push(im);
  });
  _cloudImg = new Image();
  _cloudImg.src = CLOUD_SRC;
  if (typeof _cloudImg.decode === 'function') _cloudImg.decode().catch(() => {});
}

function reduceMotion() {
  try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  catch { return false; }
}

// ── 수련화면 케릭터 위치 (벼락이 떨어질 지점) ──
function getCharacterTarget(W, H) {
  const el =
    document.querySelector('.cultivate-art .hero-character') ||
    document.querySelector('.hero-character') ||
    document.querySelector('.cultivate-art');
  if (el) {
    const r = el.getBoundingClientRect();
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height * 0.5,
      w: r.width || 1,
      h: r.height || 1
    };
  }
  return { x: W * 0.5, y: H * 0.6, w: W * 0.18, h: H * 0.4 }; // 폴백
}

// ── 초점 좌표 설정 ──
function setFocusTarget(stage, target) {
  stage.style.setProperty('--tribfx-focus-x', `${target.x}px`);
  stage.style.setProperty('--tribfx-focus-y', `${target.y}px`);
}

// ── PNG 벼락 (하강하는 먹구름 전역의 다양한 위치·각도에서 캐릭터를 향해 내리꽂힘) ──
function makePngBolt(W, H, target, power, climax, delay = 0, reduce = false, skyBias = null, cloudStartY = 0, progress = 0) {
  const img = pick(_imgs.length ? _imgs : FRAMES.map((s) => { const im = new Image(); im.src = s; return im; }));
  const hitX = target.x + rand(-target.w * 0.36, target.w * 0.36);
  const hitY = target.y + rand(-target.h * 0.24, target.h * 0.16);

  // 고정된 먹구름 하단선에서 벼락이 출발한다.
  const startY = cloudStartY;
  const dy = Math.max(120, hitY - startY);
  const maxReach = dy * 1.05; // 최대 ±46도 안쪽에서 내리꽂히도록 제한
  const minSkyX = Math.max(0, hitX - maxReach);
  const maxSkyX = Math.min(W, hitX + maxReach);
  let startX;
  if (skyBias == null) {
    startX = rand(minSkyX, maxSkyX);
  } else {
    const span = maxSkyX - minSkyX;
    const jitter = rand(-0.16, 0.16);
    const ratio = Math.max(0, Math.min(1, skyBias + jitter));
    startX = minSkyX + span * ratio;
  }

  const dist = Math.hypot(hitX - startX, dy);
  const tilt = Math.atan2(startX - hitX, dy);
  const h = dist / 0.9;
  const w = h * (512 / 1024) * rand(0.78, 1.18);
  const descentBase = FIRST_BOLT_DESCENT_SECONDS
    + (LAST_BOLT_DESCENT_SECONDS - FIRST_BOLT_DESCENT_SECONDS) * progress;

  return {
    kind: 'png',
    img,
    hitX,
    hitY,
    w,
    h,
    tilt,
    flipX: Math.random() < 0.5 ? -1 : 1,
    delay,
    age: 0,
    descentDur: reduce ? 0.01 : rand(descentBase * 0.9, descentBase * 1.1),
    fadeDur: climax ? 0.25 : 0.19,
    alpha: rand(0.9, 1),
    power,
    climax,
    impacted: false
  };
}

// ── 점진적 웨이브 수열 생성 (상한 maxBolts 이내에서 1→1→2→3→4→5→6→8 증가) ──
function buildEscalatingWaves(maxBolts) {
  if (maxBolts <= 0) return [];
  const pattern = [1, 1, 2, 3, 4, 5, 6, 8];
  const waves = [];
  let left = maxBolts;
  for (let i = 0; i < pattern.length && left > 0; i++) {
    const want = pattern[i];
    const nextWant = pattern[i + 1];
    if (left <= want || nextWant == null || left - want < nextWant) {
      waves.push(left);
      left = 0;
      break;
    }
    waves.push(want);
    left -= want;
  }
  if (left > 0) waves[waves.length - 1] += left;
  return waves;
}

export function startFlashyTribulation(onFinish, opts = {}) {
  injectStyles();
  preloadLightning();

  const reduce = reduceMotion();
  const intensity = opts.intensity == null ? 1 : opts.intensity; // 기본 강도
  // 광과민성 배려 옵션
  const maxBolts = Math.max(0, Math.min(MAX_BOLTS, Math.floor(opts.maxBolts == null ? MAX_BOLTS : opts.maxBolts)));
  const flashEnabled = opts.flash !== false;
  const shakeEnabled = opts.shake !== false; // 광과민성: 화면 흔들림 끔
  const DURATION = rand(DURATION_MIN, DURATION_MAX);             // 6.5~8.8초 랜덤
  const cloudDurMs = Math.round(DURATION * CLOUD_DESCEND_RATIO);

  const stage = document.createElement('div');
  stage.className = 'tribfx-stage';

  const cloud = document.createElement('img');
  cloud.className = 'tribfx-cloud';
  cloud.alt = '';
  cloud.draggable = false;
  cloud.style.setProperty('--tribfx-cloud-dur', `${cloudDurMs}ms`);
  cloud.addEventListener('error', () => { cloud.style.display = 'none'; }, { once: true });
  cloud.src = CLOUD_SRC;
  cloud.classList.add('is-ready');

  const canvas = document.createElement('canvas');
  canvas.className = 'tribfx-canvas';

  const flash = document.createElement('div'); flash.className = 'tribfx-flash';
  const vignette = document.createElement('div'); vignette.className = 'tribfx-vignette';
  const ltTop = document.createElement('div'); ltTop.className = 'tribfx-letterbox top';
  const ltBot = document.createElement('div'); ltBot.className = 'tribfx-letterbox bottom';
  const text = document.createElement('div'); text.className = 'tribfx-text'; text.style.opacity = '0';

  stage.appendChild(ltTop);
  stage.appendChild(ltBot);
  stage.appendChild(cloud);
  stage.appendChild(canvas);
  stage.appendChild(flash);
  stage.appendChild(vignette);
  stage.appendChild(text);
  // body transform(화면 흔들림)에 영향받지 않도록 documentElement에 붙임
  document.documentElement.appendChild(stage);

  let W = window.innerWidth || 800;
  let H = window.innerHeight || 600;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  let cachedTarget = getCharacterTarget(W, H);
  let cloudStopY = getCloudStopY(W, H, _cloudImg?.naturalWidth, _cloudImg?.naturalHeight);
  let lightningStartY = getLightningStartY(W, H, _cloudImg?.naturalWidth, _cloudImg?.naturalHeight);
  cloud.style.setProperty('--tribfx-cloud-stop-y', `${cloudStopY}px`);
  cloud.style.setProperty('--tribfx-cloud-mid-y', `${cloudStopY * 0.45}px`);
  cloud.style.setProperty('--tribfx-cloud-near-y', `${cloudStopY * 0.85}px`);
  setFocusTarget(stage, cachedTarget);

  function onResize() {
    W = window.innerWidth || 800;
    H = window.innerHeight || 600;
    canvas.width = W; canvas.height = H;
    cachedTarget = getCharacterTarget(W, H);
    cloudStopY = getCloudStopY(W, H, _cloudImg?.naturalWidth, _cloudImg?.naturalHeight);
    lightningStartY = getLightningStartY(W, H, _cloudImg?.naturalWidth, _cloudImg?.naturalHeight);
    cloud.style.setProperty('--tribfx-cloud-stop-y', `${cloudStopY}px`);
    cloud.style.setProperty('--tribfx-cloud-mid-y', `${cloudStopY * 0.45}px`);
    cloud.style.setProperty('--tribfx-cloud-near-y', `${cloudStopY * 0.85}px`);
    setFocusTarget(stage, cachedTarget);
  }
  window.addEventListener('resize', onResize, { passive: true });

  const bolts = [];
  const sparks = [];
  const impacts = [];
  let totalStrikes = 0; // 벼락 누적 개수 (최대 30)

  // 화면 흔들림 + 순간 줌 펀치 (GPU 레이어 승격으로 렉 방지)
  const body = document.body;
  const bodyTransform = body.style.transform;
  const bodyWillChange = body.style.willChange;
  body.style.willChange = 'transform';
  stage.style.willChange = 'transform';
  let shakeUntil = 0, shakePower = 0, zoomPunch = 0;
  function doShake(power, ms, climax) {
    if (!shakeEnabled || reduce) return;
    shakePower = power * intensity;
    shakeUntil = performance.now() + ms;
    zoomPunch = Math.max(zoomPunch, (climax ? 0.026 : 0.014) * intensity);
  }

  // 전체화면 스트로브 (이전 애니메이션 취소 후 재시작)
  let activeFlashAnim = null;
  function doFlash(color, ms) {
    if (!flashEnabled) return; // 광과민성: 화면 번쩍임 끔
    if (reduce) ms = Math.min(ms, 60);
    flash.style.background = color;
    try {
      if (activeFlashAnim) activeFlashAnim.cancel();
      activeFlashAnim = flash.animate([{ opacity: 0.72 * intensity }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
    } catch { /* noop */ }
  }

  // 캐릭터 피격 감전 반응 (가벼운 과노출 + 미세 충격 떨림)
  let activeCharAnim = null;
  function triggerCharacterShock(climax) {
    if (reduce || (!flashEnabled && !shakeEnabled)) return;
    const heroImg =
      document.querySelector('.cultivate-art .hero-character img') ||
      document.querySelector('.hero-character img');
    if (!heroImg || typeof heroImg.animate !== 'function') return;

    const dx = shakeEnabled ? rand(-5, 5) * (climax ? 1.4 : 1) : 0;
    const dy = shakeEnabled ? rand(2, 5) * (climax ? 1.3 : 1) : 0;

    try {
      if (activeCharAnim) activeCharAnim.cancel();
      activeCharAnim = heroImg.animate(
        [
          { filter: flashEnabled ? 'brightness(2.2) contrast(1.25)' : 'none', transform: `translate(${dx}px, ${dy}px) scale(0.985)` },
          { filter: flashEnabled ? 'brightness(1.3)' : 'none', transform: `translate(${-dx * 0.4}px, ${-dy * 0.3}px) scale(1.008)`, offset: 0.4 },
          { filter: 'none', transform: 'translate(0, 0) scale(1)' }
        ],
        { duration: climax ? 190 : 130, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
      );
    } catch { /* noop */ }
  }

  // 타격 지점 날카로운 방향성 스파크 + 고열 섬광 (원형 도트 제거)
  function spawnImpact(x, y, climax) {
    const scale = (climax ? 1.45 : 1) * intensity;
    impacts.push({
      x,
      y,
      life: 1,
      duration: climax ? 0.22 : 0.16,
      radius: (climax ? 115 : 82) * scale,
      flareW: (climax ? 290 : 200) * scale
    });

    let count = climax ? 22 : 16;
    if (reduce) count = Math.min(count, 6);
    // 다발 낙뢰 시 과도한 누적 방지
    if (sparks.length > 140) count = Math.min(count, 8);
    for (let i = 0; i < count; i++) {
      // 좌우와 위쪽으로 날카롭게 튀는 스파크 위주 (바닥으로 처지는 거품 배제)
      const angle = rand(-Math.PI * 0.95, -Math.PI * 0.05) + (Math.random() < 0.25 ? Math.PI : 0);
      const speed = rand(320, 880) * scale;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const maxLife = rand(0.14, 0.34);
      sparks.push({
        x: x + rand(-8, 8),
        y: y + rand(-6, 6),
        vx,
        vy,
        life: maxLife,
        maxLife,
        width: rand(1.2, 2.6),
        glowColor: pick(['#ffae2b', '#ffd166', '#ff8c1a']),
        coreColor: '#fffdf2'
      });
    }
  }

  // 먹구름 하강 완료 이후 클라이맥스 낙뢰 시 구름 내부 번쩍임
  let activeCloudAnim = null;
  function flashCloud(climax) {
    if (!flashEnabled || reduce || !cloud.isConnected) return;
    if ((performance.now() - start) < cloudDurMs * 0.98) return;
    try {
      if (activeCloudAnim) activeCloudAnim.cancel();
      activeCloudAnim = cloud.animate(
        [
          { filter: `brightness(${climax ? 1.65 : 1.35}) contrast(1.12)` },
          { filter: 'brightness(1)' }
        ],
        { duration: climax ? 180 : 120, easing: 'ease-out' }
      );
    } catch { /* noop */ }
  }

  function onBoltImpact(b) {
    if (b.impacted) return;
    b.impacted = true;
    doFlash(b.climax ? 'rgba(255,244,210,1)' : 'rgba(255,232,175,1)', b.climax ? 130 : 80);
    flashCloud(b.climax);
    doShake(b.power, b.climax ? 380 : 220, b.climax);
    triggerCharacterShock(b.climax);
    spawnImpact(b.hitX, b.hitY, b.climax);
  }

  function strike(count = 1, climax = false, progress = 0.5) {
    const remaining = maxBolts - totalStrikes;
    const spawnCount = Math.min(count, remaining);
    if (spawnCount <= 0) return;
    totalStrikes += spawnCount;

    const target = cachedTarget; // 매 프레임 DOM 측정 대신 캐시된 좌표 사용
    // 시간이 지날수록 더 강하게: power/intensity ramp
    const ramp = 1 + progress * 0.9;
    const power = (climax ? 16 : 9 + Math.min(5, spawnCount)) * intensity * ramp;
    const stepMin = spawnCount >= 5 ? 0.058 : spawnCount >= 3 ? 0.068 : 0.085;
    const stepMax = spawnCount >= 5 ? 0.085 : spawnCount >= 3 ? 0.100 : 0.125;

    // 같은 웨이브 내 벼락이 한곳에 뭉치지 않도록 하늘 구역을 섞어 분산
    const biases = Array.from({ length: spawnCount }, (_, idx) => (spawnCount === 1 ? null : idx / (spawnCount - 1)));
    for (let i = biases.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [biases[i], biases[j]] = [biases[j], biases[i]];
    }

    let accDelay = 0;
    for (let i = 0; i < spawnCount; i++) {
      // 클라이맥스 막바지 2발은 살짝 더 타이트하게 마무리
      const lastBurst = climax && i >= spawnCount - 2;
      if (i > 0) accDelay += lastBurst ? rand(0.035, 0.055) : rand(stepMin, stepMax);
      bolts.push(makePngBolt(W, H, target, power, climax, accDelay, reduce, biases[i], lightningStartY, progress));
    }
  }

  // 구름은 시작 직후 내려와 고정되고, 첫 벼락은 그 뒤에 시작한다.
  const waves = buildEscalatingWaves(maxBolts);
  const schedule = buildStrikeSchedule(DURATION, waves);
  let schedIdx = 0;

  const start = performance.now();
  let lastNow = start;
  let raf = 0, done = false;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    const elapsed = now - start;

    // 스케줄된 웨이브 발동
    while (schedIdx < schedule.length && elapsed >= schedule[schedIdx].t) {
      const s = schedule[schedIdx++];
      strike(s.count, s.climax, s.progress);
    }

    // 화면 흔들림 + 줌 펀치 적용
    zoomPunch = Math.max(0, zoomPunch - dt * 0.18);
    if (!reduce && (now < shakeUntil || zoomPunch > 0.001)) {
      const k = now < shakeUntil ? (shakeUntil - now) / 300 : 0;
      const dx = (Math.random() - 0.5) * 2 * shakePower * k;
      const dy = (Math.random() - 0.5) * 2 * shakePower * k;
      const rot = (Math.random() - 0.5) * k;
      const sc = 1 + zoomPunch;
      body.style.transform = `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${sc})`;
      stage.style.transform = `translate(${dx * 0.4}px,${dy * 0.4}px)`;
    } else {
      body.style.transform = bodyTransform || '';
      stage.style.transform = '';
    }

    // 렌더
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // PNG 벼락: 하늘에서 가속 낙하 → 타격 순간 폭발(쾅!) → 감전 점멸 소멸
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      if (b.delay > 0) {
        b.delay -= dt;
        continue;
      }

      b.age += dt;
      if (!b.impacted && b.age >= b.descentDur) {
        onBoltImpact(b);
      }

      const impactAge = b.age - b.descentDur;
      if (b.impacted && impactAge >= b.fadeDur) {
        bolts.splice(i, 1);
        continue;
      }

      const img = b.img;
      if (!img || !(img.complete || img.naturalWidth) || !img.naturalWidth) continue;

      try {
        ctx.save();
        ctx.translate(b.hitX, b.hitY);
        ctx.rotate(b.tilt);
        ctx.scale(b.flipX, 1);

        const dx = -b.w * 0.5;
        const dy = -b.h * 0.9;

        if (!b.impacted) {
          // 1단계: 하늘 상단에서 빠르게 내리꽂히는 선도 줄기 (clip 없이 소스 크롭으로 고속 렌더)
          const u = Math.min(1, b.age / b.descentDur);
          const p = 0.25 * u + 0.75 * u * u;
          const srcRatio = Math.max(0.06, 0.85 * p);
          const iw = img.naturalWidth || 512;
          const ih = img.naturalHeight || 1024;
          const sh = Math.max(1, ih * srcRatio);
          const revealH = Math.max(1, b.h * srcRatio);
          const tipY = dy + revealH;

          ctx.globalAlpha = b.alpha;
          ctx.drawImage(img, 0, 0, iw, sh, dx, dy, b.w, revealH);

          // 내리꽂히는 벼락 선두의 고열 빛덩이
          const tipR = Math.max(16, b.w * 0.16);
          const tg = ctx.createRadialGradient(0, tipY, 0, 0, tipY, tipR);
          tg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
          tg.addColorStop(0.4, 'rgba(255, 230, 140, 0.7)');
          tg.addColorStop(1, 'rgba(255, 170, 40, 0)');
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.arc(0, tipY, tipR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // 2단계: 타격 직후 쾅! 과충전 서지 + 매끄러운 감쇠 소멸 (끊기는 점멸 제거)
          const fadeT = Math.max(0, 1 - impactAge / b.fadeDur);
          ctx.globalAlpha = Math.pow(fadeT, 1.35) * b.alpha;
          ctx.drawImage(img, dx, dy, b.w, b.h);

          // 타격 직후 65ms 동안 강한 에너지 서지
          if (impactAge < 0.065) {
            const surge = 1 - impactAge / 0.065;
            ctx.save();
            ctx.scale(1 + 0.06 * surge, 1 + 0.02 * surge);
            ctx.globalAlpha = surge * 0.85;
            ctx.drawImage(img, dx, dy, b.w, b.h);
            ctx.restore();
          }
        }

        ctx.restore();
      } catch { /* noop */ }
    }

    // 타격 지점 고열 섬광 + 가로 아나모픽 플레어 (원형 도트 없음)
    for (let i = impacts.length - 1; i >= 0; i--) {
      const im = impacts[i];
      im.life -= dt / im.duration;
      if (im.life <= 0) { impacts.splice(i, 1); continue; }
      const a = Math.max(0, im.life);
      const ease = 1 - Math.pow(1 - a, 2);

      // 중심 고열 섬광
      const r = im.radius * (0.45 + 0.55 * (1 - a));
      const g = ctx.createRadialGradient(im.x, im.y, 0, im.x, im.y, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${0.95 * ease})`);
      g.addColorStop(0.25, `rgba(255, 232, 150, ${0.75 * ease})`);
      g.addColorStop(0.6, `rgba(255, 175, 45, ${0.28 * ease})`);
      g.addColorStop(1, 'rgba(255, 140, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(im.x, im.y, r, 0, Math.PI * 2);
      ctx.fill();

      // 가로 아나모픽 섬광
      const fw = im.flareW * (0.65 + 0.5 * (1 - a));
      const fh = Math.max(1.5, 6 * ease);
      ctx.fillStyle = `rgba(255, 248, 220, ${0.9 * ease})`;
      ctx.beginPath();
      ctx.moveTo(im.x - fw, im.y);
      ctx.lineTo(im.x, im.y - fh);
      ctx.lineTo(im.x + fw, im.y);
      ctx.lineTo(im.x, im.y + fh);
      ctx.closePath();
      ctx.fill();
    }

    // 날카로운 방향성 스파크 섬광 (선형 궤적)
    const drag = Math.pow(0.06, dt);
    ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.vx *= drag;
      p.vy = p.vy * drag + 520 * dt;
      // 궤적이 자연스럽게 튀도록 미세 진동
      p.x += p.vx * dt + rand(-1.2, 1.2);
      p.y += p.vy * dt + rand(-1.2, 1.2);

      const alpha = Math.max(0, p.life / p.maxLife);
      const tx = p.x - p.vx * 0.022;
      const ty = p.y - p.vy * 0.022;

      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = p.glowColor;
      ctx.lineWidth = p.width * 2.1;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.coreColor;
      ctx.lineWidth = p.width * 0.85;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // 종료
    if (!done && elapsed >= DURATION) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }

  function cleanup() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    if (activeFlashAnim) {
      try { activeFlashAnim.cancel(); } catch { /* noop */ }
      activeFlashAnim = null;
    }
    if (activeCloudAnim) {
      try { activeCloudAnim.cancel(); } catch { /* noop */ }
      activeCloudAnim = null;
    }
    if (activeCharAnim) {
      try { activeCharAnim.cancel(); } catch { /* noop */ }
      activeCharAnim = null;
    }
    body.style.transform = bodyTransform || '';
    body.style.willChange = bodyWillChange || '';
    stage.style.transform = '';
    stage.style.willChange = '';
  }

  function finish() {
    done = true;
    cleanup();
    const res = (typeof onFinish === 'function') ? onFinish() : { ok: true, success: true };
    const success = !!(res && res.success);
    stage.classList.toggle('is-fail', !success);
    text.innerHTML = success
      ? `천겁 통과<span class="tribfx-sub">도겁(渡劫) 성공 · 도가 하늘을 꿰뚫었다</span>`
      : `천겁 실패<span class="tribfx-sub">도겁(渡劫) 실패 · 벼락이 수련을 막아섰다</span>`;
    text.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.9)' },
                  { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }],
                 { duration: 520, easing: 'ease-out', fill: 'forwards' });
    text.style.opacity = '1';
    // 결과 페이드 + 제거
    stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 1100, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => { stage.remove(); }, 2200);
    return res;
  }

  raf = requestAnimationFrame(frame);
  return stage;
}

// 기존 startTribulation과 같은 시그니처(onFinish)로 쓰기 쉽게 별칭 제공
export const startTribulationFx = startFlashyTribulation;
