// 동부(洞府) — 시설과 연단 재료 정의
// max: 업그레이드 상한 급수. 영맥·수련실은 10급(+50%씩)까지 — 무한 성장으로 1생 여정이 붕괴하지 않게 한다. §수명기획서 밸런스 점검

import { YAKJEON } from './content.generated.js';

export const FACILITIES = [
  { id: 'maek', name: '영맥', hanja: '靈脈', base: 3000, growth: 1.6, max: 10, effect: '영력 획득 +5% / 급 (최대 10급)', desc: '산맥의 기맥을 동부로 끌어들인다.' },
  { id: 'suryeon', name: '수련실', hanja: '修練室', base: 2500, growth: 1.6, max: 10, effect: '영력 획득 +5% / 급 (최대 10급)', desc: '조용한 방을 마련해 수련에만 집중한다.' },
  { id: 'yeondan', name: '연단실', hanja: '鍊丹室', base: 2000, growth: 2.5, max: 5, effect: '재료 제작 비용 -10% / 급 (최대 50%)', desc: '단약을 다루는 화로와 선반을 갖춘다.' },
  { id: 'yakjeon', name: '약전', hanja: '藥田', base: YAKJEON.baseCost, growth: YAKJEON.growth, max: YAKJEON.max, effect: '1~4급 수동 채집 · 5급+ 자동 채집', desc: '오행 재료를 기르는 작은 밭. 가마 옆에 둔다.' },
];

export const REAGENTS = [
  { id: 'condense', name: '응축단', hanja: '凝縮丹', base: 200, desc: '복용하면 2분치 영력을 즉시 얻는다.' },
  { id: 'purify', name: '정화령', hanja: '淨化靈', base: 350, desc: '기를 가득 채우고 생명을 20% 회복한다.' },
  { id: 'perfect', name: '원만단', hanja: '圓滿丹', base: 500, desc: '복용하면 영력 1분 분량을 즉시 얻는다.' },
  // 연명단 — 제작 불가, 보스 처치 시에만 드랍(1만 마리당 1개). 복용 시 수명 +11년. §수명기획서 6.1·14
  { id: 'yeonmyeong', name: '연명단', hanja: '延命丹', base: 0, craftable: false, desc: '복용하면 수명이 11년 늘어난다. 보스를 처치해야 얻는다.' },
];

export function facilityById(id) {
  return FACILITIES.find((f) => f.id === id);
}

export function reagentById(id) {
  return REAGENTS.find((r) => r.id === id);
}
