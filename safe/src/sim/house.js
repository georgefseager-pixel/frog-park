// The S.A.F.E. House between fights. Everything it knows is in run.s.house and on the people, and it's saved with the run.
// Time only passes when tick() is called. It stops at the first thing that happens, and says what it was. Whether the clock then stops for the player is `end` in what comes back: George didn't want it stopping at 1 of 3.
import { ROOMS, HOUSE, EXPERIMENTS, BONDS, BETTER } from '../data/house.js'; import { KIT, TIERS, ODDS, ofTier, WOUNDS, RANKS, rankOf, brings } from '../data/kit.js';

const NEAR = 1e-6;
export const bondOf = p => p.bond ||= { lv: 0, n: 0 };
// due: levels they've got to that haven't been talked about yet. how: 'friend' or 'more', once you've said. spent: they've already not died once
export const dues = R => R.alive.flatMap(p => (p.bond?.due || []).map(level => ({ kind: p.kind, level })));
export const talked = (p, lv) => { p.bond.due = (p.bond.due || []).filter(n => n !== lv); };
// who you're with, or were. One romance a run
export const love = R => R.s.roster.find(p => p.bond?.how === 'more');
// what knowing you is worth in a fight
export const bondMods = p => { const lv = p.bond?.lv || 0; return { bleed: lv > 0 ? 1 : 0, better: lv > 2 ? 1 : 0, stay: lv > 3 && !p.bond.spent ? 1 : 0 }; };
export const bondPowers = p => (p.bond?.lv || 0) > 1 ? [['word', 1]] : [];
export const perkText = (kind, lv) => lv === 3 ? BETTER[kind].text : BONDS[lv]?.text;

export const fresh = () => ({ t: 0, siren: 60, rung: false, at: {}, done: {}, build: null, made: {}, study: null, found: {}, known: [], last: {}, news: [] });
const H = R => R.s.house ||= fresh();
// a new day: everybody starts out in the break room, with whatever they were half way through still half done
export function open(R) {
  const h = H(R), r = R.dice(), [a, b] = HOUSE.siren; R.s.stage = 'house'; R.s.offers = R.s.offers || []; h.last = Object.fromEntries(Object.entries(h.at).filter(([k]) => R.who(k)?.state === 'ok').map(([k, w]) => [k, { ...w }])); Object.assign(h, { t: 0, siren: Math.round((a + (b - a) * r()) * R.lost.reduce((n, l) => n * (l.siren || 1), 1)), rung: false, at: {} }); for (const p of R.alive) h.at[p.kind] = { room: 'rest' }; plan(R); return h;
}
// how long one time round takes today: longer if whatever the room needs came from somewhere that's gone dark
export const secsOf = (R, room) => ROOMS[room].secs * R.lost.reduce((n, l) => n * (l.slow?.[room] || 1), 1);
export const inside = (R, room) => R.alive.filter(p => H(R).at[p.kind]?.room === room);
export const doneIn = (R, kind, room) => H(R).done[kind]?.[room] || 0;
// what can be built, and what can be looked into
export const owned = R => [...R.s.stash, ...R.alive.flatMap(p => p.kit)];
export const work = id => TIERS[KIT[id].tier].loops;
// One tier, picked by weight out of a row like the ones in data/kit.js, and then one piece of it that isn't in no. If there's none of that tier left it's the next one down, or up
export function pull(r, row, no) { let k = r() * row.reduce((a, b) => a + b, 0), t = 1; while (t < row.length && (k -= row[t - 1]) >= 0) t++; for (const n of [t, t - 1, t - 2, t - 3, t + 1, t + 2].filter(n => n > 0 && n <= row.length)) { const l = ofTier(n).filter(id => !no.includes(id)); if (l.length && (n < 4 || row[3])) return r.of(l); } return null; }
// How good the workshop has got: one for every step bought from Grub (craft), and one more once the nest has been beaten
export const skill = R => Math.min(ODDS.length - 1, (R.s.craft || 0) + (R.s.phase > 0 ? 1 : 0));
// What could be built today. There's a different lot every day, and every time something's finished, but whatever's half built stays until it's done
export function plan(R) {
  const h = H(R), r = R.dice(), have = owned(R), half = [...new Set([...Object.keys(h.made).filter(id => h.made[id]), h.build])].filter(id => KIT[id] && !have.includes(id)), was = (h.plans || []).filter(id => !half.includes(id)), row = [...ODDS[skill(R)]], out = []; if ((R.s.craft || 0) < 3) row[3] = 0;
  for (let n = 0; n < HOUSE.plans; n++) { const no = [...have, ...half, ...out], id = pull(r, row, [...no, ...was]) || pull(r, row, no); if (id) out.push(id); } h.plans = [...half, ...out.sort((a, b) => KIT[b].tier - KIT[a].tier)]; return h.plans;
}
export const builds = R => { const h = H(R), have = owned(R); return (h.plans || plan(R)).filter(id => KIT[id] && !have.includes(id)).map(id => ({ id, ...KIT[id], loops: work(id), n: h.made[id] || 0 })); };
export const canStudy = (R, id) => { const w = EXPERIMENTS[id]?.when || {}, h = H(R); return !!EXPERIMENTS[id] && !known(R, id) && (!w.slain || (R.s.slain?.[w.slain] || 0) > 0) && (!w.night || R.s.night >= w.night) && (!w.known || h.known.length >= w.known); };
const known = (R, id) => H(R).known.includes(EXPERIMENTS[id].gives.known);
export const studies = R => Object.entries(EXPERIMENTS).map(([id, e]) => ({ id, ...e, n: H(R).found[id] || 0, known: known(R, id), open: canStudy(R, id) }));
export const setBuild = (R, id) => { if (!builds(R).some(b => b.id === id)) return false; H(R).build = id; return true; };
export const setStudy = (R, id) => { if (!canStudy(R, id)) return false; H(R).study = id; return true; };

