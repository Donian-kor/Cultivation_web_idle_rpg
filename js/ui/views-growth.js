// 공법 · 법술 · 법보 화면

import { GONGFA, SPELLS, SPELL_TYPES, SPELL_MAX_LEVEL, SPELL_EQUIP_MAX, equippedSpells } from '../data/techniques.js';
import { ELEMENTS } from '../data/realms.js';
import { RARITIES, SLOTS, PILLS, itemSellPrice, enhanceCost, itemStatsTotal, itemImageFile, itemSpan, inventoryCellsUsed, itemCells } from '../data/items.js';
import { inventoryCap, inventoryUnlockedPages, INVENTORY_PAGE_SIZE, INVENTORY_MAX_PAGES, shopInfo, SHOP_DAILY_STOCK } from '../systems/economy.js';
import { fmt, pct } from '../core/util.js';

let selectedUid = null;
let invPage = 0;

/* ── 공법 ────────────────────────────────────────── */

export function gongfaCost(state, gongfa) {
  const lv = state.player.gongfa.levels[gongfa.id] || 0;
  return Math.round(gongfa.baseCost * Math.pow(gongfa.growth, lv) * Math.pow(1.9, state.player.realm));
}

// 공법·법술 이미지 경로 — 이미지 제작 지시서(§13)의 파일명 규칙. ID는 소문자로 통일한다(cheonGi → cheongi).
const techImage = (kind, id) => `img/technique/${kind}_${id.toLowerCase()}.png`;

// 이미지 칸 — 원본(512×512)을 정사각형으로 축소해 담는다. 이미지가 없으면 글자 인장이 대신 보인다.
function techThumb(kind, id, glyph) {
  return `<div class="tech-thumb">
    <span class="tech-glyph" hidden>${glyph}</span>
    <img src="${techImage(kind, id)}" alt="" loading="lazy" onerror="this.previousElementSibling.hidden=false;this.remove()" />
  </div>`;
}

// 통합 수행 화면 — 공법·법술·법보를 한 메뉴의 세 탭으로 보여준다.
const GROWTH_TABS = [
  { id: 'gongfa', name: '공법', hanja: '功法' },
  { id: 'spells', name: '법술', hanja: '法術' },
  { id: 'artifacts', name: '법보', hanja: '法寶' },
];
let growthTab = 'gongfa';
let selectedTech = { kind: 'gongfa', id: null }; // 좌측 목록에서 고른 공법·법술

export function setGrowthTab(tab) {
  if (GROWTH_TABS.some((t) => t.id === tab)) growthTab = tab;
}

export function selectTech(kind, id) {
  if (kind !== 'gongfa' && kind !== 'spells') return;
  selectedTech = { kind, id: id || null };
}

/* ── 법술 ────────────────────────────────────────── */

export function spellCost(state, spell) {
  const lv = state.player.spells.levels[spell.id] || 0;
  const base = lv === 0 ? 150 : 150 * Math.pow(1.55, lv);
  return Math.round(base * Math.pow(1.9, state.player.realm));
}

export function spellUnlocked(state, spell) {
  const { realm, star } = state.player;
  if (realm > spell.unlockRealm) return true;
  if (realm < spell.unlockRealm) return false;
  return star >= spell.unlockStar;
}

