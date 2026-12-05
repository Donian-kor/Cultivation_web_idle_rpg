// 연단(鍊丹) 화면 — 가마 · 레시피 · 제작 큐 · 약전 · 도감 · 보유 단약
// 단약 1개 = 1행(좌 이미지 자리 / 우 4행). §연단기획서 2.1·4.3.7

import { PILLS, MATERIALS, RECIPES, FURNACE } from '../data/content.generated.js';
import { fmt } from '../core/util.js';
import { reagentById } from '../data/cave.js';
import { itemImageFile } from '../data/items.js';
import { REGIONS, regionById } from '../data/regions.js';
import {
  ELEMENT_IDS,
  materialById,
  materialCount,
  pillCount,
  recipeById,
  craftCostPreview,
  furnaceStatus,
  furnaceGradeData,
  masteryLevel,
  furnaceMasteryTotal,
  failureRates,
  regionMaterialProgressText,
  elementOfRegion,
  furnaceStones,
  furnaceMaterial,
} from '../systems/alchemy.js';

// 연단 작업공간 안의 섹션 탭 — 한 화면에 전부 쌓지 않고 탭으로 구분한다.
// 약전은 동부(洞府) 화면에서, 제작 큐는 가마 패널 안에서, 재료 도감은 기록>도감에서 다룬다.
export const ALCHEMY_TABS = [
  { id: 'craft', name: '가마 · 제작', hanja: '丹' },
  { id: 'store', name: '보관함', hanja: '庫' },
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

// 제작 판정 결과 배지 — 실패·성공·대성공을 색과 문구로 구분한다. §연단기획서 6
const RESULT_BADGE = {
  fail: '<span class="alchemy-result is-fail">실패</span>',
  success: '<span class="alchemy-result is-success">성공</span>',
  great: '<span class="alchemy-result is-great">대성공 ✦</span>',
};

function bar(value, max, className = '') {
  const ratio = Math.max(0, Math.min(100, (value / max) * 100));
  return `<span class="alchemy-bar ${className}"><span style="width:${ratio.toFixed(1)}%"></span></span>`;
}

function statusClass(status) {
  return `is-${status}`;
}

// 가마 등급(1~7)에 맞는 연단로 이미지 — img/yaodonglu/furnace_yaodonglu_01~07.webp
function furnaceImageUrl(grade) {
  const index = Math.min(FURNACE.grades.length, Math.max(1, Math.floor(grade || 1)));
  return `img/yaodonglu/furnace_yaodonglu_${String(index).padStart(2, '0')}.webp`;
}

// 재료 획득처 문구 — 마우스를 올리면 어느 지역·사냥터에서 나오는지 알려준다.
// 드랍 판정은 화면 표시 속성(region.element)이 아니라 regionElements 맵(elementOfRegion)을 따른다.
function materialSourceText(material) {
  if (!material) return '획득처 불명';
  if (material.kind === 'region') {
    const region = regionById(material.region);
    return `${region.name} 사냥터에서 1% 드랍`;
  }
  if (material.kind === 'furnace') {
    return '몬스터 처치 시 가마 부품으로 3% 드랍';
  }
  // 오행(element) 재료 — 해당 오행 지역 사냥터 + 중립 지역 + 약전 채집
  const names = REGIONS.filter((r) => elementOfRegion(r.id) === material.element).map((r) => r.name);
  const neutral = (MATERIALS.neutralRegions || []).length > 0;
  const regionPart = names.length
    ? `${material.element} 오행 사냥터(${names.join('·')})`
    : `${material.element} 오행 사냥터`;
  return `${regionPart}${neutral ? '·중립 지역' : ''} · 약전 채집`;
}

function recipeRows(state) {
  const recipes = selectedKind === 'common' ? RECIPES.common : RECIPES.breakthrough;
  return Object.values(recipes).map((recipe) => {
    const grade = recipe.kind === 'breakthrough' ? recipe.grade : selectedGrade;
    const preview = craftCostPreview(state, recipe.id, grade, 1);
    const selected = recipe.id === selectedRecipe;
    const pillSrc = pillImage(recipe.id);
    const materials = preview.ok
      ? Object.entries(preview.materials).map(([id, qty]) => {
        const material = materialById(id);
        const have = materialCount(state, id);
        const progress = recipe.kind === 'breakthrough' && id === recipe.regionMaterial
          ? ` · ${regionMaterialProgressText(state, recipe.id)}`
          : '';
        const source = materialSourceText(material);
        return `<span class="alchemy-mat ${have >= qty ? '' : 'is-short'}" title="${material?.name || id} ${have}/${qty}&#10;획득처 · ${source}${progress}">${material?.name || id} ${have}/${qty}</span>`;
      }).join('')
      : '';
    const affordable = preview.ok
      && Object.entries(preview.materials).every(([id, qty]) => materialCount(state, id) >= qty)
      && state.player.stones >= preview.stones
      && state.player.qi >= preview.qiCost;
    // 비활성 이유를 data-tip으로 — 마우스를 올리면 팝업으로 알려준다.
    const shortTip = affordable
      ? ''
      : !preview.ok
        ? '제작 조건을 갖추지 못했다.'
        : Object.entries(preview.materials).some(([id, qty]) => materialCount(state, id) < qty)
          ? '제작 재료가 부족하다 — 레시피의 재료를 먼저 모아라. (사냥·약전)'
          : state.player.stones < preview.stones
            ? `영석이 부족하다 — ${fmt(preview.stones - state.player.stones)} 더 필요하다.`
            : `영력이 부족하다 — ${fmt(Math.max(0, preview.qiCost - state.player.qi))} 더 필요하다. (수련)`;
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
          <button class="btn btn-sm btn-seal" type="button" data-action="alchemy-craft" data-id="${recipe.id}" data-tip="${shortTip}"
            ${affordable ? '' : 'disabled'}>제작 · ${preview.ok ? fmt(preview.stones) : '—'}</button>
        </div>
        <div class="alchemy-mats">${materials}</div>
      </div>
      <button class="pill-placeholder" type="button" data-action="alchemy-recipe" data-id="${recipe.id}" aria-label="${recipe.name} 선택">
        <span class="pill-glyph" aria-hidden="true"${pillSrc ? ' hidden' : ''}>丹</span>
        ${pillSrc ? `<img src="${pillSrc}" alt="" loading="lazy" onerror="this.previousElementSibling.hidden=false;this.remove()" />` : ''}
      </button>
    </div>`;
  }).join('');
}

function furnacePanel(state) {
  const status = furnaceStatus(state);
  const grade = furnaceGradeData(state);
  const f = state.alchemy.furnace;
  const rates = failureRates(state, recipeById(selectedRecipe));
  // 승급 정보는 '다음' 등급의 것 — 현재 등급의 upgrade가 아니라 grades[f.grade]를 읽는다.
  const nextGrade = FURNACE.grades[f.grade]; // 최고 등급이면 undefined
  const upgrade = nextGrade?.upgrade || null;
  return `<section class="panel alchemy-furnace ${statusClass(status.status)}">
    <div class="panel-head"><div class="panel-title">연단 가마 <small>鍊丹火爐</small></div><span class="panel-aside">${grade.name} · ${f.grade}급</span></div>
    <div class="panel-body">
      <div class="alchemy-furnace-top">
        <div class="alchemy-gauges">
          <div class="alchemy-gauge">
            <span>화력 <b id="al-heat">${Math.round(f.heat)}</b>/100</span>
            <div class="alchemy-gauge-row">${bar(f.heat, 100, 'is-heat')}<button class="btn btn-sm" type="button" title="화력 보충 +10 · 화속성 재료 ${furnaceMaterial(state, 1)}개" data-action="alchemy-do" data-op="heat">+10</button></div>
          </div>
          <div class="alchemy-gauge">
            <span>과열도 <b id="al-overheat">${Math.round(f.overheat)}</b>% <small id="al-overheat-label">${f.overheat >= 100 ? '잠금' : f.overheat >= 80 ? '주의' : '안전'}</small></span>
            <div class="alchemy-gauge-row">${bar(f.overheat, 100, 'is-overheat')}<button class="btn btn-sm" type="button" title="가마 냉각 −5%p · 영석 ${fmt(furnaceStones(state, FURNACE.heat.coolCost))}" data-action="alchemy-do" data-op="cool">−5%</button></div>
          </div>
          <div class="alchemy-gauge">
            <span>내구도 <b id="al-durability">${Math.round(f.durability)}</b>% <small id="al-durability-label">${f.durability < 20 ? '주의' : '양호'}</small></span>
            <div class="alchemy-gauge-row">${bar(f.durability, 100, 'is-durability')}<button class="btn btn-sm" type="button" title="정비하기 · 토삼 ${furnaceMaterial(state, 2)}개와 영석" data-action="alchemy-do" data-op="repair">정비</button></div>
            <div class="alchemy-gauge-actions">
              <button class="btn btn-sm" type="button" title="정밀도 수련 +1%p · 영석 ${fmt(furnaceStones(state, FURNACE.precision.trainingStone))} · 금련 ${furnaceMaterial(state, 2)}개" data-action="alchemy-do" data-op="precision">정밀도 수련</button>
              <button class="btn btn-sm btn-seal" type="button" data-action="alchemy-do" data-op="upgrade" ${upgrade ? '' : 'disabled'}>가마 승급${upgrade ? ` · ${fmt(furnaceStones(state, upgrade.stones))}` : ' · 최고급'}</button>
            </div>
          </div>
        </div>
        <div class="furnace-visual" title="${grade.name}(${grade.hanja}) · ${f.grade}급">
          <img src="${furnaceImageUrl(f.grade)}" alt="${grade.name}(${grade.hanja}) — ${f.grade}급 연단로" loading="lazy" />
        </div>
      </div>
      <div class="alchemy-furnace-queue">
        <div class="alchemy-furnace-queue-head"><span>제작 큐 <small>丹爐</small></span><small class="mono">${status.queue}/${status.queueSlots}칸</small></div>
        ${queueRowsHtml(state)}
      </div>
      <div class="alchemy-facts">
        <span class="fact-label" data-tip="오행별 숙련 레벨의 합계. 단약을 만들면 해당 오행 숙련이 오르고, 레벨이 높아질수록 제작 시간·재료·성공률·영석 비용이 개선된다.">가마 숙련</span>
        <span class="fact-value"><b>${furnaceMasteryTotal(state)} / 25</b> <small>오행 합계 · 최대 25</small></span>

        <span class="fact-label" data-tip="정밀도 수련으로 1%p씩 올린다. 제작 성공률을 그만큼 높여 준다. (일반 최대 +5%p, 돌파단 최대 +10%p)">정밀도</span>
        <span class="fact-value"><b>${(f.precision * 100).toFixed(0)}%</b> <small>성공률 +${(Math.min(f.precision, FURNACE.precision.commonMax) * 100).toFixed(0)}%p / 돌파 +${(Math.min(f.precision, FURNACE.precision.breakthroughMax) * 100).toFixed(0)}%p</small></span>

        <span class="fact-label" data-tip="가마 등급·숙련·정밀도·내구도를 모두 반영한 현재 제작 성공 확률. 제작에 등록할 때 이 값으로 확정된다.">제작 성공률</span>
        <span class="fact-value"><b>일반 ${((1 - rates.common) * 100).toFixed(1)}%</b> · <b>돌파단 ${((1 - rates.breakthrough) * 100).toFixed(1)}%</b></span>

        <span class="fact-label" data-tip="동시에 제작할 수 있는 단약 칸 수. 가마를 승급하면 늘어난다. 같은 단약을 추가하면 새 칸 대신 기존 제작 수량에 합쳐진다.">제작 슬롯</span>
        <span class="fact-value"><b>${status.queue} / ${status.queueSlots}칸</b></span>
      </div>
      <div class="alchemy-mastery-head">오행별 숙련 <small>해당 오행 재료로 단약을 만들면 상승 · 5레벨마다 보상</small></div>
      <div class="alchemy-element-mastery">${ELEMENT_IDS.map((el) => `<span style="--el-color:${ELEMENT_COLOR[el]}" data-tip="${el} 숙련 ${masteryLevel(state, el)}/5 · 5레벨 달성 시 칭호와 영석 5,000을 받는다.">${el} <b>${masteryLevel(state, el)}/5</b></span>`).join('')}</div>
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
    // 판정 결과 배지 — 실패·성공·대성공을 색과 문구로 확실히 구분한다. §연단기획서 6
    const badge = job.ready
      ? RESULT_BADGE[job.result?.outcome] || RESULT_BADGE.success
      : '';
    const failed = job.ready && job.result?.outcome === 'fail';
    const label = job.ready
      ? '수령 가능'
      : `제작 중 <span data-job-timer="${job.id}">${Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초</span>`;
    return `<div class="alchemy-queue-row">
      <div><b>${i + 1}. ${pill?.name || job.pillId} ×${job.quantity}</b> ${badge}<span class="hint">${label}</span></div>
      <span class="alchemy-bar is-queue" data-job-bar="${job.id}"><span style="width:${progress.toFixed(1)}%"></span></span>
      <div class="btn-row">
        ${job.ready ? `<button class="btn btn-sm ${failed ? '' : 'btn-seal'}" type="button" data-action="alchemy-claim" data-id="${job.id}">${failed ? '확인' : '수령'}</button>` : ''}
        <button class="btn btn-sm" type="button" data-action="alchemy-cancel" data-id="${job.id}">취소</button>
        <span class="hint">등록 시 성공률 ${((1 - job.failureRate) * 100).toFixed(1)}% · 가마 ${job.furnaceGrade}급</span>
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
      <div class="detail-scroll-head">연명단 <span>延命丹</span></div>
      ${yeonmyeongRow(state)}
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

// 연명단 — 보스 처치로만 얻는 특수 단약. 보관함에서 복용만 가능하다.
function yeonmyeongRow(state) {
  const have = Math.floor(state.cave.reagents.yeonmyeong || 0);
  const reagent = reagentById('yeonmyeong');
  return `<div class="facility-row">
    <div class="facility-info">
      <div class="facility-name">연명단 <small>延命丹 · 보유 ${have}</small></div>
      <div class="hint">${reagent?.desc || '복용하면 수명이 11년 늘어난다. 보스를 처치해야 얻는다.'}</div>
    </div>
    <button class="btn btn-sm" type="button" data-action="reagent-use" data-id="yeonmyeong" ${have < 1 ? 'disabled' : ''}>복용</button>
  </div>`;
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
          <div class="panel-head"><div class="panel-title">단약 제작 <small>丹方</small></div><span class="panel-aside" id="al-ready-hint">${ready > 0 ? `완료 ${ready}개 · 가마 큐에서 수령` : '제작할 단약을 고르면 여기에 표시된다'}</span></div>
          <div class="panel-body">${kinds}${selectedKind === 'common' ? grades : ''}<div class="alchemy-recipes">${recipeRows(state)}</div></div>
        </section>
      </div>`,
    store: inventoryPanel(state),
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
    const text = ready > 0 ? `완료 ${ready}개 · 가마 큐에서 수령` : '제작할 단약을 고르면 여기에 표시된다';
    if (readyHint.textContent !== text) readyHint.textContent = text;
  }
  const now = Date.now();
  document.querySelectorAll('[data-job-timer]').forEach((el) => {
    const job = state.alchemy.craftQueue.find((j) => j.id === el.dataset.jobTimer);
    if (job && !job.ready) el.textContent = `${Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초`;
  });
  // 제작 진행바 — 초 카운트와 함께 실시간으로 채워진다. 완료되면 100%.
  document.querySelectorAll('[data-job-bar]').forEach((el) => {
    const fill = el.firstElementChild;
    if (!fill) return;
    const job = state.alchemy.craftQueue.find((j) => j.id === el.dataset.jobBar);
    if (!job || job.ready) {
      fill.style.width = job ? '100%' : '0%';
      return;
    }
    const total = Math.max(1, job.finishAt - job.startedAt);
    const ratio = Math.max(0, Math.min(100, ((now - job.startedAt) / total) * 100));
    fill.style.width = `${ratio.toFixed(1)}%`;
  });
}

export const alchemySelected = () => ({ kind: selectedKind, recipe: selectedRecipe, grade: selectedGrade });
