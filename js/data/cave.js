// 동부(洞府) — 시설과 연단 재료 정의

export const FACILITIES = [
  { id: 'maek', name: '영맥', hanja: '靈脈', base: 300, growth: 1.6, effect: '영력 획득 +5% / 급', desc: '산맥의 기맥을 동부로 끌어들인다.' },
  { id: 'suryeon', name: '수련실', hanja: '修練室', base: 250, growth: 1.6, effect: '영력 획득 +5% / 급', desc: '조용한 방을 마련해 수련에만 집중한다.' },
  { id: 'yeondan', name: '연단실', hanja: '鍊丹室', base: 200, growth: 1.6, effect: '재료 제작 비용 -10% / 급 (최대 50%)', desc: '단약을 다루는 화로와 선반을 갖춘다.' },
];

export const REAGENTS = [
  { id: 'condense', name: '응축단', hanja: '凝縮丹', base: 200, desc: '복용하면 2분치 영력을 즉시 얻는다.' },
  { id: 'purify', name: '정화령', hanja: '淨化靈', base: 350, desc: '기를 가득 채우고 생명을 20% 회복한다.' },
  { id: 'perfect', name: '원만단', hanja: '圓滿丹', base: 500, desc: '오래 참은 끝에 도행 15를 얻는다.' },
];

export function facilityById(id) {
  return FACILITIES.find((f) => f.id === id);
}

export function reagentById(id) {
  return REAGENTS.find((r) => r.id === id);
}