function spellGrid(state) {
  const p = state.player;
  const equippedIds = equippedSpells(state).map((s) => s.id);
  const cards = SPELLS.map((s) => {
    const lv = p.spells.levels[s.id] || 0;
    const maxed = lv >= SPELL_MAX_LEVEL;
    const unlocked = spellUnlocked(state, s);
    const lvMul = lv > 0 ? 1 + 0.12 * (lv - 1) : 1;
    const el = ELEMENTS[s.element];
    const isEquipped = lv > 0 && equippedIds.includes(s.id);
    const isSel = selectedTech.kind === 'spells' && selectedTech.id === s.id;

    return `<div class="spell-card ${unlocked ? '' : 'is-locked'} ${isEquipped ? 'is-equipped' : ''} ${isSel ? 'is-selected' : ''}"
      style="--el-color:${el.color}" data-action="select-tech" data-kind="spells" data-id="${s.id}" role="button" tabindex="0">
      ${techThumb('spell', s.id, '術')}
      <div class="spell-head">
        <span class="nm">${s.name}</span>
        <span class="hj">${s.hanja}</span>
        <span class="chip is-element" style="--el-color:${el.color}">${s.element}</span>
        ${lv > 0 ? `<span class="chip is-jade">${lv}단${maxed ? ' · 완성' : ''}</span>` : ''}
        ${isEquipped ? '<span class="chip is-cinnabar">장착</span>' : ''}
        ${!unlocked ? `<span class="chip">${s.unlockRealm + 1}경지 ${s.unlockStar}성 해금</span>` : ''}
      </div>
      <p class="spell-desc">${s.desc}</p>
      <div class="spell-stats">
        <span>${SPELL_TYPES[s.type]}</span>
        <span>기 ${s.qi}</span>
        <span>쿨 ${s.cd}초</span>
        ${lv > 0 ? `<span>위력 ×${lvMul.toFixed(2)}</span>` : ''}
      </div>
    </div>`;
  }).join('');
  return `<div class="spell-grid growth-scroll">${cards}</div>`;
}

function spellDetail(state) {
  const p = state.player;
  const s = SPELLS.find((x) => x.id === selectedTech.id);
  if (!s) return '<div class="empty">좌측에서 법술을 고르면 자세한 정보가 열린다.</div>';
  const lv = p.spells.levels[s.id] || 0;
  const maxed = lv >= SPELL_MAX_LEVEL;
  const unlocked = spellUnlocked(state, s);
  const cost = spellCost(state, s);
  const affordable = p.stones >= cost;
  const lvMul = lv > 0 ? 1 + 0.12 * (lv - 1) : 1;
  const el = ELEMENTS[s.element];
  const equippedIds = equippedSpells(state).map((x) => x.id);
  const isEquipped = lv > 0 && equippedIds.includes(s.id);
  const equipFull = equippedIds.length >= SPELL_EQUIP_MAX;

  const action = !unlocked
    ? `<button class="btn btn-sm" type="button" disabled data-tip="${s.unlockRealm + 1}경지 ${s.unlockStar}성에서 배울 수 있다">${s.unlockRealm + 1}경지 ${s.unlockStar}성 해금</button>`
    : maxed
      ? `<button class="btn btn-sm" type="button" disabled>완성 · ${SPELL_MAX_LEVEL}단</button>`
      : `<button class="btn btn-sm ${affordable ? 'btn-seal' : ''}" type="button" data-action="buy-spell" data-id="${s.id}" ${affordable ? '' : 'disabled'}>
          ${lv === 0 ? '습득' : `승급 ${lv + 1}단`} <span class="cost">${fmt(cost)}</span>
        </button>`;

  const equipBtn = !unlocked || lv === 0
    ? ''
    : isEquipped
      ? `<button class="btn btn-sm" type="button" data-action="unequip-spell" data-id="${s.id}" title="해제하면 전투에서 발동하지 않는다">해제</button>`
      : `<button class="btn btn-sm ${equipFull ? '' : 'btn-seal'}" type="button" data-action="equip-spell" data-id="${s.id}"
          ${equipFull ? 'disabled' : ''} ${equipFull ? `data-tip="장착은 최대 ${SPELL_EQUIP_MAX}개까지다 — 해제 후 다시 시도하라"` : ''}>장착</button>`;

  return `<div class="item-detail">
    ${techThumb('spell', s.id, '術')}
    <div class="spell-head">
      <span class="nm">${s.name}</span>
      <span class="hj">${s.hanja}</span>
      <span class="chip is-element" style="--el-color:${el.color}">${s.element}</span>
      ${lv > 0 ? `<span class="chip is-jade">${lv}단${maxed ? ' · 완성' : ''}</span>` : ''}
      ${isEquipped ? '<span class="chip is-cinnabar">장착</span>' : ''}
    </div>
    <p class="spell-desc">${s.desc}</p>
    <div class="spell-stats">
      <span>${SPELL_TYPES[s.type]}</span>
      <span>기 ${s.qi}</span>
      <span>쿨 ${s.cd}초</span>
      ${lv > 0 ? `<span>위력 ×${lvMul.toFixed(2)}</span>` : '<span>미습득</span>'}
    </div>
    <div class="btn-row" style="margin-top:10px">${action}${equipBtn}</div>
  </div>`;
}

