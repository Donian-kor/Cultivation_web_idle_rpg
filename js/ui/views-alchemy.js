// 연단(鍊丹) 화면 — 가마 · 레시피 · 제작 큐 · 약전 · 도감 · 보유 단약
// 단약 1개 = 1행(좌 이미지 자리 / 우 4행). §연단기획서 2.1·4.3.7

import { PILLS, MATERIALS, RECIPES, FURNACE } from '../data/content.generated.js';
import { fmt } from '../core/util.js';
import { REAGENTS } from '../data/cave.js';
import { craftCost } from '../systems/cave.js';
import { itemImageFile } from '../data/items.js';
import {
  ELEMENT_IDS,
  MATERIAL_IDS,
  materialById,
  materialCount,
  pillCount,
  recipeById,
  craftCostPreview,
  craftTimeMs,
  furnaceStatus,
  furnaceGradeData,
  masteryLevel,
  furnaceMasteryTotal,
  failureRates,
} from '../systems/alchemy.js';

// 연단 작업공간 안의 섹션 탭 — 한 화면에 전부 쌓지 않고 탭으로 구분한다.
// 약전은 동부(洞府) 화면에서, 제작 큐는 가마 패널 안에서 다룬다.
export const ALCHEMY_TABS = [
  { id: 'craft', name: '가마 · 제작', hanja: '丹' },
  { id: 'store', name: '보관함', hanja: '庫' },
  { id: 'codex', name: '도감', hanja: '鑑' },
];

let activeTab = 'craft';
let selectedKind = 'common';
let selectedRecipe = 'eumchuk';
let selectedGrade = 1;
let selectedStoredPill = null;
let storePage = 0;

export function setAlchemyTab(tab) {
  if (ALCHEMY_TABS.some((section) => section.id === tab)) activeTab = tab;
}

export function setAlchemyStoredPill(id) {
  if (PILLS[id]) selectedStoredPill = id;
}

export function setAlchemyStorePage(page) {
  const value = Number(page);
  if (Number.isInteger(value) && value >= 0) storePage = value;
}

export function setAlchemyKind(kind) {
  if (kind === 'common' || kind === 'breakthrough') {
    selectedKind = kind;
    selectedRecipe = kind === 'common' ? 'eumchuk' : 'foundation_pill';
    selectedGrade = 1;
  }
}

export function setAlchemyRecipe(id) {
  if (recipeById(id)) selectedRecipe = id;
}

export function setAlchemyGrade(grade) {
  const value = Number(grade);
  if (Number.isInteger(value) && value >= 1 && value <= 5) selectedGrade = value;
}

const ELEMENT_COLOR = Object.fromEntries(MATERIALS.elements.map((e) => [e.id, e.color]));

function bar(value, max, className = '') {
  const ratio = Math.max(0, Math.min(100, (value / max) * 100));
  return `<span class="alchemy-bar ${className}"><span style="width:${ratio.toFixed(1)}%"></span></span>`;
}

function statusClass(status) {
  return `is-${status}`;
}

