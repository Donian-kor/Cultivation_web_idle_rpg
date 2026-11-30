import { REGIONS, MONSTER_NAMES } from './game.js?v=92';
import { TECHNIQUES, SPELLS } from './arts.js?v=92';
import { TREASURES } from './treasures.js?v=92';
import { ITEMS } from './items.js?v=92';
import { EVENTS } from '../features/events/data.js?v=92';

export async function loadContent() {
  // file:// 프로토콜에서는 fetch가 CORS로 실패하므로 소스 데이터를 그대로 사용합니다.
  if (location.protocol === 'file:') return false;
  try {
    const res = await fetch('./data/content.json', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json();
    if (Array.isArray(data.regions) && data.regions.length) {
      REGIONS.splice(0, REGIONS.length, ...data.regions);
    }
    if (Array.isArray(data.monsters) && data.monsters.length) {
      MONSTER_NAMES.splice(0, MONSTER_NAMES.length, ...data.monsters);
    }
    if (Array.isArray(data.events) && data.events.length) {
      EVENTS.splice(0, EVENTS.length, ...data.events);
    }
    if (Array.isArray(data.techniques) && data.techniques.length) {
      TECHNIQUES.splice(0, TECHNIQUES.length, ...data.techniques);
    }
    if (Array.isArray(data.spells) && data.spells.length) {
      SPELLS.splice(0, SPELLS.length, ...data.spells);
    }
    if (Array.isArray(data.treasures) && data.treasures.length) {
      TREASURES.splice(0, TREASURES.length, ...data.treasures);
    }
    if (Array.isArray(data.items) && data.items.length) {
      ITEMS.splice(0, ITEMS.length, ...data.items);
    }
    return true;
  } catch {
    return false;
  }
}
