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

export function renderGongfa(state) {
  const p = state.player;
  const rows = GONGFA.map((g) => {
    const lv = p.gongfa.levels[g.id] || 0;
    const isMain = p.gongfa.main === g.id;
    const maxed = lv >= g.maxLevel;
    const cost = gongfaCost(state, g);
    const affordable = p.stones >= cost;
    const unlocked = p.realm >= g.unlock;
    const pips = Array.from({ length: g.maxLevel }, (_, i) => `<span class="level-pip ${i < lv ? 'is-on' : ''}"></span>`).join('');
    const effectValue = g.per * lv * (isMain ? 1 : 0.3);
    const statLabel = {
      spiritRate: '영력 획득',
      maxHp: '최대 생명',
      def: '방어',
      spd: '공격 속도',
      elementDmg: '오행 피해',
      atk: '공격',
      crit: '치명타',
      stoneGain: '영석 획득',
    }[g.stat];

    return `<div class="tech-row ${isMain ? 'is-main' : ''}">
      <div>
        <div class="tech-name">
          <span class="nm">${g.name}</span>
          <span class="hj">${g.hanja}</span>
          ${isMain ? '<span class="chip is-cinnabar">주공법</span>' : ''}
          ${!unlocked ? `<span class="chip">${g.unlock + 1}경지 해금</span>` : ''}
        </div>
        <p class="tech-desc">${g.desc}</p>
        <p class="tech-effect">${statLabel} +${pct(effectValue)} <span style="color:var(--ink-ghost)">(${isMain ? '전체 적용' : '30% 적용'})</span></p>
      </div>
      <div class="tech-side">
        <div class="level-pips">${pips}</div>
        <div class="mono" style="font-size:10.5px;color:var(--ink-faint)">${lv} / ${g.maxLevel}단</div>
        <div class="btn-row">
          ${isMain ? '' : `<button class="btn btn-sm" type="button" data-action="set-main" data-id="${g.id}">주공법</button>`}
          <button class="btn btn-sm ${affordable && !maxed ? 'btn-seal' : ''}" type="button" data-action="buy-gongfa" data-id="${g.id}"
            ${maxed || !unlocked || !affordable ? 'disabled' : ''}>
            ${maxed ? '완성' : `단련 <span class="cost">${fmt(cost)}</span>`}
          </button>
        </div>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="view" data-view="gongfa">
    <div class="view-head">
      <h1 class="view-title">공법 <small>功法 · CULTIVATION ART</small></h1>
      <p class="view-desc">심법은 기의 흐름을 바꾼다. 하나를 주공법으로 삼아 온전히 쓰고, 나머지는 삼 할의 힘만 빌린다.</p>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">심법 목록 <span>心法</span></h3>
        <span class="panel-aside">보유 영석 ${fmt(state.player.stones)}</span>
      </div>
      <div class="panel-body">
        <div class="tech-list">${rows}</div>
      </div>
    </div>
  </div>`;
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

export function renderSpells(state) {
  const p = state.player;
  const equippedIds = equippedSpells(state).map((s) => s.id);
  const cards = SPELLS.map((s) => {
    const lv = p.spells.levels[s.id] || 0;
    const maxed = lv >= SPELL_MAX_LEVEL;
    const unlocked = spellUnlocked(state, s);
    const cost = spellCost(state, s);
    const affordable = p.stones >= cost;
    const lvMul = lv > 0 ? 1 + 0.12 * (lv - 1) : 1;
    const el = ELEMENTS[s.element];
    const isEquipped = lv > 0 && equippedIds.includes(s.id);
    const equipFull = equippedIds.length >= SPELL_EQUIP_MAX;
    // 장착 버튼 — 습득한 법술만. 칸이 가득 차면 해제 전까지 새 장착을 막는다.
    const equipBtn = lv > 0
      ? isEquipped
        ? `<button class="btn btn-sm" type="button" data-action="unequip-spell" data-id="${s.id}" title="해제하면 전투에서 발동하지 않는다">해제</button>`
        : `<button class="btn btn-sm ${equipFull ? '' : 'btn-seal'}" type="button" data-action="equip-spell" data-id="${s.id}"
            ${equipFull ? 'disabled' : ''} ${equipFull ? `data-tip="장착은 최대 ${SPELL_EQUIP_MAX}개까지다 — 해제 후 다시 시도하라"` : ''}>장착</button>`
      : '';

    return `<div class="spell-card ${unlocked ? '' : 'is-locked'} ${isEquipped ? 'is-equipped' : ''}" style="--el-color:${el.color}">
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
        ${lv > 0 ? `<span>위력 ×${lvMul.toFixed(2)}</span>` : ''}
      </div>
      <div class="btn-row">
        ${
          !unlocked
            ? `<button class="btn btn-sm" type="button" disabled data-tip="${s.unlockRealm + 1}경지 ${s.unlockStar}성에서 배울 수 있다">${s.unlockRealm + 1}경지 ${s.unlockStar}성 해금</button>`
            : maxed
              ? `<button class="btn btn-sm" type="button" disabled>완성 · ${SPELL_MAX_LEVEL}단</button>`
              : `<button class="btn btn-sm ${affordable ? 'btn-seal' : ''}" type="button" data-action="buy-spell" data-id="${s.id}" ${affordable ? '' : 'disabled'}>
                  ${lv === 0 ? '습득' : `승급 ${lv + 1}단`} <span class="cost">${fmt(cost)}</span>
                </button>`
        }
        ${equipBtn}
      </div>
    </div>`;
  }).join('');

  const learned = SPELLS.filter((s) => (p.spells.levels[s.id] || 0) > 0).length;

  return `
  <div class="view" data-view="spells">
    <div class="view-head">
      <h1 class="view-title">법술 <small>法術 · SPELLS</small></h1>
      <p class="view-desc">전투 중 기(氣)가 차면 스스로 발동한다. 익힌 법술 ${learned} / ${SPELLS.length} · 장착 ${equippedIds.length} / ${SPELL_EQUIP_MAX} — 장착한 법술만 전투에 나선다.</p>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">술법 <span>術法</span></h3>
        <span class="panel-aside">보유 영석 ${fmt(p.stones)}</span>
      </div>
      <div class="panel-body">
        <div class="spell-grid">${cards}</div>
      </div>
    </div>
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

export function renderArtifacts(state) {
  const inv = state.inventory;
  const selected = inv.find((it) => it.uid === selectedUid) || null;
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

  const equipCells = SLOTS.map((slot) => {
    const item = state.equipment[slot.id];
    if (!item) {
      return `<button class="equip-slot" type="button" disabled data-tip="비어 있는 부위다 — 장비 화면에서 장착할 수 있다">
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
  <div class="view" data-view="artifacts">
    <div class="view-head">
      <h1 class="view-title">법보 <small>法寶 · ARTIFACTS</small></h1>
      <p class="view-desc">무기·법의·부적·옥패 네 부위. 격자 한 칸이 곧 하나의 인연이다.</p>
    </div>

    <div class="artifacts-layout">
      <section class="artifacts-grid" aria-label="법보 보관함">
        <div class="equip-row">${equipCells}</div>
        <div class="inv-toolbar">
          <span class="inv-count">보관함 ${cellsUsed} / ${cap}칸</span>
          <div class="inv-pages" aria-label="보관함 페이지">${pageTabs}</div>
          <div style="margin-left:auto" class="btn-row">
            <button class="btn btn-sm" type="button" data-action="autosell">중복 정리</button>
          </div>
        </div>
        <div class="inv-grid">${cells.join('')}</div>
      </section>
      <aside class="detail-scroll" aria-label="법보 상세">
        <div class="detail-scroll-head">감정 <span>鑑定</span></div>
        ${detail}
        <div class="detail-scroll-head">단약 상점 <span>丹藥</span></div>
        <div class="mission-list">${shop}</div>
      </aside>
    </div>
  </div>`;
}