function recipeRows(state) {
  const recipes = selectedKind === 'common' ? RECIPES.common : RECIPES.breakthrough;
  const now = Date.now();
  return Object.values(recipes).map((recipe) => {
    const grade = recipe.kind === 'breakthrough' ? recipe.grade : selectedGrade;
    const preview = craftCostPreview(state, recipe.id, grade, 1);
    const selected = recipe.id === selectedRecipe;
    const materials = preview.ok
      ? Object.entries(preview.materials).map(([id, qty]) => {
        const material = materialById(id);
        const have = materialCount(state, id);
        return `<span class="alchemy-mat ${have >= qty ? '' : 'is-short'}" title="${material?.name || id}">${material?.name || id} ${have}/${qty}</span>`;
      }).join('')
      : '';
    const affordable = preview.ok
      && Object.entries(preview.materials).every(([id, qty]) => materialCount(state, id) >= qty)
      && state.player.stones >= preview.stones
      && state.player.qi >= preview.qiCost;
    return `<div class="alchemy-row ${selected ? 'is-selected' : ''}" data-recipe="${recipe.id}">
      <div class="alchemy-row-body">
        <div class="alchemy-row-name">
          <button class="link-name" type="button" data-action="alchemy-recipe" data-id="${recipe.id}">${recipe.name}</button>
          <small>${recipe.hanja}</small>
          <span class="chip is-element" style="--el-color:${ELEMENT_COLOR[recipe.element === '오행' ? '목' : recipe.element] || '#6f6a5f'}">${recipe.element}</span>
          <span class="badge">제작</span>
        </div>
        <div class="hint">${recipe.desc}</div>
        <div class="alchemy-row-craft">
          <input class="qty-input" type="number" min="1" max="99" step="1" value="1" data-qty-for="${recipe.id}" aria-label="${recipe.name} 수량" />
          <button class="btn btn-sm btn-seal" type="button" data-action="alchemy-craft" data-id="${recipe.id}"
            ${affordable ? '' : 'disabled'}>제작 · ${preview.ok ? fmt(preview.stones) : '—'}</button>
        </div>
        <div class="alchemy-mats">${materials}</div>
        ${selected ? `<div class="hint">예상 시간 ${(craftTimeMs(state, 1) / 1000).toFixed(1)}초 · 기준 시각 ${new Date(now).toLocaleTimeString('ko-KR')}</div>` : ''}
      </div>
      <button class="pill-placeholder" type="button" data-action="alchemy-recipe" data-id="${recipe.id}" aria-label="${recipe.name} 선택">
        <span class="visually-hidden">이미지 자리</span>
      </button>
    </div>`;
  }).join('');
}

function furnacePanel(state) {
  const status = furnaceStatus(state);
  const grade = furnaceGradeData(state);
  const f = state.alchemy.furnace;
  const rates = failureRates(state, recipeById(selectedRecipe));
  const upgrade = grade.upgrade;
  return `<section class="panel alchemy-furnace ${statusClass(status.status)}">
    <div class="panel-head"><div class="panel-title">연단 가마 <small>鍊丹火爐</small></div><span class="panel-aside">${grade.name} · ${f.grade}급</span></div>
    <div class="panel-body">
      <div class="alchemy-gauges">
        <div class="alchemy-gauge">
          <span>화력 <b id="al-heat">${Math.round(f.heat)}</b>/100</span>${bar(f.heat, 100, 'is-heat')}
        </div>
        <div class="alchemy-gauge">
          <span>과열도 <b id="al-overheat">${Math.round(f.overheat)}</b>% <small id="al-overheat-label">${f.overheat >= 100 ? '잠금' : f.overheat >= 80 ? '주의' : '안전'}</small></span>${bar(f.overheat, 100, 'is-overheat')}
        </div>
        <div class="alchemy-gauge">
          <span>내구도 <b id="al-durability">${Math.round(f.durability)}</b>% <small id="al-durability-label">${f.durability < 20 ? '주의' : '양호'}</small></span>${bar(f.durability, 100, 'is-durability')}
        </div>
      </div>
      <div class="alchemy-furnace-queue">
        <div class="alchemy-furnace-queue-head"><span>제작 큐 <small>丹爐</small></span><small class="mono">${status.queue}/${status.queueSlots}칸</small></div>
        ${queueRowsHtml(state)}
      </div>
      <div class="alchemy-facts">
        <span>가마 숙련 <b>${furnaceMasteryTotal(state)}/25</b></span>
        <span>정밀도 <b>${(f.precision * 100).toFixed(0)}%</b></span>
        <span>일반 실패 <b>${(rates.common * 100).toFixed(1)}%</b></span>
        <span>돌파 실패 <b>${(rates.breakthrough * 100).toFixed(1)}%</b></span>
        <span>큐 <b>${status.queue}/${status.queueSlots}</b></span>
      </div>
      <div class="alchemy-element-mastery">${ELEMENT_IDS.map((el) => `<span style="--el-color:${ELEMENT_COLOR[el]}">${el} ${masteryLevel(state, el)}/5</span>`).join('')}</div>
      <div class="btn-row alchemy-tools">
        <button class="btn btn-sm" type="button" data-action="alchemy-do" data-op="heat">화력 보충 +10</button>
        <button class="btn btn-sm" type="button" data-action="alchemy-do" data-op="cool">냉각 -5% (영석 ${FURNACE.heat.coolCost})</button>
        <button class="btn btn-sm" type="button" data-action="alchemy-do" data-op="repair">정비하기</button>
        <button class="btn btn-sm" type="button" data-action="alchemy-do" data-op="precision">정밀도 수련</button>
        <button class="btn btn-sm btn-seal" type="button" data-action="alchemy-do" data-op="upgrade"
          ${upgrade ? '' : 'disabled'}>가마 승급${upgrade ? ` · ${fmt(upgrade.stones)}` : ' · 최고급'}</button>
      </div>
    </div>
  </section>`;
}

