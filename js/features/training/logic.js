import { activePlayer, recalcStats, markDirty, addLog } from '../../core/state.js';
import { realmById, baseSpiritPerSec } from '../../data/game.js';

export const METHODS = [
  { id: '평상', name: '평상수련', mult: 1.0 },
  { id: '운기', name: '운기수련', mult: 1.4 },
  { id: '폐관', name: '폐관수련', mult: 2.2 },
  { id: '생사', name: '생사수련', mult: 3.5 }
];

export function rate(player) {
  if (!player) return 0;
  const method = METHODS.find(m => m.id === player.method) || METHODS[0];
  return baseSpiritPerSec(realmById(player.realm)) * method.mult;
}

export function nextCost(player) {
  if (!player) return Infinity;
  const realm = realmById(player.realm);
  return Math.round(realm.initialHP * 20 * Math.pow(1.5, player.realmStage - 1));
}

export function setMethod(ctx, id) {
  const p = activePlayer();
  if (!p || !METHODS.some(m => m.id === id)) return;
  p.method = id;
  addLog(`수련 방식을 ${METHODS.find(m => m.id === id).name}(으)로 바꾸었다.`);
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
  addLog(`${realmById(p.realm).name} ${p.realmStage}성에 도달했다.`);
  ctx.save();
  markDirty();
  return true;
}

export function tick(ctx, dt) {
  const p = activePlayer();
  if (!p) return;
  p.spirit = Math.min(p.spiritMax, p.spirit + rate(p) * dt);
  if (Number.isFinite(p.lifespan)) p.lifespan = Math.max(0, p.lifespan - dt / 6);
  if (p.lifespan <= 0) addLog('천수가 다해갔다. 환생을 준비해야 한다.');
}
