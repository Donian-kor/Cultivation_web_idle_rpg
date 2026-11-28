import { activePlayer, formatYears } from '../../core/state.js?v=15';
import { realmById, regionById } from '../../data/game.js?v=15';

function bar(cur, max, cls) {
  const pct = max > 0 ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  return `<div class="bar ${cls}"><i style="width:${pct}%"></i></div>`;
}

export function render(ctx) {
  const p = activePlayer();
  const enemy = ctx.state.enemy;
  if (!p || !enemy) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';

  const hit = ctx.state.lastPlayerHit;
  const hurt = ctx.state.lastEnemyHit;
  const realm = realmById(p.realm);
  const region = regionById(ctx.state.regionId);

  return `<h2 style="text-align:center">자동 전투 · ${region.name}</h2>
  <div class="arena">
    <div class="fighter">
      <div class="avatar hero">修</div>
      <h3>${p.name}</h3>
      <p class="muted">${realm.name} ${p.realmStage}성</p>
      ${bar(p.hp, p.hpMax, 'hp')}
      <div class="statline"><span>HP</span><span>${p.hp.toFixed(1)} / ${p.hpMax}</span></div>
      <div class="statline"><span>공격력</span><span>${p.atk}</span></div>
      <div class="statline"><span>수명</span><span>${formatYears(p.lifespan)}</span></div>
      ${hit ? `<div class="damage hero-hit">${hit.crit ? 'CRITICAL ' : ''}-${hit.value}</div>` : ''}
      ${hurt ? `<div class="damage enemy-hit">-${hurt.value}</div>` : ''}
    </div>
    <div class="vs"><span>VS</span><small>자동 전투 중</small></div>
    <div class="fighter">
      <div class="avatar monster">妖</div>
      <h3>${enemy.name}</h3>
      <p class="muted">${realm.name} 지역</p>
      ${bar(enemy.hp, enemy.hpMax, 'hp')}
      <div class="statline"><span>HP</span><span>${enemy.hp.toFixed(1)} / ${enemy.hpMax}</span></div>
      <div class="statline"><span>공격력</span><span>${enemy.atk}</span></div>
      <div class="statline"><span>방어력</span><span>${enemy.def}</span></div>
    </div>
  </div>`;
}
