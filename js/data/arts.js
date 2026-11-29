// 공법·법술·신통 데이터. 새 항목은 이 배열에만 추가하면 UI·전투에 자동 반영됩니다.
export const TECHNIQUES = [
  { id: 'cheongun', name: '청운결', element: '풍', rarity: '일반', desc: '영력 회복 +20%, 풍속성 법술 +15%, 회피 +5%', training: 0.15, atk: 0, def: 0, evade: 0.05, hp: 0 },
  { id: 'hyeollyeon', name: '혈련경', element: '화', rarity: '일반', desc: '공격력 +25%, 기혈 회복 +20%, HP 최대 +30%', training: 0, atk: 0.25, def: 0, evade: 0, hp: 0.30 },
  { id: 'taeheo', name: '태허경', element: '토', rarity: '일반', desc: '정신력 수련 +30%, 폐관수련 효율 +20%', training: 0.20, atk: 0, def: 0, evade: 0, hp: 0 },
  { id: 'hyeollyeongyo', name: '혈련교', element: '화', rarity: '일반', desc: 'HP 최대 +10%, 공격력 +5%', training: 0.05, atk: 0.05, def: 0, evade: 0, hp: 0.10 },
  { id: 'mugeukmun', name: '무극문', element: '무', rarity: '일반', desc: '수련 효율 +8%, 공격력 +3%', training: 0.08, atk: 0.03, def: 0, evade: 0, hp: 0 },
  { id: 'taehwangmun', name: '태황문', element: '금', rarity: '일반', desc: '방어력 +8%, 회피 +4%', training: 0, atk: 0, def: 0.08, evade: 0.04, hp: 0 },
  { id: 'cheongryunmun', name: '청륜문', element: '목', rarity: '일반', desc: '수련 효율 +10%, 회피 +3%', training: 0.10, atk: 0, def: 0, evade: 0.03, hp: 0 },
  { id: 'wolhwegung', name: '월화궁', element: '수', rarity: '일반', desc: '정신력 +5%, 회피 +3%', training: 0.05, atk: 0, def: 0, evade: 0.03, hp: 0.05 },
  { id: 'jinmundang', name: '진문당', element: '토', rarity: '일반', desc: '방어력 +6%, 수련 +4%', training: 0.04, atk: 0, def: 0.06, evade: 0, hp: 0 },
  { id: 'yeongsigwan', name: '영시관', element: '금', rarity: '일반', desc: '공격력 +8%, 수련 +3%', training: 0.03, atk: 0.08, def: 0, evade: 0, hp: 0 },
  { id: 'cheongpung', name: '청풍비급', element: '풍', rarity: '비급', desc: '모든 수련 효율 +8%', training: 0.08, atk: 0, def: 0, evade: 0, hp: 0 },
  { id: 'hyeolgeom', name: '혈검비급', element: '화', rarity: '비급', desc: '공격력 +8%, 수련 효율 +5%', training: 0.05, atk: 0.08, def: 0, evade: 0, hp: 0 },
  { id: 'taeheobijeup', name: '태허비급', element: '토', rarity: '비급', desc: '방어력 +8%, 회피 +5%', training: 0, atk: 0, def: 0.08, evade: 0.05, hp: 0 },
  { id: 'mongnyeong', name: '목령심법', element: '목', rarity: '고급', desc: '수련 효율 +12%, 목속성 법술 +10%', training: 0.12, atk: 0.03, def: 0, evade: 0, hp: 0.05 },
  { id: 'suyeon', name: '수연경', element: '수', rarity: '고급', desc: '수련 효율 +10%, 회피 +3%', training: 0.10, atk: 0, def: 0, evade: 0.03, hp: 0.05 },
  { id: 'geumgang', name: '금강결', element: '금', rarity: '고급', desc: '방어력 +12%, 공격력 +5%', training: 0, atk: 0.05, def: 0.12, evade: 0, hp: 0.08 },
  { id: 'jeokyeomjin', name: '적염진', element: '화', rarity: '희귀', desc: '공격력 +18%, 수련 효율 +5%', training: 0.05, atk: 0.18, def: 0, evade: 0, hp: 0 },
  { id: 'mannyeonhan', name: '만년한', element: '수', rarity: '희귀', desc: '방어력 +10%, 회피 +8%', training: 0, atk: 0, def: 0.10, evade: 0.08, hp: 0.1 },
  { id: 'mugeuk', name: '무극진경', element: '무', rarity: '전설', desc: '수련 +10%, 공격 +10%, 방어 +5%', training: 0.10, atk: 0.10, def: 0.05, evade: 0, hp: 0.1 }
];

