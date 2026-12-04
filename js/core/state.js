// 게임 상태 생성과 파생 스탯 계산

import { REALMS, MAX_REALM, MAX_STAR, PASSIVES } from '../data/realms.js';
import { GONGFA, SPELLS } from '../data/techniques.js';
import { BONDS, SECTS, SECT_RANKS } from '../data/world.js';
import { itemStatsTotal } from '../data/items.js';
import { FACILITIES, REAGENTS } from '../data/cave.js';
import { BALANCE, LIFESPAN, MATERIALS, FURNACE, PILLS } from '../data/content.generated.js';

// 도인(道印) 트리의 유틸 라인 — 구매한 인장 id 집합. 환생 후에도 유지된다. §수명기획서 13
export const UTIL_DAEIN_IDS = ['yeongmaek', 'ungi', 'dogam', 'offline', 'yeonmyeong', 'yeondan'];

export const SAVE_VERSION = 5;
// 데이터(자원·밸런스 상수)는 data/content/*.json → content.generated.js 에서 관리한다.
export const BASE_SPIRIT_RATE = BALANCE.baseSpiritRate;

// 수명(天數) — 게임 세계관 연(年) 단위. 게임 1년 = 실시간 YEAR_SECONDS초. §수명기획서 4.1·5.
export const YEAR_SECONDS = BALANCE.yearSeconds;
// 경지별 최대수명(연) — 경지 돌파 성공 시 해당 경지의 천수로 상승한다. §수명기획서 4.2 한도표.
export const REALM_LIFESPAN = LIFESPAN.perRealm;
// 경지별 요구 성장률 — §수명기획서 15.3.
export const REALM_GROWTH = BALANCE.realmGrowth;

// 연단(鍊丹) 상태 — 재료·단약·제작 큐·도감·약전·가마를 분리해 보관한다. §연단기획서 9
export function createAlchemyState(now = Date.now()) {
  const materials = {};
  for (const id of Object.keys(MATERIALS.items)) materials[id] = 0;
  const pills = {};
  for (const id of Object.keys(PILLS)) pills[id] = 0;
  const mastery = {};
  for (const element of MATERIALS.elements) mastery[element.id] = 0;
  return {
    materials,
    pills,
    pillGrades: {},
    craftQueue: [],
    pagesUnlocked: 2,
    pity: {},
    discovered: {},
    yakjeon: { element: '목', lastCollectAt: 0, lastTickAt: now, progress: 0 },
    furnace: {
      grade: 1,
      heat: FURNACE.heat.initial,
      overheat: 0,
      durability: 100,
      precision: 0,
      mastery,
      masteryRewarded: {},
      lastTickAt: now,
    },
    shop: { stock: {}, stockDate: '', cooldownUntil: {} },
  };
}

