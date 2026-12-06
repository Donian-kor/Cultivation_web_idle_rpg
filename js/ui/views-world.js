// 도감 · 인연 · 문파 · 비무 · 유적 · 환생

import { ALL_MONSTERS, REGIONS } from '../data/regions.js';
import { BONDS, BOND_LEVELS, SECTS, SECT_RANKS, DUELISTS, RUINS, MISSION_REFRESH_MS } from '../data/world.js';
import { PASSIVES, REALMS, ELEMENTS } from '../data/realms.js';
import { GONGFA, SPELLS, techItemImage, techInstances } from '../data/techniques.js';
import { FACILITIES } from '../data/cave.js';
import { MATERIALS, SLOTS, PILLS, NAME_POOL, ARTIFACT_IMAGE_ID } from '../data/content.generated.js';
import { UTIL_DAEINS, CELEST_GATES } from '../data/daeins.js';
import { computeStats } from '../core/state.js';
import { fmt, pct } from '../core/util.js';
import { bondLevelOf, bondGiftCost, bondGiftRemaining, missionState, duelChance, ruinSpiritCost } from '../systems/world.js';
import { daoGainFor, canReincarnate, reincarnationBlockReason, passiveCost, fragmentGain, hasDaein, buyDaein, hasGate, buyCelestGate, legacySlotInfo, inheritanceKey } from '../systems/progression.js';
import { elementOfRegion, materialsOf, regionMaterialOf } from '../systems/alchemy.js';
import { itemImageFile } from '../data/items.js';

// 도감 — 지역별 오행·지역 재료 발견 현황
const ELEMENT_COLOR = Object.fromEntries(MATERIALS.elements.map((e) => [e.id, e.color]));

function codexMaterialLine(state, region) {
  const discovered = state.alchemy?.discovered || {};
  const knownOf = (id) => (discovered[id] || 0) > 0;
  const chips = [];
  const element = elementOfRegion(region.id);
  if (element) {
    const mats = materialsOf(element);
    const found = mats.filter((m) => knownOf(m.id)).length;
    chips.push(`<span class="chip is-element" style="--el-color:${ELEMENT_COLOR[element]}" title="${element} 오행 재료">${element} ${found}/${mats.length}</span>`);
  } else {
    const mats = Object.values(MATERIALS.items).filter((m) => m.kind === 'element');
    const found = mats.filter((m) => knownOf(m.id)).length;
    chips.push(`<span class="chip" title="중립 지역 — 5오행 재료 드랍">오행 ${found}/${mats.length}</span>`);
  }
  const local = regionMaterialOf(region.id);
  if (local) {
    chips.push(knownOf(local.id)
      ? `<span class="chip is-jade" title="${local.hanja}">${local.name}</span>`
      : `<span class="chip" title="미발견 — 해당 지역 사냥에서 1%">지역 재료 ???</span>`);
  }
  return `<div class="codex-materials"><span class="cm-label">재료</span>${chips.join('')}</div>`;
}

let codexRealmIndex = 0;
let ruinSelectedId = RUINS[0].id;
let bondSelectedId = BONDS[0].id;

// 유적별 배경 테마 (지역 bg와 별개로 유적 전용 배경을 쓴다)
const RUIN_BG = {
  ruin1: 'ruin1',
  ruin2: 'ruin2',
  ruin3: 'ruin3',
  ruin4: 'ruin4',
  ruin5: 'ruin5',
  ruin6: 'ruin6',
};

export function selectCodexRealm(index) {
  codexRealmIndex = Math.max(0, Math.min(REALMS.length - 1, index));
}

export function selectRuin(id) {
  if (RUINS.some((r) => r.id === id)) ruinSelectedId = id;
}

// 대화 스트리밍 상태 (말을 건 직후 새 메시지를 타이핑처럼 보여준다)
let bondStream = null;

function stopBondStream() {
  if (bondStream && bondStream.raf) cancelAnimationFrame(bondStream.raf);
  bondStream = null;
}

export function selectBond(id) {
  if (BONDS.some((b) => b.id === id)) {
    stopBondStream();
    bondSelectedId = id;
  }
}

export function streamBondMessage(id, text) {
  stopBondStream();
  const state = { id, text, shown: 0, raf: 0, last: performance.now(), acc: 0, delay: 30 };
  bondStream = state;

  const tick = (now) => {
    if (bondStream !== state) return;
    const el = document.querySelector('#bond-chat-log .bond-msg.is-last .bm-text');
    if (!el) {
      stopBondStream();
      return;
    }
    const dt = now - state.last;
    state.last = now;
    state.acc += dt;

    let changed = false;
    while (state.shown < state.text.length && state.acc >= state.delay) {
      state.acc -= state.delay;
      const ch = state.text[state.shown];
      state.shown += 1;
      changed = true;
      // 문장부호에서는 잠깐 멈춰 사람이 치는 느낌을 준다
      state.delay = '.,?!…'.includes(ch) ? 120 : 24 + Math.random() * 20;
    }
    if (changed) el.textContent = state.text.slice(0, state.shown);

    if (state.shown >= state.text.length) {
      el.textContent = state.text;
      bondStream = null;
      return;
    }
    state.raf = requestAnimationFrame(tick);
  };

  const first = document.querySelector('#bond-chat-log .bond-msg.is-last .bm-text');
  if (first) first.textContent = '';
  state.raf = requestAnimationFrame(tick);
}

/* ── 도감 ────────────────────────────────────────── */

// 도감 탭 분류 — 전투 / 공법 / 법술 / 법보 / 재료 / 단약
const CODEX_TABS = [
  { id: 'combat', name: '전투도감', hanja: '戰鬥' },
  { id: 'gongfa', name: '공법도감', hanja: '功法' },
  { id: 'spell', name: '법술도감', hanja: '法術' },
  { id: 'artifact', name: '법보도감', hanja: '法寶' },
  { id: 'materials', name: '재료도감', hanja: '素材' },
  { id: 'pills', name: '단약도감', hanja: '丹藥' },
];

let codexTab = 'combat';

export function selectCodexTab(tab) {
  if (CODEX_TABS.some((t) => t.id === tab)) codexTab = tab;
}

export function renderCodex(state) {
  const tabs = CODEX_TABS
    .map((t) => `<button class="codex-tab ${t.id === codexTab ? 'is-active' : ''}" type="button"
      data-action="codex-tab" data-tab="${t.id}" role="tab" aria-selected="${t.id === codexTab}">
      ${t.name}<small>${t.hanja}</small></button>`)
    .join('');

  const body = codexTab === 'materials'
    ? renderMaterialCodex(state)
    : codexTab === 'pills'
      ? renderPillCodex(state)
      : codexTab === 'gongfa' || codexTab === 'spell'
        ? renderTechCodex(state, codexTab)
        : codexTab === 'artifact'
          ? renderArtifactCodex(state)
          : renderCombatCodex(state);

  return `
  <div class="view" data-view="codex">
    <div class="view-head">
      <h1 class="view-title">도감 <small>圖鑑 · CODEX</small></h1>
      <p class="view-desc">만난 것은 적히고, 적히지 않은 것은 아직 길이 아니다.</p>
    </div>
    <div class="codex-tabs" role="tablist">${tabs}</div>
    ${body}
  </div>`;
}

