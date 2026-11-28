import { SAVE_KEY, SAVE_VERSION } from './constants.js?v=12';

function normalize(data) {
  for (const slot of data.slots) {
    if (!slot.player) continue;
    slot.regionId ??= 'cheongun';
    slot.player.bloodElixir ??= 0;
    slot.player.saengsaUntil ??= 0;
    slot.player.hpWarned ??= false;
    slot.player.technique ??= 'cheongun';
    slot.player.spells ??= [];
    slot.player.strategy ??= '균형';
    slot.player.treasureLevel ??= 0;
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

export function save(data) {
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
