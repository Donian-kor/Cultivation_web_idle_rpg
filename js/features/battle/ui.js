import { activePlayer, formatYears } from '../../core/state.js?v=96';
import { esc } from '../../ui/components.js?v=96';
import { realmById, regionById } from '../../data/game.js?v=96';
import { PORTRAITS } from '../../data/portraits.js?v=96';
import { HERO_PORTRAITS } from '../../data/assetMaps.js?v=96';
import * as arenaUi from '../arena/ui.js?v=96';

function hpbar(cur, max, cls) {
  const pct = max > 0 ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  return `<div class="hpbar ${cls}"><i style="width:${pct}%"></i></div>`;
}

const BATTLE_SUBS = [
  { id: 'battle', label: '전투' },
  { id: 'arena', label: '비무' }
];

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="panel">캐릭터를 먼저 선택해 주세요.</div>';
  if (!ctx.state.battleSub) ctx.state.battleSub = 'battle';
  const sub = ctx.state.battleSub;
  const chips = BATTLE_SUBS.map(s => `<button class="sub-chip ${sub === s.id ? 'active' : ''}" data-action="battle-sub" data-id="${s.id}">${s.label}</button>`).join('');
  const chipBar = `<div class="sub-chip-bar">${chips}</div>`;
  if (sub === 'arena') return chipBar + arenaUi.render(ctx);
  const enemy = ctx.state.enemy;
  if (!enemy) return chipBar + '<div class="panel">전투 중인 적이 없습니다. 지역에서 적을 만나면 자동 전투가 시작됩니다.</div>';

  const hit = ctx.state.lastPlayerHit;
  const hurt = ctx.state.lastEnemyHit;
  const region = regionById(ctx.state.regionId);
  const enemyPortrait = PORTRAITS[enemy.name];
  const combatLog = ctx.state.combatLog || [];
  const lines = combatLog.length
    ? combatLog.map(e => `<div class="combat-line ${e.kind}">${esc(e.text)}</div>`).join('')
    : '<div class="combat-line system">전투를 시작합니다. 공격이 여기에 실시간으로 기록됩니다.</div>';

  return chipBar + `<h2 style="text-align:center"><img class="ui-icon" src="./assets/icons/sword.svg" alt="">자동 전투 · ${region.name}</h2>
  <div class="arena">
    <div class="combatant hero">
      <div class="portrait"><img src="${esc(HERO_PORTRAITS[p.portrait] || HERO_PORTRAITS.male1)}" alt="${esc(p.name)}"></div>
      <b>${p.name}</b>
      <div class="muted">${realmById(p.realm).name} ${p.realmStage}성</div>
      ${hpbar(p.hp, p.hpMax, 'hero')}
      <div class="statline"><span>HP</span><span>${p.hp.toFixed(1)} / ${p.hpMax}</span></div>
      <div class="statline"><span>공격력</span><span>${p.atk}</span></div>
      <div class="statline"><span>수명</span><span>${formatYears(p.lifespan)}</span></div>
      ${hurt ? `<div class="dmg-pop" style="color:var(--red)">-${hurt.value}</div>` : ''}
    </div>
    <div class="vs-mark"><div>VS<small>자동 전투</small></div></div>
    <div class="combatant monster">
      <div class="portrait">${enemyPortrait ? `<img src="${enemyPortrait}" alt="">` : '妖'}</div>
      <b>${enemy.name}</b>
      <div class="muted">${region.name}</div>
      ${hpbar(enemy.hp, enemy.hpMax, 'monster')}
      <div class="statline"><span>HP</span><span>${enemy.hp.toFixed(1)} / ${enemy.hpMax}</span></div>
      <div class="statline"><span>공격력</span><span>${enemy.atk}</span></div>
      <div class="statline"><span>방어력</span><span>${enemy.def}</span></div>
      ${hit ? `<div class="dmg-pop ${hit.crit ? 'crit' : ''}">${hit.crit ? 'CRITICAL ' : ''}-${hit.value}</div>` : ''}
    </div>
  </div>
  <div class="combat-feed">
    <div class="combat-feed-head"><span>전투 상황</span><span class="combat-live"><i></i>LIVE</span></div>
    <div class="combat-lines" id="combat-lines">${lines}</div>
  </div>
  <button class="btn battle-exit" data-action="screen" data-screen="train">전투 종료 · 수련으로 돌아가기</button>`;
}

