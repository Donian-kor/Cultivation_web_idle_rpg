// 인연(因緣) 6인 · 문파(門派) 3곳 · 비무(比武) 10인 · 유적(遺跡) 6곳 · 임무

export const BOND_LEVELS = ['면식', '지기', '도우', '지음', '도반'];

export const BONDS = [
  {
    id: 'soyeon',
    name: '소연',
    hanja: '蘇煙',
    title: '검을 씻는 여협',
    element: '금',
    desc: '청석촌에서 처음 만난 검객. 검을 씻을 때만 웃는다.',
    stat: 'atk',
    per: 0.03,
    lines: [
      '“…칼날이 무뎌졌어. 네가 날 세워줄래?”',
      '“강호에 이름을 남기는 것보다, 이름을 잊지 않는 사람이 되고 싶어.”',
      '“네가 수련할 때, 나는 네 뒤를 지켜볼게. 그 정도는 할 수 있어.”',
      '“이 검을 너에게 맡길게. 대신, 네 목숨은 내가 맡을게.”',
      '“도(道)의 끝에 네가 서면, 그 옆에 내 검도 세워줘.”',
    ],
  },
  {
    id: 'mukhyeon',
    name: '묵현',
    hanja: '墨玄',
    title: '낡은 도사',
    element: '토',
    desc: '무명산 자락에 사는 늙은 도사. 말끝마다 한숨을 쉰다.',
    stat: 'spiritRate',
    per: 0.04,
    lines: [
      '“젊은이, 그렇게 급하면 도가 도망가지.”',
      '“내 심법은 낡았지만, 낡은 만큼 값은 하네.”',
      '“네 눈을 보니… 예전의 나를 보는 것 같군.”',
      '“이 늙은이의 마지막 제자가 되어 보겠나?”',
      '“도(道)는 끝이 없다네. 그러니 끝까지 가 보게.”',
    ],
  },
  {
    id: 'harin',
    name: '하린',
    hanja: '夏潾',
    title: '빙하의 수선',
    element: '수',
    desc: '빙하호수에서 홀로 사는 여인. 물 위에 글을 쓴다.',
    stat: 'maxHp',
    per: 0.04,
    lines: [
      '“물은 기억하지 않아. 그래서 나는 물에 쓴다.”',
      '“당신의 기운… 따뜻하네요. 오랜만이에요.”',
      '“얼음 밑에서 노래가 들리면, 듣지 마세요. 대신 저를 불러주세요.”',
      '“제 이름을 기억해 주세요. 물은 잊어도, 저는 잊지 않을게요.”',
      '“당신이 도를 이룬다면, 그때 제게 와 주세요. 물이 녹아 있을 거예요.”',
    ],
  },
  {
    id: 'baega',
    name: '백아',
    hanja: '白牙',
    title: '아홉 꼬리 소녀',
    element: '화',
    desc: '요괴시장에서 과일을 훔치다 붙잡힌 여우 요괴.',
    stat: 'crit',
    per: 0.008,
    lines: [
      '“이거 내 거야! …아니, 이제 네 거?”',
      '“인간은 금방 늙어. 그래서 나는 인간을 안 좋아해.”',
      '“너는 안 늙을 거지? …안 늙으면 좋겠다.”',
      '“꼬리 아홉 개 중 하나는 너를 위해서 남겨둘게.”',
      '“천 년을 살아도, 네 한 명만 기억할 거야.”',
    ],
  },
  {
    id: 'jinmu',
    name: '진무',
    hanja: '陳武',
    title: '청운문 대사형',
    element: '목',
    desc: '문파의 대사형. 규율에 엄격하지만 후배에게는 한없이 약하다.',
    stat: 'def',
    per: 0.03,
    lines: [
      '“자세가 흐트러졌다. 다시.”',
      '“네가 강해지는 걸 보는 게, 내 수련보다 즐겁구나.”',
      '“문파의 이름을 걸지 마라. 네 이름으로 서라.”',
      '“내가 막아설 테니, 너는 앞으로 가라.”',
      '“문주 자리는 사양하겠다. 나는 네 뒤에 서는 게 좋다.”',
    ],
  },
  {
    id: 'seolhyang',
    name: '설향',
    hanja: '雪香',
    title: '단약 상인',
    element: '토',
    desc: '어디서든 나타나는 단약 장수. 값은 언제나 두 배다.',
    stat: 'stoneGain',
    per: 0.04,
    lines: [
      '“손님, 이 단약은 오늘만 이 값이에요.”',
      '“장사는 신용이죠. …반은 농담이에요.”',
      '“당신 같은 손님은 처음이에요. 값을 깎아드릴게요.”',
      '“제가 왜 당신을 기다리는지, 아세요?”',
      '“이 가게, 당신 이름으로 남겨둘게요. 언제든 돌아오세요.”',
    ],
  },
];

