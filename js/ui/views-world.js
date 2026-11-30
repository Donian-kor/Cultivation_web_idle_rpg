// 도감 · 인연 · 문파 · 비무 · 유적 · 환생

import { ALL_MONSTERS, REGIONS } from '../data/regions.js';
import { BONDS, BOND_LEVELS, SECTS, SECT_RANKS, DUELISTS, RUINS, MISSION_REFRESH_MS } from '../data/world.js';
import { PASSIVES, REALMS } from '../data/realms.js';
import { computeStats } from '../core/state.js';
import { fmt, pct } from '../core/util.js';
import { bondLevelOf, bondGiftCost, missionState, duelChance } from '../systems/world.js';
import { daoGainFor, canReincarnate, passiveCost } from '../systems/progression.js';
let codexRealmIndex = 0;

export function selectCodexRealm(index) {
  codexRealmIndex = Math.max(0, Math.min(REALMS.length - 1, index));
}

/* ── 도감 ────────────────────────────────────────── */

export function renderCodex(state) {
  const monsters = ALL_MONSTERS.filter((m) => !m.isBoss);
  const bosses = ALL_MONSTERS.filter((m) => m.isBoss);
  const known = monsters.filter((m) => state.codex.monsters[m.id]).length;
  const total = monsters.length;
  const bossKnown = bosses.filter((m) => state.codex.monsters[m.id]).length;
  const cleared = Object.values(state.progress.bossKilled).filter(Boolean).length;

  const realmIndex = Math.min(REALMS.length - 1, codexRealmIndex);
  const realm = REALMS[realmIndex];
  const realmRegions = REGIONS.slice(realmIndex * 3, realmIndex * 3 + 3);
  const realmEntries = ALL_MONSTERS.filter((m) => realmRegions.some((r) => r.id === m.regionId));
  const realmKnown = realmEntries.filter((m) => state.codex.monsters[m.id]).length;

  // 경지 목록 — 13개 경지를 한 줄에 나열하고 가로로 넘긴다
  const realmChips = REALMS.map((r, i) => {
    const group = REGIONS.slice(i * 3, i * 3 + 3);
    const done = group.filter((x) => state.progress.bossKilled[x.id]).length === group.length && group.length > 0;
    return `<button class="region-codex-chip ${i === realmIndex ? 'is-active' : ''} ${done ? 'is-cleared' : ''}"
      type="button" data-action="codex-realm" data-index="${i}" title="${r.name} · ${r.hanja}">
      <span class="rc-idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="rc-name">${r.name}</span>
    </button>`;
  }).join('');

  const regionBlocks = realmRegions
    .map((region) => {
      const entries = ALL_MONSTERS.filter((m) => m.regionId === region.id);
      const regionKnown = entries.filter((m) => state.codex.monsters[m.id]).length;
      const regionCleared = !!state.progress.bossKilled[region.id];
      const cells = entries
        .map((m) => {
          const count = state.codex.monsters[m.id] || 0;
          const on = count > 0;
          return `<button class="codex-cell ${on ? 'is-known' : 'is-unknown'} ${m.isBoss ? 'is-boss' : ''}" type="button"
            ${on ? `data-action="codex-monster" data-id="${m.id}"` : 'disabled'}
            title="${on ? `${m.name} · ${m.hanja}` : '아직 만나지 못한 존재'}">
            <span class="cg-img"><img src="img/monsters/${m.id}.png" alt="" loading="lazy" /></span>
            <span class="cn">${on ? m.name : '미지'}</span>
            ${on ? `<span class="ck">${count}</span>` : ''}
          </button>`;
        })
        .join('');

      return `<div class="codex-region-block">
        <div class="codex-region-head">
          <span class="cr-name">${region.name} <small>${region.hanja}</small></span>
          <span class="cr-meta">${regionKnown} / ${entries.length} · ${regionCleared ? '토벌 완료' : `${region.tier}급`}</span>
        </div>
        <div class="codex-grid">${cells}</div>
      </div>`;
    })
    .join('');

  return `
  <div class="view" data-view="codex">
    <div class="view-head">
      <h1 class="view-title">도감 <small>圖鑑 · CODEX</small></h1>
      <p class="view-desc">만난 것은 적히고, 적히지 않은 것은 아직 길이 아니다. 요괴 ${known} / ${total} · 보스 ${bossKnown} / ${bosses.length}.</p>
    </div>

    <div class="codex-summary">
      <div class="codex-stat">
        <div class="label">요괴 · 몬스터</div>
        <div class="num">${known} <span style="font-size:11px;color:var(--ink-ghost)">/ ${total}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(known / total) * 100}%"></div></div>
      </div>
      <div class="codex-stat">
        <div class="label">보스 · 토벌</div>
        <div class="num">${bossKnown} <span style="font-size:11px;color:var(--ink-ghost)">/ ${bosses.length}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(bossKnown / bosses.length) * 100}%"></div></div>
      </div>
      <div class="codex-stat">
        <div class="label">지역 · 평정</div>
        <div class="num">${cleared} <span style="font-size:11px;color:var(--ink-ghost)">/ ${REGIONS.length}</span></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${(cleared / REGIONS.length) * 100}%"></div></div>
      </div>
    </div>

    <div class="region-codex-strip" id="codex-regions">${realmChips}</div>

    <section class="panel codex-panel">
      <div class="panel-head">
        <h3 class="panel-title">${realm.name} 도감 <span>${realm.hanja} 錄</span></h3>
        <span class="panel-aside">3개 지역 · ${realmKnown} / ${realmEntries.length}</span>
      </div>
      <div class="panel-body codex-realms">${regionBlocks}</div>
    </section>
  </div>`;
}

