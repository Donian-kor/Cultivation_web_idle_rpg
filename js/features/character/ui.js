import { esc } from '../../ui/components.js?v=89';
import { realmById } from '../../data/game.js?v=89';
import { formatYears } from '../../core/state.js?v=89';
import { list as snapshotList } from '../../core/snapshot.js?v=89';
import { load as telemetryLoad } from '../../core/telemetry.js?v=89';
import { HERO_PORTRAITS } from '../../data/assetMaps.js?v=89';

export function renderSelect(ctx) {
  const tiles = ctx.state.data.slots.map(s => `
    <div class="slot-tile">
      <img class="char-portrait" src="${esc(HERO_PORTRAITS[s.player.portrait || 'male1'] || HERO_PORTRAITS.male1)}" alt="${esc(s.name)}" onerror="this.style.display='none'">
      <div class="realm-badge">${esc(realmById(s.player.realm).name)} ${s.player.realmStage}성</div>
      <strong class="gold">${esc(s.name)}</strong>
      <div class="muted">수명 ${formatYears(s.player.lifespan)} · 환생 ${s.player.reincarnationCount}회</div>
      <div class="row">
        <button class="btn primary" data-action="char-select" data-id="${s.id}">이어서</button>
        <button class="btn" data-action="char-rename" data-id="${s.id}">이름 변경</button>
        <button class="btn danger" data-action="char-delete" data-id="${s.id}">삭제</button>
      </div>
    </div>`).join('');
  return `<div class="title-screen">
    <div class="title-logo">선 로</div>
    <div class="title-sub">끝없는 수련, 장생을 향한 길</div>
    <button class="btn primary title-new" data-action="char-new">새 수련자</button>
    <div style="margin-top:10px"><button class="btn" data-action="import-open">저장 파일 가져오기</button></div>
  </div>
  <div class="panel">
    <div class="panel-title">저장된 수련자 · ${ctx.state.data.slots.length}명</div>
    <div class="slot-grid">${tiles || '<p class="muted">아직 캐릭터가 없습니다.</p>'}</div>
    <p class="muted" style="margin-top:10px">계정 없이 이 브라우저에 보관됩니다. 삭제된 캐릭터는 복구할 수 없습니다.</p>
  </div>`;
}

export function renderSettings(ctx) {
  const slot = ctx.state.data.slots.find(s => s.id === ctx.state.data.activeSlotId);
  const cap = slot ? slot.offlineCapHours : 12;
  const prefs = ctx.prefs;
  const snaps = snapshotList();
  const tel = telemetryLoad();

  const themes = ['gold', 'cyan', 'crimson'].map(t =>
    `<button class="btn ${prefs.theme === t ? 'primary' : ''}" data-action="set-theme" data-id="${t}">${t}</button>`).join('');
  const fonts = [0.9, 1, 1.1].map(f =>
    `<button class="btn ${prefs.fontScale === f ? 'primary' : ''}" data-action="set-font" data-id="${f}">${Math.round(f * 100)}%</button>`).join('');
  const snapRows = snaps.length
    ? snaps.map(s => `<div class="settings-row"><span class="key">${new Date(s.at).toLocaleString('ko-KR')}</span><span class="value">${esc(s.label)}</span><span class="row"><button class="btn" data-action="snapshot-restore" data-id="${s.id}">복원</button></span></div>`).join('')
    : '<p class="muted">아직 스냅샷이 없습니다. 삭제·가져오기 전에 자동 저장됩니다.</p>';

  return `<h2>설정 · 백업</h2>
    <div class="panel">
      <div class="panel-title">환경 설정</div>
      <div class="settings-list">
        <div class="settings-row"><span class="key">오프라인 한도</span><span class="value gold">${cap === null ? '무제한' : cap + '시간'}</span><span class="muted">기본 12시간</span></div>
        <div class="settings-row"><span class="key">테마 색상</span><span class="value">${themes}</span><span></span></div>
        <div class="settings-row"><span class="key">글자 크기 · 소리</span><span class="value">${fonts}<button class="btn" data-action="toggle-sound">${prefs.sound ? '소리 켜짐' : '소리 꺼짐'}</button></span><span></span></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-title">저장 백업</div>
      <div class="row">
        <button class="btn" data-action="export">내보내기 (JSON)</button>
        <button class="btn" data-action="import-open">가져오기</button>
        <button class="btn" data-action="screen" data-screen="select">캐릭터 선택</button>
      </div>
      <p class="muted">가져오기는 기존 슬롯에 추가됩니다. 파일에는 비밀번호·토큰이 포함되지 않습니다.</p>
    </div>
    <div class="panel">
      <div class="panel-title">자동 스냅샷 · 최근 3개</div>
      <div class="settings-list">${snapRows}</div>
    </div>
    <div class="panel">
      <div class="panel-title">로컬 플레이 기록</div>
      <div class="metric-grid">
        <div class="metric"><div class="value">${tel.sessions || 0}</div><div class="label">세션</div></div>
        <div class="metric"><div class="value">${tel.kills || 0}</div><div class="label">처치</div></div>
        <div class="metric"><div class="value">${Math.round((tel.playSeconds || 0) / 3600 * 10) / 10}</div><div class="label">플레이 시간(시간)</div></div>
        <div class="metric"><div class="value">${tel.breakthroughs || 0} / ${tel.rebirths || 0}</div><div class="label">돌파 / 환생</div></div>
      </div>
      <button class="btn" data-action="telemetry-export">기록 내보내기</button>
    </div>`;
}
