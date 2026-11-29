const KEY = 'seonro.snapshots.v1';
const MAX = 3;

export function list() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function take(data, label) {
  const items = list();
  items.unshift({ id: 'snap_' + Date.now(), at: Date.now(), label, data: JSON.parse(JSON.stringify(data)) });
  while (items.length > MAX) items.pop();
  localStorage.setItem(KEY, JSON.stringify(items));
  return items;
}

export function restore(id) {
  const item = list().find(s => s.id === id);
  return item ? item.data : null;
}
