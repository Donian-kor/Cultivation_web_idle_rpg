import { activePlayer, formatYears } from '../../core/state.js?v=57';
import { realmById, regionById } from '../../data/game.js?v=57';
import { PORTRAITS } from '../../data/portraits.js?v=57';

function hpbar(cur, max, cls) {
  const pct = max > 0 ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  return `<div class="hpbar ${cls}"><i style="width:${pct}%"></i></div>`;
}

export function render(ctx) {
  const p = activePlayer();
  const enemy = ctx.state.enemy;
  if (!p || !enemy) return '<div class="panel">캐릭터를 먼저 선택해 주세요.</div>';

  const hit = ctx.state.lastPlayerHit;
  const hurt = ctx.state.lastEnemyHit;
  const region = regionById(ctx.state.regionId);
  const enemyPortrait = PORTRAITS[enemy.name];

  return `<h2 style="text-align:center"><img class="ui-icon" src="./assets/icons/sword.svg" alt="">자동 전투 · ${region.name}</h2>
  <div class="arena">
    <div class="combatant hero">
      <div class="portrait">修</div>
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
  <button class="btn battle-exit" data-action="screen" data-screen="train">전투 종료 · 수련으로 돌아가기</button>`;
}

