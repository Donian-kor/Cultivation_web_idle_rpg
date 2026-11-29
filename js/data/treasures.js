// 법보 16종. 새 항목은 배열에 추가만 하면 UI·전투에 반영됩니다.
export const TREASURES = [
  // 검 계열
  { id: 'cheongnyeonggeom', name: '청령검', family: '검', tier: 1, rarity: '일반', atkPct: 0.05, desc: '청령한 기운이 깃든 검. 검결 사용 시 추가 검기.' },
  { id: 'cheongnyeongbigeom', name: '청령비검', family: '검', tier: 2, rarity: '고급', atkPct: 0.10, desc: '비검으로 변해 원거리에서 적을 벤다.' },
  { id: 'cheongnyeongcheonggeom', name: '청령천검', family: '검', tier: 3, rarity: '희귀', atkPct: 0.18, desc: '천검의 기운. 검기가 스스로 적을 쫓는다.' },
  { id: 'seoncheonbeopbo', name: '선천법보', family: '검', tier: 4, rarity: '전설', atkPct: 0.30, desc: '선천의 법보. 모든 법술의 위력이 오른다.' },
  // 탑 계열
  { id: 'cheongdongtab', name: '청동탑', family: '탑', tier: 1, rarity: '일반', atkPct: 0.04, desc: '작은 탑. 영기를 모아 방어를 돕는다.' },
  { id: 'oktab', name: '옥탑', family: '탑', tier: 2, rarity: '고급', atkPct: 0.08, desc: '옥으로 만든 탑. 수련을 안정시킨다.' },
  { id: 'seontaep', name: '선탑', family: '탑', tier: 3, rarity: '희귀', atkPct: 0.15, desc: '선인의 기운이 깃든 탑. 적의 attacks을 늦춘다.' },
  { id: 'seoncheonbotap', name: '선천보탑', family: '탑', tier: 4, rarity: '전설', atkPct: 0.28, desc: '선천의 보탑. 모든 방어와 수련이 오른다.' },
  // 옥패 계열
  { id: 'cheongokpae', name: '청옥패', family: '옥패', tier: 1, rarity: '일반', atkPct: 0.03, desc: '푸른 옥패. 영력을 조금 회복한다.' },
  { id: 'yeongokpae', name: '영옥패', family: '옥패', tier: 2, rarity: '고급', atkPct: 0.07, desc: '영기가 흐르는 옥패. 정신력을 보호한다.' },
  { id: 'seonokpae', name: '선옥패', family: '옥패', tier: 3, rarity: '희귀', atkPct: 0.14, desc: '선인의 옥패. 기연을 더 잘 발견한다.' },
  { id: 'cheonokpae', name: '천옥패', family: '옥패', tier: 4, rarity: '전설', atkPct: 0.26, desc: '하늘의 옥패. 모든 확률 보정이 오른다.' },
  // 부적 계열
  { id: 'natteunbuja', name: '낡은 부적', family: '부적', tier: 1, rarity: '일반', atkPct: 0.02, desc: '낡았지만 기운이 남은 부적.' },
  { id: 'geumbujeok', name: '금부적', family: '부적', tier: 2, rarity: '고급', atkPct: 0.06, desc: '금빛 부적. 일정 확률로 적을 봉인한다.' },
  { id: 'seonbujeok', name: '선부적', family: '부적', tier: 3, rarity: '희귀', atkPct: 0.13, desc: '선인의 부적. 위기에서 한 번 구해준다.' },
  { id: 'cheonbujeok', name: '천부적', family: '부적', tier: 4, rarity: '전설', atkPct: 0.24, desc: '하늘의 부적. 죽음의 문턱에서 되돌린다.' }
];

export function treasureById(id) {
  return TREASURES.find(t => t.id === id) || TREASURES[0];
}