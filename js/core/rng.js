let seed = 1;

export function setSeed(value) {
  seed = (Number(value) || 1) >>> 0;
}

export function getSeed() {
  return seed;
}

export function next() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function range(min, max) {
  return min + next() * (max - min);
}

