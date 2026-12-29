// The first day has to work exactly as written: every step possible, by the person it asks, on the tile it points at.
import test from 'node:test'; import assert from 'node:assert/strict'; import { CALLS } from '../data/lessons.js'; import { BOSSES } from '../data/bosses.js'; import { TIE, KNOWN, LOST, DAWN } from '../data/tie.js'; import { Fight, moveOf } from '../sim/fight.js'; import { POWERS } from '../data/powers.js'; import { SCENES, WAR, FALL, STOP } from '../data/story.js'; import { SQUAD } from '../data/units.js'; import { ORDER, TURNS } from '../sim/stand.js';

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
test('the last stand always ends the same way, and only one thing does it', () => {
  let nest = 0, home = 0, low = 1; for (let seed = 1; seed <= 40; seed++) { const C = CALLS.stand, F = Fight.begin(C.level(), seed * 31, C.who), run = seed % 2, left = [], order = []; assert.equal(F.squad.length, 8); assert.ok(F.inView().some(m => m.kind === 'clutch'), 'the nest is in sight');
    for (let t = 1; t <= TURNS; t++) {
      if (t === 1) for (const u of F.up) assert.ok(F.targets(u).some(m => m.kind === 'clutch'), `${u.kind} can hit the nest from where they start`);
      for (const u of F.up) { const m = F.targets(u).sort((a, b) => (b.kind === 'clutch') - (a.kind === 'clutch') || (b.kind === 'dread') - (a.kind === 'dread')); if (t === 2 && run) while (u.ap > 0 && !F.inZone(u)) { const r = F.range(u), i = [...r.cost].filter(([, c]) => c > 0 && c <= moveOf(u) + 0.01).map(([i]) => i).sort((a, b) => Math.floor(b / 20) - Math.floor(a / 20))[0]; F.move(u, i % 20, Math.floor(i / 20)); } else if (m.length && F.can(u, 'fire')) F.shoot(u, m[0]); else if (F.can(u, 'reload')) F.reload(u); if (F.can(u, 'overwatch') && u.ap) F.overwatch(u); }
      if (t === 1 && !F.clutches.length) nest++; if (t === 2 && run && F.up.every(u => F.inZone(u))) home++; assert.equal(F.s.over, null, 'not won by accident'); assert.equal(F.level.aim(F, 'Rosie').length, 2);
      const up = F.up.length, ev = F.endTurn(), killed = ev.filter(e => e.t === 'dead' && F.unit(e.id).side === 'squad'); left.push(F.up.length); order.push(...killed.map(e => F.unit(e.id).kind)); assert.equal(killed.length, up - F.up.length); const beast = F.moths.find(m => m.kind === 'dread'); assert.ok(beast, 'it is still standing'); low = Math.min(low, beast.hp / beast.max);
      for (const e of killed) assert.equal(F.unit(e.by).kind, 'dread', 'nobody is killed by anything small'); assert.ok(!ev.some(e => e.t === 'bite')); for (const e of ev) if (e.t === 'slay') { const a = ev.slice(0, ev.indexOf(e)).filter(o => o.t === 'swoop' || o.t === 'land').pop(); assert.ok(a, 'it goes to them first'); }
      for (const k of killed) { const n = ev.indexOf(k); if (F.up.length || k !== killed.at(-1)) assert.ok(ev.slice(n).some(e => e.t === 'cry'), `somebody reacts to ${F.unit(k.id).kind}`); } for (const e of ev) if (e.t === 'cry') for (const l of e.list) { assert.ok(l.who === 'you' || F.unit(l.id), l.who); assert.ok(l.text.length < 62, `too long to shout: ${l.text}`); }
    }
    assert.deepEqual(left, [7, 5, 3, 0]); assert.deepEqual(order, ORDER.flat()); assert.equal(F.s.over, 'stand'); }
  assert.equal(nest, 40, 'the nest really can be destroyed'); assert.ok(home >= 18, `everybody can reach the van in time: ${home} of 20`); assert.ok(low > 0.07 && low < 0.45, `it looks like they might do it: ${low}`); console.log(`  nest ${nest}, van ${home}, lowest ${low.toFixed(2)}`);
});
test('the script only uses people and faces that exist', () => {
  const who = new Set(['you', 'grub', 'ant', 'voice', '', ...NAMES]), faces = { you: ['neutral', 'happy', 'upset'], grub: ['neutral', 'happy', 'upset'] };
  const line = ([w, text, mood], at) => { assert.ok(who.has(w), `${at}: who is ${w}?`); assert.ok(text.length <= 125, `${at}: too long for a phone: ${text}`); assert.ok(!/\bmoths?\b/i.test(at === "after a boss" ? text.replace(/the Moth/gi, "") : text), text); if (mood) assert.ok((faces[w] || ['casual', 'happy', 'upset', ...(w in faces || NAMES.includes(w) ? [] : ['neutral'])]).includes(mood), `${at}: ${w} has no ${mood} face`); };
  for (const [k, s] of Object.entries(SCENES)) for (const l of s.lines) if (Array.isArray(l)) line(l, k); else if (l.all) for (const q of l.all) line(q, k); for (const L of [...FALL, ...STOP]) for (const l of L) line(l, "after a run"); for (const L of [...Object.values(DAWN).flat(), ...LOST, ...Object.values(BOSSES).flatMap(B => [...B.fall.all, ...B.fall.some])]) for (const l of L) line(l, "after a boss"); for (const S of [...Object.values(TIE).flat(2), ...KNOWN.flat()]) for (const q of S.lines) { const l = q.line || q; if (Array.isArray(l) && l[0] !== 'general') line(l, "after a boss"); } assert.equal(WAR.length, 7);
});
