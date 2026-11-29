import { exportJSON, importJSON } from '../../core/save.js?v=44';
import { activeSlot, markDirty, addLog } from '../../core/state.js?v=44';

export function download(ctx) {
  const blob = new Blob([exportJSON(ctx.state.data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'seonro-save.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function applyImport(ctx, text) {
  try {
    const data = importJSON(text);
    ctx.state.data = data;
    ctx.save();
    markDirty();
    addLog('저장 파일을 가져왔다.');
    return true;
  } catch (err) {
    return false;
  }
}

