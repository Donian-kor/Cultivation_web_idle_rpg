// 공법(功法) 8종 · 법술(法術) 12종
// 데이터는 data/content/gongfa.json·spells.json → content.generated.js 에서 관리한다.
// (JSON 편집 후 `npm run gen:content` 실행.)

import { GONGFA, SPELLS, SPELL_TYPES } from './content.generated.js';

// 법술 최대 단수 — 무한 성장을 막고 저장 검증·UI가 같은 상한을 쓰게 한다.
export const SPELL_MAX_LEVEL = 12;
// 법술 장착 상한 — 전투에서 동시에 발동할 수 있는 법술 수.
export const SPELL_EQUIP_MAX = 6;

// 습득(1단 이상)했고 장착한 법술만 전투에서 발동한다. 장착 목록이 없으면(구버전 세이브)
// 습득한 법술을 상한까지 자동으로 쓴다 — 이전 동작을 그대로 유지한다.
export function equippedSpells(state) {
  const equipped = state.player.spells.equipped;
  if (!Array.isArray(equipped)) {
    return SPELLS.filter((s) => (state.player.spells.levels[s.id] || 0) > 0).slice(0, SPELL_EQUIP_MAX);
  }
  const out = [];
  for (const id of equipped) {
    const spell = SPELLS.find((s) => s.id === id);
    if (spell && (state.player.spells.levels[spell.id] || 0) > 0) out.push(spell);
    if (out.length >= SPELL_EQUIP_MAX) break;
  }
  return out;
}

export { GONGFA, SPELLS, SPELL_TYPES };