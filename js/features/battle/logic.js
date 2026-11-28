import { activePlayer, addLog, markDirty } from '../../core/state.js?v=11';
import { regionById, monsterForRegion } from '../../data/game.js?v=11';
import { next as random, range } from '../../core/rng.js?v=11';
import { stoneMultiplier } from '../training/logic.js?v=11';

function spawn(ctx) {
  const p = activePlayer();
  if (!p) return null;
  const region = regionById(ctx.state.regionId);
  const enemy = monsterForRegion(region);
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
      const region = regionById(ctx.state.regionId);
      const reward = Math.max(1, Math.round(enemy.hpMax / 100 * stoneMultiplier(p) * region.stoneMult));
      p.stones += reward;
      if (p.method !== '생사') p.hp = Math.min(p.hpMax, p.hp + p.hpMax * 0.2);
      addLog(`${enemy.name}을(를) 처치했다. 영석 +${reward}`, '전투');
      if (random() < 0.15) addLog('회복단을 획득했다.', '아이템');
      if (random() < 0.003) {
        p.bloodElixir = (p.bloodElixir || 0) + 1;
        addLog('혈련단을 획득했다. 생사수련에 사용할 수 있다.', '아이템');
      }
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
