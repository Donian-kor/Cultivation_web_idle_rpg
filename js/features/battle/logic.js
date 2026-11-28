import { activePlayer, addLog, markDirty } from '../../core/state.js?v=5';
import { realmById, monsterFor } from '../../data/game.js?v=5';
import { next as random, range } from '../../core/rng.js?v=5';
import { stoneMultiplier } from '../training/logic.js?v=5';

function spawn(ctx) {
  const p = activePlayer();
  if (!p) return null;
  const enemy = monsterFor(realmById(p.realm));
  enemy.attackTimer = 0;
  enemy.counterTimer = 0;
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
    const crit = random() < p.critRate;
    const damage = p.atk * 100 / (100 + enemy.def) * (crit ? p.critDamage : 1) * range(0.9, 1.1);
    const shown = Math.round(damage * 10) / 10;
    enemy.hp = Math.max(0, enemy.hp - damage);
    ctx.state.lastPlayerHit = { value: shown, crit, at: Date.now() };

    if (enemy.hp <= 0) {
      const reward = Math.max(1, Math.round(enemy.hpMax / 100 * stoneMultiplier(p)));
      p.stones += reward;
      p.hp = p.hpMax;
      addLog(`${enemy.name}을(를) 처치했다. 영석 +${reward}`, '전투');
      if (random() < 0.15) addLog('회복단을 획득했다.', '아이템');
      spawn(ctx);
      markDirty();
      return;
    }
  }

  enemy.counterTimer += dt;
  if (enemy.counterTimer >= 4) {
    enemy.counterTimer -= 4;
    const damage = Math.max(0.1, enemy.atk * 100 / (100 + p.def) * 0.5);
    p.hp = Math.max(1, p.hp - damage);
    const shown = Math.round(damage * 10) / 10;
    ctx.state.lastEnemyHit = { value: shown, at: Date.now() };
    addLog(`${enemy.name}의 반격! ${shown} 피해.`, '전투');
  }
}
