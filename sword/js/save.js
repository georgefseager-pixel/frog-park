// What Rae keeps between runs, saved on the phone (in one of three save slots): carrots, the boss items she has unlocked, the rabbits
// she has rescued, and her ship: what's built on it (and which rabbits work there), her trinkets, the
// drink waiting for her next run, the toys she has had made, and a few totals the Notice Board's goals use.
import { ITEMS } from './items.js';
import { randomRabbit } from './rabbits.js';

// Three save slots, each its own game. The slot last played is remembered, and ?auto / ?ship carry on in it.
// (Saves from before there were slots move into slot 1.)
const OLD = 'raeRabbit.save.v1', SLOT = n => 'hoppingOfRae.slot' + n, LAST = 'hoppingOfRae.lastSlot';
export const SLOTS = 3;
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode: just this session */ } }, del: k => { try { localStorage.removeItem(k); } catch { /* */ } } };
if (ls.get(OLD) && !ls.get(SLOT(1))) { ls.set(SLOT(1), ls.get(OLD)); ls.del(OLD); }
const blank = () => ({
  carrots: 0, unlocked: [], rescued: [],   // rescued: { kind, coat, name } for each rabbit saved
  built: {}, progress: {}, seen: [],   // progress: { workshop: [rabbits already in a half-built plot, or going into an upgrade] }
   drink: null, drink2: null, trinkets: [], equipped: null, equipped2: null, levels: {}, bought: [], patch: { n: 0, at: 0 },   // built: { bar: [rabbits working there (places in rescued)] }
  stats: { carrots: 0, runs: 0, maxFloor: 0, chests: 0, wins: 0, pills: 0 },   // totals, ever
  started: 0,   // when this game began
});

function read(n) {
  let s;
  try { s = { ...blank(), ...JSON.parse(ls.get(SLOT(n)) || '{}') }; } catch { s = blank(); }
  s.stats = { ...blank().stats, carrots: s.carrots, ...s.stats };   // (saves from before the ship had no totals)
  return s;
}
export let slot = Math.min(SLOTS, Math.max(1, +ls.get(LAST) || 1));
export const save = read(slot);
export function store() { ls.set(SLOT(slot), JSON.stringify(save)); }
// what's in a slot, for the menu (null: empty)
export function slotInfo(n) { const raw = ls.get(SLOT(n)); if (!raw) return null; try { return read(n); } catch { return null; } }
// play in slot n: its game, or a new one; true if it's new
export function useSlot(n) {
  slot = n; ls.set(LAST, String(n));
  const fresh = !ls.get(SLOT(n));
  for (const k in save) delete save[k];
  Object.assign(save, read(n));
  if (fresh) { save.started = Date.now(); store(); }
  return fresh;
}
export function deleteSlot(n) { ls.del(SLOT(n)); if (n === slot) { for (const k in save) delete save[k]; Object.assign(save, blank()); } }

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
if (q.has('wipe')) { for (const k in save) delete save[k]; Object.assign(save, blank(), { started: Date.now() }); store(); }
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
if (q.get('levels')) {   // ?levels=3 (or bar:2,patch:3): buildings already upgraded
  for (const part of q.get('levels').split(',')) { const [id, n] = part.includes(':') ? part.split(':') : [null, part]; for (const k of id ? [id] : ['bar', 'patch', 'trinket', 'workshop']) save.levels[k] = Math.max(0, Math.min(2, +n - 1)); }
  store();
}
if (q.get('unlock')) {
  const ids = q.get('unlock') === 'all' ? ITEMS.filter(i => i.boss).map(i => i.id) : q.get('unlock').split(',');
  for (const id of ids) if (!save.unlocked.includes(id)) save.unlocked.push(id);
  store();
}
