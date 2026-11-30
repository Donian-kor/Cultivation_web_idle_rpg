import { activePlayer, recalcStats, markDirty, addLog } from '../../core/state.js?v=99';
import { realmById, baseSpiritPerSec } from '../../data/game.js?v=99';
import { next as random } from '../../core/rng.js?v=99';
import { trainingBonus } from '../growth/logic.js?v=99';
import { record } from '../logbook/logic.js?v=99';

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
    id: '생사', name: '생사수련', mult: 2.8,
    mental: 0, lifeMult: 3, hpDrain: 0.0005, stone: 1, offline: 1, breakPenalty: -0.10,
    desc: '혈련단 1개로 30분 한정 · HP 0.05%/초 · 전투 회복 없음 · HP 20% 미만 효율 50% · 돌파 -10%p · 주화입마'
  }
];

export const SAENGSA_DURATION_MS = 30 * 60 * 1000;

export function methodInfo(player) {
  return METHODS.find(m => m.id === (player && player.method)) || METHODS[0];
}

export function rate(player) {
  if (!player) return 0;
  const m = methodInfo(player);
  let mult = m.mult;
  if (player.method === '운기' && player.mentalPower < 20) mult *= 0.6;
  if (player.possessionUntil && player.possessionUntil > Date.now()) mult *= 0.7;
  if (player.hp < player.hpMax * 0.2) mult *= 0.5;
  return baseSpiritPerSec(realmById(player.realm)) * mult * (1 + trainingBonus(player));
}

export function stoneMultiplier(player) { return methodInfo(player).stone; }
export function offlineMultiplier(player) { return methodInfo(player).offline; }
export function breakthroughPenalty(player) { return methodInfo(player).breakPenalty; }

export function nextCost(player) {
  if (!player) return Infinity;
  const realm = realmById(player.realm);
  return Math.round(realm.initialHP * 20 * Math.pow(1.5, player.realmStage - 1));
}

const METHOD_ALIASES = {
  평상: '평상', 평상수련: '평상', normal: '평상',
  운기: '운기', 운기수련: '운기', unggi: '운기',
  폐관: '폐관', 폐관수련: '폐관',
  생사: '생사', 생사수련: '생사'
};

export function setMethod(ctx, id) {
  const p = activePlayer();
  const key = METHOD_ALIASES[String(id == null ? '' : id).trim()] || String(id == null ? '' : id).trim();
  if (!p || !METHODS.some(m => m.id === key)) return { ok: false, reason: '알 수 없는 방식' };
  id = key;

  if (id === '생사') {
    if (p.saengsaUntil && p.saengsaUntil > Date.now()) return { ok: false, reason: '이미 생사수련 중입니다.' };
    if ((p.bloodElixir || 0) < 1) return { ok: false, reason: '혈련단이 필요합니다.' };
    p.bloodElixir -= 1;
    p.saengsaUntil = Date.now() + SAENGSA_DURATION_MS;
    addLog('혈련단 1개를 소모했다. 30분 동안 생사수련이 가능하다.', '아이템');
  } else if (p.method === '생사') {
    p.saengsaUntil = 0;
  }

  p.method = id;
  p.hpWarned = false;
  addLog(`수련 방식을 ${methodInfo(p).name}(으)로 바꾸었다.`, '기타');
  ctx.save();
  markDirty();
  return { ok: true };
}

export function advance(ctx) {
  const p = activePlayer();
  if (!p) return { ok: false, reason: '캐릭터가 없습니다.' };
  const cost = nextCost(p);
  if (p.spirit < cost) return { ok: false, reason: '영력이 부족하다.' };

  const reagent = p.realmStage === 9 ? '응축단' : p.realmStage === 10 ? '정화령' : p.realmStage === 11 ? '원만단' : null;
  if (reagent && !(p.reagents && p.reagents[reagent] > 0)) {
    return { ok: false, reason: `${reagent}이(가) 필요하다.` };
  }

  p.spirit -= cost;
  if (reagent) p.reagents[reagent] -= 1;
  p.realmStage = Math.min(12, p.realmStage + 1);
  recalcStats(p);
  addLog(`${realmById(p.realm).name} ${p.realmStage}성에 도달했다.${reagent ? ` (${reagent} 소모)` : ''}`, '기타');
  record(ctx, `stage-${p.realm}-${p.realmStage}`, `${realmById(p.realm).name} ${p.realmStage}성에 도달했다.`);
  ctx.save();
  markDirty();
  return { ok: true, stage: p.realmStage };
}

export function tick(ctx, dt) {
  const p = activePlayer();
  if (!p) return;

  if (p.method === '생사' && p.saengsaUntil && Date.now() > p.saengsaUntil) {
    p.method = '평상';
    p.saengsaUntil = 0;
    addLog('생사수련 시간이 끝나 평상수련으로 돌아왔다.', '기타');
    markDirty();
  }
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
    if (random() < dt * 0.0002) {
      p.possessionUntil = Date.now() + 30000;
      p.mentalPower = Math.max(0, p.mentalPower - 10);
      addLog('주화입마! 30초 동안 수련 효율 -30%.', '기타');
    }
  } else {
    p.hp = Math.min(p.hpMax, p.hp + p.hpMax * 0.02 * dt);
    p.hpWarned = false;
  }

  if (p.status) {
    if (Date.now() > p.status.until) {
      addLog(`${p.status.type} 상태가 풀렸다.`, '전투');
      p.status = null;
    } else {
      p.hp = Math.max(1, p.hp - p.hpMax * 0.005 * dt);
    }
  }
}

