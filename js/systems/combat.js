// 실시간 전투: 자동 공격, 법술 시전, 오행 상성, 보스 특성

import { REGIONS, monsterStarOf } from '../data/regions.js';
import { equippedSpells } from '../data/techniques.js';
import { elementMultiplier } from '../data/realms.js';
import { computeStats, spiritNeedFor } from '../core/state.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { rand, fmt } from '../core/util.js';
import { grantKillRewards } from './economy.js';
import { onDailyKill } from './daily.js';
import { canEnterRegion } from './progression.js';
import { progressMission } from './world.js';

const FEED_LIMIT = 40;

const C = {
  enemy: null,
  enemyHp: 0,
  enemyMaxHp: 0,
  boss: false,
  elite: false,
  playerTimer: 0,
  enemyTimer: 0,
  spellTimer: 0,
  spawnAt: 0,
  reviveAt: 0,
  cooldowns: {},
  buffs: { def: 0, defUntil: 0, spd: 0, spdUntil: 0 },
  dots: [],
  feed: [],
  trait: null,
  slowUntil: 0,
  stunUntil: 0,
  lastPlayerHit: 0,
  lastEnemyHit: 0,
  startedAt: 0,
  killCount: 0,
  lastCast: null, // 마지막으로 발동한 법술 { id, at } — 전투 UI의 발동 표시에 쓴다
  regenUntil: 0, // 지속 회복 버프(만목회춘)가 끝나는 시각
  regenPer: 0, // 1초마다 회복할 최대 생명 비율
  regenNext: 0, // 다음 회복 판정 시각
};

export function getCombatState() {
  return C;
}

// side: 'me' = 내가 한 행동, 'enemy' = 적이 한 행동, '' = 중립 기록
export function feedLine(text, kind = 'info', side = '') {
  C.feed.push({ text, kind, side, t: Date.now() });
  if (C.feed.length > FEED_LIMIT) C.feed.splice(0, C.feed.length - FEED_LIMIT);
  hooks.renderCombat();
}

function regionOf(state) {
  return REGIONS[state.progress.region] || REGIONS[0];
}

// 지역 기준(입장 가능 경지)의 기본 플레이어 스탯 — 현재 장비·공법·환생 보정은 반영하지 않는다.
// 몬스터는 이 기준에 맞춰 고정되고, 플레이어가 장비·공법으로 강해지면 상대가 쉬워진다.
function referenceStats(realm) {
  return {
    atk: 10 * Math.pow(2.05, realm),
    maxHp: 130 * Math.pow(2.0, realm),
    def: 4 * Math.pow(1.95, realm),
  };
}

// 지역별 고정 몬스터 수치. 현재 플레이어 능력에는 반응하지 않는다.
// 소경계(성)는 몬스터가 놓인 지역·순서로 정해지고, 성이 오를수록 강해진다.
export function enemyStatsForRegion(base, region, { elite = false, boss = false, reincarnations = 0 } = {}) {
  const ref = referenceStats(region.requireRealm);
  const tier = region.tier || 1;
  const tierHp = 1 + 0.03 * (tier - 1);
  const tierAtk = 1 + 0.02 * (tier - 1);
  const hitsToKill = boss ? 50 : elite ? 24 : 14;
  const hitsToSurvive = boss ? 6 : elite ? 9 : 12;
  const rankAtk = boss ? 1.25 : elite ? 1.1 : 1;
  // 환생할수록 몬스터도 강해져 전투 긴장감을 유지한다 (상한 1.5배)
  const reincMult = Math.min(1.5, 1 + 0.08 * (reincarnations || 0));
  // 소경계(성) 스케일 — 플레이어 성장률과 동일(공격 +14%/성, 생명 +12%/성)하게 맞춰
  // 같은 성끼리 싸울 때 처치·생존에 필요한 타격 수는 일정하게 유지한다.
  const s = monsterStarOf(region, base);
  const starHp = 1 + 0.14 * (s - 1); // 플레이어 공격 성장과 동일 → 처치까지 타격 수 유지
  const starAtk = 1 + 0.12 * (s - 1); // 플레이어 생명 성장과 동일 → 생존까지 타격 수 유지

  return {
    maxHp: Math.max(1, Math.round(ref.atk * hitsToKill * tierHp * reincMult * starHp)),
    atk: Math.round((ref.maxHp / hitsToSurvive + ref.def * 0.45) * rankAtk * tierAtk * reincMult * starAtk * 10) / 10,
    def: base.def,
  };
}

