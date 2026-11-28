import { activePlayer } from '../../core/state.js?v=4';

export function render(ctx) {
  const p = activePlayer();
  const enemy = ctx.state.enemy;
  if (!p || !enemy) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const pct = enemy.hpMax > 0 ? Math.max(0, enemy.hp / enemy.hpMax * 100) : 0;
  return `<h2>자동 전투</h2>
  <div class="card">
    <div class="row" style="justify-content:space-between">
      <strong>${enemy.name}</strong><span class="muted">HP ${enemy.hp.toFixed(1)} / ${enemy.hpMax}</span>
    </div>
    <div class="bar hp"><i style="width:${pct}%"></i></div>
    <p class="muted">공격력 ${p.atk} · 방어력 ${enemy.def} · 전투는 자동으로 진행됩니다.</p>
  </div>`;
}
