import { SAVE_KEY, SAVE_VERSION } from './constants.js?v=92';
import { spiritCap } from '../data/game.js?v=92';

function normalize(data) {
  for (const slot of data.slots) {
    if (!slot.player) continue;
    slot.regionId ??= 'cheongun';
    slot.player.bloodElixir ??= 0;
    slot.player.saengsaUntil ??= 0;
    slot.player.hpWarned ??= false;
    slot.player.technique ??= 'cheongun';
    slot.player.maxStage = Math.max(slot.player.maxStage || 1, slot.player.realmStage || 1);
    slot.player.techniques = Array.isArray(slot.player.techniques) && slot.player.techniques.length
      ? slot.player.techniques : ['cheongun'];
    if (!slot.player.techniques.includes(slot.player.technique)) slot.player.techniques.push(slot.player.technique);
    slot.player.spells ??= [];
    slot.player.strategy ??= '균형';
    slot.player.treasureLevel ??= 0;
    slot.player.treasureId ??= 'cheongnyeonggeom';
    slot.player.treasures = Array.isArray(slot.player.treasures) && slot.player.treasures.length
      ? slot.player.treasures : [{ id: slot.player.treasureId, level: slot.player.treasureLevel || 0 }];
    slot.player.inventory ??= {};
    slot.player.spiritMax = spiritCap(slot.player.realm || 'yeongi', slot.player.realmStage || 1);
    slot.player.reagents ??= { 응축단: 0, 정화령: 0, 원만단: 0 };
    slot.player.cave ??= { 영맥: 0, 수련실: 0, 연단실: 0 };
    slot.player.sect ??= null;
    slot.player.bestiary ??= {};
    slot.player.companion ??= null;
    slot.player.boons ??= { atk: 0, def: 0, spirit: 0 };
    slot.player.expedition ??= null;
    slot.player.lastExpedition ??= null;
    delete slot.player.pendingEvent;
    slot.eventCooldownUntil ??= 0;
    slot.player.daoPassive ??= { training: 0, breakthrough: 0 };
    slot.player.relationships ??= {};
    slot.player.tribulationPending ??= null;
    slot.logbook = Array.isArray(slot.logbook) ? slot.logbook : [];
    slot.history = Array.isArray(slot.history) ? slot.history.slice(-120) : [];
    slot.daily ??= null;
    slot.player.resist ??= { ice: 0, poison: 0, bleed: 0 };
    slot.player.status ??= null;
    slot.player.portrait ??= 'male1';
    if (slot.player.method === '생사' && (!slot.player.saengsaUntil || slot.player.saengsaUntil <= Date.now())) {
      slot.player.method = '평상';
      slot.player.saengsaUntil = 0;
    }
  }
  return data;
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data.version !== SAVE_VERSION || !Array.isArray(data.slots)) return null;
    return normalize(data);
  } catch {
    return null;
  }
}

let remoteWrite = false;

export function markRemote() { remoteWrite = true; }
export function clearRemote() { remoteWrite = false; }
export function isRemote() { return remoteWrite; }

export function save(data) {
  if (remoteWrite) return false;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function exportJSON(data) {
  return JSON.stringify(data, null, 2);
}

export function importJSON(text) {
  const data = JSON.parse(text);
  if (!data || data.version !== SAVE_VERSION || !Array.isArray(data.slots)) {
    throw new Error('지원하지 않는 저장 파일 버전입니다.');
  }
  data.slots = data.slots.filter(s => s && s.player && s.id).map(s => ({
    ...s,
    logBuffer: Array.isArray(s.logBuffer)
      ? s.logBuffer.slice(-200).map(e => typeof e === 'string'
          ? { time: '', text: e, type: '기타' }
          : { time: e.time || '', text: e.text || '', type: e.type || '기타' })
      : [],
    offlineCapHours: s.offlineCapHours ?? 12,
    entitlements: s.entitlements || { offlineCapHours: 12, purchasedAt: null, couponKey: null }
  }));
  if (!data.slots.some(s => s.id === data.activeSlotId)) {
    data.activeSlotId = data.slots.length ? data.slots[0].id : null;
  }
  return normalize(data);
}

