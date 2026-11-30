import { esc } from '../../ui/components.js?v=79';
import { activePlayer } from '../../core/state.js?v=79';
import { TECHNIQUES, SPELLS, STRATEGIES } from '../../data/arts.js?v=79';
import { TREASURES, treasureById } from '../../data/treasures.js?v=79';
import { ITEMS } from '../../data/items.js?v=79';
import { treasureCost, getTreasureLevel } from './logic.js?v=79';
import { ART_EFFECTS, TREASURE_ICONS, ITEM_ICONS } from '../../data/assetMaps.js?v=79';

const GLYPH = {
  불: '火', 화: '火', 수: '水', 빙: '氷', 풍: '風', 바람: '風', 금: '金', 토: '土', 땅: '土', 목: '木', 나무: '木', 뇌: '雷', 혈: '血'
};

function glyph(name, element) {
  return GLYPH[element] || GLYPH[name[0]] || name[0] || '✦';
}

function slot({ id, name, rarity, glyphText, badge, tip, action, equipped, locked, extraClass, image }) {
  return `<button type="button" class="inv-slot ${equipped ? 'equipped' : ''} ${locked ? 'locked' : ''} ${extraClass || ''}"
    data-rarity="${esc(rarity || '일반')}"
    data-action="${action}" data-id="${esc(id)}"
    data-tip="${esc(tip)}" ${locked ? 'disabled' : ''}>
    ${badge ? `<span class="badge">${esc(badge)}</span>` : ''}
    ${image ? `<img class="slot-img" src="${esc(image)}" alt="">` : `<span class="glyph">${esc(glyphText)}</span>`}
    <span class="name">${esc(name)}</span>
  </button>`;
}

export function renderArts(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const owned = p.techniques || ['cheongun'];
  const slots = TECHNIQUES.map(t => {
    const has = owned.includes(t.id);
    const equipped = p.technique === t.id;
    const tip = `${t.name} · ${t.rarity} · ${t.element}\n${t.desc}\n수련 +${Math.round((t.training || 0) * 100)}% · 공격 +${Math.round((t.atk || 0) * 100)}% · 방어 +${Math.round((t.def || 0) * 100)}%\n${has ? '클릭해서 장착' : '기연에서 획득 가능'}`;
    return slot({ id: t.id, name: t.name, rarity: t.rarity, glyphText: glyph(t.name, t.element), image: ART_EFFECTS[t.name], badge: equipped ? '장착' : has ? '보유' : '미획득', tip, action: 'equip-art', equipped, locked: !has });
  }).join('');

  return `<h2>공법</h2>
    <p class="muted">공법은 수련 효율과 전투 스탯에 영향을 줍니다. 하나만 장착할 수 있습니다. 슬롯에 마우스를 올리면 상세 정보가 나옵니다.</p>
    <div class="inv-legend"><span><i style="background:var(--cyan)"></i>장착 중</span><span><i style="background:#b98cf0"></i>희귀</span><span><i style="background:var(--gold)"></i>전설</span><span>흐리게 = 미획득</span></div>
    <div class="inv-grid">${slots}</div>`;
}

export function renderSkills(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const equipped = Array.isArray(p.spells) ? p.spells : [];
  const slots = SPELLS.map(s => {
    const on = equipped.includes(s.id);
    const full = !on && equipped.length >= 2;
    const tip = `${s.name} · ${s.rarity} · ${s.element}\n${s.desc}\n계수 ×${s.coeff} · 영력 ${s.cost} · 재사용 ${s.cooldown}초\n${on ? '클릭해서 해제' : full ? '장착 칸이 가득 찼습니다' : '클릭해서 장착'}`;
    return slot({ id: s.id, name: s.name, rarity: s.rarity, glyphText: glyph(s.name, s.element), image: ART_EFFECTS[s.name], badge: on ? '장착' : '', tip, action: 'toggle-spell', equipped: on, locked: full });
  }).join('');

  return `<h2>법술 · 신통</h2>
    <p class="muted">최대 2개까지 장착됩니다. (${equipped.length}/2) 슬롯에 마우스를 올리면 상세 정보가 나옵니다.</p>
    <div class="inv-grid">${slots}</div>
    <h3>전투 전략</h3>
    <div class="row">${STRATEGIES.map(s => `<button class="btn ${p.strategy === s.id ? 'primary' : ''}" data-action="strategy" data-id="${esc(s.id)}">${esc(s.id)}</button>`).join('')}</div>
    <p class="muted">${esc((STRATEGIES.find(s => s.id === p.strategy) || STRATEGIES[0]).desc)}</p>`;
}

export function renderTreasure(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const owned = Array.isArray(p.treasures) ? p.treasures : [];
  const equipped = treasureById(p.treasureId);
  const level = getTreasureLevel(p, p.treasureId);
  const cost = treasureCost(p);
  const inv = p.inventory || {};

  const slots = TREASURES.map(t => {
    const own = owned.find(o => o.id === t.id);
    const on = p.treasureId === t.id;
    const tip = `${t.name} · ${t.family} · ${t.rarity} · 티어 ${t.tier}\n${t.desc}\n기본 공격 +${Math.round((t.atkPct || 0) * 100)}% · 강화 +${Math.round(((own && own.level) || 0) * 5)}%\n${own ? '클릭해서 장착' : '아직 획득하지 못했다'}`;
    return slot({ id: t.id, name: t.name, rarity: t.rarity, glyphText: glyph(t.name, t.family), image: TREASURE_ICONS[t.name], badge: on ? '장착' : own ? '+' + (own.level || 0) : '미획득', tip, action: 'equip-treasure', equipped: on, locked: !own });
  }).join('');

  const itemSlots = ITEMS.map(it => {
    const count = inv[it.id] || 0;
    const tip = `${it.name} · ${it.category} · ${it.rarity}\n${it.desc || ''}\n보유 ${count}개${it.use ? '\n클릭해서 사용' : '\n재료'}`;
    return slot({ id: it.id, name: it.name, rarity: it.rarity, glyphText: glyph(it.name, it.category), image: ITEM_ICONS[it.name], badge: '×' + count, tip, action: it.use ? 'use-item' : 'none', locked: !it.use || count < 1, extraClass: count ? '' : 'locked' });
  }).join('');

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
    <div class="inv-grid">${slots}</div>
  </div>
  <div class="card">
    <h3>아이템 24종</h3>
    <div class="inv-grid">${itemSlots}</div>
  </div>`;
}
