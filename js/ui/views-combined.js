// 메뉴 하위 항목별 화면 렌더러/업dater
// 각 하위 항목은 하나의 콘텐츠만 보여준다(세로로 길게 쌓지 않는다).

import { renderCultivate, updateCultivate, renderBattle, updateBattle } from './views-cultivate.js';
import { renderGongfa, renderSpells, renderArtifacts } from './views-growth.js';
import { renderCodex, renderBonds, renderSect, renderDuel, renderRuins, updateRuins, updateBonds } from './views-world.js';
import { renderDaily } from './views-daily.js';
import { renderCave } from './views-cave.js';
import { renderAlchemy, updateAlchemy } from './views-alchemy.js';
import { renderLogbook } from './views-logbook.js';
import { renderPatchNotes } from './views-patches.js';
import { renderGraph } from './views-graph.js';
import { renderShare } from './views-share.js';
import { renderSystem } from './views-system.js';

function placeholder(title, hanja, desc) {
  return `<div class="view" data-view="placeholder">
    <div class="view-head">
      <h1 class="view-title">${title} <small>${hanja}</small></h1>
      <p class="view-desc">${desc}</p>
    </div>
    <div class="panel">
      <div class="panel-body">
        <div class="empty"><span class="seal">待</span><br />아직 준비 중인 길이다. 뒷날에 열릴 것이다.</div>
      </div>
    </div>
  </div>`;
}

const RENDERERS = {
  cultivate: renderCultivate,
  daily: renderDaily,
  graph: renderGraph,
  battle: renderBattle,
  duel: renderDuel,
  ruins: renderRuins,
  'daily-dungeon': () => placeholder('일일던전', '日一秘境', '날마다 새로 열리는 비밀의 던전.'),
  'daily-boss': () => placeholder('일일보스', '日一討伐', '날마다 모습을 드러내는 요괴.'),
  gongfa: renderGongfa,
  spells: renderSpells,
  artifacts: renderArtifacts,
  cave: renderCave,
  alchemy: renderAlchemy,
  bonds: renderBonds,
  sect: renderSect,
  codex: renderCodex,
  logbook: renderLogbook,
  patchnotes: renderPatchNotes,
  share: renderShare,
  system: renderSystem,
};

const UPDATERS = {
  cultivate: updateCultivate,
  battle: updateBattle,
  ruins: updateRuins,
  bonds: updateBonds,
  alchemy: updateAlchemy,
};

export function renderSubView(subId, state) {
  const fn = RENDERERS[subId] || RENDERERS.cultivate;
  return fn(state);
}

export function updateSubView(subId, state) {
  UPDATERS[subId]?.(state);
}