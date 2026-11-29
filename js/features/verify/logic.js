import { createPlayer, recalcStats } from '../../core/state.js?v=41';
import { realmById, nextRealm, regionById, monsterForRegion, REALMS, stageCost, baseSpiritPerSec } from '../../data/game.js?v=41';
import { rate, nextCost } from '../training/logic.js?v=41';

const TARGET = { to9: 19703, firstBukgi: 35703, to12: 68398 };

function harvest() {
  const ids = ['cheongun', 'muyeong', 'hyeollyeon', 'taeheo', 'dosim'];
  return ids.map(id => {
    const r = regionById(id);
    const mob = monsterForRegion(r);
    const p = createPlayer('검증용');
    p.realm = r.realm;
    p.realmStage = r.minStage;
    recalcStats(p);
    const dps = p.atk * (p.atkSpeed || 1) * 100 / (100 + mob.def);
    const ttk = mob.hp / Math.max(0.01, dps);
    const reward = Math.max(1, Math.round(mob.hp / 100 * r.stoneMult));
    return {
      name: r.name,
      ttk: Math.round(ttk),
      reward,
      perHour: Math.round(3600 / Math.max(0.01, ttk) * reward)
    };
  });
}

function timeline() {
  const rows = [];
  let totalSec = 0;
  for (let i = 0; i < REALMS.length; i++) {
    const realm = REALMS[i];
    const perSec = baseSpiritPerSec(realm);
    let sec = 0;
    for (let stage = 1; stage <= 8; stage++) {
      sec += stageCost(realm, stage) / Math.max(0.01, perSec);
    }
    const next = REALMS[i + 1];
    if (next) sec += (next.initialHP * 100) / Math.max(0.01, perSec);
    totalSec += sec;
    rows.push({
      realm: realm.name,
      hours: Math.round(totalSec / 3600 * 10) / 10
    });
  }
  return rows;
}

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
    harvest: harvest(),
    timeline: timeline(),
    within5: [to9, firstBukgi, to12].every((v, i) => Math.abs(v - [TARGET.to9, TARGET.firstBukgi, TARGET.to12][i]) / [TARGET.to9, TARGET.firstBukgi, TARGET.to12][i] <= 0.05)
  };
}

