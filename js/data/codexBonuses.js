// 도감 처치 수량 기반 패시브 보상.
// 몬스터 한 마리당 가장 높은 단계의 보상만 적용되고, 전체 합산은 상한이 있습니다.

export const CODEX_TIERS = [
  { at: 1,  atk: 0.005, training: 0.005, hp: 0.005, label: '공격 +0.5% · 수련 +0.5% · HP +0.5%' },
  { at: 5,  atk: 0.010, training: 0.010, hp: 0.010, label: '공격 +1% · 수련 +1% · HP +1%' },
  { at: 20, atk: 0.020, training: 0.020, hp: 0.020, label: '공격 +2% · 수련 +2% · HP +2%' },
  { at: 50, atk: 0.030, training: 0.030, hp: 0.030, label: '공격 +3% · 수련 +3% · HP +3%' }
];

const CAP = { atk: 0.30, training: 0.30, hp: 0.30 };

export function codexTier(defeat) {
  let tier = null;
  for (const t of CODEX_TIERS) if ((defeat || 0) >= t.at) tier = t;
  return tier;
}

export function nextCodexTier(defeat) {
  return CODEX_TIERS.find(t => (defeat || 0) < t.at) || null;
}

export function codexPassives(player) {
  const out = { atk: 0, training: 0, hp: 0 };
  if (!player || !player.bestiary) return out;
  for (const e of Object.values(player.bestiary)) {
    const t = codexTier(e.defeat);
    if (!t) continue;
    out.atk += t.atk;
    out.training += t.training;
    out.hp += t.hp;
  }
  out.atk = Math.min(CAP.atk, out.atk);
  out.training = Math.min(CAP.training, out.training);
  out.hp = Math.min(CAP.hp, out.hp);
  return out;
}
