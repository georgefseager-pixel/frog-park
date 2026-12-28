// The first day has to work exactly as written: every step possible, by the person it asks, on the tile it points at.
import test from 'node:test'; import assert from 'node:assert/strict'; import { CALLS } from '../data/lessons.js'; import { Fight, moveOf } from '../sim/fight.js'; import { POWERS } from '../data/powers.js'; import { SCENES, WAR, FALL, HELD } from '../data/story.js'; import { SQUAD } from '../data/units.js';

const NAMES = Object.keys(SQUAD);
function step(F, s, seed) {
  s.before?.(F); F.look(); F.done(); F.s.sure = !!s.sure; if (s.free) return; const u = F.squad.find(o => o.kind === s.who), foes = () => F.moths.filter(m => m.kind === s.on); let ev;
  if (s.do === 'end') return F.endTurn(); assert.ok(u && u.state === 'ok', `${s.who} is up`);
  if (s.at) for (const [x, z] of s.at) assert.ok(F.field.standAt(x, z) >= 0, `${x},${z} can be stood on`);
  if (s.do === 'move') { const r = F.range(u), ok = s.at.filter(([x, z]) => { const c = r.cost.get(F.field.i(x, z)); return c && c <= moveOf(u) + 0.01; }); assert.equal(ok.length, s.at.length, 'every marked tile is one action away'); ev = F.move(u, ...s.at[seed % s.at.length]); }
  else if (s.do === 'fire') { const t = F.targets(u).filter(m => m.kind === s.on); assert.ok(t.length, `${s.who} can see a ${s.on}`); ev = F.shoot(u, t[seed % t.length]); assert.ok(!t[seed % t.length].hp, 'one shot is enough'); }
  else if (s.do === 'overwatch') ev = F.overwatch(u);
  else { const p = POWERS[s.do]; if (p.target === 'leap') { const spots = F.leapSpots(u).map(String); for (const q of s.at) assert.ok(spots.includes(String(q)), `can leap to ${q}`); ev = F.power(u, s.do, s.at[seed % s.at.length]); } else if (p.target === 'move') { ev = F.power(u, s.do, s.at[seed % s.at.length]); } else if (p.target === 'self') ev = F.power(u, s.do); else { const t = F.powerTargets(u, s.do).filter(o => o.kind === s.on); assert.ok(t.length, `${s.do} has a target`); ev = F.power(u, s.do, t[seed % t.length]); } }
  assert.ok(ev.length, `${s.who} ${s.do} does something`); return ev;
}
for (const id of ['call1', 'call2', 'call3']) test(`${CALLS[id].name} works from start to finish`, () => {
  for (let seed = 1; seed <= 24; seed++) {
    const C = CALLS[id], F = Fight.begin(C.level(), seed * 7717, C.who); C.steps.forEach((s, n) => { try { step(F, s, seed); } catch (e) { e.message = `seed ${seed}, step ${n + 1}: ${e.message}`; throw e; } assert.ok(!F.s.over, `seed ${seed}: not over after step ${n + 1}`); if (id !== 'call3' || n) assert.ok(F.squad.every(u => u.state === 'ok'), `seed ${seed}: everybody is up after step ${n + 1}`); });
    if (id === 'call3') { assert.equal(F.s.stats.saved, 1); let g = 0; while (!F.s.over && g++ < 12) { for (const u of F.up) { const r = F.range(u), best = [...r.cost].filter(([i, c]) => c > 0 && (c <= moveOf(u) + 0.01 || u.ap > 1)).map(([i]) => i).sort((a, b) => Math.floor(b / 20) - Math.floor(a / 20))[0]; if (!F.inZone(u) && best && !F.s.over) F.move(u, best % 20, Math.floor(best / 20)); } if (!F.s.over) F.endTurn(); } assert.equal(F.s.over, 'win'); }
    else assert.ok(F.moths.length >= 2, 'something left to fight'); assert.ok(F.up.length === C.who.length, 'nobody goes down in a lesson');
  }
});
test('nobody can go down while they are learning', () => { for (const id of ['call1', 'call2']) for (let seed = 1; seed < 12; seed++) { const C = CALLS[id], F = Fight.begin(C.level(), seed, C.who); C.steps.at(-1).before(F); for (let t = 0; t < 14; t++) F.endTurn(); assert.equal(F.up.length, C.who.length); assert.equal(F.s.over, null); } });
test('the last stand always ends the same way', () => {
  for (let seed = 1; seed <= 30; seed++) { const C = CALLS.stand, F = Fight.begin(C.level(), seed * 31, C.who); assert.equal(F.squad.length, 8); assert.ok(F.inView().length >= 3, 'something to shoot'); const left = [];
    for (let t = 0; t < 3; t++) { for (const u of F.up) { const m = F.targets(u); if (m.length && F.can(u, 'fire')) F.shoot(u, m[0]); } assert.equal(F.s.over, null, 'not won by accident'); const ev = F.endTurn(); left.push(F.up.length); for (const e of ev) if (e.t === 'bite') assert.ok(F.unit(e.from), 'something did it'); assert.equal(ev.filter(e => e.t === 'bite').length, [2, 3, 3][t], `seed ${seed} turn ${t + 1}: each one is killed by an Ant`); }
    assert.deepEqual(left, [6, 3, 0]); assert.equal(F.s.over, 'stand'); assert.ok(F.moths.length < 20); }
});
test('the script only uses people and faces that exist', () => {
  const who = new Set(['you', 'grub', 'ant', 'voice', '', ...NAMES]), faces = { you: ['neutral', 'happy', 'upset'], grub: ['neutral', 'happy', 'upset'] };
  const line = ([w, text, mood], at) => { assert.ok(who.has(w), `${at}: who is ${w}?`); assert.ok(text.length <= 125, `${at}: too long for a phone: ${text}`); assert.ok(!/\bmoths?\b/i.test(text), text); if (mood) assert.ok((faces[w] || ['casual', 'happy', 'upset', ...(w in faces || NAMES.includes(w) ? [] : ['neutral'])]).includes(mood), `${at}: ${w} has no ${mood} face`); };
  for (const [k, s] of Object.entries(SCENES)) for (const l of s.lines) if (Array.isArray(l)) line(l, k); else if (l.all) for (const q of l.all) line(q, k); for (const L of [...FALL, ...HELD]) for (const l of L) line(l, 'after a run'); assert.equal(WAR.length, 7);
});
