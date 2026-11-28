import { activePlayer, recalcStats, markDirty, addLog } from '../../core/state.js?v=5';
import { realmById, baseSpiritPerSec } from '../../data/game.js?v=5';
import { next as random } from '../../core/rng.js?v=5';

export const METHODS = [
  {
    id: '평상', name: '평상수련', mult: 1.0,
    mental: 0, lifeMult: 1, hpDrain: 0, stone: 1, offline: 1, breakPenalty: 0,
    desc: '안정적. 패널티 없음'
  },
  {
    id: '운기', name: '운기수련', mult: 1.4,
    mental: -1, lifeMult: 1, hpDrain: 0, stone: 1, offline: 1, breakPenalty: 0,
    desc: '정신력 1/초 소모 · 정신력 20 미만이면 효율 60%'
  },
  {
    id: '폐관', name: '폐관수련', mult: 2.2,
    mental: 0, lifeMult: 1, hpDrain: 0, stone: 0.5, offline: 1.2, breakPenalty: 0,
    desc: '전투 영석 -50% · 오프라인 수련 +20%'
  },
  {
    id: '생사', name: '생사수련', mult: 3.5,
    mental: 0, lifeMult: 3, hpDrain: 0.03, stone: 1, offline: 1, breakPenalty: -0.10,
    desc: '수명 3배 소모 · HP 3%/초 · 돌파 확률 -10%p · 주화입마 2%/초'
  }
];

export function methodInfo(player) {
  return METHODS.find(m => m.id === (player && player.method)) || METHODS[0];
}

export function rate(player) {
  if (!player) return 0;
  const m = methodInfo(player);
  let mult = m.mult;
  if (player.method === '운기' && player.mentalPower < 20) mult *= 0.6;
  if (player.possessionUntil && player.possessionUntil > Date.now()) mult *= 0.7;
  return baseSpiritPerSec(realmById(player.realm)) * mult;
}

export function stoneMultiplier(player) { return methodInfo(player).stone; }
export function offlineMultiplier(player) { return methodInfo(player).offline; }
export function breakthroughPenalty(player) { return methodInfo(player).breakPenalty; }

export function nextCost(player) {
  if (!player) return Infinity;
  const realm = realmById(player.realm);
  return Math.round(realm.initialHP * 20 * Math.pow(1.5, player.realmStage - 1));
}

export function setMethod(ctx, id) {
  const p = activePlayer();
  if (!p || !METHODS.some(m => m.id === id)) return;
  p.method = id;
  p.hpWarned = false;
  addLog(`수련 방식을 ${methodInfo(p).name}(으)로 바꾸었다.`, '기타');
  ctx.save();
  markDirty();
}

export function advance(ctx) {
  const p = activePlayer();
  if (!p) return false;
  const cost = nextCost(p);
  if (p.spirit < cost) return false;
  p.spirit -= cost;
  p.realmStage = Math.min(12, p.realmStage + 1);
  recalcStats(p);
  addLog(`${realmById(p.realm).name} ${p.realmStage}성에 도달했다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function tick(ctx, dt) {
  const p = activePlayer();
  if (!p) return;
  const m = methodInfo(p);

  p.spirit += rate(p) * dt;

  if (Number.isFinite(p.lifespan)) {
    p.lifespan = Math.max(0, p.lifespan - dt / 6 * m.lifeMult);
  }

  if (m.mental < 0) p.mentalPower = Math.max(0, p.mentalPower + m.mental * dt);
  else p.mentalPower = Math.min(100, p.mentalPower + 0.5 * dt);

  if (m.hpDrain > 0) {
    p.hp = Math.max(1, p.hp - p.hpMax * m.hpDrain * dt);
    if (p.hp <= 1 && !p.hpWarned) {
      addLog('HP가 위험할 정도로 낮다. 수련 방식을 바꾸는 게 좋다.', '기타');
      p.hpWarned = true;
    }
    if (random() < dt * 0.02) {
      p.possessionUntil = Date.now() + 30000;
      p.mentalPower = Math.max(0, p.mentalPower - 10);
      addLog('주화입마! 30초 동안 수련 효율 -30%.', '기타');
    }
  } else {
    p.hp = Math.min(p.hpMax, p.hp + p.hpMax * 0.02 * dt);
    p.hpWarned = false;
  }
}
