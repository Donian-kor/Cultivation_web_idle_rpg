import { activePlayer, addLog, markDirty } from '../../core/state.js?v=40';
import { techniqueById, spellsByIds, STRATEGIES, SPELLS } from '../../data/arts.js?v=40';

export function trainingBonus(player) {
  if (!player) return 0;
  const t = techniqueById(player.technique);
  let bonus = 0;
  if ((player.method === '운기' && t.id === 'cheongun') || (player.method === '폐관' && t.id === 'taeheo')) {
    bonus = t.training;
  } else if (t.secret) {
    bonus = t.training || 0;
  } else if (t.id === 'hyeollyeon') {
    bonus = 0.05;
  }
  const cave = player.cave || {};
  bonus += (cave.영맥 || 0) * 0.05 + (cave.수련실 || 0) * 0.05;
  bonus += (player.boons && player.boons.spirit) || 0;
  bonus += ((player.daoPassive && player.daoPassive.training) || 0) * 0.01;
  return bonus;
}

export function battleModifiers(player) {
  const empty = { damage: 1, defense: 1, evade: 0, hp: 1 };
  if (!player) return empty;
  const t = techniqueById(player.technique);
  const spells = spellsByIds(player.spells);
  const strategy = STRATEGIES.find(s => s.id === player.strategy) || STRATEGIES[0];
  const spellBonus = spells.reduce((sum, s) => sum + (s.coeff - 1), 0);
  const boons = player.boons || {};
  const sectBonus = player.sect === '천검문' ? 0.10 : player.sect === '혈련교' ? 0.05 : 0;
  return {
    damage: strategy.damage * (1 + spellBonus) * (1 + t.atk + player.treasureLevel * 0.05 + (boons.atk || 0) + sectBonus + (player.companion ? 0.08 : 0)),
    defense: strategy.defense + (t.def || 0) + (boons.def || 0) + (player.sect === '태허궁' ? 0.1 : 0),
    evade: t.evade,
    hp: 1 + t.hp,
    resist: {
      ice: (player.sect === '청운문' ? 0.2 : 0) + (t.id === 'taeheo' ? 0.1 : 0),
      poison: t.id === 'taeheo' ? 0.3 : 0,
      bleed: player.sect === '혈련교' ? 0.2 : 0
    }
  };
}

export function setTechnique(ctx, id) {
  const p = activePlayer();
  if (!p || !techniqueById(id)) return false;
  const owned = Array.isArray(p.techniques) ? p.techniques : ['cheongun'];
  if (!owned.includes(id)) return false;
  p.technique = id;
  addLog(`공법을 ${techniqueById(id).name}(으)로 바꾸었다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function toggleSpell(ctx, id) {
  const p = activePlayer();
  if (!p || !SPELLS.some(s => s.id === id)) return false;
  const list = Array.isArray(p.spells) ? p.spells : [];
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1);
  else {
    if (list.length >= 2) return false;
    list.push(id);
  }
  p.spells = list;
  addLog(`법술 구성: ${list.length}개 장착.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function treasureCost(player) {
  return Math.round(150 * Math.pow(1.3, player.treasureLevel || 0));
}

export function upgradeTreasure(ctx) {
  const p = activePlayer();
  if (!p) return false;
  const cost = treasureCost(p);
  if (p.stones < cost) return false;
  p.stones -= cost;
  p.treasureLevel = (p.treasureLevel || 0) + 1;
  addLog(`법보를 +${p.treasureLevel}으로 강화했다. (영석 -${cost})`, '아이템');
  ctx.save();
  markDirty();
  return true;
}

export function setStrategy(ctx, id) {
  const p = activePlayer();
  if (!p || !STRATEGIES.some(s => s.id === id)) return false;
  p.strategy = id;
  addLog(`전투 전략을 ${id}(으)로 바꾸었다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