/* ── 인연 ────────────────────────────────────────── */

export function renderBonds(state) {
  const cards = BONDS.map((npc) => {
    const bond = state.bonds[npc.id];
    const lv = bondLevelOf(bond);
    const exp = bond.exp || 0;
    const into = exp - lv * 100;
    const giftCost = bondGiftCost(state, npc.id);
    const statLabel = { atk: '공격', spiritRate: '영력', maxHp: '생명', crit: '치명', def: '방어', stoneGain: '영석' }[npc.stat];

    return `<div class="bond-card">
      <div class="bond-portrait"><img src="img/npc/bond_${npc.id}.png" alt="${npc.name}" loading="lazy" /></div>
      <div class="bond-head">
        <div>
          <div class="bond-name">${npc.name} <span style="font-size:10px;letter-spacing:.14em;color:var(--ink-ghost)">${npc.hanja}</span></div>
          <div class="bond-title">${npc.title}</div>
        </div>
        <span class="bond-level">${BOND_LEVELS[lv]}</span>
      </div>
      <p class="bond-desc">${npc.desc}</p>
      <div class="bar is-thin"><div class="bar-fill" style="width:${lv >= 4 ? 100 : into}%"></div></div>
      <p class="bond-bonus">${statLabel} +${pct(npc.per * lv)} · 호감 ${exp}</p>
      <p class="bond-line">“${npc.lines[Math.min(lv, npc.lines.length - 1)]}”</p>
      <div class="btn-row">
        <button class="btn btn-sm" type="button" data-action="talk" data-id="${npc.id}">말을 건다</button>
        <button class="btn btn-sm btn-seal" type="button" data-action="gift" data-id="${npc.id}" ${state.player.stones < giftCost ? 'disabled' : ''}>
          선물 <span class="cost">${fmt(giftCost)}</span>
        </button>
      </div>
    </div>`;
  }).join('');

  return `
  <div class="view" data-view="bonds">
    <div class="view-head">
      <h1 class="view-title">인연 <small>因緣 · BONDS</small></h1>
      <p class="view-desc">도는 혼자 걷는 길이 아니다. 여섯 사람과의 인연이 수련의 결을 바꾼다.</p>
    </div>
    <div class="bond-grid">${cards}</div>
  </div>`;
}

/* ── 문파 ────────────────────────────────────────── */

