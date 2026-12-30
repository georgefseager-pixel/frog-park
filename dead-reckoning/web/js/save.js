// What's kept on the phone. Always read through load(), so old saves can be brought up to date in one place.
const KEY = 'dead-reckoning';
let data = null;

export function load() {
  if (data) return data;
  try { data = JSON.parse(localStorage.getItem(KEY)); } catch { data = null; }
  if (!data || typeof data !== 'object' || data.v !== 1) data = { v: 1, base: null, view: null, met: false };
  return data;
}

// Returns false if the phone wouldn't keep it (private browsing, or full).
export function save(change) {
  Object.assign(load(), change);
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
