import { REALMS } from '../../data/game.js?v=49';

const ALWAYS = ['train', 'daily', 'logbook', 'graph', 'share', 'lab', 'verify', 'settings', 'select'];

export function isUnlocked(player, screen) {
  if (!player) return screen === 'select';
  if (ALWAYS.includes(screen)) return true;
  const stage = Math.max(player.maxStage || 1, player.realmStage || 1);
  const realmIndex = REALMS.findIndex(r => r.id === player.realm);
  switch (screen) {
    case 'battle': return stage >= 2 || realmIndex >= 1;
    case 'region': return stage >= 2;
    case 'arts': return stage >= 3;
    case 'break': return stage >= 5;
    case 'skills': return stage >= 4;
    case 'treasure': return stage >= 5;
    case 'cave': return stage >= 6;
    case 'relic': return realmIndex >= 2;
    case 'codex': return stage >= 4;
    case 'sect': return (player.fame || 0) >= 5;
    case 'arena': return (player.fame || 0) >= 5;
    case 'bond': return stage >= 8 || (player.reincarnationCount || 0) >= 1;
    default: return true;
  }
}
