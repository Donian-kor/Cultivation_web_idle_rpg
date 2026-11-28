import { activePlayer, addLog, markDirty } from '../../core/state.js?v=4';
import { realmById, monsterFor } from '../../data/game.js?v=4';
import { next, range } from '../../core/rng.js?v=4';

function spawn(ctx) {
  const p = activePlayer();
  if (!p) return null;
  const enemy = monsterFor(realmById(p.realm));
  enemy.attackTimer = 0;
  ctx.state.enemy = enemy;
  return enemy;
}

export function ensureEnemy(ctx) {
  if (!ctx.state.enemy || ctx.state.enemy.hp <= 0) spawn(ctx);
  return ctx.state.enemy;
}

export function tick(ctx, dt) {
  const p = activePlayer();
  const enemy = ensureEnemy(ctx);
  if (!p || !enemy) return;

  enemy.attackTimer += dt;
  const interval = 1 / Math.max(0.1, p.atkSpeed);
  while (enemy.attackTimer >= interval) {
    enemy.attackTimer -= interval;
    const raw = p.atk * 100 / (100 + enemy.def);
    const crit = next() < p.critRate;
    const damage = raw * (crit ? p.critDamage : 1) * range(0.9, 1.1);
    enemy.hp = Math.max(0, enemy.hp - damage);
    if (crit) addLog(`치명타! ${enemy.name}에게 ${Math.round(damage)} 피해.`);
    if (enemy.hp <= 0) {
      const reward = Math.max(1, Math.round(enemy.hpMax / 100));
      p.stones += reward;
      p.hp = p.hpMax;
      addLog(`${enemy.name}을(를) 처치했다. 영석 +${reward}`);
      spawn(ctx);
      markDirty();
    }
  }
}
