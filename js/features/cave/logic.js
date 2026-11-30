import { activePlayer, addLog, markDirty } from '../../core/state.js?v=91';
import { regionById, realmById, REALMS } from '../../data/game.js?v=91';
import { TECHNIQUES } from '../../data/arts.js?v=91';
import { next as random } from '../../core/rng.js?v=91';

export const BASE = { 영맥: 1000, 수련실: 800, 연단실: 600 };
export const REAGENT_COST = { 응축단: 500, 정화령: 800, 원만단: 1200 };

export function facilityCost(player, key) {
  return Math.round(BASE[key] * Math.pow(1.5, (player.cave && player.cave[key]) || 0));
}

// 연단실 2급부터 제작 비용이 10%씩 감소합니다.
function craftCost(player, reagent) {
  const level = (player.cave && player.cave.연단실) || 0;
  const discount = Math.max(0, Math.min(0.5, (level - 1) * 0.1));
  return Math.round(REAGENT_COST[reagent] * (1 - discount));
}

export function craftPrice(player, reagent) {
  return craftCost(player, reagent);
}

export function upgradeFacility(ctx, key) {
  const p = activePlayer();
  if (!p || !BASE[key]) return false;
  const cost = facilityCost(p, key);
  if (p.stones < cost) return false;
  p.stones -= cost;
  p.cave[key] = (p.cave[key] || 0) + 1;
  const effect = key === '연단실' ? `재료 제작 비용 -${Math.min(50, (p.cave[key] - 1) * 10)}%` : `수련 효율 +${p.cave[key] * 5}%`;
  addLog(`${key}을 ${p.cave[key]}급으로 승급했다. (${effect}, 영석 -${cost})`, '아이템');
  ctx.save();
  markDirty();
  return true;
}

export function craft(ctx, reagent) {
  const p = activePlayer();
  if (!p || !REAGENT_COST[reagent]) return false;
  if (!(p.cave.연단실 >= 1)) return false;
  const cost = craftCost(p, reagent);
  if (p.stones < cost) return false;
  p.stones -= cost;
  p.reagents[reagent] = (p.reagents[reagent] || 0) + 1;
  addLog(`연단으로 ${reagent} 1개를 만들었다. (영석 -${cost})`, '아이템');
  ctx.save();
  markDirty();
  return true;
}

export function startExpedition(ctx, regionId) {
  const p = activePlayer();
  if (!p || p.expedition) return false;
  p.expedition = { regionId, until: Date.now() + 3 * 3600 * 1000 };
  p.lastExpedition = null;
  addLog(`${regionById(regionId).name} 탐험을 시작했다. (3시간)`, '기타');
  ctx.save();
  markDirty();
  return true;
}

function rollEvent(ctx, p, region, realmIndex) {
  const roll = random();
  if (roll < 0.3) {
    const owned = p.techniques || [];
    const pool = TECHNIQUES.filter(t => !owned.includes(t.id));
    if (pool.length) {
      const t = pool[Math.floor(random() * pool.length)];
      p.techniques = owned.concat([t.id]);
      addLog(`유적에서 비급 《${t.name}》을 찾았다!`, '아이템');
      return `비급 공법 《${t.name}》 획득`;
    }
  }
  if (roll < 0.55) {
    const id = 'beopbojogak';
    p.inventory[id] = (p.inventory[id] || 0) + 1;
    addLog('유적에서 법보 조각을 발견했다.', '아이템');
    return '법보 조각 +1';
  }
  if (roll < 0.8) {
    const id = realmIndex <= 3 ? 'godae_dosul' : 'seongi_gyeoljeong';
    p.inventory[id] = (p.inventory[id] || 0) + 1;
    addLog(`유적에서 ${id === 'godae_dosul' ? '고대 두루마리' : '선기 결정'}를 발견했다.`, '아이템');
    return `${id === 'godae_dosul' ? '고대 두루마리' : '선기 결정'} +1`;
  }
  p.daoPassive = p.daoPassive || { training: 0, breakthrough: 0 };
  p.daoPassive.training = (p.daoPassive.training || 0) + 1;
  addLog('유적의 기운을 깨달았다. 도행 수련 효율 +1%', '기타');
  return '도행 깨달음 · 수련 효율 +1%';
}

export function tick(ctx) {
  const p = activePlayer();
  if (!p || !p.expedition) return;
  if (Date.now() < p.expedition.until) return;
  const region = regionById(p.expedition.regionId);
  const realm = realmById(region.realm);
  const reward = Math.round((300 + realm.initialHP * 0.5) * region.stoneMult);
  const realmIndex = REALMS.findIndex(r => r.id === region.realm);
  const reagent = realmIndex <= 1 ? '응축단' : realmIndex <= 3 ? '정화령' : '원만단';
  p.stones += reward;
  p.reagents[reagent] = (p.reagents[reagent] || 0) + 1;
  const event = rollEvent(ctx, p, region, realmIndex);
  p.lastExpedition = {
    regionName: region.name,
    at: Date.now(),
    reward,
    reagent,
    event
  };
  addLog(`${region.name} 탐험 완료. 영석 +${reward}, ${reagent} +1, ${event}`, '아이템');
  p.expedition = null;
  ctx.save();
  markDirty();
}