function spawnEnemy(state) {
  const region = regionOf(state);
  const kills = state.progress.regionKills[region.id] || 0;
  const elite = kills > 0 && (kills + 1) % 10 === 0;
  const base = region.monsters[Math.floor(Math.random() * region.monsters.length)];
  const scaled = enemyStatsForRegion(base, region, { elite, reincarnations: state.player.reincarnations });

  // 새 전투가 시작되면 이전 전투 기록(피드)을 비운다
  C.feed = [];

  C.enemy = {
    ...base,
    name: elite ? `정예 ${base.name}` : base.name,
    maxHp: scaled.maxHp,
    atk: scaled.atk,
  };
  C.enemyHp = C.enemy.maxHp;
  C.enemyMaxHp = C.enemy.maxHp;
  C.boss = false;
  C.elite = elite;
  C.trait = null;
  C.playerTimer = 0;
  C.enemyTimer = 0;
  C.dots = [];
  C.stunUntil = 0;
  C.slowUntil = 0;
  hooks.renderCombat();
}

export function resetCombat(state) {
  C.enemy = null;
  C.enemyHp = 0;
  C.spawnAt = 0;
  spawnEnemy(state);
}

export function challengeBoss(state) {
  const region = regionOf(state);
  const boss = region.boss;
  const scaled = enemyStatsForRegion(boss, region, { boss: true, reincarnations: state.player.reincarnations });
  C.enemy = { ...boss, maxHp: scaled.maxHp, atk: scaled.atk };
  C.enemyHp = scaled.maxHp;
  C.enemyMaxHp = scaled.maxHp;
  C.boss = true;
  C.elite = false;
  C.trait = boss.trait;
  C.playerTimer = 0;
  C.enemyTimer = 0;
  C.dots = [];
  C.stunUntil = 0;
  C.slowUntil = 0;
  C.regenUntil = 0;
  C.regenPer = 0;
  C.regenNext = 0;
  C.buffs = { def: 0, defUntil: 0, spd: 0, spdUntil: 0 };
  // 보스 전투도 새로운 전투이므로 이전 전투 기록을 비운다
  C.feed = [];
  if (boss.trait === '저주') {
    pushLog('battle', `『${boss.name}』의 저주가 내려온다. 공격력이 15% 낮아졌다.`);
  }
  pushLog('battle', `『${boss.name}』 앞에 섰다. — ${boss.title}`);
  feedLine(`${boss.name} 등장 — ${boss.title}`, 'boss', 'enemy');
  hooks.renderCombat();
  return true;
}

function playerAttack(state, stats) {
  const enemy = C.enemy;
  if (!enemy) return;
  const elMul = elementMultiplier(state.player.element, enemy.element);
  // 오행 상성과 별개로 항상 적용되는 피해 보너스
  const elBonus = elMul * (1 + stats.elementDmg);
  const critChance = stats.crit;
  const isCrit = Math.random() < critChance;

  if (C.trait === '분신' && Math.random() < 0.25) {
    feedLine(`${enemy.name} — 잔상이 흐려졌다.`, 'dodge', 'enemy');
    return;
  }

  const attackPower = stats.atk * (C.trait === '저주' ? 0.85 : 1);
  let dmg = attackPower * elBonus * rand(0.92, 1.08);
  if (isCrit) dmg *= 1.8;
  dmg -= enemy.def * 0.45;
  dmg = Math.max(attackPower * 0.08, dmg);
  if (C.trait === '철벽') dmg *= 0.65;
  // 공격 단약 버프는 computeStats()의 activeBuff로 이미 반영되었다(갱신형·비중첩).

  const final = Math.max(1, Math.round(dmg));
  C.enemyHp -= final;
  C.lastPlayerHit = Date.now();
  state.player.buffs.lastHitAt = Date.now();

  const elTag = elMul > 1 ? ' <i>상극</i>' : elMul < 1 ? ' <i>상생</i>' : '';
  feedLine(
    isCrit
      ? `치명타! ${enemy.name}에게 <b>${fmt(final)}</b> 피해${elTag}`
      : `${enemy.name}에게 <b>${fmt(final)}</b> 피해${elTag}`,
    isCrit ? 'crit' : 'hit',
    'me',
  );

  if (C.enemyHp <= 0) {
    onEnemyDeath(state, stats);
  }
}

