import { esc } from '../../ui/components.js?v=26';
import { realmById } from '../../data/game.js?v=26';
import { formatYears } from '../../core/state.js?v=26';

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
  return `<h2>설정 · 백업</h2>
    <div class="card">
      <h3>오프라인 한도</h3>
      <p>현재: <span class="gold">${cap === null ? '무제한' : cap + '시간'}</span> <span class="muted">(기본 12시간)</span></p>
    </div>
    <div class="card">
      <h3>저장 백업</h3>
      <div class="row">
        <button class="btn" data-action="export">내보내기 (JSON)</button>
        <button class="btn" data-action="import-open">가져오기</button>
        <button class="btn" data-action="screen" data-screen="select">캐릭터 선택</button>
      </div>
      <p class="muted">가져오기는 기존 슬롯에 추가됩니다. 파일에는 비밀번호·토큰이 포함되지 않습니다.</p>
    </div>`;
}