/* ── 법보 ────────────────────────────────────────── */

export function selectItem(uid) {
  selectedUid = uid;
}

export function setInvPage(page) {
  if (!Number.isFinite(page)) return;
  invPage = Math.max(0, Math.floor(page));
}

function rarityOf(item) {
  return RARITIES[item?.rarity || 0];
}

function glyphOf(item) {
  if (item.type === 'pill') return '丹';
  const slot = SLOTS.find((s) => s.id === item.slot);
  return slot ? slot.icon : '寶';
}

const STAT_LABELS = { atk: '공격', def: '방어', maxHp: '생명', crit: '치명', spiritRate: '영력', stoneGain: '영석', elementDmg: '오행' };
const STAT_SHORT = { atk: '공', def: '방', maxHp: '생', crit: '치', spiritRate: '영', stoneGain: '석', elementDmg: '오' };
const PERCENT_STATS = new Set(['crit', 'spiritRate', 'stoneGain', 'elementDmg']);

function statValue(key, value) {
  return `+${PERCENT_STATS.has(key) ? `${(value * 100).toFixed(1)}%` : fmt(value)}`;
}

function statLine(stats) {
  return Object.entries(stats)
    .map(([key, value]) => `<span class="chip">${STAT_LABELS[key] || key} ${statValue(key, value)}</span>`)
    .join('');
}

function statText(stats) {
  return Object.entries(stats)
    .map(([key, value]) => `${STAT_SHORT[key] || key}${statValue(key, value)}`)
    .join(' ');
}

function itemThumb(item) {
  const src = itemImageFile(item);
  if (src) return `<img class="inv-img" src="${src}" alt="" loading="lazy" />`;
  return `<span class="inv-glyph">${glyphOf(item)}</span>`;
}

function artifactArea(state) {
  const inv = state.inventory;
  const cellsUsed = inventoryCellsUsed(inv);
  const cap = inventoryCap(state);
  const unlockedPages = inventoryUnlockedPages(state);
  const maxPageIndex = Math.max(0, unlockedPages - 1);
  if (invPage > maxPageIndex) invPage = maxPageIndex;
  if (invPage < 0) invPage = 0;

  // 페이지별 아이템 배치 — 2칸 아이템을 먼저 넣어야 1칸만 남은 페이지에 끼어
  // 보관함 용량(칸 수)을 넘겨 표시되는 일이 없다. 페이지 안 표시 순서는 원래 순서를 유지한다.
  const pages = Array.from({ length: unlockedPages }, () => ({ items: [], cells: 0 }));
  const ordered = inv
    .map((item, index) => ({ item, index, cells: itemCells(item) }))
    .sort((a, b) => b.cells - a.cells || a.index - b.index);
  for (const entry of ordered) {
    const target = pages.find((p) => p.cells + entry.cells <= INVENTORY_PAGE_SIZE)
      || pages.reduce((best, p) => (p.cells < best.cells ? p : best), pages[0]);
    target.items.push(entry);
    target.cells += entry.cells;
  }
  for (const p of pages) p.items.sort((a, b) => a.index - b.index);

  const page = pages[invPage] || pages[0];
  const cells = [];
  for (const { item } of page.items) {
    const rarity = item.type === 'artifact' ? rarityOf(item) : { color: PILLS[item.pillId]?.color || '#8d8679' };
    const isSel = item.uid === selectedUid;
    const span = itemSpan(item);
    const spanCls = span.col > 1 ? ' span-c2' : span.row > 1 ? ' span-r2' : '';
    cells.push(`<button class="inv-cell has-item${spanCls}${isSel ? ' is-selected' : ''}" type="button"
      style="--rarity:${rarity.color}" data-action="select-item" data-uid="${item.uid}"
      title="${item.type === 'artifact' ? item.name : PILLS[item.pillId]?.name || '단약'}">
      ${itemThumb(item)}
      ${item.qty > 1 ? `<span class="inv-qty">${item.qty}</span>` : ''}
    </button>`);
  }
  for (let i = page.cells; i < INVENTORY_PAGE_SIZE; i += 1) {
    cells.push('<div class="inv-cell is-empty" aria-hidden="true"></div>');
  }

  const pageTabs = pages.map((_, i) => {
    const active = i === invPage ? ' is-active' : '';
    return `<button class="inv-page-btn${active}" type="button" data-action="inv-page" data-page="${i}">${i + 1}</button>`;
  }).join('');

  return `
    <div class="inv-toolbar">
      <span class="inv-count">보관함 ${cellsUsed} / ${cap}칸</span>
      <div class="inv-pages" aria-label="보관함 페이지">${pageTabs}</div>
      <div style="margin-left:auto" class="btn-row">
        <button class="btn btn-sm" type="button" data-action="autosell">중복 정리</button>
      </div>
    </div>
    <div class="inv-grid growth-scroll">${cells.join('')}</div>`;
}