export const SPELLS = [
  // 화
  { id: 'hwagu', name: '화구술', element: '화', rarity: '일반', coeff: 1.3, cost: 20, cooldown: 2, desc: '작은 불꽃을 던진다.' },
  { id: 'hwanyeom', name: '화염참', element: '화', rarity: '고급', coeff: 1.8, cost: 35, cooldown: 3, desc: '불꽃 칼날을 날린다.' },
  { id: 'jeokyeom', name: '적염폭', element: '화', rarity: '희귀', coeff: 2.6, cost: 60, cooldown: 5, desc: '붉은 염화를 터뜨린다.' },
  { id: 'hongnyeon', name: '홍련염화', element: '화', rarity: '영웅', coeff: 3.6, cost: 100, cooldown: 8, desc: '붉은 연꽃이 피며 광역 피해.' },
  // 수
  { id: 'binggyeol', name: '빙결술', element: '수', rarity: '일반', coeff: 1.2, cost: 25, cooldown: 4, desc: '찬 기운으로 적을 묶는다.' },
  { id: 'hallang', name: '한랭파', element: '수', rarity: '고급', coeff: 1.7, cost: 40, cooldown: 4, desc: '한랭한 파동을 방출.' },
  { id: 'suyeonjang', name: '수연장', element: '수', rarity: '희귀', coeff: 2.4, cost: 70, cooldown: 6, desc: '물의 장막으로 적을 압박.' },
  { id: 'taeum', name: '태음수뢰', element: '수', rarity: '영웅', coeff: 3.4, cost: 120, cooldown: 9, desc: '태음의 기운으로 수뢰를 부른다.' },
  // 풍
  { id: 'pungin', name: '풍인술', element: '풍', rarity: '일반', coeff: 1.6, cost: 30, cooldown: 3, desc: '바람을 모아 적을 친다.' },
  { id: 'pungaa', name: '풍아', element: '풍', rarity: '고급', coeff: 2.0, cost: 45, cooldown: 4, desc: '바람의 아우성으로 광역 피해.' },
  { id: 'jilpung', name: '질풍참', element: '풍', rarity: '희귀', coeff: 2.8, cost: 75, cooldown: 5, desc: '질풍의 참격을 날린다.' },
  { id: 'cheonpung', name: '천풍진', element: '풍', rarity: '영웅', coeff: 3.8, cost: 130, cooldown: 8, desc: '천 개의 바람이 진을 이룬다.' },
  // 금
  { id: 'geumgwang', name: '금광술', element: '금', rarity: '일반', coeff: 1.5, cost: 35, cooldown: 3, desc: '금빛 광채로 적을 벤다.' },
  { id: 'geumgangcham', name: '금강참', element: '금', rarity: '고급', coeff: 2.1, cost: 50, cooldown: 4, desc: '금강의 참격.' },
  { id: 'baekgeum', name: '백금광', element: '금', rarity: '희귀', coeff: 2.7, cost: 80, cooldown: 6, desc: '백금빛 빛기둥을 내린다.' },
  { id: 'geumjeokgeom', name: '금적검', element: '금', rarity: '영웅', coeff: 3.7, cost: 140, cooldown: 8, desc: '금빛 검기가 적을 꿰뚫는다.' },
  // 토
  { id: 'jidun', name: '지둔술', element: '토', rarity: '일반', coeff: 1.1, cost: 20, cooldown: 4, desc: '땅의 기운으로 방어 태세.' },
  { id: 'amseok', name: '암석추', element: '토', rarity: '고급', coeff: 1.9, cost: 45, cooldown: 4, desc: '암석을 던져 적을 가격.' },
  { id: 'sanmaek', name: '산맥진', element: '토', rarity: '희귀', coeff: 2.6, cost: 70, cooldown: 6, desc: '산맥의 기운으로 광역 피해.' },
  { id: 'jihwang', name: '지황뢰', element: '토', rarity: '영웅', coeff: 3.5, cost: 130, cooldown: 8, desc: '땅속에서 황금 뇌전을 끌어낸다.' },
  // 신통
  { id: 'cheonnoe', name: '천뢰술', element: '뇌', rarity: '신통', coeff: 4.5, cost: 300, cooldown: 20, desc: '하늘의 뇌전을 내린다.' },
  { id: 'hyeongnyeong', name: '혈영둔', element: '혈', rarity: '신통', coeff: 2.5, cost: 200, cooldown: 30, desc: '혈영으로 위기를 탈출한다.' },
  { id: 'ohaeng', name: '오행대둔', element: '오행', rarity: '신통', coeff: 5.5, cost: 400, cooldown: 40, desc: '오행의 기운으로 광역 참격.' },
  { id: 'cheonan', name: '천안술', element: '심', rarity: '신통', coeff: 2.0, cost: 150, cooldown: 60, desc: '천안으로 희귀한 것을 찾아낸다.' }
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