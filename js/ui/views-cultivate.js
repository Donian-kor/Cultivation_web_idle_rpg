// 수련 화면 · 전투 화면

import { computeStats, spiritNeed, breakthroughStoneCost } from '../core/state.js';
import { REALMS, MAX_STAR, MAX_REALM, ELEMENTS } from '../data/realms.js';
import { REGIONS, BOSS_TRAITS } from '../data/regions.js';
import { GONGFA, SPELLS } from '../data/techniques.js';
import { fmt, pct } from '../core/util.js';
import { getCombatState } from '../systems/combat.js';
import { daoGainFor, clearedRegionCount, canReincarnate } from '../systems/progression.js';

/* ── 수련 ────────────────────────────────────────── */

export function renderCultivate(state) {
  const p = state.player;
  const realm = REALMS[p.realm];
  const stats = computeStats(state);
  const next = p.realm < MAX_REALM ? REALMS[p.realm + 1] : null;
  const mainGongfa = GONGFA.find((g) => g.id === p.gongfa.main);
  const stars = Array.from({ length: MAX_STAR }, (_, i) => `<span class="hero-star ${i < p.star ? 'is-on' : ''}"></span>`).join('');

  return `
  <div class="view" data-view="cultivate">
    <div class="hero">
      <img class="hero-img" src="img/hero.webp" alt="구름 위 절벽에서 수련하는 선인" fetchpriority="high" />
      <div class="hero-veil"></div>
      <div class="hero-body">
        <div class="hero-top">
          <div class="hero-seal"><span class="seal seal-lg">仙</span></div>
          <div class="hero-quote">“${realm.motto}”<br /><span style="font-family:var(--sans);font-size:10px;letter-spacing:.16em;color:var(--ink-ghost)">${realm.hanja} · ${realm.name}</span></div>
        </div>
        <div class="hero-realm">
          <span class="hero-realm-name" id="cv-realm">${realm.name}</span>
          <span class="hero-realm-hanja">${realm.hanja}</span>
          <span class="hero-realm-epithet">${realm.epithet}</span>
        </div>
        <div class="hero-stars" id="cv-stars">${stars}</div>
        <div class="hero-progress">
          <div class="bar is-spirit"><div class="bar-fill" id="cv-bar"></div></div>
          <div class="bar-caption">
            <span id="cv-spirit">0</span>
            <span id="cv-need">0</span>
          </div>
        </div>
        <div class="hero-actions">
          <button class="btn btn-seal-fill" type="button" data-action="cultivate">운기 <span class="cost">6초 분량</span></button>
          <button class="btn btn-seal" type="button" data-action="advance" id="cv-advance">승급</button>
          <button class="btn btn-ghost" type="button" data-action="breakthrough" id="cv-break">경지 돌파</button>
          <button class="btn btn-ghost" type="button" data-action="reincarnate">환생</button>
        </div>
      </div>
    </div>

    <svg class="brush-line" aria-hidden="true"><use href="#brush-rule"></use></svg>

    <div class="cultivate-cols">
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">수련의 길 <span>修行之道</span></h3>
          <span class="panel-aside">${p.star}성 · ${pct(p.star / MAX_STAR, 0)}</span>
        </div>
        <div class="panel-body">
          <dl style="margin:0 0 12px">
            <div class="kv"><dt>초당 영력</dt><dd class="v">${fmt(stats.spiritRate)} <small>/초</small></dd></div>
            <div class="kv"><dt>주공법</dt><dd class="v">${mainGongfa ? mainGongfa.name : '없음'} ${mainGongfa ? `<small>${(mainGongfa.per * (p.gongfa.levels[mainGongfa.id] || 0) * 100).toFixed(0)}%</small>` : ''}</dd></div>
            <div class="kv"><dt>돌파에 필요한 영석</dt><dd class="v">${fmt(breakthroughStoneCost(p.realm))}</dd></div>
            <div class="kv"><dt>보유 영석</dt><dd class="v">${fmt(p.stones)}</dd></div>
            <div class="kv"><dt>환생 시 도행</dt><dd class="v is-bonus">${fmt(daoGainFor(state))}</dd></div>
          </dl>
          <div class="quote-block">
            ${next ? `다음 경지는 <b>${next.name}(${next.hanja})</b> — ${next.epithet}.<br />${next.desc}` : '이미 도조의 끝에 섰다. 이제 환생하여 도행을 쌓을 수 있다.'}
            <span class="who">— 수행록</span>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">단전 <span>丹田</span></h3>
          <span class="panel-aside">${ELEMENTS[p.element].hanja} · ${p.element}</span>
        </div>
        <div class="panel-body">
          <div class="bar-meta"><span>생명</span><span class="value">${fmt(Math.ceil(p.hp))} / ${fmt(stats.maxHp)}</span></div>
          <div class="bar is-hp"><div class="bar-fill" id="cv-hp" style="width:${Math.min(100, (p.hp / stats.maxHp) * 100)}%"></div></div>
          <div class="bar-meta" style="margin-top:10px"><span>기(氣)</span><span class="value">${Math.floor(p.qi)} / 100</span></div>
          <div class="bar is-qi"><div class="bar-fill" id="cv-qi" style="width:${Math.min(100, p.qi)}%"></div></div>

          <div class="brush-rule"></div>
          <dl style="margin:0">
            <div class="kv"><dt>경지</dt><dd class="v">${realm.name} ${p.star}성</dd></div>
            <div class="kv"><dt>해금 지역</dt><dd class="v">${state.progress.unlocked} / ${REGIONS.length}</dd></div>
            <div class="kv"><dt>토벌한 지역</dt><dd class="v">${clearedRegionCount(state)} / ${REGIONS.length}</dd></div>
            <div class="kv"><dt>환생</dt><dd class="v">${p.reincarnations}회 · 도행 ${fmt(p.dao)}</dd></div>
            <div class="kv"><dt>수행 시간</dt><dd class="v">${Math.floor(state.stats.playtime / 60)}분</dd></div>
          </dl>
          ${canReincarnate(state) ? '<p class="hint cinnabar" style="margin-top:10px">대승 12성에 이르렀다. 환생하여 영구 도행을 쌓을 수 있다.</p>' : ''}
        </div>
      </div>
    </div>
  </div>`;
}

