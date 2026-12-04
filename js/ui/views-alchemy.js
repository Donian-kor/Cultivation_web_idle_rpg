// 연단(鍊丹) 화면 — 가마 · 레시피 · 제작 큐 · 약전 · 도감 · 보유 단약
// 단약 1개 = 1행(좌 이미지 자리 / 우 4행). §연단기획서 2.1·4.3.7

import { PILLS, MATERIALS, RECIPES, FURNACE } from '../data/content.generated.js';
import { fmt } from '../core/util.js';
import { REAGENTS } from '../data/cave.js';
import { craftCost } from '../systems/cave.js';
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
  yakjeonCost,
  breakthroughRequirement,
} from '../systems/alchemy.js';
import { shopInfo, SHOP_DAILY_STOCK } from '../systems/economy.js';

let selectedKind = 'common';
let selectedRecipe = 'eumchuk';
let selectedGrade = 1;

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
    const effect = recipe.effect
      ? `${recipe.effect.kind === 'spirit' ? `영력 ${recipe.effect.seconds}초` : recipe.effect.kind === 'buff' ? `${recipe.effect.stat} +${Math.round(recipe.effect.value * 100)}% / ${recipe.effect.minutes}분` : '기 회복 + 생명 회복'}`
      : `돌파단 ${recipe.required}개 필요 · 대성공 미적용`;
    const affordable = preview.ok
      && Object.entries(preview.materials).every(([id, qty]) => materialCount(state, id) >= qty)
      && state.player.stones >= preview.stones
      && state.player.qi >= preview.qiCost;
    return `<div class="alchemy-row ${selected ? 'is-selected' : ''}" data-recipe="${recipe.id}">
      <button class="pill-placeholder" type="button" data-action="alchemy-recipe" data-id="${recipe.id}" aria-label="${recipe.name} 선택">
        <span class="visually-hidden">이미지 자리</span>
      </button>
      <div class="alchemy-row-body">
        <div class="alchemy-row-name">
          <button class="link-name" type="button" data-action="alchemy-recipe" data-id="${recipe.id}">${recipe.name}</button>
          <small>${recipe.hanja}</small>
          <span class="chip is-element" style="--el-color:${ELEMENT_COLOR[recipe.element === '오행' ? '목' : recipe.element] || '#6f6a5f'}">${recipe.element}</span>
          <span class="badge">제작</span>
        </div>
        <div class="hint">${recipe.desc}</div>
        <div class="alchemy-row-effect">${effect} · 등급 ${grade} · 실패 ${preview.ok ? `${(preview.failureRate * 100).toFixed(1)}%` : '—'}</div>
        <div class="alchemy-row-craft">
          <input class="qty-input" type="number" min="1" max="99" step="1" value="1" data-qty-for="${recipe.id}" aria-label="${recipe.name} 수량" />
          <button class="btn btn-sm btn-seal" type="button" data-action="alchemy-craft" data-id="${recipe.id}"
            ${affordable ? '' : 'disabled'}>제작 · ${preview.ok ? fmt(preview.stones) : '—'}</button>
          <span class="hint">${preview.ok ? `${(preview.timeMs / 1000).toFixed(1)}초 · 영력 ${Math.ceil(state.player.qi * recipe.qi)}` : '레시피 없음'}${preview.ok && !affordable ? ' · 재료/영석/영력 부족' : ''}</span>
        </div>
        <div class="alchemy-mats">${materials}</div>
        ${selected ? `<div class="hint">예상 시간 ${(craftTimeMs(state, 1) / 1000).toFixed(1)}초 · 기준 시각 ${new Date(now).toLocaleTimeString('ko-KR')}</div>` : ''}
      </div>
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
      <div class="alchemy-status-line" id="al-status" role="status">${status.label}</div>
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

function queuePanel(state) {
  const jobs = state.alchemy.craftQueue;
  const now = Date.now();
  const rows = jobs.length ? jobs.map((job, i) => {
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
  }).join('') : '<p class="hint">제작 중인 단약이 없다.</p>';
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">제작 큐 <small>丹爐</small></div><span class="panel-aside">${jobs.length}/${furnaceGradeData(state).queueSlots}칸</span></div>
    <div class="panel-body">${rows}</div>
  </section>`;
}

