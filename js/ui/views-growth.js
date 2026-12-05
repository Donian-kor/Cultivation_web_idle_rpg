// 공법 · 법술 · 법보 — 보관함 화면. 기술서(공법서·법술서)는 상점 구매·전투 드랍으로 얻는다.

import { GONGFA, SPELLS, SPELL_TYPES, SPELL_MAX_LEVEL, SPELL_EQUIP_MAX, equippedSpells, techUpgradeNeed, techItemImage } from '../data/techniques.js';
import { ELEMENTS } from '../data/realms.js';
import { RARITIES, SLOTS, PILLS, itemSellPrice, enhanceCost, itemStatsTotal, itemImageFile, itemSpan, inventoryCellsUsed, itemCells } from '../data/items.js';
import {
  inventoryCap,
  inventoryUnlockedPages,
  INVENTORY_PAGE_SIZE,
  INVENTORY_MAX_PAGES,
  shopInfo,
  SHOP_DAILY_STOCK,
  countTechItems,
  techShopSelection,
  techShopInfo,
  TECH_SHOP_PICKS,
  TECH_SHOP_DAILY_STOCK,
} from '../systems/economy.js';
import { fmt, pct } from '../core/util.js';

let selectedUid = null;
let invPage = 0;

const techOf = (kind, id) => (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === id) || null;
const techName = (kind, id) => techOf(kind, id)?.name || '기술서';

// 이미지 칸 — 원본(512×512)을 정사각형으로 축소해 담는다. 이미지가 없으면 글자 인장이 대신 보인다.
function techThumb(kind, id, glyph) {
  return `<div class="tech-thumb">
    <span class="tech-glyph" hidden>${glyph}</span>
    <img src="${techItemImage(kind, id)}" alt="" loading="lazy" onerror="this.previousElementSibling.hidden=false;this.remove()" />
  </div>`;
}

/* ── 보관함 ──────────────────────────────────────── */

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
  if (item.type === 'gongfa') return '心';
  if (item.type === 'spell') return '術';
  const slot = SLOTS.find((s) => s.id === item.slot);
  return slot ? slot.icon : '寶';
}

function invTitle(item) {
  if (item.type === 'artifact') return item.name;
  if (item.type === 'gongfa' || item.type === 'spell') return techName(item.type, item.techId);
  return PILLS[item.pillId]?.name || '단약';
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
  // 기술서 — 이미지가 없으면 글자 인장(心·術)이 대신 보인다.
  if (item.type === 'gongfa' || item.type === 'spell') {
    if (src) {
      return `<span class="tech-thumb inv-tech"><span class="tech-glyph" hidden>${glyphOf(item)}</span>
        <img src="${src}" alt="" loading="lazy" onerror="this.previousElementSibling.hidden=false;this.remove()" /></span>`;
    }
    return `<span class="inv-glyph">${glyphOf(item)}</span>`;
  }
  if (src) return `<img class="inv-img" src="${src}" alt="" loading="lazy" />`;
  return `<span class="inv-glyph">${glyphOf(item)}</span>`;
}

