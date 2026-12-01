// 저장 · 불러오기 · 오프라인 정산

import { createInitialState, computeStats, SAVE_VERSION } from './state.js';

export const SAVE_KEY = 'seonro.save.v3';
export const BACKUP_KEY = 'seonro.save.backup';
const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
const OFFLINE_EFFICIENCY = 0.5;

function isObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

// 기본 상태의 키를 채워 넣어 구버전 저장과 합친다
export function mergeDefaults(target, defaults) {
  if (Array.isArray(defaults)) return Array.isArray(target) ? target : defaults;
  if (!isObject(defaults)) return target === undefined ? defaults : target;
  const out = isObject(target) ? { ...target } : {};
  for (const [key, value] of Object.entries(defaults)) {
    if (isObject(value)) {
      out[key] = mergeDefaults(out[key], value);
    } else if (out[key] === undefined) {
      out[key] = value;
    }
  }
  return out;
}

export function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch (err) {
    console.warn('저장소를 읽을 수 없습니다.', err);
  }

  if (!raw) {
    const fresh = createInitialState();
    const stats = computeStats(fresh);
    fresh.player.hp = stats.maxHp;
    return { state: fresh, offline: null, fresh: true };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn('저장 데이터가 손상되었습니다.', err);
    const fresh = createInitialState();
    fresh.player.hp = computeStats(fresh).maxHp;
    return { state: fresh, offline: null, fresh: true };
  }

  const merged = mergeDefaults(parsed, createInitialState());
  merged.version = SAVE_VERSION;

  const offline = settleOffline(merged);
  const stats = computeStats(merged);
  if (!Number.isFinite(merged.player.hp) || merged.player.hp <= 0) {
    merged.player.hp = stats.maxHp;
  }
  merged.player.hp = Math.min(merged.player.hp, stats.maxHp);
  merged.player.qi = Math.min(100, Math.max(0, merged.player.qi || 100));

  return { state: merged, offline, fresh: false };
}

export function settleOffline(state) {
  const now = Date.now();
  const last = state.savedAt || now;
  const elapsed = Math.min(OFFLINE_CAP_MS, Math.max(0, now - last));
  if (elapsed < 60 * 1000) return null;

  const stats = computeStats(state);
  const gain = Math.floor((stats.spiritRate * elapsed) / 1000 * OFFLINE_EFFICIENCY);
  if (gain <= 0) return null;
  state.player.spirit += gain;
  state.stats.totalSpirit += gain;
  return { ms: elapsed, gain, rate: stats.spiritRate };
}

export function writeSave(state) {
  state.savedAt = Date.now();
  try {
    const payload = JSON.stringify(state);
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev) {
      try {
        localStorage.setItem(BACKUP_KEY, prev);
      } catch (err) {
        /* 백업 실패는 무시 */
      }
    }
    localStorage.setItem(SAVE_KEY, payload);
    return true;
  } catch (err) {
    console.warn('저장에 실패했습니다.', err);
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(BACKUP_KEY);
  } catch (err) {
    console.warn(err);
  }
}

export function exportSave(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `seonro-save-${stamp}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function importSave(text) {
  // 다른 편집기에서 저장한 파일의 BOM(﻿) 제거
  const parsed = JSON.parse(String(text).replace(/^\uFEFF/, ''));
  if (!parsed || typeof parsed !== 'object' || !parsed.player) {
    throw new Error('선로의 저장 파일이 아닙니다.');
  }
  const merged = mergeDefaults(parsed, createInitialState());
  merged.version = SAVE_VERSION;
  merged.savedAt = Date.now();
  return merged;
}
