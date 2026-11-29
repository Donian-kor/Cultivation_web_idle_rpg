export const TECHNIQUES = [
  { id: 'cheongun', name: '청운결', desc: '운기수련 효율 +15%, 회피 +5%', training: 0.15, atk: 0, evade: 0.05 },
  { id: 'hyeollyeon', name: '혈련경', desc: '공격력 +25%, HP 최대 +30%', training: 0, atk: 0.25, hp: 0.3 },
  { id: 'taeheo', name: '태허경', desc: '폐관수련 효율 +20%, 정신력 회복 +', training: 0.20, atk: 0, evade: 0 },
  { id: 'cheongpung', name: '청풍비급', desc: '모든 수련 효율 +8%', training: 0.08, atk: 0, evade: 0, secret: true },
  { id: 'hyeolgeom', name: '혈검비급', desc: '공격력 +8%', training: 0.05, atk: 0.08, evade: 0, secret: true },
  { id: 'taeheobijeup', name: '태허비급', desc: '방어력 +8%, 회피 +5%', training: 0, atk: 0, evade: 0.05, def: 0.08, secret: true }
];

export const SPELLS = [
  { id: 'hwagu', name: '화구술', coeff: 1.3, desc: '피해 계수 ×1.3' },
  { id: 'pungin', name: '풍인술', coeff: 1.6, desc: '피해 계수 ×1.6' },
  { id: 'cheonnoe', name: '천뢰술', coeff: 2.2, desc: '피해 계수 ×2.2, 희귀 신통' }
];

export const STRATEGIES = [
  { id: '균형', desc: '기본 전투', damage: 1.0, defense: 1.0 },
  { id: '공격', desc: '피해 +25%, 받는 피해 +15%', damage: 1.25, defense: 0.85 },
  { id: '생존', desc: '피해 -15%, 받는 피해 -30%', damage: 0.85, defense: 1.30 },
  { id: '보스', desc: '피해 +15%', damage: 1.15, defense: 1.0 }
];

export function techniqueById(id) {
  return TECHNIQUES.find(t => t.id === id) || TECHNIQUES[0];
}

export function spellsByIds(ids) {
  return SPELLS.filter(s => (ids || []).includes(s.id));
}

