// 선로(仙路) — 부트스트랩 · 게임 루프 · 조작

import { loadState, writeSave, exportSave, importSave, isImportFileSizeAllowed, settleReturn } from './core/save.js';
import { computeStats, realmLabel, createInitialState } from './core/state.js';
import { initLog, pushLog, renderLogs, setDockElements, setLogFilter, toggleDock, clearLogs, getLogFilter } from './core/log.js';
import { setHooks } from './core/runtime.js';
import { fmt, formatDuration } from './core/util.js';
import { sfx, setSound } from './core/audio.js';
import { recordMilestones, story } from './systems/logbook.js';
import {
  mountShell,
  renderTabs,
  updateTopbar,
  renderLedger,
  updateLedger,
  setWorkspace,
  openModal,
  closeModal,
  toast,
  SUB_TO_MAIN,
  MAIN_DEFAULT,
} from './ui/shell.js';
import { renderSubView, updateSubView } from './ui/views-combined.js';
import { initTips } from './ui/tips.js';
import { triggerBreakthroughFlash } from './ui/views-cultivate.js';
import { setFireColor } from './systems/fire-effect.js';
import { showTitleScreen } from './ui/title-screen.js';
import { setPage } from './ui/pager.js';
import { selectItem, setInvPage } from './ui/views-growth.js';
import { renderReincarnation, selectCodexRealm, selectCodexTab, selectMaterialSubTab, selectPillSubTab, selectRuin, selectBond, streamBondMessage } from './ui/views-world.js';
import { cardText, downloadCard } from './ui/views-share.js';
import { rollBattleEvent, resolveEvent } from './systems/events.js';
import { eventById } from './data/events.js';
import { collectStoryBeats, beatBodyHtml } from './systems/story.js';
import { reagentById } from './data/cave.js';
import {
  settleFurnace,
  settleCraftQueue,
  startCraft,
  claimCraft,
  cancelCraft,
  coolFurnace,
  repairFurnace,
  boostHeat,
  trainPrecision,
  upgradeFurnace,
  useAlchemyPill,
  collectYakjeon,
  setYakjeonElement,
  furnaceStatus,
  furnaceMasteryTotal,
  materialCount,
  materialById,
  regionMaterialProgressText,
  recipeById,
  furnaceStones,
  furnaceMaterial,
} from './systems/alchemy.js';
import {
  setAlchemyTab,
  setAlchemyKind,
  setAlchemyRecipe,
  setAlchemyGrade,
  setAlchemyStoredPill,
  setAlchemyStorePage,
  alchemySelected,
} from './ui/views-alchemy.js';
import { tickDaily, claimDaily } from './systems/daily.js';
import { upgradeFacility, craftReagent, useReagent } from './systems/cave.js';
import { sampleGraph } from './systems/graph.js';
import {
  tickCultivation,
  advanceStar,
  doBreakthrough,
  cultivateClick,
  reincarnate,
  buyPassive,
  buyDaein,
  buyCelestGate,
  canEnterRegion,
  setRegion,
  breakthroughInfo,
  canReincarnate,
  lifespanExpired,
  forceReincarnate,
  REINCARNATE_DAILY_LIMIT,
  setInheritance,
  buyLegacySlot,
} from './systems/progression.js';
import { updateCombat, challengeBoss, resetCombat, enemyStatsForRegion } from './systems/combat.js';
import {
  equipItem,
  unequipItem,
  sellItem,
  enhanceItem,
  usePill,
  buyPill,
  autoSellDuplicates,
  gradeCleanup,
  gradeCleanupPreview,
  equipTech,
  unequipTech,
  buyTechItem,
} from './systems/economy.js';
import {
  bondTalk,
  bondGift,
  joinSect,
  leaveSect,
  claimMission,
  rerollMissions,
  duel,
  startRuin,
  ruinChoice,
  abandonRuin,
  tickRuin,
} from './systems/world.js';
import { GONGFA, SPELLS, SPELL_MAX_LEVEL, techUpgradeNeed, techInstances } from './data/techniques.js';
import { ALL_MONSTERS, REGIONS, monsterStarOf } from './data/regions.js';
import { BONDS } from './data/world.js';
import { PILLS } from './data/items.js';
import { FURNACE } from './data/content.generated.js';
import { startFlashyTribulation, preloadLightning } from './tribulation-fx.js';
import { initAppVersion, formatVersion } from './core/version.js';

const CULTIVATE_CHANNEL_DURATION_MS = 9000;
let cultivateChannelTimer = null;
let cultivateChannelRaf = 0;
let tribulationActive = false;

function setCultivateParticleSpeed(art, rate) {
  if (!art) return;
  const spans = art.querySelectorAll('.hero-qi-particles span');
  for (const span of spans) {
    if (typeof span.getAnimations !== 'function') continue;
    for (const anim of span.getAnimations()) {
      if (anim.animationName === 'qiParticleInward' && Math.abs(anim.playbackRate - rate) > 0.005) {
        anim.playbackRate = rate;
      }
    }
  }
}

function startCultivateSpeedFlow(art, durationMs) {
  if (cultivateChannelRaf) {
    cancelAnimationFrame(cultivateChannelRaf);
    cultivateChannelRaf = 0;
  }
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  } catch { /* noop */ }

  const start = performance.now();
  const easeInOut = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);

  function tick(now) {
    const elapsed = now - start;
    if (!art.isConnected || elapsed >= durationMs) {
      setCultivateParticleSpeed(art, 1);
      cultivateChannelRaf = 0;
      return;
    }
    const u = elapsed / durationMs;
    let factor;
    if (u < 0.35) factor = easeInOut(u / 0.35);
    else if (u <= 0.65) factor = 1;
    else factor = easeInOut(1 - (u - 0.65) / 0.35);

    // 기본 속도(1.0x) → 최고(2.6x) → 기본 속도(1.0x)로 연속 가감속
    setCultivateParticleSpeed(art, 1 + 1.6 * factor);
    cultivateChannelRaf = requestAnimationFrame(tick);
  }
  cultivateChannelRaf = requestAnimationFrame(tick);
}

// 빌드 버전(package.json)을 헤더 배지에 반영 — 읽지 못하면 index.html의 표기를 그대로 둔다.
initAppVersion().then((v) => {
  if (!v) return;
  const el = document.querySelector('.brand-version');
  if (el) el.textContent = formatVersion(v);
});

let { state, offline, fresh } = loadState();
let resetting = false;
initLog(state);
applyEffectColors();

// 예전 해시 주소가 그대로 동작하도록 하위 메뉴 id로 연결한다
const SUB_ALIAS = {
  daily: 'daily',
  graph: 'graph',
  duel: 'duel',
  ruins: 'ruins',
  gongfa: 'growth',
  spells: 'growth',
  artifacts: 'growth',
  cave: 'cave',
  codex: 'codex',
  bonds: 'bonds',
  sect: 'sect',
  events: 'battle',
  logbook: 'logbook',
  share: 'share',
  system: 'system',
};

function resolveSub(id) {
  if (MAIN_DEFAULT[id]) return MAIN_DEFAULT[id];
  return SUB_ALIAS[id] || (SUB_TO_MAIN[id] ? id : 'cultivate');
}

let activeMain = 'cultivate';
let activeSub = 'cultivate';
let lastRuinSig = '';
let lastSave = Date.now();
let lastActiveAt = Date.now();
let tickCount = 0;

/* ── 화면 ───────────────────────────────────────── */

