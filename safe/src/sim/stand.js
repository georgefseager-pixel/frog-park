// The end of the first day. There's always something to work towards, and it always gets there first.
// Turn 1: the nest, which really can be destroyed. 2: the van. 3 and 4: hold on, the commander is coming. Nobody is killed by anything but the great Ant.
export const ORDER = [['shark'], ['alien', 'wasp'], ['ghost', 'frog'], ['lizard', 'doctor', 'rabbit']], TURNS = ORDER.length;

const kin = (F, k) => F.squad.find(u => u.kind === k && u.state !== 'dead'), beast = F => F.moths.find(m => m.kind === 'dread'), away = (a, x, z) => Math.hypot(a.x - x, a.z - z);
// one of them on the radio, or several shouting over each other. Only the living
const line = (F, who, text) => { const u = kin(F, who); if (u) F.ev.push({ t: 'line', who: u.id, text }); };
const cry = (F, ...list) => { list = list.filter(([k]) => k === 'you' || kin(F, k)); if (list.length) F.ev.push({ t: 'cry', list: list.map(([who, text, how]) => ({ who, id: kin(F, who)?.id, text, how })) }); };   // how: glad, or quiet
const see = F => { F.look(); F.ev.push({ t: 'vis', vis: [...F.s.vis] }); };
const van = F => F.level.props.findIndex(p => p.kind === 'van');

// somewhere with room for it, about a blade's length from them
export function room(F, t, me = beast(F)) {
  const f = F.field; let best = null, low = 1e9; for (let z = t.z - 3; z <= t.z + 3; z++) for (let x = t.x - 3; x <= t.x + 3; x++) {
    if (x < 1 || z < 1 || x >= f.w - 1 || z >= f.h - 1 || f.standAt(x, z) !== 0) continue; const o = F.at(x, z); if (o && o !== me && o.state !== 'dead') continue; const d = away(t, x, z); if (d < 1.3 || d > 3.2) continue; let c = Math.abs(d - 2) * 2; if (!f.clear(x, z, t.x, t.z)) c += 6;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (f.standAt(x + a, z + b) !== 0) c += 0.7; for (const u of F.up) if (u !== t && away(u, x, z) < 1.5) c += 2; if (z > t.z) c += 0.4; if (c < low) { low = c; best = [x, z]; }
  }
  return best || F.free(t.x, t.z - 1);
}
function swoop(F, t) { const d = beast(F), [x, z] = room(F, t); d.x = x; d.z = z; F.ev.push({ t: 'swoop', id: d.id, x, z, to: t.id }); see(F); F.reactions(d); }   // anybody on overwatch still gets their shot
function slay(F, t) {
  const d = beast(F), dmg = Math.max(t.hp, 1) + 9; Object.assign(t, { hp: 0, state: 'dead', ap: 0 }); t.ow = t.brace = t.guard = t.curl = t.hid = false;
  F.ev.push({ t: 'slay', from: d.id, to: t.id }, { t: 'hurt', id: t.id, dmg, crit: true, hp: 0, slain: true }, { t: 'dead', id: t.id, by: d.id, slain: true }); see(F);
}
// somebody runs at it, or in front of somebody
function rush(F, u, to) {
  const f = F.field, r = f.reach(u.x, u.z, 14, F.taken(u), { climbs: true }), i = [...r.cost.keys()].filter(i => i !== r.start && f.f.stand[i] === 0 && r.cost.get(i) <= 9).sort((a, b) => Math.abs(away(to, a % f.w, Math.floor(a / f.w)) - 1.6) - Math.abs(away(to, b % f.w, Math.floor(b / f.w)) - 1.6))[0];
  if (i !== undefined && Math.abs(away(to, i % f.w, Math.floor(i / f.w)) - 1.6) < Math.abs(away(to, u.x, u.z) - 1.6)) F.walk(u, r.path(i).slice(1), { quiet: true });
}

