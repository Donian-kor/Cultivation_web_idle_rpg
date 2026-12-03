// 수련 화면 · 전투 화면

import { computeStats, spiritNeedFor, breakthroughStoneCost } from '../core/state.js';
import { REALMS, MAX_STAR, MAX_REALM, ELEMENTS } from '../data/realms.js';
import { REGIONS, BOSS_TRAITS, regionById } from '../data/regions.js';
import { GONGFA, SPELLS } from '../data/techniques.js';
import { fmt, pct, escapeHtml } from '../core/util.js';
import { getCombatState } from '../systems/combat.js';
import { daoGainFor, cultivateReady, cultivateCooldownRemaining, hasGate } from '../systems/progression.js';
import { storySnapshot } from '../systems/story.js';
import { showFire, hideFire } from '../systems/fire-effect.js';

let breakthroughFlashUntil = 0;

export function triggerBreakthroughFlash() {
  breakthroughFlashUntil = Date.now() + 2000;
  setTimeout(() => {
    const art = document.querySelector('.cultivate-art');
    if (art) art.classList.remove('is-breakthrough-flash');
    hideFire();
  }, 2000);
}

/* ── 수련 ────────────────────────────────────────── */

// 서사 블록 — 지금 읽는 장 + 자연스러운 다음 걸음
function storyBlock(state) {
  const snap = storySnapshot(state);
  const g = snap.goal;
  return `
  <div class="quote-block story-block">
    <div class="story-head"><b>제${snap.chapter >= 1 ? Math.floor(snap.chapter) : 1}장</b> · 제${snap.life}생 · ${snap.realmName}(${snap.realmHanja}) · ${escapeHtml(snap.regionName)}</div>
    <p class="story-line">“${escapeHtml(snap.motto)}”</p>
    <div class="brush-rule"></div>
    <p class="story-goal"><b>다음 걸음</b> — ${escapeHtml(g.label)}<br /><span class="hint">${escapeHtml(g.reason)}</span></p>
    <span class="who">— ${escapeHtml(snap.epithet)}</span>
  </div>`;
}

export function renderCultivate(state) {
  const p = state.player;
  const realm = REALMS[p.realm];
  const next = p.realm < MAX_REALM ? REALMS[p.realm + 1] : null;
  const stars = Array.from({ length: MAX_STAR }, (_, i) => `<span class="hero-star ${i < p.star ? 'is-on' : ''}"></span>`).join('');
  const avatar = p.avatar === 'female' ? 'female' : 'male';

  return `
  <div class="view" data-view="cultivate">
    <div class="hero cultivate-hero">
      <div class="cultivate-art">
        <img class="hero-img is-cultivate-bg" src="img/bg-cultivate.webp" alt="구름 위 절벽의 수련 무대" fetchpriority="high" />
        <div class="hero-veil is-cultivate"></div>
        <div class="hero-character" aria-hidden="true">
          <span class="hero-qi-swirl"></span>
          <div class="hero-fire-canvas" id="cv-fire"></div>
          <span class="hero-qi-aura"></span>
          <span class="hero-qi-vortex"></span>
          <div class="hero-qi-particles" aria-hidden="true">
            ${Array.from({ length: 35 }, (_, i) => `<span style="--i:${i}"></span>`).join('')}
          </div>
          <div class="hero-qi-particles hero-qi-particles-boost is-tier-1" aria-hidden="true">
            ${Array.from({ length: 10 }, (_, i) => `<span style="--i:${35 + i}"></span>`).join('')}
          </div>
          <div class="hero-qi-particles hero-qi-particles-boost is-tier-2" aria-hidden="true">
            ${Array.from({ length: 10 }, (_, i) => `<span style="--i:${45 + i}"></span>`).join('')}
          </div>
          <div class="hero-qi-particles hero-qi-particles-boost is-tier-3" aria-hidden="true">
            ${Array.from({ length: 10 }, (_, i) => `<span style="--i:${55 + i}"></span>`).join('')}
          </div>
          <img src="img/cultivate-${avatar}.png" alt="" loading="lazy" />
        </div>
      </div>
    </div>

    <div class="cultivate-hud">
      <div class="hud-main">
        <div class="hud-motto">“${realm.motto}”</div>
        <div class="hero-realm">
          <span class="hero-realm-name" id="cv-realm">${realm.name}</span>
          <span class="hero-realm-hanja">${realm.hanja}</span>
        </div>
        <div class="hero-realm-epithet">${realm.epithet}</div>
        <div class="hero-stars" id="cv-stars">${stars}</div>
        <div class="hero-progress">
          <div class="bar is-spirit"><div class="bar-fill" id="cv-bar"></div></div>
          <div class="bar-caption">
            <span id="cv-spirit">0</span>
            <span id="cv-need">0</span>
          </div>
        </div>
        <div class="hero-progress" aria-label="수명">
          <div class="bar is-life"><div class="bar-fill" id="cv-life-bar"></div></div>
          <div class="bar-caption">
            <span id="cv-life-label">수명 : 0 / 150</span>
            <span id="cv-life-remain"></span>
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-seal-fill" type="button" data-action="cultivate" id="cv-cultivate">운기</button>
          <button class="btn btn-seal" type="button" data-action="advance" id="cv-advance">승급</button>
          <button class="btn btn-ghost" type="button" data-action="breakthrough" id="cv-break">경지 돌파</button>
          <button class="btn btn-ghost" type="button" data-action="test-breakthrough" id="cv-test-break">천겁 테스트</button>
          <button class="btn btn-ghost" type="button" data-action="reincarnate">환생</button>
        </div>
      </div>

      <div class="hud-info">
        <div class="quote-block hud-quote">
          ${next ? `다음 경지는 <b>${next.name}(${next.hanja})</b> — ${next.epithet}.<br />${next.desc}` : '이미 도조의 끝에 섰다. 이제 환생하여 도행을 쌓을 수 있다.'}
          ${(() => {
            const gate = p.realm + 1 <= MAX_REALM && hasGate(state, p.realm + 1);
            return gate
              ? `<div class="brush-rule"></div><p class="story-goal hint">${next.name}의 문은 열려 있다.</p>`
              : `<div class="brush-rule"></div><p class="story-goal hint">${next.name}의 문이 닫혀 있다 — 수행록에서 기억 조각으로 천관을 열어야 한다.</p>`;
          })()}
          <span class="who">— 수행록</span>
        </div>
        ${storyBlock(state)}
      </div>
    </div>
  </div>`;
}