export const SECTS = [
  {
    id: 'cheongun',
    name: '청운문',
    hanja: '靑雲門',
    motto: '구름은 높이 떠도 뿌리를 잊지 않는다.',
    desc: '정도(正道)를 걷는 문파. 검과 심법이 곧고, 후배를 감싼다.',
    stat: 'atk',
    per: 0.05,
    color: '#3f5f52',
  },
  {
    id: 'hyeoldo',
    name: '혈도궁',
    hanja: '血道宮',
    motto: '살아남는 것이 곧 도다.',
    desc: '마도(魔道)의 문파. 빠르고 사납지만, 힘을 숨기지 않는다.',
    stat: 'crit',
    per: 0.012,
    color: '#8a3b52',
  },
  {
    id: 'muryang',
    name: '무량사',
    hanja: '無量寺',
    motto: '한 사람을 살리면 세상이 하나 산다.',
    desc: '산중의 사찰. 수련은 느리나 몸이 단단하고 영력이 깊다.',
    stat: 'maxHp',
    per: 0.06,
    color: '#8a7350',
  },
];

export const SECT_RANKS = [
  { name: '외문제자', hanja: '外門弟子', need: 0 },
  { name: '내문제자', hanja: '內門弟子', need: 120 },
  { name: '진전제자', hanja: '眞傳弟子', need: 400 },
  { name: '장로', hanja: '長老', need: 1100 },
  { name: '문주', hanja: '門主', need: 2600 },
];

export const DUELISTS = [
  { id: 'd1', name: '조돌', hanja: '趙突', title: '청석촌 주먹', realm: 0, star: 3, reward: 80 },
  { id: 'd2', name: '유하', hanja: '柳霞', title: '버드나무 검', realm: 0, star: 8, reward: 160 },
  { id: 'd3', name: '석강', hanja: '石剛', title: '철벽의 사내', realm: 1, star: 2, reward: 300 },
  { id: 'd4', name: '만월', hanja: '滿月', title: '달그림자', realm: 1, star: 8, reward: 520 },
  { id: 'd5', name: '청류', hanja: '淸流', title: '흐르는 검', realm: 2, star: 4, reward: 900 },
  { id: 'd6', name: '화산노', hanja: '華山老', title: '백 년의 주먹', realm: 3, star: 2, reward: 1600 },
  { id: 'd7', name: '무영', hanja: '無影', title: '그림자 없음', realm: 4, star: 1, reward: 2800 },
  { id: 'd8', name: '천겸', hanja: '天謙', title: '하늘의 검', realm: 5, star: 3, reward: 5000 },
  { id: 'd9', name: '백운', hanja: '白雲', title: '구름 위의 노인', realm: 6, star: 5, reward: 9000 },
  { id: 'd10', name: '도일', hanja: '道一', title: '도의 끝', realm: 8, star: 6, reward: 20000 },
];

export const RUINS = [
  {
    id: 'ruin1',
    name: '무명산 폐사',
    hanja: '無名山 廢寺',
    minRealm: 0,
    duration: 20,
    desc: '무너진 절. 부처의 얼굴만 온전하다.',
    reward: 2.0,
  },
  {
    id: 'ruin2',
    name: '사막의 왕릉',
    hanja: '沙漠王陵',
    minRealm: 2,
    duration: 40,
    desc: '모래 밑에 잠든 왕의 방. 문은 아직 열려 있다.',
    reward: 3.2,
  },
  {
    id: 'ruin3',
    name: '빙하의 신전',
    hanja: '氷河神殿',
    minRealm: 3,
    duration: 60,
    desc: '얼음에 갇힌 신전. 촛불이 얼어붙은 채 타고 있다.',
    reward: 4.5,
  },
  {
    id: 'ruin4',
    name: '혈월의 혼례',
    hanja: '血月婚禮',
    minRealm: 4,
    duration: 75,
    desc: '백 년째 이어지는 혼례. 하객은 모두 뼈다.',
    reward: 6.0,
  },
  {
    id: 'ruin5',
    name: '선계의 폐허',
    hanja: '仙界廢墟',
    minRealm: 6,
    duration: 90,
    desc: '하늘에서 떨어진 도시. 계단이 허공에서 끝난다.',
    reward: 8.5,
  },
  {
    id: 'ruin6',
    name: '도의 끝',
    hanja: '道之終',
    minRealm: 8,
    duration: 120,
    desc: '길이 끝나는 자리. 아무것도 없고, 모든 것이 있다.',
    reward: 12.0,
  },
];

