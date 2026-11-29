import { esc } from '../../ui/components.js?v=45';
import { realmById } from '../../data/game.js?v=45';
import { formatYears } from '../../core/state.js?v=45';
import { list as snapshotList } from '../../core/snapshot.js?v=45';
import { load as telemetryLoad, exportJSON as telemetryExport } from '../../core/telemetry.js?v=45';

export function renderSelect(ctx) {
  const cards = ctx.state.data.slots.map(s => `
    <div class="card">
      <div class="row" style="justify-content:space-between">
        <strong class="gold">${esc(s.name)}</strong>
        <span class="muted">${esc(realmById(s.player.realm).name)} ${s.player.realmStage}성</span>
      </div>
      <div class="muted">수명 ${formatYears(s.player.lifespan)} · 환생 ${s.player.reincarnationCount}회</div>
      <div class="row" style="margin-top:8px">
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
    <div class="panel-title">저장된 수련자</div>
    <div class="stack">${cards || '<p class="muted">아직 캐릭터가 없습니다.</p>'}</div>
    <p class="muted" style="margin-top:10px">계정 없이 이 브라우저에 보관됩니다. 삭제된 캐릭터는 복구할 수 없습니다.</p>
  </div>`;
}

export function renderSettings(ctx) {
  const slot = ctx.state.data.slots.find(s => s.id === ctx.state.data.activeSlotId);
  const cap = slot ? slot.offlineCapHours : 12;
  const prefs = ctx.prefs;
  const snaps = snapshotList();
  const tel = telemetryLoad();
  return `<h2>설정 · 백업</h2>
    <div class="card">
      <h3>오프라인 한도</h3>
      <p>현재: <span class="gold">${cap === null ? '무제한' : cap + '시간'}</span> <span class="muted">(기본 12시간)</span></p>
    </div>
    <div class="card">
      <h3>화면 설정</h3>
      <div class="row">
        ${['gold','cyan','crimson'].map(t => `<button class="btn ${prefs.theme === t ? 'primary' : ''}" data-action="set-theme" data-id="${t}">${t}</button>`).join('')}
      </div>
      <div class="row" style="margin-top:8px">
        ${[0.9,1,1.1].map(f => `<button class="btn ${prefs.fontScale === f ? 'primary' : ''}" data-action="set-font" data-id="${f}">${Math.round(f*100)}%</button>`).join('')}
        <button class="btn" data-action="toggle-sound">${prefs.sound ? '소리 켜짐' : '소리 꺼짐'}</button>
      </div>
    </div>
    <div class="card">
      <h3>저장 백업</h3>
      <div class="row">
        <button class="btn" data-action="export">내보내기 (JSON)</button>
        <button class="btn" data-action="import-open">가져오기</button>
        <button class="btn" data-action="screen" data-screen="select">캐릭터 선택</button>
      </div>
      <p class="muted">가져오기는 기존 슬롯에 추가됩니다. 파일에는 비밀번호·토큰이 포함되지 않습니다.</p>
    </div>
    <div class="card">
      <h3>자동 스냅샷 (최근 3개)</h3>
      ${snaps.length ? snaps.map(s => `<div class="statline"><span>${new Date(s.at).toLocaleString('ko-KR')} · ${esc(s.label)}</span><button class="btn" data-action="snapshot-restore" data-id="${s.id}">복원</button></div>`).join('') : '<p class="muted">아직 스냅샷이 없습니다. 삭제·가져오기 전에 자동 저장됩니다.</p>'}
    </div>
    <div class="card">
      <h3>로컬 플레이 기록</h3>
      <div class="statline"><span>세션</span><span>${tel.sessions || 0}</span></div>
      <div class="statline"><span>처치</span><span>${tel.kills || 0}</span></div>
      <div class="statline"><span>플레이 시간</span><span>${Math.round((tel.playSeconds || 0) / 3600 * 10) / 10}시간</span></div>
      <div class="statline"><span>돌파 / 환생</span><span>${tel.breakthroughs || 0} / ${tel.rebirths || 0}</span></div>
      <button class="btn" data-action="telemetry-export" style="margin-top:8px">기록 내보내기</button>
    </div>`;
}