function queueRowsHtml(state) {
  const jobs = state.alchemy.craftQueue;
  const now = Date.now();
  if (!jobs.length) return '<p class="hint">제작 중인 단약이 없다.</p>';
  return jobs.map((job, i) => {
    const total = Math.max(1, job.finishAt - job.startedAt);
    const progress = Math.max(0, Math.min(100, ((now - job.startedAt) / total) * 100));
    const pill = PILLS[job.pillId];
    const label = job.ready
      ? job.result?.outcome === 'great' ? '대성공 · 수령 가능' : job.result?.outcome === 'fail' ? '실패 · 수령 가능' : '완료 · 수령 가능'
      : `제작 중 <span data-job-timer="${job.id}">${Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초</span>`;
    return `<div class="alchemy-queue-row">
      <div><b>${i + 1}. ${pill?.name || job.pillId} ×${job.quantity}</b> <span class="hint">${label}</span></div>
      ${bar(progress, 100, 'is-queue')}
      <div class="btn-row">
        ${job.ready ? `<button class="btn btn-sm btn-seal" type="button" data-action="alchemy-claim" data-id="${job.id}">수령</button>` : ''}
        <button class="btn btn-sm" type="button" data-action="alchemy-cancel" data-id="${job.id}">취소</button>
        <span class="hint">등록 시 실패율 ${(job.failureRate * 100).toFixed(1)}% · 가마 ${job.furnaceGrade}급</span>
      </div>
    </div>`;
  }).join('');
}

const BUFF_STAT_LABEL = {
  def: '방어',
  spd: '공격 속도',
  crit: '치명타',
  stoneGain: '영석 획득',
  elementDmg: '오행 피해',
  spiritRate: '초당 영력',
};

function pillEffectText(recipe) {
  const effect = recipe?.effect;
  if (!effect) return '경지 돌파에 사용하는 단약 — 대성공 판정이 없다.';
  if (effect.kind === 'spirit') return `복용 시 영력 ${effect.seconds}초 분량 획득`;
  if (effect.kind === 'qiHp') return `복용 시 기를 가득 채우고 생명 ${Math.round(effect.hpRatio * 100)}% 회복`;
  if (effect.kind === 'buff') return `복용 시 ${effect.minutes}분간 ${BUFF_STAT_LABEL[effect.stat] || effect.stat} +${Math.round(effect.value * 100)}%`;
  return '효과 없음';
}

function pillImage(id) {
  return itemImageFile({ type: 'pill', pillId: id });
}

