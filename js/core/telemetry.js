const KEY = 'seonro.telemetry.v1';

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function bump(field, amount = 1) {
  const data = load();
  data[field] = (data[field] || 0) + amount;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function exportJSON() {
  return JSON.stringify(load(), null, 2);
}
