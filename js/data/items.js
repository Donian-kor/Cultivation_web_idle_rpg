// 아이템 24종. 새 항목은 배열에 추가만 하면 인벤토리·UI에 반영됩니다.
export const ITEMS = [
  // 재료 12
  { id: 'cheongnyeongcho', name: '청령초', category: '재료', rarity: '일반', desc: '청령한 기운이 담긴 풀. 연단의 기본 재료.' },
  { id: 'hwaryeongcho', name: '화령초', category: '재료', rarity: '일반', desc: '따뜻한 기운의 풀. 화속성 연단에 쓰인다.' },
  { id: 'mongnyeongcho', name: '목령초', category: '재료', rarity: '일반', desc: '나무의 정기를 머금은 풀.' },
  { id: 'suryeongcho', name: '수령초', category: '재료', rarity: '일반', desc: '물가에서 자라는 서늘한 풀.' },
  { id: 'geumnyeongcho', name: '금령초', category: '재료', rarity: '고급', desc: '금속의 기운을 머금은 풀.' },
  { id: 'tooryeongcho', name: '토령초', category: '재료', rarity: '고급', desc: '땅의 기운이 짙은 풀.' },
  { id: 'jeongnyeonseok', name: '정련석', category: '재료', rarity: '고급', desc: '장비를 분해해 얻는 정련 재료.' },
  { id: 'beopbojogak', name: '법보 조각', category: '재료', rarity: '희귀', desc: '고대 법보의 파편. 수선에 쓴다.' },
  { id: 'godae_dosul', name: '고대 두루마리', category: '재료', rarity: '희귀', desc: '고대 수사가 남긴 두루마리. 비급 해독에 쓴다.' },
  { id: 'yeongsujeong', name: '영수 정수', category: '재료', rarity: '희귀', desc: '영수의 정수. 반려영수 진화에 쓴다.' },
  { id: 'seongi_gyeoljeong', name: '선기 결정', category: '재료', rarity: '영웅', desc: '선한 기운이 결정화된 것. 고급 연단에 쓴다.' },
  { id: 'yeongcheol', name: '영철', category: '재료', rarity: '고급', desc: '제련에 쓰이는 푸른 금속.' },

  // 소비 6
  { id: 'hoebokdan', name: '회복단', category: '소비', rarity: '일반', desc: 'HP를 최대치의 30% 회복.', use: { hpPct: 0.30 } },
  { id: 'jeongsindan', name: '정신단', category: '소비', rarity: '일반', desc: '정신력 +50.', use: { mental: 50 } },
  { id: 'sumyeongdan', name: '수명단', category: '소비', rarity: '고급', desc: '수명 +1년.', use: { lifespanDays: 365 } },
  { id: 'chukgidan', name: '축기단', category: '소비', rarity: '고급', desc: '영력 +2,000.', use: { spirit: 2000 } },
  { id: 'yeongyak', name: '영약', category: '소비', rarity: '고급', desc: '영력 +5,000.', use: { spirit: 5000 } },
  { id: 'bisangyak', name: '비상약', category: '소비', rarity: '희귀', desc: 'HP를 모두 회복.', use: { hpFull: true } },

  // 특수 6
  { id: 'eungnokdan', name: '응축단', category: '특수', rarity: '특수', desc: '연기기 9→10성 승급 재료.', use: { reagent: '응축단' } },
  { id: 'jeonghwaryeong', name: '정화령', category: '특수', rarity: '특수', desc: '연기기 10→11성 승급 재료.', use: { reagent: '정화령' } },
  { id: 'wonmandan', name: '원만단', category: '특수', rarity: '특수', desc: '연기기 11→12성 승급 재료.', use: { reagent: '원만단' } },
  { id: 'hyeollyeondan', name: '혈련단', category: '특수', rarity: '특수', desc: '생사수련 30분 충전.', use: { saengsaMinutes: 30 } },
  { id: 'seonmaek', name: '선맥', category: '특수', rarity: '희귀', desc: '근기를 한 단계 올린다.', use: { aptitude: true } },
  { id: 'dohaeng_jogak', name: '도행 조각', category: '특수', rarity: '희귀', desc: '도행 +5.', use: { dao: 5 } }
];

export function itemById(id) {
  return ITEMS.find(i => i.id === id) || null;
}