export function updateCultivate(state) {
  const bar = document.getElementById('cv-bar');
  if (!bar) return;
  const p = state.player;
  const need = spiritNeed(p.realm, p.star);
  bar.style.width = `${Math.min(100, (p.spirit / need) * 100)}%`;
  const spiritEl = document.getElementById('cv-spirit');
  const needEl = document.getElementById('cv-need');
  if (spiritEl) spiritEl.textContent = fmt(p.spirit);
  if (needEl) needEl.textContent = p.star >= MAX_STAR ? `돌파까지 ${fmt(need)}` : `${fmt(need)}`;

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
    breakBtn.disabled = !(info && p.spirit >= spiritNeed(p.realm, MAX_STAR) && p.stones >= breakthroughStoneCost(p.realm));
    breakBtn.textContent = p.realm >= MAX_REALM ? '도조의 끝' : p.star >= MAX_STAR ? '경지 돌파' : '12성 필요';
  }
}

/* ── 전투 ────────────────────────────────────────── */

const BOSS_ART = { 1: null, 2: null, 3: null, 4: null, 5: 'img/boss-fox.webp', 6: 'img/boss-fox.webp', 7: 'img/boss-fox.webp', 8: 'img/boss-dragon.webp', 9: 'img/boss-dragon.webp', 10: 'img/boss-dragon.webp' };

export function renderBattle(state) {
  const region = REGIONS[state.progress.region] || REGIONS[0];
  const stats = computeStats(state);
  const boss = region.boss;
  const killed = !!state.progress.bossKilled[region.id];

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
      <div class="scene-inner">
        <div class="enemy-frame" id="bt-frame">
          <span class="enemy-sigil" id="bt-sigil">${ELEMENTS[region.element].hanja}</span>
        </div>
        <div class="enemy-meta">
          <div class="enemy-name-row">
            <span class="enemy-name" id="bt-name">적을 기다리는 중</span>
            <span class="enemy-hanja" id="bt-hanja"></span>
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

    <div class="panel" style="margin-top:14px">
      <div class="panel-head">
        <h3 class="panel-title">지역 보스 <span>討伐</span></h3>
        <span class="panel-aside">${killed ? '토벌 완료' : '미토벌'}</span>
      </div>
      <div class="panel-body">
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
          <div style="flex:1 1 260px;min-width:0">
            <div class="tech-name">
              <span class="nm">${boss.name}</span>
              <span class="hj">${boss.hanja}</span>
              <span class="chip is-cinnabar">${boss.trait}</span>
            </div>
            <p class="tech-desc">${boss.title} — ${boss.lore}</p>
            <p class="tech-effect">${BOSS_TRAITS[boss.trait].desc}</p>
          </div>
          <div class="btn-row">
            <button class="btn btn-seal" type="button" data-action="challenge-boss">보스에게 도전</button>
            <button class="btn" type="button" data-action="tab" data-tab="ruins">유적으로</button>
          </div>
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
    document.getElementById('bt-title').textContent = C.boss && C.trait ? `${enemy.title} · ${C.trait}` : C.elite ? '정예' : '';
    document.getElementById('bt-lore').textContent = enemy.lore || '';
    const hp = Math.max(0, C.enemyHp);
    const max = C.enemyMaxHp || 1;
    document.getElementById('bt-hp').style.width = `${Math.max(0, (hp / max) * 100)}%`;
    document.getElementById('bt-hp-text').textContent = `${fmt(Math.ceil(hp))} / ${fmt(max)}`;

    const frame = document.getElementById('bt-frame');
    const sigil = document.getElementById('bt-sigil');
    const art = enemy.img || (C.boss ? BOSS_ART[Math.min(10, REGIONS[state.progress.region].tier)] : null);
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
