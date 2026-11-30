// 기연(奇緣) — 길 위에서 우연히 마주치는 사건과 선택지
// minRealm/maxRealm으로 등장 구간을 제한한다.
// reward.spiritScale은 현재 초당 영력에 배율을 곱해 지급한다.

export const EVENTS = [
  {
    id: 'old_cave', title: '오래된 동굴', hanja: '古洞', minRealm: 0, maxRealm: 8,
    desc: '이끼 낀 바위틈에서 낡은 기운이 새어 나온다. 안에서 물소리가 들린다.',
    choices: [
      { label: '안으로 들어간다', reward: { stones: 160 }, text: '동굴 바닥에 흩어진 영석을 주웠다.' },
      { label: '기운만 느끼고 떠난다', reward: { dao: 4 }, text: '억지로 취하지 않으니 도행이 조금 쌓였다.' },
    ],
  },
  {
    id: 'old_book', title: '낡은 서적', hanja: '古書', minRealm: 0, maxRealm: 8,
    desc: '길가에 책 한 권이 펼쳐져 있다. 먹이 번진 글씨가 반쯤 읽힐 뿐이다.',
    choices: [
      { label: '끝까지 읽는다', reward: { spiritScale: 40, dao: 6 }, text: '한 줄을 되뇌자 영력이 자연스레 모였다.' },
      { label: '영석으로 바꾼다', reward: { stones: 120 }, text: '책을 팔아 영석을 얻었다.' },
    ],
  },
  {
    id: 'wounded', title: '다친 수련자', hanja: '傷修', minRealm: 0, maxRealm: 8,
    desc: '나무 밑에 쓰러진 수련자가 있다. 피색이 옅다.',
    choices: [
      { label: '정화령을 건넨다', cost: { reagent: 'purify' }, reward: { dao: 10 }, text: '그가 고맙다는 말을 남기고 사라졌다.' },
      { label: '지나친다', reward: { stones: 40 }, text: '그의 주머니에서 영석을 얻었다.' },
    ],
  },
  {
    id: 'sealed_box', title: '봉인된 상자', hanja: '封匣', minRealm: 1, maxRealm: 8,
    desc: '주사가 그려진 상자다. 봉인이 조금씩 떨어져 나가고 있다.',
    choices: [
      { label: '봉인을 뜯는다', reward: { stones: 320, hp: -0.08 }, text: '상자를 열었지만 주사의 독기가 스쳤다.' },
      { label: '그대로 묻는다', reward: { dao: 8 }, text: '함부로 열지 않음이 도가였다.' },
    ],
  },
  {
    id: 'moon_qi', title: '월하의 선기', hanja: '月下仙氣', minRealm: 2, maxRealm: 8,
    desc: '달빛이 소나무 가지 끝에 하얗게 앉았다.',
    choices: [
      { label: '달빛을 들이마신다', reward: { spiritScale: 60, qi: 100 }, text: '단전이 차갑게 가득 찼다.' },
      { label: '자리를 지킨다', reward: { dao: 12 }, text: '기다림 속에 오히려 깨달음이 왔다.' },
    ],
  },
  {
    id: 'sect_echo', title: '도심의 울림', hanja: '道心回響', minRealm: 2, maxRealm: 8,
    desc: '멀리서 종소리가 울린다. 문파의 시험이라는 소문이 있다.',
    choices: [
      { label: '소리를 좇는다', reward: { stones: 480, contribution: 20 }, text: '문파의 공헌도가 올랐다.' },
      { label: '수련에 집중한다', reward: { spiritScale: 80 }, text: '울림을 영력으로 바꾸었다.' },
    ],
  },
  {
    id: 'ancient_scroll', title: '고대 두루마리', hanja: '古代卷軸', minRealm: 3, maxRealm: 8,
    desc: '먹이 바랜 두루마리. 오행의 배열이 적혀 있다.',
    choices: [
      { label: '공법에 적용한다', reward: { dao: 18 }, text: '오행의 이치가 손에 익었다.' },
      { label: '법보로 쓴다', reward: { reagent: 'condense', stones: 200 }, text: '두루마리를 재료로 아껴 두었다.' },
    ],
  },
  {
    id: 'trial', title: '선인의 시험', hanja: '仙人試鍊', minRealm: 4, maxRealm: 8,
    desc: '흰 수염의 노인이 길을 막아선다. "한 가지만 택하라."',
    choices: [
      { label: '힘을 택한다', reward: { stones: 900, hp: -0.12 }, text: '힘을 얻었지만 상처가 남았다.' },
      { label: '도를 택한다', reward: { dao: 30 }, text: '노인이 고개를 끄덕이며 사라졌다.' },
    ],
  },
  {
    id: 'tribulation_omen', title: '천겁의 예감', hanja: '天劫豫感', minRealm: 5, maxRealm: 8,
    desc: '하늘이 낮게 눌린다. 번개가 구름 속에서 맴돈다.',
    choices: [
      { label: '번개를 받아낸다', reward: { dao: 45, hp: -0.2 }, text: '뇌겁을 견디고 도행이 크게 늘었다.' },
      { label: '몸을 숨긴다', reward: { stones: 700 }, text: '겁을 피해 영석을 챙겼다.' },
    ],
  },
  {
    id: 'golden_secret', title: '금제 비술', hanja: '金紙秘術', minRealm: 6, maxRealm: 8,
    desc: '금박을 입힌 종이에 금제의 비술이 적혀 있다.',
    choices: [
      { label: '비술을 외운다', reward: { dao: 60 }, text: '비술이 오래 기억에 남았다.' },
      { label: '팔아치운다', reward: { stones: 2600 }, text: '큰 영석을 손에 넣었다.' },
    ],
  },
  {
    id: 'heaven_will', title: '천지의 뜻', hanja: '天地之意', minRealm: 7, maxRealm: 8,
    desc: '산천이 한 호흡으로 멈춘다. 이 순간을 놓치면 다시 오지 않는다.',
    choices: [
      { label: '하늘에 닿으려 한다', reward: { dao: 120, hp: -0.25 }, text: '천지의 뜻을 조금 훔쳤다.' },
      { label: '겸손히 물러난다', reward: { stones: 4200 }, text: '욕심을 버리니 오히려 보상이 따랐다.' },
    ],
  },
];

export function eventById(id) {
  return EVENTS.find((e) => e.id === id);
}
