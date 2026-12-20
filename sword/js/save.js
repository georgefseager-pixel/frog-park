// What Rae keeps between runs, saved on the phone: carrots, the boss items she has unlocked, the rabbits
// she has rescued, and her ship: what's built on it (and which rabbits work there), her trinkets, the
// drink waiting for her next run, the toys she has had made, and a few totals the Notice Board's goals use.
import { ITEMS } from './items.js';
import { randomRabbit } from './rabbits.js';

const KEY = 'raeRabbit.save.v1';
const blank = () => ({
  carrots: 0, unlocked: [], rescued: [],   // rescued: { kind, coat, name } for each rabbit saved
  built: {}, progress: {}, seen: [],   // progress: { workshop: [rabbits already in a half-built plot] }
   drink: null, trinkets: [], equipped: null, bought: [], patch: { n: 0, at: 0 },   // built: { bar: [rabbits working there (places in rescued)] }
  stats: { carrots: 0, runs: 0, maxFloor: 0, chests: 0, wins: 0, pills: 0 },   // totals, ever
});

function read() {
  let s;
  try { s = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { s = blank(); }
  s.stats = { ...blank().stats, carrots: s.carrots, ...s.stats };   // (saves from before the ship had no totals)
  return s;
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
// (and the Toy Workshop's, once made)
export const available = () => ITEMS.filter(i => i.boss ? isUnlocked(i.id) : i.shop ? save.bought.includes(i.id) : true).map(i => i.id);
export function addCarrots(n) { save.carrots += n; if (n > 0) save.stats.carrots += n; store(); }
export function tally(k, n = 1) { save.stats[k] = k === 'maxFloor' ? Math.max(save.stats[k] || 0, n) : (save.stats[k] || 0) + n; store(); }
export function addRabbit(r) { save.rescued.push({ kind: r.kind, coat: r.coat, name: r.name }); store(); }

// for testing: ?unlock=all (or a list of item ids), ?wipe to start again from nothing
const q = new URLSearchParams(location.search);
if (q.has('wipe')) { for (const k in save) delete save[k]; Object.assign(save, blank()); store(); }
if (q.get('rabbits')) { for (let i = +q.get('rabbits'); i--;) save.rescued.push(randomRabbit()); store(); }   // ?rabbits=6: some already saved
if (q.get('carrots')) { save.carrots = +q.get('carrots'); store(); }   // ?carrots=200: money to spend on the ship
if (q.get('built')) {   // ?built=all (or bar,patch,...): buildings already up (rabbits made for them if need be)
  const PL = { bar: 2, patch: 2, trinket: 3, workshop: 4 }, ids = q.get('built') === 'all' ? Object.keys(PL) : q.get('built').split(',');
  for (const id of ids) if (PL[id] && !save.built[id]) {
    const busy = new Set(Object.values(save.built).flat()), free = save.rescued.map((_, i) => i).filter(i => !busy.has(i));
    while (free.length < PL[id]) { save.rescued.push(randomRabbit()); free.push(save.rescued.length - 1); }
    save.built[id] = free.slice(0, PL[id]); if (id === 'patch') save.patch = { n: 9, at: save.stats.runs };
  }
  store();
}
if (q.get('unlock')) {
  const ids = q.get('unlock') === 'all' ? ITEMS.filter(i => i.boss).map(i => i.id) : q.get('unlock').split(',');
  for (const id of ids) if (!save.unlocked.includes(id)) save.unlocked.push(id);
  store();
}
