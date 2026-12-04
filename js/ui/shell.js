// 화면 껍데기: 탭, 자원 바, 장부, 모달, 토스트

import { computeStats, spiritNeedFor } from '../core/state.js';
import { REALMS, MAX_STAR, ELEMENTS, ELEMENT_KEYS } from '../data/realms.js';
import { REGIONS } from '../data/regions.js';
import { fmt, pct, escapeHtml } from '../core/util.js';
import { clearedRegionCount } from '../systems/progression.js';
import { RESOURCES } from '../data/content.generated.js';

// 메인 메뉴와 하위 메뉴. 메인을 펼치면 하위 항목이 나타나고,
// 하위 항목을 고르면 그 콘텐츠만 작업 영역에 보인다(세로 스크롤 제거).
export const TABS = [
  {
    id: 'cultivate', name: '수련', hanja: '修',
    subs: [
      { id: 'cultivate', name: '수련' },
      { id: 'daily', name: '일일 수련' },
    ],
  },
  {
    id: 'battle', name: '전투', hanja: '戰',
    subs: [
      { id: 'battle', name: '전투' },
      { id: 'duel', name: '비무' },
      { id: 'ruins', name: '유적' },
      { id: 'daily-dungeon', name: '일일던전' },
      { id: 'daily-boss', name: '일일보스' },
    ],
  },
  {
    id: 'growth', name: '성장', hanja: '長',
    subs: [
      { id: 'gongfa', name: '공법' },
      { id: 'spells', name: '법술' },
      { id: 'artifacts', name: '법보' },
      { id: 'cave', name: '동부' },
      { id: 'alchemy', name: '연단' },
      { id: 'bonds', name: '인연' },
      { id: 'sect', name: '문파' },
    ],
  },
  {
    id: 'archive', name: '기록', hanja: '錄',
    subs: [
      { id: 'logbook', name: '일지' },
      { id: 'codex', name: '도감' },
      { id: 'graph', name: '그래프' },
      { id: 'system', name: '시스템' },
      { id: 'patchnotes', name: '패치 내역' },
    ],
  },
];

// 하위 메뉴 id → 메인 메뉴 id
export const SUB_TO_MAIN = (() => {
  const map = {};
  for (const t of TABS) for (const s of t.subs) map[s.id] = t.id;
  return map;
})();

// 메인 메뉴 id → 기본(첫) 하위 메뉴 id
export const MAIN_DEFAULT = (() => {
  const map = {};
  for (const t of TABS) map[t.id] = t.subs[0].id;
  return map;
})();

const refs = {};

export function mountShell() {
  refs.tabrail = document.getElementById('tabrail');
  refs.resources = document.getElementById('resource-bar');
  refs.ledger = document.getElementById('ledger');
  refs.workspace = document.getElementById('workspace');
  refs.modalRoot = document.getElementById('modal-root');
  refs.toastRoot = document.getElementById('toast-root');

  refs.tabrail.innerHTML = `<div class="tabrail-title">선로의 갈래 · 道</div>${TABS.map(
    (t) => `<div class="tab-group" data-group="${t.id}">
      <button class="tab" type="button" data-action="tab" data-tab="${t.id}" aria-label="${t.name}">
        <span class="tab-dot" aria-hidden="true"></span>
        <span class="tab-hanja"><img class="tab-hanja-img" src="img/ui/tab_${t.id}.png" alt="${t.hanja}" draggable="false" /></span>
        <span class="tab-name">${t.name}</span>
      </button>
      <div class="tab-subs" role="menu">
        ${t.subs
          .map(
            (s) => `<button class="tab-sub" type="button" data-action="subtab" data-tab="${s.id}" data-main="${t.id}" role="menuitem">
              <span class="tab-sub-dot" aria-hidden="true"></span>${s.name}
            </button>`,
          )
          .join('')}
      </div>
    </div>`,
  ).join('')}`;

  refs.resources.innerHTML = RESOURCES.map(
    (r) => `
    <div class="res ${r.class || ''}">
      <span class="res-seal" aria-hidden="true">${r.seal}</span>
      <span class="res-text"><span class="res-label">${r.name}</span><span class="res-value" id="res-${r.id}">0${r.perSec ? '<small>/초</small>' : ''}</span></span>
    </div>`,
  ).join('');
}

