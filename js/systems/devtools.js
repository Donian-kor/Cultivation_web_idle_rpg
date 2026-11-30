// 밸런스 실험실·검증 — 실제 진행에 영향을 주지 않는 시뮬레이션

import { BASE_SPIRIT_RATE, spiritNeed, breakthroughStoneCost } from '../core/state.js';
import { REALMS, MAX_REALM, MAX_STAR } from '../data/realms.js';

function rateOf(realm) {
  return BASE_SPIRIT_RATE * Math.pow(1.21, 12 * realm);
}

export function simulate({ spiritMult = 1, costMult = 1 } = {}) {
  const rows = [];
  let total = 0;
  for (let r = 0; r <= MAX_REALM; r += 1) {
    const perSec = Math.max(0.01, rateOf(r) * spiritMult);
    let sec = 0;
    for (let s = 1; s <= MAX_STAR; s += 1) {
      sec += (spiritNeed(r, s) * costMult) / perSec;
    }
    total += sec;
    rows.push({
      realm: REALMS[r].name,
      hanja: REALMS[r].hanja,
      hours: Math.round((total / 3600) * 10) / 10,
      stone: breakthroughStoneCost(r),
    });
  }
  return rows;
}

export function verifyBalance() {
  const rows = simulate();
  const first = rows[1]?.hours ?? 0;
  const full = rows[MAX_REALM]?.hours ?? 0;
  return {
    rows,
    first,
    full,
    checks: [
      { label: '첫 돌파까지 30분 이내', ok: first <= 0.5, value: `${first.toFixed(1)}시간` },
      { label: '전체 여정 2시간 이내', ok: full <= 2, value: `${full.toFixed(1)}시간` },
      { label: '경지별 소요 시간이 단조 증가', ok: rows.every((row, i) => i === 0 || row.hours >= rows[i - 1].hours), value: `${rows.length}구간` },
    ],
  };
}
