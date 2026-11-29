import { activePlayer, addLog, markDirty } from '../../core/state.js?v=48';
import { techniqueById, spellsByIds, STRATEGIES, SPELLS } from '../../data/arts.js?v=48';
import { treasureById, TREASURES } from '../../data/treasures.js?v=48';
import { itemById, ITEMS } from '../../data/items.js?v=48';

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
  const sectTraining = player.sect === '청운문' ? 0.10 : player.sect === '무극문' ? 0.08 : player.sect === '청륜문' ? 0.10 : player.sect === '월화궁' ? 0.05 : player.sect === '진문당' ? 0.04 : 0;
  bonus += sectTraining;
  return bonus;
}

export function getTreasureLevel(player, id) {
  const owned = Array.isArray(player.treasures) ? player.treasures : [];
  const found = owned.find(t => t.id === id);
  return found ? (found.level || 0) : 0;
}

export function battleModifiers(player) {
  const empty = { damage: 1, defense: 1, evade: 0, hp: 1 };
  if (!player) return empty;
  const t = techniqueById(player.technique);
  const spells = spellsByIds(player.spells);
  const strategy = STRATEGIES.find(s => s.id === player.strategy) || STRATEGIES[0];
  const spellBonus = spells.reduce((sum, s) => sum + (s.coeff - 1), 0);
  const boons = player.boons || {};
  const known = new Set(['청운문','천검문','혈련교','태허궁','무극문','태황문','청륜문','영시관']);
  const sectBonus = known.has(player.sect) ? (player.sect === '천검문' ? 0.10 : player.sect === '혈련교' ? 0.05 : player.sect === '무극문' ? 0.03 : player.sect === '청륜문' ? 0.10 : player.sect === '영시관' ? 0.08 : 0) : 0;
  const tr = treasureById(player.treasureId);
  const treasureBonus = (tr.atkPct || 0) + getTreasureLevel(player, player.treasureId) * 0.05;
  return {
    damage: strategy.damage * (1 + spellBonus) * (1 + t.atk + treasureBonus + (boons.atk || 0) + sectBonus + (player.companion ? 0.08 : 0)),
    defense: strategy.defense + (t.def || 0) + (boons.def || 0) + (player.sect === '태허궁' ? 0.1 : 0) + (player.sect === '태황문' ? 0.08 : 0) + (player.sect === '진문당' ? 0.06 : 0),
    evade: t.evade + (player.sect === '태황문' ? 0.04 : 0) + (player.sect === '청륜문' ? 0.03 : 0) + (player.sect === '월화궁' ? 0.03 : 0),
    hp: 1 + t.hp + (player.sect === '혈련교' ? 0.1 : 0) + (player.sect === '진문당' ? 0.06 : 0),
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
  const level = getTreasureLevel(player, player.treasureId);
  return Math.round(150 * Math.pow(1.3, level));
}

export function upgradeTreasure(ctx) {
  const p = activePlayer();
  if (!p) return false;
  const cost = treasureCost(p);
  if (p.stones < cost) return false;
  p.stones -= cost;
  const owned = Array.isArray(p.treasures) ? p.treasures : [];
  const entry = owned.find(t => t.id === p.treasureId);
  if (entry) entry.level = (entry.level || 0) + 1;
  else owned.push({ id: p.treasureId, level: 1 });
  p.treasures = owned;
  p.treasureLevel = getTreasureLevel(p, p.treasureId);
  addLog(`법보 ${treasureById(p.treasureId).name}을 +${p.treasureLevel} 강화했다. (영석 -${cost})`, '아이템');
  ctx.save();
  markDirty();
  return true;
}

export function equipTreasure(ctx, id) {
  const p = activePlayer();
  const owned = Array.isArray(p.treasures) ? p.treasures : [];
  if (!p || !owned.some(t => t.id === id)) return false;
  p.treasureId = id;
  p.treasureLevel = getTreasureLevel(p, id);
  addLog(`법보를 ${treasureById(id).name}(으)로 바꾸었다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function useItem(ctx, id) {
  const p = activePlayer();
  const item = itemById(id);
  if (!p || !item || !item.use) return false;
  const inv = p.inventory || {};
  if ((inv[id] || 0) < 1) return false;
  inv[id] -= 1;
  p.inventory = inv;

  const u = item.use;
  if (u.hpPct) p.hp = Math.min(p.hpMax, p.hp + p.hpMax * u.hpPct);
  if (u.hpFull) p.hp = p.hpMax;
  if (u.spirit) p.spirit += u.spirit;
  if (u.mental) p.mentalPower = Math.min(100, p.mentalPower + u.mental);
  if (u.lifespanDays) p.lifespan += u.lifespanDays;
  if (u.dao) p.dao = (p.dao || 0) + u.dao;
  if (u.reagent) {
    p.reagents = p.reagents || {};
    p.reagents[u.reagent] = (p.reagents[u.reagent] || 0) + 1;
  }
  if (u.saengsaMinutes) {
    p.saengsaUntil = Math.max(p.saengsaUntil || 0, Date.now()) + u.saengsaMinutes * 60 * 1000;
  }
  if (u.aptitude) {
    const grades = ['하품', '중품', '상품', '천품'];
    const i = Math.max(0, grades.indexOf(p.aptitude));
    p.aptitude = grades[Math.min(grades.length - 1, i + 1)];
  }

  addLog(`${item.name}을(를) 사용했다.`, '아이템');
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