// 착용 슬롯 행 — 법보 네 부위 + 주공법 + 장착 법술 6칸. 통합 수행 화면 상단에 늘 보인다.
function equipRowHtml(state) {
  const equipCells = SLOTS.map((slot) => {
    const item = state.equipment[slot.id];
    if (!item) {
      return `<button class="equip-slot" type="button" disabled data-tip="비어 있는 부위다 — 법보 탭에서 장착할 수 있다">
        <span class="slot-label">${slot.name} · ${slot.hanja}</span>
        <span class="slot-name" style="color:var(--ink-ghost)">비어 있음</span>
      </button>`;
    }
    const r = rarityOf(item);
    const st = itemStatsTotal(item);
    const img = itemImageFile(item);
    const thumb = img ? `<img class="equip-img" src="${img}" alt="" loading="lazy" />` : `<span class="equip-glyph">${slot.icon}</span>`;
    return `<button class="equip-slot is-filled" type="button" style="--rarity:${r.color}"
      data-action="unequip" data-slot="${slot.id}" title="클릭하여 해제">
      ${thumb}
      <div class="equip-meta">
        <span class="slot-label">${slot.name} · ${slot.hanja}</span>
        <span class="slot-name">${item.name}${item.enhance ? ` +${item.enhance}` : ''}</span>
        <span class="slot-stat">${statText(st)}</span>
      </div>
    </button>`;
  }).join('');

  // 주공법 슬롯 — 클릭하면 우측 상세로 열린다.
  const main = GONGFA.find((g) => g.id === state.player.gongfa.main) || GONGFA[0];
  const mainLv = state.player.gongfa.levels[main.id] || 0;
  const mainEl = ELEMENTS[main.element];
  const gongfaSlot = `<button class="equip-slot is-filled" type="button" style="--rarity:${mainEl.color}"
    data-action="select-tech" data-kind="gongfa" data-id="${main.id}" title="현재 주공법">
    <span class="equip-glyph" style="color:${mainEl.color}">心</span>
    <div class="equip-meta">
      <span class="slot-label">주공법 · 心法</span>
      <span class="slot-name">${main.name}${mainLv ? ` ${mainLv}단` : ''}</span>
      <span class="slot-stat">${main.element} · ${main.hanja}</span>
    </div>
  </button>`;

  // 법술 장착 슬롯 6칸 — 찬 칸은 클릭해 상세를 열고, 빈 칸은 비활성 안내.
  const equipped = equippedSpells(state);
  const spellSlots = Array.from({ length: SPELL_EQUIP_MAX }, (_, i) => {
    const s = equipped[i];
    if (!s) {
      return `<button class="equip-slot" type="button" disabled data-tip="빈 법술 슬롯이다 — 법술 탭에서 장착할 수 있다">
        <span class="slot-label">법술 ${i + 1}</span>
        <span class="slot-name" style="color:var(--ink-ghost)">비어 있음</span>
      </button>`;
    }
    const el = ELEMENTS[s.element];
    const lv = state.player.spells.levels[s.id] || 0;
    return `<button class="equip-slot is-filled" type="button" style="--rarity:${el.color}"
      data-action="select-tech" data-kind="spells" data-id="${s.id}" title="클릭하여 상세 열기">
      <span class="equip-glyph" style="color:${el.color}">術</span>
      <div class="equip-meta">
        <span class="slot-label">법술 ${i + 1}</span>
        <span class="slot-name">${s.name} ${lv}단</span>
        <span class="slot-stat">${s.element} · 기 ${s.qi}</span>
      </div>
    </button>`;
  }).join('');

  return `<div class="equip-row growth-equip">${equipCells}${gongfaSlot}${spellSlots}</div>`;
}

