// 타이틀 화면 · 캐릭터 생성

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

function renderCharSlots(onStart) {
  const chars = window.__gameState?.characters || [];
  let html = '';
  for (let i = 0; i < 3; i++) {
    const c = chars[i];
    if (c) {
      html += `
        <button class="char-slot is-filled ${i === selectedSlot ? 'is-selected' : ''}" type="button" data-slot="${i}">
          <img class="char-avatar-sm" src="img/avatar-${c.avatar}.png" alt="" />
          <span class="char-slot-name">${c.name}</span>
          <span class="char-slot-gender">${c.avatar === 'male' ? '男' : '女'}</span>
        </button>`;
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

  root.querySelectorAll('.char-slot').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSlot = Number(btn.dataset.slot);
      const chars = window.__gameState?.characters || [];
      if (chars[selectedSlot]) {
        // 기존 캐릭터 선택
        root.querySelectorAll('.char-slot').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const startBtn = document.getElementById('title-start-btn');
        if (startBtn) startBtn.disabled = false;
      } else {
        // 새 캐릭터 생성
        openCharCreate(selectedSlot, onStart);
      }
    });
  });

  const startBtn = document.getElementById('title-start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      const chars = window.__gameState?.characters || [];
      if (chars[selectedSlot]) {
        selectCharacter(selectedSlot, onStart);
      }
    });
  }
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
    const chars = window.__gameState?.characters || [];
    chars[slotIndex] = { name, avatar: gender };
    window.__gameState.characters = chars;
    selectedSlot = slotIndex;
    showTitleScreen(onStart);

    const startBtn = document.getElementById('title-start-btn');
    if (startBtn) startBtn.disabled = false;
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