function yakjeonPanel(state) {
  const level = state.cave.facilities.yakjeon || 0;
  const auto = level > 4;
  const element = state.alchemy.yakjeon.element;
  const req = breakthroughRequirement(state.player.realm);
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">약전 <small>藥田</small></div><span class="panel-aside">${level}급${level > 4 ? ' · 자동' : ' · 수동'}</span></div>
    <div class="panel-body">
      <p class="hint">오행 재료를 기르는 밭. 1~4급은 수동 채집, 5급부터는 시간당 자동 채집(오프라인 포함).</p>
      ${level > 0 ? `<div class="alchemy-elements">${ELEMENT_IDS.map((el) => `<button class="chip is-element ${element === el ? 'is-active' : ''}" style="--el-color:${ELEMENT_COLOR[el]}" type="button" data-action="alchemy-element" data-id="${el}">${el}</button>`).join('')}</div>
      ${!auto ? `<button class="btn btn-sm" type="button" data-action="alchemy-collect">${element} 재료 채집</button>` : '<p class="hint">자동 채집 중 — 잠시 후 재료가 쌓인다.</p>'}` : '<p class="hint">동부에서 약전을 지어야 한다.</p>'}
      <div class="btn-row"><button class="btn btn-sm" type="button" data-action="facility-upgrade" data-id="yakjeon">약전 확장 · ${fmt(yakjeonCost(level))}</button></div>
      ${req ? `<p class="hint">다음 돌파단: ${PILLS[req.pill]?.name} · ${materialById(req.regionMaterial)?.name} 필요</p>` : ''}
    </div>
  </section>`;
}

function inventoryPanel(state) {
  const entries = Object.entries(state.alchemy.pills).filter(([, count]) => count > 0);
  const rows = entries.length ? entries.map(([id, count]) => {
    const pill = PILLS[id];
    const recipe = recipeById(id);
    const usable = recipe?.kind === 'common';
    return `<div class="facility-row alchemy-owned">
      <div class="facility-info">
        <div class="facility-name">${pill?.name || id} <small>${pill?.hanja || ''} · ${count}개</small></div>
        <div class="hint">${pill?.desc || ''}</div>
      </div>
      ${usable ? `<button class="btn btn-sm btn-seal" type="button" data-action="alchemy-use-pill" data-id="${id}">복용</button>` : '<span class="badge">돌파용</span>'}
    </div>`;
  }).join('') : '<p class="hint">보유한 연단 단약이 없다.</p>';
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">연단 보관함 <small>丹藥</small></div><span class="panel-aside">${entries.length}종</span></div>
    <div class="panel-body">${rows}</div>
  </section>`;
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

function shopPanel(state) {
  const rows = Object.values(PILLS).filter((p) => p.kind === 'shop').map((pill) => {
    const info = shopInfo(state, pill.id);
    const disabled = info.stock < 1 || info.cooldown > 0 || state.player.stones < info.price;
    return `<div class="facility-row">
      <div class="facility-info"><div class="facility-name">${pill.name} <small>${pill.hanja}</small> <span class="badge">즉석</span></div><div class="hint">${pill.desc} · 재고 ${info.stock}/${SHOP_DAILY_STOCK}</div></div>
      <button class="btn btn-sm" type="button" data-action="buy-pill" data-id="${pill.id}" ${disabled ? 'disabled' : ''}>즉석 · ${fmt(info.price)}</button>
    </div>`;
  }).join('');
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">즉석 상점 <small>丹藥鋪</small></div><span class="panel-aside">영석 소모</span></div>
    <div class="panel-body">${rows}</div>
  </section>`;
}

function legacyPanel(state) {
  const rows = REAGENTS.map((r) => {
    const have = state.cave.reagents[r.id] || 0;
    return `<div class="facility-row">
      <div class="facility-info"><div class="facility-name">${r.name} <small>${r.hanja} · 보유 ${have}</small></div><div class="hint">${r.desc}</div></div>
      <div class="btn-row">
        ${r.craftable !== false ? `<button class="btn btn-sm" type="button" data-action="reagent-craft" data-id="${r.id}">조제 · ${fmt(craftCost(state, r.id))}</button>` : ''}
        <button class="btn btn-sm" type="button" data-action="reagent-use" data-id="${r.id}" ${have < 1 ? 'disabled' : ''}>복용</button>
      </div>
    </div>`;
  }).join('');
  return `<section class="panel">
    <div class="panel-head"><div class="panel-title">구 연단 재료 <small>舊丹方</small></div><span class="panel-aside">이전 저장 호환</span></div>
    <div class="panel-body">${rows}</div>
  </section>`;
}

export function renderAlchemy(state) {
  const kinds = `<div class="alchemy-kinds">
    <button class="btn btn-sm ${selectedKind === 'common' ? 'btn-seal' : ''}" type="button" data-action="alchemy-kind" data-kind="common">일반 단약 ${Object.keys(RECIPES.common).length}종</button>
    <button class="btn btn-sm ${selectedKind === 'breakthrough' ? 'btn-seal' : ''}" type="button" data-action="alchemy-kind" data-kind="breakthrough">돌파단 ${Object.keys(RECIPES.breakthrough).length}종</button>
  </div>`;
  const grades = `<div class="alchemy-grades"><span class="hint">재료 등급</span>${[1, 2, 3, 4, 5].map((grade) => `<button class="chip ${selectedGrade === grade ? 'is-active' : ''}" type="button" data-action="alchemy-grade" data-grade="${grade}">${grade}급</button>`).join('')}</div>`;
  return `<div class="view" data-view="alchemy">
    <div class="view-head"><h2 class="view-title">연단 <small>鍊丹</small></h2><p class="view-desc">오행 재료와 영석, 영력으로 단약을 빚는다. 가마의 등급이 높을수록 안정적으로 다룬다.</p></div>
    <div class="alchemy-layout">
      <div class="alchemy-main">
        ${furnacePanel(state)}
        <section class="panel">
          <div class="panel-head"><div class="panel-title">단약 제작 <small>丹方</small></div><span class="panel-aside">좌 이미지 자리 · 우 4행</span></div>
          <div class="panel-body">${kinds}${selectedKind === 'common' ? grades : ''}<div class="alchemy-recipes">${recipeRows(state)}</div></div>
        </section>
        ${queuePanel(state)}
      </div>
      <div class="alchemy-side">
        ${yakjeonPanel(state)}
        ${inventoryPanel(state)}
        ${codexPanel(state)}
        ${shopPanel(state)}
        ${legacyPanel(state)}
      </div>
    </div>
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
  setText('al-status', status.label);
  const panel = document.querySelector('.alchemy-furnace');
  if (panel) panel.className = `panel alchemy-furnace ${statusClass(status.status)}`;
  const now = Date.now();
  document.querySelectorAll('[data-job-timer]').forEach((el) => {
    const job = state.alchemy.craftQueue.find((j) => j.id === el.dataset.jobTimer);
    if (job && !job.ready) el.textContent = `${Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초`;
  });
}

export const alchemySelected = () => ({ kind: selectedKind, recipe: selectedRecipe, grade: selectedGrade });
