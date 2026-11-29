import { activeSlot, activePlayer, formatYears } from '../../core/state.js?v=70';
import { realmById } from '../../data/game.js?v=70';
import { esc } from '../../ui/components.js?v=70';

export function cardText(p, slot) {
  const top = (slot.logbook || []).slice(-3).map(e => `· ${e.text}`).join('\n');
  return `【선로】 ${slot.name}\n${realmById(p.realm).name} ${p.realmStage}성\n수명 ${formatYears(p.lifespan)} · 환생 ${p.reincarnationCount || 0}회\n인과 ${(p.karma || 0).toFixed(1)} · 도행 ${p.dao || 0}\n\n${top}`;
}

export function render(ctx) {
  const p = activePlayer();
  const slot = activeSlot();
  if (!p || !slot) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const text = cardText(p, slot);
  const lines = (slot.logbook || []).slice(-3).reverse();

  return `<h2>수련 카드</h2>
    <div class="panel">
      <div class="panel-title">미리보기 · ${esc(slot.name)}</div>
      <div class="title-logo" style="font-size:34px">선 로</div>
      <p class="title-sub">끝없는 수련, 장생을 향한 길</p>
      <div class="metric-grid">
        <div class="metric"><div class="value">${esc(realmById(p.realm).name)}</div><div class="label">${p.realmStage}성</div></div>
        <div class="metric"><div class="value">${formatYears(p.lifespan)}</div><div class="label">남은 수명</div></div>
        <div class="metric"><div class="value">${p.reincarnationCount || 0}</div><div class="label">환생 횟수</div></div>
        <div class="metric"><div class="value">${(p.karma || 0).toFixed(1)} / ${p.dao || 0}</div><div class="label">인과 / 도행</div></div>
      </div>
      <div class="section-title"><h3>최근 기록</h3><span class="muted">최대 3개</span></div>
      <div class="timeline">
        ${lines.map(e => `<div class="timeline-item"><div class="timeline-label">수련 기록</div><div>${esc(e.text)}</div></div>`).join('') || '<p class="muted">아직 기록이 없습니다.</p>'}
      </div>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="btn primary" data-action="share-png">카드 저장 (PNG)</button>
      <button class="btn" data-action="share-copy">텍스트 복사</button>
    </div>
    <pre style="display:none" id="share-text">${esc(text)}</pre>`;
}

export function downloadPng(ctx) {
  const p = activePlayer();
  const slot = activeSlot();
  if (!p || !slot) return;
  const canvas = document.createElement('canvas');
  canvas.width = 800; canvas.height = 600;
  const g = canvas.getContext('2d');
  g.fillStyle = '#0b1020'; g.fillRect(0, 0, 800, 600);
  g.strokeStyle = '#e6c370'; g.lineWidth = 3; g.strokeRect(24, 24, 752, 552);
  g.fillStyle = '#e6c370'; g.font = 'bold 54px sans-serif';
  g.fillText('선 로', 60, 110);
  g.fillStyle = '#f2f6ff'; g.font = 'bold 30px sans-serif';
  g.fillText(`${slot.name} · ${realmById(p.realm).name} ${p.realmStage}성`, 60, 170);
  g.font = '22px sans-serif'; g.fillStyle = '#b9c9e4';
  const lines = [
    `수명 ${formatYears(p.lifespan)} · 환생 ${p.reincarnationCount || 0}회`,
    `인과 ${(p.karma || 0).toFixed(1)} · 도행 ${p.dao || 0}`,
    '',
    ...(slot.logbook || []).slice(-4).map(e => `· ${e.text}`)
  ];
  lines.forEach((line, i) => g.fillText(line.slice(0, 46), 60, 230 + i * 42));
  g.fillStyle = '#93a4c4'; g.font = '16px sans-serif';
  g.fillText('끝없는 수련, 장생을 향한 길', 60, 545);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'seonro-card.png';
  a.click();
}
