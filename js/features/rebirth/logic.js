import { activePlayer, activeSlot, createPlayer, addLog, markDirty } from '../../core/state.js?v=98';
import { REALMS, realmById } from '../../data/game.js?v=98';
import { next as random } from '../../core/rng.js?v=98';
import { record } from '../logbook/logic.js?v=98';
import { take as snapshotTake } from '../../core/snapshot.js?v=98';
import { bump as telBump } from '../../core/telemetry.js?v=98';

export function daoGain(p) {
  const realmIndex = REALMS.findIndex(r => r.id === p.realm);
  const consumedDays = Number.isFinite(p.lifespanMax) ? Math.max(0, p.lifespanMax - p.lifespan) : 0;
  const hours = consumedDays * 6 / 3600;
  return Math.round(realmIndex * 10 + (p.fame || 0) * 0.01 + Math.max(0, p.karma || 0) * 0.5 + hours * 0.2);
}

export function passiveCost(level) {
  return Math.round(10 * Math.pow(1.5, level));
}

export function buyPassive(ctx, key) {
  const p = activePlayer();
  if (!p || !['training', 'breakthrough'].includes(key)) return false;
  const level = (p.daoPassive && p.daoPassive[key]) || 0;
  const cost = passiveCost(level);
  if ((p.dao || 0) < cost) return false;
  p.dao -= cost;
  p.daoPassive[key] = level + 1;
  addLog(`도행 패시비 ${key} +1 (도행 -${cost})`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function rebirth(ctx) {
  const slot = activeSlot();
  if (!slot) return null;
  snapshotTake(ctx.state.data, '환생 전');
  const p = slot.player;
  const gain = daoGain(p);
  const fresh = createPlayer(p.name);
  fresh.karma = p.karma || 0;
  fresh.dao = (p.dao || 0) + gain;
  fresh.reincarnationCount = (p.reincarnationCount || 0) + 1;
  fresh.fame = p.fame || 0;
  fresh.boons = p.boons || { atk: 0, def: 0, spirit: 0 };
  fresh.bestiary = p.bestiary || {};
  fresh.relationships = p.relationships || {};
  fresh.daoPassive = p.daoPassive || { training: 0, breakthrough: 0 };

  slot.player = fresh;
  telBump('rebirths');
  slot.lastTick = Date.now();
  slot.tribulationPending = null;
  slot.daily = null;
  addLog(`환생했다. 도행 +${gain} (누적 ${fresh.dao})`, '기타');
  record(ctx, `rebirth-${fresh.reincarnationCount}`, `제${fresh.reincarnationCount}의 생 — 새로운 수련을 시작한다.`);
  ctx.save();
  markDirty();
  ctx.setScreen('train');
  return { gain, dao: fresh.dao, count: fresh.reincarnationCount };
}

export function maybeTribulation(ctx, realmId) {
  const p = activePlayer();
  const index = REALMS.findIndex(r => r.id === realmId);
  if (!p || index < 4) return false;
  const slot = activeSlot();
  if (!slot || slot.tribulationPending) return false;
  slot.tribulationPending = { realmId, stage: 0, cleared: [] };
  markDirty();
  return true;
}

export function surviveChance(p) {
  const karma = Math.max(-20, Math.min(20, p.karma || 0)) * 0.005;
  const dao = ((p.daoPassive && p.daoPassive.breakthrough) || 0) * 0.005;
  return Math.max(0.1, Math.min(1, 0.7 + karma + dao));
}

export function tribulationStep(ctx, risk) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p || !slot.tribulationPending) return null;
  const t = slot.tribulationPending;
  const stage = t.stage;

  if (stage === 0) p.spirit *= 0.92;
  if (stage === 1) p.treasureLevel = Math.max(0, (p.treasureLevel || 0) - 1);
  if (stage === 2) p.mentalPower = Math.max(0, p.mentalPower - 20);
  t.cleared.push(stage);

  if (stage >= 3) {
    const survive = risk ? random() < surviveChance(p) * 0.8 : random() < surviveChance(p);
    if (!survive) {
      slot.tribulationPending = null;
      slot.pendingRebirth = true;
      addLog('천겁 생존 판정 실패. 환생한다.', '전투');
      return { fail: true };
    }
    p.lifespan += 300 * 365;
    if (Number.isFinite(p.lifespanMax)) p.lifespanMax += 300 * 365;
    slot.tribulationPending = null;
    addLog('천겁을 넘었다! 수명 +300년', '기타');
    ctx.save();
    markDirty();
    return { success: true };
  }

  t.stage += 1;
  ctx.save();
  markDirty();
  return { stage: t.stage };
}