export function updateCultivate(state) {
  const bar = document.getElementById('cv-bar');
  if (!bar) return;
  const p = state.player;
  const need = spiritNeedFor(state);
  bar.style.width = `${Math.min(100, (p.spirit / need) * 100)}%`;
  const spiritEl = document.getElementById('cv-spirit');
  const needEl = document.getElementById('cv-need');
  if (spiritEl) spiritEl.textContent = Math.round(p.spirit).toLocaleString('ko-KR');
  if (needEl) needEl.textContent = p.star >= MAX_STAR ? `돌파까지 ${fmt(need)}` : `${fmt(need)}`;

  // 수명 바 — 쓴 수명 / 최대수명(§수명기획서 4.1·4.5). 잔여 10% 이하면 주사색으로 경고한다.
  const lifeBar = document.getElementById('cv-life-bar');
  if (lifeBar) {
    const maxL = p.lifespanMax || 150;
    const age = p.age || 0;
    const remain = Math.max(0, maxL - age);
    const ratio = remain / maxL;
    lifeBar.style.width = `${Math.min(100, ratio * 100)}%`;
    lifeBar.classList.toggle('is-low', ratio <= 0.1);
    const label = document.getElementById('cv-life-label');
    if (label) label.textContent = `수명 : ${Math.round(age)} / ${Math.round(maxL)}`;
    const remainEl = document.getElementById('cv-life-remain');
    if (remainEl) {
      // 게임 1년 = 실시간 10분 → 잔여 시간(시간 단위) = 잔여년 × 10 ÷ 60. 24시간 이상이면 일 단위로 표기한다.
      const remainHours = remain * 10 / 60;
      remainEl.textContent = ratio > 0
        ? (remainHours >= 24 ? `약 ${(remainHours / 24).toFixed(1)}일 남음` : `약 ${remainHours.toFixed(1)}시간 남음`)
        : '천수가 다했다';
    }
  }

  const stars = document.getElementById('cv-stars');
  if (stars && stars.children.length === MAX_STAR) {
    [...stars.children].forEach((pip, i) => pip.classList.toggle('is-on', i < p.star));
  }

  const hp = document.getElementById('cv-hp');
  const qi = document.getElementById('cv-qi');
  if (hp) hp.style.width = `${Math.min(100, (p.hp / computeStats(state).maxHp) * 100)}%`;
  if (qi) qi.style.width = `${Math.min(100, p.qi)}%`;

  const advance = document.getElementById('cv-advance');
  if (advance) {
    const ready = p.spirit >= need && p.star < MAX_STAR;
    advance.disabled = !ready;
    advance.textContent = p.star >= MAX_STAR ? '12성 도달' : ready ? '승급 가능' : '승급';
  }
  const breakBtn = document.getElementById('cv-break');
  if (breakBtn) {
    const info = p.star >= MAX_STAR && p.realm < MAX_REALM;
    breakBtn.disabled = !(info && p.spirit >= spiritNeedFor(state, p.realm, MAX_STAR) && p.stones >= breakthroughStoneCost(p.realm));
    breakBtn.textContent = p.realm >= MAX_REALM ? '도조의 끝' : p.star >= MAX_STAR ? '경지 돌파' : '12성 필요';
  }

  const art = document.querySelector('.cultivate-art');
  const fireEl = document.getElementById('cv-fire');
  if (art) {
    const isBreakthrough = p.star >= MAX_STAR && p.realm < MAX_REALM;
    const isFlash = Date.now() < breakthroughFlashUntil;
    const isReady = isBreakthrough && p.spirit >= spiritNeedFor(state, p.realm, MAX_STAR) && p.stones >= breakthroughStoneCost(p.realm);
    art.classList.toggle('is-breakthrough', isBreakthrough);
    art.classList.toggle('is-breakthrough-flash', isFlash);
    art.classList.toggle('is-breakthrough-ready', isReady);
    if ((isBreakthrough || isFlash) && fireEl) {
      showFire(fireEl);
    } else {
      hideFire();
    }
  }

  // 운기 버튼 — 쿨타임 동안 회색 비활성화, 끝나면 활성화 + 은은한 번쩍임
  const cultivateBtn = document.getElementById('cv-cultivate');
  if (cultivateBtn) {
    const ready = cultivateReady(state);
    cultivateBtn.disabled = !ready;
    cultivateBtn.classList.toggle('is-ready-flash', ready);
    const left = cultivateCooldownRemaining(state);
    cultivateBtn.title = ready
      ? '운기 사용 가능'
      : `쿨타임 ${Math.ceil(left / 1000)}초 남음`;
  }

  // 서사 칸 실시간 갱신 — 자동 승급(autoAdvance)·경지 변화에 따라
  // 현재 성·경지에 맞는 "다음 걸음"이 항상 반영되게 한다.
  const storyEl = document.querySelector('.story-block');
  if (storyEl) storyEl.outerHTML = storyBlock(state);
}