const GONGFA_STAT_LABELS = {
  spiritRate: '영력 획득',
  maxHp: '최대 생명',
  def: '방어',
  spd: '공격 속도',
  elementDmg: '오행 피해',
  atk: '공격',
  crit: '치명타',
  stoneGain: '영석 획득',
};

function gongfaGrid(state) {
  const p = state.player;
  const cards = GONGFA.map((g) => {
    const lv = p.gongfa.levels[g.id] || 0;
    const isMain = p.gongfa.main === g.id;
    const maxed = lv >= g.maxLevel;
    const unlocked = p.realm >= g.unlock;
    const el = ELEMENTS[g.element];
    const isSel = selectedTech.kind === 'gongfa' && selectedTech.id === g.id;

    return `<div class="tech-card ${isMain ? 'is-main' : ''} ${unlocked ? '' : 'is-locked'} ${isSel ? 'is-selected' : ''}"
      style="--el-color:${el.color}" data-action="select-tech" data-kind="gongfa" data-id="${g.id}" role="button" tabindex="0">
      ${techThumb('gongfa', g.id, '心')}
      <div class="tech-name">
        <span class="nm">${g.name}</span>
        <span class="hj">${g.hanja}</span>
        <span class="chip is-element" style="--el-color:${el.color}">${g.element}</span>
        ${isMain ? '<span class="chip is-cinnabar">주공법</span>' : ''}
        ${!unlocked ? `<span class="chip">${g.unlock + 1}경지 해금</span>` : ''}
      </div>
      <p class="tech-desc">${g.desc}</p>
      <p class="tech-effect">${GONGFA_STAT_LABELS[g.stat]} +${pct(g.per * lv * 1)} <span style="color:var(--ink-ghost)">${lv} / ${g.maxLevel}단${maxed ? ' · 완성' : ''}</span></p>
    </div>`;
  }).join('');
  return `<div class="tech-list growth-scroll">${cards}</div>`;
}

function gongfaDetail(state) {
  const p = state.player;
  const g = GONGFA.find((x) => x.id === selectedTech.id);
  if (!g) return '<div class="empty">좌측에서 공법을 고르면 자세한 정보가 열린다.</div>';
  const lv = p.gongfa.levels[g.id] || 0;
  const isMain = p.gongfa.main === g.id;
  const maxed = lv >= g.maxLevel;
  const cost = gongfaCost(state, g);
  const affordable = p.stones >= cost;
  const unlocked = p.realm >= g.unlock;
  const effectValue = g.per * lv * (isMain ? 1 : 0.3);
  const statLabel = GONGFA_STAT_LABELS[g.stat];
  const el = ELEMENTS[g.element];

  const action = !unlocked
    ? `<button class="btn btn-sm" type="button" disabled data-tip="${g.unlock + 1}경지에서 단련할 수 있다">${g.unlock + 1}경지 해금</button>`
    : maxed
      ? `<button class="btn btn-sm" type="button" disabled>완성 · ${g.maxLevel}단</button>`
      : `<button class="btn btn-sm ${affordable ? 'btn-seal' : ''}" type="button" data-action="buy-gongfa" data-id="${g.id}" ${affordable ? '' : 'disabled'}>
          단련 <span class="cost">${fmt(cost)}</span>
        </button>`;

  const mainBtn = isMain
    ? '<span class="chip is-cinnabar">현재 주공법</span>'
    : !unlocked
      ? ''
      : `<button class="btn btn-sm" type="button" data-action="set-main" data-id="${g.id}">주공법으로 지정</button>`;

  return `<div class="item-detail">
    ${techThumb('gongfa', g.id, '心')}
    <div class="tech-name">
      <span class="nm">${g.name}</span>
      <span class="hj">${g.hanja}</span>
      <span class="chip is-element" style="--el-color:${el.color}">${g.element}</span>
      ${isMain ? '<span class="chip is-cinnabar">주공법</span>' : ''}
    </div>
    <p class="tech-desc">${g.desc}</p>
    <p class="tech-effect">${statLabel} +${pct(effectValue)} <span style="color:var(--ink-ghost)">(${isMain ? '전체 적용' : '30% 적용'})</span></p>
    <div class="tech-level mono">${lv} / ${g.maxLevel}단${maxed ? ' · 완성' : ''}</div>
    <p class="hint" style="margin-top:8px">${g.flavor || ''}</p>
    <div class="btn-row" style="margin-top:10px">${action}${mainBtn}</div>
  </div>`;
}