export function createInitialState() {
  const gongfaLevels = {};
  for (const g of GONGFA) gongfaLevels[g.id] = 0;
  gongfaLevels.cheongun = 1;

  const spellLevels = {};
  for (const s of SPELLS) spellLevels[s.id] = 0;
  spellLevels.yeomgu = 1;

  const passiveLevels = {};
  for (const p of PASSIVES) passiveLevels[p.id] = 0;

  const facilities = {};
  for (const f of FACILITIES) facilities[f.id] = 0;
  const reagents = {};
  for (const r of REAGENTS) reagents[r.id] = 0;

  const bonds = {};
  for (const b of BONDS) bonds[b.id] = { exp: 0, level: 0, lastTalk: 0, talkCount: 0, log: [] };

  const now = Date.now();
  return {
    version: SAVE_VERSION,
    createdAt: now,
    savedAt: now,
    player: {
      name: '무명',
      avatar: 'male',
      realm: 0,
      star: 1,
      spirit: 0,
      stones: 120,
      hp: 0,
      qi: 100,
      element: '화',
      dao: 0,
      age: 0,               // 이번 생에 이미 쓴 수명(연) — 소진으로만 증가. §수명기획서 4.1
      lifespanMax: 150,     // 현재 경지의 최대수명(연) — 경지 돌파 성공 시 상승
      reincarnations: 0,
      inheritance: null,
      reincarnationDaily: { date: '', count: 0 },
      karma: 0,
      gongfa: { levels: gongfaLevels, main: 'cheongun' },
      spells: { levels: spellLevels },
      passives: passiveLevels,
      buffs: {
        atk: 0, atkUntil: 0,
        def: 0, defUntil: 0,
        spd: 0, spdUntil: 0,
        crit: 0, critUntil: 0,
        stoneGain: 0, stoneGainUntil: 0,
        elementDmg: 0, elementDmgUntil: 0,
        spiritRate: 0, spiritRateUntil: 0,
      },
    },
    characters: [],
    activeCharacter: -1,
    titleSeen: false,
    progress: {
      region: 0,
      unlocked: 1,
      kills: 0,
      regionKills: {},
      bossKilled: {},
      lifeBossKills: 0,     // 이번 생에 처치한 보스 수(재처치 포함) — 기억 조각 정산용. §수명기획서 14.1
      lifeEvents: 0,        // 이번 생에 겪은 기연 수
      lifeBreakthroughs: 0, // 이번 생에 성공한 경지 돌파 수
      lifeStartCleared: 0,  // 생 시작 시점의 누적 정복 지역 수 — 이번 생 "새로" 정복한 지역 계산용
      streak: 0,
      eliteCounter: 0,
      cultivateCooldownUntil: 0,
      breakthroughCooldownUntil: 0,
      tribulationFailStreak: 0,
    },
    inventory: [],
    inventoryPagesUnlocked: 2,
    equipment: { weapon: null, armor: null, talisman: null, jade: null },
    codex: { monsters: {}, regions: {} },
    bonds,
    sect: { id: null, contribution: 0, rank: 0, missions: [], lastRefresh: 0, missionSeq: 0, lastReroll: 0 },
    duel: { wins: 0, losses: 0, rank: 0, cleared: [], lastAt: {} },
    ruins: { completed: 0, active: null, history: [] },
    events: { pending: null, nextAt: now + 2 * 60 * 1000, cooldownUntil: 0, resolved: 0, history: [] },
    daily: { date: '', spirit: 0, events: 0, kills: 0, claimed: [] },
    cave: { facilities, reagents },
    alchemy: createAlchemyState(now),
    daeins: {},           // 구매한 유틸 도인 — { id: true }. 환생 후 유지. §수명기획서 13
    celestGates: {},      // 구매한 천관 인장 — { id: true }. 선계 관문. 4차에서 구매 로직 추가
    logbook: { entries: [] },
    story: { seen: [] },
    graph: { points: [] },
    stats: {
      totalSpirit: 0,
      totalKills: 0,
      playtime: 0,
      bossKills: 0,
      clicks: 0,
      deaths: 0,
      reincarnationHistory: [],
      fragments: 0,         // 기억 조각(記憶) 누적 — 환생 후에도 유지. 천관 인장의 화폐. §수명기획서 14
    },
    log: [],
    settings: { logFilter: 'all', compact: false, autoAdvance: true, sound: true, qiColor: '#e6c35f', fireColor: '#ff8c1a', tribulationFlash: true, tribulationShake: true, tribulationCount: 30 },
    labParams: { spiritMult: 1, costMult: 1 },
    flags: { intro: false, offlineReport: null },
  };
}

export function spiritNeed(realm, star, reincarnations = 0) {
  // 성장률 1.2588 — 대승 경지 구간(1성→12성) 순수 수련이 약 7일이 되도록 맞춘 값(§수명기획서 1.1 실측).
  // 기본 요구량 20.5 — 영력 스케일 1/10(요구·획득을 같은 비율로 줄여 기간·곡선은 불변).
  const growth = REALM_GROWTH[Math.min(REALM_GROWTH.length - 1, realm)] || BALANCE.realmGrowth[0];
  const base = Math.floor(BALANCE.spiritNeedBase * Math.pow(growth, 12 * realm + star - 1));
  // 환생할수록 요구량을 더 키워 1생 길이가 줄어들지 않게 한다
  return Math.floor(base * (1 + BALANCE.spiritNeedReincPer * (reincarnations || 0)));
}

export function breakthroughStoneCost(realm) {
  return Math.floor(BALANCE.breakthroughStoneBase * Math.pow(BALANCE.breakthroughStoneGrowth, realm));
}

export function realmLabel(realm) {
  return REALMS[Math.min(MAX_REALM, realm)];
}

export function sectRankOf(contribution) {
  let rank = 0;
  for (let i = 0; i < SECT_RANKS.length; i += 1) {
    if (contribution >= SECT_RANKS[i].need) rank = i;
  }
  return rank;
}

// 장비·공법·인연·문파·도행을 모두 합산한 최종 스탯
// 현재 유효한 단약 버프값(연장형·비중첩, 만료 시 0)
export function activeBuff(player, stat) {
  const buffs = player?.buffs || {};
  return (buffs[`${stat}Until`] || 0) > Date.now() ? (buffs[stat] || 0) : 0;
}