function enemyAttack(state, stats) {
  const enemy = C.enemy;
  if (!enemy) return;
  if (Date.now() < C.stunUntil) {
    feedLine(`${enemy.name} — 몸이 굳어 있다.`, 'info', 'enemy');
    return;
  }

  let atk = enemy.atk;
  if (C.trait === '광폭' && C.enemyHp < C.enemyMaxHp * 0.4) atk *= 1.6;

  const defBuff = C.buffs.defUntil > Date.now() ? C.buffs.def : 0;
  const effDef = stats.def * (1 + defBuff);
  let dmg = atk * rand(0.9, 1.1) - effDef * 0.45;
  dmg = Math.max(atk * 0.08, dmg);
  const final = Math.max(1, Math.round(dmg));

  state.player.hp -= final;
  C.lastEnemyHit = Date.now();
  if (C.trait === '흡혈') {
    C.enemyHp = Math.min(C.enemyMaxHp, C.enemyHp + final * 0.3);
  }

  feedLine(`${enemy.name}의 일격 — <b>${fmt(final)}</b> 피해`, 'hurt', 'enemy');

  if (state.player.hp <= 0) {
    onPlayerDeath(state);
  }
}

function onPlayerDeath(state) {
  const enemyName = C.enemy ? C.enemy.name : '적';
  state.player.hp = 0;
  state.stats.deaths += 1;
  state.progress.streak = 0;
  C.reviveAt = Date.now() + 4500;
  C.enemy = null;
  C.boss = false;
  C.trait = null;
  C.dots = [];
  pushLog('battle', `${enemyName}에게 쓰러졌다. 4초 후 다시 일어난다.`);
  feedLine('쓰러졌다… 잠시 후 다시 일어난다.', 'death');
  hooks.renderCombat();
}

function onEnemyDeath(state, stats) {
  const enemy = C.enemy;
  if (!enemy) return;
  const wasBoss = C.boss;
  const wasElite = C.elite;

  state.progress.kills += 1;
  state.stats.totalKills += 1;
  state.progress.streak += 1;
  onDailyKill(state);
  progressMission(state, 'kills', 1);
  state.progress.regionKills[enemy.regionId] = (state.progress.regionKills[enemy.regionId] || 0) + 1;

  if (!state.codex.monsters[enemy.id]) {
    state.codex.monsters[enemy.id] = 0;
    pushLog('loot', `도감에 『${enemy.name}』 기록.`);
  }
  state.codex.monsters[enemy.id] += 1;

  const rewards = grantKillRewards(state, enemy, { boss: wasBoss, elite: wasElite });
  feedLine(`${enemy.name} 처치 — 영석 ${fmt(rewards.stones)}`, 'kill', 'me');

  const spiritDrop = Math.round(spiritNeedFor(state) * (wasBoss ? 0.12 : 0.018));
  state.player.spirit += spiritDrop;
  state.stats.totalSpirit += spiritDrop;

  if (rewards.item) {
    feedLine(`법보 획득 — ${rewards.item.name}`, 'loot', 'me');
    pushLog('loot', `법보 『${rewards.item.name}』 획득.`);
  }
  if (rewards.pill) {
    feedLine(`단약 획득 — ${rewards.pill}`, 'loot', 'me');
  }
  // 기술서(공법서·법술서) — 드랍율은 몬스터 종류와 무관하다.
  for (const tech of rewards.tech || []) {
    feedLine(`${tech.label} 획득 — ${tech.name}`, 'loot', 'me');
  }

  if (wasBoss) {
    progressMission(state, 'boss', 1);
    state.progress.bossKilled[enemy.regionId] = true;
    state.stats.bossKills = (state.stats.bossKills || 0) + 1;
    state.progress.lifeBossKills = (state.progress.lifeBossKills || 0) + 1; // 이번 생 보스 처치 — 기억 조각 정산용. §수명기획서 14.1
    const region = regionOf(state);
    const next = REGIONS[region.index + 1];
    if (state.progress.unlocked < region.index + 2 && region.index + 2 <= REGIONS.length) {
      state.progress.unlocked = region.index + 2;
      if (next) pushLog('world', `새로운 길이 열렸다 — ${next.name}(${next.hanja}).`);
    }
    // 보스를 쓰러뜨리면 다음 지역으로 곧바로 이동한다 (단, 진입 가능한 지역만)
    if (next && canEnterRegion(state, next.index)) {
      state.progress.region = next.index;
      state.progress.streak = 0;
      pushLog('world', `${next.name}(${next.hanja})으로 옮겨갔다.`);
      feedLine(`${next.name}으로 이동`, 'info', 'me');
      hooks.render();
    } else if (next) {
      pushLog('world', `${next.name}(${next.hanja})은(는) 아직 진입할 수 없다. 현재 지역에 머문다.`);
      feedLine('다음 지역 진입 조건 미달 — 현재 지역에 머문다', 'info', 'me');
    }
    pushLog('battle', `『${enemy.name}』 토벌 완료.`);
    C.boss = false;
    C.trait = null;
    C.spawnAt = Date.now() + 1800;
  } else {
    pushLog('battle', `${enemy.name} 처치 — 영석 ${fmt(rewards.stones)} 획득.`);
    C.spawnAt = Date.now() + (wasElite ? 900 : 600);
  }

  C.enemy = null;
  C.enemyHp = 0;
  state.player.hp = Math.min(computeStats(state).maxHp, state.player.hp);
  hooks.renderCombat();
  hooks.renderStats();
}