function renderActiveView() {
  setWorkspace(renderSubView(activeSub, state));
  updateSubView(activeSub, state);
  renderTabs(activeMain, activeSub);
  updateTopbar(state);
  renderLedger(state);
  updateLedger(state);
  // 전투 지역 스트립: 현재 전투 지역이 보이도록 스크롤
  // 재렌더로 scrollLeft가 0으로 리셋된 뒤, 같은 동기 블록에서 페인트 전 즉시 중앙 정렬(스크롤 애니메이션·되돌아감 없음)
  if (activeSub === 'battle' || activeSub === 'codex') {
    const strip = document.getElementById(activeSub === 'battle' ? 'bt-regions' : 'codex-regions');
    const active = strip && strip.querySelector('.is-active');
    if (strip && active) {
      const stripRect = strip.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const chipLeft = activeRect.left - stripRect.left + strip.scrollLeft; // 스크롤 콘텐츠 내 위치
      const target = chipLeft + activeRect.width / 2 - strip.clientWidth / 2;
      strip.scrollLeft = Math.max(0, target);
      // 실제 중앙으로 오차(패딩·테두리 등)를 한 번에 동기 보정 — 페인트 전, 애니메이션 없음
      const adjusted = (active.getBoundingClientRect().left + activeRect.width / 2) - (strip.getBoundingClientRect().left + strip.clientWidth / 2);
      if (adjusted) strip.scrollLeft = Math.max(0, strip.scrollLeft + adjusted);
    }
  }
}

function switchTab(subId, push = true) {
  const target = resolveSub(subId);
  activeSub = target;
  activeMain = SUB_TO_MAIN[target] || 'cultivate';
  if (push && location.hash !== `#${target}`) {
    history.replaceState(null, '', `#${target}`);
  }
  renderActiveView();
}

function refreshStats() {
  updateTopbar(state);
  updateLedger(state);
}

function refreshCombat() {
  if (activeSub === 'battle') updateSubView('battle', state);
}

// 유적 화면은 전체 재렌더 없이 바뀐 요소만 부분 갱신한다(전투 화면과 같은 방식).
function refreshRuins() {
  if (activeSub !== 'ruins') return;
  updateSubView('ruins', state);
  refreshStats();
}

/* ── 모달 ───────────────────────────────────────── */

function openReincarnation() {
  openModal({
    title: '환생 <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">還生</span>',
    sub: '도행을 쌓고 다시 연기의 자리로',
    body: renderReincarnation(state),
    wide: true,
  });
}

function applyEffectColors() {
  const root = document.documentElement;
  if (state.settings.qiColor) root.style.setProperty('--qi-color', state.settings.qiColor);
  if (state.settings.fireColor) {
    root.style.setProperty('--fire-color', state.settings.fireColor);
    setFireColor(state.settings.fireColor);
  }
}

function openSettings() {
  const stats = computeStats(state);
  const saved = new Date(state.savedAt || Date.now());
  const tribCount = Math.max(0, Math.min(30, Number(state.settings.tribulationCount ?? 30)));
  const tribFlash = state.settings.tribulationFlash !== false;
  const tribShake = state.settings.tribulationShake !== false;
  const sw = (key, on) => `<label class="switch">
        <input type="checkbox" data-setting="${key}"${on ? ' checked' : ''} />
        <span class="switch-track"></span>
      </label>`;
  const body = `
    <div class="set-grid">
    <div class="set-section">
      <div class="set-head">현황 <small>現況</small></div>
      <div class="set-row"><span>경지</span><span class="mono">${realmLabel(state.player.realm).name} ${state.player.star}성</span></div>
      <div class="set-row"><span>초당 영력</span><span class="mono">${fmt(stats.spiritRate)}</span></div>
      <div class="set-row"><span>마지막 저장</span><span class="mono">${saved.toLocaleTimeString('ko-KR')}</span></div>
      <div class="set-row"><span>수행 시간</span><span class="mono">${formatDuration(state.stats.playtime * 1000)}</span></div>
    </div>

    <div class="set-section">
      <div class="set-head">표시 · 동작 <small>顯示 · 動作</small></div>
      <div class="set-row"><span>기입자 색상</span><input type="color" id="qi-color" data-setting="qiColor" value="${state.settings.qiColor || '#e6c35f'}" class="set-color" /></div>
      <div class="set-row"><span>불꽃 색상</span><input type="color" id="fire-color" data-setting="fireColor" value="${state.settings.fireColor || '#ff8c1a'}" class="set-color" /></div>
      <div class="set-row"><span>자동 승급</span>${sw('autoAdvance', state.settings.autoAdvance)}</div>
      <div class="set-row"><span>효과음</span>${sw('sound', state.settings.sound !== false)}</div>
    </div>

    <div class="set-section is-wide">
      <div class="set-head">천겁 연출 · 광과민성 <small>天劫</small></div>
      <p class="hint" style="margin:0 0 4px">빛 번쩍임 민감(광과민성) 배려 — 연출을 줄이거나 끌 수 있다.</p>
      <div class="set-row"><span>천겁 벼락 갯수</span><span class="set-range"><input type="range" min="0" max="30" step="1" value="${tribCount}" data-setting="tribulationCount" /> <span class="mono" id="trib-count-val">${tribCount}</span></span></div>
      <div class="set-row"><span>화면 번쩍임</span>${sw('tribulationFlash', tribFlash)}</div>
      <div class="set-row"><span>화면 흔들림</span>${sw('tribulationShake', tribShake)}</div>
    </div>

    <div class="set-section is-wide">
      <div class="set-head">데이터 <small>資料</small></div>
      <div class="btn-row">
        <button class="btn btn-sm" type="button" data-action="export">저장 내보내기</button>
        <button class="btn btn-sm" type="button" data-action="import">저장 불러오기</button>
        <button class="btn btn-sm" type="button" data-action="clear-cache">캐시 초기화</button>
        <button class="btn btn-sm btn-seal" type="button" data-action="reset">처음부터</button>
      </div>
    </div>
    </div>
    <p class="hint" style="margin-top:12px">
      진행 상황은 이 브라우저의 localStorage에 저장된다. 서비스워커가 파일을 캐시하므로 오프라인에서도 이어서 수련할 수 있다.
    </p>
    <input type="file" id="import-file" accept="application/json" hidden />
  `;
  openModal({ title: '설정 <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">設定</span>', sub: '선로를 걷는 방식', body, wide: true });
}

/* 보관함 등급 정리 — 낮은 등급 법보 · 단약 · 기술서를 골라 한 번에 판매한다.
   선택지마다 개수·영석 합계를 미리 계산해 붙인다 — 고르기 전에 결과가 보이게. */
function openInventoryCleanup() {
  const note = (opts) => {
    const { sold, stones } = gradeCleanupPreview(state, opts);
    return sold > 0 ? `${fmt(sold)}개 · 영석 ${fmt(stones)}` : '없음';
  };
  const optRow = (input, label, hint) => `
    <label style="display:flex;align-items:center;gap:9px;padding:6px 2px;cursor:pointer">
      ${input}
      <span>${label}</span>
      ${hint ? `<span class="mono" style="margin-left:auto;font-size:11px;color:var(--ink-ghost)">${hint}</span>` : ''}
    </label>`;
  const optHead = (text, sub) => `
    <div style="margin:14px 0 2px;font-family:var(--serif);letter-spacing:.08em;border-bottom:1px solid var(--line-soft);padding-bottom:4px">
      ${text}${sub ? ` <small style="letter-spacing:.06em;opacity:.7;margin-left:4px">${sub}</small>` : ''}
    </div>`;
  const radio = (name, value, label, hint, checked) =>
    optRow(`<input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''} />`, label, hint);
  const body = `
    <p class="hint" style="margin:0 0 2px">고른 조건에 맞는 물건을 한 번에 판매한다 — 장착 중인 물건은 팔리지 않는다.</p>
    ${optHead('법보', '등급 기준')}
    ${radio('inv-cleanup-rarity', -1, '판매 안 함', '', false)}
    ${radio('inv-cleanup-rarity', 0, '범품(凡)만', note({ maxRarity: 0 }), true)}
    ${radio('inv-cleanup-rarity', 1, '영품(靈) 이하', note({ maxRarity: 1 }), false)}
    ${radio('inv-cleanup-rarity', 2, '보품(寶) 이하', note({ maxRarity: 2 }), false)}
    ${radio('inv-cleanup-rarity', 3, '선풍(仙) 이하', note({ maxRarity: 3 }), false)}
    ${optHead('기술서', '판매하면 그 공법·법술이 영구히 사라진다')}
    ${radio('inv-cleanup-tech', 'none', '판매 안 함', '', true)}
    ${radio('inv-cleanup-tech', 'lower', '더 높은 단을 보유한 기술서만', note({ tech: 'lower' }), false)}
    ${radio('inv-cleanup-tech', 'all', '미장착 기술서 전부', note({ tech: 'all' }), false)}
    ${optHead('단약', '복용해 둘 단약도 팔 수 있다')}
    ${optRow('<input type="checkbox" name="inv-cleanup-pills" />', '단약도 함께 판매', note({ pills: true }))}
    <p class="hint" style="margin:12px 0 0">기본 선택은 가장 안전한 조합이다 — 범품 법보만 판매한다.</p>
  `;
  openModal({
    title: '등급 정리 <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">整頓</span>',
    sub: '낮은 등급 · 필요 없는 물건 정리',
    body,
    actions: `<button class="btn" type="button" data-action="close-modal">취소</button>
      <button class="btn btn-seal-fill" type="button" data-action="inv-cleanup-confirm">판매 실행</button>`,
  });
}

