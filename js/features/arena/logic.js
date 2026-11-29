import { activePlayer, addLog, markDirty } from '../../core/state.js?v=18';
import { realmById } from '../../data/game.js?v=18';
import { battleModifiers } from '../growth/logic.js?v=18';
import { next as random } from '../../core/rng.js?v=18';

export const OPPONENTS = [
  { id: 'cheongpung', name: '청풍자', realm: 'yeongi', stage: 9 },
  { id: 'hyeollyeon', name: '혈련 귀', realm: 'chugi', stage: 10 },
  { id: 'taeheo', name: '태허 수사', realm: 'gyeoldan', stage: 12 }
];

export function challenge(ctx, id) {
  const p = activePlayer();
  const opp = OPPONENTS.find(o => o.id === id);
  if (!p || !opp) return null;
  const realm = realmById(opp.realm);
  const enemyHp = realm.initialHP * 1.2;
  const mod = battleModifiers(p);
  const playerDps = p.atk * mod.damage * (1 / Math.max(0.1, p.atkSpeed));
  const enemyDps = realm.initialHP / 10 / 10;
  const playerPower = playerDps * 12;
  const enemyPower = enemyDps * 12;
  const winRate = Math.max(0.05, Math.min(0.95, playerPower / (playerPower + enemyPower)));
  const win = random() < winRate;

  p.arenaRecord = p.arenaRecord || { win: 0, loss: 0 };
  if (win) {
    const reward = 200 + realm.initialHP;
    p.stones += reward;
    p.fame = (p.fame || 0) + 2;
    p.arenaRecord.win += 1;
    addLog(`비무에서 ${opp.name}을(를) 이겼다. 영석 +${reward}, 명성 +2`, '전투');
  } else {
    p.arenaRecord.loss += 1;
    addLog(`비무에서 ${opp.name}에게 패했다.`, '전투');
  }
  ctx.save();
  markDirty();
  return { win, winRate: Math.round(winRate * 100) };
}