const PARTS = [
  function first(F) {
    const won = !F.clutches.length, t = kin(F, 'shark'); if (won) cry(F, ['rabbit', 'YES! Get in!', 'glad'], ['shark', "That's the nest! That's all of it!", 'glad'], ['ghost', 'We actually did it?', 'glad']); line(F, 'alien', won ? '...Wait. The Ants have stopped moving.' : 'The Ants have stopped. All of them. All at once.');
    const p = room(F, t); F.arrive('dread', p, { pod: 900, least: 8, big: true }); const e = F.ev.pop(); F.ev.push({ t: 'land', id: e.id, x: e.x, z: e.z }); see(F);
    cry(F, ['frog', 'What in God\'s name is THAT?']); cry(F, ['shark', "Everyone behind me! I've got it!"]); slay(F, t);
    cry(F, ['wasp', 'DOUG!'], ['rabbit', 'Get OFF him!'], ['doctor', 'No, no, no, let me get to him!']); cry(F, ['frog', "He's gone. Willow, he's GONE!"], ['you', 'Fall back! Get to the van! MOVE!']); for (const u of F.up) u.mod = { ...u.mod, move: 3 };   // running for their lives, so all of them can make it
  },
  function second(F) {
    for (const u of F.up) u.mod = { ...u.mod, move: 0 };     const all = F.up.every(u => F.inZone(u)), d = beast(F), n = van(F), p = F.level.props[n]; cry(F, all ? ['doctor', "That's everybody! Go! GO!"] : ['doctor', "Run! It's right behind you, RUN!"]); F.ev.push({ t: 'rise', id: d.id }); line(F, 'ghost', "Where'd it go? Where did it GO?"); cry(F, ['alien', 'Above us.']);
    for (const u of F.up) if (F.field.propAt(u.x, u.z) === n) { const q = F.free(p.x - 2, u.z); if (q) { u.x = q[0]; u.z = q[1]; F.ev.push({ t: 'jumpoff', id: u.id, x: u.x, z: u.z }); } }   // nobody is still on the roof
    d.x = p.x; d.z = p.z + 1; F.s.wreck = true; F.ev.push({ t: 'land', id: d.id, x: d.x, z: d.z, van: n }); see(F); cry(F, ['lizard', 'The van! It got the VAN!']);
    const a = kin(F, 'alien'), w = kin(F, 'wasp'); if (a) { swoop(F, a); slay(F, a); cry(F, ['ghost', 'ROBIN!'], ['frog', "Shoot it! For God's sake, SHOOT IT!"]); }
    if (w) { cry(F, ['wasp', 'You give them BACK!']); rush(F, w, d); if (away(w, d.x, d.z) > 3) swoop(F, w); slay(F, w); cry(F, ['rabbit', 'BEATRIX!'], ['lizard', 'She never shouts. She NEVER shouts!'], ['doctor', "I can't get to them! I can't get to ANY of them!"]); }
    cry(F, ['you', "Forget the van. Hold on. I'm coming to get you!"]);
  },
  function third(F) {
    const g = kin(F, 'ghost'), f = kin(F, 'frog'); if (g) { cry(F, ['ghost', 'Hey! HEY, ugly! Leave them alone! Over HERE!']); swoop(F, g); slay(F, g); cry(F, ['frog', 'JENSEN!'], ['lizard', 'He did that for us. He did that for US!'], ['doctor', "Make it stop! Somebody make it STOP!"]); }
    if (f) { cry(F, ['frog', 'Rae, take them and run. That is an ORDER!']); swoop(F, f); slay(F, f); cry(F, ['rabbit', 'FREDDIE!']); cry(F, ['rabbit', 'Get up! Freddie, get UP!'], ['doctor', "He's not breathing, Rae! He's not BREATHING!"]); }
    cry(F, ['you', 'I can see you! One more minute! HOLD ON!']);
  },
  function last(F) {
    const l = kin(F, 'lizard'), w = kin(F, 'doctor'), r = kin(F, 'rabbit'), d = beast(F); if (l) { cry(F, ['lizard', 'Not them! ME! Look at ME!']); if (r) rush(F, l, d); swoop(F, l); slay(F, l); cry(F, ['doctor', 'GREGOR!']); }
    if (w) { cry(F, ['doctor', 'I can fix it! I can FIX it, I just need a minute!'], ['rabbit', 'Willow, get away from him! WILLOW!']); if (l) rush(F, w, l); swoop(F, w); slay(F, w); cry(F, ['rabbit', 'NO!']); }
    if (r) { F.ev.push({ t: 'hush', id: r.id }); cry(F, ['rabbit', 'That was all of them. That was everyone I had.', 'quiet']); cry(F, ['rabbit', 'Come on, then! COME ON!']); r.ammo = Math.max(r.ammo, 1); if (F.sees(r, d)) F.fire(r, d); swoop(F, r); slay(F, r); }
  },
];
export function doom(F) { PARTS[Math.min(F.s.turn, TURNS) - 1](F); if (F.s.turn >= TURNS) for (const u of [...F.up]) slay(F, u); if (!F.up.length) F.finish('stand'); }

// what they shout when it turns out it can be hurt
const HURT = [[0.72, 'frog', 'It bleeds! Keep it up!'], [0.5, 'rabbit', "It's hurt! It's actually HURT! Again!"], [0.3, 'doctor', "It's slowing down! Don't stop!"]];
export function struck(F, t) { const k = t.hp / t.max; for (const [n, [at, who, text]] of HURT.entries()) if (k < at && !(F.s.told ||= []).includes(n)) { F.s.told.push(n); line(F, kin(F, who) ? who : F.up[0]?.kind, text); break; } }

// what it says at the top of the screen
export function aim(F, name, turn = F.s.turn, theirs = false, wreck = false) {   // turn, theirs, wreck: how far the acting has got, which is behind the rules
  const n = F.up.length, safe = F.up.filter(u => F.inZone(u)).length, nest = F.clutches[0]; if (turn === 1) return nest ? ['Destroy the nest', `${nest.hp} of ${nest.max} left`] : ['Nest destroyed', theirs ? '' : 'End the turn'];
  if (turn === 2) return wreck ? ['The van is gone', 'Hold on'] : theirs ? ['Get to the van', 'Now'] : safe === n ? ['End the turn and go', `${safe} of ${n} at the van`] : ['Get to the van', `${safe} of ${n} at the van`]; return ['Hold on', turn === 3 ? `${name} is 2 turns away` : `${name} is 1 turn away`];
}
export const zone = F => F.s.turn === 2 && F.s.side === 'squad';
