let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

function tone(freq, duration, type = 'sine', gain = 0.04) {
  if (!enabled || !ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start();
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.stop(ctx.currentTime + duration);
}

export function sfx(name) {
  if (!enabled) return;
  if (!ctx) initAudio();
  if (name === 'click') tone(520, 0.06, 'square', 0.02);
  else if (name === 'crit') { tone(880, 0.12, 'sawtooth', 0.05); setTimeout(() => tone(1320, 0.1, 'square', 0.03), 60); }
  else if (name === 'break') { tone(330, 0.3, 'triangle', 0.05); setTimeout(() => tone(660, 0.4, 'sine', 0.04), 120); }
  else if (name === 'fail') tone(180, 0.25, 'sawtooth', 0.03);
  else if (name === 'reward') { tone(660, 0.08, 'sine', 0.03); setTimeout(() => tone(880, 0.1, 'sine', 0.03), 70); }
}