export function renderTabs(activeMain, activeSub) {
  refs.tabrail?.querySelectorAll('.tab-group').forEach((group) => {
    const mainOn = group.dataset.group === activeMain;
    group.classList.toggle('is-open', mainOn);
    group.querySelectorAll('.tab').forEach((btn) => {
      btn.classList.toggle('is-active', mainOn);
      if (mainOn) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    group.querySelectorAll('.tab-sub').forEach((btn) => {
      const on = btn.dataset.tab === activeSub;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  });
}

export function updateTopbar(state) {
  const stats = computeStats(state);
  const values = {
    spirit: state.player.spirit,
    rate: stats.spiritRate,
    stones: state.player.stones,
    dao: state.player.dao,
    fragments: state.stats?.fragments || 0,
    karma: state.player.karma || 0,
  };
  for (const r of RESOURCES) {
    const el = document.getElementById(`res-${r.id}`);
    if (!el) continue;
    const text = fmt(values[r.id] || 0);
    // /초 같은 꼬리표는 그대로 두고 숫자 텍스트 노드만 고친다 — 틱마다 innerHTML을 다시 그리지 않는다.
    const node = el.firstChild;
    if (node && node.nodeType === 3) {
      if (node.nodeValue !== text) node.nodeValue = text;
    } else if (el.textContent !== text) {
      el.textContent = text;
    }
  }
}

export function renderLedger(state) {
  const p = state.player;
  const stats = computeStats(state);
  const realm = REALMS[p.realm];
  const need = spiritNeedFor(state);
  const region = REGIONS[state.progress.region] || REGIONS[0];

  const pips = Array.from({ length: MAX_STAR }, (_, i) => `<span class="pip ${i < p.star ? 'is-on' : ''}"></span>`).join('');

  // 인과(karma) — header로 이동. 인과로 오르는 양은 합산값에 이미 포함된다(별도 '인과' 표기 없음).
  const karma = p.karma || 0;
  const karmaDrop = Math.min(0.5, karma * 0.005); // economy karmaMult 아이템 획득률 보너스(+최대 +50%)

  const rows = [
    ['공격', fmt(stats.atk), stats.bonus.atk ? `+${pct(stats.bonus.atk)}` : ''],
    ['방어', fmt(stats.def), stats.bonus.def ? `+${pct(stats.bonus.def)}` : ''],
    ['속도', `${stats.spd.toFixed(2)}/초`, stats.bonus.spd ? `+${pct(stats.bonus.spd)}` : ''],
    ['치명', pct(stats.crit), ''], // 합산: base+장비/보너스+인과(min.15,karma*.002; cap.75)
    ['드랍', `+${pct(karmaDrop)}`, ''], // 아이템 획득률(karma→karmaMult); 영석×Y 표기 제외
    ['영력', `${fmt(stats.spiritRate)}/초`, stats.bonus.spiritRate ? `+${pct(stats.bonus.spiritRate)}` : ''],
    ['오행', `+${pct(stats.elementDmg)}`, ''],
  ];

  const avatar = p.avatar === 'female' ? 'female' : 'male';

  const ledgerHtml = `
    <div class="ledger-block">
      <div class="realm-card">
        <div class="ledger-avatar">
          <img class="ledger-avatar-img" src="img/avatar-${avatar}.png" alt="" />
          <div class="ledger-avatar-info">
            <span class="ledger-avatar-name">${escapeHtml(p.name)}</span>
            <span class="ledger-avatar-sub">${realm.name} · ${realm.hanja}</span>
          </div>
        </div>
        <div class="star-pips" id="lg-pips">${pips}</div>
        <div class="bar is-spirit" style="margin-top:12px"><div class="bar-fill" id="lg-bar" style="width:0%"></div></div>
        <div class="bar-caption"><span id="lg-star">${p.star}성</span><span class="mono" id="lg-need">${fmt(need)}</span></div>
      </div>
    </div>

    <div class="ledger-block">
      <div class="ledger-head">수련 장부 <span>修練帳</span></div>
      <dl style="margin:0">
        <div class="kv"><dt>수명</dt><dd class="v" id="lg-life">${Math.round(p.age || 0)} / ${Math.round(p.lifespanMax || 150)}</dd></div>
        <div class="kv"><dt>생명</dt><dd class="v">${fmt(Math.ceil(p.hp))} / ${fmt(stats.maxHp)}${stats.bonus.maxHp ? ` <small>+${pct(stats.bonus.maxHp)}</small>` : ''}</dd></div>
        ${rows
          .map(
            ([k, v, b]) => `<div class="kv"><dt>${k}</dt><dd class="v">${v}${b ? ` <small>${b}</small>` : ''}</dd></div>`,
          )
          .join('')}
      </dl>
    </div>

    <div class="ledger-block">
      <div class="ledger-head">오행 <span>五行</span></div>
      <div class="element-picker">
        ${ELEMENT_KEYS.map(
          (k) => `<button class="element-btn ${p.element === k ? 'is-active' : ''}" type="button"
            style="--el-color:${ELEMENTS[k].color}" data-action="set-element" data-el="${k}"
            title="${ELEMENTS[k].desc}">${k}<small>${ELEMENTS[k].hanja}</small></button>`,
        ).join('')}
      </div>
      <p class="hint" style="margin-top:8px">${ELEMENTS[p.element].desc}</p>
    </div>

    <div class="ledger-block">
      <div class="ledger-head">행적 <span>行跡</span></div>
      <dl style="margin:0">
        <div class="kv"><dt>현재 지역</dt><dd class="v">${region.name}</dd></div>
        <div class="kv"><dt>해금 지역</dt><dd class="v">${state.progress.unlocked} / ${REGIONS.length}</dd></div>
        <div class="kv"><dt>토벌한 지역</dt><dd class="v">${clearedRegionCount(state)} / ${REGIONS.length}</dd></div>
        <div class="kv"><dt>처치</dt><dd class="v">${fmt(state.stats.totalKills)}</dd></div>
        <div class="kv"><dt>보스 토벌</dt><dd class="v">${fmt(state.stats.bossKills || 0)}</dd></div>
        <div class="kv"><dt>환생</dt><dd class="v">${state.player.reincarnations}회</dd></div>
        <div class="kv"><dt>수행 시간</dt><dd class="v">${Math.floor((state.stats.playtime || 0) / 60)}분</dd></div>
      </dl>
    </div>

    <div class="ledger-block">
      <div class="ledger-head">수행 <span>修行</span></div>
      <p class="hint">${realm.desc}</p>
    </div>
  `;
  patchElement(refs.ledger, ledgerHtml);
}

export function updateLedger(state) {
  const bar = document.getElementById('lg-bar');
  const need = document.getElementById('lg-need');
  if (!bar) return;
  const max = spiritNeedFor(state);
  bar.style.width = `${Math.min(100, (state.player.spirit / max) * 100)}%`;
  if (need) need.textContent = `${fmt(state.player.spirit)} / ${fmt(max)}`;
  const star = document.getElementById('lg-star');
  if (star) star.textContent = `${state.player.star}성`;
  const pips = document.getElementById('lg-pips');
  if (pips) {
    [...pips.children].forEach((el, i) => el.classList.toggle('is-on', i < state.player.star));
  }
  // 수명 — 쓴 수명 / 최대수명을 장부에 표시한다. §수명기획서 4.1·8
  const life = document.getElementById('lg-life');
  if (life) life.textContent = `${Math.round(state.player.age || 0)} / ${Math.round(state.player.lifespanMax || 150)}`;
}

export function setWorkspace(html) {
  const ws = refs.workspace;
  const top = ws.scrollTop;
  const left = ws.scrollLeft;
  const winTop = window.scrollY; // 모바일 — 창 스크롤

  // 같은 내용이면 손대지 않는다 — 변한 게 없는 재렌더는 깜빡임 자체가 없다.
  if (ws.innerHTML === html) return;

  // 루트 태그가 같으면 화면이 바뀌어도 바뀐 노드만 고친다 — 통째로 다시 그리지 않는다.
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const newRoots = [...tpl.content.childNodes];
  const oldRoots = [...ws.childNodes];
  if (oldRoots.length === 1 && newRoots.length === 1
      && oldRoots[0].nodeType === 1 && newRoots[0].nodeType === 1
      && oldRoots[0].tagName === newRoots[0].tagName) {
    patchNode(oldRoots[0], newRoots[0]);
  } else {
    ws.innerHTML = html;
  }

  // 어떤 동작에서도 스크롤을 맨 위로 튀기지 않는다 — 재렌더·화면 전환 모두 위치를 지킨다.
  ws.scrollTop = top;
  ws.scrollLeft = left;
  window.scrollTo(0, winTop);
}

/* ── DOM 패치 — outerHTML이 같은 노드는 그대로 둔다 ── */

function syncAttributes(target, source) {
  for (const attr of [...target.attributes]) {
    if (!source.hasAttribute(attr.name)) target.removeAttribute(attr.name);
  }
  for (const attr of source.attributes) {
    if (target.getAttribute(attr.name) !== attr.value) target.setAttribute(attr.name, attr.value);
  }
}

function patchNode(oldNode, newNode) {
  if (oldNode.nodeType !== 1) {
    if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
    return;
  }
  if (oldNode.outerHTML === newNode.outerHTML) return; // 변한 게 없다 — 손대지 않는다
  syncAttributes(oldNode, newNode);
  patchChildren(oldNode, newNode);
}

// 하나의 요소를 html 문자열로 최소한만 고친다 — 내용이 같으면 아무 것도 하지 않는다.
// 단일 루트(같은 태그)면 요소 속성까지 맞추고, 여러 루트면 자식만 맞춘다.
export function patchElement(target, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const first = tpl.content.firstElementChild;
  const singleRoot = first && !first.nextSibling && first.tagName === target.tagName;
  if (singleRoot) {
    syncAttributes(target, first);
    patchChildren(target, first);
  } else {
    patchChildren(target, tpl.content);
  }
}

function patchChildren(oldParent, newParent) {
  const oldKids = [...oldParent.childNodes];
  const newKids = [...newParent.childNodes];
  const count = Math.max(oldKids.length, newKids.length);
  for (let i = 0; i < count; i += 1) {
    const o = oldKids[i];
    const n = newKids[i];
    if (o && !n) { o.remove(); continue; }
    if (!o && n) { oldParent.appendChild(n); continue; }
    if (o.nodeType !== n.nodeType) { o.replaceWith(n); continue; }
    if (o.nodeType === 1) {
      if (o.tagName !== n.tagName) { o.replaceWith(n); continue; }
      patchNode(o, n);
    } else if (o.nodeValue !== n.nodeValue) {
      o.nodeValue = n.nodeValue;
    }
  }
}

export function getWorkspace() {
  return refs.workspace;
}

/* ── 모달 ───────────────────────────────────────── */

export function openModal({ title, sub = '', body = '', actions = '', wide = false }) {
  closeModal();
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.dataset.action = 'modal-backdrop';
  wrap.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}" style="${wide ? 'width:min(760px,100%)' : ''}">
      <div class="modal-head">
        <div>
          <div class="modal-title">${title}</div>
          ${sub ? `<div class="modal-sub">${sub}</div>` : ''}
        </div>
        <button class="modal-close" type="button" data-action="close-modal" aria-label="닫기">✕</button>
      </div>
      <div class="modal-body">${body}</div>
      ${actions ? `<div class="modal-actions">${actions}</div>` : ''}
    </div>
  `;
  refs.modalRoot.append(wrap);
  document.body.style.overflow = 'hidden';
  return wrap;
}

export function closeModal() {
  if (!refs.modalRoot) return;
  refs.modalRoot.innerHTML = '';
  document.body.style.overflow = '';
}

export function toast(text, kind = '') {
  if (!refs.toastRoot) return;
  const node = document.createElement('div');
  node.className = `toast ${kind ? `is-${kind}` : ''}`;
  node.textContent = text;
  refs.toastRoot.append(node);
  setTimeout(() => {
    node.style.transition = 'opacity .4s ease, transform .4s ease';
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => node.remove(), 420);
  }, 2400);
}