function artifactDetailHtml(state) {
  const inv = state.inventory;
  const selected = inv.find((it) => it.uid === selectedUid) || null;
  let detail = '<div class="empty">격자에서 물건을 선택하면 상세가 열린다.</div>';
  if (selected) {
    if (selected.type === 'artifact') {
      const r = rarityOf(selected);
      const st = itemStatsTotal(selected);
      const slot = SLOTS.find((s) => s.id === selected.slot);
      const src = itemImageFile(selected);
      const rot = selected.slot === 'weapon' ? ' is-rotated' : '';
      const visual = src
        ? `<div class="item-visual${rot}" style="--rarity:${r.color}"><img src="${src}" alt="${selected.name}" loading="lazy" /></div>`
        : `<div class="item-glyph-lg" style="--rarity:${r.color}">${glyphOf(selected)}</div>`;
      detail = `<div class="item-detail" style="--rarity:${r.color}">
        ${src ? visual : ''}
        <div class="item-detail-head">
          ${src ? '' : visual}
          <div>
            <div class="item-name">${selected.name}${selected.enhance ? ` +${selected.enhance}` : ''}</div>
            <div class="item-sub">${r.label} · ${slot.name} · ${selected.tier}급 · ${selected.hanja}</div>
          </div>
        </div>
        <div class="tag-row" style="margin-bottom:10px">${statLine(st)}</div>
        <div class="btn-row">
          <button class="btn btn-sm btn-seal" type="button" data-action="equip" data-uid="${selected.uid}">장착</button>
          <button class="btn btn-sm" type="button" data-action="enhance" data-uid="${selected.uid}"
            ${selected.enhance >= 10 ? 'disabled' : ''}>
            ${selected.enhance >= 10 ? '최대 강화' : `강화 <span class="cost">${fmt(enhanceCost(selected))}</span>`}
          </button>
          <button class="btn btn-sm" type="button" data-action="sell" data-uid="${selected.uid}">판매 ${fmt(itemSellPrice(selected))}</button>
        </div>
      </div>`;
    } else {
      const pill = PILLS[selected.pillId];
      const src = itemImageFile(selected);
      const visual = src
        ? `<div class="item-visual" style="--rarity:${pill.color}"><img src="${src}" alt="${pill.name}" loading="lazy" /></div>`
        : `<div class="item-glyph-lg" style="--rarity:${pill.color}">丹</div>`;
      detail = `<div class="item-detail" style="--rarity:${pill.color}">
        ${src ? visual : ''}
        <div class="item-detail-head">
          ${src ? '' : visual}
          <div>
            <div class="item-name" style="--rarity:${pill.color}">${pill.name} ×${selected.qty}</div>
            <div class="item-sub">단약 · ${pill.hanja}</div>
          </div>
        </div>
        <p class="hint" style="margin-bottom:10px">${pill.desc}</p>
        <div class="btn-row">
          <button class="btn btn-sm btn-seal" type="button" data-action="use-pill" data-uid="${selected.uid}">복용</button>
          <button class="btn btn-sm" type="button" data-action="sell" data-uid="${selected.uid}">판매 ${fmt(itemSellPrice(selected))}</button>
        </div>
      </div>`;
    }
  }
  return detail;
}

