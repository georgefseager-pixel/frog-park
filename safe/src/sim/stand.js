// The end of the first day. However well it's going, this is how it goes. Everybody dies, in this order, over three turns.
const ORDER = [['shark', 'wasp'], ['ghost', 'alien', 'frog'], ['doctor', 'lizard', 'rabbit']];
const LAST = { shark: "Go on. I'll hold them.", wasp: "Oh. I didn't see that one.", ghost: "...Okay. That one wasn't me.", alien: 'I counted wrong.', frog: 'Do carry on without me.', doctor: 'I can fix this. I just need a minute.', lizard: 'Get behind me. Please.', rabbit: 'Is that all of you?' };
const RADIO = ["There are more of them. There are a lot more of them.", "They're coming from everywhere. Commander?", 'Commander, get them out of there.'];
const KINDS = ['atlas', 'grub', 'hawk', 'grub', 'duster', 'atlas', 'hawk'], most = 11;

export function doom(F) {
  const n = Math.min(F.s.turn, 3) - 1, f = F.field, gap = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)); F.s.sure = false; F.ev.push({ t: 'line', who: null, text: RADIO[n] });
  // more of them, near enough to see
  const crowd = () => F.moths.filter(m => m.kind !== 'clutch'), pod = 500 + n, mid = F.up[0]; let k = 0;
  for (const [x, z] of [[6, 12], [13, 13], [9, 11], [1, 20], [18, 20], [2, 22], [17, 17]]) { if (crowd().length >= most) break; const p = F.free(x, z); if (p && mid) F.arrive(KINDS[(k++ + n * 2) % KINDS.length], p, { pod }); }
  for (const kind of ORDER[n].concat(n === 2 ? ORDER.flat() : [])) {
    const t = F.squad.find(u => u.kind === kind && u.state !== 'dead'); if (!t) continue;
    // whichever of them is closest does it, and there is always one close enough
    let best = null; const look = () => { for (const m of crowd()) { const who = { climbs: true, smashes: false }, r = f.reach(m.x, m.z, 16, F.taken(m), who); for (const [i, c] of r.cost) { const p = { x: i % f.w, z: Math.floor(i / f.w) }; if (f.f.stand[i] < 0 || gap(p, t) !== 1 || !f.clear(p.x, p.z, t.x, t.z)) continue; if (!best || c < best.c) best = { m, r, i, c }; } } };
    look(); if (!best) { const p = F.free(t.x, t.z - 2); F.arrive('hawk', p, { pod }); look(); }
    F.ev.push({ t: 'line', who: t.id, text: LAST[kind] });
    if (best) { const { m, r, i } = best; F.ev.push({ t: 'focus', id: m.id }); if (i !== r.start) F.walk(m, r.path(i).slice(1), { quiet: true, how: ['hawk', 'duster'].includes(m.kind) ? 'fly' : 'run' }); if (m.state === 'ok') F.ev.push({ t: 'bite', from: m.id, to: t.id, hit: true }); }
    const dmg = Math.max(t.hp, 1) + 3; t.hp = 0; t.ow = t.brace = t.guard = t.curl = t.hid = false; t.state = 'dead'; t.ap = 0; F.ev.push({ t: 'hurt', id: t.id, dmg, crit: true, hp: 0 }, { t: 'dead', id: t.id, by: best?.m.id }); F.look(); F.ev.push({ t: 'vis', vis: [...F.s.vis] });
  }
  if (!F.up.length) F.finish('stand');
}