/* 전투 */
// 경지마다 지역 3개·몬스터 12마리 → 경지명 + 경지 내 1성~12성을 표시한다
function enemyStarLabel(enemy, region) {
  const group = region ? region.index % 3 : 0; // 경지 안 지역 순서(0~2)
  const idx = enemy.isBoss ? 3 : (enemy.index || 0); // 보스는 네 번째
  const star = group * 4 + idx + 1; // 1성~12성
  const realm = region ? (region.requireRealm ?? Math.floor(region.index / 3)) : 0;
  const realmName = (REALMS[realm] || REALMS[0]).name; // 경지명
  return `${realmName} ${star}성`;
}

export function renderBattle(state) {
  const region = REGIONS[state.progress.region] || REGIONS[0];
  const boss = region.boss;

  const chips = REGIONS.map((r, i) => {
    const locked = i >= state.progress.unlocked || state.player.realm < r.requireRealm;
    const active = i === state.progress.region;
    return `<button class="region-chip ${active ? 'is-active' : ''} ${locked ? 'is-locked' : ''}" type="button"
      ${locked ? 'disabled' : `data-action="select-region" data-index="${i}"`} title="${r.desc}">
      <span class="idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="nm">${r.name}</span>
      <span class="el">${r.hanja} · ${r.element}</span>
    </button>`;
  }).join('');

  return `
  <div class="view" data-view="battle">
    <div class="view-head">
      <h1 class="view-title">전투 <small>戰 · BATTLE</small></h1>
      <p class="view-desc">${region.desc}</p>
    </div>

    <div class="region-strip" id="bt-regions">${chips}</div>

    <div class="battle-scene" id="bt-scene" style="--scene:url('img/bg-${region.bg}.webp')">
      <img class="scene-img" src="img/bg-${region.bg}.webp" alt="" />
      <div class="scene-veil"></div>
      <button class="btn btn-seal scene-boss-btn" type="button" data-action="challenge-boss"
        title="${boss.name} · ${boss.title}">보스에게 도전</button>
      <div class="scene-inner">
        <div class="enemy-frame" id="bt-frame">
          <span class="enemy-sigil" id="bt-sigil">${ELEMENTS[region.element].hanja}</span>
        </div>
        <div class="enemy-meta">
          <div class="enemy-name-row">
            <span class="enemy-name" id="bt-name">적을 기다리는 중</span>
            <span class="enemy-hanja" id="bt-hanja"></span>
            <span class="enemy-star" id="bt-star"></span>
          </div>
          <div class="enemy-title" id="bt-title"></div>
          <p class="enemy-lore" id="bt-lore">${region.name}의 기운이 감돈다.</p>
          <div class="enemy-hp-row">
            <div class="bar-meta"><span>적의 생명</span><span class="value" id="bt-hp-text">—</span></div>
            <div class="bar is-enemy"><div class="bar-fill" id="bt-hp" style="width:100%"></div></div>
          </div>
          <div class="tag-row" id="bt-tags"></div>
        </div>
      </div>
    </div>

    <div class="combat-cols">
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">나의 단전 <span>我</span></h3>
          <span class="panel-aside" id="bt-element">${ELEMENTS[state.player.element].hanja} · ${state.player.element}</span>
        </div>
        <div class="panel-body">
          <div class="vitals">
            <div>
              <div class="bar-meta"><span>생명</span><span class="value" id="bt-php-text">—</span></div>
              <div class="bar is-hp"><div class="bar-fill" id="bt-php" style="width:100%"></div></div>
            </div>
            <div>
              <div class="bar-meta"><span>기(氣)</span><span class="value" id="bt-qi-text">—</span></div>
              <div class="bar is-qi"><div class="bar-fill" id="bt-qi" style="width:100%"></div></div>
            </div>
            <div class="brush-rule" style="margin:6px 0"></div>
            <div class="spell-slots" id="bt-spells"></div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">전투 기록 <span>戰錄</span></h3>
          <span class="panel-aside" id="bt-streak">연속 ${state.progress.streak}</span>
        </div>
        <div class="panel-body" style="padding:10px 12px 12px">
          <div class="feed-legend"><span class="is-me">나의 공격 · 我</span><span class="is-enemy">적의 공격 · 敵</span></div>
          <div class="feed" id="bt-feed"></div>
        </div>
      </div>
    </div>
  </div>`;
}

