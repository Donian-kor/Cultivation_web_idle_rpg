import { createPlayer } from '../../core/state.js?v=15';
import { realmById, nextRealm } from '../../data/game.js?v=15';
import { rate, nextCost } from '../training/logic.js?v=15';

const TARGET = { to9: 19703, firstBukgi: 35703, to12: 68398 };

export function replay() {
  const p = createPlayer('검증용');
  const realm = realmById(p.realm);
  let elapsed = 0;
  const stages = [];

  for (let stage = 1; stage <= 12; stage++) {
    const cost = nextCost(p);
    const sec = cost / Math.max(0.0001, rate(p));
    elapsed += sec;
    p.spirit = 0;
    p.realmStage = stage;
    stages.push({ stage, sec: Math.round(sec), total: Math.round(elapsed) });
    if (stage === 9) var to9 = elapsed;
    if (stage === 12) var to12 = elapsed;
  }

  const next = nextRealm(p.realm);
  const breakthroughSec = next ? next.initialHP * 100 / Math.max(0.0001, rate(p)) : 0;
  const firstBukgi = to9 + breakthroughSec;

  const cmp = (actual, target) => ({
    actual: Math.round(actual),
    target,
    diffPct: Math.round(Math.abs(actual - target) / target * 1000) / 10
  });

  return {
    stages,
    to9: cmp(to9, TARGET.to9),
    firstBukgi: cmp(firstBukgi, TARGET.firstBukgi),
    to12: cmp(to12, TARGET.to12),
    within5: [to9, firstBukgi, to12].every((v, i) => Math.abs(v - [TARGET.to9, TARGET.firstBukgi, TARGET.to12][i]) / [TARGET.to9, TARGET.firstBukgi, TARGET.to12][i] <= 0.05)
  };
}
