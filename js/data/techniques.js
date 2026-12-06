// 공법(功法) 8종 · 법술(法術) 12종
// 데이터는 data/content/gongfa.json·spells.json → content.generated.js 에서 관리한다.
// (JSON 편집 후 `npm run gen:content` 실행.)

import { GONGFA, SPELLS, SPELL_TYPES, TECH_ITEM_SETTINGS } from './content.generated.js';

// 법술 최대 단수 — 무한 성장을 막고 저장 검증·UI가 같은 상한을 쓰게 한다.
export const SPELL_MAX_LEVEL = 12;
// 법술 장착 상한 — 전투에서 동시에 발동할 수 있는 법술 수.
export const SPELL_EQUIP_MAX = 5;

// ── 기술서(공법서·법술서) ────────────────────────────────
// 공법·법술은 상점 구매 또는 몬스터 드랍으로 얻는 「기술서」 아이템으로 습득한다.
// 같은 기술서를 모아 단을 승급한다 — 1→2단 10개, 2→3단 30개, 이후 ×3씩 늘어난다.
// 드랍율은 몬스터 종류와 무관하게 매 처치마다 한 번씩 판정한다.
// 수치(드랍율·희귀도·승급 곡선·상점 설정)는 data/content/techitems.json 에서 관리한다. (JSON 편집 후 `npm run gen:content` 실행.)
export const TECH_ITEM_DROP_RATE = TECH_ITEM_SETTINGS.dropRate;
// 단별 희귀도 — 1단이 기본 드랍율이고, 단이 오를수록 ×dropRarity로 희귀해진다 (0.1 → 2단 1/10).
export const TECH_DROP_RARITY = TECH_ITEM_SETTINGS.dropRarity ?? 0.1;
export const TECH_ITEM_BASE = TECH_ITEM_SETTINGS.upgrade.base;     // 1단 → 2단에 필요한 개수
export const TECH_ITEM_GROWTH = TECH_ITEM_SETTINGS.upgrade.growth; // 단이 오를수록 ×3 — 10, 30, 90, 270…

// 단별 기술서 드랍율 — 1단 0.01%(공법)/0.02%(법술) 시작, 2단부터 단말 ×dropRarity.
export function techDropRate(kind, level = 1) {
  const base = TECH_ITEM_DROP_RATE[kind] || 0;
  return base * Math.pow(TECH_DROP_RARITY, Math.max(0, (Math.floor(level) || 1) - 1));
}

export function techUpgradeNeed(level) {
  // level은 현재 단(1 이상). 1단→2단은 TECH_ITEM_BASE개, 이후 배수로 늘어난다.
  return Math.round(TECH_ITEM_BASE * Math.pow(TECH_ITEM_GROWTH, Math.max(0, level - 1)));
}

// 기술서 이미지 경로 — 이미지 제작 지시서(§13)의 파일명 규칙. 파일이 없으면 글자 인장이 대신 보인다.
export function techItemImage(kind, id) {
  return `img/technique/${kind}_${id.toLowerCase()}.webp`;
}

// 장착한 법술 목록 — [{ spell(정의), level(단), uid(아이템) }]. 장착한 아이템만 전투에서 발동한다.
export function equippedSpells(state) {
  const equipped = state.player.spells.equipped;
  if (!Array.isArray(equipped)) return [];
  const out = [];
  for (const item of equipped) {
    if (!item || item.type !== 'spell') continue;
    const spell = SPELLS.find((s) => s.id === item.techId);
    if (!spell) continue;
    out.push({ spell, level: Math.max(1, Math.floor(item.level || 1)), uid: item.uid });
    if (out.length >= SPELL_EQUIP_MAX) break;
  }
  return out;
}

/* ── 기술서 인스턴스 조회 ──────────────────────────────── */
// 기술서는 장비형 아이템 — 장착 슬롯(주공법 1칸·법술 6칸)과 보관함 어디에나 있을 수 있다.

// 같은 기술 + 같은 단 인스턴스를 장착 슬롯과 보관함에서 찾는다.
export function findTechInstance(state, kind, techId, level) {
  const lv = Math.max(1, Math.floor(level || 1));
  if (kind === 'gongfa') {
    const eq = state.player.gongfa.equipped;
    if (eq && eq.type === 'gongfa' && eq.techId === techId && (eq.level || 1) === lv) return eq;
  } else {
    const found = (state.player.spells.equipped || [])
      .find((it) => it && it.type === 'spell' && it.techId === techId && (it.level || 1) === lv);
    if (found) return found;
  }
  return state.inventory.find((it) => it && it.type === kind && it.techId === techId && (it.level || 1) === lv) || null;
}

// 해당 기술의 인스턴스를 전부 돌려준다 (장착 + 보관함).
export function techInstances(state, kind, techId) {
  const out = [];
  if (kind === 'gongfa') {
    const eq = state.player.gongfa.equipped;
    if (eq && eq.type === 'gongfa' && eq.techId === techId) out.push(eq);
  } else {
    for (const it of state.player.spells.equipped || []) {
      if (it && it.type === 'spell' && it.techId === techId) out.push(it);
    }
  }
  for (const it of state.inventory) {
    if (it && it.type === kind && it.techId === techId) out.push(it);
  }
  return out;
}

// 보유(장착 포함) 여부 — 도감·전투 조건에 쓴다.
export function hasTechInstance(state, kind, techId) {
  return techInstances(state, kind, techId).length > 0;
}

export { GONGFA, SPELLS, SPELL_TYPES };