// 법보 보관함과 같은 격자·감정 UI (inv-cell / item-detail 재사용)
// 페이지당 40칸(8×5) — 기본 2페이지, 상한 10. 8페이지부터는 결제 연동 전까지 숨긴다.
function inventoryPanel(state) {
  const owned = Object.entries(state.alchemy.pills).filter(([, count]) => count > 0);
  if (selectedStoredPill && !owned.some(([id]) => id === selectedStoredPill)) {
    selectedStoredPill = owned[0]?.[0] || null;
  }
  if (!selectedStoredPill && owned.length) selectedStoredPill = owned[0][0];

  const unlocked = Math.max(1, Math.floor(state.alchemy.pagesUnlocked || 2));
  const pages = Array.from({ length: unlocked }, () => []);
  for (const entry of owned) {
    const target = pages.find((list) => list.length < 40) || pages[pages.length - 1];
    target.push(entry);
  }
  const pageIndex = Math.max(0, Math.min(storePage, pages.length - 1));
  storePage = pageIndex;
  const page = pages[pageIndex] || [];

  const cells = page.map(([id, count]) => {
    const pill = PILLS[id];
    const isSel = id === selectedStoredPill;
    const src = pillImage(id);
    return `<button class="inv-cell has-item${isSel ? ' is-selected' : ''}" type="button"
      style="--rarity:${pill?.color || '#8d8679'}" data-action="alchemy-select-pill" data-id="${id}"
      title="${pill?.name || id}">
      ${src ? `<img class="inv-img" src="${src}" alt="" loading="lazy" onerror="this.style.display='none'" />` : '<span class="inv-glyph">丹</span>'}
      ${count > 1 ? `<span class="inv-qty">${count}</span>` : ''}
    </button>`;
  });
  for (let i = page.length; i < 40; i += 1) cells.push('<div class="inv-cell is-empty" aria-hidden="true"></div>');

  // 8페이지부터는 결제 기능 연동 전까지 페이지 탭에서 숨긴다.
  const visiblePages = Math.min(pages.length, 7);
  const pageTabs = Array.from({ length: visiblePages }, (_, i) =>
    `<button class="inv-page-btn${i === pageIndex ? ' is-active' : ''}" type="button" data-action="alchemy-store-page" data-page="${i}">${i + 1}</button>`).join('');

  const detail = selectedStoredPill ? storeDetail(state, selectedStoredPill) : '<div class="empty">연단에서 단약을 빚으면 여기에 쌓인다.</div>';

  return `<div class="alchemy-store-layout">
    <div class="alchemy-store-grid">
      <div class="inv-toolbar">
        <span class="inv-count">연단 보관함 ${owned.length} / ${pages.length * 40}칸</span>
        <div class="inv-pages" aria-label="보관함 페이지">${pageTabs}</div>
      </div>
      <div class="inv-grid">${cells.join('')}</div>
    </div>
    <div class="alchemy-store-side">
      <div class="detail-scroll-head">감정 <span>鑑定</span></div>
      ${detail}
      <svg class="brush-line" aria-hidden="true"><use href="#brush-rule"></use></svg>
      <div class="detail-scroll-head">구 연단 재료 <span>舊丹方</span></div>
      ${legacyRows(state)}
    </div>
  </div>`;
}

