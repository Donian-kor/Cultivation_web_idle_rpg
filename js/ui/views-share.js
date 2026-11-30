// 수련 카드 화면 — 텍스트 복사·PNG 저장

import { REALMS } from '../data/realms.js';
import { fmt } from '../core/util.js';

export function cardText(state) {
  const p = state.player;
  const realm = REALMS[Math.min(REALMS.length - 1, p.realm)];
  const lines = (state.logbook.entries || []).slice(0, 3).map((e) => `· ${e.text}`);
  return [
    '【선로】 수련 카드',
    `${realm.name}(${realm.hanja}) ${p.star}성`,
    `환생 ${p.reincarnations}회 · 도행 ${fmt(p.dao)}`,
    ` 누적 처치 ${fmt(state.stats.totalKills)} · 보스 ${fmt(state.stats.bossKills || 0)}`,
    '',
    ...lines,
  ].join('\n');
}

export function downloadCard(state) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  const g = canvas.getContext('2d');
  const p = state.player;
  const realm = REALMS[Math.min(REALMS.length - 1, p.realm)];

  g.fillStyle = '#f3ecdd';
  g.fillRect(0, 0, 800, 600);
  g.strokeStyle = '#a33327';
  g.lineWidth = 4;
  g.strokeRect(28, 28, 744, 544);
  g.fillStyle = '#a33327';
  g.fillRect(60, 70, 66, 88);
  g.fillStyle = '#f3ecdd';
  g.font = 'bold 46px serif';
  g.fillText('仙', 78, 132);
  g.fillStyle = '#1c1a17';
  g.font = 'bold 54px serif';
  g.fillText('선 로', 156, 124);
  g.font = '20px serif';
  g.fillStyle = '#6f6a5f';
  g.fillText('仙路 · 선협 방치록', 158, 158);

  g.strokeStyle = '#b08a45';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(60, 196);
  g.lineTo(740, 196);
  g.stroke();

  g.fillStyle = '#1c1a17';
  g.font = 'bold 34px serif';
  g.fillText(`${realm.name}(${realm.hanja}) · ${p.star}성`, 60, 260);
  g.font = '22px serif';
  const rows = [
    `환생 ${p.reincarnations}회 · 도행 ${fmt(p.dao)}`,
    `누적 처치 ${fmt(state.stats.totalKills)} · 보스 토벌 ${fmt(state.stats.bossKills || 0)}`,
    `수행 시간 ${Math.floor(state.stats.playtime / 3600)}시간 ${Math.floor((state.stats.playtime % 3600) / 60)}분`,
    '',
    ...(state.logbook.entries || []).slice(0, 4).map((e) => `· ${e.text.slice(0, 46)}`),
  ];
  rows.forEach((line, i) => g.fillText(line, 60, 312 + i * 42));

  g.fillStyle = '#a33327';
  g.font = '16px serif';
  g.fillText('먹 한 자루로 39개 지역을 걷는다.', 60, 548);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'seonro-card.png';
  a.click();
}

export function renderShare(state) {
  const p = state.player;
  const realm = REALMS[Math.min(REALMS.length - 1, p.realm)];
  return `<div class="view" data-view="share">
    <div class="view-head"><h2 class="view-title">수련 카드 <small>修練卡</small></h2><p class="view-desc">지금까지 걸어온 길을 한 장으로 남긴다.</p></div>
    <div class="panel share-preview">
      <div class="share-seal">仙</div>
      <div class="share-body">
        <div class="share-title">선 로 <small>仙路</small></div>
        <div class="brush-rule"></div>
        <div class="share-realm">${realm.name}(${realm.hanja}) · ${p.star}성</div>
        <div class="hint">환생 ${p.reincarnations}회 · 도행 ${fmt(p.dao)}</div>
        <div class="hint">누적 처치 ${fmt(state.stats.totalKills)} · 보스 ${fmt(state.stats.bossKills || 0)}</div>
      </div>
    </div>
    <div class="btn-row" style="margin-top:16px">
      <button class="btn" type="button" data-action="share-copy">텍스트 복사</button>
      <button class="btn btn-seal" type="button" data-action="share-png">PNG 저장</button>
    </div>
  </div>`;
}
