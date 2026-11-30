import { activeSlot, activePlayer, recalcStats, markDirty, addLog } from '../../core/state.js?v=87';
import { realmById, nextRealm } from '../../data/game.js?v=87';
import { setSeed, next as random } from '../../core/rng.js?v=87';
import { breakthroughPenalty } from '../training/logic.js?v=87';
import { maybeTribulation } from '../rebirth/logic.js?v=87';
import { record, story } from '../logbook/logic.js?v=87';
import { bump as telBump } from '../../core/telemetry.js?v=87';

const PITY_BONUS = [0, 0, 0.08, 0.18, 0.30, 1];

export function cost(player) {
  const target = nextRealm(player.realm);
  return target ? target.initialHP * 100 : Infinity;
}

export function chance(slot) {
  const p = slot.player;
  const base = 0.54;
  const karma = Math.max(-10, Math.min(10, p.karma * 0.0005));
  const pity = PITY_BONUS[Math.min(slot.pityCount, 5)];
  const inner = p.innerBonusRealm === p.realm ? 0.05 : 0;
  const penalty = breakthroughPenalty(p);
  const dao = ((p.daoPassive && p.daoPassive.breakthrough) || 0) * 0.005;
  return Math.max(0, Math.min(1, base + karma + pity + inner + penalty + dao));
}

export function attempt(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p) return null;
  const target = nextRealm(p.realm);
  if (!target) return null;
  if ((p.realmStage || 1) < 12) return { ok: false, reason: '12성 도달 필요' };
  const need = cost(p);
  if (p.spirit < need) return { ok: false, reason: '영력 부족' };

  p.spirit -= need;
  setSeed(slot.rngSeed);
  const roll = random();
  slot.rngSeed = Math.floor(random() * 0xffffffff);

  if (roll < chance(slot)) {
    slot.pityCount = 0;
    telBump('breakthroughs');
    const fromRealm = realmById(p.realm).name;
    p.realm = target.id;
    p.realmStage = 1;
    recalcStats(p);
    addLog(`경지 돌파 성공! ${target.name}에 진입했다.`, '기타');
    record(ctx, `breakthrough-${target.id}`, `${fromRealm} → ${target.name} 경지 돌파 성공`);
    story(ctx, `breakthrough-story-${target.id}`);
    p.bloodElixir = (p.bloodElixir || 0) + 1;
    addLog('돌파 기념으로 혈련단 1개를 받았다.', '아이템');
    const tribulation = maybeTribulation(ctx, target.id);
    ctx.save();
    markDirty();
    return { ok: true, realm: target.name, tribulation };
  }

  slot.pityCount = Math.min(5, slot.pityCount + 1);
  p.spirit *= 0.9;
  addLog(`돌파 실패. 연속 실패 ${slot.pityCount}회 (천장 ${Math.round(chance(slot) * 100)}%)`);
  ctx.save();
  markDirty();
  return { ok: false, reason: '실패', pity: slot.pityCount };
}