function storeDetail(state, id) {
  const pill = PILLS[id];
  const recipe = recipeById(id);
  const count = pillCount(state, id);
  const grades = Object.entries(state.alchemy.pillGrades[id] || {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => Number(a[0]) - Number(b[0]));
  const src = pillImage(id);
  const visual = src
    ? `<div class="item-visual" style="--rarity:${pill?.color}"><img src="${src}" alt="${pill?.name || id}" loading="lazy" onerror="this.style.display='none'" /></div>`
    : `<div class="item-glyph-lg" style="--rarity:${pill?.color}">丹</div>`;
  const usable = recipe?.kind === 'common';
  return `<div class="item-detail" style="--rarity:${pill?.color}">
    ${src ? visual : ''}
    <div class="item-detail-head">
      ${src ? '' : visual}
      <div>
        <div class="item-name">${pill?.name || id} ×${count}</div>
        <div class="item-sub">단약 · ${pill?.hanja || ''}${usable ? '' : ' · 돌파용'}</div>
      </div>
    </div>
    <div class="tag-row" style="margin:10px 0">${grades.map(([grade, n]) => `<span class="chip">${grade}급 ×${n}</span>`).join('') || '<span class="chip">등급 미상</span>'}</div>
    <p class="hint" style="margin-bottom:10px">${pillEffectText(recipe)} · 등급 1↑당 효과 +50%</p>
    <div class="btn-row">
      ${usable
        ? '<button class="btn btn-sm btn-seal" type="button" data-action="alchemy-use-pill" data-id="' + id + '">복용</button>'
        : '<span class="badge">경지 돌파 시 소모 — 복용 불가</span>'}
    </div>
  </div>`;
}

function codexPanel(state) {
  const discovered = state.alchemy.discovered;
  const owned = MATERIAL_IDS.filter((id) => (discovered[id] || 0) > 0);
  const total = MATERIAL_IDS.length;
  const groups = [
    ...ELEMENT_IDS.map((el) => {
      const materials = Object.values(MATERIALS.items).filter((m) => m.kind === 'element' && m.element === el);
      const found = materials.filter((m) => (discovered[m.id] || 0) > 0).length;
      return `<div><span style="--el-color:${ELEMENT_COLOR[el]}">${el}</span> ${found}/${materials.length}</div>`;
    }),
    (() => {
      const materials = Object.values(MATERIALS.items).filter((m) => m.kind === 'region');
      const found = materials.filter((m) => (discovered[m.id] || 0) > 0).length;
      return `<div><span>지역</span> ${found}/${materials.length}</div>`;
    })(),
    (() => {
      const materials = Object.values(MATERIALS.items).filter((m) => m.kind === 'furnace');
      const found = materials.filter((m) => (discovered[m.id] || 0) > 0).length;
      return `<div><span>부품</span> ${found}/${materials.length}</div>`;
    })(),
  ].join('');
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">재료 도감 <small>材料圖鑑</small></div><span class="panel-aside">${owned.length}/${total}</span></div>
    <div class="panel-body"><div class="alchemy-codex">${groups}</div>
      <div class="alchemy-codex-list">${owned.slice(-12).map((id) => `<span title="${materialById(id)?.name}">${materialById(id)?.name || id}</span>`).join('')}</div>
    </div>
  </section>`;
}

function legacyRows(state) {
  return REAGENTS.map((r) => {
    const have = state.cave.reagents[r.id] || 0;
    return `<div class="facility-row">
      <div class="facility-info"><div class="facility-name">${r.name} <small>${r.hanja} · 보유 ${have}</small></div><div class="hint">${r.desc}</div></div>
      <div class="btn-row">
        ${r.craftable !== false ? `<button class="btn btn-sm" type="button" data-action="reagent-craft" data-id="${r.id}">조제 · ${fmt(craftCost(state, r.id))}</button>` : ''}
        <button class="btn btn-sm" type="button" data-action="reagent-use" data-id="${r.id}" ${have < 1 ? 'disabled' : ''}>복용</button>
      </div>
    </div>`;
  }).join('');
}

function alchemyTabsHtml() {
  return `<nav class="alchemy-tabs" role="tablist" aria-label="연단 섹션">
    ${ALCHEMY_TABS.map((section) => `<button class="alchemy-tab ${activeTab === section.id ? 'is-active' : ''}" role="tab"
      aria-selected="${activeTab === section.id}" type="button" data-action="alchemy-tab" data-tab="${section.id}">
      <span class="alchemy-tab-hanja" aria-hidden="true">${section.hanja}</span>${section.name}
    </button>`).join('')}
  </nav>`;
}

function readyJobCount(state) {
  return state.alchemy.craftQueue.filter((job) => job.ready).length;
}

export function renderAlchemy(state) {
  const kinds = `<div class="alchemy-kinds">
    <button class="btn btn-sm ${selectedKind === 'common' ? 'btn-seal' : ''}" type="button" data-action="alchemy-kind" data-kind="common">일반 단약 ${Object.keys(RECIPES.common).length}종</button>
    <button class="btn btn-sm ${selectedKind === 'breakthrough' ? 'btn-seal' : ''}" type="button" data-action="alchemy-kind" data-kind="breakthrough">돌파단 ${Object.keys(RECIPES.breakthrough).length}종</button>
  </div>`;
  const grades = `<div class="alchemy-grades"><span class="hint">재료 등급</span>${[1, 2, 3, 4, 5].map((grade) => `<button class="chip ${selectedGrade === grade ? 'is-active' : ''}" type="button" data-action="alchemy-grade" data-grade="${grade}">${grade}급</button>`).join('')}</div>`;
  const ready = readyJobCount(state);
  const sections = {
    craft: `
      <div class="alchemy-craft-col">${furnacePanel(state)}</div>
      <div class="alchemy-craft-col alchemy-craft-col--recipes">
        <section class="panel">
          <div class="panel-head"><div class="panel-title">단약 제작 <small>丹方</small></div><span class="panel-aside" id="al-ready-hint">${ready > 0 ? `완료 ${ready}개 · 가마 큐에서 수령` : '좌 이미지 자리 · 우 4행'}</span></div>
          <div class="panel-body">${kinds}${selectedKind === 'common' ? grades : ''}<div class="alchemy-recipes">${recipeRows(state)}</div></div>
        </section>
      </div>`,
    store: inventoryPanel(state),
    codex: codexPanel(state),
  };
  return `<div class="view" data-view="alchemy">
    <div class="view-head"><h2 class="view-title">연단 <small>鍊丹</small></h2><p class="view-desc">오행 재료와 영석, 영력으로 단약을 빚는다. 가마의 등급이 높을수록 안정적으로 다룬다.</p></div>
    ${alchemyTabsHtml()}
    <div class="alchemy-section" role="tabpanel" data-section="${activeTab}">${sections[activeTab] || sections.craft}</div>
  </div>`;
}

// 매 프레임 전체 재렌더 없이 바뀌는 수치만 갱신한다.
export function updateAlchemy(state) {
  const f = state.alchemy.furnace;
  const status = furnaceStatus(state);
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && el.textContent !== String(text)) el.textContent = String(text);
  };
  setText('al-heat', Math.round(f.heat));
  setText('al-overheat', Math.round(f.overheat));
  setText('al-durability', Math.round(f.durability));
  setText('al-overheat-label', f.overheat >= 100 ? '잠금' : f.overheat >= 80 ? '주의' : '안전');
  setText('al-durability-label', f.durability < 20 ? '주의' : '양호');
  const panel = document.querySelector('.alchemy-furnace');
  if (panel) panel.className = `panel alchemy-furnace ${statusClass(status.status)}`;
  const readyHint = document.getElementById('al-ready-hint');
  if (readyHint) {
    const ready = state.alchemy.craftQueue.filter((job) => job.ready).length;
    const text = ready > 0 ? `완료 ${ready}개 · 가마 큐에서 수령` : '좌 이미지 자리 · 우 4행';
    if (readyHint.textContent !== text) readyHint.textContent = text;
  }
  const now = Date.now();
  document.querySelectorAll('[data-job-timer]').forEach((el) => {
    const job = state.alchemy.craftQueue.find((j) => j.id === el.dataset.jobTimer);
    if (job && !job.ready) el.textContent = `${Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초`;
  });
}

export const alchemySelected = () => ({ kind: selectedKind, recipe: selectedRecipe, grade: selectedGrade });