function openMonsterCodex(id) {
  const m = ALL_MONSTERS.find((x) => x.id === id);
  if (!m) return;
  const region = REGIONS.find((r) => r.id === m.regionId);
  const kills = state.codex.monsters[id] || 0;
  // 전투와 같은 함수·같은 인자(환생 배수 포함)로 계산해 도감과 실제 수치가 어긋나지 않게 한다.
  const stats = enemyStatsForRegion(m, region, { boss: m.isBoss, reincarnations: state.player.reincarnations });
  const star = region ? monsterStarOf(region, m) : 1;
  openModal({
    title: `${m.name} <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">${m.hanja}</span>`,
    sub: `${region?.name || ''} · ${region ? realmLabel(region.requireRealm).name : ''} ${star}성 · ${m.isBoss ? `보스 · ${m.title}` : '요괴'} · 처치 ${kills}회`,
    body: `
      <p class="hint" style="margin-bottom:12px">${m.lore}</p>
      <p class="hint" style="margin-bottom:12px">전투 수치는 몬스터의 소경계(성)로 정해지며, 도감과 전투가 같은 기준을 씁니다. 장비·공법·환생으로 앞서 나가면 상대가 쉬워집니다.</p>
      <div class="kv"><dt>생명</dt><dd class="v">${fmt(stats.maxHp)}</dd></div>
      <div class="kv"><dt>공격</dt><dd class="v">${fmt(stats.atk)}</dd></div>
      <div class="kv"><dt>방어</dt><dd class="v">${fmt(stats.def)}</dd></div>
      <div class="kv"><dt>오행</dt><dd class="v">${m.element}</dd></div>
      ${m.isBoss ? `<div class="kv"><dt>특성</dt><dd class="v">${m.trait}</dd></div>` : ''}
    `,
  });
}

// 기술 상세 모달 — 도감 칸에서 연다. 보유한 기술서 인스턴스(단별)를 나열하고 장착·해제를 여기서 한다.
function openTechCodex(kind, techId) {
  const isGongfa = kind === 'gongfa';
  const tech = (isGongfa ? GONGFA : SPELLS).find((x) => x.id === techId);
  if (!tech) return;
  const maxLevel = isGongfa ? tech.maxLevel : SPELL_MAX_LEVEL;
  const kindName = isGongfa ? '공법' : '법술';
  const instances = techInstances(state, kind, techId);

  const rows = instances.length
    ? instances.map((item) => {
        const inSlot = isGongfa
          ? state.player.gongfa.equipped?.uid === item.uid
          : (state.player.spells.equipped || []).some((it) => it && it.uid === item.uid);
        const level = Math.max(1, Math.floor(item.level || 1));
        const maxed = level >= maxLevel;
        const progress = Math.floor(item.progress || 0);
        const need = techUpgradeNeed(level);
        return `<div class="mission-row">
          <div style="flex:1 1 auto;min-width:0">
            <div class="tech-name">
              <span class="nm" style="font-size:13px">${level}단</span>
              ${inSlot ? '<span class="chip is-cinnabar">장착 중</span>' : '<span class="chip">보관함</span>'}
            </div>
            <p class="hint" style="margin-top:2px">${maxed ? '완성 — 더는 승급하지 않는다' : `승급 진행 ${fmt(progress)}/${fmt(need)} — 같은 단의 기술서를 모으면 자동 승급`}</p>
          </div>
          ${inSlot
            ? `<button class="btn btn-sm" type="button" data-action="unequip-tech" data-uid="${item.uid}" data-modal="tech" title="해제하면 보관함으로 돌아간다">해제</button>`
            : `<button class="btn btn-sm btn-seal" type="button" data-action="equip-tech" data-uid="${item.uid}" data-modal="tech">
                ${isGongfa ? '장착 · 주공법' : '장착'}</button>`}
        </div>`;
      }).join('')
    : '<p class="hint">보유하지 않았다 — 기술서를 획득하면 보관함에 들어온다.</p>';

  openModal({
    title: `${tech.name} <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">${tech.hanja}</span>`,
    sub: `${kindName} · ${tech.element} · 최대 ${maxLevel}단`,
    body: `
      <p class="hint" style="margin-bottom:10px">${tech.desc}</p>
      ${rows}`,
  });
}

function openIntro() {
  openModal({
    title: '선로(仙路)에 오르다',
    sub: '먹 한 자루로 39개 지역을 걷는 기록',
    body: `
      <p class="hint" style="font-size:12.5px;line-height:1.9">
        영력은 저절로 쌓인다. <b>운기</b>를 눌러 한 번에 크게 끌어올리고, 12성에 이르면 <b>경지 돌파</b>로 다음 경지에 오른다.
        대승 12성에 닿으면 <b>환생</b>하여 영구 도행을 쌓을 수 있다.
      </p>
      <p class="hint" style="font-size:12px;line-height:1.9;margin-top:14px">
        전투는 멈추지 않는다. 지역을 골라 요괴를 베고, 보스를 토벌해 다음 길을 연다.
        공법·법술·법보로 몸을 세우고, 도감·인연·문파·비무·유적으로 이름을 남겨라.
      </p>
      <p class="hint" style="margin-top:14px">진행은 자동으로 저장된다. 창을 닫아도 수련은 조금씩 이어진다.</p>
    `,
    actions: '<button class="btn btn-primary" type="button" data-action="close-modal">첫 걸음을 딛는다</button>',
  });
}

// 수명 만료(강제 윤회) — 남은 환생 횟수를 5초간 작은 모달로 알렸다가 사라진다.
function openReincCountModal(remain, limit) {
  openModal({
    title: '수명 만료 <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">壽終</span>',
    sub: '수명이 다해 윤회했다',
    body: `<p class="hint" style="font-size:13px">오늘 남은 환생 횟수 <b class="cinnabar">${remain}</b> / ${limit}회</p>`,
    actions: '<button class="btn" type="button" data-action="close-modal">확인</button>',
  });
  setTimeout(() => closeModal(), 5000);
}

function openOfflineReport(report) {
  // 저장 검증을 통과한 값이지만, 표시 직전에 한 번 더 숫자로 방어한다.
  const lifeDrained = Number(report.lifeDrained) || 0;
  openModal({
    title: '폐관수련',
    sub: '자리를 비운 동안의 기록',
    body: `
      <p class="hint" style="font-size:13px;line-height:1.9">
        ${formatDuration(report.ms)} 동안 자리를 비웠다.<br />
        영력 <b class="cinnabar">${fmt(report.gain)}</b>이 쌓였다.<br />
        ${lifeDrained ? `세계의 시간이 <b class="cinnabar">${lifeDrained.toFixed(1)}년</b>만큼 흘렀다. (수명 −${lifeDrained.toFixed(1)}년)` : ''}
      </p>
      <p class="hint" style="margin-top:10px">
        돌파 가능: <b>${breakthroughInfo(state).canBreak ? '예' : '아니오'}</b><br />
        환생 가능: <b>${canReincarnate(state) ? '예' : '아니오'}</b>
      </p>
      <p class="hint" style="margin-top:10px">폐관수련 정산은 최대 8시간, 활성 수련의 80% 효율까지 인정된다.</p>
    `,
    actions: '<button class="btn btn-primary" type="button" data-action="close-modal">다시 수련한다</button>',
  });
}

