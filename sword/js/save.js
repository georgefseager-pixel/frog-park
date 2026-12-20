// What Rae keeps between runs, saved on the phone: carrots, and the boss items she has unlocked.
import { ITEMS } from './items.js';

const KEY = 'raeRabbit.save.v1';
const blank = () => ({ carrots: 0, unlocked: [] });

function read() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
export const save = read();
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: just this session */ } }

export const isUnlocked = id => save.unlocked.includes(id);
// the item a boss unlocks (null if none, or it's already unlocked)
export function unlockFor(boss) {
  const it = ITEMS.find(i => i.boss === boss);
  if (!it || isUnlocked(it.id)) return null;
  save.unlocked.push(it.id); store();
  return it;
}
// items that can turn up: all the normal ones, and the boss items unlocked so far
export const available = () => ITEMS.filter(i => !i.boss || isUnlocked(i.id)).map(i => i.id);
export function addCarrots(n) { save.carrots += n; store(); }

// for testing: ?unlock=all (or a list of item ids), ?wipe to start again from nothing
const q = new URLSearchParams(location.search);
if (q.has('wipe')) { Object.assign(save, blank()); store(); }
if (q.get('unlock')) {
  const ids = q.get('unlock') === 'all' ? ITEMS.filter(i => i.boss).map(i => i.id) : q.get('unlock').split(',');
  for (const id of ids) if (!save.unlocked.includes(id)) save.unlocked.push(id);
  store();
}
