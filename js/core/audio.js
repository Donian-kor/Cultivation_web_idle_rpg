// 단순 효과음 (WebAudio) — 별도 파일 없이 오실레이터로 생성

let ctx = null;
let enabled = true;
let volume = 0.5;

export function setSound(on) {
  enabled = !!on;
}

export function setVolume(value) {
  volume = Math.max(0, Math.min(1, Number(value) || 0));
}

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

function tone(freq, duration, type = 'sine', gain = 0.04) {
  if (!enabled || !ctx || volume <= 0) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain * volume;
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.stop(ctx.currentTime + duration);
}

export function sfx(name) {
  if (!enabled) return;
  if (!ctx) initAudio();
  if (name === 'click') tone(520, 0.05, 'square', 0.018);
  else if (name === 'reward') {
    tone(660, 0.08, 'sine', 0.03);
    setTimeout(() => tone(880, 0.1, 'sine', 0.025), 70);
  } else if (name === 'break') {
    tone(330, 0.25, 'triangle', 0.045);
    setTimeout(() => tone(660, 0.35, 'sine', 0.035), 120);
  } else if (name === 'fail') tone(180, 0.2, 'sawtooth', 0.025);
}