function renderCombatCodex(state) {
  const monsters = ALL_MONSTERS.filter((m) => !m.isBoss);
  const bosses = ALL_MONSTERS.filter((m) => m.isBoss);
  const known = monsters.filter((m) => state.codex.monsters[m.id]).length;
  const total = monsters.length;
  const bossKnown = bosses.filter((m) => state.codex.monsters[m.id]).length;
  const cleared = Object.values(state.progress.bossKilled).filter(Boolean).length;

  const realmIndex = Math.min(REALMS.length - 1, codexRealmIndex);
  const realm = REALMS[realmIndex];
  const realmRegions = REGIONS.slice(realmIndex * 3, realmIndex * 3 + 3);
  const realmEntries = ALL_MONSTERS.filter((m) => realmRegions.some((r) => r.id === m.regionId));
  const realmKnown = realmEntries.filter((m) => state.codex.monsters[m.id]).length;

  // 경지 목록 — 13개 경지를 한 줄에 나열하고 가로로 넘긴다
  const realmChips = REALMS.map((r, i) => {
    const group = REGIONS.slice(i * 3, i * 3 + 3);
    const done = group.filter((x) => state.progress.bossKilled[x.id]).length === group.length && group.length > 0;
    return `<button class="region-codex-chip ${i === realmIndex ? 'is-active' : ''} ${done ? 'is-cleared' : ''}"
      type="button" data-action="codex-realm" data-index="${i}" title="${r.name} · ${r.hanja}">
      <span class="rc-idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="rc-name">${r.name}</span>
    </button>`;
  }).join('');

  const regionBlocks = realmRegions
    .map((region) => {
      const entries = ALL_MONSTERS.filter((m) => m.regionId === region.id);
      const regionKnown = entries.filter((m) => state.codex.monsters[m.id]).length;
      const regionCleared = !!state.progress.bossKilled[region.id];
      const cells = entries
        .map((m) => {
          const count = state.codex.monsters[m.id] || 0;
          const on = count > 0;
          return `<button class="codex-cell ${on ? 'is-known' : 'is-unknown'} ${m.isBoss ? 'is-boss' : ''}" type="button"
            ${on ? `data-action="codex-monster" data-id="${m.id}"` : 'disabled'}
            title="${on ? `${m.name} · ${m.hanja}` : '아직 만나지 못한 존재'}">
            <span class="cg-img"><img src="img/monsters/${m.id}.webp" alt="" loading="lazy" /></span>
            <span class="cn">${on ? m.name : '미발견'}</span>
            ${on ? `<span class="ck">${count}</span>` : ''}
          </button>`;
        })
        .join('');

      return `<div class="codex-region-block">
        <div class="codex-region-head">
          <span class="cr-name">${region.name} <small>${region.hanja}</small></span>
          <span class="cr-meta">${regionKnown} / ${entries.length} · ${regionCleared ? '토벌 완료' : `${region.tier}급`}</span>
        </div>
        <div class="codex-grid">${cells}</div>
        ${codexMaterialLine(state, region)}
      </div>`;
    })
    .join('');

  return `
    <div class="codex-summary">
      <div class="codex-stat">
        <div class="label">요괴 · 몬스터</div>
        <div class="num">${known} <span style="font-size:11px;color:var(--ink-ghost)">/ ${total}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(known / total) * 100}%"></div></div>
      </div>
      <div class="codex-stat">
        <div class="label">보스 · 토벌</div>
        <div class="num">${bossKnown} <span style="font-size:11px;color:var(--ink-ghost)">/ ${bosses.length}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(bossKnown / bosses.length) * 100}%"></div></div>
      </div>
      <div class="codex-stat">
        <div class="label">지역 · 평정</div>
        <div class="num">${cleared} <span style="font-size:11px;color:var(--ink-ghost)">/ ${REGIONS.length}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(cleared / REGIONS.length) * 100}%"></div></div>
      </div>
    </div>

    <div class="region-codex-strip" id="codex-regions">${realmChips}</div>

    <section class="panel codex-panel">
      <div class="panel-head">
        <h3 class="panel-title">${realm.name} 도감 <span>${realm.hanja} 錄</span></h3>
        <span class="panel-aside">3개 지역 · ${realmKnown} / ${realmEntries.length}</span>
      </div>
      <div class="panel-body codex-realms">${regionBlocks}</div>
    </section>`;
}

/* ── 공법 · 법술 도감 ────────────────────────────── */

// 기술 도감 칸 — 이미지가 없으면 글자 인장(心·術)이 대신 보인다. 보유한 기술은 눌러 상세를 연다.
function techCodexCell(kind, tech, lv) {
  const known = lv > 0;
  const el = ELEMENTS[tech.element];
  const img = techItemImage(kind, tech.id);
  const glyph = kind === 'gongfa' ? '心' : '術';
  const inner = `
    ${known ? `<span class="cm-el" style="--el-color:${el.color}">${tech.element}</span>` : ''}
    <span class="cm-img"><span class="cm-glyph" style="--el-color:${el.color}" hidden>${glyph}</span>${known ? `<img src="${img}" alt="" loading="lazy" onerror="this.previousElementSibling.hidden=false;this.remove()" />` : `<span class="cm-glyph" style="--el-color:${el.color}">${glyph}</span>`}</span>
    <span class="cm-name">${known ? `${tech.name} <span class="cm-hanja">${tech.hanja}</span>` : '미발견'}</span>
    ${known ? `<span class="cm-count">${lv}단</span>` : ''}`;
  if (!known) return `<div class="codex-mat is-unknown codex-tech">${inner}</div>`;
  return `<button class="codex-mat is-known codex-tech" type="button"
    data-action="codex-tech" data-kind="${kind}" data-id="${tech.id}" title="${tech.name} · ${tech.hanja}">${inner}</button>`;
}

function renderTechCodex(state, kind) {
  const list = kind === 'gongfa' ? GONGFA : SPELLS;
  // 기술서는 장비형 아이템 — 현재 보유(장착 포함)한 것만 기록된다. 인스턴스가 여럿이면 가장 높은 단을 표시한다.
  const bestLevel = (tech) => techInstances(state, kind, tech.id)
    .reduce((best, it) => Math.max(best, it.level || 0), 0);
  const owned = list.filter((tech) => bestLevel(tech) > 0);
  const kindName = kind === 'gongfa' ? '공법' : '법술';
  const cells = list.map((tech) => techCodexCell(kind, tech, bestLevel(tech))).join('');

  return `
    <div class="codex-mat-summary">${kindName} <b>${owned.length}</b> / ${list.length} 습득</div>
    <section class="panel codex-panel">
      <div class="panel-head">
        <h3 class="panel-title">${kindName} 도감 <span>${kind === 'gongfa' ? '功法' : '法術'}</span></h3>
        <span class="panel-aside">기술서는 상점과 전투 드랍으로 얻는다${kind === 'spell' ? ' · 화염구는 기본 장착' : ''}</span>
      </div>
      <div class="panel-body codex-mat-body"><div class="codex-mat-grid">${cells}</div></div>
    </section>`;
}

/* ── 법보 도감 ────────────────────────────────────── */

