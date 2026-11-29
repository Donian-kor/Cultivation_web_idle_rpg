import { esc } from '../../ui/components.js?v=50';
import { activePlayer } from '../../core/state.js?v=50';
import { TECHNIQUES, SPELLS, STRATEGIES } from '../../data/arts.js?v=50';
import { TREASURES, treasureById } from '../../data/treasures.js?v=50';
import { ITEMS } from '../../data/items.js?v=50';
import { treasureCost, getTreasureLevel } from './logic.js?v=50';

export function renderArts(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  return `<h2>공법</h2>
    <p class="muted">공법은 수련 효율과 전투 스탯에 영향을 줍니다. 하나만 장착할 수 있습니다.</p>
    ${TECHNIQUES.map(t => {
      const owned = (p.techniques || ['cheongun']).includes(t.id);
      return `<div class="card" style="${owned ? '' : 'opacity:.45'}">
        <div class="row" style="justify-content:space-between"><strong class="art-name">${t.rarity === '전설' ? '✦ ' : ''}${t.name}</strong>
        <span class="muted">${esc(t.element)} · ${esc(t.rarity)} · ${p.technique === t.id ? '장착 중' : owned ? '보유' : '미획득'}</span></div>
        <p class="muted">${esc(t.desc)}</p>
        <button class="btn ${p.technique === t.id ? 'primary' : ''}" data-action="equip-art" data-id="${t.id}" ${!owned || p.technique === t.id ? 'disabled' : ''}>${owned ? '장착한다' : '기연에서 획득'}</button>
      </div>`;
    }).join('')}`;
}

export function renderSkills(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const equipped = Array.isArray(p.spells) ? p.spells : [];
  return `<h2>법술 · 신통</h2>
    <p class="muted">최대 2개까지 장착됩니다. 자동 전투에서 피해 계수로 적용됩니다. (${equipped.length}/2)</p>
    ${SPELLS.map(s => `<div class="card">
      <div class="row" style="justify-content:space-between"><strong class="art-name">${s.name}</strong><span class="muted">${esc(s.element)} · ${esc(s.rarity)} · 계수 ${s.coeff} · 영력 ${s.cost} · ${s.cooldown}초</span></div>
      <p class="muted">${esc(s.desc)}</p>
      <button class="btn ${equipped.includes(s.id) ? 'primary' : ''}" data-action="toggle-spell" data-id="${s.id}" ${!equipped.includes(s.id) && equipped.length >= 2 ? 'disabled' : ''}>
        ${equipped.includes(s.id) ? '해제한다' : '장착한다'}
      </button>
    </div>`).join('')}
    <h3>전투 전략</h3>
    <div class="row">${STRATEGIES.map(s => `<button class="btn ${p.strategy === s.id ? 'primary' : ''}" data-action="strategy" data-id="${s.id}">${s.id}</button>`).join('')}</div>
    <p class="muted">${esc(STRATEGIES.find(s => s.id === p.strategy).desc)}</p>`;
}

export function renderTreasure(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const owned = Array.isArray(p.treasures) ? p.treasures : [];
  const equipped = treasureById(p.treasureId);
  const level = getTreasureLevel(p, p.treasureId);
  const cost = treasureCost(p);
  const inv = p.inventory || {};

  return `<h2>법보 · 아이템</h2>
  <div class="card">
    <h3>장착 중</h3>
    <p>${esc(equipped.name)} <span class="gold">+${level}</span> · 공격 +${Math.round((equipped.atkPct + level * 0.05) * 100)}%</p>
    <p class="muted">${esc(equipped.desc)}</p>
    <button class="btn primary" data-action="upgrade-treasure" ${p.stones < cost ? 'disabled' : ''}>강화 (영석 ${cost})</button>
    <p class="muted">보유 영석 ${Math.round(p.stones)}</p>
  </div>
  <div class="card">
    <h3>법보 16종</h3>
    ${TREASURES.map(t => {
      const own = owned.find(o => o.id === t.id);
      return `<div class="card" style="${own ? '' : 'opacity:.45'}">
        <div class="row" style="justify-content:space-between"><strong>${esc(t.name)}</strong><span class="muted">${esc(t.family)} · ${esc(t.rarity)} · ${own ? '+' + (own.level || 0) : '미보유'}</span></div>
        <p class="muted">${esc(t.desc)} · 공격 +${Math.round(t.atkPct * 100)}%</p>
        <button class="btn ${p.treasureId === t.id ? 'primary' : ''}" data-action="equip-treasure" data-id="${t.id}" ${!own || p.treasureId === t.id ? 'disabled' : ''}>${p.treasureId === t.id ? '장착 중' : own ? '장착' : '미보유'}</button>
      </div>`;
    }).join('')}
  </div>
  <div class="card">
    <h3>아이템 24종</h3>
    ${ITEMS.map(it => {
      const count = inv[it.id] || 0;
      return `<div class="statline" style="${count ? '' : 'opacity:.5'}"><span>${esc(it.name)} <span class="muted">×${count}</span></span>
        <span class="muted">${esc(it.category)} · ${esc(it.rarity)}</span>
        ${it.use ? `<button class="btn" data-action="use-item" data-id="${it.id}" ${count < 1 ? 'disabled' : ''}>사용</button>` : '<span class="muted">재료</span>'}
      </div>`;
    }).join('')}
  </div>`;
}

