import { activePlayer, addLog, markDirty } from '../../core/state.js?v=88';
import { regionById, monsterForRegion } from '../../data/game.js?v=88';
import { next as random, range } from '../../core/rng.js?v=88';
import { stoneMultiplier } from '../training/logic.js?v=88';
import { battleModifiers } from '../growth/logic.js?v=88';
import { onMonsterEncounter, onMonsterDefeat, codexComplete } from '../social/logic.js?v=88';
import { bump as telBump } from '../../core/telemetry.js?v=88';
import { ITEMS } from '../../data/items.js?v=88';

function karmaBonus(p) {
  const karma = Math.max(-200, Math.min(200, p.karma || 0));
  return {
    crit: Math.max(-0.08, Math.min(0.08, karma * 0.0005)),
    drop: Math.max(-0.25, Math.min(0.25, karma * 0.0015))
  };
}

let combatSeq = 0;
function combat(ctx, text, kind) {
  const log = ctx.state.combatLog || (ctx.state.combatLog = []);
  log.unshift({ id: ++combatSeq, text, kind, at: Date.now() });
  if (log.length > 14) log.length = 14;

  // 화면 전체를 다시 그리지 않고 전투 로그만 직접 추가해 깜빡임을 막습니다.
  const box = document.getElementById('combat-lines');
  if (box) {
    const line = document.createElement('div');
    line.className = `combat-line ${kind}`;
    line.textContent = text;
    box.prepend(line);
    while (box.children.length > 14) box.lastElementChild.remove();
  }
}

function spawn(ctx) {
  const p = activePlayer();
  if (!p) return null;
  const region = regionById(ctx.state.regionId);
  ctx.state.spawnCount = (ctx.state.spawnCount || 0) + 1;
  const boss = ctx.state.spawnCount % 10 === 0;
  const enemy = monsterForRegion(region, ctx.state.spawnCount - 1, boss);
  if (boss) addLog(`보스 ${enemy.name}이(가) 나타났다!`, '전투');
  combat(ctx, `${enemy.name}이(가) 나타났다!`, 'system');
  enemy.attackTimer = 0;
  enemy.counterTimer = 0;
  ctx.state.enemy = enemy;
  onMonsterEncounter(ctx, enemy.name);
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
    const crit = random() < Math.max(0, Math.min(1, p.critRate + karmaBonus(p).crit));
    const mod = battleModifiers(p);
    const damage = p.atk * mod.damage * 100 / (100 + enemy.def) * (crit ? p.critDamage : 1) * range(0.9, 1.1);
    const shown = Math.round(damage * 10) / 10;
    enemy.hp = Math.max(0, enemy.hp - damage);
    ctx.state.lastPlayerHit = { value: shown, crit, at: Date.now() };
    combat(ctx, `${p.name}의 공격! -${shown}${crit ? ' · 치명타!' : ''}`, crit ? 'crit' : 'hero');

    if (enemy.hp <= 0) {
      const region = regionById(ctx.state.regionId);
      const reward = Math.max(1, Math.round(enemy.hpMax / 100 * stoneMultiplier(p) * region.stoneMult));
      p.stones += reward;
      telBump('kills');
      p.karma = Math.max(-200, Math.min(200, (p.karma || 0) + 0.01));
      onMonsterDefeat(ctx, enemy.name);
      if (p.method !== '생사') p.hp = Math.min(p.hpMax, p.hp + p.hpMax * 0.2);
      addLog(`${enemy.name}을(를) 처치했다. 영석 +${reward}`, '전투');
      combat(ctx, `${p.name}의 공격! ${enemy.name} 처치! 영석 +${reward}`, 'kill');
      const dropBonus = karmaBonus(p).drop + (codexComplete(p) ? 0.05 : 0);
      if (random() < Math.max(0, 0.15 + dropBonus)) {
        p.inventory = p.inventory || {};
        p.inventory['hoebokdan'] = (p.inventory['hoebokdan'] || 0) + 1;
        addLog('회복단을 획득했다.', '아이템');
      }
      if (random() < Math.max(0, 0.003 + dropBonus * 0.2)) {
        p.bloodElixir = (p.bloodElixir || 0) + 1;
        addLog('혈련단을 획득했다. 생사수련에 사용할 수 있다.', '아이템');
      }
      if (random() < 0.10) {
        const pool = ITEMS.filter(i => i.category === '재료');
        const it = pool[Math.floor(random() * pool.length)];
        if (it) {
          p.inventory = p.inventory || {};
          p.inventory[it.id] = (p.inventory[it.id] || 0) + 1;
          addLog(`${it.name}을(를) 획득했다.`, '아이템');
        }
      }
      spawn(ctx);
      markDirty();
      return;
    }
  }

  enemy.counterTimer += dt;
  if (enemy.counterTimer >= 4) {
    enemy.counterTimer -= 4;
    const mod = battleModifiers(p);
    if (random() < mod.evade) {
      addLog(`${enemy.name}의 공격을 회피했다.`, '전투');
      combat(ctx, `${enemy.name}의 공격! 회피!`, 'evade');
      return;
    }
    const damage = Math.max(0.1, enemy.atk * 100 / (100 + p.def * mod.defense) * 0.25);
    p.hp = Math.max(1, p.hp - damage);
    const shown = Math.round(damage * 10) / 10;
    ctx.state.lastEnemyHit = { value: shown, at: Date.now() };
    addLog(`${enemy.name}의 반격! ${shown} 피해.`, '전투');
    combat(ctx, `${enemy.name}의 공격! -${shown}`, 'monster');

    if (!p.status && random() < 0.1) {
      const types = ['빙결', '중독', '출혈'];
      const type = types[Math.floor(random() * types.length)];
      const resistKey = { 빙결: 'ice', 중독: 'poison', 출혈: 'bleed' }[type];
      if (random() > (mod.resist && mod.resist[resistKey] || 0)) {
        p.status = { type, until: Date.now() + 5000 };
        addLog(`${type} 상태 이상! 5초 동안 고통이 이어진다.`, '전투');
        combat(ctx, `${type}! ${enemy.name}의 공격에 상태 이상이 걸렸다.`, 'system');
      }
    }
  }
}