// 법보 도감 — 부위×기본이름(이미지 27종) 기준. 해당 종류를 처음 획득하면 기록된다.
function renderArtifactCodex(state) {
  const records = state.codex.artifacts || {};
  const entries = [];
  for (const slot of SLOTS) {
    for (const [base, hanja] of NAME_POOL[slot.id] || []) entries.push({ slot: slot.id, base, hanja });
  }
  const knownOf = (entry) => (records[`${entry.slot}:${entry.hanja}`] || 0) > 0;
  const known = entries.filter(knownOf).length;

  const cells = entries
    .map((entry) => {
      const on = knownOf(entry);
      const imageId = ARTIFACT_IMAGE_ID[`${entry.slot}:${entry.hanja}`];
      const img = imageId ? `img/fabao/${entry.slot}_${imageId}.webp` : '';
      const slotName = SLOTS.find((s) => s.id === entry.slot)?.name || entry.slot;
      return `<div class="codex-mat ${on ? 'is-known' : 'is-unknown'}">
        <span class="cm-el">${slotName}</span>
        <span class="cm-img">${img ? `<img src="${img}" alt="" loading="lazy" onerror="this.style.display='none'" />` : ''}</span>
        <span class="cm-name">${on ? `${entry.base} <span class="cm-hanja">${entry.hanja}</span>` : '미발견'}</span>
        ${on ? `<span class="cm-count">${fmt(records[`${entry.slot}:${entry.hanja}`])}</span>` : ''}
      </div>`;
    })
    .join('');

  return `
    <div class="codex-mat-summary">법보 <b>${known}</b> / ${entries.length} 종 발견</div>
    <section class="panel codex-panel">
      <div class="panel-head"><h3 class="panel-title">법보 도감 <span>法寶</span></h3><span class="panel-aside">${known} / ${entries.length}</span></div>
      <div class="panel-body codex-mat-body"><div class="codex-mat-grid">${cells}</div></div>
    </section>`;
}

/* ── 재료 도감 ────────────────────────────────────── */

function materialCell(m, known, count) {
  const color = ELEMENT_COLOR[m.element] || 'var(--ink-ghost)';
  const img = materialImageFile(m.id);
  return `<div class="codex-mat ${known ? 'is-known' : 'is-unknown'}">
    ${known ? `<span class="cm-grade">${m.grade}급</span>` : ''}
    ${known ? `<span class="cm-el" style="--el-color:${color}">${m.element}</span>` : ''}
    <span class="cm-img">${img ? `<img src="${img}" alt="" loading="lazy" onerror="this.style.display='none'" />` : ''}</span>
    <span class="cm-name">${known ? `${m.name} <span class="cm-hanja">${m.hanja}</span>` : '미발견'}</span>
    ${known ? `<span class="cm-count">${count}</span>` : ''}
  </div>`;
}

// 재료도감 이미지 — 단약 `pill_<id>.webp`과 같은 규칙으로 `mat_<id>.webp`. 파일이 없으면 자동 숨김.
export function materialImageFile(id) {
  return `img/fabao/mat_${id}.webp`;
}

// 분류 서브탭 공용 렌더
function subTabBar(tabs, active, action) {
  return `<div class="codex-subtabs" role="tablist">${tabs
    .map((t) => `<button class="codex-subtab ${t.id === active ? 'is-active' : ''}" type="button"
      data-action="${action}" data-tab="${t.id}" role="tab" aria-selected="${t.id === active}">${t.name}</button>`)
    .join('')}</div>`;
}

// 재료도감 분류 탭 — 전체 / 오행속성(목·화·토·금·수) / 지역특수 / 가마부품
const MATERIAL_SUBTABS = [
  { id: 'all', name: '전체' },
  ...MATERIALS.elements.map((e) => ({ id: `el:${e.id}`, name: e.id })),
  { id: 'kind:region', name: '지역 특수' },
  { id: 'kind:furnace', name: '가마 부품' },
];

let materialSubTab = 'all';

export function selectMaterialSubTab(tab) {
  if (MATERIAL_SUBTABS.some((t) => t.id === tab)) materialSubTab = tab;
}

function filterMaterials(list, sub) {
  if (sub === 'all') return list;
  if (sub.startsWith('el:')) {
    const element = sub.slice(3);
    return list.filter((m) => m.kind === 'element' && m.element === element);
  }
  if (sub.startsWith('kind:')) {
    const kind = sub.slice(5);
    return list.filter((m) => m.kind === kind);
  }
  return list;
}

function renderMaterialCodex(state) {
  const discovered = state.alchemy?.discovered || {};
  const knownOf = (id) => (discovered[id] || 0) > 0;
  const all = Object.values(MATERIALS.items);
  const total = all.length;
  const found = all.filter((m) => knownOf(m.id)).length;

  const list = filterMaterials(all, materialSubTab);
  const shownKnown = list.filter((m) => knownOf(m.id)).length;
  const cells = list.map((m) => materialCell(m, knownOf(m.id), discovered[m.id] || 0)).join('');

  return `
    <div class="codex-mat-summary">재료 <b>${found}</b> / ${total} 발견</div>
    ${subTabBar(MATERIAL_SUBTABS, materialSubTab, 'codex-mat-tab')}
    <section class="panel codex-panel">
      <div class="panel-head"><h3 class="panel-title">${materialSubTabLabel(materialSubTab)}</h3><span class="panel-aside">${shownKnown} / ${list.length}</span></div>
      <div class="panel-body codex-mat-body"><div class="codex-mat-grid">${cells}</div></div>
    </section>`;
}

function materialSubTabLabel(sub) {
  const found = MATERIAL_SUBTABS.find((t) => t.id === sub);
  return found ? found.name : '전체';
}

/* ── 단약 도감 ────────────────────────────────────── */

const PILL_KIND_LABEL = { shop: '즉석 · 상점', common: '일반 단약', breakthrough: '돌파단', special: '특수 단약' };
const PILL_KIND_ORDER = ['common', 'breakthrough', 'special', 'shop'];

let pillSubTab = 'all';

// 단약 설명은 짧게 — 어미(한다/얻는다/에 사용한다)를 떼고 한 줄/제한 길이로 잘라 3행 카드에 맞춘다.
function shortPillDesc(desc) {
  let text = (desc || '').replace(/\s+/g, ' ').trim();
  text = text.replace(/에 사용한다/g, '').replace(/얻는다/g, '').replace(/한다/g, '');
  text = text.replace(/\s+/g, ' ').replace(/\s+([.。])/g, '$1').trim();
  const limit = 34;
  return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
}

export function selectPillSubTab(tab) {
  if (tab === 'all' || PILL_KIND_ORDER.includes(tab)) pillSubTab = tab;
}

function renderPillCodex(state) {
  const alchemyPills = state.alchemy?.pills || {};
  const inventory = state.inventory || [];
  const reagentPills = state.cave?.reagents || {};
  const invPillCount = (id) => inventory.reduce(
    (sum, it) => sum + (it && it.type === 'pill' && it.pillId === id ? (it.qty || 1) : 0), 0);
  // 연명단은 연단 보관함이 아니라 동부 재료 칸(cave.reagents)에 쌓인다.
  const ownedCount = (id) => Math.max(0, Math.floor(alchemyPills[id] || 0))
    + invPillCount(id)
    + (id === 'yeonmyeong' ? Math.max(0, Math.floor(reagentPills.yeonmyeong || 0)) : 0);

  const list = Object.values(PILLS);
  const total = list.length;
  const ownedTotal = list.reduce((sum, p) => sum + ownedCount(p.id), 0);

  const cell = (p) => {
    const img = itemImageFile({ type: 'pill', pillId: p.id });
    const owned = ownedCount(p.id);
    const known = owned > 0;
    return `<div class="codex-pill ${known ? 'is-owned' : 'is-unknown'}">
      <span class="cp-bg">${img ? `<img src="${img}" alt="" loading="lazy" onerror="this.style.display='none'" />` : '<span class="cp-noimg">丹</span>'}</span>
      <span class="cp-text">
        <span class="cp-row cp-title"><span class="cp-name">${known ? p.name : '미발견'}</span>${known ? `<span class="cp-hanja">${p.hanja || ''}</span>` : ''}</span>
        <span class="cp-row cp-desc">${known ? shortPillDesc(p.desc) : '미발견'}</span>
      </span>
    </div>`;
  };

  // 단약도감 분류 탭 — 전체 / 분류(kind)마다
  const kinds = PILL_KIND_ORDER.filter((kind) => list.some((p) => p.kind === kind));
  const subTabs = [{ id: 'all', name: '전체' }, ...kinds.map((kind) => ({ id: kind, name: PILL_KIND_LABEL[kind] || kind }))];
  const shown = pillSubTab === 'all' ? list : list.filter((p) => p.kind === pillSubTab);
  const shownLabel = pillSubTab === 'all' ? '전체' : (PILL_KIND_LABEL[pillSubTab] || pillSubTab);

  return `
    <div class="codex-mat-summary">단약 <b>${total}</b>종 · 보유 총 <b>${ownedTotal}</b>개</div>
    ${subTabBar(subTabs, pillSubTab, 'codex-pill-tab')}
    <section class="panel codex-panel">
      <div class="panel-head"><h3 class="panel-title">${shownLabel}</h3><span class="panel-aside">${shown.length}종</span></div>
      <div class="panel-body codex-pill-body"><div class="codex-pill-grid">${shown.map(cell).join('')}</div></div>
    </section>`;
}

