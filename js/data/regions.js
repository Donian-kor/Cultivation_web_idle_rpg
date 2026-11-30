// 39개 지역 · 117종 몬스터 · 39종 보스
// 13개 경지에 3개 지역씩 배치한다.

export const BOSS_TRAITS = {
  광폭: { desc: '생명이 40% 이하가 되면 공격력이 60% 상승한다.', color: '#a33327' },
  재생: { desc: '매초 최대 생명의 1.5%를 회복한다.', color: '#4f7a5f' },
  철벽: { desc: '받는 피해가 35% 감소한다.', color: '#6b7280' },
  흡혈: { desc: '가한 피해의 30%를 생명으로 되돌린다.', color: '#8a3b52' },
  분신: { desc: '25% 확률로 공격을 흘려보낸다.', color: '#5d6b8a' },
  저주: { desc: '전투 시작 시 플레이어의 공격력을 15% 낮춘다.', color: '#6a4a7a' },
};

const RAW = [
  {
    name: '청석촌',
    hanja: '靑石村',
    element: '금',
    bg: 'celestial',
    desc: '푸른 자갈이 깔린 작은 마을. 아이들이 주운 돌멩이 속에서 가끔 영기가 새어 나온다.',
    monsters: [
      { name: '들개', hanja: '野犬', lore: '마을 뒤 산기슭을 떠돈다. 눈이 붉다.' },
      { name: '떠돌이 검객', hanja: '流浪劍客', lore: '검을 팔지 못해 사람을 팔려는 자.' },
      { name: '산적', hanja: '山賊', lore: '곡식 자루를 지고 능선을 넘는다.' },
    ],
    boss: { name: '산적 두목 곤', hanja: '棍', title: '자갈길의 왕', trait: '광폭', lore: '곤(棍)이라는 몽둥이 하나로 이 골짜기를 접수했다.' },
  },
  {
    name: '무명산기슭',
    hanja: '無名山',
    element: '목',
    bg: 'bamboo',
    desc: '지도에 이름이 없는 산. 오르는 자마다 다른 이름을 붙여 부른다.',
    monsters: [
      { name: '산양요', hanja: '山羊妖', lore: '뿔에 이끼가 자랐다. 절벽을 수직으로 오른다.' },
      { name: '덩굴 이무기', hanja: '藤蟒', lore: '나무와 구별되지 않는다. 지나가는 그림자를 삼킨다.' },
      { name: '벌목꾼 망령', hanja: '伐木亡靈', lore: '평생 나무를 베다 나무에게 베였다.' },
    ],
    boss: { name: '노송 정령', hanja: '老松精靈', title: '천 년의 그림자', trait: '재생', lore: '천 년을 산 소나무가 사람의 말을 배웠다. 그리고 사람을 미워하게 되었다.' },
  },
  {
    name: '안개골짜기',
    hanja: '霧谷',
    element: '수',
    bg: 'snow',
    desc: '해가 들어도 안개가 걷히지 않는다. 소리가 반 박자 늦게 돌아온다.',
    monsters: [
      { name: '안개 요괴', hanja: '霧妖', lore: '형체가 없다. 숨을 들이쉴 때마다 조금씩 몸속으로 들어온다.' },
      { name: '길 잃은 혼', hanja: '迷魂', lore: '같은 자리를 백 년째 걷고 있다.' },
      { name: '청개구리 정령', hanja: '靑蛙精', lore: '비를 부른다. 부른 비는 그치지 않는다.' },
    ],
    boss: { name: '무명의 안개 장수', hanja: '霧將', title: '걷히지 않는 자', trait: '분신', lore: '안개 속에서는 그의 검이 어디서 올지 알 수 없다.' },
  },
  {
    name: '진흙늪',
    hanja: '泥沼',
    element: '화',
    bg: 'volcano',
    desc: '썩은 물 위에 갈대가 자란다. 발을 헛디디면 발목까지 잡아당긴다.',
    monsters: [
      { name: '늪지 악어', hanja: '沼鱷', lore: '진흙과 같은 색. 입을 벌린 채 돌처럼 기다린다.' },
      { name: '수렁손', hanja: '泥手', lore: '물속에서 손만 내민다. 다섯 손가락이 아니다.' },
      { name: '도깨비불', hanja: '鬼火', lore: '길을 밝히는 척하며 절벽으로 인도한다.' },
    ],
    boss: { name: '늪의 대왕', hanja: '沼王', title: '썩은 왕좌', trait: '흡혈', lore: '늪에 빠진 자들의 기를 빨아 백 년을 버텼다.' },
  },
  {
    name: '죽림비경',
    hanja: '竹林秘境',
    element: '토',
    bg: 'mountain',
    desc: '대나무가 하늘을 가려 낮에도 푸르다. 대나무 사이로 바람이 검을 부른다.',
    monsters: [
      { name: '죽엽 정령', hanja: '竹葉精', lore: '떨어진 잎이 모여 사람의 모양을 한다.' },
      { name: '청죽 사냥꾼', hanja: '靑竹獵人', lore: '대나무로 만든 활. 화살도 대나무다.' },
      { name: '대나무 인형', hanja: '竹人形', lore: '누가 만들었는지 아무도 모른다. 스스로 움직인다.' },
    ],
    boss: { name: '청죽 노인', hanja: '靑竹老人', title: '숲의 주인', trait: '철벽', lore: '대나무 하나를 꺾지 않은 자만이 그를 볼 수 있다.' },
  },
  {
    name: '폭포수렴',
    hanja: '瀑布水簾',
    element: '금',
    bg: 'celestial',
    desc: '천 장 높이에서 물이 쏟아진다. 그 뒤에 동굴이 있다는 말이 있다.',
    monsters: [
      { name: '물안개 어룡', hanja: '霧魚龍', lore: '폭포를 거슬러 오르다 용이 되려는 중이다.' },
      { name: '폭포 수귀', hanja: '瀑水鬼', lore: '물에 빠진 자의 원한이 물과 함께 떨어진다.' },
      { name: '이끼 거북', hanja: '苔龜', lore: '등에 이끼와 작은 나무가 자란다. 움직임이 느리다.' },
    ],
    boss: { name: '수렴 동자', hanja: '水簾童子', title: '물을 엮는 아이', trait: '재생', lore: '폭포를 실처럼 엮어 채찍으로 쓴다. 웃으면서 때린다.' },
  },
  {
    name: '홍엽림',
    hanja: '紅葉林',
    element: '목',
    bg: 'bamboo',
    desc: '사철 단풍이 지지 않는다. 낙엽이 쌓인 자리에서 발자국이 사라진다.',
    monsters: [
      { name: '홍엽 나비', hanja: '紅葉蝶', lore: '날개가 낙엽과 같다. 물면 살갗이 탄다.' },
      { name: '낙엽 귀', hanja: '落葉鬼', lore: '낙엽 더미 속에서 손이 나온다.' },
      { name: '붉은 사슴', hanja: '赤鹿', lore: '뿔에 불이 붙어 있다. 숲을 태우며 달린다.' },
    ],
    boss: { name: '홍엽 산신', hanja: '紅葉山神', title: '지지 않는 가을', trait: '광폭', lore: '숲이 불타면 산신도 탄다. 그는 그것을 기다리고 있다.' },
  },
  {
    name: '고목동굴',
    hanja: '古木洞窟',
    element: '수',
    bg: 'snow',
    desc: '천 년 된 나무뿌리가 굴을 만들었다. 뿌리는 아직 살아 있다.',
    monsters: [
      { name: '뿌리 촉수', hanja: '根鬚', lore: '땅속에서 솟아 발목을 감는다.' },
      { name: '동굴 박쥐', hanja: '洞窟蝠', lore: '날개에 영문이 새겨져 있다.' },
      { name: '나무껍질 골렘', hanja: '樹皮巨人', lore: '껍질이 갑옷, 심재가 뼈.' },
    ],
    boss: { name: '고목의 어미', hanja: '古木母', title: '뿌리의 어머니', trait: '흡혈', lore: '동굴 전체가 그녀의 몸이다. 벽에 손을 대지 마라.' },
  },
  {
    name: '단하절벽',
    hanja: '丹霞絶壁',
    element: '화',
    bg: 'volcano',
    desc: '붉은 사암이 층층이 쌓여 불꽃처럼 보인다. 정오에는 절벽이 실제로 뜨겁다.',
    monsters: [
      { name: '절벽 독수리', hanja: '崖鷹', lore: '둥지에 뼈만 남아 있다.' },
      { name: '단하 도마뱀', hanja: '丹霞蜥', lore: '꼬리를 자르면 그 자리에서 두 마리가 된다.' },
      { name: '바위 정령', hanja: '巖靈', lore: '모래가 유리로 변한 몸.' },
    ],
    boss: { name: '단하의 수호수', hanja: '丹霞守獸', title: '붉은 벽의 주인', trait: '철벽', lore: '절벽에 새겨진 그림이 밤이 되면 걸어 나온다.' },
  },
  {
    name: '사막유적',
    hanja: '沙漠遺跡',
    element: '토',
    bg: 'mountain',
    desc: '모래에 반쯤 묻힌 왕국. 이름은 지워졌고 금은 남았다.',
    monsters: [
      { name: '모래 해골', hanja: '沙骸', lore: '바람이 뼈를 깎아 만든 형상.' },
      { name: '사막 전갈', hanja: '沙蠍', lore: '꼬리의 침에 영맥이 박혀 있다.' },
      { name: '유적 미라', hanja: '遺蹟殭', lore: '왕의 시중을 들던 자. 아직 시중을 든다.' },
    ],
    boss: { name: '망국의 왕', hanja: '亡國王', title: '모래의 왕좌', trait: '저주', lore: '왕국이 무너진 날, 그는 왕좌에서 일어나지 않았다. 지금도 앉아 있다.' },
  },
  {
    name: '풍혈곡',
    hanja: '風穴谷',
    element: '금',
    bg: 'celestial',
    desc: '골짜기 입구에 서면 옷자락이 찢긴다. 바람이 칼날을 세운다.',
    monsters: [
      { name: '바람 칼날', hanja: '風刃', lore: '보이지 않는다. 지나간 자리에 선명한 금이 남는다.' },
      { name: '풍혈 정령', hanja: '風穴靈', lore: '골짜기의 구멍에서 태어났다.' },
      { name: '먼지 늑대', hanja: '塵狼', lore: '무리로 몰려와 숨을 막는다.' },
    ],
    boss: { name: '풍혈의 주인', hanja: '風穴主', title: '바람을 쥔 자', trait: '분신', lore: '그가 숨을 들이쉬면 골짜기가 비고, 내쉬면 골짜기가 찢긴다.' },
  },
  {
    name: '흑철광산',
    hanja: '黑鐵鑛山',
    element: '목',
    bg: 'bamboo',
    desc: '버려진 광산. 갱도 깊은 곳에서 아직 쇠를 두드리는 소리가 난다.',
    monsters: [
      { name: '광산 노예 망령', hanja: '鑛奴亡靈', lore: '곡괭이를 놓지 못한다.' },
      { name: '흑철 골렘', hanja: '黑鐵巨人', lore: '녹슨 갑옷이 스스로 일어섰다.' },
      { name: '갱도 거미', hanja: '坑蛛', lore: '거미줄이 쇠로 되어 있다.' },
    ],
    boss: { name: '흑철 대장장이', hanja: '黑鐵匠', title: '쇠를 먹는 자', trait: '철벽', lore: '그의 망치에는 백 명의 이름이 새겨져 있다.' },
  },
  {
    name: '빙하호수',
    hanja: '氷河湖水',
    element: '수',
    bg: 'snow',
    desc: '얼음 아래로 푸른 물이 흐른다. 얼음에 귀를 대면 노래가 들린다.',
    monsters: [
      { name: '빙어 요괴', hanja: '氷魚妖', lore: '얼음 밑에서 사람의 다리를 문다.' },
      { name: '얼음 갑옷 병', hanja: '氷甲兵', lore: '물에 빠져 죽은 병사가 얼음으로 굳었다.' },
      { name: '서리 여우', hanja: '霜狐', lore: '숨결이 닿는 곳마다 서리가 핀다.' },
    ],
    boss: { name: '빙하의 노래', hanja: '氷河歌', title: '얼음 밑의 목소리', trait: '저주', lore: '노래를 들은 자는 얼음 위에 앉아 녹지 않는다.' },
  },
  {
    name: '설령봉',
    hanja: '雪嶺峰',
    element: '화',
    bg: 'volcano',
    desc: '바람이 얼어붙어 날아다닌다. 정상에는 아무것도 없다고 한다.',
    monsters: [
      { name: '설인', hanja: '雪人', lore: '털 대신 눈이 자란다.' },
      { name: '눈보라 정령', hanja: '雪嵐靈', lore: '지나간 자리에 길이 사라진다.' },
      { name: '얼음 송곳니', hanja: '氷牙', lore: '눈 속에서 입만 먼저 보인다.' },
    ],
    boss: { name: '설령의 백호', hanja: '雪嶺白虎', title: '눈의 왕', trait: '광폭', lore: '설령에 오르는 자를 세지 않는다. 다만 먹는다.' },
  },
  {
    name: '한천동굴',
    hanja: '寒天洞窟',
    element: '토',
    bg: 'mountain',
    desc: '종유석이 얼음으로 바뀌었다. 물방울이 떨어지기 전에 얼어붙는다.',
    monsters: [
      { name: '동굴 서리 박쥐', hanja: '霜蝠', lore: '날갯짓에 서리 가루가 흩날린다.' },
      { name: '빙결 거미', hanja: '氷結蛛', lore: '거미줄이 얼음 실이다. 닿으면 살갗이 붙는다.' },
      { name: '종유석 골렘', hanja: '鍾乳巨人', lore: '천 년에 한 뼘씩 자랐다.' },
    ],
    boss: { name: '한천의 눈동자', hanja: '寒天瞳', title: '얼어붙은 시선', trait: '분신', lore: '동굴 어딘가에서 당신을 보고 있다. 돌아보면 이미 늦다.' },
  },
  {
    name: '백골평원',
    hanja: '白骨平原',
    element: '금',
    bg: 'celestial',
    desc: '옛 전장. 뼈가 흙보다 많아 풀 한 포기 나지 않는다.',
    monsters: [
      { name: '백골 병사', hanja: '白骨兵', lore: '창을 든 채로 서 있다. 아직 명령을 기다린다.' },
      { name: '원혼 기수', hanja: '怨魂騎', lore: '말은 없고 기수만 있다.' },
      { name: '부러진 창령', hanja: '折槍靈', lore: '창끝에 원한이 맺혀 있다.' },
    ],
    boss: { name: '백골 장군', hanja: '白骨將軍', title: '끝나지 않은 전쟁', trait: '흡혈', lore: '그의 군세는 아직 패배를 모른다.' },
  },
  {
    name: '요괴시장',
    hanja: '妖怪市場',
    element: '목',
    bg: 'bamboo',
    desc: '해가 지면 등불이 켜지고, 사람 아닌 것들이 값을 흥정한다.',
    monsters: [
      { name: '탈 쓴 상인', hanja: '假面商', lore: '탈 아래에 얼굴이 없다.' },
      { name: '등불 요괴', hanja: '燈妖', lore: '불을 밝히는 대가로 이름을 하나씩 받는다.' },
      { name: '도마뱀 점쟁이', hanja: '蜥卜', lore: '미래를 맞히지만 절대 좋은 말은 하지 않는다.' },
    ],
    boss: { name: '시장의 어미', hanja: '市母', title: '값을 매기는 자', trait: '저주', lore: '그녀의 저울에는 영혼이 달린다. 값은 언제나 손님의 몫이다.' },
  },
  {
    name: '혈월림',
    hanja: '血月林',
    element: '수',
    bg: 'snow',
    desc: '달이 붉은 밤, 나무껍질이 핏빛으로 젖는다.',
    monsters: [
      { name: '혈월 박쥐', hanja: '血月蝠', lore: '달빛을 피로 바꾼다.' },
      { name: '가시 덩굴', hanja: '刺藤', lore: '가시 끝에 맺힌 이슬이 붉다.' },
      { name: '붉은 눈 여우', hanja: '赤眼狐', lore: '눈을 마주치면 도망칠 수 없다.' },
    ],
    boss: { name: '혈월의 신부', hanja: '血月新娘', title: '붉은 혼례', trait: '재생', lore: '백 년 전 신랑을 기다리다 숲이 되었다.' },
  },
  {
    name: '망혼습지',
    hanja: '亡魂濕地',
    element: '화',
    bg: 'volcano',
    desc: '죽은 자의 속삭임이 물 위로 떠다닌다. 이름을 부르면 대답하지 마라.',
    monsters: [
      { name: '망혼 등불', hanja: '亡魂燈', lore: '하나씩 꺼질 때마다 누군가 죽는다.' },
      { name: '습지 촉수', hanja: '濕地觸手', lore: '물 밑에서 기다린다.' },
      { name: '익사한 손', hanja: '溺死手', lore: '잡아당기는 힘이 사람의 것이 아니다.' },
    ],
    boss: { name: '망혼의 사공', hanja: '亡魂艄公', title: '마지막 나룻배', trait: '흡혈', lore: '삯을 내지 못한 자는 배에 타지 못하고 물이 된다.' },
  },
  {
    name: '뇌전고원',
    hanja: '雷電高原',
    element: '토',
    bg: 'mountain',
    desc: '구름이 낮게 깔리고, 번개가 땅을 때릴 때마다 풀이 검게 탄다.',
    monsters: [
      { name: '뇌전 매', hanja: '雷電鷹', lore: '날갯짓에 천둥이 따른다.' },
      { name: '번개 정령', hanja: '雷靈', lore: '벼락이 떨어진 자리에서 태어난다.' },
      { name: '철갑 들소', hanja: '鐵甲牛', lore: '뿔에 벼락이 붙어 있다.' },
    ],
    boss: { name: '뇌전의 군주', hanja: '雷電君', title: '구름 위의 창', trait: '광폭', lore: '그가 창을 들면 하늘이 먼저 움직인다.' },
  },
  {
    name: '부유도',
    hanja: '浮遊島',
    element: '금',
    bg: 'celestial',
    desc: '하늘에 뜬 섬. 밧줄 하나로 이어져 있으나, 밧줄은 이미 끊겼다.',
    monsters: [
      { name: '구름 학', hanja: '雲鶴', lore: '섬과 섬 사이를 건넌다.' },
      { name: '부유석 골렘', hanja: '浮石巨人', lore: '돌이 스스로 떠오른다.' },
      { name: '바람 도둑', hanja: '風盜', lore: '훔친 것은 바람뿐인데 모두가 화를 낸다.' },
    ],
    boss: { name: '부유도의 주인', hanja: '浮遊主', title: '섬을 묶은 자', trait: '분신', lore: '그가 섬을 묶은 밧줄을 풀면 섬은 떨어진다.' },
  },
  {
    name: '천공석림',
    hanja: '天空石林',
    element: '목',
    bg: 'bamboo',
    desc: '구름 위로 돌기둥이 솟았다. 기둥마다 이름이 새겨져 있다.',
    monsters: [
      { name: '석림 파수꾼', hanja: '石林哨', lore: '기둥 사이를 오가며 이름을 확인한다.' },
      { name: '바람 갈퀴', hanja: '風爪', lore: '기둥에 남은 발자국은 세 개다.' },
      { name: '하늘 거북', hanja: '天龜', lore: '등에 작은 섬을 이고 있다.' },
    ],
    boss: { name: '천공의 석상', hanja: '天空石像', title: '새겨진 이름', trait: '철벽', lore: '기둥에 새겨진 이름 중 하나가 당신의 것이다.' },
  },
  {
    name: '구름바다',
    hanja: '雲海',
    element: '수',
    bg: 'snow',
    desc: '발밑이 구름이다. 구름은 파도처럼 치고, 파도는 소리가 없다.',
    monsters: [
      { name: '구름 고래', hanja: '雲鯨', lore: '구름을 먹고 자란다.' },
      { name: '안개 기사', hanja: '霧騎士', lore: '갑옷 속이 비어 있다.' },
      { name: '번개 해파리', hanja: '雷水母', lore: '닿으면 온몸이 저리다.' },
    ],
    boss: { name: '운해의 용', hanja: '雲海龍', title: '구름을 가르는 자', trait: '광폭', lore: '구름바다가 그를 위해 길을 비켜 준다.' },
  },
  {
    name: '청풍선문',
    hanja: '淸風仙門',
    element: '화',
    bg: 'volcano',
    desc: '버려진 선문의 터. 문주는 사라졌고 제자들은 아직 검을 쥐고 있다.',
    monsters: [
      { name: '청풍 검령', hanja: '淸風劍靈', lore: '검만 남아 주인을 기다린다.' },
      { name: '선문 수호인형', hanja: '仙門守人', lore: '문을 지키라는 명을 아직 수행 중이다.' },
      { name: '부러진 부적', hanja: '破符', lore: '부적이 부서져 저주가 새어 나왔다.' },
    ],
    boss: { name: '청풍의 마지막 제자', hanja: '淸風末弟', title: '남겨진 검', trait: '재생', lore: '문주가 떠난 날부터 그는 한 번도 검을 내려놓지 않았다.' },
  },
  {
    name: '마염화산',
    hanja: '魔炎火山',
    element: '토',
    bg: 'mountain',
    desc: '마기가 불이 되어 타오른다. 재가 내리는데도 눈처럼 차갑지 않다.',
    monsters: [
      { name: '마염 정령', hanja: '魔炎靈', lore: '불꽃 속에 얼굴이 보인다.' },
      { name: '화산 도마뱀', hanja: '火山蜥', lore: '용암을 마시고 자란다.' },
      { name: '재의 수도승', hanja: '灰僧', lore: '몸이 재로 되어도 염불을 멈추지 않는다.' },
    ],
    boss: { name: '마염의 화신', hanja: '魔炎化身', title: '타오르는 경전', trait: '광폭', lore: '경전을 태운 재로 몸을 만들었다.' },
  },
  {
    name: '용암심연',
    hanja: '熔岩深淵',
    element: '금',
    bg: 'celestial',
    desc: '땅 밑에서 강이 끓는다. 강의 이름은 아무도 붙이지 않았다.',
    monsters: [
      { name: '용암 응어리', hanja: '熔巖塊', lore: '굳으려다 실패한 불.' },
      { name: '심연 불새', hanja: '深淵火鳥', lore: '날개를 펴면 주변이 증발한다.' },
      { name: '녹아내린 골렘', hanja: '融巖巨人', lore: '걸을 때마다 발자국이 불탄다.' },
    ],
    boss: { name: '심연의 아가리', hanja: '深淵口', title: '먹는 구멍', trait: '흡혈', lore: '그것은 생물이 아니다. 그런데 배가 고프다.' },
  },
  {
    name: '흑룡소굴',
    hanja: '黑龍巢窟',
    element: '목',
    bg: 'bamboo',
    desc: '용의 뼈가 산을 이루었다. 뼈 사이에서 아직 숨소리가 난다.',
    monsters: [
      { name: '흑린 비늘', hanja: '黑鱗', lore: '떨어진 비늘이 스스로 날카로워진다.' },
      { name: '용의 새끼', hanja: '龍子', lore: '아직 날지 못하지만 물 수 있다.' },
      { name: '소굴 지키미', hanja: '巢窟守', lore: '용을 섬기던 자. 아직 섬긴다.' },
    ],
    boss: { name: '흑룡', hanja: '黑龍', title: '잠들지 않는 비늘', trait: '철벽', lore: '천 년을 잠들었다. 깨어난 것은 사흘 전이다.' },
  },
  {
    name: '귀곡',
    hanja: '鬼谷',
    element: '수',
    bg: 'snow',
    desc: '곡을 하면 귀신이 따라 부른다. 곡이 끝나면 한 사람이 사라진다.',
    monsters: [
      { name: '곡하는 귀', hanja: '哭鬼', lore: '우는 소리가 곡조가 된다.' },
      { name: '인형술사', hanja: '傀儡師', lore: '실을 어디에 묶었는지 보이지 않는다.' },
      { name: '그림자 사냥꾼', hanja: '影獵', lore: '그림자를 먼저 벤다.' },
    ],
    boss: { name: '귀곡의 악사', hanja: '鬼谷樂師', title: '끝나지 않는 곡', trait: '저주', lore: '그의 곡은 백 년째 마디가 끝나지 않았다.' },
  },
  {
    name: '선계폐허',
    hanja: '仙界廢墟',
    element: '화',
    bg: 'volcano',
    desc: '하늘의 도시가 무너져 구름에 걸려 있다. 계단은 허공에서 끊긴다.',
    monsters: [
      { name: '폐허 수호기', hanja: '廢墟守機', lore: '주인이 사라져도 명령을 기다린다.' },
      { name: '타락한 선동', hanja: '墮仙童', lore: '선계의 아이. 아직 웃고 있다.' },
      { name: '부유 파편', hanja: '浮遊片', lore: '도시의 일부가 떠돌아다닌다.' },
    ],
    boss: { name: '폐허의 문지기', hanja: '廢墟門守', title: '닫히지 않는 문', trait: '철벽', lore: '문은 이미 부서졌는데 그는 계속 지킨다.' },
  },
  {
    name: '무한회랑',
    hanja: '無限回廊',
    element: '토',
    bg: 'mountain',
    desc: '끝나지 않는 복도. 뒤로 걸어도 앞으로 걸어도 같은 문이 나온다.',
    monsters: [
      { name: '회랑의 그림자', hanja: '回廊影', lore: '당신보다 반 걸음 먼저 걷는다.' },
      { name: '시계 태엽 골렘', hanja: '時計巨人', lore: '심장이 태엽이다. 감기지 않으면 멈춘다.' },
      { name: '거울 나그네', hanja: '鏡客', lore: '거울 속에서 먼저 손을 내민다.' },
    ],
    boss: { name: '회랑의 주인', hanja: '回廊主', title: '같은 문', trait: '분신', lore: '그를 죽이면 복도가 하나 줄어든다. 복도는 아직 끝이 없다.' },
  },
  {
    name: '성흔의 정원',
    hanja: '星痕園',
    element: '금',
    bg: 'celestial',
    desc: '별이 떨어진 자리마다 꽃이 피었다. 꽃은 별빛을 먹고 자란다.',
    monsters: [
      { name: '성흔 나비', hanja: '星痕蝶', lore: '날개에 별자리가 있다.' },
      { name: '별빛 사슴', hanja: '星光鹿', lore: '뿔에서 별가루가 떨어진다.' },
      { name: '유성 씨앗', hanja: '流星種', lore: '땅에 닿으면 폭발한다.' },
    ],
    boss: { name: '성흔의 정령', hanja: '星痕精', title: '떨어진 별의 노래', trait: '재생', lore: '별이 떨어질 때 마지막으로 남긴 빛이 그녀다.' },
  },
  {
    name: '태고신전',
    hanja: '太古神殿',
    element: '목',
    bg: 'bamboo',
    desc: '신들이 잠든 전당. 기둥마다 신의 이름이 새겨졌고, 이름은 모두 긁혀 있다.',
    monsters: [
      { name: '신전 석상', hanja: '神殿像', lore: '눈을 깜빡이는 것을 본 자는 없다.' },
      { name: '태고 사제', hanja: '太古祭司', lore: '제사를 지내던 손이 아직 촛불을 쥐고 있다.' },
      { name: '봉인된 손', hanja: '封印手', lore: '항아리 뚜껑을 밀고 나온다.' },
    ],
    boss: { name: '태고의 신관', hanja: '太古神官', title: '이름을 긁은 자', trait: '저주', lore: '그는 신의 이름을 지웠다. 그리고 자신의 이름도 지웠다.' },
  },
  {
    name: '구천뇌옥',
    hanja: '九天雷獄',
    element: '수',
    bg: 'snow',
    desc: '하늘의 형벌이 내리는 감옥. 벼락이 죄를 묻고, 죄는 대답하지 않는다.',
    monsters: [
      { name: '뇌옥 간수', hanja: '雷獄守', lore: '죄수를 세는 일을 천 년째 한다.' },
      { name: '번개 사슬', hanja: '雷鎖', lore: '도망치는 자를 스스로 쫓는다.' },
      { name: '천둥 까마귀', hanja: '雷鴉', lore: '울면 벼락이 떨어진다.' },
    ],
    boss: { name: '뇌옥의 옥졸', hanja: '雷獄卒', title: '형벌의 손', trait: '광폭', lore: '그는 벌하지 않는다. 다만 문을 열어둘 뿐이다.' },
  },
  {
    name: '허무의 문',
    hanja: '虛無之門',
    element: '화',
    bg: 'volcano',
    desc: '문 너머에는 아무것도 없다. 아무것도 없다는 것을 볼 수 있다면.',
    monsters: [
      { name: '허무의 눈', hanja: '虛無眼', lore: '보는 것이 아니라 보여지는 것.' },
      { name: '공허 손아귀', hanja: '空虛握', lore: '잡히면 잡힌 사실조차 잊는다.' },
      { name: '지워진 자', hanja: '消者', lore: '이름도 얼굴도 없다. 기록에도 없다.' },
    ],
    boss: { name: '문지기', hanja: '門守', title: '이름 없는 자', trait: '분신', lore: '그는 문을 지키는 것이 아니라, 문이 그를 지킨다.' },
  },
  {
    name: '종말의 해안',
    hanja: '終末海岸',
    element: '토',
    bg: 'mountain',
    desc: '세계가 끝나는 바다. 파도가 밀려오면 그 뒤의 땅은 없어진다.',
    monsters: [
      { name: '종말의 파도', hanja: '終末波', lore: '파도에 닿은 것은 존재를 잃는다.' },
      { name: '소금 기사', hanja: '鹽騎士', lore: '바다가 삼킨 기사. 소금으로 굳었다.' },
      { name: '마지막 갈매기', hanja: '末鷗', lore: '한 마리뿐인 갈매기. 울지 않는다.' },
    ],
    boss: { name: '종말의 고래', hanja: '終末鯨', title: '바다의 끝', trait: '흡혈', lore: '세계의 끝을 삼키고도 배가 고프다.' },
  },
  {
    name: '혼돈의 제단',
    hanja: '混沌祭壇',
    element: '금',
    bg: 'celestial',
    desc: '질서가 녹아내린다. 제단 위에서는 위도 아래도 없고, 시간도 한 방향으로 흐르지 않는다.',
    monsters: [
      { name: '혼돈 덩어리', hanja: '混沌塊', lore: '형체가 계속 바뀐다.' },
      { name: '무형의 입', hanja: '無形口', lore: '소리 없이 이름을 부른다.' },
      { name: '뒤틀린 제물', hanja: '歪供物', lore: '제물로 바쳐졌으나 죽지 못했다.' },
    ],
    boss: { name: '혼돈의 사제', hanja: '混沌祭司', title: '녹아내린 기도', trait: '저주', lore: '그의 기도는 끝나지 않는다. 끝나면 세상이 끝나기 때문이다.' },
  },
  {
    name: '선인묘역',
    hanja: '仙人墓域',
    element: '목',
    bg: 'bamboo',
    desc: '도를 이룬 자들의 무덤. 비석에는 이름 대신 깨달음의 한 구절만 남았다.',
    monsters: [
      { name: '묘역 수호귀', hanja: '墓域鬼', lore: '무덤을 지키라는 명을 아직 지킨다.' },
      { name: '도의 잔향', hanja: '道殘香', lore: '선인의 마지막 숨결이 남았다.' },
      { name: '무명의 선해', hanja: '無名仙骸', lore: '이름을 남기지 않은 자의 뼈.' },
    ],
    boss: { name: '선인 유해', hanja: '仙人遺骸', title: '남겨진 도', trait: '철벽', lore: '그는 죽었지만 도는 아직 그의 몸을 떠나지 않았다.' },
  },
  {
    name: '천외천',
    hanja: '天外天',
    element: '수',
    bg: 'snow',
    desc: '하늘 밖의 하늘. 이곳에서는 아래를 보아도 땅이 보이지 않는다.',
    monsters: [
      { name: '천외의 성수', hanja: '天外星獸', lore: '별을 먹고 자란 짐승.' },
      { name: '별을 먹는 자', hanja: '食星者', lore: '입을 벌리면 밤이 온다.' },
      { name: '경계의 그림자', hanja: '境界影', lore: '하늘과 하늘 사이에 산다.' },
    ],
    boss: { name: '천외의 주재자', hanja: '天外主宰', title: '하늘 밖의 손', trait: '분신', lore: '그는 이 세계를 손바닥 위에 올려두고 본다.' },
  },
  {
    name: '도의 끝',
    hanja: '道之終',
    element: '화',
    bg: 'volcano',
    desc: '길이 끝나는 곳. 끝에 서면 비로소 길이 하나가 아니었음을 안다.',
    monsters: [
      { name: '도의 파편', hanja: '道片', lore: '깨달음의 조각이 칼이 되었다.' },
      { name: '마지막 수련자', hanja: '末修者', lore: '당신보다 먼저 도착한 자.' },
      { name: '무념의 형상', hanja: '無念形', lore: '생각이 없으므로 베일 수도 없다.' },
    ],
    boss: { name: '도', hanja: '道', title: '길 그 자체', trait: '재생', lore: '그것은 적이 아니다. 다만 당신이 여기까지 왔기에 마주 서 있다.' },
  },
];

