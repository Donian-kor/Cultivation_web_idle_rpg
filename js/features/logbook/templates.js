// 서사 기록 템플릿 40종. [장소]·[사건]·[수련자]·[기연] 변수 슬롯으로 조합해 로그북 문장을 만듭니다.
// 슬롯은 buildStory에서 치환되며, 조사(으)로는 particle() 헬퍼로 받침 여부에 맞게 처리합니다.
export const LOG_TEMPLATES = [
  { id: 'l01', text: '[장소]에서 [사건]을(를) 만났다.' },
  { id: 'l02', text: '[장소]의 [사건]이(가) 나를 시험했다.' },
  { id: 'l03', text: '오늘 [장소]에서 [사건]을(를) 보았다.' },
  { id: 'l04', text: '[장소]에 [사건]이(가) 남아 있었다.' },
  { id: 'l05', text: '스승이 [사건]에 대해 말했다.' },
  { id: 'l06', text: '[장소]에서 [사건]을(를) 해결했다.' },
  { id: 'l07', text: '오래된 [사건]이(가) [장소]에 잠들어 있었다.' },
  { id: 'l08', text: '[장소]의 [사건]은(는) 아직 끝나지 않았다.' },
  { id: 'l09', text: '[사건]을(를) 보며 수련의 뜻을 새겼다.' },
  { id: 'l10', text: '오늘의 깨달음: [사건].' },

  { id: 'l11', text: '[장소]에서 [수련자]을(를) 만났다.' },
  { id: 'l12', text: '[수련자]이(가) [사건]을(를) 물었다.' },
  { id: 'l13', text: '[장소]의 [수련자]과(와) 길이 갈렸다.' },
  { id: 'l14', text: '[수련자]은(는) [사건]을(를) 알고 있었다.' },
  { id: 'l15', text: '[수련자]이(가) [장소]에서 기다리고 있었다.' },

  { id: 'l16', text: '[장소]에서 [기연]을(를) 얻었다.' },
  { id: 'l17', text: '[기연]이(가) [장소]에 숨어 있었다.' },
  { id: 'l18', text: '운이 [장소]에서 [기연]으로 이어졌다.' },
  { id: 'l19', text: '[장소]의 [기연]은(는) 값졌다.' },
  { id: 'l20', text: '오늘 [기연]을(를) 얻고 인과가 흔들렸다.' },

  { id: 'l21', text: '[장소]에서 [사건으로] 수련이 깊어졌다.' },
  { id: 'l22', text: '[장소]에서 [사건]을(를) 겪고 경지가 흔들렸다.' },
  { id: 'l23', text: '[사건]이(가) 수련의 병목을 열었다.' },
  { id: 'l24', text: '[장소]에서 [사건으로] 영력이 고였다.' },
  { id: 'l25', text: '[사건]을(를) 통해 공법이 한 층 깊어졌다.' },

  { id: 'l26', text: '[장소]에서 [사건]을(를) 시작했다.' },
  { id: 'l27', text: '[장소]의 [사건]이(가) 나를 기다렸다.' },
  { id: 'l28', text: '[사건]은(는) [장소]에서 시작되었다.' },
  { id: 'l29', text: '오늘부터 [장소]에서 [사건]을(를) 한다.' },
  { id: 'l30', text: '[장소]에서 [사건]의 첫발을 뗐다.' },

  { id: 'l31', text: '[장소]에서 [사건]을(를) 마쳤다.' },
  { id: 'l32', text: '[사건]이(가) [장소]에서 끝났다.' },
  { id: 'l33', text: '[장소]의 [사건]은(는) 이제 추억이 되었다.' },
  { id: 'l34', text: '[장소]에서 [사건]을(를) 정리했다.' },
  { id: 'l35', text: '[사건]을(를) 마치고 [장소]을(를) 떠났다.' },

  { id: 'l36', text: '[장소]에서 [사건]이(가) 나를 바꾸었다.' },
  { id: 'l37', text: '[사건]을(를) 겪고 나는 조금 달라졌다.' },
  { id: 'l38', text: '[장소]의 [사건]은(는) 내 도행에 남았다.' },
  { id: 'l39', text: '[장소]에서 [사건]을(를) 보며 장생을 생각했다.' },
  { id: 'l40', text: '[사건]은(는) [장소]에서 나를 기다린다.' }
];

export const LOG_PLACES = ['청운산 기슭', '기연동부', '무영 필드', '혈련 폐허', '태허 유적', '선협지', '낙필원', '검루 유적', '한담 연못', '만리무', '도심의 문', '천운의 탑', '황금 사막'];
export const LOG_EVENTS = ['오래된 동굴', '달빛', '검은 안개', '봉인된 상자', '낡은 서적', '다친 수련자', '도심의 울림', '청풍검결', '천둥', '붉은 안개', '선기', '혈련단 향기'];
export const LOG_NPCS = ['청풍자', '태허 노인', '낙필 낭자', '검루 주인', '월하 선녀', '현암 진인', '혈련 사', '만리 객', '도심 문주', '선협 노인', '천안 도사', '무명 검수'];
export const LOG_ITEMS = ['응축단', '정화령', '청풍검결', '선기', '법보 조각', '영수 정수', '선기 결정', '혈련단'];

// 조사 헬퍼: 받침 유무에 따라 '으로/로'를 선택합니다.
export function particle(word, type = '으로') {
  if (!word) return type === '으로' ? '으로' : type;
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return type === '으로' ? '으로' : type;
  const jong = (last - 0xac00) % 28;
  if (type === '으로') return jong === 0 || jong === 8 ? '로' : '으로';
  return type;
}

export function buildStory(templateId, rng) {
  const tpl = LOG_TEMPLATES.find(t => t.id === templateId) || LOG_TEMPLATES[0];
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const place = pick(LOG_PLACES);
  const event = pick(LOG_EVENTS);
  const npc = pick(LOG_NPCS);
  const item = pick(LOG_ITEMS);
  return tpl.text
    .replace('[장소]', place)
    .replace('[사건으로]', event + particle(event))
    .replace('[사건]', event)
    .replace('[수련자]', npc)
    .replace('[기연]', item);
}