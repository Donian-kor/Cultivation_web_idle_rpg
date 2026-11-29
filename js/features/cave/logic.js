import { activePlayer, activeSlot, addLog, markDirty } from '../../core/state.js?v=45';
import { regionById, realmById, REALMS } from '../../data/game.js?v=45';

const BASE = { 영맥: 1000, 수련실: 800, 연단실: 600 };
const REAGENT_COST = { 응축단: 500, 정화령: 800, 원만단: 1200 };

export function facilityCost(player, key) {
  return Math.round(BASE[key] * Math.pow(1.5, (player.cave && player.cave[key]) || 0));
}

export function upgradeFacility(ctx, key) {
  const p = activePlayer();
  if (!p || !BASE[key]) return false;
  const cost = facilityCost(p, key);
  if (p.stones < cost) return false;
  p.stones -= cost;
  p.cave[key] = (p.cave[key] || 0) + 1;
  addLog(`${key}을 ${p.cave[key]}급으로 승급했다. (영석 -${cost})`, '아이템');
  ctx.save();
  markDirty();
  return true;
}

export function craft(ctx, reagent) {
  const p = activePlayer();
  if (!p || !REAGENT_COST[reagent]) return false;
  if (!(p.cave.연단실 >= 1)) return false;
  const cost = REAGENT_COST[reagent];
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
  addLog(`${regionById(regionId).name} 탐험을 시작했다. (3시간)`, '기타');
  ctx.save();
  markDirty();
  return true;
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
  addLog(`${region.name} 탐험 완료. 영석 +${reward}, ${reagent} +1`, '아이템');
  p.expedition = null;
  ctx.save();
  markDirty();
}

