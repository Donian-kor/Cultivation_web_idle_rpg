// 타이틀 화면 · 캐릭터 생성

import { escapeHtml } from '../core/util.js';

let titleVisible = false;
let selectedSlot = 0;

export function showTitleScreen(onStart) {
  titleVisible = true;
  const root = document.getElementById('modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="title-screen" id="title-screen">
      <img class="title-bg" src="img/title-bg.webp" alt="" />
      <div class="title-veil"></div>
      <div class="title-content">
        <img class="title-logo" src="img/title-wide.png" alt="선로 仙路" />
        <div class="title-divider"></div>
        <div class="title-chars" id="title-chars">
          ${renderCharSlots(onStart)}
        </div>
        <div class="title-actions">
          <button class="btn btn-seal-fill title-start" type="button" id="title-start-btn" disabled data-tip="캐릭터를 먼저 선택하거나 새로 생성하라">수련 시작</button>
        </div>
        <p class="title-hint">캐릭터를 선택하거나 새로 생성하세요 · 최대 3명 · 진행은 하나의 저장을 공유합니다</p>
      </div>
    </div>
  `;

  bindTitleEvents(onStart);
}

function normalizeChars(state) {
  const src = Array.isArray(state?.characters) ? state.characters : [];
  const out = [null, null, null];
  // 압축된 배열을 고정 3슬롯으로 매핑, 빈 자리는 null 유지
  for (let i = 0; i < 3; i++) {
    if (src[i]) out[i] = src[i];
  }
  if (state) state.characters = out;
  return out;
}

// 저장에 되돌릴 수 있는 진행이 남아 있는지 — 새 캐릭터 생성 전 확인창을 띄울 기준.
function hasProgress(state) {
  const p = state?.player;
  if (!p) return false;
  return (p.realm || 0) > 0
    || (p.star || 1) > 1
    || (p.spirit || 0) > 0
    || (p.reincarnations || 0) > 0
    || (state.inventory?.length || 0) > 0
    || (state.stats?.playtime || 0) > 60;
}

function renderCharSlots(onStart) {
  const chars = normalizeChars(window.__gameState);
  let html = '';
  for (let i = 0; i < 3; i++) {
    const c = chars[i];
    if (c) {
      const avatar = c.avatar === 'female' ? 'female' : 'male';
      html += `
        <div class="char-slot is-filled ${i === selectedSlot ? 'is-selected' : ''}" data-slot="${i}">
          <button class="char-slot-select" type="button" data-slot="${i}">
            <img class="char-avatar-sm" src="img/avatar-${avatar}.png" alt="" />
            <span class="char-slot-name">${escapeHtml(c.name)}</span>
            <span class="char-slot-gender">${avatar === 'male' ? '男' : '女'}</span>
          </button>
          <button class="char-slot-del" type="button" data-del="${i}" aria-label="캐릭터 삭제">삭제</button>
        </div>`;
    } else {
      html += `
        <button class="char-slot is-empty ${i === selectedSlot ? 'is-selected' : ''}" type="button" data-slot="${i}">
          <span class="char-slot-plus">+</span>
          <span class="char-slot-name">새 캐릭터</span>
        </button>`;
    }
  }
  return html;
}

function bindTitleEvents(onStart) {
  const root = document.getElementById('title-screen');
  if (!root) return;

  // 캐릭터 선택
  root.querySelectorAll('.char-slot-select').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = Number(btn.dataset.slot);
      root.querySelectorAll('.char-slot').forEach((b) => b.classList.remove('is-selected'));
      const slot = root.querySelector(`.char-slot[data-slot="${selectedSlot}"]`);
      if (slot) slot.classList.add('is-selected');
      const startBtn = document.getElementById('title-start-btn');
      if (startBtn) startBtn.disabled = false;
    });
  });

  // 새 캐릭터 생성
  root.querySelectorAll('.char-slot.is-empty').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = Number(btn.dataset.slot);
      openCharCreate(selectedSlot, onStart);
    });
  });

  // 캐릭터 삭제
  root.querySelectorAll('.char-slot-del').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteCharacter(Number(btn.dataset.del), onStart);
    });
  });

  const startBtn = document.getElementById('title-start-btn');
  if (startBtn) {
    const chars = window.__gameState?.characters || [];
    startBtn.disabled = !chars[selectedSlot];
    startBtn.addEventListener('click', () => {
      const chars = window.__gameState?.characters || [];
      if (chars[selectedSlot]) {
        selectCharacter(selectedSlot, onStart);
      }
    });
  }
}

// 저장 채널이 여러 개 겹쳐 있어도, 어느 하나라도 확실히 저장되도록.
// 삭제한 캐릭터가 저장된 데이터에 다시 살아나지 않게 빈 슬롯(null)을 그대로 보존한다.
function persistTitle(state) {
  let saved = false;
  try {
    if (typeof window.__writeSave === 'function') { window.__writeSave(state); saved = true; }
  } catch (err) { console.warn('[title] __writeSave 저장 실패', err); }
  try {
    if (typeof window.__saveState === 'function') { window.__saveState(); saved = true; }
  } catch (err) { console.warn('[title] __saveState 저장 실패', err); }
  return saved;
}

function deleteCharacter(slotIndex, onStart) {
  const state = window.__gameState;
  if (!state) return;
  const chars = normalizeChars(state); // 고정 3슬롯
  if (slotIndex < 0 || slotIndex >= 3 || !chars[slotIndex]) return;

  // 캐릭터 데이터 자체 완전히 제거 — 해당 슬롯을 비우고 다시 채워지지 않게 한다.
  chars[slotIndex] = null;
  state.characters = chars.slice(0, 3); // 길이 3 유지, null 슬롯은 빈 자리

  // activeCharacter 보정 — 삭제된 슬롯을 절대 가리키지 않게.
  if (!Number.isFinite(state.activeCharacter)) state.activeCharacter = -1;
  const first = chars.findIndex(Boolean);
  if (state.activeCharacter === slotIndex || state.activeCharacter === -1 || !chars[state.activeCharacter]) {
    state.activeCharacter = first; // 남은 캐릭터 또는 -1
  }

  // UI 선택도 삭제된 슬롯/빈 슬롯을 가리키지 않게.
  if (selectedSlot === slotIndex || selectedSlot < 0 || !chars[selectedSlot]) {
    selectedSlot = first >= 0 ? first : -1;
  }

  persistTitle(state); // 완전 삭제를 저장에 반영
  showTitleScreen(onStart); // 다시 그려서 시작 버튼 상태 재계산
}

function openCharCreate(slotIndex, onStart) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="title-screen" id="title-screen">
      <img class="title-bg" src="img/title-bg.webp" alt="" />
      <div class="title-veil"></div>
      <div class="title-content">
        <img class="title-logo" src="img/title-wide.png" alt="선로 仙路" />
        <p class="title-sub">캐릭터 생성 · 角色 生成</p>
        <div class="title-divider"></div>
        <div class="char-create-form">
          <div class="char-create-row">
            <label class="char-label">이름</label>
            <input class="char-input" id="char-name" type="text" maxlength="12" placeholder="이름을 입력하세요" />
          </div>
          <div class="char-create-row">
            <label class="char-label">성별</label>
            <div class="char-gender-picker">
              <button class="char-gender-btn is-active" type="button" data-gender="male">
                <img src="img/avatar-male.png" alt="" /> 남
              </button>
              <button class="char-gender-btn" type="button" data-gender="female">
                <img src="img/avatar-female.png" alt="" /> 여
              </button>
            </div>
          </div>
          <div class="char-preview">
            <img class="char-preview-img" id="char-preview-img" src="img/avatar-male.png" alt="" />
          </div>
          <p class="hint" id="char-reset-warning" hidden>지금 캐릭터의 진행(경지·영력·장비·도행 등)이 초기화됩니다. 한 번 더 누르면 생성됩니다.</p>
        </div>
        <div class="title-actions">
          <button class="btn btn-seal" type="button" id="char-back-btn">← 돌아가기</button>
          <button class="btn btn-seal-fill" type="button" id="char-create-btn">생성</button>
        </div>
      </div>
    </div>
  `;

  let gender = 'male';
  let resetConfirmed = false;

  root.querySelectorAll('.char-gender-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      gender = btn.dataset.gender;
      root.querySelectorAll('.char-gender-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const preview = document.getElementById('char-preview-img');
      if (preview) preview.src = `img/avatar-${gender}.png`;
    });
  });

  document.getElementById('char-back-btn')?.addEventListener('click', () => {
    showTitleScreen(onStart);
  });

  document.getElementById('char-create-btn')?.addEventListener('click', () => {
    const name = document.getElementById('char-name')?.value?.trim() || '무명';
    const oldState = window.__gameState;
    if (!oldState) return;

    // 되돌릴 수 없는 초기화는 한 번 더 확인받는다.
    if (!resetConfirmed && hasProgress(oldState)) {
      resetConfirmed = true;
      const btn = document.getElementById('char-create-btn');
      if (btn) btn.textContent = '진행을 초기화하고 생성';
      const warning = document.getElementById('char-reset-warning');
      if (warning) warning.hidden = false;
      return;
    }

    // 기존 캐릭터 목록만 백업 (진행 데이터는 초기화)
    const existingChars = Array.isArray(oldState?.characters) ? oldState.characters : [];

    // 새 캐릭터는 완전히 새로운 게임 상태로 시작
    const newState = window.__createInitialState();
    newState.characters = [...existingChars];

    const created = { name, avatar: gender };
    const chars = newState.characters;
    if (chars[slotIndex] == null) chars[slotIndex] = created;
    else {
      const emptyAt = chars.findIndex((c) => !c);
      if (emptyAt >= 0) chars[emptyAt] = created;
    }
    newState.characters = chars;

    // 전역 상태 교체 — 리로드 시 새 상태가 로드됨
    window.__gameState = newState;
    window.__saveState = () => window.__writeSave(window.__gameState);

    selectedSlot = chars.findIndex((c) => c === created);
    window.__writeSave(newState);
    showTitleScreen(onStart);
  });
}

function selectCharacter(slotIndex, onStart) {
  const chars = window.__gameState?.characters || [];
  const c = chars[slotIndex];
  if (!c) return;

  window.__gameState.activeCharacter = slotIndex;
  window.__gameState.player.name = c.name;
  window.__gameState.player.avatar = c.avatar;
  window.__gameState.titleSeen = true;

  titleVisible = false;
  document.getElementById('modal-root').innerHTML = '';

  if (window.__saveState) window.__saveState();
  if (onStart) onStart();
}

export function hideTitleScreen() {
  titleVisible = false;
  const el = document.getElementById('title-screen');
  if (el) el.remove();
}

export function isTitleVisible() {
  return titleVisible;
}