function castSpell(state, stats) {
  const now = Date.now();
  const learned = equippedSpells(state);
  if (!learned.length) return;
  for (const spell of learned) {
    const lv = state.player.spells.levels[spell.id] || 0;
    if ((C.cooldowns[spell.id] || 0) > now) continue;
    if (state.player.qi < spell.qi) continue;
    const enemy = C.enemy;
    if (!enemy) return;

    state.player.qi -= spell.qi;
    C.cooldowns[spell.id] = now + spell.cd * 1000;
    C.lastCast = { id: spell.id, at: now };
    const lvMul = 1 + 0.12 * (lv - 1);
    const elMul = elementMultiplier(spell.element, enemy.element);
    // 오행 상성과 별개로 항상 적용되는 피해 보너스
  const elBonus = elMul * (1 + stats.elementDmg);

    if (spell.type === 'strike' || spell.type === 'multi') {
      const hits = spell.hits || 1;
      let total = 0;
      for (let i = 0; i < hits; i += 1) {
        const attackPower = stats.atk * (C.trait === '저주' ? 0.85 : 1);
        let d = attackPower * spell.power * lvMul * elBonus * rand(0.95, 1.05);
        if (C.trait === '철벽') d *= 0.65;
        total += Math.max(attackPower * 0.05, d);
      }
      total = Math.round(total);
      C.enemyHp -= total;
      feedLine(`${spell.name}! ${enemy.name}에게 <b>${fmt(total)}</b> 피해`, 'spell', 'me');
      if (spell.slow) C.slowUntil = now + (spell.slowDur || 6) * 1000;
      if (spell.stun) C.stunUntil = now + spell.stun * 1000;
      if (C.enemyHp <= 0) onEnemyDeath(state, stats);
    } else if (spell.type === 'heal') {
      const heal = Math.round(stats.maxHp * spell.power * lvMul);
      state.player.hp = Math.min(stats.maxHp, state.player.hp + heal);
      feedLine(`${spell.name} — 생명 <b>${fmt(heal)}</b> 회복`, 'heal', 'me');
    } else if (spell.type === 'buff') {
      if (spell.id === 'muyeong') {
        C.buffs.spd = spell.power;
        C.buffs.spdUntil = now + spell.duration * 1000;
        feedLine(`${spell.name} — 기운이 감돈다.`, 'buff', 'me');
      } else if (spell.regen) {
        // 지속 회복 버프 — duration 동안 매초 최대 생명의 regen 비율만큼 회복한다.
        const active = C.regenUntil > now ? C.regenPer : 0;
        C.regenPer = Math.max(active, spell.regen);
        C.regenUntil = Math.max(now, C.regenUntil || 0) + spell.duration * 1000;
        feedLine(`${spell.name} — 생기가 돌기 시작한다.`, 'buff', 'me');
      } else {
        C.buffs.def = spell.power;
        C.buffs.defUntil = now + spell.duration * 1000;
        feedLine(`${spell.name} — 기운이 감돈다.`, 'buff', 'me');
      }
    } else if (spell.type === 'dot') {
      const attackPower = stats.atk * (C.trait === '저주' ? 0.85 : 1);
      C.dots.push({ until: now + spell.duration * 1000, per: attackPower * spell.power * lvMul, next: now + 1000 });
      feedLine(`${spell.name} — 불씨가 붙었다.`, 'spell', 'me');
    }
    return;
  }
}