export function renderSect(state) {
  const info = missionState(state);

  if (!info.joined) {
    const cards = SECTS.map(
      (s) => `<div class="sect-card" style="--sect-color:${s.color}">
        <div class="sect-emblem"><img src="img/sect/sect_${s.id}.png" alt="${s.name}" loading="lazy" /></div>
        <div class="sect-name">${s.name} <span style="font-size:10px;letter-spacing:.16em;color:var(--ink-ghost)">${s.hanja}</span></div>
        <p class="sect-motto">“${s.motto}”</p>
        <p class="sect-desc">${s.desc}</p>
        <p class="tech-effect">${({ atk: '공격', crit: '치명타', maxHp: '최대 생명' })[s.stat]} +${pct(s.per)} (계급마다 추가)</p>
        <button class="btn btn-sm btn-seal" type="button" data-action="join-sect" data-id="${s.id}">입문한다</button>
      </div>`,
    ).join('');

    return `
    <div class="view" data-view="sect">
      <div class="view-head">
        <h1 class="view-title">문파 <small>門派 · SECT</small></h1>
        <p class="view-desc">한 곳을 골라야 한다. 문파는 계급과 임무, 그리고 평생의 이름을 준다.</p>
      </div>
      <div class="sect-grid">${cards}</div>
    </div>`;
  }

  const rankSteps = SECT_RANKS.map((r, i) => `<div class="rank-step ${i <= info.rank ? 'is-on' : ''}">${r.name}</div>`).join('');
  const nextNeed = info.next ? info.next.need - info.contribution : 0;
  const missions = info.missions
    .map((m) => {
      const done = m.progress >= m.need;
      return `<div class="mission-row ${m.claimed ? '' : done ? 'is-done' : ''}">
        <div style="flex:1 1 auto;min-width:0">
          <div class="mission-text">${m.text}</div>
          <div class="bar is-thin" style="margin-top:4px"><div class="bar-fill" style="width:${(m.progress / m.need) * 100}%"></div></div>
        </div>
        <span class="mission-progress">${m.progress} / ${m.need}</span>
        <button class="btn btn-sm ${done && !m.claimed ? 'btn-seal' : ''}" type="button" data-action="claim-mission" data-id="${m.id}"
          ${m.claimed || !done ? 'disabled' : ''}>${m.claimed ? '완료' : '수령'}</button>
      </div>`;
    })
    .join('');

  return `
  <div class="view is-joined sect-${info.sect.id}" data-view="sect">
    <div class="sect-bg" style="background-image:url('img/sect/scene_${info.sect.id}.png')"></div>
    <div class="sect-top-scrim">
      <div class="view-head">
        <h1 class="view-title">문파 <small>門派 · SECT</small></h1>
        <p class="view-desc">${info.sect.motto}</p>
      </div>

      <div class="sect-banner" style="--sect-color:${info.sect.color}">
        <div class="seal seal-lg">${info.sect.hanja.charAt(0)}</div>
        <div style="flex:1 1 auto;min-width:0">
          <div class="sect-name" style="color:${info.sect.color}">${info.sect.name}</div>
          <div class="hint">${SECT_RANKS[info.rank].name} · 공헌도 ${fmt(info.contribution)}${info.next ? ` · 다음 계급까지 ${fmt(nextNeed)}` : ' · 최고 계급'}</div>
          <div class="rank-track">${rankSteps}</div>
        </div>
        <button class="btn btn-sm btn-ghost" type="button" data-action="leave-sect">탈문</button>
      </div>
    </div>

    <div class="panel">
      <div class="sect-mission-scrim">
        <div class="panel-head">
          <h3 class="panel-title">문파 임무 <span>門派任務</span></h3>
          <span class="panel-aside">${Math.max(0, Math.ceil((MISSION_REFRESH_MS - (Date.now() - state.sect.lastRefresh)) / 60000))}분 후 갱신</span>
        </div>
        <div class="panel-body">
          <div class="mission-list">${missions}</div>
          <div class="btn-row" style="margin-top:10px">
            <button class="btn btn-sm" type="button" data-action="refresh-missions">임무 새로 받기</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── 비무 ────────────────────────────────────────── */

// d29(금의)만 샘플 검증 때 만든 파일명을 그대로 쓴다.
const duelArt = (id) => `img/npc/${id === 'd29' ? 'duel_geumui' : `duel_${id}`}.png`;

export function renderDuel(state) {
  // 현재 경지는 1성·6성·12성에 가까운 상대를 각각 한 명씩(최대 3명),
  // 바로 위 경지의 상대를 한 명 더 보여준다.
  const myRealm = state.player.realm;
  const same = DUELISTS.filter((d) => d.realm === myRealm);
  const chosen = [];
  for (const targetStar of [1, 6, 12]) {
    const candidates = same.filter((d) => !chosen.includes(d));
    if (!candidates.length) break;
    candidates.sort((a, b) => Math.abs(a.star - targetStar) - Math.abs(b.star - targetStar) || a.star - b.star);
    chosen.push(candidates[0]);
  }
  chosen.sort((a, b) => a.star - b.star);
  const higher = DUELISTS.filter((d) => d.realm > myRealm).sort((a, b) => a.realm - b.realm)[0];
  const opponents = chosen.length ? [...chosen, ...(higher ? [higher] : [])] : higher ? [higher] : [];

  const rows = opponents.length
    ? opponents
        .map((d) => {
          const chance = duelChance(state, d);
          const cleared = state.duel.cleared.includes(d.id);
          return `<article class="duel-card ${cleared ? 'is-cleared' : ''}">
            <div class="duel-portrait">
              <img class="duel-img" src="${duelArt(d.id)}" alt="${d.name}" loading="lazy" />
              ${higher && d.id === higher.id ? '<span class="duel-next">상위 경지</span>' : ''}
            </div>
            <div class="duel-card-info">
              <div class="duel-name">${d.name} <span style="font-size:10px;color:var(--ink-ghost)">${d.hanja}</span></div>
              <div class="duel-sub">${d.title} · ${REALMS[d.realm].name} ${d.star}성</div>
              <div class="duel-card-foot">
                <span class="duel-chance">승률 ${pct(chance, 0)}</span>
                <button class="btn btn-sm ${cleared ? '' : 'btn-seal'}" type="button" data-action="duel" data-id="${d.id}">
                  ${cleared ? '재대결' : '비무'}
                </button>
              </div>
            </div>
          </article>`;
        })
        .join('')
    : '<p class="empty">지금 겨룰 상대가 없다. 경지를 올리면 새로운 비무가 열린다.</p>';

  return `
  <div class="view" data-view="duel">
    <div class="view-head">
      <h1 class="view-title">비무 <small>比武 · DUEL</small></h1>
      <p class="view-desc">열 사람의 사다리. 이기면 영석과 명예가, 지면 영석 일부가 따른다.</p>
    </div>
    <div class="codex-summary" style="grid-template-columns:repeat(3,1fr)">
      <div class="codex-stat"><div class="label">승</div><div class="num">${state.duel.wins}</div></div>
      <div class="codex-stat"><div class="label">패</div><div class="num">${state.duel.losses}</div></div>
      <div class="codex-stat"><div class="label">순위</div><div class="num">${state.duel.rank > 0 ? `${DUELISTS.length - state.duel.rank + 1}위` : '—'}</div></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">비무장 <span>比武場</span></h3>
        <span class="panel-aside">현재 전력 ${fmt(computeStats(state).atk * 2 + computeStats(state).maxHp * 0.2)}</span>
      </div>
      <div class="panel-body"><div class="duel-list">${rows}</div></div>
    </div>
  </div>`;
}

/* ── 유적 ────────────────────────────────────────── */

export function renderRuins(state) {
  const active = state.ruins.active;
  const ruin = active ? RUINS.find((r) => r.id === active.ruinId) : null;

  const activeBlock = active
    ? `<div class="ruin-active">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <div style="flex:1 1 220px">
            <div class="tech-name"><span class="nm">${ruin.name}</span><span class="hj">${ruin.hanja}</span><span class="chip is-cinnabar">탐험 중</span></div>
            <p class="tech-desc">${ruin.desc}</p>
          </div>
          <div style="text-align:right">
            <div class="ruin-timer" id="ruin-timer">--:--</div>
            <div class="hint">남은 시간</div>
          </div>
        </div>
        <div class="bar is-thin" style="margin-top:12px"><div class="bar-fill" id="ruin-bar" style="width:0%"></div></div>
        ${
          active.pending
            ? `<div class="ruin-event">
                <h4>${active.pending.title}</h4>
                <p>${active.pending.text}</p>
                <div class="ruin-choices">
                  ${active.pending.choices
                    .map((c, i) => `<button class="btn btn-sm" type="button" data-action="ruin-choice" data-index="${i}">${c.label}</button>`)
                    .join('')}
                </div>
              </div>`
            : '<p class="hint" style="margin-top:10px">탐험이 진행 중이다. 잠시 후 사건이 발생한다.</p>'
        }
        <div class="ruin-log">
          획득 영석 ${fmt(active.gains.stones)} · 영력 ${fmt(active.gains.spirit)} · 법보 ${active.gains.items} · 상처 ${fmt(active.gains.damage)}
        </div>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn btn-sm btn-ghost" type="button" data-action="abandon-ruin">중단하고 돌아간다</button>
        </div>
      </div>`
    : '';

  const cards = RUINS.map((r) => {
    const locked = state.player.realm < r.minRealm;
    return `<div class="ruin-card ${locked ? 'is-locked' : ''}">
      <div class="ruin-name">${r.name}</div>
      <div class="ruin-desc">${r.desc}</div>
      <div class="ruin-meta">
        <span>${r.hanja}</span>
        <span>${r.duration}초</span>
        <span>${REALMS[r.minRealm].name} 이상</span>
      </div>
      <button class="btn btn-sm ${locked ? '' : 'btn-seal'}" type="button" data-action="start-ruin" data-id="${r.id}"
        ${locked || active ? 'disabled' : ''}>${locked ? '경지 부족' : '탐험 시작'}</button>
    </div>`;
  }).join('');

  const history = state.ruins.history.length
    ? `<div class="panel" style="margin-top:14px">
        <div class="panel-head"><h3 class="panel-title">탐험 기록 <span>探險錄</span></h3></div>
        <div class="panel-body">
          <div class="ruin-log">
            ${state.ruins.history
              .map((h) => {
                const r = RUINS.find((x) => x.id === h.ruinId);
                return `${new Date(h.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} · ${r?.name || '유적'} · 영석 ${fmt(h.reward)}`;
              })
              .join('<br />')}
          </div>
        </div>
      </div>`
    : '';

  return `
  <div class="view" data-view="ruins">
    <div class="view-head">
      <h1 class="view-title">유적 <small>遺跡 · RUINS</small></h1>
      <p class="view-desc">탐험은 시간이 흐르며 진행된다. 사건마다 선택이 있고, 선택마다 대가가 있다. 완료 ${state.ruins.completed}회.</p>
    </div>
    ${activeBlock}
    <div class="ruin-grid">${cards}</div>
    ${history}
  </div>`;
}

export function updateRuins(state) {
  const active = state.ruins.active;
  const timer = document.getElementById('ruin-timer');
  if (!active || !timer) return;
  const left = Math.max(0, active.endsAt - Date.now());
  const total = active.endsAt - active.startedAt;
  const mm = String(Math.floor(left / 60000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  timer.textContent = `${mm}:${ss}`;
  const bar = document.getElementById('ruin-bar');
  if (bar) bar.style.width = `${Math.min(100, ((total - left) / total) * 100)}%`;
}

/* ── 환생 ────────────────────────────────────────── */

export function renderReincarnation(state) {
  const ready = canReincarnate(state);
  const gain = daoGainFor(state);
  const stats = computeStats(state);

  const passives = PASSIVES.map((ps) => {
    const lv = state.player.passives[ps.id] || 0;
    const cost = passiveCost(state, ps);
    const maxed = lv >= ps.max;
    return `<div class="passive-row">
      <div class="passive-info">
        <div class="passive-name">${ps.name} <span class="hj">${ps.hanja}</span></div>
        <div class="passive-desc">${ps.desc}</div>
        <div class="passive-lv">${lv} / ${ps.max}단 · 현재 +${pct(ps.per * lv)}</div>
      </div>
      <button class="btn btn-sm ${state.player.dao >= cost && !maxed ? 'btn-seal' : ''}" type="button" data-action="buy-passive" data-id="${ps.id}"
        ${maxed || state.player.dao < cost ? 'disabled' : ''}>${maxed ? '완성' : fmt(cost)}</button>
    </div>`;
  }).join('');

  return `
    <div class="dao-hero">
      <div class="seal seal-lg seal-fill">輪</div>
      <div style="flex:1 1 auto">
        <div class="hint">보유 도행 · 道行</div>
        <div class="dao-value">${fmt(state.player.dao)}</div>
      </div>
      <div style="text-align:right">
        <div class="hint">환생 ${state.player.reincarnations}회</div>
        <div class="mono" style="font-size:12px">영력 ×${(1 + 0.08 * state.player.reincarnations).toFixed(2)}</div>
      </div>
    </div>

    <p class="hint" style="margin-bottom:12px">
      환생하면 경지·성·영력·영석이 초기화되지만, 도감·인연·문파·법보·법술은 그대로 남는다.
      이번 환생으로 얻을 도행은 <b class="cinnabar">${fmt(gain)}</b>.
    </p>

    <div class="panel" style="margin-bottom:14px">
      <div class="panel-head"><h3 class="panel-title">환생 <span>還生</span></h3></div>
      <div class="panel-body">
        <p class="hint">${ready ? '조건을 갖추었다. 환생하면 즉시 연기의 자리로 돌아간다.' : '대승 12성에 이르면 환생할 수 있다.'}</p>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn btn-seal" type="button" data-action="do-reincarnate" ${ready ? '' : 'disabled'}>환생한다</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">도행 패시브 <span>道行</span></h3>
        <span class="panel-aside">영구 · 환생 후에도 유지</span>
      </div>
      <div class="panel-body"><div class="passive-list">${passives}</div></div>
    </div>
  `;
}
