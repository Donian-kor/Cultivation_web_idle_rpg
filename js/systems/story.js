// 서사 시스템 — 이야기 조각을 진행도에 맞춰 켜고, 지금 무엇을 하면 되는지 자연스럽게 가리킨다.
// 밸런스 수치에는 손대지 않는다. 오직 "이야기 + 다음 걸음"만 다룬다.

import { STORY_BEATS } from '../data/story.js';
import { REALMS, MAX_REALM, MAX_STAR } from '../data/realms.js';
import { REGIONS } from '../data/regions.js';
import { PILLS } from '../data/content.generated.js';
import { spiritNeedFor } from '../core/state.js';
import { canReincarnate, breakthroughInfo } from './progression.js';
import { fmt } from '../core/util.js';
import { pushLog } from '../core/log.js';
import { record } from './logbook.js';

function hintOf(beat, state) {
  return typeof beat.hint === 'function' ? beat.hint(state) : beat.hint || '';
}

function chapterOf(state) {
  // 지금 읽고 있는 장 — 가장 최근에 켜진 장면의 chapter
  const seen = state.story?.seen || [];
  let chapter = 0;
  for (const b of STORY_BEATS) {
    if (seen.includes(b.id)) chapter = Math.max(chapter, b.chapter);
  }
  return chapter;
}

export function currentChapter(state) {
  return chapterOf(state);
}

// 아직 안 본 장면 중, 지금 조건을 만족한 것을 차례대로 돌려준다. (순수 함수, 상태를 바꾸지 않는다)
export function pendingBeats(state) {
  const seen = state.story?.seen || [];
  const out = [];
  for (const b of STORY_BEATS) {
    if (seen.includes(b.id)) continue;
    let ok = false;
    try { ok = !!b.when(state); } catch { ok = false; }
    if (ok) out.push(b);
  }
  return out;
}

// 새로 켜진 장면을 표시(seen)하고 기록에 남긴다. 켜진 목록을 돌려준다. (순수 데이터 시스템, UI는 호출부에서)
export function collectStoryBeats(state) {
  const triggered = pendingBeats(state);
  if (!triggered.length) return [];
  if (!state.story) state.story = { seen: [] };
  if (!Array.isArray(state.story.seen)) state.story.seen = [];
  for (const b of triggered) {
    state.story.seen.push(b.id);
    pushLog('world', `${b.title}(${b.hanja}) — 이야기가 이어진다.`);
    record(state, `story-${b.id}-${state.player.reincarnations}`, `${b.title} — ${hintOf(b, state)}`);
  }
  return triggered.map((b) => ({ ...b, hint: hintOf(b, state) }));
}

// 한 장(章)을 펼쳐 보여주는 HTML 조각. (UI에서 재사용)
export function beatBodyHtml(beat) {
  const paras = String(beat.prose || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="hint" style="font-size:13px;line-height:1.95;margin:0 0 10px">${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
    .join('');
  const hint = beat.hint ? `<div class="brush-rule"></div><p class="hint" style="font-size:12.5px;line-height:1.9"><b>다음 걸음</b> — ${escapeHtml(beat.hint)}</p>` : '';
  return `${paras}${hint}`;
}

/* ── 자연스러운 유도: "지금 무엇을 하면 되는가" ── */

export function nextGoal(state) {
  const p = state.player;
  const realm = REALMS[Math.min(MAX_REALM, p.realm)] || REALMS[0];

  // 환생 가능
  if (canReincarnate(state)) {
    return {
      key: 'reincarnate',
      view: 'world',
      label: `${realm.name} 12성 — 환생할 수 있다`,
      reason: '이 생을 마치고 도행을 품고 다시 태어나면, 다음 생이 더 빠르고 높아진다.',
    };
  }

  // 도조(마지막 경지)
  if (p.realm >= MAX_REALM) {
    return {
      key: 'max-realm',
      view: 'world',
      label: '도조의 끝 — 환생하여 자기를 다시 쓴다',
      reason: '더 오를 곳이 없다. 도행을 쌓아 다음 생을 더 깊게 만들라.',
    };
  }

  const need = spiritNeedFor(state);

  if (p.star < MAX_STAR) {
    const left = Math.max(0, need - p.spirit);
    return {
      key: 'spirit',
      view: 'cultivate',
      label: `영력 ${fmt(left)} 더 모아 ${p.star + 1}성으로`,
      reason: `12성에 이르면 ${realm.name}의 문이 열린다. 영력은 저절로 차오르고, 운기로 한 번에 끌어올릴 수 있다.`,
    };
  }

  // 12성: 경지 돌파 — 준비물(영력·영석·돌파단·천관)을 한 문장 + 짧은 목록으로 안내한다.
  const info = breakthroughInfo(state);

  const spiritOk = p.spirit >= info.need;
  const stoneOk = p.stones >= info.stone;
  const pill = info.pillId ? PILLS[info.pillId] : null;

  // 준비물 목록 — 한 줄에 항목·수량·획득처만.
  const lines = [
    `${spiritOk ? '✓' : '✗'} 돌파 영력 ${fmt(p.spirit)} / ${fmt(info.need)} — 수련`,
    `${stoneOk ? '✓' : '✗'} 영석 ${fmt(p.stones)} / ${fmt(info.stone)} — 전투·보스`,
  ];
  if (pill) {
    lines.push(`${info.pillOk ? '✓' : '✗'} ${pill.name} ${fmt(info.pillHave)} / ${fmt(info.pillQty)} — 연단실`);
  }
  if (info.nextCelestGate) {
    lines.push(info.gateOwned
      ? `✓ ${info.nextCelestGate.name} — 개방`
      : `✗ ${info.nextCelestGate.name} — 기억 조각 ${fmt(info.nextCelestGate.cost)}개 · 환생 창`);
  }

  return {
    key: 'break',
    view: 'cultivate',
    label: '경지 돌파에 필요한 재료가 준비되었는지 확인하여라.',
    reason: lines.join('\n'),
  };
}

/* ── 지금 어느 장을 읽고 있는지, 화면에 짧게 보여주기 위한 요약 ── */

export function storySnapshot(state) {
  const p = state.player;
  const realm = REALMS[Math.min(MAX_REALM, p.realm)] || REALMS[0];
  const region = REGIONS[state.progress?.region] || REGIONS[0];
  const goal = nextGoal(state);
  return {
    chapter: chapterOf(state),
    life: (p.reincarnations || 0) + 1,
    realmName: realm.name,
    realmHanja: realm.hanja,
    epithet: realm.epithet,
    motto: realm.motto,
    regionName: region?.name || '',
    goal,
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