/* ── 서사 모달 — 진행도에 맞춰 펼쳐지는 한 장(章) ── */

function showStoryModal(beat) {
  openModal({
    title: `${beat.title} <span style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">${beat.hanja}</span>`,
    sub: '수련기 — 이야기가 이어진다',
    body: beatBodyHtml(beat),
    actions: '<button class="btn btn-primary" type="button" data-action="close-modal">계속 걷는다</button>',
  });
}

/* ── 기연 모달 (전투 중 0.0025% 확률) ─────────────── */

const EVENT_MODAL_MS = 5000;
let eventTimerId = null;

function eventChoiceEnabled(state, choice) {
  if (!choice.cost?.reagent) return true;
  return (state.cave.reagents[choice.cost.reagent] || 0) >= 1;
}

function closeEventModal() {
  if (eventTimerId) {
    clearInterval(eventTimerId);
    eventTimerId = null;
  }
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  document.body.style.overflow = '';
}

function resolveEventChoice(index) {
  const res = resolveEvent(state, index);
  if (!res.ok) {
    // 선택이 성립하지 않으면 대기 상태를 풀어 다음 기연이 영구히 막히지 않게 한다.
    state.events.pending = null;
    state.events.nextAt = Date.now() + 60 * 1000;
    toast(res.msg, 'warn');
  } else {
    toast(`${res.text} ${res.parts.length ? res.parts.join(' · ') : ''}`, 'good');
  }
  closeEventModal();
  renderActiveView();
}

function showEventModal(event) {
  closeEventModal();
  const choices = event.choices
    .map((c, i) => {
      const need = c.cost?.reagent ? reagentById(c.cost.reagent)?.name : null;
      const enabled = eventChoiceEnabled(state, c);
      const reward = c.reward || {};
      const parts = [];
      if (reward.stones) parts.push(`영석 ${fmt(reward.stones)}`);
      if (reward.spiritScale) parts.push(`영력 ${reward.spiritScale}초 분량`);
      if (reward.dao) parts.push(`도행 ${reward.dao}`);
      if (reward.qi) parts.push('기 회복');
      if (reward.hp) parts.push(reward.hp > 0 ? '생명 회복' : '생명 감소');
      if (reward.reagent) parts.push(`${reagentById(reward.reagent)?.name || '재료'} 획득`);
      if (reward.contribution) parts.push(`공헌도 ${reward.contribution}`);
      return `<button class="btn event-choice" type="button" data-action="event-choice" data-index="${i}"${enabled ? '' : ' disabled'}>
        <span class="event-choice-label">${c.label}</span>
        <span class="event-choice-reward">${parts.join(' · ') || '없음'}${need ? ` · ${need} 1개 필요` : ''}</span>
      </button>`;
    })
    .join('');

  const root = document.getElementById('modal-root');
  if (!root) return;
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop event-backdrop';
  wrap.innerHTML = `
    <div class="modal event-modal" role="dialog" aria-modal="true" aria-label="기연">
      <div class="modal-head">
        <div>
          <div class="modal-title">${event.title} <small style="font-size:11px;letter-spacing:.2em;color:var(--ink-ghost)">${event.hanja}</small></div>
          <div class="modal-sub">기연 · 奇緣 — 길 위에서 마주친 인연</div>
        </div>
      </div>
      <div class="modal-body">
        <p class="event-desc">${event.desc}</p>
        <div class="event-choices">${choices}</div>
        <div class="event-countdown">
          <div class="bar is-thin"><div class="bar-fill" id="event-cd-bar" style="width:100%"></div></div>
          <p class="hint" id="event-cd-text">5초 안에 선택하지 않으면 무작위로 정해진다.</p>
        </div>
      </div>
    </div>`;
  root.append(wrap);
  document.body.style.overflow = 'hidden';

  const start = Date.now();
  eventTimerId = setInterval(() => {
    const left = EVENT_MODAL_MS - (Date.now() - start);
    const bar = document.getElementById('event-cd-bar');
    if (bar) bar.style.width = `${Math.max(0, (left / EVENT_MODAL_MS) * 100)}%`;
    if (left <= 0) {
      if (eventTimerId) {
        clearInterval(eventTimerId);
        eventTimerId = null;
      }
      // 선택 가능한 항목 중 무작위로 고른다(없으면 첫째)
      const enabledIdx = event.choices
        .map((c, i) => ({ c, i }))
        .filter(({ c }) => eventChoiceEnabled(state, c))
        .map(({ i }) => i);
      const pool = enabledIdx.length ? enabledIdx : [0];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      resolveEventChoice(pick);
    }
  }, 100);
}

// 처음부터(설정): 전체 초기화가 아니라 현재 플레이 중 캐릭터 슬롯 하나만 초기화한다.
// 다른 캐릭터 슬롯(characters[] 메타데이터 + 빈 슬롯 null) · activeCharacter · 현재 캐릭터 이름/성별은 보존한다.
// (그 슬롯의 진행·영력·도행·기억 조각·도인·동부·도감·인과·수명 등은 초기화.)
function resetActiveSlot() {
  const cur = window.__gameState;
  if (!cur) return;
  const prevChars = Array.isArray(cur.characters) ? cur.characters.slice(0, 3) : [];
  while (prevChars.length < 3) prevChars.push(null); // 고정 3슬롯, 빈 자리 null 보존
  const active = cur.activeCharacter;
  const name = cur.player?.name || '무명';
  const avatar = cur.player?.avatar === 'female' ? 'female' : 'male';

  const fresh = createInitialState();
  fresh.characters = prevChars;                      // 모든 슬롯 + 다른 슬롯 보존
  fresh.activeCharacter = active >= 0 ? active : -1; // 현재 슬롯 유지
  fresh.player.name = name;                          // 현재 캐릭터 이름/성별 유지
  fresh.player.avatar = avatar;

  window.__gameState = fresh;
  writeSave(fresh);
}

