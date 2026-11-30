import { SAVE_VERSION, MAX_LOG, OFFLINE_DEFAULT_HOURS } from './constants.js?v=95';
import { realmById, stageHP, spiritCap } from '../data/game.js?v=95';

export const state = {
  data: { version: SAVE_VERSION, activeSlotId: null, slots: [] },
  screen: 'select',
  dirty: true,
  tickCount: 0,
  enemy: null,
  logFilter: '전체',
  lastPlayerHit: null,
  lastEnemyHit: null,
  combatLog: [],
  activity: '수련',
  regionId: 'cheongun'
};

export function createPlayer(name, portrait) {
  const realm = realmById('yeongi');
  const hp = stageHP(realm, 1);
  const life = realm.lifespanYears * 365;
  return {
    name: name || '무명',
    portrait: portrait || 'male1',
    realm: realm.id, realmStage: 1, maxStage: 1,
    hp, hpMax: hp,
    spirit: 0, spiritMax: spiritCap('yeongi', 1),
    atk: Math.round(hp / 10 * 100) / 100,
    def: Math.round(hp / 100 * 100) / 100,
    mentalPower: 10, accuracy: 100, evasion: 20,
    critRate: 0.05, critDamage: 1.5, atkSpeed: 1,
    karma: 0, dao: 0, reincarnationCount: 0, merit: 0, fame: 0,
    aptitude: '중품', aptitudeElement: '무',
    technique: null, spells: [], divineAbilities: [], treasures: [],
    companion: null, caveHouse: {},
    innerBonusRealm: null, innerLegacyItem: null,
    lifespan: life, lifespanMax: life,
    stones: 0, method: '평상', goal: '돌파',
    bloodElixir: 0, saengsaUntil: 0,
    technique: 'cheongun', techniques: ['cheongun'], spells: [], strategy: '균형', treasureLevel: 0,
    treasureId: 'cheongnyeonggeom', treasures: [{ id: 'cheongnyeonggeom', level: 0 }],
    inventory: {},
    reagents: { 응축단: 0, 정화령: 0, 원만단: 0 },
    cave: { 영맥: 0, 수련실: 0, 연단실: 0 },
    sect: null, bestiary: {}, companion: null,
    boons: { atk: 0, def: 0, spirit: 0 },
    expedition: null, lastExpedition: null, pendingEvent: null,
    daoPassive: { training: 0, breakthrough: 0 },
    relationships: {},
    tribulationPending: null,
    resist: { ice: 0, poison: 0, bleed: 0 },
    status: null
  };
}

export function createSlot(name, portrait) {
  const now = Date.now();
  return {
    id: 'slot_' + now.toString(36) + Math.floor(Math.random() * 1000).toString(36),
    name: name || '무명',
    createdAt: now,
    lastTick: now,
    rngSeed: now >>> 0,
    pityCount: 0,
    regionId: 'cheongun',
    history: [],
    logBuffer: [],
    offlineCapHours: OFFLINE_DEFAULT_HOURS,
    entitlements: { offlineCapHours: OFFLINE_DEFAULT_HOURS, purchasedAt: null, couponKey: null },
    player: createPlayer(name, portrait)
  };
}

export function activeSlot() {
  return state.data.slots.find(s => s.id === state.data.activeSlotId) || null;
}

export function activePlayer() {
  const slot = activeSlot();
  return slot ? slot.player : null;
}

export function markDirty() {
  state.dirty = true;
}

export function setScreen(name) {
  state.screen = name;
  if (name === 'train') state.activity = '수련';
  else if (name === 'battle' || name === 'region') state.activity = '전투';
  else state.activity = '대기';
  markDirty();
}

export function addLog(message, type = '기타') {
  const slot = activeSlot();
  if (!slot) return;
  const t = new Date().toLocaleTimeString('ko-KR', { hour12: false });
  slot.logBuffer.push({ time: t, text: message, type });
  if (slot.logBuffer.length > MAX_LOG) slot.logBuffer.splice(0, slot.logBuffer.length - MAX_LOG);
}

export function recalcStats(player) {
  const realm = realmById(player.realm);
  const hp = stageHP(realm, player.realmStage);
  player.maxStage = Math.max(player.maxStage || 1, player.realmStage);
  player.hpMax = Math.round(hp * 100) / 100;
  player.hp = player.hpMax;
  player.atk = Math.round(hp / 10 * 100) / 100;
  player.def = Math.round(hp / 100 * 100) / 100;
  player.spiritMax = spiritCap(player.realm, player.realmStage);
}

export function formatYears(days) {
  if (!Number.isFinite(days)) return '무한';
  return (days / 365).toFixed(0) + '년';
}

