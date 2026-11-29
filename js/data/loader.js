import { REGIONS, MONSTER_NAMES } from './game.js?v=42';
import { TECHNIQUES, SPELLS } from './arts.js?v=42';
import { EVENTS } from '../features/events/data.js?v=42';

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
    if (Array.isArray(data.techniques) && data.techniques.length) {
      TECHNIQUES.splice(0, TECHNIQUES.length, ...data.techniques);
    }
    if (Array.isArray(data.spells) && data.spells.length) {
      SPELLS.splice(0, SPELLS.length, ...data.spells);
    }
    return true;
  } catch {
    return false;
  }
}
