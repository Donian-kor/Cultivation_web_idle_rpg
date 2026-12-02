// 화려한 선협(仙俠) 천겁/도겁(渡劫) 연출 — "진짜 벼락을 맞는 듯한" 풀스크린 이펙트.
// - 기본 강도(default intensity)
// - 길이: 6~9초 랜덤 (6000 + Math.random()*3000)
// - 9장 투명 PNG(img/lightning/frame01..09.png) 위주 + 드문 procedural 벼락, 케릭터 위로 낙뢰
// - 레이어: 암전/비네트/letterbox + 벼락 + 전체화면 스트로브 + 화면 흔들림 + 줌 펀치 + 파편/기
// - CSS 주입(index.html 수정 불필요), prefers-reduced-motion 배려

const FRAME_COUNT = 18;
const FRAMES = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `img/lightning/frame${String(i + 1).padStart(2, '0')}.png`
);

const DURATION_MIN = 6000; // 6초
const DURATION_MAX = 9000; // 9초
const MAX_BOLTS = 30; // 벼락 최대 개수 (상한)

function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const CSS = `
.tribfx-stage{
  position:fixed; inset:0; z-index:10000; pointer-events:none; overflow:hidden;
  background:
    radial-gradient(ellipse 42% 52% at var(--tribfx-focus-x, 50%) var(--tribfx-focus-y, 50%), rgba(30,36,64,0.38) 0%, rgba(7,11,26,0.68) 70%, rgba(0,0,0,0.82) 100%);
  animation:tribfx-in .18s ease-out; opacity:1;
}
.tribfx-stage.is-fail{ background:
    radial-gradient(ellipse 42% 52% at var(--tribfx-focus-x, 50%) var(--tribfx-focus-y, 50%), rgba(72,18,28,0.42) 0%, rgba(18,5,10,0.72) 70%, rgba(0,0,0,0.84) 100%); }
@keyframes tribfx-in{ from{opacity:0} to{opacity:1} }
.tribfx-canvas{position:absolute; inset:0; width:100%; height:100%; display:block;}
.tribfx-vignette{position:absolute; inset:0; box-shadow:inset 0 0 150px 45px rgba(0,0,0,.58); pointer-events:none;}
.tribfx-letterbox{position:absolute; left:0; right:0; height:8%; background:rgba(0,0,0,.72); pointer-events:none;}
.tribfx-letterbox.top{top:0;} .tribfx-letterbox.bottom{bottom:0;}
.tribfx-flash{position:absolute; inset:0; mix-blend-mode:screen; pointer-events:none; opacity:0;}
.tribfx-text{position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center;
  font-weight:800; color:#eaf2ff; text-shadow:0 0 18px rgba(120,180,255,.95),0 0 40px rgba(80,140,255,.7);
  letter-spacing:.08em; opacity:0; pointer-events:none; font-size:clamp(20px,4vw,40px);}
.tribfx-text .tribfx-sub{display:block; margin-top:.4em; font-size:.5em; letter-spacing:.04em; opacity:.85; font-weight:600;}
.tribfx-stage.is-fail .tribfx-text{color:#ffd9d9; text-shadow:0 0 18px rgba(255,80,80,.95),0 0 40px rgba(200,40,40,.7);}
@media (prefers-reduced-motion: reduce){
  .tribfx-stage{animation:none;}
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
let _preloaded = false;
export function preloadLightning() {
  if (_preloaded) return;
  _preloaded = true;
  FRAMES.forEach((src) => { const im = new Image(); im.src = src; _imgs.push(im); });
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

// ── procedural 벼락 (하늘→케릭터, 지그재그 + 가지) ──
function setFocusTarget(stage, target) {
  stage.style.setProperty('--tribfx-focus-x', `${target.x}px`);
  stage.style.setProperty('--tribfx-focus-y', `${target.y}px`);
}

function makeProcBolt(W, H, target) {
  const startX = target.x + rand(-W * 0.14, W * 0.14);   // 하늘 어딘가에서
  const startY = 0;
  const endX = target.x + rand(-target.w * 0.15, target.w * 0.15); // 케릭터 위로
  const endY = target.y;
  const points = [{ x: startX, y: startY }];
  const steps = 24;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    points.push({
      x: startX + (endX - startX) * t + (Math.random() - 0.5) * (W * 0.02),
      y: startY + (endY - startY) * t + (Math.random() - 0.5) * 8
    });
  }
  const branches = [];
  for (let b = 0; b < 4; b++) {
    if (Math.random() < 0.6) {
      const idx = 1 + Math.floor(Math.random() * (points.length - 1));
      const p = points[idx];
      const bp = [{ x: p.x, y: p.y }];
      let bx = p.x, by = p.y;
      const dir = Math.random() < 0.5 ? -1 : 1;
      for (let j = 0; j < 8; j++) { bx += dir * rand(4, 12); by += rand(4, 12); bp.push({ x: bx, y: by }); }
      branches.push(bp);
    }
  }
  return { kind: 'proc', points, branches, life: 1, grow: 0, speed: rand(0.06, 0.12) };
}

// ── 9장 PNG 벼락 (완성 이미지 + 위→아래 reveal + 가산, 케릭터 위로) ──
function makePngBolt(W, H, target) {
  const img = pick(_imgs.length ? _imgs : FRAMES.map((s) => { const im = new Image(); im.src = s; return im; }));
  const w = Math.min(W * rand(0.14, 0.26), H * 0.45);
  const h = w * (1024 / 512); // PNG 512x1024 비율
  // PNG 벼락의 낙뢰 지점이 케릭터 위로 떨어지도록 정렬 (약간의 무작위)
  const x = target.x - w / 2 + rand(-target.w * 0.25, target.w * 0.25);
  const y = target.y - h * 0.9 + rand(-h * 0.05, h * 0.05);
  return { kind: 'png', img, x, y, w, h, life: 1, grow: 0, speed: rand(0.05, 0.1), alpha: rand(0.85, 1) };
}

function strokePath(ctx, pts, n) {
  if (n < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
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
  const DURATION = rand(DURATION_MIN, DURATION_MAX);             // 6~9초 랜덤

  const stage = document.createElement('div');
  stage.className = 'tribfx-stage';

  const canvas = document.createElement('canvas');
  canvas.className = 'tribfx-canvas';

  const flash = document.createElement('div'); flash.className = 'tribfx-flash';
  const vignette = document.createElement('div'); vignette.className = 'tribfx-vignette';
  const ltTop = document.createElement('div'); ltTop.className = 'tribfx-letterbox top';
  const ltBot = document.createElement('div'); ltBot.className = 'tribfx-letterbox bottom';
  const text = document.createElement('div'); text.className = 'tribfx-text'; text.style.opacity = '0';

  stage.appendChild(canvas);
  stage.appendChild(flash);
  stage.appendChild(vignette);
  stage.appendChild(ltTop);
  stage.appendChild(ltBot);
  stage.appendChild(text);
  // body transform(화면 흔들림)에 영향받지 않도록 documentElement에 붙임
  document.documentElement.appendChild(stage);

  const W = window.innerWidth || 800;
  const H = window.innerHeight || 600;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  setFocusTarget(stage, getCharacterTarget(W, H));

  const bolts = [];
  const particles = [];
  let totalStrikes = 0; // 벼락 누적 개수 (최대 30)

  // 화면 흔들림 (감쇠)
  const body = document.body;
  const bodyTransform = body.style.transform;
  let shakeUntil = 0, shakePower = 0;
  function doShake(power, ms) { if (!shakeEnabled || reduce) return; shakePower = power * intensity; shakeUntil = performance.now() + ms; }

  // 전체화면 스트로브
  function doFlash(color, ms) {
    if (!flashEnabled) return; // 광과민성: 화면 번쩍임 끔
    if (reduce) ms = Math.min(ms, 60);
    flash.style.background = color;
    flash.animate([{ opacity: 0.9 * intensity }, { opacity: 0 }], { duration: ms, easing: 'linear' });
  }

  // 파편/기 입자
  function spawnSparks(x, y, n) {
    if (reduce) n = Math.min(n, 6);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = rand(60, 320) * intensity;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rand(20, 120),
        life: 1, size: rand(1.5, 4), color: pick(['#dbe9ff', '#a9c8ff', '#c9b8ff', '#ffffff'])
      });
    }
  }

  function strike(kind, climax = false, progress = 0.5) {
    const target = getCharacterTarget(W, H); // 수련화면 케릭터 위로

    // 시간이 지날수록 더 빠르고 강하게: power/intensity ramp
    const ramp = 1 + progress * 0.9;
    const power = (climax ? 16 : 9) * intensity * ramp;

    // PNG 우선 + 더 많이, 더 자주 (시간이 지날수록 pngCount 증가)
    const baseCount = climax ? 3 : (progress < 0.3 ? 1 : (Math.random() < 0.5 ? 2 : 1));
    const pngCount = kind === 'png' ? baseCount : 0;

    // 최대 30개까지만 벼락이 내리치도록 상한
    const added = pngCount + (pngCount === 0 ? 1 : 0) + (climax ? 3 : 0);
    if (totalStrikes + added > maxBolts) return; // 상한 초과 → 더 이상 내리치지 않음
    totalStrikes += added;

    for (let i = 0; i < pngCount; i++) bolts.push(makePngBolt(W, H, target));
    if (pngCount === 0) bolts.push(makeProcBolt(W, H, target)); // 드문 procedural

    doFlash(climax ? 'rgba(230,240,255,1)' : 'rgba(210,230,255,1)', climax ? 140 : 90);
    doShake(power, climax ? 420 : 260);
    spawnSparks(target.x, target.y, climax ? 46 : 24);

    // 클라이맥스: PNG 벼락 추가로 더 많이
    if (climax) {
      for (let i = 0; i < 3; i++) bolts.push(makePngBolt(W, H, target));
    }
  }

  // ── 타이밍 스케줄: 처음 천천히 → 시간이 지날수록 빠르고 강하게 ──
  const schedule = [];
  let t = DURATION * 0.15;               // 예고 후 첫 벼락 (천천히 시작)
  schedule.push({ t, kind: 'png' });
  // 처음: 간격 큼(느림) → 중반 → 후반: 간격 작음(빠름)
  while (t < DURATION * 0.86) {
    const progress = t / DURATION;
    const gap = progress < 0.3 ? rand(420, 620) : progress < 0.6 ? rand(220, 360) : rand(120, 200);
    t += gap;
    if (t >= DURATION * 0.86) break;
    schedule.push({ t, kind: Math.random() < 0.12 ? 'proc' : 'png' }); // PNG 위주
  }
  schedule.push({ t: DURATION * 0.90, kind: 'climax' }); // 클라이맥스
  schedule.sort((a, b) => a.t - b.t);
  let schedIdx = 0;

  const start = performance.now();
  let raf = 0, done = false;

  function frame(now) {
    const elapsed = now - start;
    setFocusTarget(stage, getCharacterTarget(W, H));

    // 스케줄된 벼락
    while (schedIdx < schedule.length && elapsed >= schedule[schedIdx].t) {
      const s = schedule[schedIdx++];
      if (s.kind === 'climax') strike('png', true, 1);
      else strike(s.kind, false, elapsed / DURATION);
    }

    // 화면 흔들림 적용
    if (!reduce && now < shakeUntil) {
      const k = (shakeUntil - now) / 300;
      const dx = (Math.random() - 0.5) * 2 * shakePower * k;
      const dy = (Math.random() - 0.5) * 2 * shakePower * k;
      const rot = (Math.random() - 0.5) * k;
      body.style.transform = `translate(${dx}px,${dy}px) rotate(${rot}deg)`;
      stage.style.transform = `translate(${dx * 0.4}px,${dy * 0.4}px)`;
    } else {
      body.style.transform = bodyTransform || '';
      stage.style.transform = '';
    }

    // 렌더
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // procedural + PNG 벼락
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.grow = Math.min(1, b.grow + b.speed);
      b.life -= 0.012;
      if (b.life <= 0) { bolts.splice(i, 1); continue; }
      const alpha = Math.max(0, b.life);
      if (b.kind === 'proc') {
        ctx.strokeStyle = `rgba(200,230,255,${alpha})`;
        ctx.lineWidth = 1 + Math.random() * 3.5;
        ctx.shadowColor = 'rgba(120,190,255,0.95)';
        ctx.shadowBlur = 12;
        strokePath(ctx, b.points, Math.max(2, Math.floor(b.points.length * b.grow)));
        ctx.lineWidth = 1; ctx.shadowBlur = 8;
        for (const br of b.branches) strokePath(ctx, br, br.length);
      } else {
        const img = b.img;
        if (img && (img.complete || img.naturalWidth) && img.naturalWidth) {
          try {
            ctx.shadowBlur = 0;
            ctx.shadowColor = 'transparent';
            ctx.globalAlpha = alpha * (b.alpha ?? 1);
            ctx.save();
            // 위→아래 reveal
            ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h * b.grow); ctx.clip();
            ctx.drawImage(img, b.x, b.y, b.w, b.h);
            ctx.restore();
            ctx.globalAlpha = 1;
          } catch { /* noop */ }
        }
      }
    }

    // 파편/기 입자
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 240 / 60; p.life -= 0.02;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // 종료
    if (!done && elapsed >= DURATION) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }

  function cleanup() {
    cancelAnimationFrame(raf);
    body.style.transform = bodyTransform || '';
    stage.style.transform = '';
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
