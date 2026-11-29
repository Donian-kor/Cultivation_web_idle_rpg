import { activePlayer, activeSlot, addLog, markDirty } from '../../core/state.js?v=63';
import { next as random } from '../../core/rng.js?v=63';

export const SECTS = [
  { id: '청운문', desc: '수련 효율 +10%, 빙계 저항 +20%', fame: 0 },
  { id: '천검문', desc: '공격력 +10%', fame: 10 },
  { id: '혈련교', desc: 'HP 최대 +10%, 출혈 저항 +20%', fame: 20 },
  { id: '태허궁', desc: '방어력 +10%', fame: 30 },
  { id: '무극문', desc: '수련 +8%, 공격 +3%', fame: 35 },
  { id: '태황문', desc: '방어 +8%, 회피 +4%', fame: 40 },
  { id: '청륜문', desc: '수련 +10%, 회피 +3%', fame: 45 },
  { id: '영시관', desc: '공격 +8%, 수련 +3%', fame: 50 }
];

// 문파 효과 데이터화. growth/logic.js의 하드코딩 체인을 대체합니다.
export const SECT_EFFECTS = {
  '청운문':  { training: 0.10, atk: 0,    def: 0,    evade: 0,    hp: 0,    resistIce: 0.20, resistPoison: 0,    resistBleed: 0,    damage: 0    },
  '천검문':  { training: 0,    atk: 0.10, def: 0,    evade: 0,    hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0.10 },
  '혈련교':  { training: 0,    atk: 0,    def: 0,    evade: 0,    hp: 0.10, resistIce: 0,    resistPoison: 0,    resistBleed: 0.20, damage: 0.05 },
  '태허궁':  { training: 0,    atk: 0,    def: 0.10, evade: 0,    hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0    },
  '무극문':  { training: 0.08, atk: 0.03, def: 0,    evade: 0,    hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0.03 },
  '태황문':  { training: 0,    atk: 0,    def: 0.08, evade: 0.04, hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0    },
  '청륜문':  { training: 0.10, atk: 0,    def: 0,    evade: 0.03, hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0.10 },
  '영시관':  { training: 0.03, atk: 0.08, def: 0,    evade: 0,    hp: 0,    resistIce: 0,    resistPoison: 0,    resistBleed: 0,    damage: 0.08 }
};

export function sectEffect(id) {
  return SECT_EFFECTS[id] || { training:0, atk:0, def:0, evade:0, hp:0, resistIce:0, resistPoison:0, resistBleed:0, damage:0 };
}

export function joinSect(ctx, id) {
  const p = activePlayer();
  const sect = SECTS.find(s => s.id === id);
  if (!p || !sect) return false;
  if ((p.fame || 0) < sect.fame) return false;
  p.sect = id;
  addLog(`${id}에 입문했다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function onMonsterEncounter(ctx, name) {
  const p = activePlayer();
  if (!p) return;
  p.bestiary = p.bestiary || {};
  const e = p.bestiary[name] || { encounter: 0, defeat: 0 };
  e.encounter += 1;
  p.bestiary[name] = e;
  markDirty();
}

export function onMonsterDefeat(ctx, name) {
  const p = activePlayer();
  if (!p) return;
  p.bestiary = p.bestiary || {};
  const e = p.bestiary[name] || { encounter: 1, defeat: 0 };
  e.defeat += 1;
  p.bestiary[name] = e;
  p.fame = (p.fame || 0) + 1;
  if (!p.companion && random() < 0.05) {
    p.companion = { name, level: 1 };
    addLog(`${name}을(를) 반려영수로 계약했다! 전투력 +8%`, '아이템');
  }
  markDirty();
}

export function codexComplete(p) {
  const entries = Object.values(p.bestiary || {});
  return entries.length > 0 && entries.every(e => e.defeat > 0);
}

export function mentorSeen(ctx) {
  const slot = activeSlot();
  if (!slot) return true;
  return !!slot.mentorSeen;
}

export function markMentorSeen(ctx) {
  const slot = activeSlot();
  if (!slot) return;
  slot.mentorSeen = true;
  ctx.save();
}