// 단약 상점 — 상점 하위 메뉴로 옮겨진 화면.
export function renderShop(state) {
  const shop = Object.values(PILLS)
    .filter((pill) => pill.kind === 'shop')
    .map((pill) => {
      const info = shopInfo(state, pill.id);
      const disabled = state.player.stones < info.price || info.stock < 1 || info.cooldown > 0;
      return `<div class="mission-row">
        <div style="flex:1 1 auto;min-width:0">
          <div class="tech-name"><span class="nm" style="font-size:13px">${pill.name}</span><span class="hj">${pill.hanja}</span></div>
          <p class="hint" style="margin-top:2px">${pill.desc} · 재고 ${info.stock}/${SHOP_DAILY_STOCK}${info.cooldown ? ` · ${info.cooldown}초 후` : ''}</p>
        </div>
        <button class="btn btn-sm" type="button" data-action="buy-pill" data-id="${pill.id}" ${disabled ? 'disabled' : ''}>
          구매 <span class="cost">${fmt(info.price)}</span>
        </button>
      </div>`;
    })
    .join('');

  return `
  <div class="view" data-view="shop">
    <div class="view-head">
      <h1 class="view-title">상점 <small>市 · SHOP</small></h1>
      <p class="view-desc">하루 재고가 정해진 단약 상점이다. 재고는 날이 바뀌면 다시 채워진다.</p>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">단약 상점 <span>丹藥</span></h3>
        <span class="panel-aside">보유 영석 ${fmt(state.player.stones)}</span>
      </div>
      <div class="panel-body">
        <div class="mission-list">${shop}</div>
      </div>
    </div>
  </div>`;
}

// 통합 수행 화면 — 제목 · 착용 슬롯 행 · 좌측 목록 그리드 · 우측 상세.
export function renderGrowth(state) {
  const p = state.player;

  const gridArea = growthTab === 'gongfa'
    ? gongfaGrid(state)
    : growthTab === 'spells'
      ? spellGrid(state)
      : artifactArea(state);

  const detail = growthTab === 'gongfa'
    ? gongfaDetail(state)
    : growthTab === 'spells'
      ? spellDetail(state)
      : artifactDetailHtml(state);

  const tabs = GROWTH_TABS.map((t) => {
    const on = t.id === growthTab;
    return `<button class="growth-tab${on ? ' is-active' : ''}" type="button" data-action="growth-tab" data-tab="${t.id}">
      <span class="growth-tab-hanja">${t.hanja}</span>${t.name}
    </button>`;
  }).join('');

  const asideTitle = growthTab === 'gongfa'
    ? '심법 <span>心法</span>'
    : growthTab === 'spells'
      ? '법술 <span>法術</span>'
      : '감정 <span>鑑定</span>';

  const tabDesc = growthTab === 'gongfa'
    ? `하나를 주공법으로 삼아 온전히 쓰고, 나머지는 삼 할의 힘만 빌린다. 공법 ${GONGFA.length}종 · 보유 영석 ${fmt(p.stones)}`
    : growthTab === 'spells'
      ? `전투 중 기(氣)가 차면 스스로 발동한다. 장착 ${equippedSpells(state).length} / ${SPELL_EQUIP_MAX} — 장착한 법술만 전투에 나선다.`
      : '무기·법의·부적·옥패 네 부위. 격자 한 칸이 곧 하나의 인연이다.';

  return `
  <div class="view growth-view" data-view="growth">
    <div class="view-head">
      <h1 class="view-title">수행 <small>修 · GROWTH</small></h1>
      <div class="growth-tabs" role="tablist">${tabs}</div>
    </div>
    <p class="view-desc growth-desc">${tabDesc}</p>
    ${equipRowHtml(state)}
    <div class="artifacts-layout">
      <section class="artifacts-grid" aria-label="보관함">
        ${gridArea}
      </section>
      <aside class="detail-scroll" aria-label="상세">
        <div class="detail-scroll-head">${asideTitle}</div>
        ${detail}
      </aside>
    </div>
  </div>`;
}
