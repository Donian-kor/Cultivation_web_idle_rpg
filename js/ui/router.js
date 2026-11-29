import { renderNav, renderStatus, renderLog } from './shell.js?v=49';

export function render(ctx) {
  renderNav(ctx);
  const module = ctx.modules.find(m => m.screens && m.screens.includes(ctx.state.screen));
  const body = module && module.render ? module.render(ctx) : '<div class="card">화면을 찾을 수 없습니다.</div>';
  document.getElementById('screen').innerHTML = renderStatus(ctx) + body;
  document.getElementById('log-panel').innerHTML = renderLog(ctx);
  ctx.state.dirty = false;
}

