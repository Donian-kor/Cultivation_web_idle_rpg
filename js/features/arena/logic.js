import { activePlayer, addLog, markDirty } from '../../core/state.js?v=42';
import { realmById, stageHP } from '../../data/game.js?v=42';
import { battleModifiers } from '../growth/logic.js?v=42';
import { next as random } from '../../core/rng.js?v=42';

export const OPPONENTS = [
  { id: 'cheongpung', name: '청풍자', realm: 'yeongi', stage: 9, fame: 0 },
  { id: 'hyeollyeon', name: '혈련 귀', realm: 'chugi', stage: 10, fame: 10 },
  { id: 'taeheo', name: '태허 수사', realm: 'gyeoldan', stage: 12, fame: 25 }
];

function opponentStats(opp) {
  const realm = realmById(opp.realm);
  const hp = stageHP(realm, opp.stage);
  return {
    realm, hp,
    atk: Math.round(hp / 10 * 100) / 100,
    def: Math.round(hp / 100 * 100) / 100
  };
}

function calcRate(p, opp) {
  const mod = battleModifiers(p);
  const e = opponentStats(opp);

  const playerDps = p.atk * mod.damage * (p.atkSpeed || 1) * 100 / (100 + e.def);
  const enemyDps = e.atk * 100 / (100 + p.def * mod.defense);

  const playerTtk = e.hp / Math.max(0.01, playerDps);
  const enemyTtk = Math.max(1, p.hpMax) / Math.max(0.01, enemyDps);
  const rate = enemyTtk / (playerTtk + enemyTtk);

  return Math.max(0.02, Math.min(0.98, rate));
}

export function predict(ctx, id) {
  const p = activePlayer();
  const opp = OPPONENTS.find(o => o.id === id);
  if (!p || !opp) return null;
  const e = opponentStats(opp);
  return {
    name: opp.name,
    realmName: e.realm.name,
    stage: opp.stage,
    hp: Math.round(e.hp),
    atk: e.atk,
    def: e.def,
    fame: opp.fame,
    locked: (p.fame || 0) < opp.fame,
    winRate: Math.round(calcRate(p, opp) * 100)
  };
}

export function challenge(ctx, id) {
  const p = activePlayer();
  const opp = OPPONENTS.find(o => o.id === id);
  if (!p || !opp) return null;
  if ((p.fame || 0) < opp.fame) return null;

  const winRate = calcRate(p, opp);
  const win = random() < winRate;
  const e = opponentStats(opp);

  p.arenaRecord = p.arenaRecord || { win: 0, loss: 0 };
  if (win) {
    const reward = 200 + Math.round(e.hp);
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