// 하계 8경지 → 비승 → 선계 5경지 순으로 배경이 점진적으로 바뀐다
const REALM_BG = [
  'mountain',  // 연기
  'bamboo',    // 축기
  'desert',    // 금단
  'snow',      // 원영
  'swamp',     // 화신
  'volcano',   // 연허
  'volcano',   // 합체
  'cloud',     // 대승 — 비승 직전
  'celestial', // 진선
  'celestial', // 금선
  'celestial', // 태을선
  'celestial', // 대라선
  'celestial', // 도조
];

function tierOf(index) {
  return Math.floor(index / 3) + 1;
}

export const REGIONS = RAW.map((raw, index) => {
  const tier = tierOf(index);
  const realmIndex = Math.min(REALM_BG.length - 1, tier - 1);
  const region = {
    id: `r${index}`,
    index,
    tier,
    requireRealm: realmIndex,
    name: raw.name,
    hanja: raw.hanja,
    element: raw.element,
    bg: REALM_BG[realmIndex],
    desc: raw.desc,
    monsters: [],
    boss: null,
  };

  region.monsters = raw.monsters.map((m, mi) => {
    const hp = 70 * Math.pow(1.92, tier - 1) * (1 + 0.42 * mi);
    const atk = 9 * Math.pow(1.78, tier - 1) * (1 + 0.18 * mi);
    const def = 3 * Math.pow(1.62, tier - 1) * (1 + 0.22 * mi);
    return {
      id: `${region.id}m${mi}`,
      regionId: region.id,
      index: mi,
      name: m.name,
      hanja: m.hanja,
      lore: m.lore,
      element: region.element,
      maxHp: Math.round(hp),
      atk: Math.round(atk * 10) / 10,
      def: Math.round(def * 10) / 10,
      spd: 0.72 + tier * 0.02,
      isBoss: false,
      img: `img/monsters/${region.id}m${mi}.png`,
      stone: Math.round(4 * Math.pow(1.75, tier - 1) * (1 + 0.3 * mi)),
      spirit: Math.round(12 * Math.pow(1.8, tier - 1) * (1 + 0.25 * mi)),
    };
  });

  const b = raw.boss;
  region.boss = {
    id: `${region.id}b`,
    regionId: region.id,
    index: 3,
    name: b.name,
    hanja: b.hanja,
    title: b.title,
    lore: b.lore,
    element: region.element,
    maxHp: Math.round(70 * Math.pow(1.92, tier - 1) * 9),
    atk: Math.round(9 * Math.pow(1.78, tier - 1) * 1.45 * 10) / 10,
    def: Math.round(3 * Math.pow(1.62, tier - 1) * 1.6 * 10) / 10,
    spd: 0.8 + tier * 0.015,
    isBoss: true,
    trait: b.trait,
    img: `img/monsters/${region.id}b.png`,
    stone: Math.round(40 * Math.pow(1.85, tier - 1)),
    spirit: Math.round(120 * Math.pow(1.85, tier - 1)),
  };

  return region;
});

export const ALL_MONSTERS = REGIONS.flatMap((r) => [...r.monsters, r.boss]);
export const TOTAL_MONSTERS = ALL_MONSTERS.length; // 156 (117 일반 + 39 보스)
export const REGULAR_MONSTER_COUNT = REGIONS.length * 3;

export function regionById(id) {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}

export function monsterById(id) {
  return ALL_MONSTERS.find((m) => m.id === id) || null;
}

export function regionTierLabel(tier) {
  const labels = [
    '속세의 길',
    '들어선 자의 길',
    '단을 맺은 길',
    '영을 품은 길',
    '신으로 가는 길',
    '허를 걷는 길',
    '몸과 도가 합한 길',
    '큰 수레의 길',
    '겁을 건너는 길',
    '하늘 밖의 길',
  ];
  return labels[Math.min(labels.length - 1, tier - 1)];
}
