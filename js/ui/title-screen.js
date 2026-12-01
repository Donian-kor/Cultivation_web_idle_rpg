// 타이틀 화면 · 캐릭터 생성

import { createInitialState, writeSave } from '../core/state.js';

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
          <button class="btn btn-seal-fill title-start" type="button" id="title-start-btn" disabled>수련 시작</button>
        </div>
        <p class="title-hint">캐릭터를 선택하거나 새로 생성하세요 · 최대 3명</p>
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

function renderCharSlots(onStart) {
  const chars = normalizeChars(window.__gameState);
  let html = '';
  for (let i = 0; i < 3; i++) {
    const c = chars[i];
    if (c) {
      html += `
        <div class="char-slot is-filled ${i === selectedSlot ? 'is-selected' : ''}" data-slot="${i}">
          <button class="char-slot-select" type="button" data-slot="${i}">
            <img class="char-avatar-sm" src="img/avatar-${c.avatar}.png" alt="" />
            <span class="char-slot-name">${c.name}</span>
            <span class="char-slot-gender">${c.avatar === 'male' ? '男' : '女'}</span>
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

function deleteCharacter(slotIndex, onStart) {
  const state = window.__gameState;
  if (!state) return;
  const chars = normalizeChars(state);
  if (!chars[slotIndex]) return;
  chars[slotIndex] = null; // 재정렬하지 않고 해당 슬롯만 비움
  state.characters = chars;
  if (!Number.isFinite(state.activeCharacter)) state.activeCharacter = -1;
  if (state.activeCharacter === slotIndex) {
    const first = chars.findIndex(Boolean);
    state.activeCharacter = first >= 0 ? first : -1;
  }
  if (window.__saveState) window.__saveState();
  showTitleScreen(onStart);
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
        </div>
        <div class="title-actions">
          <button class="btn btn-seal" type="button" id="char-back-btn">← 돌아가기</button>
          <button class="btn btn-seal-fill" type="button" id="char-create-btn">생성</button>
        </div>
      </div>
    </div>
  `;

  let gender = 'male';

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

    // 기존 캐릭터 목록만 백업 (진행 데이터는 초기화)
    const existingChars = Array.isArray(oldState?.characters) ? oldState.characters : [];

    // 새 캐릭터는 완전히 새로운 게임 상태로 시작
    const newState = createInitialState();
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
    window.__saveState = () => writeSave(newState);

    selectedSlot = chars.findIndex((c) => c === created);
    if (window.__saveState) window.__saveState();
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