/* ── 인연 ────────────────────────────────────────── */

export function renderBonds(state) {
  const selected = BONDS.find((b) => b.id === bondSelectedId) || BONDS[0];
  const bond = state.bonds[selected.id];
  const lv = bondLevelOf(bond);
  const exp = bond.exp || 0;
  const into = exp - lv * 100;
  const giftCost = bondGiftCost(state, selected.id);
  const giftLeft = bondGiftRemaining(state, selected.id);
  const giftDisabled = giftLeft > 0 || state.player.stones < giftCost;
  const statLabel = { atk: '공격', spiritRate: '영력', maxHp: '생명', crit: '치명', def: '방어', stoneGain: '영석' }[selected.stat];

  const maxLevel = BOND_LEVELS.length - 1;
  const totalExp = BONDS.reduce((sum, b) => sum + (state.bonds[b.id].exp || 0), 0);
  const totalLevels = BONDS.reduce((sum, b) => sum + bondLevelOf(state.bonds[b.id]), 0);
  const doneCount = BONDS.filter((b) => bondLevelOf(state.bonds[b.id]) >= maxLevel).length;
  const bonusSum = BONDS.reduce((sum, b) => sum + b.per * bondLevelOf(state.bonds[b.id]), 0);
  const completion = Math.round((totalLevels / (BONDS.length * maxLevel)) * 100);
  const nextNeed = lv >= maxLevel ? 0 : (lv + 1) * 100 - exp;

  const steps = BOND_LEVELS.map((name, i) => {
    const cls = i < lv ? 'is-done' : i === lv ? 'is-current' : '';
    return `<div class="bond-step ${cls}">
      <span class="bs-dot">${i < lv ? '✓' : i + 1}</span>
      <span class="bs-name">${name}</span>
    </div>`;
  }).join('');

  const list = BONDS.map((npc) => {
    const nlv = bondLevelOf(state.bonds[npc.id]);
    const on = npc.id === selected.id;
    return `<button class="bond-list-item ${on ? 'is-active' : ''}" type="button" data-action="select-bond" data-id="${npc.id}">
      <span class="bli-seal">${npc.hanja.charAt(0)}</span>
      <span class="bli-name">${npc.name}</span>
      <span class="bli-title">${npc.title}</span>
      <span class="bli-level">${BOND_LEVELS[nlv]}</span>
    </button>`;
  }).join('');

  const story = `<p class="bond-story-text">${selected.story}</p>`;

  const lastMsg = Array.isArray(bond.log) && bond.log.length ? bond.log[bond.log.length - 1] : null;
  const chat = lastMsg
    ? (() => {
        const t = new Date(lastMsg.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const streaming = bondStream && bondStream.id === selected.id;
        return `<div class="bond-msg is-last">
          <span class="bm-name">${selected.name}</span>
          <span class="bm-text"${streaming ? ' data-stream="1"' : ''}>${lastMsg.text}</span>
          <span class="bm-time">${t}</span>
        </div>`;
      })()
    : '<p class="bond-chat-empty">아직 나눈 대화가 없다. 「말을 건다」로 첫 대화를 시작해 보라.</p>';

  return `
  <div class="view" data-view="bonds">
    <div class="view-head">
      <h1 class="view-title">인연 <small>因緣 · BONDS</small></h1>
      <p class="view-desc">도는 혼자 걷는 길이 아니다. 여섯 사람과의 인연이 수련의 결을 바꾼다.</p>
    </div>
    <div class="bond-layout">
      <div class="bond-list" id="bond-list">${list}</div>
      <div class="bond-detail">
        <div class="bond-detail-img"><img src="img/npc/bond_${selected.id}.webp" alt="${selected.name}" /></div>
        <div class="bond-detail-body">
          <div class="bond-detail-head">
            <div>
              <div class="bond-name">${selected.name} <span style="font-size:10px;letter-spacing:.14em;color:var(--ink-ghost)">${selected.hanja}</span></div>
              <div class="bond-title">${selected.title}</div>
            </div>
            <span class="bond-level">${BOND_LEVELS[lv]}</span>
          </div>
          <p class="bond-desc">${selected.desc}</p>
          <div class="bar is-thin"><div class="bar-fill" style="width:${lv >= 4 ? 100 : into}%"></div></div>
          <p class="bond-bonus">${statLabel} +${pct(selected.per * lv)} · 호감 ${exp}</p>
          <div class="bond-story">
            <h4>서사 <span>敍事</span></h4>
            ${story}
          </div>
          <div class="btn-row">
            <button class="btn btn-sm" type="button" data-action="talk" data-id="${selected.id}">말을 건다</button>
            <button class="btn btn-sm btn-seal" type="button" data-action="gift" data-id="${selected.id}" ${giftDisabled ? 'disabled' : ''}>
              선물 <span class="cost">${fmt(giftCost)}</span>
            </button>
          </div>
          <p class="bond-gift-note" id="bond-gift-note" data-id="${selected.id}">${giftLeft > 0 ? `선물 쿨타임 · ${Math.ceil(giftLeft / 60000)}분 후` : ''}</p>
          <div class="bond-chat">
            <div class="bond-chat-head">대화 <span>對話</span></div>
            <div class="bond-chat-log" id="bond-chat-log">${chat}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="bond-bottom">
      <div class="bond-side">
        <h4>호감의 결 <span>好感</span></h4>
        <div class="bond-steps">${steps}</div>
        <p class="bond-step-next">${lv >= maxLevel ? '최고 단계 · 도반에 이르렀다' : `다음 『${BOND_LEVELS[lv + 1]}』까지 호감 ${fmt(nextNeed)}`}</p>
      </div>
      <div class="bond-side">
        <h4>인연 총합 <span>因緣</span></h4>
        <div class="bond-sum-grid">
          <div class="bond-sum"><div class="label">총 호감</div><div class="num">${fmt(totalExp)}</div></div>
          <div class="bond-sum"><div class="label">도반</div><div class="num">${doneCount} <span style="font-size:10px;color:var(--ink-ghost)">/ ${BONDS.length}</span></div></div>
          <div class="bond-sum"><div class="label">보너스 합계</div><div class="num">+${pct(bonusSum)}</div></div>
          <div class="bond-sum"><div class="label">완성도</div><div class="num">${completion}%</div></div>
        </div>
      </div>
      <div class="bond-side bond-guide">
        <h4>인연 안내 <span>因緣</span></h4>
        <ul>
          <li>말을 건다 · 45초 쿨 · 호감 +12</li>
          <li>선물 · 1시간 쿨 · 호감 +30 · 비용 ${fmt(giftCost)}</li>
          <li>호감 100마다 1단계 · 최고 『도반』</li>
        </ul>
      </div>
    </div>
  </div>`;
}

export function updateBonds(state) {
  const note = document.getElementById('bond-gift-note');
  if (!note) return;
  const id = note.dataset.id;
  const left = bondGiftRemaining(state, id);
  const btn = document.querySelector(`[data-action="gift"][data-id="${id}"]`);
  if (left > 0) {
    note.textContent = `선물 쿨타임 · ${Math.ceil(left / 60000)}분 후`;
    if (btn) btn.disabled = true;
  } else {
    note.textContent = '';
    if (btn) btn.disabled = state.player.stones < bondGiftCost(state, id);
  }
}

/* ── 문파 ────────────────────────────────────────── */

export function renderSect(state) {
  const info = missionState(state);

  if (!info.joined) {
    const cards = SECTS.map(
      (s) => `<div class="sect-card" style="--sect-color:${s.color}">
        <div class="sect-emblem"><img src="img/sect/sect_${s.id}.webp" alt="${s.name}" loading="lazy" /></div>
        <div class="sect-name">${s.name} <span style="font-size:10px;letter-spacing:.16em;color:var(--ink-ghost)">${s.hanja}</span></div>
        <p class="sect-motto">“${s.motto}”</p>
        <p class="sect-desc">${s.desc}</p>
        <p class="tech-effect">${({ atk: '공격', crit: '치명타', maxHp: '최대 생명' })[s.stat]} +${pct(s.per)} (계급마다 추가)</p>
        <button class="btn btn-sm btn-seal" type="button" data-action="join-sect" data-id="${s.id}">입문한다</button>
      </div>`,
    ).join('');

    return `
    <div class="view" data-view="sect">
      <div class="view-head">
        <h1 class="view-title">문파 <small>門派 · SECT</small></h1>
        <p class="view-desc">한 곳을 골라야 한다. 문파는 계급과 임무, 그리고 평생의 이름을 준다.</p>
      </div>
      <div class="sect-grid">${cards}</div>
    </div>`;
  }

  const rankSteps = SECT_RANKS.map((r, i) => `<div class="rank-step ${i <= info.rank ? 'is-on' : ''}">${r.name}</div>`).join('');
  const nextNeed = info.next ? info.next.need - info.contribution : 0;
  const missions = info.missions
    .map((m) => {
      const done = m.progress >= m.need;
      return `<div class="mission-row ${m.claimed ? '' : done ? 'is-done' : ''}">
        <div style="flex:1 1 auto;min-width:0">
          <div class="mission-text">${m.text}</div>
          <div class="bar is-thin" style="margin-top:4px"><div class="bar-fill" style="width:${(m.progress / m.need) * 100}%"></div></div>
        </div>
        <span class="mission-progress">${m.progress} / ${m.need}</span>
        <button class="btn btn-sm ${done && !m.claimed ? 'btn-seal' : ''}" type="button" data-action="claim-mission" data-id="${m.id}"
          ${m.claimed || !done ? 'disabled' : ''}>${m.claimed ? '완료' : '수령'}</button>
      </div>`;
    })
    .join('');

  return `
  <div class="view is-joined sect-${info.sect.id}" data-view="sect">
    <div class="sect-bg" style="background-image:url('img/sect/scene_${info.sect.id}.webp')"></div>
    <div class="sect-top-scrim">
      <div class="view-head">
        <h1 class="view-title">문파 <small>門派 · SECT</small></h1>
        <p class="view-desc">${info.sect.motto}</p>
      </div>

      <div class="sect-banner" style="--sect-color:${info.sect.color}">
        <div class="seal seal-lg">${info.sect.hanja.charAt(0)}</div>
        <div style="flex:1 1 auto;min-width:0">
          <div class="sect-name" style="color:${info.sect.color}">${info.sect.name}</div>
          <div class="hint">${SECT_RANKS[info.rank].name} · 공헌도 ${fmt(info.contribution)}${info.next ? ` · 다음 계급까지 ${fmt(nextNeed)}` : ' · 최고 계급'}</div>
          <div class="rank-track">${rankSteps}</div>
        </div>
        <button class="btn btn-sm btn-ghost" type="button" data-action="leave-sect">탈문</button>
      </div>
    </div>

    <div class="panel">
      <div class="sect-mission-scrim">
        <div class="panel-head">
          <h3 class="panel-title">문파 임무 <span>門派任務</span></h3>
          <span class="panel-aside">${Math.max(0, Math.ceil((MISSION_REFRESH_MS - (Date.now() - state.sect.lastRefresh)) / 60000))}분 후 갱신</span>
        </div>
        <div class="panel-body">
          <div class="mission-list">${missions}</div>
          <div class="btn-row" style="margin-top:10px">
            <button class="btn btn-sm" type="button" data-action="refresh-missions">임무 새로 받기</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── 비무 ────────────────────────────────────────── */

// d29(금의)만 샘플 검증 때 만든 파일명을 그대로 쓴다.
const duelArt = (id) => `img/npc/${id === 'd29' ? 'duel_geumui' : `duel_${id}`}.webp`;

export function renderDuel(state) {
  // 현재 경지는 1성·6성·12성에 가까운 상대를 각각 한 명씩(최대 3명),
  // 바로 위 경지의 상대를 한 명 더 보여준다.
  const myRealm = state.player.realm;
  const same = DUELISTS.filter((d) => d.realm === myRealm);
  const chosen = [];
  for (const targetStar of [1, 6, 12]) {
    const candidates = same.filter((d) => !chosen.includes(d));
    if (!candidates.length) break;
    candidates.sort((a, b) => Math.abs(a.star - targetStar) - Math.abs(b.star - targetStar) || a.star - b.star);
    chosen.push(candidates[0]);
  }
  chosen.sort((a, b) => a.star - b.star);
  const higher = DUELISTS.filter((d) => d.realm > myRealm).sort((a, b) => a.realm - b.realm)[0];
  const opponents = chosen.length ? [...chosen, ...(higher ? [higher] : [])] : higher ? [higher] : [];

  const rows = opponents.length
    ? opponents
        .map((d) => {
          const chance = duelChance(state, d);
          const cleared = state.duel.cleared.includes(d.id);
          return `<article class="duel-card ${cleared ? 'is-cleared' : ''}">
            <div class="duel-portrait">
              <img class="duel-img" src="${duelArt(d.id)}" alt="${d.name}" loading="lazy" />
              ${higher && d.id === higher.id ? '<span class="duel-next">상위 경지</span>' : ''}
            </div>
            <div class="duel-card-info">
              <div class="duel-name">${d.name} <span style="font-size:10px;color:var(--ink-ghost)">${d.hanja}</span></div>
              <div class="duel-sub">${d.title} · ${REALMS[d.realm].name} ${d.star}성</div>
              <div class="duel-card-foot">
                <span class="duel-chance">승률 ${pct(chance, 0)}</span>
                <button class="btn btn-sm ${cleared ? '' : 'btn-seal'}" type="button" data-action="duel" data-id="${d.id}">
                  ${cleared ? '재대결' : '비무'}
                </button>
              </div>
            </div>
          </article>`;
        })
        .join('')
    : '<p class="empty">지금 겨룰 상대가 없다. 경지를 올리면 새로운 비무가 열린다.</p>';

  const stats = computeStats(state);
  return `
  <div class="view" data-view="duel">
    <div class="view-head">
      <h1 class="view-title">비무 <small>比武 · DUEL</small></h1>
      <p class="view-desc">열 사람의 사다리. 이기면 영석과 명예가, 지면 영석 일부가 따른다.</p>
    </div>
    <div class="codex-summary" style="grid-template-columns:repeat(3,1fr)">
      <div class="codex-stat"><div class="label">승</div><div class="num">${state.duel.wins}</div></div>
      <div class="codex-stat"><div class="label">패</div><div class="num">${state.duel.losses}</div></div>
      <div class="codex-stat"><div class="label">순위</div><div class="num">${state.duel.rank > 0 ? `${DUELISTS.length - state.duel.rank + 1}위` : '—'}</div></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">비무장 <span>比武場</span></h3>
        <span class="panel-aside">현재 전력 ${fmt(stats.atk * 2 + stats.maxHp * 0.2)}</span>
      </div>
      <div class="panel-body"><div class="duel-list">${rows}</div></div>
    </div>
  </div>`;
}

/* ── 유적 ────────────────────────────────────────── */

// 유적 화면의 표시 요소를 계산한다. 최초 렌더(renderRuins)와 부분 갱신(updateRuins)이
// 같은 계산을 공유한다. 화면 전체를 다시 그리지 않고 바뀐 부분만 DOM에 반영한다.
function computeRuins(state) {
  const active = state.ruins.active;
  const activeRuin = active ? RUINS.find((r) => r.id === active.ruinId) : null;
  const shown = activeRuin || RUINS.find((r) => r.id === ruinSelectedId) || RUINS[0];
  const shownLocked = state.player.realm < shown.minRealm;
  const bg = RUIN_BG[shown.id] || 'celestial';
  const shownCost = ruinSpiritCost(state, shown);
  const shownAfford = state.player.spirit >= shownCost;

  const chips = RUINS.map((r, i) => {
    const locked = state.player.realm < r.minRealm;
    const on = r.id === shown.id;
    const running = !!active && active.ruinId === r.id;
    return `<button class="ruin-chip ${on ? 'is-active' : ''} ${locked ? 'is-locked' : ''}" type="button"
      ${locked ? `disabled data-tip="${(REALMS[r.minRealm] || REALMS[0]).name} 경지에서 탐험할 수 있다"` : `data-action="select-ruin" data-id="${r.id}"`} title="${r.desc}">
      <span class="idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="nm">${r.name}</span>
      <span class="el">${r.hanja}${running ? ' · 탐험 중' : ''}</span>
    </button>`;
  }).join('');

  let panel = '';
  if (active && activeRuin) {
    panel = `
      <div class="ruin-panel is-running">
        <div class="ruin-scene-head">
          <div>
            <div class="tech-name"><span class="nm">${activeRuin.name}</span><span class="hj">${activeRuin.hanja}</span><span class="chip is-cinnabar">탐험 중</span></div>
            <p class="tech-desc">${activeRuin.desc}</p>
          </div>
          <div class="ruin-timer-wrap">
            <div class="ruin-timer" id="ruin-timer">--:--</div>
            <div class="hint">남은 시간</div>
          </div>
        </div>
        <div class="bar is-thin" style="margin-top:10px"><div class="bar-fill" id="ruin-bar" style="width:0%"></div></div>
        ${
          active.pending
            ? `<div class="ruin-event">
                <h4>${active.pending.title}</h4>
                <p>${active.pending.text}</p>
                <div class="ruin-choices">
                  ${active.pending.choices
                    .map((c, i) => `<button class="btn btn-sm" type="button" data-action="ruin-choice" data-index="${i}">${c.label}</button>`)
                    .join('')}
                </div>
              </div>`
            : '<p class="hint" style="margin-top:10px">탐험이 진행 중이다. 잠시 후 사건이 발생한다.</p>'
        }
        <div class="ruin-log">
          소모 영력 ${fmt(active.cost || 0)} · 영석 ${fmt(active.gains.stones)} · 법보 ${active.gains.items} · 단약 ${active.gains.pills} · 재료 ${active.gains.materials} · 버프 ${active.gains.buffs} · 상처 ${fmt(active.gains.damage)}
        </div>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-sm btn-ghost" type="button" data-action="abandon-ruin">중단하고 돌아간다</button>
        </div>
      </div>`;
  } else if (shownLocked) {
    panel = `
      <div class="ruin-panel is-locked">
        <div class="tech-name"><span class="nm">${shown.name}</span><span class="hj">${shown.hanja}</span><span class="chip">경지 부족</span></div>
        <p class="tech-desc">${shown.desc}</p>
        <div class="ruin-meta"><span>${shown.hanja}</span><span>${shown.duration}초</span><span>${REALMS[shown.minRealm].name} 이상</span><span>영력 ${fmt(shownCost)}</span></div>
        <p class="hint" style="margin-top:10px">${REALMS[shown.minRealm].name} 경지에 오르면 탐험할 수 있다.</p>
      </div>`;
  } else {
    panel = `
      <div class="ruin-panel is-idle">
        <div class="tech-name"><span class="nm">${shown.name}</span><span class="hj">${shown.hanja}</span></div>
        <p class="tech-desc">${shown.desc}</p>
        <div class="ruin-meta"><span>${shown.hanja}</span><span>${shown.duration}초</span><span>${REALMS[shown.minRealm].name} 이상</span><span>영력 ${fmt(shownCost)}</span></div>
        <button class="btn btn-seal ruin-start" type="button" data-action="start-ruin" data-id="${shown.id}" ${shownAfford ? '' : 'disabled'}>탐험 시작</button>
        ${shownAfford ? '' : `<p class="hint" style="margin-top:8px">영력이 부족하다. ${fmt(shownCost - state.player.spirit)} 더 모으면 탐험할 수 있다.</p>`}
      </div>`;
  }

  const history = state.ruins.history.length
    ? `<div class="panel-head"><h3 class="panel-title">탐험 기록 <span>探險錄</span></h3></div>
        <div class="panel-body">
          <div class="ruin-log">
            ${state.ruins.history
              .map((h) => {
                const r = RUINS.find((x) => x.id === h.ruinId);
                return `${new Date(h.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} · ${r?.name || '유적'} · 영석 ${fmt(h.reward)}`;
              })
              .join('<br />')}
          </div>
        </div>`
    : '';

  return { bg, chips, panel, history, hasHistory: state.ruins.history.length > 0 };
}

// updateRuins가 바뀐 부분만 반영할 수 있도록 마지막으로 그려진 값을 보관한다.
let ruinCache = { bg: '', chips: '', panel: '', history: '', hasHistory: null, completed: null };

export function renderRuins(state) {
  const v = computeRuins(state);
  ruinCache = { bg: v.bg, chips: v.chips, panel: v.panel, history: v.history, hasHistory: v.hasHistory, completed: state.ruins.completed };

  return `
  <div class="view ruins-view" data-view="ruins">
    <div class="ruins-bg" style="--scene:url('img/bg-${v.bg}.webp')">
      <img class="scene-img" src="img/bg-${v.bg}.webp" alt="" />
      <div class="scene-veil"></div>
    </div>
    <div class="view-head">
      <h1 class="view-title">유적 <small>遺跡 · RUINS</small></h1>
      <p class="view-desc">탐험은 시간이 흐르며 진행된다. 사건마다 선택이 있고, 선택마다 대가가 있다. 완료 <span id="ruin-completed">${state.ruins.completed}</span>회.</p>
    </div>
    <div class="ruin-strip" id="ruin-tabs">${v.chips}</div>
    <div class="ruin-layout">
      <div class="ruin-scene" id="ruin-scene">
        <div class="scene-inner ruin-inner" id="ruin-panel">${v.panel}</div>
      </div>
      <div class="panel ruin-history" id="ruin-history"${v.hasHistory ? '' : ' hidden'}>${v.history}</div>
    </div>
  </div>`;
}

// 화면 전체를 다시 그리지 않고, computeRuins 결과가 바뀐 요소만 부분 갱신한다.
// (전투 화면이 몬스터가 바뀌어도 updateBattle로 요소만 갱신하는 것과 같은 방식)
export function updateRuins(state) {
  const v = computeRuins(state);

  if (v.bg !== ruinCache.bg) {
    ruinCache.bg = v.bg;
    const bgEl = document.querySelector('.ruins-view .ruins-bg');
    if (bgEl) bgEl.style.setProperty('--scene', `url('img/bg-${v.bg}.webp')`);
    const img = document.querySelector('.ruins-view .ruins-bg .scene-img');
    if (img) img.src = `img/bg-${v.bg}.webp`;
  }

  if (v.chips !== ruinCache.chips) {
    ruinCache.chips = v.chips;
    const tabs = document.getElementById('ruin-tabs');
    if (tabs) tabs.innerHTML = v.chips;
  }

  if (v.panel !== ruinCache.panel) {
    ruinCache.panel = v.panel;
    const panelEl = document.getElementById('ruin-panel');
    if (panelEl) panelEl.innerHTML = v.panel;
  }

  if (v.history !== ruinCache.history || v.hasHistory !== ruinCache.hasHistory) {
    ruinCache.history = v.history;
    ruinCache.hasHistory = v.hasHistory;
    const histEl = document.getElementById('ruin-history');
    if (histEl) {
      histEl.innerHTML = v.history;
      histEl.hidden = !v.hasHistory;
    }
  }

  if (state.ruins.completed !== ruinCache.completed) {
    ruinCache.completed = state.ruins.completed;
    const completedEl = document.getElementById('ruin-completed');
    if (completedEl) completedEl.textContent = String(state.ruins.completed);
  }

  // 타이머·진행바는 매 틱 부드럽게 갱신한다.
  const active = state.ruins.active;
  const timer = document.getElementById('ruin-timer');
  if (!active || !timer) return;
  const left = Math.max(0, active.endsAt - Date.now());
  const total = active.endsAt - active.startedAt;
  const mm = String(Math.floor(left / 60000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  timer.textContent = `${mm}:${ss}`;
  const bar = document.getElementById('ruin-bar');
  if (bar) bar.style.width = `${Math.min(100, ((total - left) / total) * 100)}%`;
}

/* ── 환생 ────────────────────────────────────────── */

function inheritanceEntryLabel(state, inh) {
  if (!inh) return '없음';
  if (inh.kind === 'equipment') {
    const item = state.equipment[inh.slot];
    return item ? `장비: ${item.name}` : '없음';
  }
  if (inh.kind === 'gongfa') {
    // set-inheritance는 보유 기술서 아이템의 uid를 저장한다 — 현재 단계를 아이템에서 읽는다.
    const item = [state.player.gongfa.equipped, ...state.inventory]
      .find((it) => it && it.type === 'gongfa' && it.uid === inh.uid);
    const g = item && GONGFA.find((x) => x.id === item.techId);
    return g ? `공법: ${g.name} ${item.level}단` : '없음';
  }
  if (inh.kind === 'facility') {
    const f = FACILITIES.find((x) => x.id === inh.id);
    const lv = state.cave?.facilities?.[inh.id] || 0; // 현재 단계를 읽는다
    return f ? `동부: ${f.name} ${lv}단` : '없음';
  }
  return '없음';
}

function renderInheritanceOptions(state) {
  const selected = state.player.inheritances || [];
  const isSel = (kind, id) => selected.some((it) => inheritanceKey(it) === inheritanceKey(
    kind === 'equipment' ? { kind, slot: id } : (kind === 'gongfa' ? { kind, uid: id } : { kind, id })));
  const btn = (kind, id, label, sel) =>
    `<button class="btn btn-sm ${sel ? 'btn-seal' : ''}" type="button" data-action="set-inheritance" data-kind="${kind}" ${kind === 'equipment' ? `data-slot="${id}"` : `data-id="${id}"`}>${label}</button>`;

  // 섹션별로 묶어서 보여준다 — 장비 · 공법 · 동부
  const groups = [];

  const eqBtns = [];
  for (const slot of SLOTS) {
    const item = state.equipment[slot.id];
    if (item) eqBtns.push(btn('equipment', slot.id, `${slot.name} · ${item.name}`, isSel('equipment', slot.id)));
  }
  if (eqBtns.length) groups.push({ label: '장비', hanja: '裝備', btns: eqBtns });

  // 계승 공법 — 보유(장착 포함)한 기술서 아이템 단위로 고른다.
  const gongfaBtns = [];
  const seenGongfa = new Set();
  for (const item of [state.player.gongfa.equipped, ...state.inventory]) {
    if (!item || item.type !== 'gongfa' || seenGongfa.has(item.uid)) continue;
    seenGongfa.add(item.uid);
    const g = GONGFA.find((x) => x.id === item.techId);
    if (!g) continue;
    const equippedNow = state.player.gongfa.equipped === item;
    gongfaBtns.push(btn('gongfa', item.uid, `${g.name} ${item.level}단${equippedNow ? ' (장착)' : ''}`, isSel('gongfa', item.uid)));
  }
  if (gongfaBtns.length) groups.push({ label: '공법', hanja: '心法', btns: gongfaBtns });

  const facilityBtns = FACILITIES
    .filter((f) => (state.cave?.facilities?.[f.id] || 0) > 0)
    .map((f) => btn('facility', f.id, `${f.name} ${state.cave.facilities[f.id]}단`, isSel('facility', f.id)));
  if (facilityBtns.length) groups.push({ label: '동부', hanja: '洞府', btns: facilityBtns });

  if (!groups.length) return '<p class="hint">아직 계승할 수 있는 것이 없다 — 장비를 갖추고 공법을 익혀라.</p>';

  return `<div class="inh-groups">${groups.map((g) => `
    <div class="inh-group">
      <div class="inh-group-label">${g.label} <small>${g.hanja}</small></div>
      <div class="inh-group-btns">${g.btns.join('')}</div>
    </div>`).join('')}</div>`;
}

export function renderReincarnation(state) {
  const ready = canReincarnate(state);
  const gain = daoGainFor(state);
  const fragGain = fragmentGain(state);
  const remainYears = Math.max(0, Math.round((state.player.lifespanMax || 150) - (state.player.age || 0)));
  const stats = computeStats(state);

  const passives = PASSIVES.map((ps) => {
    const lv = state.player.passives[ps.id] || 0;
    const cost = passiveCost(state, ps);
    const maxed = lv >= ps.max;
    const affordable = state.player.dao >= cost;
    return `<div class="passive-row daein-row ${maxed ? 'is-owned' : (affordable ? 'is-ready' : 'is-locked')}">
      <div class="passive-info">
        <div class="passive-name">${ps.name} <span class="hj">${ps.hanja}</span></div>
        <div class="passive-desc">${ps.desc}</div>
        <div class="passive-lv">${lv} / ${ps.max}단 · 현재 +${pct(ps.per * lv)}</div>
      </div>
      <button class="btn btn-sm ${maxed ? 'is-owned' : (affordable ? 'btn-seal' : 'is-locked')}" type="button" data-action="buy-passive" data-id="${ps.id}"
        ${maxed || !affordable ? 'disabled' : ''}>${maxed ? '✓ 완성' : fmt(cost)}</button>
    </div>`;
  }).join('');

  // 유틸 라인 — 기존 도인(PASSIVES)과 동일한 .passive-row/.passive-list 구조로 통일해 2열 그리드에 합류시킨다
  const dao = state.player.dao;
  const utilRows = UTIL_DAEINS.map((d) => {
    const owned = hasDaein(state, d.id);
    const affordable = dao >= d.cost;
    const rowState = owned ? 'is-owned' : (affordable ? 'is-ready' : 'is-locked');
    return `<div class="passive-row daein-row ${rowState}">
      <div class="passive-info">
        <div class="passive-name">${d.name} <span class="hj">${d.hanja}</span></div>
        <div class="passive-desc">${d.desc}</div>
      </div>
      <button class="btn btn-sm ${owned ? 'is-owned' : (affordable ? 'btn-seal' : 'is-locked')}" type="button" data-action="buy-daein" data-id="${d.id}"
        ${owned || !affordable ? 'disabled' : ''}>${owned ? '✓ 보유' : `${fmt(d.cost)} 도행`}</button>
    </div>`;
  }).join('');

  return `
    <div class="reinc-modal">
    <details class="reinc-help">
      <summary><span class="reinc-help-btn">?</span><span class="reinc-help-label">환생이 처음이라면 — 여기를 눌러 보세요</span></summary>
      <div class="reinc-help-body">
        <p><b>환생이란?</b> — 한 생을 마치고 새 생을 시작하는 것입니다.</p>
        <p>환생하면 경지·영력·장비는 처음으로 돌아가지만, <b>도행(道行)</b>과 <b>기억 조각(記憶)</b>은 그대로 남아 다음 생을 더 빠르게 만들어 줍니다. 도인(道印)으로 산 영구 인장도 유지됩니다.</p>
        <p>쌓인 <b>도행</b>으로는 도인(스펙 인장)을 살 수 있고, <b>기억 조각</b>으로는 다음 경지로 통하는 <b>문</b>을 열 수 있습니다. 윤회를 거듭할수록 더 높은 경지까지 갈 수 있게 됩니다.</p>
        <p class="hint">환생은 손해가 아니라, 다음 생을 위한 준비입니다.</p>
      </div>
    </details>

    <div class="dao-hero">
      <div class="seal seal-lg seal-fill">輪</div>
      <div class="dao-cell dao-life">
        <div class="dao-label"><span>환생</span> <small>還生</small></div>
        <div class="dao-value">${state.player.reincarnations}<small>회</small></div>
        <div class="dao-sub">영력 ×${Math.pow(1.04, state.player.reincarnations || 0).toFixed(2)}</div>
      </div>
      <div class="dao-pair">
        <div class="dao-cell">
          <div class="dao-label">보유 도행 <small>道行</small></div>
          <div class="dao-value">${fmt(state.player.dao)}</div>
        </div>
        <div class="dao-cell">
          <div class="dao-label">기억 조각 <small>記憶</small></div>
          <div class="dao-value">${fmt(state.stats.fragments || 0)}</div>
        </div>
      </div>
      <div class="settle-inline">
        <div class="settle-title">이번 생의 정산</div>
        <div class="settle-cells">
          <div class="settle-cell"><span>도행</span><b class="cinnabar">+${fmt(gain)}</b></div>
          <div class="settle-cell"><span>기억 조각</span><b class="cinnabar">+${fmt(fragGain)}개</b></div>
          <div class="settle-cell"><span>수명 잔여</span><b>${remainYears.toLocaleString('ko-KR')}년</b></div>
        </div>
      </div>
    </div>

    <div class="reinc-card" style="margin-top:12px">
      <div class="reinc-card-head">내실의 유산 <span>遺産</span></div>
      ${(() => {
        const slot = legacySlotInfo(state);
        const list = state.player.inheritances || [];
        const buyBtn = slot.maxed
          ? `<button class="btn btn-sm is-owned" type="button" disabled>✓ 슬롯 최대</button>`
          : `<button class="btn btn-sm ${slot.canBuy ? 'btn-seal' : 'is-locked'}" type="button" data-action="buy-legacy-slot"
              ${slot.canBuy ? '' : 'disabled'} title="${slot.reason}">슬롯 확장 — 도행 ${fmt(slot.cost)}</button>`;
        return `
        <p class="hint" style="margin:0 0 6px">환생 시 선택한 만큼 계승한다 — 계승 슬롯 <b>${list.length} / ${slot.total}</b>${slot.maxed ? '' : ` · 다음 확장: 환생 ${slot.needReincarnations}회 이상`}</p>
        <div class="btn-row" style="margin-bottom:6px;flex-wrap:wrap">
          <button class="btn btn-sm ${list.length ? '' : 'btn-seal'}" type="button" data-action="set-inheritance" data-kind="none">계승 안 함</button>
          ${buyBtn}
        </div>
        ${(!slot.maxed && slot.reason) ? `<p class="hint" style="margin:0 0 6px">${slot.reason}</p>` : ''}
        ${renderInheritanceOptions(state)}
        <p class="hint" style="margin:8px 0 0">현재 계승: <b>${list.map((it) => inheritanceEntryLabel(state, it)).join(' · ') || '없음'}</b></p>`;
      })()}
      </div>

    <div class="reinc-card" style="margin-top:12px">
      <div class="reinc-card-head">도인 트리 <span>道印</span> <small class="hint">— 도행으로 사는 영구 인장 · 환생 후에도 유지 · 보유 도행 ${fmt(dao)}</small></div>
      <p class="hint reinc-daein-legend">구매 가능 = 강조된 버튼(클릭) · ✓ 완성/보유 = 이미 보유 · 흐릿함 = 도행 부족 · 비용은 버튼에 표시</p>
      <div class="passive-list reinc-daein-list">${passives}${utilRows}</div>
    </div>

    <div class="reinc-card" style="margin-top:12px">
      <div class="reinc-card-head">천관 라인 <span>天關</span> <small class="hint">— 기억 조각 ${fmt(state.stats.fragments || 0)}개로 여는 선계 관문</small></div>
      <p class="hint" style="margin:0 0 6px">문을 열어야 다음 선계 경지로 돌파할 수 있다. 비승(대승 → 진선)에도 진선의 문이 필요하다.</p>
      <div class="btn-row" style="flex-wrap:wrap">
        ${CELEST_GATES.map((g) => {
          const owned = hasGate(state, g.realm);
          return `<button class="btn btn-sm ${owned ? '' : 'btn-ghost'}" type="button" data-action="buy-gate" data-id="${g.id}" ${owned ? 'disabled' : ''}>${owned ? '✓ ' : ''}${g.name}${owned ? '' : ` (${fmt(g.cost)} 조각)`}</button>`;
        }).join('')}
      </div>
    </div>

    <div class="reinc-card reinc-run" style="margin-top:12px">
      <div class="reinc-card-head">환생 <span>還生</span></div>
      <p class="hint" style="margin:0 0 8px">${ready ? '조건을 갖추었다. 환생하면 즉시 연기의 자리로 돌아간다.' : (reincarnationBlockReason(state) || '대승 12성에 이르면 환생할 수 있다.')}</p>
      <button class="btn btn-seal btn-fill" type="button" data-action="do-reincarnate" ${ready ? '' : 'disabled'}>환생한다</button>
    </div>
    </div>
  `;
}