// 유적 이벤트: 선택지마다 결과가 다르다
export const RUIN_EVENTS = [
  {
    title: '봉인된 문',
    text: '돌문에 오래된 봉인이 붙어 있다. 봉인은 아직 살아 있다.',
    choices: [
      { label: '봉인을 뜯는다', kind: 'gamble', good: '문 안에서 영석 궤짝을 찾았다.', bad: '봉인이 터져 기운이 역류했다.' },
      { label: '봉인을 읽는다', kind: 'study', good: '봉인의 문양에서 심법의 한 구절을 깨우쳤다.', bad: '글자가 흐려 아무것도 얻지 못했다.' },
      { label: '지나간다', kind: 'safe', good: '조용히 지나갔다. 바람 소리만 남았다.', bad: '' },
    ],
  },
  {
    title: '수상한 샘',
    text: '바위 틈에서 맑은 물이 솟는다. 물빛이 푸르게 빛난다.',
    choices: [
      { label: '마신다', kind: 'gamble', good: '영력이 몸속으로 쏟아졌다.', bad: '물속에 독이 있었다.' },
      { label: '담아 간다', kind: 'study', good: '단약을 만들 수 있을 만큼 담았다.', bad: '물이 손안에서 사라졌다.' },
      { label: '씻는다', kind: 'safe', good: '상처가 씻기며 기분이 좋아졌다.', bad: '' },
    ],
  },
  {
    title: '무너진 제단',
    text: '제단 위에 낡은 향로가 놓여 있다. 재가 아직 따뜻하다.',
    choices: [
      { label: '향을 피운다', kind: 'gamble', good: '향연이 감돌며 기운이 충만해졌다.', bad: '향연이 목을 조여 왔다.' },
      { label: '향로를 살핀다', kind: 'study', good: '향로 바닥에서 옛 부적을 꺼냈다.', bad: '향로가 부서져 재만 남았다.' },
      { label: '절한다', kind: 'safe', good: '예를 갖추자 마음이 가벼워졌다.', bad: '' },
    ],
  },
  {
    title: '홀로 남은 검',
    text: '바위에 꽂힌 검. 주인은 오지 않았고, 검은 아직 날카롭다.',
    choices: [
      { label: '뽑는다', kind: 'gamble', good: '검이 순순히 손에 들어왔다.', bad: '검이 손바닥을 그었다.' },
      { label: '검을 살핀다', kind: 'study', good: '날의 흠에서 초식 하나를 배웠다.', bad: '날이 흐려 아무것도 보이지 않았다.' },
      { label: '그대로 둔다', kind: 'safe', good: '검은 주인을 기다리게 두었다.', bad: '' },
    ],
  },
  {
    title: '그림자 나그네',
    text: '복도 끝에 누군가 서 있다. 부르면 대답할 것 같다.',
    choices: [
      { label: '말을 건다', kind: 'gamble', good: '나그네가 길을 알려주고 사라졌다.', bad: '나그네가 그림자를 훔쳐 갔다.' },
      { label: '따라간다', kind: 'study', good: '숨겨진 방에서 보물을 찾았다.', bad: '같은 자리로 돌아왔다.' },
      { label: '모른 척한다', kind: 'safe', good: '그림자가 먼저 사라졌다.', bad: '' },
    ],
  },
  {
    title: '무너진 다리',
    text: '절벽 사이에 다리가 걸려 있다. 한 걸음마다 삐걱인다.',
    choices: [
      { label: '뛰어 건넌다', kind: 'gamble', good: '반대편에 영석 광맥이 있었다.', bad: '발판이 부서져 떨어졌다.' },
      { label: '천천히 건넌다', kind: 'study', good: '다리 난간에서 옛 비문을 읽었다.', bad: '다리가 흔들려 오래 걸렸다.' },
      { label: '돌아간다', kind: 'safe', good: '안전한 길을 택했다.', bad: '' },
    ],
  },
];

export const MISSION_TEMPLATES = [
  { id: 'kill', text: (n) => `몬스터 ${n}마리 처치`, need: () => 8 + Math.floor(Math.random() * 8), type: 'kills', reward: 180 },
  { id: 'boss', text: () => '지역 보스 1회 토벌', need: () => 1, type: 'boss', reward: 420 },
  { id: 'duel', text: () => '비무 1회 승리', need: () => 1, type: 'duel', reward: 320 },
  { id: 'ruin', text: () => '유적 탐험 1회 완료', need: () => 1, type: 'ruin', reward: 380 },
  { id: 'cultivate', text: (n) => `영력 ${n}회 운기`, need: () => 10 + Math.floor(Math.random() * 10), type: 'cultivate', reward: 150 },
];

export const MISSION_COUNT = 3;
export const MISSION_REFRESH_MS = 10 * 60 * 1000;