function handleAction(action, target) {
  switch (action) {
    case 'page':
      setPage(target.dataset.key, Number(target.dataset.page));
      renderActiveView();
      break;

    case 'tab':
      switchTab(target.dataset.tab);
      break;

    case 'subtab':
      switchTab(target.dataset.tab);
      break;

    case 'cultivate': {
      const res = cultivateClick(state);
      if (!res.ok) toast(`쿨타임 ${Math.ceil(res.wait / 1000)}초 후 다시 운기할 수 있다.`);
      else {
        toast(`영력 +${fmt(res.gain)}`, 'good');
        const art = document.querySelector('.cultivate-art');
        if (art) {
          art.classList.add('is-channeling');
          startCultivateSpeedFlow(art, CULTIVATE_CHANNEL_DURATION_MS);
          clearTimeout(cultivateChannelTimer);
          cultivateChannelTimer = setTimeout(
            () => art.classList.remove('is-channeling'),
            CULTIVATE_CHANNEL_DURATION_MS,
          );
        }
      }
      refreshStats();
      if (activeSub === 'cultivate') updateSubView('cultivate', state);
      break;
    }

    case 'advance': {
      const steps = advanceStar(state);
      if (!steps) toast('아직 영력이 모자라다.');
      else toast(`${steps}성 승급`, 'good');
      refreshStats();
      break;
    }

    case 'set-inheritance': {
      const kind = target.dataset.kind;
      const entry = kind === 'none' ? null
        : kind === 'equipment' ? { kind, slot: target.dataset.slot }
        : kind === 'gongfa' ? { kind, uid: target.dataset.id }
        : { kind, id: target.dataset.id };
      const res = setInheritance(state, entry);
      if (!res.ok) toast(res.msg, 'warn');
      else if (res.cleared) toast('계승을 모두 해제했다.', 'good');
      else if (res.removed) toast('계승을 해제했다.', 'good');
      else toast('계승 대상을 선택했다.', 'good');
      openReincarnation();
      refreshStats();
      break;
    }

    case 'buy-legacy-slot': {
      const res = buyLegacySlot(state);
      toast(res.msg, res.ok ? 'good' : 'warn');
      openReincarnation();
      refreshStats();
      break;
    }

    case 'breakthrough': {
      if (tribulationActive) break;
      const info = breakthroughInfo(state);
      if (info.isMax) { toast('이미 도조의 끝에 섰다.', 'warn'); break; }
      if (!info.atTwelve) { toast('12성에 이르러야 돌파할 수 있다.', 'warn'); break; }
      const cd = state.progress.breakthroughCooldownUntil || 0;
      if (Date.now() < cd) { toast('돌파 쿨다운 중이다.', 'warn'); break; }
      // 준비물 체크리스트는 수련 화면 서사("다음 걸음")에 있다 — 조건이 갖춰지면 바로 연출로 들어간다.
      tribulationActive = true;
      startFlashyTribulation(() => {
        const res = doBreakthrough(state);
        if (!res.ok) toast(res.msg, 'warn');
        else {
          toast('경지 돌파', 'good');
          triggerBreakthroughFlash();
          refreshStats();
          if (activeSub === 'cultivate') updateSubView('cultivate', state);
        }
        tribulationActive = false;
        return res;
      }, {
        intensity: 1,
        flash: state.settings.tribulationFlash !== false,
        shake: state.settings.tribulationShake !== false,
        maxBolts: state.settings.tribulationCount ?? 30
      });
      break;
    }
  
  
    case 'reincarnate':
      openReincarnation();
      break;

    case 'do-reincarnate': {
      const res = reincarnate(state);
      if (!res.ok) toast(res.msg, 'warn');
      else {
        toast(`환생 · 도행 +${fmt(res.gain)}`, 'good');
        closeModal();
        renderActiveView();
      }
      break;
    }

    case 'buy-passive': {
      const res = buyPassive(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else openReincarnation();
      break;
    }

    case 'buy-daein': {
      const res = buyDaein(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else openReincarnation();
      break;
    }

    case 'buy-gate': {
      const res = buyCelestGate(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else openReincarnation();
      break;
    }

    case 'set-element': {
      const el = target.dataset.el;
      state.player.element = el;
      pushLog('system', `오행을 ${el}로 바꾸었다.`);
      renderActiveView();
      break;
    }

    case 'select-region': {
      const index = Number(target.dataset.index);
      if (!canEnterRegion(state, index)) {
        toast('아직 이 지역에 들어설 수 없다.', 'warn');
        break;
      }
      setRegion(state, index);
      resetCombat(state);
      renderActiveView();
      break;
    }

    case 'challenge-boss': {
      challengeBoss(state);
      if (activeSub !== 'battle') switchTab('battle');
      else updateSubView('battle', state);
      toast('보스와 마주 섰다.', 'warn');
      break;
    }

    case 'codex-tech':
      openTechCodex(target.dataset.kind, target.dataset.id);
      break;

    case 'equip-tech': {
      const res = equipTech(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`${res.name || ''} ${res.level}단 장착`, 'good');
      renderActiveView();
      refreshStats();
      // 도감 모달에서 누른 버튼이면 최신 상태로 모달을 다시 연다.
      if (target.dataset.modal === 'tech' && res.ok) {
        const item = state.player.gongfa.equipped?.uid === target.dataset.uid
          ? state.player.gongfa.equipped
          : (state.player.spells.equipped || []).find((it) => it && it.uid === target.dataset.uid);
        if (item) openTechCodex(item.type, item.techId);
      }
      break;
    }

    case 'unequip-tech': {
      const res = unequipTech(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`${res.name || ''} 해제 — 보관함으로 돌아왔다`, 'good');
      renderActiveView();
      refreshStats();
      if (target.dataset.modal === 'tech' && res.ok) {
        const item = state.inventory.find((it) => it.uid === target.dataset.uid);
        if (item) openTechCodex(item.type, item.techId);
      }
      break;
    }

    case 'buy-tech': {
      const kind = target.dataset.kind;
      const level = Number(target.dataset.level) || 1;
      const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === target.dataset.id);
      const res = buyTechItem(state, kind, target.dataset.id, level);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`${tech?.name || ''}서${level > 1 ? ` ${level}단` : ''} 구매 — 영석 ${fmt(res.price)}`, 'good');
      renderActiveView();
      refreshStats();
      break;
    }

    case 'select-item':
      selectItem(target.dataset.uid);
      renderActiveView();
      break;

    case 'equip': {
      const res = equipItem(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      selectItem(null);
      renderActiveView();
      break;
    }

    case 'unequip': {
      const res = unequipItem(state, target.dataset.slot);
      if (!res.ok) toast(res.msg, 'warn');
      renderActiveView();
      break;
    }

    case 'sell': {
      const res = sellItem(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`영석 +${fmt(res.price)}`, 'good');
      selectItem(null);
      renderActiveView();
      break;
    }

    case 'enhance': {
      const res = enhanceItem(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('단련 완료', 'good');
      renderActiveView();
      break;
    }

    case 'use-pill': {
      const res = usePill(state, target.dataset.uid);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('단약을 복용했다.', 'good');
      selectItem(null);
      renderActiveView();
      break;
    }

    case 'buy-pill': {
      const res = buyPill(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`${PILLS[target.dataset.id].name} 구매`, 'good');
      renderActiveView();
      break;
    }

    case 'autosell': {
      const gained = autoSellDuplicates(state);
      toast(gained > 0 ? `중복 정리 · 영석 +${fmt(gained)}` : '정리할 중복이 없다.');
      renderActiveView();
      break;
    }

    case 'inv-cleanup': {
      openInventoryCleanup();
      break;
    }

    case 'inv-cleanup-confirm': {
      const checkedValue = (name) => document.querySelector(`input[name="${name}"]:checked`)?.value;
      const maxRarity = Number(checkedValue('inv-cleanup-rarity'));
      const pills = !!document.querySelector('input[name="inv-cleanup-pills"]:checked');
      const tech = checkedValue('inv-cleanup-tech') || 'none';
      closeModal();
      const res = gradeCleanup(state, {
        maxRarity: Number.isFinite(maxRarity) ? maxRarity : -1,
        pills,
        tech,
      });
      if (res.sold > 0) {
        selectItem(null);
        toast(`등급 정리 · ${fmt(res.sold)}개 판매 · 영석 +${fmt(res.stones)}`, 'good');
      } else {
        toast('정리할 물건이 없다.');
      }
      renderActiveView();
      break;
    }

    case 'inv-page': {
      setInvPage(Number(target.dataset.page));
      renderActiveView();
      break;
    }

    case 'talk': {
      const res = bondTalk(state, target.dataset.id);
      renderActiveView();
      if (!res.ok) toast(res.msg, 'warn');
      else {
        const npc = BONDS.find((b) => b.id === target.dataset.id);
        streamBondMessage(target.dataset.id, res.line);
        toast(`${npc.name}: ${res.line}`, 'good');
      }
      break;
    }

    case 'select-bond': {
      selectBond(target.dataset.id);
      renderActiveView();
      break;
    }

    case 'gift': {
      const res = bondGift(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('선물을 건넸다.', 'good');
      renderActiveView();
      break;
    }

    case 'join-sect': {
      const res = joinSect(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      renderActiveView();
      break;
    }

    case 'leave-sect': {
      leaveSect(state);
      renderActiveView();
      break;
    }

    case 'claim-mission': {
      const res = claimMission(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`영석 +${fmt(res.stones)}`, 'good');
      renderActiveView();
      break;
    }

    case 'refresh-missions': {
      const res = rerollMissions(state);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`새 임무를 받았다. 영석 ${fmt(res.cost)} 사용.`, 'good');
      renderActiveView();
      break;
    }

    case 'duel': {
      const res = duel(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else if (res.win) toast(`비무 승리 · 영석 +${fmt(res.reward)}`, 'good');
      else toast(`비무 패배 · 영석 -${fmt(res.loss)}`, 'warn');
      renderActiveView();
      break;
    }

    case 'start-ruin': {
      const res = startRuin(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      refreshRuins();
      break;
    }

    case 'select-ruin': {
      selectRuin(target.dataset.id);
      refreshRuins();
      break;
    }

    case 'ruin-choice': {
      const res = ruinChoice(state, Number(target.dataset.index));
      if (!res.ok) toast(res.msg, 'warn');
      else toast(res.good ? '좋은 결과였다.' : '대가를 치렀다.', res.good ? 'good' : 'warn');
      refreshRuins();
      break;
    }

    case 'abandon-ruin': {
      abandonRuin(state);
      refreshRuins();
      break;
    }

    case 'codex-realm':
      selectCodexRealm(Number(target.dataset.index));
      renderActiveView();
      break;

    case 'codex-tab':
      selectCodexTab(target.dataset.tab);
      renderActiveView();
      break;

    case 'codex-mat-tab':
      selectMaterialSubTab(target.dataset.tab);
      renderActiveView();
      break;

    case 'codex-pill-tab':
      selectPillSubTab(target.dataset.tab);
      renderActiveView();
      break;

    case 'codex-monster':
      openMonsterCodex(target.dataset.id);
      break;

    case 'event-choice': {
      resolveEventChoice(Number(target.dataset.index));
      break;
    }

    case 'daily-claim': {
      const res = claimDaily(state, target.dataset.key);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(`영석 +${fmt(res.stones)} · 도행 +${res.dao}`, 'good');
      renderActiveView();
      break;
    }

    case 'facility-upgrade': {
      const res = upgradeFacility(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('동부 시설을 확장했다.', 'good');
      renderActiveView();
      break;
    }

    case 'alchemy-tab': {
      setAlchemyTab(target.dataset.tab);
      renderActiveView();
      break;
    }

    case 'alchemy-kind': {
      setAlchemyKind(target.dataset.kind);
      renderActiveView();
      break;
    }

    case 'alchemy-select-pill': {
      setAlchemyStoredPill(target.dataset.id);
      renderActiveView();
      break;
    }

    case 'alchemy-store-page': {
      setAlchemyStorePage(target.dataset.page);
      renderActiveView();
      break;
    }

    case 'alchemy-recipe': {
      setAlchemyRecipe(target.dataset.id);
      renderActiveView();
      break;
    }

    case 'alchemy-grade': {
      setAlchemyGrade(target.dataset.grade);
      renderActiveView();
      break;
    }

    case 'alchemy-craft': {
      const id = target.dataset.id;
      const input = document.querySelector(`[data-qty-for="${id}"]`);
      const qty = Math.max(1, Math.floor(Number(input?.value) || 1));
      const recipe = recipeById(id);
      const grade = recipe?.kind === 'breakthrough' ? recipe.grade : alchemySelected().grade;
      const res = startCraft(state, id, grade, qty);
      if (!res.ok) toast(res.msg, 'warn');
      else if (res.merged) toast(`${recipe.name} ${qty}개를 기존 제작에 추가 · 총 ${res.job.quantity}개`, 'good');
      else toast(`${recipe.name} ${qty}개 제작 등록 · ${(res.preview.successRate * 100).toFixed(1)}% 성공률`, 'good');
      renderActiveView();
      break;
    }

    case 'alchemy-claim': {
      const res = claimCraft(state, target.dataset.id);
      // 판정 결과를 톤과 문구로 확실히 구분한다 — 실패는 경고, 대성공은 강조. §연단기획서 6
      if (!res.ok) toast(res.msg, 'warn');
      else if (res.outcome === 'fail') toast(`${res.pillName || '단약'} 제작 실패 — 단약을 얻지 못했다.`, 'warn');
      else if (res.outcome === 'great') toast(`${res.pillName || '단약'} ${res.qty}개 수령 — 대성공!`, 'good');
      else toast(`${res.pillName || '단약'} ${res.qty}개 수령 — 성공`, 'good');
      renderActiveView();
      break;
    }

    case 'alchemy-cancel': {
      const res = cancelCraft(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('제작을 취소했다. 투입한 재료는 돌아오지 않는다.');
      renderActiveView();
      break;
    }

    case 'alchemy-element': {
      const res = setYakjeonElement(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else renderActiveView();
      break;
    }

    case 'alchemy-collect': {
      const res = collectYakjeon(state);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(res.msg, res.gains.length ? 'good' : undefined);
      renderActiveView();
      break;
    }

    case 'alchemy-use-pill': {
      const res = useAlchemyPill(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(res.text, 'good');
      renderActiveView();
      break;
    }

    case 'alchemy-do': {
      const op = target.dataset.op;
      const status = furnaceStatus(state);
      const descriptions = {
        heat: `화력 ${Math.round(status.heat)} → +10 · 과열도 +2%p (화속성 재료 ${furnaceMaterial(state, 1)}개)`,
        cool: `과열도 ${Math.round(status.overheat)}% → -5%p · 영석 ${fmt(furnaceStones(state, FURNACE.heat.coolCost))} 소모`,
        repair: `내구도 ${Math.round(status.durability)}% → 100% · 토삼 ${furnaceMaterial(state, 2)}개와 영석 소모`,
        precision: `정밀도 ${(status.precision * 100).toFixed(0)}% → 성공률 +1%p · 영석 ${fmt(furnaceStones(state, FURNACE.precision.trainingStone))} · 금련 ${furnaceMaterial(state, 2)}개`,
        upgrade: '영석·가마 부품·지역 특수재료를 소모하고 가마를 승급한다. 과열도 0% · 내구도 100%로 정비된다.',
      };
      const labels = { heat: '화력 보충', cool: '가마 냉각', repair: '가마 정비', precision: '정밀도 수련', upgrade: '가마 승급' };
      let body = `<p>${descriptions[op] || ''}</p><p class="hint">${status.label}</p>`;
      if (op === 'upgrade') {
        const cur = state.alchemy.furnace.grade;
        const next = FURNACE.grades[cur]; // 다음 등급
        const up = next?.upgrade;
        if (up) {
          const mark = (ok) => (ok ? '✅' : '❌');
          const stones = furnaceStones(state, up.stones);
          const partQty = furnaceMaterial(state, up.partQty);
          const regionQty = furnaceMaterial(state, up.regionQty);
          body = `<div class="breakthrough-check">
            <div>목표 — ${next.name}(${next.hanja}) ${cur + 1}급 · 해금: ${up.process}</div>
            <div>${mark(state.player.stones >= stones)} 영석 ${fmt(state.player.stones)} / ${fmt(stones)}</div>
            <div>${mark(materialCount(state, up.part) >= partQty)} ${materialById(up.part)?.name || up.part} ${materialCount(state, up.part)} / ${partQty}</div>
            <div>${mark(materialCount(state, up.regionMaterial) >= regionQty)} ${materialById(up.regionMaterial)?.name || up.regionMaterial} ${materialCount(state, up.regionMaterial)} / ${regionQty}</div>
            <div>${mark(state.player.realm >= up.realm)} ${realmLabel(up.realm).name} 경지 이상 (현재 ${realmLabel(state.player.realm).name})</div>
            <div>${mark(furnaceMasteryTotal(state) >= up.mastery)} 가마 숙련 ${furnaceMasteryTotal(state)} / ${up.mastery}</div>
          </div>
          <p class="hint">승급 즉시 과열도 0% · 내구도 100%로 정비되며, 제작 중인 큐는 그대로 유지됩니다.</p>`;
        }
      }
      openModal({
        title: labels[op] || '연단 가마',
        sub: '현재값 · 변경값 · 소모 자원',
        body,
        actions: `<button class="btn" type="button" data-action="close-modal">취소</button>
          <button class="btn btn-seal-fill" type="button" data-action="alchemy-confirm" data-op="${op}">실행</button>`,
      });
      break;
    }

    case 'alchemy-confirm': {
      closeModal();
      const op = target.dataset.op;
      const actions = { heat: boostHeat, cool: coolFurnace, repair: repairFurnace, precision: trainPrecision, upgrade: upgradeFurnace };
      const res = actions[op]?.(state);
      if (res && !res.ok) toast(res.msg, 'warn');
      else if (res) toast('가마를 조정했다.', 'good');
      renderActiveView();
      break;
    }

    case 'reagent-craft': {
      const res = craftReagent(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast('재료를 조제했다.', 'good');
      renderActiveView();
      break;
    }

    case 'reagent-use': {
      const res = useReagent(state, target.dataset.id);
      if (!res.ok) toast(res.msg, 'warn');
      else toast(res.text, 'good');
      renderActiveView();
      break;
    }

    case 'logbook-story': {
      if (!story(state)) toast('오늘은 이미 충분히 적었다.');
      else toast('한 줄을 남겼다.', 'good');
      renderActiveView();
      break;
    }

    case 'share-copy': {
      const text = cardText(state);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('수련 카드를 복사했다.', 'good')).catch(() => toast('복사하지 못했다.', 'warn'));
      } else {
        toast('이 브라우저는 복사를 지원하지 않는다.', 'warn');
      }
      break;
    }

    case 'share-png':
      downloadCard(state);
      toast('수련 카드를 저장했다.', 'good');
      break;

    case 'toggle-sound': {
      state.settings.sound = !state.settings.sound;
      setSound(state.settings.sound);
      if (state.settings.sound) sfx('click');
      openSettings();
      break;
    }

    case 'toggle-tribulation-flash': {
      // 광과민성 배려: 화면 번쩍임 on/off (기본 켜짐)
      state.settings.tribulationFlash = state.settings.tribulationFlash === false;
      toast(`화면 번쩍임 ${state.settings.tribulationFlash ? '켜짐' : '꺼짐'}`);
      openSettings();
      break;
    }

    case 'settings':
      openSettings();
      break;

    case 'toggle-auto': {
      state.settings.autoAdvance = !state.settings.autoAdvance;
      toast(`자동 승급 ${state.settings.autoAdvance ? '켜짐' : '꺼짐'}`);
      openSettings();
      break;
    }

    case 'export':
      exportSave(state);
      toast('저장 파일을 내보냈다.');
      break;

    case 'import': {
      const input = document.getElementById('import-file');
      if (input) input.click();
      break;
    }

    case 'clear-cache': {
      if ('caches' in window) {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).then(() => {
          toast('캐시를 비웠다. 새로고침하면 최신 파일을 받는다.');
        });
      } else {
        toast('이 브라우저는 캐시를 지원하지 않는다.');
      }
      break;
    }

    case 'reset': {
      openModal({
        title: '처음부터',
        sub: '되돌릴 수 없다',
        body: '<p class="hint">모든 진행과 도행이 사라진다. 정말 처음부터 걷겠는가?</p>',
        actions: `
          <button class="btn" type="button" data-action="close-modal">취소</button>
          <button class="btn btn-seal" type="button" data-action="confirm-reset">처음부터 걷는다</button>
        `,
      });
      break;
    }

    case 'confirm-reset': {
      resetting = true;
      resetActiveSlot(); // 전체 초기화가 아니라 현재 플레이 중 캐릭터 슬롯만 초기화 (다른 슬롯 보존)
      sessionStorage.removeItem('seonro.entered');
      location.reload();
      break;
    }

    case 'close-modal':
      closeModal();
      break;

    case 'modal-backdrop':
      closeModal();
      break;

    default:
      break;
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'modal-backdrop' && event.target !== target) return;
  sfx('click');
  handleAction(action, target);
});

// 모바일: 항목(기술서·단약 상품)을 터치하면 자세한 설명을 3초간 보여준다.
// 설명 숨김은 css/mobile.css(880px 이하)가 담당하며, 여기서는 표시 클래스만 부여한다.
// PC에서는 설명이 항상 보이므로 이 클래스가 붙어도 화면 변화가 없다.
const DESC_REVEAL_MS = 3000;
const DESC_REVEAL_TARGET = '.view[data-view="shop"] .mission-row';
document.addEventListener('click', (event) => {
  const row = event.target.closest(DESC_REVEAL_TARGET);
  if (!row) return;
  if (event.target.closest('button')) return; // 단추 조작이 우선 — 설명을 띄우지 않는다
  row.classList.add('is-desc-reveal');
  clearTimeout(row._descRevealTimer);
  row._descRevealTimer = setTimeout(() => row.classList.remove('is-desc-reveal'), DESC_REVEAL_MS);
});

document.getElementById('app')?.addEventListener('input', (event) => {
  const el = event.target.closest('[data-lab]');
  if (!el) return;
  state.labParams = state.labParams || { spiritMult: 1, costMult: 1 };
  state.labParams[el.dataset.lab] = Number(el.value);
  const label = document.getElementById(`lab-${el.dataset.lab}`);
  if (label) label.textContent = `${Number(el.value).toFixed(1)}×`;
});

document.addEventListener('change', (event) => {
  if (event.target.id !== 'import-file' && !event.target.dataset.setting) return;

  // 색상 설정 변경
  if (event.target.dataset.setting) {
    const key = event.target.dataset.setting;
    if (key === 'qiColor' || key === 'fireColor') {
      state.settings[key] = event.target.value;
      applyEffectColors();
    }
    if (key === 'tribulationCount') {
      const n = Math.max(0, Math.min(30, Math.floor(Number(event.target.value) || 0)));
      state.settings.tribulationCount = n;
      const label = document.getElementById('trib-count-val');
      if (label) label.textContent = String(n);
    }
    if (key === 'autoAdvance') state.settings.autoAdvance = !!event.target.checked;
    if (key === 'tribulationFlash') state.settings.tribulationFlash = !!event.target.checked;
    if (key === 'tribulationShake') state.settings.tribulationShake = !!event.target.checked;
    if (key === 'sound') {
      state.settings.sound = !!event.target.checked;
      setSound(state.settings.sound);
      if (state.settings.sound) sfx('click');
    }
    return;
  }

  const file = event.target.files?.[0];
  if (!file) return;
  if (!isImportFileSizeAllowed(file.size)) {
    event.target.value = '';
    toast('저장 파일은 2 MiB 이하만 불러올 수 있다.', 'warn');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const next = importSave(String(reader.result));
      // 새로고침 전 pagehide/beforeunload가 옛 state를 덮어쓰지 않도록 메모리 상태도 교체한다
      state = next;
      window.__gameState = next; // 툴팁·저장 훅이 즉시 새 상태를 보도록 함께 교체
      initLog(next); // 로그 모듈의 stateRef를 새 상태로 갱신(0.6초 내 pushLog 오염 방지)
      writeSave(state);
      toast('저장을 불러왔다. 새로고침한다.', 'good');
      setTimeout(() => location.reload(), 600);
    } catch (err) {
      console.warn('저장 불러오기 실패', err);
      toast('불러오지 못했다. 파일을 확인하라.', 'warn');
    }
  };
  reader.readAsText(file);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  // 기연 모달은 선택해야 닫히므로 Escape로 닫지 않는다(5초 뒤 자동 선택).
  if (eventTimerId) return;
  closeModal();
});

window.addEventListener('hashchange', () => {
  const target = resolveSub(location.hash.replace('#', ''));
  if (target !== activeSub) switchTab(target, false);
});

/* ── 기록창 ─────────────────────────────────────── */

function mountLogDock() {
  const dock = document.getElementById('logdock');
  const list = document.getElementById('log-list');
  setDockElements(dock, list);
  renderLogs();
  setLogFilter(getLogFilter());

  document.getElementById('log-filters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-log-filter]');
    if (btn) setLogFilter(btn.dataset.logFilter);
  });

  document.getElementById('log-clear')?.addEventListener('click', () => {
    clearLogs();
    toast('기록창을 비웠다.');
  });

  let collapsed = false;
  document.getElementById('log-toggle')?.addEventListener('click', (e) => {
    collapsed = !collapsed;
    toggleDock(collapsed);
    e.currentTarget.textContent = collapsed ? '펼치기' : '접기';
  });

  // 좁은 화면에서는 장부를 접어 두고 필요할 때만 덮어쓴다
  document.getElementById('btn-ledger')?.addEventListener('click', () => {
    document.body.classList.toggle('ledger-open');
  });
}

/* ── 루프 ───────────────────────────────────────── */

let lastTick = performance.now();

function gameTick() {
  const now = performance.now();
  const dt = Math.min(0.6, (now - lastTick) / 1000);
  lastTick = now;
  if (document.hidden) return;

  // 이번 틱의 능력치를 한 번만 계산해 수련·일일 과제가 함께 쓴다.
  const tickStats = computeStats(state);
  tickCultivation(state, dt, tickStats);
  // 천수 완료 — 수명이 다하면 자동으로 윤회한다(게이트·일일 횟수 우회). §수명기획서 4.4
  if (lifespanExpired(state)) {
    const res = forceReincarnate(state);
    if (res && res.ok) {
      const used = state.player.reincarnationDaily?.count || 0;
      const remain = Math.max(0, REINCARNATE_DAILY_LIMIT - used);
      // 환생 서사 모달이 먼저 뜬 뒤 0.6초 후 남은 횟수 모달을 띄운다(5초 후 자동 닫힘).
      setTimeout(() => openReincCountModal(remain, REINCARNATE_DAILY_LIMIT), 600);
    }
  }
  // 인과(행운) 자연 감쇠: 시간이 지나면 조금씩 줄어든다
  state.player.karma = Math.max(0, (state.player.karma || 0) - 0.01 * dt);
  tickDaily(state, dt, tickStats);
  settleFurnace(state, dt * 1000);
  settleCraftQueue(state);
  if (state.settings.autoAdvance) advanceStar(state);
  updateCombat(state, dt);
  tickRuin(state);

  // 전투 화면에서만 0.02% 확률로 기연을 띄운다.
  if (activeSub === 'battle' && !eventTimerId) {
    const ev = rollBattleEvent(state);
    if (ev) showEventModal(ev);
  }

  tickCount += 1;
  if (tickCount % 600 === 0) sampleGraph(state);
  lastActiveAt = Date.now();
}

function uiTick() {
  if (document.hidden) return;
  refreshStats();
  updateSubView(activeSub, state);

  const active = state.ruins.active;
  const sig = active ? `${active.ruinId}:${active.pending ? 'p' : 'n'}:${active.events}` : 'none';
  if (sig !== lastRuinSig) {
    lastRuinSig = sig;
    if (activeSub === 'ruins') refreshRuins();
  }

  // 저장된 기연이 남아 있으면(탭을 닫았다 돌아온 경우 등) 다시 띄워 반드시 해소되게 한다.
  if (state.events.pending && !eventTimerId) {
    const pendingEvent = eventById(state.events.pending.id);
    if (pendingEvent && !document.querySelector('.event-modal')) showEventModal(pendingEvent);
  }

  // 서사: 진행도에 맞춰 새 장면을 켜고, 한 번에 하나씩 짧게 보여준다.
  // 나머지는 일지(logbook)에 기록만 하고, 경지 돌파 같은 큰 장면을 우선 보여준다.
  if (!state.events.pending && !eventTimerId) {
    const beats = collectStoryBeats(state);
    if (beats.length) {
      const featured = beats.find((b) => b.id.startsWith('realm-')) || beats[beats.length - 1];
      showStoryModal(featured);
    }
  }
}

function autoSave() {
  if (resetting) return;
  if (Date.now() - lastSave < 5000) return;
  lastSave = Date.now();
  writeSave(state);
}

/* ── 시작 ───────────────────────────────────────── */

function boot() {
  mountShell();
  mountLogDock();
  setSound(state.settings.sound !== false);
  recordMilestones(state);

  setHooks({
    render: renderActiveView,
    renderStats: refreshStats,
    renderCombat: refreshCombat,
    renderRuins: refreshRuins,
    toast,
  });

  const stats = computeStats(state);
  if (!state.player.hp || state.player.hp <= 0) state.player.hp = stats.maxHp;
  if (state.player.hp > stats.maxHp) state.player.hp = stats.maxHp;

  // 타이틀 화면: 새 세션이거나 캐릭터 미선택 시
  window.__gameState = state;
  initTips(() => window.__gameState || state);
  window.__saveState = () => { if (resetting) return; writeSave(window.__gameState || state); };
  window.__createInitialState = createInitialState;
  window.__writeSave = writeSave;
  const entered = sessionStorage.getItem('seonro.entered') === '1';
  // 오프라인(폐관수련) 리포트 — loadState에서 정산된 offline 또는 flags에 보관된 리포트를 사용한다.
  // (타이틀 화면을 거쳐 reload하면 offline가 null이 되므로 flags.offlineReport로 이어받는다.)
  const pendingOffline = offline || state.flags?.offlineReport || null;
  if (!entered || !state.characters?.some(Boolean)) {
    showTitleScreen(() => {
      sessionStorage.setItem('seonro.entered', '1');
      // 타이틀 화면이 window.__gameState를 교체했을 수 있으므로, 현재 전역 상태를 저장한다.
      writeSave(window.__gameState || state);
      location.reload();
    });
    return;
  }

  const hashTab = location.hash.replace('#', '');
  activeSub = resolveSub(hashTab);
  activeMain = SUB_TO_MAIN[activeSub] || 'cultivate';
  renderActiveView();
  resetCombat(state);

  if (fresh) {
    pushLog('system', '선로에 첫 발을 디뎠다.');
    pushLog('cultivate', '영력이 저절로 흐르기 시작했다.');
    openIntro();
  } else if (pendingOffline) {
    pushLog('cultivate', `폐관수련 — 영력 ${fmt(pendingOffline.gain)} 획득.`);
    openOfflineReport(pendingOffline);
    // 리포트는 1회만 — flags에서 비워 다음 reload에서 재표시되지 않게 한다.
    if (state.flags) { state.flags.offlineReport = null; writeSave(state); }
  }

  setInterval(gameTick, 100);
  setInterval(uiTick, 250);
  setInterval(autoSave, 2000);

  // 천겁 이미지는 첫 연출 때 몰아 받지 않도록 유휴 시간에 미리 받아 둔다.
  const warmLightning = () => preloadLightning();
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(warmLightning, { timeout: 4000 });
  else setTimeout(warmLightning, 2500);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !resetting) writeSave(state);
    else {
      const gap = Date.now() - lastActiveAt;
      lastActiveAt = Date.now();
      const result = settleReturn(state, gap);
      if (result) toast(`자리를 비운 동안 영력 ${fmt(result)}이 쌓였다.`, 'good');
    }
  });
  // pagehide가 닫기·이동·모바일 백그라운드를 모두 덮으므로 beforeunload 저장은 두지 않는다(중복 쓰기 방지).
  window.addEventListener('pagehide', () => {
    if (!resetting) writeSave(state);
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((err) => console.warn('서비스워커 등록 실패', err));
    });
  }
}

boot();

// 디버그용 (개발 중 상태 확인)
