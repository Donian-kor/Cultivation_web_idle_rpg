import { REALMS, stageCost, baseSpiritPerSec } from '../../data/game.js?v=87';

export function simulate({ spiritMult = 1, costMult = 1, hpMult = 1 } = {}) {
  const rows = [];
  let total = 0;
  for (let i = 0; i < REALMS.length; i++) {
    const realm = REALMS[i];
    const perSec = baseSpiritPerSec(realm) * spiritMult;
    let sec = 0;
    for (let stage = 1; stage <= 8; stage++) {
      sec += (stageCost(realm, stage) * costMult) / Math.max(0.01, perSec);
    }
    const next = REALMS[i + 1];
    if (next) sec += (next.initialHP * 100 * hpMult) / Math.max(0.01, perSec);
    total += sec;
    rows.push({ realm: realm.name, hours: Math.round(total / 3600 * 10) / 10 });
  }
  return rows;
}
