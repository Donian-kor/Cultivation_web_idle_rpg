// 밸런스 실험실·검증 — labParams를 반영한 시뮬레이션

import { BASE_SPIRIT_RATE, spiritNeed, breakthroughStoneCost } from '../core/state.js';
import { REALMS, MAX_REALM, MAX_STAR } from '../data/realms.js';

function rateOf(realm, star = 1, params = {}) {
  const spiritMult = params.spiritMult ?? 1;
  const reinc = params.reincarnations ?? 0;
  const reincMult = 1 + Math.min(0.5, 0.04 * reinc);
  return (
    BASE_SPIRIT_RATE *
    Math.pow(1.158, 12 * realm) *
    (1 + 0.015 * (star - 1)) *
    1.12 *
    spiritMult *
    reincMult
  );
}

export function simulate({ spiritMult = 1, costMult = 1, reincarnations = 0 } = {}) {
  const params = { spiritMult, costMult, reincarnations };
  const rows = [];
  let total = 0;
  for (let r = 0; r <= MAX_REALM; r += 1) {
    let sec = 0;
    for (let s = 1; s <= MAX_STAR; s += 1) {
      const perSec = Math.max(0.01, rateOf(r, s, params));
      sec += (spiritNeed(r, s, reincarnations) * costMult) / perSec;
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

function hoursText(hours) {
  return hours < 1 ? `${(hours * 60).toFixed(0)}분` : `${hours.toFixed(1)}시간`;
}

export function verifyBalance(params = {}) {
  const rows = simulate(params);
  const first = rows[0]?.hours ?? 0; // 연기 12성
  const daeseung = (rows[7]?.hours ?? 0) - (rows[6]?.hours ?? 0); // 대승 구간(1성→12성)
  return {
    rows,
    first,
    life7: daeseung,
    full: rows[MAX_REALM]?.hours ?? 0,
    checks: [
      { label: '첫 돌파(연기 12성) 15분 이내', ok: first <= 0.25, value: hoursText(first) },
      { label: '대승 구간(1성→12성) 7일 이내', ok: daeseung <= 7 * 24, value: hoursText(daeseung) },
      {
        label: '경지별 소요 시간이 단조 증가',
        ok: rows.every((row, i) => i === 0 || row.hours >= rows[i - 1].hours),
        value: `${rows.length}구간`,
      },
    ],
  };
}