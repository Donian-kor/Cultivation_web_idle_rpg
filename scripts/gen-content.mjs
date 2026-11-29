import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const base = path.join(root, 'js') + path.sep;

const G = await import('file:///' + path.join(root, 'js', 'data', 'game.js').replace(/\\/g, '/'));
const A = await import('file:///' + path.join(root, 'js', 'data', 'arts.js').replace(/\\/g, '/'));
const T = await import('file:///' + path.join(root, 'js', 'data', 'treasures.js').replace(/\\/g, '/'));
const I = await import('file:///' + path.join(root, 'js', 'data', 'items.js').replace(/\\/g, '/'));
const E = await import('file:///' + path.join(root, 'js', 'features', 'events', 'data.js').replace(/\\/g, '/'));

const out = {
  regions: G.REGIONS,
  monsters: G.MONSTER_NAMES,
  events: E.EVENTS,
  techniques: A.TECHNIQUES,
  spells: A.SPELLS,
  treasures: T.TREASURES,
  items: I.ITEMS
};
const dest = path.join(root, 'data', 'content.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 2), 'utf8');
console.log('regions', out.regions.length, 'events', out.events.length, 'techniques', out.techniques.length, 'spells', out.spells.length, 'treasures', out.treasures.length, 'items', out.items.length);