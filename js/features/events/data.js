export const EVENTS = [
  // ── 흔함 8 ─────────────────────────────────────────────
  {
    id: 'cave', title: '오래된 동굴', tier: '흔함',
    text: '산길에서 낡은 동굴을 발견했다. 안에서 옅은 기운이 새어 나온다.',
    regions: ['giyeon', 'hoeun', 'geomnu', 'taeheo', 'nakpil'],
    choices: [
      { label: '들어간다', reward: { reagent: '응축단', amount: 1 }, karma: 5 },
      { label: '지나간다', reward: { stones: 200 }, karma: -2 }
    ]
  },
  {
    id: 'oldbook', title: '낡은 서적', tier: '흔함',
    text: '길가에 버려진 책이 바람에 넘어간다. 글씨는 흐릿하지만 기운이 남았다.',
    regions: ['cheongun', 'muyeong', 'nakpil', 'geomnu'],
    choices: [
      { label: '읽는다', reward: { boon: 'spirit', amount: 0.02 }, karma: 3 },
      { label: '태운다', reward: { stones: 100 }, karma: -3 }
    ]
  },
  {
    id: 'valley', title: '안개 낀 계곡', tier: '흔함',
    text: '안개가 계곡을 덮고 있다. 발밑에서 영석이 반짝인다.',
    regions: ['cheongun', 'muyeong', 'hoeun', 'hyeollyeon'],
    choices: [
      { label: '줍는다', reward: { stones: 300 }, karma: 1 },
      { label: '지나간다', reward: { spirit: 500 }, karma: 2 }
    ]
  },
  {
    id: 'wounded', title: '다친 수련자', tier: '흔함',
    text: '숲에서 다친 수련자가 쓰러져 있다. 숨은 붙어 있으나 기운이 약하다.',
    regions: ['cheongun', 'giyeon', 'muyeong', 'hyeollyeon'],
    choices: [
      { label: '구한다', reward: { karma: 8 }, karma: 8 },
      { label: '지나간다', reward: { stones: 100 }, karma: -6 }
    ]
  },
  {
    id: 'sealedbox', title: '봉인된 상자', tier: '흔함',
    text: '이끼 낀 상자가 놓여 있다. 봉인이 약해 보인다.',
    regions: ['nakpil', 'geomnu', 'taeheo', 'cheongmyeong'],
    choices: [
      { label: '연다', reward: { stones: 500 }, karma: -2 },
      { label: '봉인을 강화한다', reward: { karma: 5 }, karma: 5 }
    ]
  },
  {
    id: 'well', title: '고대 우물', tier: '흔함',
    text: '마르지 않는 우물에서 서늘한 기운이 올라온다.',
    regions: ['giyeon', 'hoeun', 'taeheo', 'manri'],
    choices: [
      { label: '물을 마신다', reward: { spirit: 800 }, karma: 2 },
      { label: '돌을 던진다', reward: { stones: 150 }, karma: 0 }
    ]
  },
  {
    id: 'blackmist', title: '검은 안개', tier: '흔함',
    text: '검은 안개가 발목을 감싼다. 정신이 흐려진다.',
    regions: ['hyeollyeon', 'jeokyeon', 'manri', 'dosim'],
    choices: [
      { label: '헤쳐 나간다', reward: { karma: -8 }, karma: -8 },
      { label: '호흡을 고른다', reward: { spirit: 200 }, karma: 1 }
    ]
  },
  {
    id: 'trap', title: '함정 발동', tier: '흔함',
    text: '발밑에서 날카로운 소리가 났다. 늦게 피했지만 기혈이 흔들린다.',
    regions: ['cheongun', 'muyeong', 'hyeollyeon', 'taeheo'],
    choices: [
      { label: '정신을 차린다', reward: { spirit: 300 }, karma: -3 },
      { label: '영석을 버린다', reward: { stones: -200 }, karma: 0 }
    ]
  },

  // ── 귀함 8 ─────────────────────────────────────────────
  {
    id: 'moon', title: '월하의 선기', tier: '귀함',
    text: '달빛 아래 선기가 응축되어 있다. 손을 뻗으면 따뜻하다.',
    regions: ['handam', 'cheongmyeong', 'manri', 'muyeong', 'cheongun'],
    choices: [
      { label: '받아들인다', reward: { reagent: '정화령', amount: 1 }, karma: 8 },
      { label: '비급을 얻는다', reward: { technique: 'cheongpung' }, karma: 3 }
    ]
  },
  {
    id: 'bell', title: '도심의 울림', tier: '귀함',
    text: '먼 곳에서 종소리가 울린다. 도심이 울리는 것만 같다.',
    regions: ['hyeollyeon', 'jeokyeon', 'hwashin', 'dosim', 'seonhapji'],
    choices: [
      { label: '울림을 따른다', reward: { reagent: '원만단', amount: 1 }, karma: 10 },
      { label: '영력을 모은다', reward: { spirit: 3000 }, karma: 0 }
    ]
  },
  {
    id: 'sword', title: '청풍검결', tier: '귀함',
    text: '낡은 검집에서 검결이 떠오른다. 검을 잡은 손이 떨린다.',
    regions: ['muyeong', 'seonhapji', 'hwashin', 'dosim', 'nakpil'],
    choices: [
      { label: '공격 비급', reward: { technique: 'hyeolgeom' }, karma: 4 },
      { label: '방어 비급', reward: { technique: 'taeheobijeup' }, karma: 4 }
    ]
  },
  {
    id: 'reunion', title: '인연의 재회', tier: '귀함',
    text: '산문 앞에서 낯익은 얼굴을 마주쳤다. 십 년 전, 함정에서 구해준 그 수련자였다.',
    regions: ['cheongun', 'giyeon', 'hyeollyeon', 'taeheo', 'seonhapji'],
    choices: [
      { label: '함께 유적을 탐색한다', reward: { stones: 800, karma: 8 }, karma: 8 },
      { label: '정중히 인사만 나눈다', reward: { karma: 3 }, karma: 3 }
    ]
  },
  {
    id: 'guardian', title: '유적의 수호자', tier: '귀함',
    text: '무너진 문 앞에 수호영이 앉아 있다. 길을 비켜 달라는 듯 고개를 숙인다.',
    regions: ['taeheo', 'geomnu', 'cheongmyeong', 'manri'],
    choices: [
      { label: '공물로 영석을 바친다', reward: { stones: 1200 }, karma: 6 },
      { label: '싸운다', reward: { stones: 2000, karma: -8 }, karma: -8 }
    ]
  },
  {
    id: 'heaveneye', title: '천안의 눈', tier: '귀함',
    text: '눈앞의 세계가 잠시 투명하게 보인다. 숨겨진 것들이 드러난다.',
    regions: ['hyeollyeon', 'hwashin', 'taeheo', 'dosim'],
    choices: [
      { label: '기운을 새긴다', reward: { boon: 'spirit', amount: 0.05 }, karma: 6 },
      { label: '기록으로 남긴다', reward: { karma: 4 }, karma: 4 }
    ]
  },
  {
    id: 'immortaltest', title: '선인의 시험', tier: '귀함',
    text: '흰 옷의 선인이 나타나 세 가지 질문을 던진다. 대답에 따라 선맥이 열린다.',
    regions: ['hwashin', 'taeheo', 'dosim', 'seonhapji'],
    choices: [
      { label: '정직하게 답한다', reward: { technique: 'taeheobijeup' }, karma: 12 },
      { label: '영리하게 답한다', reward: { stones: 3000 }, karma: -5 }
    ]
  },
  {
    id: 'karmafruit', title: '업보의 결실', tier: '귀함',
    text: '나무에 맺힌 열매가 붉거나 검다. 먹으면 업보가 한쪽으로 기운다.',
    regions: ['cheongun', 'hyeollyeon', 'taeheo', 'hwashin'],
    choices: [
      { label: '붉은 열매를 먹는다', reward: { karma: 15 }, karma: 15 },
      { label: '검은 열매를 먹는다', reward: { karma: -15 }, karma: -15 }
    ]
  },

  // ── 희귀 6 ─────────────────────────────────────────────
  {
    id: 'forbidden', title: '금제 비술', tier: '희귀',
    text: '봉인된 비급이 손끝에서 타오른다. 힘은 강하지만 업보가 따른다.',
    regions: ['hyeollyeon', 'jeokyeon', 'manri', 'dosim'],
    choices: [
      { label: '읽는다', reward: { boon: 'atk', amount: 0.10, karma: -15 }, karma: -15 },
      { label: '태운다', reward: { karma: 5 }, karma: 5 }
    ]
  },
  {
    id: 'tribulationpre', title: '천겁의 예감', tier: '희귀',
    text: '하늘에 금이 간다. 곧 뇌겁이 내릴 것이다. 준비할 시간이 필요하다.',
    regions: ['daeseung', 'hwashin', 'dosim'],
    choices: [
      { label: '천겁에 대비한다', reward: { stones: 5000, karma: 10 }, karma: 10 },
      { label: '도망친다', reward: { karma: -10 }, karma: -10 }
    ]
  },
  {
    id: 'ancientinherit', title: '고대 유산', tier: '희귀',
    text: '무너진 사당에서 고대 수사의 유물이 나온다. 아직 기운이 살아 있다.',
    regions: ['taeheo', 'geomnu', 'cheongmyeong', 'manri'],
    choices: [
      { label: '비급을 택한다', reward: { technique: 'hyeolgeom' }, karma: 8 },
      { label: '영석을 택한다', reward: { stones: 8000 }, karma: 0 }
    ]
  },
  {
    id: 'daorevelation', title: '도의 깨달음', tier: '희귀',
    text: '고요 속에서 문득 길이 보인다. 이번 생의 도행이 한层 깊어진다.',
    regions: ['seonhapji', 'hwashin', 'dosim'],
    choices: [
      { label: '깨달음을 받아들인다', reward: { dao: 50, karma: 15 }, karma: 15 },
      { label: '현실로 돌아온다', reward: { spirit: 10000 }, karma: 0 }
    ]
  },
  {
    id: 'heavensecret', title: '천계의 비밀', tier: '희귀',
    text: '구름 사이로 천계의 문이 열린다. 들어갈 수 있을지 알 수 없다.',
    regions: ['dosim', 'daera', 'taeul'],
    choices: [
      { label: '들어간다', reward: { stones: 20000, karma: 20 }, karma: 20 },
      { label: '기록만 남긴다', reward: { karma: 5 }, karma: 5 }
    ]
  },
  {
    id: 'creation', title: '창세의 경전', tier: '희귀',
    text: '빛나는 경전이 허공에 펼쳐진다. 첫 글자부터 읽으면 세계가 흔들린다.',
    regions: ['daera', 'taeul', 'dojo'],
    choices: [
      { label: '읽는다', reward: { dao: 100, karma: 25 }, karma: 25 },
      { label: '덮는다', reward: { spirit: 20000 }, karma: 0 }
    ]
  },

  // ── 전설 2 ─────────────────────────────────────────────
  {
    id: 'heavenwill', title: '천지의 뜻', tier: '전설',
    text: '하늘과 땅이 동시에 고개를 숙인다. 이 순간을 기억하는 자는 다음 생이 달라진다.',
    regions: ['daera', 'taeul', 'dojo'],
    choices: [
      { label: '뜻을 받든다', reward: { dao: 200, karma: 30 }, karma: 30 },
      { label: '물러난다', reward: { stones: 50000, karma: -5 }, karma: -5 }
    ]
  },
  {
    id: 'primordial', title: '태초의 울림', tier: '전설',
    text: '아무것도 없던 곳에서 첫 울림이 들린다. 모든 것이 시작된 소리다.',
    regions: ['dojo', 'taeul'],
    choices: [
      { label: '울림에 몸을 맡긴다', reward: { dao: 300, karma: 40 }, karma: 40 },
      { label: '기억하고 돌아선다', reward: { stones: 80000, karma: 10 }, karma: 10 }
    ]
  },
  // ── 신규 경지(연허·합체·대승) ─────────────────────────
  {
    id: 'yeonheo_spirit', title: '연허의 인연', tier: '귀함',
    text: '연허의 정원에서 오래된 인연이 떠오른다. 그 인연이 나를 기다리고 있었다.',
    regions: ['yeonheo1', 'yeonheo2', 'yeonheo3'],
    choices: [
      { label: '인연을 이어간다', reward: { dao: 15, karma: 8 }, karma: 8 },
      { label: '잠시 머문다', reward: { stones: 1500, karma: 2 }, karma: 2 }
    ]
  },
  {
    id: 'habche_union', title: '합체의 깨달음', tier: '희귀',
    text: '천지가 하나로 합쳐지는 순간을 본다. 몸과 마음이 한 덩어리가 된다.',
    regions: ['habche1', 'habche2', 'habche3'],
    choices: [
      { label: '깨달음을 받아들인다', reward: { boon: 'spirit', amount: 0.05, karma: 12 }, karma: 12 },
      { label: '거부한다', reward: { stones: 5000, karma: -3 }, karma: -3 }
    ]
  },
  {
    id: 'daeseung_ascend', title: '대승의 문턱', tier: '희귀',
    text: '대승의 문 앞에 서면 모든 것이 하나로 보인다. 넘어서면 다시는 돌아올 수 없다.',
    regions: ['daeseung1', 'daeseung2', 'daeseung3'],
    choices: [
      { label: '문을 연다', reward: { dao: 60, karma: 18 }, karma: 18 },
      { label: '잠시 머문다', reward: { spirit: 8000, karma: 5 }, karma: 5 }
    ]
  },
  // ── 문파 전용 기연 ─────────────────────────────────────
  {
    id: 'sect_cheongun', title: '청운문의 비급', tier: '귀함', sect: '청운문',
    text: '청운문의 옛 비급이 바람에 펄럭인다. 풍의 뜻이 담겨 있다.',
    regions: ['cheongun', 'giyeon', 'nakpil', 'muyeong'],
    choices: [
      { label: '비급을 읽는다', reward: { technique: 'cheongpung', karma: 8 }, karma: 8 },
      { label: '스승께 바친다', reward: { dao: 15, karma: 12 }, karma: 12 }
    ]
  },
  {
    id: 'sect_cheongeom', title: '천검문의 시험', tier: '귀함', sect: '천검문',
    text: '천검문의 검수가 길을 막는다. 검으로 증명하라 한다.',
    regions: ['geomnu', 'jeokyeon', 'muyeong'],
    choices: [
      { label: '비무를 받아들인다', reward: { technique: 'hyeolgeom', karma: 10 }, karma: 10 },
      { label: '물러선다', reward: { stones: 1200, karma: -2 }, karma: -2 }
    ]
  },
  {
    id: 'sect_hyeollyeon', title: '혈련교의 유산', tier: '귀함', sect: '혈련교',
    text: '혈련교의 폐허에서 옛 유산이 발견된다. 피의 기운이 남아 있다.',
    regions: ['hyeollyeon', 'jeokyeon'],
    choices: [
      { label: '유산을 받는다', reward: { technique: 'hyeollyeon', karma: -5 }, karma: -5 },
      { label: '봉인한다', reward: { dao: 12, karma: 8 }, karma: 8 }
    ]
  },
  {
    id: 'sect_taeheo', title: '태허궁의 깨달음', tier: '귀함', sect: '태허궁',
    text: '태허궁의 노인이 토의 뜻을 전한다. 땅처럼 단단한 마음을 얻는다.',
    regions: ['taeheo', 'cheongmyeong', 'manri'],
    choices: [
      { label: '깨달음을 받는다', reward: { technique: 'taeheobijeup', karma: 10 }, karma: 10 },
      { label: '스스로 깨닫는다', reward: { stones: 1500, karma: 5 }, karma: 5 }
    ]
  },
  {
    id: 'sect_mugeuk', title: '무극문의 도', tier: '희귀', sect: '무극문',
    text: '무극문의 도인이 무의 극의를 보여준다. 모든 것이 비어 있음을 안다.',
    regions: ['seonhapji', 'hwashin', 'dosim'],
    choices: [
      { label: '도를 따른다', reward: { technique: 'mugeukmun', karma: 12 }, karma: 12 },
      { label: '자신의 길을 간다', reward: { dao: 25, karma: 6 }, karma: 6 }
    ]
  },
  {
    id: 'sect_taehwang', title: '태황문의 금광', tier: '귀함', sect: '태황문',
    text: '태황문의 금광이 눈을 찌른다. 금의 기운이 몸을 감싼다.',
    regions: ['cheonun', 'hwanggeum', 'geumseon'],
    choices: [
      { label: '금광을 받는다', reward: { technique: 'geumgang', karma: 8 }, karma: 8 },
      { label: '지나간다', reward: { stones: 2000, karma: 2 }, karma: 2 }
    ]
  },
  {
    id: 'sect_cheongryun', title: '청륜문의 목기', tier: '귀함', sect: '청륜문',
    text: '청륜문의 목기가 숲을 깨운다. 나무의 정기가 흐른다.',
    regions: ['myeonghwa', 'baekseok', 'cheonryeong'],
    choices: [
      { label: '목기를 받는다', reward: { technique: 'mongnyeong', karma: 8 }, karma: 8 },
      { label: '감사한다', reward: { stones: 1500, karma: 5 }, karma: 5 }
    ]
  },
  {
    id: 'sect_yeongsi', title: '영시관의 통찰', tier: '희귀', sect: '영시관',
    text: '영시관의 관주가 모든 것을 꿰뚫어 본다. 진실이 드러난다.',
    regions: ['taeul', 'wolbit', 'jikwang'],
    choices: [
      { label: '통찰을 받는다', reward: { technique: 'yeongsigwan', karma: 12 }, karma: 12 },
      { label: '스스로 깨닫는다', reward: { dao: 30, karma: 6 }, karma: 6 }
    ]
  }
];