export function computeStats(state) {
  const p = state.player;
  const r = Math.min(MAX_REALM, p.realm);
  const s = Math.min(MAX_STAR, p.star);

  const base = {
    atk: 10 * Math.pow(2.05, r) * (1 + 0.14 * (s - 1)),
    maxHp: 130 * Math.pow(2.0, r) * (1 + 0.12 * (s - 1)),
    def: 4 * Math.pow(1.95, r) * (1 + 0.1 * (s - 1)),
    spd: 1.0 + 0.015 * r + 0.004 * (s - 1),
    crit: 0.05 + 0.008 * r,
    // 영력 요구(1.252)보다 획득 성장(1.158)을 낮춰 경지가 오를수록 여정이 길어진다
    // 순수 수련 기준 1생(대승 12성) ≈7일, 패시브·공법·법보 육성 시 3~5일이 되도록 배율을 맞췄다
    spiritRate: BASE_SPIRIT_RATE * Math.pow(1.158, 12 * r) * (1 + 0.015 * (s - 1)),
    stoneGain: 1,
    elementDmg: 0,
  };

  // 장비 고정치
  let flatAtk = 0;
  let flatDef = 0;
  let flatHp = 0;
  let flatCrit = 0;
  for (const slot of Object.keys(state.equipment)) {
    const item = state.equipment[slot];
    if (!item) continue;
    const st = itemStatsTotal(item);
    flatAtk += st.atk || 0;
    flatDef += st.def || 0;
    flatHp += st.maxHp || 0;
    flatCrit += st.crit || 0;
  }

  // 비율 보정
  const bonus = {
    atk: 0,
    def: 0,
    maxHp: 0,
    spd: 0,
    crit: 0,
    spiritRate: 0,
    stoneGain: 0,
    elementDmg: 0,
  };

  // 공법: 주공법 100%, 나머지 30%
  for (const g of GONGFA) {
    const lv = p.gongfa.levels[g.id] || 0;
    if (!lv) continue;
    const ratio = p.gongfa.main === g.id ? 1 : 0.3;
    bonus[g.stat] += g.per * lv * ratio;
  }

  // 도행 패시브
  for (const ps of PASSIVES) {
    const lv = p.passives[ps.id] || 0;
    if (!lv) continue;
    bonus[ps.stat] += ps.per * lv;
  }

  // 인연
  for (const b of BONDS) {
    const bond = state.bonds[b.id];
    if (!bond || !bond.level) continue;
    bonus[b.stat] += b.per * bond.level;
  }

  // 문파
  if (state.sect.id) {
    const sect = SECTS.find((x) => x.id === state.sect.id);
    if (sect) {
      const rank = sectRankOf(state.sect.contribution);
      bonus[sect.stat] += sect.per * (1 + rank);
    }
  }

  // 동부 시설 — 영맥·수련실이 영력 흐름을 돕는다. 도인 「영맥 통달」은 영맥 효과를 10% 더 끌어올린다. §수명기획서 13
  const facilityLevels = state.cave?.facilities || {};
  const maekBonus = 0.05 * (state.daeins && state.daeins.yeongmaek ? 1.1 : 1);
  bonus.spiritRate += (facilityLevels.maek || 0) * maekBonus;
  bonus.spiritRate += (facilityLevels.suryeon || 0) * 0.05;

  // 장비 비율 옵션
  for (const slot of Object.keys(state.equipment)) {
    const item = state.equipment[slot];
    if (!item) continue;
    const st = itemStatsTotal(item);
    bonus.spiritRate += st.spiritRate || 0;
    bonus.stoneGain += st.stoneGain || 0;
    bonus.elementDmg += st.elementDmg || 0;
  }

  // 단약 버프 — 같은 종류는 먹을수록 지속시간이 연장된다(비중첩). 만료 시 자동으로 0. §연단기획서 11
  for (const key of Object.keys(bonus)) bonus[key] += activeBuff(p, key);

  const stats = {
    atk: (base.atk + flatAtk) * (1 + bonus.atk),
    def: (base.def + flatDef) * (1 + bonus.def),
    maxHp: (base.maxHp + flatHp) * (1 + bonus.maxHp),
    spd: base.spd * (1 + bonus.spd),
    crit: Math.min(0.75, base.crit + flatCrit + bonus.crit + Math.min(BALANCE.karma.critMax, (p.karma || 0) * BALANCE.karma.critPerPoint)),
    spiritRate: base.spiritRate * (1 + bonus.spiritRate),
    // 영석 획득률: min3 base+bonus 에 인과→드랍+(karmaDrop, +최대 +50%) 배율 적용 (드랍+10%→영석+10%)
    stoneGain: Math.min(3, base.stoneGain + bonus.stoneGain) * (1 + Math.min(BALANCE.karma.dropMax, (p.karma || 0) * BALANCE.karma.dropPerPoint)),
    elementDmg: bonus.elementDmg,
    bonus,
  };

  // 환생할수록 영력의 흐름이 깊어진다 — 지수 성장으로 선계(진선~도조) 스펙 게이트(§수명기획서 4.6)와 맞물린다.
  // 선계 요구치는 환생 배율 × 영기순환 배율(스펙 지수) 기준이므로, 여러 윤회를 거친 수련자만 통과할 수 있다.
  stats.spiritRate *= Math.pow(1 + BALANCE.reincSpiritPer, p.reincarnations || 0);
  // 밸런스 실험실 배율은 미리보기 전용이며 실제 진행에는 영향을 주지 않는다.

  return stats;
}

export function currentSpiritNeed(state) {
  return spiritNeedFor(state);
}

export function spiritNeedFor(state, realm = state.player.realm, star = state.player.star) {
  return spiritNeed(realm, star, state.player.reincarnations);
}

export function totalPower(state) {
  const s = computeStats(state);
  return Math.round(s.atk * 2 + s.maxHp * 0.2 + s.def * 3);
}

export function defaultBond() {
  return { exp: 0, level: 0, lastTalk: 0, talkCount: 0, log: [] };
}
