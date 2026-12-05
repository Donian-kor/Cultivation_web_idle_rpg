// 공법(功法) 8종 · 법술(法術) 12종
// 데이터는 data/content/gongfa.json·spells.json → content.generated.js 에서 관리한다.
// (JSON 편집 후 `npm run gen:content` 실행.)

import { GONGFA, SPELLS, SPELL_TYPES } from './content.generated.js';

// 법술 최대 단수 — 무한 성장을 막고 저장 검증·UI가 같은 상한을 쓰게 한다.
export const SPELL_MAX_LEVEL = 12;

export { GONGFA, SPELLS, SPELL_TYPES };