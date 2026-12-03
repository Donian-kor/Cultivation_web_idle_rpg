// 동부(洞府) — 시설 투자와 연단 재료 제작·복용

import { FACILITIES, REAGENTS, facilityById, reagentById } from '../data/cave.js';
import { computeStats } from '../core/state.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';
import { record } from './logbook.js';

export function facilityCost(state, id) {
  const f = facilityById(id);
  if (!f) return Infinity;
  const lv = state.cave.facilities[id] || 0;
  return Math.round(f.base * Math.pow(f.growth, lv));
}

export function upgradeFacility(state, id) {
  const f = facilityById(id);
  if (!f) return { ok: false, msg: '알 수 없는 시설이다.' };
  const lv = state.cave.facilities[id] || 0;
  // 시설 급수 상한 — 무한 성장으로 한 생 여정이 붕괴하지 않게 한다. §수명기획서 밸런스 점검
  if (f.max && lv >= f.max) {
    return { ok: false, msg: `「${f.name}」은 이미 ${f.max}급으로 최고다.` };
  }
  const cost = facilityCost(state, id);
  if (state.player.stones < cost) {
    return { ok: false, msg: `영석이 부족하다. ${fmt(cost - state.player.stones)} 더 필요하다.` };
  }
  state.player.stones -= cost;
  state.cave.facilities[id] = (state.cave.facilities[id] || 0) + 1;
  pushLog('system', `동부 「${f.name}」 ${state.cave.facilities[id]}급으로 확장 — 영석 ${fmt(cost)}.`);
  record(state, `cave-${id}-${state.cave.facilities[id]}`, `동부의 ${f.name}을 ${state.cave.facilities[id]}급으로 확장했다.`);
  hooks.render();
  return { ok: true, cost };
}

export function craftCost(state, id) {
  const r = reagentById(id);
  if (!r) return Infinity;
  const alchemy = state.cave.facilities.yeondan || 0;
  const discount = Math.max(0, Math.min(0.5, (alchemy - 1) * 0.1));
  return Math.round(r.base * (1 - discount));
}

export function craftReagent(state, id) {
  const r = reagentById(id);
  if (!r) return { ok: false, msg: '알 수 없는 재료다.' };
  // 연명단은 제작 불가 — 보스 처치로만 획득한다. §수명기획서 6.1
  if (r.craftable === false) {
    return { ok: false, msg: `${r.name}은 조제할 수 없다. 보스를 처치해야 얻는다.` };
  }
  if ((state.cave.facilities.yeondan || 0) < 1) {
    return { ok: false, msg: '연단실을 먼저 지어야 한다.' };
  }
  const cost = craftCost(state, id);
  if (state.player.stones < cost) {
    return { ok: false, msg: `영석이 부족하다. ${fmt(cost - state.player.stones)} 더 필요하다.` };
  }
  state.player.stones -= cost;
  state.cave.reagents[id] = (state.cave.reagents[id] || 0) + 1;
  pushLog('loot', `${r.name} 조제 — 영석 ${fmt(cost)}.`);
  hooks.render();
  return { ok: true, cost };
}

export function useReagent(state, id) {
  const r = reagentById(id);
  if (!r) return { ok: false, msg: '알 수 없는 재료다.' };
  if ((state.cave.reagents[id] || 0) < 1) return { ok: false, msg: `${r.name}이 없다.` };

  const stats = computeStats(state);
  let text = '';
  if (id === 'condense') {
    const gain = Math.round(stats.spiritRate * 120);
    state.player.spirit += gain;
    state.stats.totalSpirit += gain;
    text = `영력 ${fmt(gain)} 획득`;
  } else if (id === 'purify') {
    state.player.qi = 100;
    state.player.hp = Math.min(stats.maxHp, state.player.hp + stats.maxHp * 0.2);
    text = '기와 생명이 회복되었다';
  } else if (id === 'yeonmyeong') {
    // 연명단 — 쓴 수명을 되돌려 남은 수명을 늘린다(최대수명을 넘을 수는 없다). §수명기획서 6.1
    const years = 11 * ((state.daeins && state.daeins.yeonmyeong) ? 2 : 1);
    state.player.age = Math.max(0, (state.player.age || 0) - years);
    text = `수명 ${years}년 연장`;
  } else if (id === 'perfect') {
    const gain = Math.round(stats.spiritRate * 60);
    state.player.spirit += gain;
    state.stats.totalSpirit += gain;
    text = `영력 ${fmt(gain)} 획득 (60초 분량)`;
  }

  state.cave.reagents[id] -= 1;
  pushLog('cultivate', `${r.name} 복용 — ${text}.`);
  hooks.render();
  return { ok: true, text };
}

export { FACILITIES, REAGENTS };