// What one more time round would do for somebody in there. ok: is there any point? pick: there would be, once something's been chosen
export function offer(R, kind, room) {
  const p = R.who(kind), h = H(R); if (!p || p.state !== 'ok') return { ok: false, text: '' };
  if (room === 'rest') return p.rested ? { ok: false, text: 'Well rested' } : { ok: true, text: `Rest: ${HOUSE.rested.aim} more aim next fight` };
  if (room === 'med') { return p.wounds.length ? { ok: true, text: `Clears: ${WOUNDS[p.wounds[0].id].name.toLowerCase()}` } : { ok: false, text: 'No injuries' }; }
  if (room === 'train') { const top = RANKS[RANKS.length - 1]; if (rankOf(p) === top) return { ok: false, text: 'As good as it gets' }; const nx = RANKS[RANKS.indexOf(rankOf(p)) + 1], left = Math.ceil((nx.fights - p.fights) * HOUSE.drill - (p.drill || 0) - NEAR); return { ok: true, text: left === 1 ? `Makes them ${nx.name}` : `${left} more to ${nx.name}` }; }
  if (room === 'office') { const b = bondOf(p), need = HOUSE.bond[b.lv]; return need ? { ok: true, text: need - b.n === 1 ? `Bond ${b.lv + 1}` : `Bond ${b.lv + 1}: ${need - b.n} more` } : { ok: false, text: 'As close as you get' }; }
  if (room === 'shop') { if (h.build && builds(R).some(b => b.id === h.build)) { const n = Math.max(1, work(h.build) - (h.made[h.build] || 0)); return { ok: true, text: n === 1 ? `Finishes the ${KIT[h.build].name.toLowerCase()}` : `${KIT[h.build].name}: ${n} more` }; } return builds(R).length ? { ok: false, pick: true, text: 'Choose what to build' } : { ok: false, text: 'Nothing left to build' }; }
  if (room === 'lab') { if (h.study && canStudy(R, h.study)) { const e = EXPERIMENTS[h.study], n = e.loops - (h.found[h.study] || 0); return { ok: true, text: n === 1 ? 'Finishes the experiment' : `${e.name}: ${n} more` }; } return studies(R).some(e => e.open) ? { ok: false, pick: true, text: 'Choose an experiment' } : { ok: false, text: studies(R).every(e => e.known) ? 'Nothing left to find out' : 'Nothing to study yet' }; }
  return { ok: false, text: '' };
}
// Put somebody somewhere. If it's full, whoever is nearest the door (or out) goes back to the break room. Returns who had to move
export function put(R, kind, room, out) {
  const h = H(R), p = R.who(kind); if (!p || p.state !== 'ok' || !ROOMS[room] || h.rung) return { ok: false }; const w = h.at[kind]; if (w?.room === room) return { ok: true, same: true };
  const there = inside(R, room), moved = there.length >= ROOMS[room].spaces ? (there.find(q => q.kind === out) || there[0]).kind : null; if (moved) h.at[moved] = { room: 'rest' }; h.at[kind] = { room }; return { ok: true, moved };
}
// everybody back to where they were when the last siren went, as far as there's any point
export function again(R) { const h = H(R), out = []; for (const [k, w] of Object.entries(h.last || {})) if (w.room !== 'rest' && h.at[k]?.room === 'rest' && inside(R, w.room).length < ROOMS[w.room].spaces && (offer(R, k, w.room).ok || offer(R, k, w.room).pick)) { h.at[k] = { ...w }; out.push(k); } return out; }
// anybody standing about in a room with nothing to do there wanders back to the break room
export function wander(R) { const h = H(R), out = []; for (const p of R.alive) { const w = h.at[p.kind]; if (w && w.room !== 'rest' && !offer(R, p.kind, w.room).ok) { h.at[p.kind] = { room: 'rest' }; out.push(p.kind); } } return out; }
export const busy = R => R.alive.map(p => ({ kind: p.kind, ...H(R).at[p.kind] })).filter(w => w.room && offer(R, w.kind, w.room).ok);

