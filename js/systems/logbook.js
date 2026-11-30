// 수련 기록 — 생(生)별로 남기는 영구 일지

import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';

const PLACES = ['청석촌', '무명산기슭', '안개골짜기', '진흙늪', '죽림비경', '폭포수렴', '설원', '선궁', '화산'];
const EVENTS = ['오래된 동굴', '달빛', '검은 안개', '봉인된 상자', '낡은 서적', '다친 수련자', '천둥', '선기'];
const PEOPLE = ['청풍자', '태허 노인', '낙필 낭자', '월하 선녀', '현암 진인', '만리 객', '무명 검수'];
const ITEMS = ['응축단', '정화령', '원만단', '법보 조각', '영수 정수', '선기 결정'];

const TEMPLATES = [
  '[장소]에서 [사건]을 만났다.',
  '[사건]은 [장소]에서 나를 기다렸다.',
  '[수련자]이 [장소]에 이름을 남겼다.',
  '[장소]의 [사건]을 지나 [기연]을 얻었다.',
  '[수련자]와 [장소]에서 말을 나눴다.',
  '[기연] 하나가 [장소]에 묻혀 있었다.',
  '[사건]이 스친 뒤 [장소]의 공기가 달라졌다.',
  '[장소]에서 [수련자]를 다시 마주쳤다.',
];

function particle(word) {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return '으로';
  return (last - 0xac00) % 28 === 0 ? '로' : '으로';
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function record(state, key, text) {
  const life = state.player.reincarnations || 0;
  if (state.logbook.entries.some((e) => e.key === key && e.life === life)) return false;
  state.logbook.entries.unshift({ key, life, text, at: Date.now() });
  state.logbook.entries = state.logbook.entries.slice(0, 200);
  return true;
}

export function story(state) {
  const tpl = pick(TEMPLATES);
  const event = pick(EVENTS);
  const text = tpl
    .replace('[장소]', pick(PLACES))
    .replace('[사건]으로', event + particle(event))
    .replace('[사건]', event)
    .replace('[수련자]', pick(PEOPLE))
    .replace('[기연]', pick(ITEMS));
  return record(state, `story-${Date.now()}`, text);
}

export function groupedEntries(state) {
  const groups = new Map();
  for (const entry of state.logbook.entries) {
    if (!groups.has(entry.life)) groups.set(entry.life, []);
    groups.get(entry.life).push(entry);
  }
  return [...groups.entries()].sort((a, b) => b[0] - a[0]);
}

export function recordMilestones(state) {
  const p = state.player;
  record(state, `first-${p.reincarnations}`, '선로에 첫 발을 디뎠다.');
  if (p.realm >= 1) record(state, `realm1-${p.reincarnations}`, '경지 돌파 — 축기의 문을 열었다.');
  if (state.stats.bossKills >= 1) record(state, `boss1-${p.reincarnations}`, '첫 보스를 토벌했다.');
}

export function notifyRecord(state, text) {
  pushLog('system', text);
  hooks.renderStats();
}
