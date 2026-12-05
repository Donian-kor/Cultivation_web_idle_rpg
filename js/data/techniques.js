// 공법(功法) 8종 · 법술(法術) 12종
// 데이터는 data/content/gongfa.json·spells.json → content.generated.js 에서 관리한다.
// (JSON 편집 후 `npm run gen:content` 실행.)

import { GONGFA, SPELLS, SPELL_TYPES } from './content.generated.js';

// 법술 최대 단수 — 무한 성장을 막고 저장 검증·UI가 같은 상한을 쓰게 한다.
export const SPELL_MAX_LEVEL = 12;
// 법술 장착 상한 — 전투에서 동시에 발동할 수 있는 법술 수.
export const SPELL_EQUIP_MAX = 6;

// ── 기술서(공법서·법술서) ────────────────────────────────
// 공법·법술은 상점 구매 또는 몬스터 드랍으로 얻는 「기술서」 아이템으로 습득한다.
// 같은 기술서를 모아 단을 승급한다 — 1→2단 10개, 2→3단 30개, 이후 ×3씩 늘어난다.
// 드랍율은 몬스터 종류와 무관하게 매 처치마다 한 번씩 판정한다.
export const TECH_ITEM_DROP_RATE = {
  gongfa: 0.0001, // 공법서 0.01%
  spell: 0.0002,  // 법술서 0.02%
};
export const TECH_ITEM_BASE = 10;   // 1단 → 2단에 필요한 개수
export const TECH_ITEM_GROWTH = 3;  // 단이 오를수록 ×3 — 10, 30, 90, 270…

export function techUpgradeNeed(level) {
  // level은 현재 단(1 이상). 1단→2단은 TECH_ITEM_BASE개, 이후 배수로 늘어난다.
  return Math.round(TECH_ITEM_BASE * Math.pow(TECH_ITEM_GROWTH, Math.max(0, level - 1)));
}

// 기술서 이미지 경로 — 이미지 제작 지시서(§13)의 파일명 규칙. 파일이 없으면 글자 인장이 대신 보인다.
export function techItemImage(kind, id) {
  return `img/technique/${kind}_${id.toLowerCase()}.png`;
}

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