let lastFeedLen = -1;
let lastFeedSig = '';

export function updateBattle(state) {
  const C = getCombatState();
  const stats = computeStats(state);
  const enemy = C.enemy;

  const hpText = document.getElementById('bt-php-text');
  const hpBar = document.getElementById('bt-php');
  if (hpText) hpText.textContent = `${fmt(Math.max(0, Math.ceil(state.player.hp)))} / ${fmt(stats.maxHp)}`;
  if (hpBar) hpBar.style.width = `${Math.max(0, Math.min(100, (state.player.hp / stats.maxHp) * 100))}%`;

  const qiText = document.getElementById('bt-qi-text');
  const qiBar = document.getElementById('bt-qi');
  if (qiText) qiText.textContent = `${Math.floor(state.player.qi)} / 100`;
  if (qiBar) qiBar.style.width = `${Math.min(100, state.player.qi)}%`;

  const name = document.getElementById('bt-name');
  if (!name) return;

  if (enemy) {
    name.textContent = enemy.name;
    document.getElementById('bt-hanja').textContent = enemy.hanja || '';
    const starEl = document.getElementById('bt-star');
    if (starEl) {
      const region = regionById(enemy.regionId) || REGIONS[state.progress.region];
      starEl.textContent = enemyStarLabel(enemy, region);
    }
    document.getElementById('bt-title').textContent = C.boss && C.trait ? `${enemy.title} · ${C.trait}` : C.elite ? '정예' : '';
    document.getElementById('bt-lore').textContent = enemy.lore || '';
    const hp = Math.max(0, C.enemyHp);
    const max = C.enemyMaxHp || 1;
    document.getElementById('bt-hp').style.width = `${Math.max(0, (hp / max) * 100)}%`;
    document.getElementById('bt-hp-text').textContent = `${fmt(Math.ceil(hp))} / ${fmt(max)}`;

    // 우측 이름·체력바 UI에 몬스터 등급 표시 (보스=주사, 정예=금, 일반=먹)
    const meta = document.querySelector('.enemy-meta');
    if (meta) {
      meta.classList.toggle('is-boss', !!C.boss);
      meta.classList.toggle('is-elite', !!C.elite);
      meta.classList.toggle('is-normal', !C.boss && !C.elite);
    }

    const frame = document.getElementById('bt-frame');
    const sigil = document.getElementById('bt-sigil');
    const art = enemy.img || null;
    const img = frame?.querySelector('img');
    if (art) {
      if (img) {
        if (img.getAttribute('src') !== art) img.setAttribute('src', art);
        img.alt = enemy.name;
      } else if (frame) {
        frame.innerHTML = `<img src="${art}" alt="${enemy.name}" />`;
      }
      frame?.classList.toggle('is-boss', !!C.boss);
    } else if (img) {
      frame.innerHTML = `<span class="enemy-sigil" id="bt-sigil">${ELEMENTS[enemy.element].hanja}</span>`;
      frame.classList.remove('is-boss');
    } else if (sigil) {
      sigil.textContent = ELEMENTS[enemy.element].hanja;
    }

    const tags = document.getElementById('bt-tags');
    if (tags) {
      tags.innerHTML = `
        <span class="chip is-element" style="--el-color:${ELEMENTS[enemy.element].color}">${enemy.element} ${ELEMENTS[enemy.element].hanja}</span>
        ${C.boss ? `<span class="chip is-cinnabar">보스</span>` : ''}
        ${C.elite ? '<span class="chip">정예</span>' : ''}
        ${C.boss && C.trait && BOSS_TRAITS[C.trait] ? `<span class="chip">${BOSS_TRAITS[C.trait].desc}</span>` : ''}
      `;
    }
  } else {
    name.textContent = '적을 기다리는 중';
    document.getElementById('bt-hp').style.width = '0%';
    document.getElementById('bt-hp-text').textContent = '—';
    const meta = document.querySelector('.enemy-meta');
    if (meta) meta.classList.remove('is-boss', 'is-elite', 'is-normal');
  }

  const streak = document.getElementById('bt-streak');
  if (streak) streak.textContent = `연속 ${state.progress.streak}`;

  const spellWrap = document.getElementById('bt-spells');
  if (spellWrap) {
    const learned = SPELLS.filter((s) => (state.player.spells.levels[s.id] || 0) > 0);
    if (!learned.length) {
      spellWrap.innerHTML = '<p class="hint">아직 익힌 법술이 없다. 법술 화면에서 습득하라.</p>';
    } else {
      spellWrap.innerHTML = learned
        .map((s) => {
          const cdLeft = Math.max(0, (C.cooldowns[s.id] || 0) - Date.now());
          const ratio = cdLeft > 0 ? cdLeft / (s.cd * 1000) : 0;
          const ready = cdLeft <= 0 && state.player.qi >= s.qi;
          return `<div class="spell-slot ${ready ? 'is-ready' : ''}" title="${s.desc}">
            <span class="sp-el" style="--el-color:${ELEMENTS[s.element].color}">${s.element} · ${s.qi}기</span>
            <span class="sp-name">${s.name}</span>
            <span class="sp-cd"><i style="transform:scaleX(${1 - ratio})"></i></span>
          </div>`;
        })
        .join('');
    }
  }

  const feed = document.getElementById('bt-feed');
  if (feed) {
    const sig = `${C.feed.length}:${C.feed[C.feed.length - 1]?.t || 0}`;
    if (sig !== lastFeedSig) {
      lastFeedSig = sig;
      feed.innerHTML = C.feed
        .map(
          (line) =>
            `<div class="feed-line is-${line.kind} is-${line.side || 'neutral'}">${line.text}</div>`,
        )
        .join('');
      feed.scrollTop = feed.scrollHeight;
    }
  }
  lastFeedLen = C.feed.length;
}

export { lastFeedLen };