export function tick(R, dt) {
  const h = H(R), ev = []; if (h.rung || R.s.stage !== 'house') return ev; const on = busy(R); let step = Math.min(dt, h.siren - h.t); for (const w of on) step = Math.min(step, (1 - doneIn(R, w.kind, w.room)) * secsOf(R, w.room)); step = Math.max(0, step);
  h.t += step; for (const w of on) { const d = h.done[w.kind] ||= {}; d[w.room] = (d[w.room] || 0) + step / secsOf(R, w.room); } for (const w of on) if (doneIn(R, w.kind, w.room) >= 1 - NEAR) ev.push(finish(R, w.kind, w.room));
  if (h.t >= h.siren - NEAR) { h.rung = true; ev.push({ siren: true }); } return ev;
}
// somebody has got to the end of what they were doing
export function finish(R, kind, room) {
  const h = H(R), p = R.who(kind), e = { kind, room }; (h.done[kind] ||= {})[room] = 0;
  if (room === 'rest') { p.rested = true; e.text = 'Well rested'; }
  else if (room === 'med') { const w = p.wounds.shift(); e.text = `${WOUNDS[w.id].name}: gone`; }
  else if (room === 'train') { const was = rankOf(p); p.drill = (p.drill || 0) + 1; const now = rankOf(p); if (now !== was) { e.rank = now.name; e.text = `Now ${now.name}`; e.more = brings(now); e.big = true; } else e.text = 'Getting better'; }
  else if (room === 'office') { const b = bondOf(p); b.n++; if (b.n >= HOUSE.bond[b.lv]) { b.lv++; b.n = 0; (b.due ||= []).push(b.lv); e.level = b.lv; e.big = true; e.text = `Bond ${b.lv}`; } else e.text = 'Getting closer'; }
  else if (room === 'shop' && h.build) { const id = h.build; h.made[id] = (h.made[id] || 0) + 1; if (h.made[id] >= work(id)) { delete h.made[id]; h.build = null; R.s.stash.push(id); plan(R); e.made = id; e.big = true; e.text = `${KIT[id].name}: done`; } else e.text = `${h.made[id]} of ${work(id)}`; }
  else if (room === 'lab' && h.study) { const id = h.study, x = EXPERIMENTS[id]; h.found[id] = (h.found[id] || 0) + 1; if (h.found[id] >= x.loops) { delete h.found[id]; h.study = null; if (x.gives.known) h.known.push(x.gives.known); e.study = id; e.big = true; e.text = `${x.name}: done`; } else e.text = `${h.found[id]} of ${x.loops}`; }
  e.end = !offer(R, kind, room).ok; return e;   // end: that's everything they can do in there for now. Until then they carry on by themselves
}
// The siren's gone and four of them have left. Whoever stayed behind gets to the end of what they were on
export function away(R, gone) {
  const h = R.s.house; if (!h) return []; h.news = []; for (const w of busy(R)) if (!gone.includes(w.kind) && R.who(w.kind).since <= R.s.night) h.news.push(finish(R, w.kind, w.room)); return h.news;
}