function tickDots(state) {
  const now = Date.now();
  for (const dot of C.dots) {
    if (now >= dot.until) continue;
    if (now >= dot.next) {
      dot.next = now + 1000;
      const dmg = Math.round(dot.per);
      C.enemyHp -= dmg;
      feedLine(`불꽃이 타오른다 — <b>${fmt(dmg)}</b> 피해`, 'spell', 'me');
      if (C.enemyHp <= 0) {
        onEnemyDeath(state, computeStats(state));
        return;
      }
    }
  }
  C.dots = C.dots.filter((d) => d.until > now);
}

// 지속 회복 버프(만목회춘) — 1초마다 최대 생명의 regen 비율만큼 회복한다.
function tickRegen(state) {
  const now = Date.now();
  if (!C.regenUntil || now >= C.regenUntil) return;
  if (now < C.regenNext) return;
  C.regenNext = now + 1000;
  const stats = computeStats(state);
  const heal = Math.max(1, Math.round(stats.maxHp * C.regenPer));
  state.player.hp = Math.min(stats.maxHp, state.player.hp + heal);
  feedLine(`생기가 돈다 — <b>${fmt(heal)}</b> 회복`, 'heal', 'me');
}

export function updateCombat(state, dt) {
  const now = Date.now();
  const stats = computeStats(state);

  if (state.player.hp > stats.maxHp) state.player.hp = stats.maxHp;

  // 전투 중이 아니고 부활 대기 중이 아닐 때만 생명이 회복된다
  if (!C.enemy && now >= C.reviveAt && state.player.hp > 0 && state.player.hp < stats.maxHp) {
    state.player.hp = Math.min(stats.maxHp, state.player.hp + stats.maxHp * 0.012 * dt);
  }

  if (now < C.reviveAt) {
    return;
  }
  if (state.player.hp <= 0) {
    state.player.hp = stats.maxHp * 0.5;
  }

  if (!C.enemy) {
    if (now < C.spawnAt) return;
    spawnEnemy(state);
    return;
  }

  // 법술은 1.2초 간격으로 하나씩
  C.spellTimer -= dt;
  if (C.spellTimer <= 0) {
    castSpell(state, stats);
    C.spellTimer = 1.2;
  }

  tickDots(state);
  tickRegen(state);
  if (!C.enemy) return;

  const spdBuff = C.buffs.spdUntil > now ? C.buffs.spd : 0;
  const playerSpd = stats.spd * (1 + spdBuff);
  C.playerTimer += dt * playerSpd;
  let guard = 0;
  while (C.playerTimer >= 1 && C.enemy && guard < 8) {
    C.playerTimer -= 1;
    playerAttack(state, stats);
    guard += 1;
  }

  if (!C.enemy) return;

  const slow = C.slowUntil > now ? 0.55 : 1;
  C.enemyTimer += dt * C.enemy.spd * slow;
  guard = 0;
  while (C.enemyTimer >= 1 && C.enemy && guard < 8) {
    C.enemyTimer -= 1;
    enemyAttack(state, stats);
    guard += 1;
  }

  // 보스 재생
  if (C.trait === '재생' && C.enemy && C.enemyHp > 0) {
    C.enemyHp = Math.min(C.enemyMaxHp, C.enemyHp + C.enemyMaxHp * 0.015 * dt);
  }
}

