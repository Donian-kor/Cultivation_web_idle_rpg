// 인연 NPC 12명. 새 NPC는 배열에 추가만 하면 인연 화면·기연에 반영됩니다.
export const NPCS = [
  { id: 'hyeonam', name: '현암 진인', title: '청운문의 스승', desc: '첫 수련을 안내한 노인. 말수는 적지만 통찰이 깊다.', regions: ['cheongun', 'giyeon'] },
  { id: 'cheongpung', name: '청풍자', title: '검루의 낭인', desc: '바람처럼 나타났다 사라지는 검객. 은혜를 잊지 않는다.', regions: ['muyeong', 'geomnu'] },
  { id: 'taeheo', name: '태허 노인', title: '유적의 관리자', desc: '고대 유적을 지키는 노인. 봉인에 대해 잘 안다.', regions: ['taeheo', 'cheongmyeong'] },
  { id: 'hyeollyeon', name: '혈련 사', title: '폐허의 생존자', desc: '혈련교의 폐허에서 살아남은 자. 복수와 속죄 사이에 있다.', regions: ['hyeollyeon', 'jeokyeon'] },
  { id: 'nakpil', name: '낙필 낭자', title: '원림의 주인', desc: '낙필원의 요정. 붓끝으로 운명을 고쳐 쓴다.', regions: ['nakpil'] },
  { id: 'geomnu', name: '검루 주인', title: '검루의 관측자', desc: '검루에서 모든 비무를 지켜본다. 승패를 기록한다.', regions: ['geomnu', 'muyeong'] },
  { id: 'wolha', name: '월하 선녀', title: '달빛의 안내자', desc: '달이 뜰 때만 나타나 선기를 나눠준다.', regions: ['handam', 'cheongmyeong'] },
  { id: 'manri', name: '만리 객', title: '안개를 걷는 자', desc: '만리무를 가로지르는 방랑자. 길을 잃은 자를 돕는다.', regions: ['manri'] },
  { id: 'dosim', name: '도심 문주', title: '문의 수호자', desc: '도심의 문을 지키는 자. 마지막 관문을 넘는 자를 시험한다.', regions: ['dosim', 'seonhapji'] },
  { id: 'seonhap', name: '선협 노인', title: '선협지의 은인', desc: '선협지에서 만난 노인. 예전 생의 인연을 기억한다.', regions: ['seonhapji', 'hwashin'] },
  { id: 'cheonan', name: '천안 도사', title: '천안을 연 자', desc: '천안술로 모든 것을 꿰뚫어 본다. 진실을 말한다.', regions: ['hwashin', 'taeul'] },
  { id: 'myeong', name: '무명 검수', title: '이름을 버린 자', desc: '이름을 버리고 검만 남은 자. 강함의 끝을 보여준다.', regions: ['daera', 'taeul', 'dojo'] }
];

export function npcById(id) {
  return NPCS.find(n => n.id === id) || NPCS[0];
}