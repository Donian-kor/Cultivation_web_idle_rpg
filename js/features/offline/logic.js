import { activeSlot, addLog, markDirty } from '../../core/state.js?v=80';
import { rate, offlineMultiplier } from '../training/logic.js?v=80';
import { record } from '../logbook/logic.js?v=80';

export function settle(ctx) {
  const slot = activeSlot();
  if (!slot) return null;
  const now = Date.now();
  let elapsed = (now - slot.lastTick) / 1000;
  slot.lastTick = now;

  if (!Number.isFinite(elapsed) || elapsed < 0) elapsed = 0;
  const capHours = slot.offlineCapHours;
  const capped = capHours === null ? elapsed : Math.min(elapsed, capHours * 3600);
  if (capped <= 0) return null;

  const p = slot.player;
  const gained = rate(p) * capped * offlineMultiplier(p);
  p.spirit += gained;
  if (Number.isFinite(p.lifespan)) p.lifespan = Math.max(0, p.lifespan - capped / 6);

  const summary = {
    seconds: Math.round(capped),
    hours: (capped / 3600).toFixed(1),
    gained: Math.round(gained),
    cap: capHours === null ? '무제한' : capHours + '시간'
  };
  const place = p.realmStage >= 9 ? '경계의 문 앞' : '수련처';
  summary.story = [
    `당신이 떠나 있는 ${summary.hours}시간 동안, ${place}에 영기가 고였다.`,
    `쌓인 영력은 ${summary.gained.toLocaleString()}. 수련은 멈추지 않았다.`,
    capHours !== null && elapsed > capHours * 3600
      ? `오프라인 한도 ${summary.cap}를 넘어선 시간은 흩어졌다.`
      : '한도 안에서 모든 수련이 정산되었다.'
  ];
  addLog(`오프라인 ${summary.hours}시간: 영력 +${summary.gained.toLocaleString()} (한도 ${summary.cap})`);
  record(ctx, `offline-${new Date(now).toISOString().slice(0, 16)}`, summary.story[0]);
  ctx.save();
  markDirty();
  return summary;
}

