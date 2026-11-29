import { REGIONS, MONSTER_NAMES } from './game.js?v=37';
import { EVENTS } from '../features/events/logic.js?v=37';

export async function loadContent() {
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
    return true;
  } catch {
    return false;
  }
}