function cellColor(item) {
  if (item.type === 'artifact') return rarityOf(item).color;
  if (item.type === 'gongfa' || item.type === 'spell') {
    const tech = techOf(item.type, item.techId);
    return (tech && ELEMENTS[tech.element]?.color) || '#8d8679';
  }
  return PILLS[item.pillId]?.color || '#8d8679';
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
    const color = cellColor(item);
    const isSel = item.uid === selectedUid;
    const span = itemSpan(item);
    const spanCls = span.col > 1 ? ' span-c2' : span.row > 1 ? ' span-r2' : '';
    cells.push(`<button class="inv-cell has-item${spanCls}${isSel ? ' is-selected' : ''}" type="button"
      style="--rarity:${color}" data-action="select-item" data-uid="${item.uid}"
      title="${invTitle(item)}">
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

/* ── 착용 슬롯 행 ────────────────────────────────── */

// 착용 슬롯 행 — 법보 네 부위 + 주공법 + 장착 법술 6칸. 수행 화면 상단에 늘 보인다.
function equipRowHtml(state) {
  const equipCells = SLOTS.map((slot) => {
    const item = state.equipment[slot.id];
    if (!item) {
      return `<button class="equip-slot" type="button" disabled data-tip="비어 있는 부위다 — 보관함에서 장착할 수 있다">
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

  // 주공법 슬롯 — 클릭하면 상세 모달이 열린다.
  const main = GONGFA.find((g) => g.id === state.player.gongfa.main) || GONGFA[0];
  const mainLv = state.player.gongfa.levels[main.id] || 0;
  const mainEl = ELEMENTS[main.element];
  const gongfaSlot = `<button class="equip-slot is-filled" type="button" style="--rarity:${mainEl.color}"
    data-action="codex-tech" data-kind="gongfa" data-id="${main.id}" title="클릭하여 상세 열기">
    <span class="equip-glyph" style="color:${mainEl.color}">心</span>
    <div class="equip-meta">
      <span class="slot-label">주공법 · 心法</span>
      <span class="slot-name">${main.name}${mainLv ? ` ${mainLv}단` : ''}</span>
      <span class="slot-stat">${main.element} · ${main.hanja}</span>
    </div>
  </button>`;

  // 법술 장착 슬롯 6칸 — 찬 칸은 클릭해 상세 모달을 열고, 빈 칸은 비활성 안내.
  const equipped = equippedSpells(state);
  const spellSlots = Array.from({ length: SPELL_EQUIP_MAX }, (_, i) => {
    const s = equipped[i];
    if (!s) {
      return `<button class="equip-slot" type="button" disabled data-tip="빈 법술 슬롯이다 — 법술 도감이나 보관함에서 장착할 수 있다">
        <span class="slot-label">법술 ${i + 1}</span>
        <span class="slot-name" style="color:var(--ink-ghost)">비어 있음</span>
      </button>`;
    }
    const el = ELEMENTS[s.element];
    const lv = state.player.spells.levels[s.id] || 0;
    return `<button class="equip-slot is-filled" type="button" style="--rarity:${el.color}"
      data-action="codex-tech" data-kind="spell" data-id="${s.id}" title="클릭하여 상세 열기">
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

/* ── 기술서 상세(감정란) ─────────────────────────── */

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

// 기술서(공법서·법술서) 감정 — 습득·승급·장착·해제를 여기서 한다.
function techItemDetail(state, item) {
  const kind = item.type;
  const tech = techOf(kind, item.techId);
  if (!tech) return '<div class="empty">알 수 없는 기술서다.</div>';
  const isGongfa = kind === 'gongfa';
  const lv = isGongfa
    ? (state.player.gongfa.levels[tech.id] || 0)
    : (state.player.spells.levels[tech.id] || 0);
  const maxLevel = isGongfa ? tech.maxLevel : SPELL_MAX_LEVEL;
  const maxed = lv >= maxLevel;
  const owned = countTechItems(state, kind, tech.id);
  const need = lv === 0 ? 1 : techUpgradeNeed(lv);
  const el = ELEMENTS[tech.element];
  const kindName = isGongfa ? '공법' : '법술';
  const isMain = isGongfa && state.player.gongfa.main === tech.id;
  const equippedIds = equippedSpells(state).map((s) => s.id);
  const isEquipped = !isGongfa && lv > 0 && equippedIds.includes(tech.id);
  const equipFull = equippedIds.length >= SPELL_EQUIP_MAX;

  const learnBtn = maxed
    ? `<button class="btn btn-sm" type="button" disabled>완성 · ${maxLevel}단</button>`
    : owned >= need
      ? `<button class="btn btn-sm btn-seal" type="button" data-action="use-tech-item" data-uid="${item.uid}">
          ${lv === 0 ? '습득' : `승급 · 서 ${fmt(need)}개 사용`}</button>`
      : `<button class="btn btn-sm" type="button" disabled data-tip="${kindName}서 ${fmt(need - owned)}개 더 필요하다 — 상점과 전투 드랍으로 모은다">
          ${lv === 0 ? '습득' : '승급'} · ${fmt(owned)}/${fmt(need)}개</button>`;

  // 장착 — 공법은 주공법으로, 법술은 전투 슬롯에.
  let equipBtn = '';
  if (isGongfa) {
    equipBtn = lv === 0
      ? ''
      : isMain
        ? '<span class="chip is-cinnabar">주공법 · 장착 중</span>'
        : `<button class="btn btn-sm" type="button" data-action="set-main" data-id="${tech.id}">장착 · 주공법</button>`;
  } else {
    equipBtn = lv === 0
      ? ''
      : isEquipped
        ? `<button class="btn btn-sm" type="button" data-action="unequip-spell" data-id="${tech.id}" title="해제하면 전투에서 발동하지 않는다">해제</button>`
        : `<button class="btn btn-sm ${equipFull ? '' : 'btn-seal'}" type="button" data-action="equip-spell" data-id="${tech.id}"
            ${equipFull ? 'disabled' : ''} ${equipFull ? `data-tip="장착은 최대 ${SPELL_EQUIP_MAX}개까지다 — 해제 후 다시 시도하라"` : ''}>장착</button>`;
  }

  const effectHtml = isGongfa
    ? `<p class="tech-effect">${GONGFA_STAT_LABELS[tech.stat]} +${pct(tech.per * lv * (isMain ? 1 : 0.3))} <span style="color:var(--ink-ghost)">(${isMain ? '전체 적용' : '30% 적용'})</span></p>`
    : `<div class="spell-stats">
        <span>${SPELL_TYPES[tech.type]}</span>
        <span>기 ${tech.qi}</span>
        <span>쿨 ${tech.cd}초</span>
        ${lv > 0 ? `<span>위력 ×${(1 + 0.12 * (lv - 1)).toFixed(2)}</span>` : '<span>미습득</span>'}
      </div>`;

  return `<div class="item-detail" style="--rarity:${el.color}">
    ${techThumb(kind, tech.id, isGongfa ? '心' : '術')}
    <div class="tech-name">
      <span class="nm">${tech.name}서</span>
      <span class="hj">${tech.hanja}</span>
      <span class="chip is-element" style="--el-color:${el.color}">${tech.element}</span>
      ${lv > 0 ? `<span class="chip is-jade">${lv}단${maxed ? ' · 완성' : ''}</span>` : '<span class="chip">미습득</span>'}
      ${isMain ? '<span class="chip is-cinnabar">주공법</span>' : ''}
      ${isEquipped ? '<span class="chip is-cinnabar">장착</span>' : ''}
    </div>
    <p class="spell-desc">${tech.desc}</p>
    ${effectHtml}
    <div class="tech-level mono">보유 기술서 ${fmt(owned)}개${maxed ? '' : ` · 다음 ${lv === 0 ? '습득' : `${lv + 1}단`}에 ${fmt(need)}개`}</div>
    <p class="hint" style="margin-top:8px">${tech.flavor || ''}</p>
    <div class="btn-row" style="margin-top:10px">${learnBtn}${equipBtn}</div>
  </div>`;
}

function artifactDetailHtml(state) {
  const inv = state.inventory;
  const selected = inv.find((it) => it.uid === selectedUid) || null;
  let detail = '<div class="empty">격자에서 물건을 선택하면 상세가 열린다.</div>';
  if (selected) {
    if (selected.type === 'gongfa' || selected.type === 'spell') return techItemDetail(state, selected);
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

/* ── 상점 ────────────────────────────────────────── */

// 기술서 상점 행 — 하루 무작위로 걸린 종만 판매한다.
function techShopRows(state, kind) {
  const list = techShopSelection(state)[kind] || [];
  const kindName = kind === 'gongfa' ? '공법' : '법술';
  if (!list.length) return `<p class="hint">오늘은 걸린 ${kindName}서가 없다.</p>`;
  return list.map((tech) => {
    const info = techShopInfo(state, kind, tech.id);
    const lv = (kind === 'gongfa' ? state.player.gongfa.levels : state.player.spells.levels)[tech.id] || 0;
    const owned = countTechItems(state, kind, tech.id);
    const disabled = state.player.stones < info.price || info.stock < 1 || info.cooldown > 0;
    return `<div class="mission-row">
      <div style="flex:1 1 auto;min-width:0">
        <div class="tech-name">
          <span class="nm" style="font-size:13px">${tech.name}서</span><span class="hj">${tech.hanja}</span>
          ${lv > 0 ? `<span class="chip is-jade">${lv}단</span>` : '<span class="chip">미습득</span>'}
          ${owned > 0 ? `<span class="chip">보유 ${fmt(owned)}개</span>` : ''}
        </div>
        <p class="hint" style="margin-top:2px">${tech.desc} · 재고 ${info.stock}/${TECH_SHOP_DAILY_STOCK}${info.cooldown ? ` · ${info.cooldown}초 후` : ''}</p>
      </div>
      <button class="btn btn-sm" type="button" data-action="buy-tech" data-kind="${kind}" data-id="${tech.id}" ${disabled ? 'disabled' : ''}>
        구매 <span class="cost">${fmt(info.price)}</span>
      </button>
    </div>`;
  }).join('');
}

// 상점 — 단약은 매일 재고가 채워지고, 기술서는 하루에 무작위 종류가 걸린다.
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
      <p class="view-desc">단약은 하루 재고가 정해져 있고, 기술서는 날마다 무작위 종류가 걸린다.</p>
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
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">공법서 <span>功法</span></h3>
        <span class="panel-aside">하루 ${TECH_SHOP_PICKS}종 · 보유 영석 ${fmt(state.player.stones)}</span>
      </div>
      <div class="panel-body">
        <div class="mission-list">${techShopRows(state, 'gongfa')}</div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">법술서 <span>法術</span></h3>
        <span class="panel-aside">하루 ${TECH_SHOP_PICKS}종 · 보유 영석 ${fmt(state.player.stones)}</span>
      </div>
      <div class="panel-body">
        <div class="mission-list">${techShopRows(state, 'spell')}</div>
      </div>
    </div>
  </div>`;
}

/* ── 수행 화면 — 보관함 전용 ─────────────────────── */

// 수행 화면 — 착용 슬롯 · 보관함 · 감정란. 공법·법술은 보관함의 기술서로 습득·승급한다.
export function renderGrowth(state) {
  return `
  <div class="view growth-view" data-view="growth">
    <div class="view-head">
      <h1 class="view-title">수행 <small>修 · GROWTH</small></h1>
    </div>
    <p class="view-desc growth-desc">공법·법술은 상점과 전투에서 얻는 기술서로 습득·승급하고, 법보는 격자 한 칸이 곧 하나의 인연이다.</p>
    ${equipRowHtml(state)}
    <div class="artifacts-layout">
      <section class="artifacts-grid" aria-label="보관함">
        ${artifactArea(state)}
      </section>
      <aside class="detail-scroll" aria-label="상세">
        <div class="detail-scroll-head">감정 <span>鑑定</span></div>
        ${artifactDetailHtml(state)}
      </aside>
    </div>
  </div>`;
}
