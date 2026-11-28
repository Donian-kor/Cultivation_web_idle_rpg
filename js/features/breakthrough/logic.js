import { activeSlot, activePlayer, recalcStats, markDirty, addLog } from '../../core/state.js';
import { realmById, nextRealm } from '../../data/game.js';
import { setSeed, next } from '../../core/rng.js';

const PITY_BONUS = [0, 0, 0.08, 0.18, 0.30, 1];

export function cost(player) {
  const next = nextRealm(player.realm);
  return next ? next.initialHP * 100 : Infinity;
}

export function chance(slot) {
  const p = slot.player;
  const base = 0.54;
  const karma = Math.max(-10, Math.min(10, p.karma * 0.0005));
  const pity = PITY_BONUS[Math.min(slot.pityCount, 5)];
  const inner = p.innerBonusRealm === p.realm ? 0.05 : 0;
  return Math.max(0, Math.min(1, base + karma + pity + inner));
}

export function attempt(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p) return null;
  const next = nextRealm(p.realm);
  if (!next) return null;
  const need = cost(p);
  if (p.spirit < need) return { ok: false, reason: '영력 부족' };

  p.spirit -= need;
  setSeed(slot.rngSeed);
  const roll = next();
  slot.rngSeed = Math.floor(next() * 0xffffffff);

  if (roll < chance(slot)) {
    slot.pityCount = 0;
    p.realm = next.id;
    p.realmStage = 1;
    recalcStats(p);
    addLog(`경지 돌파 성공! ${next.name}에 진입했다.`);
    ctx.save();
    markDirty();
    return { ok: true, realm: next.name };
  }

  slot.pityCount = Math.min(5, slot.pityCount + 1);
  p.spirit *= 0.9;
  addLog(`돌파 실패. 연속 실패 ${slot.pityCount}회 (천장 ${Math.round(chance(slot) * 100)}%)`);
  ctx.save();
  markDirty();
  return { ok: false, reason: '실패', pity: slot.pityCount };
}
