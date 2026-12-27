// A fight, by the rules. Nothing in here draws anything: each thing you do changes the state and returns
// a list of what happened, in order, for the view to act out.
import { Field } from './field.js';
import { T } from '../data/tuning.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { SQUAD, MOTHS } from '../data/units.js';
import { mothTurn, scatter } from './moths.js';

export const def = u => (u.side === 'squad' ? SQUAD : MOTHS)[u.kind];
export const gun = u => WEAPONS[def(u).weapon];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const curve = (pts, d) => { if (d <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (d <= pts[k][0]) { const [a, va] = pts[k - 1], [b, vb] = pts[k]; return va + (vb - va) * (d - a) / (b - a); } return pts[pts.length - 1][1]; };

export class Fight {
  constructor(level, state) { this.level = level; this.s = state; this.field = new Field(level, state.f); this.ev = []; }

  static begin(level, seed = 1, who = ['rabbit', 'frog', 'three', 'four']) {
    const s = { v: 1, level: level.id, rng: seed >>> 0 || 1, turn: 1, side: 'squad', f: Field.fresh(level), units: [], barriers: [], seen: Array(level.w * level.h).fill(0), vis: Array(level.w * level.h).fill(0), nest: T.nestEvery, next: 1, over: null, stats: { saved: 0, lost: 0, kills: 0 } };
    const F = new Fight(level, s);
    who.forEach((k, n) => { const d = SQUAD[k]; F.add({ side: 'squad', kind: k, x: level.start[n][0], z: level.start[n][1], hp: d.hp, max: d.hp, ap: 2, ammo: WEAPONS[d.weapon].ammo, cd: {}, uses: Object.fromEntries(d.powers.filter(p => POWERS[p].uses).map(p => [p, POWERS[p].uses])), awake: true, kills: 0, shots: 0, hits: 0, dealt: 0 }); });
    level.pods.forEach((p, n) => { const at = F.pick(p.at); F.pod(p.who, at, n, p.guard); });
    F.add({ side: 'moth', kind: 'clutch', x: level.nest[0], z: level.nest[1], pod: 99, awake: false });
    const spots = [...level.civilians]; for (let k = 0; k < level.civilianCount; k++) { const [c] = spots.splice(F.roll(spots.length), 1); if (!F.at(c[0], c[1])) F.add({ side: 'civ', kind: 'civ', x: c[0], z: c[1], hp: 2, max: 2, look: F.roll(4) }); }
    F.look(); F.ev = [];
    return F;
  }

  // ---- small things ----
  rand() { let t = (this.s.rng = (this.s.rng + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  roll(n) { return Math.floor(this.rand() * n); }
  pick(a) { return a[this.roll(a.length)]; }
  between([a, b]) { return a + this.roll(b - a + 1); }
  add(u) { u.id = this.s.next++; u.state = 'ok'; if (u.side === 'moth') { const d = MOTHS[u.kind]; u.hp = u.max = d.hp; u.armour = d.armour || 0; u.ap = 0; } this.s.units.push(u); return u; }
  pod(who, at, n, guard) { const free = at.map(a => [...a]); who.forEach((k, j) => { const near = free[j % free.length]; const spot = this.free(near[0], near[1]); this.add({ side: 'moth', kind: k, x: spot[0], z: spot[1], pod: n, guard: !!guard, awake: false }); }); }
  unit(id) { return this.s.units.find(u => u.id === id); }
  at(x, z) { return this.s.units.find(u => u.x === x && u.z === z && (u.state === 'ok' || u.state === 'down')); }
  get squad() { return this.s.units.filter(u => u.side === 'squad'); }
  get up() { return this.s.units.filter(u => u.side === 'squad' && u.state === 'ok'); }
  get moths() { return this.s.units.filter(u => u.side === 'moth' && u.state === 'ok'); }
  get civs() { return this.s.units.filter(u => u.side === 'civ' && u.state === 'ok'); }
  taken(except) { return new Set(this.s.units.filter(u => u !== except && (u.state === 'ok' || u.state === 'down')).map(u => this.field.i(u.x, u.z)).concat(except?.side === 'moth' && this.hold || [])); }
  free(x, z, who = {}) {   // the closest empty tile to a spot
    let best = null, bd = 1e9; for (let cz = 0; cz < this.field.h; cz++) for (let cx = 0; cx < this.field.w; cx++) { const d = Math.hypot(cx - x, cz - z); if (d < bd && this.field.standAt(cx, cz) === 0 && !this.at(cx, cz)) { bd = d; best = [cx, cz]; } } return best;
  }
  say(who, key) { this.ev.push({ t: 'say', who, key }); }
  done() { const e = this.ev; this.ev = []; return e; }
  high(u) { return Math.max(0, this.field.standAt(u.x, u.z)); }

  // ---- seeing ----
  sees(a, b) { return this.field.sees(a.x, a.z, b.x, b.z); }
  visible(u) { return this.up.some(s => this.sees(s, u)); }
  inView() { return this.moths.filter(m => this.visible(m)); }
  look() {
    const vis = Array(this.field.w * this.field.h).fill(0);
    for (const u of this.squad) if (u.state === 'ok') this.field.look(u.x, u.z, vis); else if (u.state === 'down') this.field.look(u.x, u.z, vis, 2);
    vis.forEach((v, i) => { if (v) this.s.seen[i] = 1; });
    this.s.vis = vis;
  }
  // Somebody has moved: anything unaware that can now be seen wakes up, and so does the rest of its pod
  notice() {
    const woke = [];
    for (const m of this.moths) if (!m.awake && this.visible(m)) for (const o of this.moths) if (o.pod === m.pod && !o.awake) { o.awake = true; o.fresh = this.s.side === 'moth'; woke.push(o); }
    if (!woke.length) return false;
    this.ev.push({ t: 'reveal', ids: woke.map(o => o.id), vis: [...this.s.vis] });
    const first = woke[0]; this.say(null, first.kind === 'clutch' ? 'see_clutch' : woke.some(o => o.kind === 'atlas') ? 'see_atlas' : 'contact');
    for (const o of woke) if (!def(o).still) scatter(this, o);
    return true;
  }
  wakeAll() { for (const m of this.moths) m.awake = true; }
  noise(x, z) { this.s.noise = [x, z]; }

  // ---- the odds ----
  odds(a, t, opt = {}) {
    const d = def(a), td = def(t), ax = opt.x ?? a.x, az = opt.z ?? a.z, parts = [], F = this.field;
    const D = Math.hypot(ax - t.x, az - t.z), add = (n, v) => { v = Math.round(v); if (v) parts.push([n, v]); return v; };
    if (d.melee) { const hit = Math.min(100, d.aim); return { hit, crit: 5, dmg: d.melee, parts: [['Aim', d.aim]], flanked: false, cover: 0 }; }
    const w = WEAPONS[d.weapon]; let hit = add('Aim', d.aim);
    hit += add(D <= 5 ? 'Close range' : 'Distance', curve(w.curve, D));
    const ha = Math.max(0, F.standAt(ax, az)), ht = this.high(t), above = ha - ht >= T.highStep;
    if (above) hit += add('High ground', T.highGround + (d.passive?.id === 'vantage' ? 10 : 0));
    let cover = 0, flanked = false;
    if (t.side === 'squad' || td?.cover) {
      cover = F.coverFrom(t.x, t.z, ax, az);
      if (cover) hit += add(cover === 2 ? 'High cover' : 'Low cover', -(cover === 2 ? T.fullCover : T.halfCover) - (t.brace ? T.braceBonus : 0));
      flanked = !cover && t.state !== 'down';
    }
    if (a.dial === t.id) hit += add('Dialled in', T.dialledIn);
    if (opt.reaction && d.passive?.id !== 'steady') { const r = Math.round(hit * T.reaction); add('Reaction', r - hit); hit = r; }
    hit = Math.max(T.minHit, Math.min(T.maxHit, Math.round(hit)));
    const crit = Math.min(100, w.crit + (flanked ? (a.side === 'moth' ? T.mothFlankCrit : T.flankCrit) : 0)), more = above && d.passive?.id === 'vantage' ? 1 : 0;
    return { hit, crit: opt.reaction ? 0 : crit, dmg: [w.dmg[0] + more, w.dmg[1] + more], parts, flanked, cover, inRange: D <= w.range };
  }
  targets(u, x = u.x, z = u.z) {
    const w = gun(u); if (!w) return [];
    return this.moths.filter(m => Math.hypot(m.x - x, m.z - z) <= w.range && this.visible(m) && this.field.sees(x, z, m.x, m.z));
  }

  // ---- hurting ----
  harm(t, dmg, by, opt = {}) {
    if (t.state === 'dead' || t.state === 'gone') return;
    if (t.armour && !opt.pierce) dmg = Math.max(1, dmg - t.armour);
    const took = Math.min(dmg, t.hp); t.hp -= dmg;
    if (by) by.dealt = (by.dealt || 0) + took;
    this.ev.push({ t: 'hurt', id: t.id, dmg, crit: !!opt.crit, hp: Math.max(0, t.hp) });
    if (t.side === 'moth' && !t.awake) for (const o of this.moths) if (o.pod === t.pod) o.awake = true;
    if (t.hp > 0) { if (opt.stun) { t.stun = true; this.ev.push({ t: 'stun', id: t.id }); } if (t.side === 'squad' && t.hp <= t.max / 3) this.say(t.id, 'hurt'); return; }
    t.hp = 0; t.ow = t.brace = false;
    if (t.side === 'squad' && t.state === 'ok') { t.state = 'down'; t.bleed = T.bleedTurns; t.ap = 0; this.ev.push({ t: 'down', id: t.id }); const f = this.up.find(u => u !== t); if (f) this.say(f.id, 'mate_down'); }
    else {
      t.state = 'dead'; this.ev.push({ t: 'dead', id: t.id, by: by?.id });
      if (t.side === 'squad') { const f = this.up[0]; if (f) this.say(f.id, 'mate_dead'); }
      if (t.side === 'civ') { this.s.stats.lost++; this.say(null, 'civ_dead'); }
      if (t.side === 'moth') {
        this.s.stats.kills++; if (by) by.kills = (by.kills || 0) + 1;
        if (t.kind === 'clutch') { this.wakeAll(); this.say(null, 'clutch_dead'); }
        else if (by?.side === 'squad') this.say(by.id, 'kill');
        if (by && def(by).passive?.id === 'red' && !by.red && this.s.side === 'squad') { by.red = true; by.bonus = true; }
      }
    }
    this.look(); this.ev.push({ t: 'vis', vis: [...this.s.vis] }); this.check();
  }
  fire(a, t, opt = {}) {
    const o = this.odds(a, t, opt), hit = this.roll(100) < o.hit, crit = hit && this.roll(100) < o.crit, w = gun(a);
    let dmg = this.between(o.dmg) + (crit ? (w?.critDmg ?? 2) : 0);
    a.shots = (a.shots || 0) + 1; if (hit) a.hits = (a.hits || 0) + 1;
    if (w && a.side === 'squad') a.ammo--;
    this.ev.push({ t: def(a).melee ? 'bite' : 'shot', from: a.id, to: t.id, hit, crit, reaction: !!opt.reaction });
    if (a.side === 'squad') this.noise(a.x, a.z);
    if (hit) { a.dial = null; this.harm(t, dmg, a, { crit }); } else { a.dial = t.id; if (a.side === 'squad' && !opt.reaction) this.say(a.id, 'miss'); }
    return hit;
  }

  // ---- moving ----
  // Walks a path one tile at a time, because seeing something or being shot at can happen on the way.
  walk(u, path, opt = {}) {
    const fresh = seen => ({ t: 'move', id: u.id, path: [[u.x, u.z]], vis: [], foes: [], seen: [seen], how: opt.how || 'run', dash: !!opt.dash }); let leg = fresh(u.side !== 'moth' || this.visible(u)); this.ev.push(leg);
    const cut = () => { leg = fresh(leg.seen[leg.seen.length - 1]); this.ev.push(leg); };
    u.brace = false;
    for (let k = 0; k < path.length; k++) {
      const [x, z] = path[k]; if (this.at(x, z) && this.at(x, z) !== u) break;
      if (u.side === 'moth' && this.field.standAt(x, z) < 0) { const p = this.field.propAt(x, z); if (p < 0) break; this.field.smash(p); this.ev.push({ t: 'smash', prop: p }); cut(); }
      u.x = x; u.z = z; leg.path.push([x, z]);
      if (u.side === 'squad') { this.look(); leg.vis.push([...this.s.vis]); leg.foes.push(this.inView().map(m => m.id)); leg.seen.push(true); }
      else leg.seen.push(this.visible(u));
      const n = this.ev.length;
      if (!opt.quiet) this.reactions(u);
      // Seeing something new doesn't stop anybody: it scatters, keeping out of the way, and they finish the move.
      if (u.side === 'squad' && u.state === 'ok') { this.hold = path.slice(k + 1).map(([a, b]) => this.field.i(a, b)); this.notice(); this.hold = null; }
      if (this.ev.length > n) cut();
      if (u.state !== 'ok' || this.s.over) break;
    }
    this.ev = this.ev.filter(e => e.t !== 'move' || e.path.length > 1);
    if (u.side === 'squad' && u.state === 'ok') this.rescue(u);
  }
  reactions(u) {
    const foes = u.side === 'squad' ? this.moths : this.up;
    for (const f of foes) {
      if (!f.ow || u.state !== 'ok' || f.state !== 'ok') continue;
      if (u.side === 'moth' && !u.awake) continue;
      if (dist(f, u) > gun(f).range || !this.sees(f, u) || (f.side === 'squad' && f.ammo < 1)) continue;
      if (this.odds(f, u, { reaction: true }).hit < 20) continue;
      f.ow = false; this.ev.push({ t: 'react', id: f.id }); this.fire(f, u, { reaction: true });
    }
  }
  rescue(u) {
    for (const c of this.civs) if (Math.max(Math.abs(c.x - u.x), Math.abs(c.z - u.z)) <= 1 && this.sees(u, c)) {
      const r = this.field.reach(c.x, c.z, 60, new Set()), home = this.field.i(...this.level.exit);
      c.state = 'gone'; this.s.stats.saved++; this.ev.push({ t: 'rescue', id: c.id, by: u.id, path: r.cost.has(home) ? r.path(home).slice(0, 14) : [[c.x, c.z]] }); this.say(u.id, 'rescue');
    }
  }

  // ---- what the player can do ----
  can(u, power) {
    if (this.s.over || this.s.side !== 'squad' || u.state !== 'ok') return false;
    if (power === 'fire') return u.ap > 0 && u.ammo > 0;
    if (power === 'reload') return u.ap > 0 && u.ammo < gun(u).ammo;
    if (power === 'overwatch') return u.ap > 0 && u.ammo > 0;
    if (power === 'brace') return u.ap > 0;
    if (power === 'steady') return u.ap > 0 && this.savable(u).length > 0;
    const p = POWERS[power]; return !!p && def(u).powers.includes(power) && u.ap >= Math.max(p.cost, p.cost === 0 ? 0 : 1) && (u.ap > 0 || p.cost === 0) && !(u.cd[power] > 0) && !(p.uses && !u.uses[power]);
  }
  savable(u) { const r = def(u).passive?.id === 'medic' ? 5 : 1.5; return this.squad.filter(o => o.state === 'down' && !o.steady && dist(o, u) <= r + 0.01 && this.sees(u, o)); }
  range(u) { return this.field.reach(u.x, u.z, def(u).move * 2, this.taken(u)); }
  leapSpots(u) {
    const r = POWERS.leap.range, out = [], t = this.taken(u);
    for (let z = 0; z < this.field.h; z++) for (let x = 0; x < this.field.w; x++) { const d = Math.hypot(x - u.x, z - u.z), i = this.field.i(x, z); if (d > 0 && d <= r && this.field.standAt(x, z) >= 0 && !t.has(i) && this.s.seen[i] && this.level.ground[z][x] !== 'i') out.push([x, z]); }
    return out;
  }
  spend(u, n, ends) { u.ap = ends ? 0 : Math.max(0, u.ap - n); if (u.bonus) { u.bonus = false; u.ap += 1; this.ev.push({ t: 'status', id: u.id, what: 'red' }); this.say(u.id, 'red'); } }

  move(u, x, z) {
    const r = this.range(u), i = this.field.i(x, z), c = r.cost.get(i); if (!c || u.ap < 1 || u.state !== 'ok') return [];
    const n = c <= def(u).move + 0.01 ? 1 : 2; if (n > u.ap) return [];
    this.spend(u, n);
    this.walk(u, r.path(i).slice(1));
    this.after(u); return this.done();
  }
  shoot(u, t) { if (!this.can(u, 'fire') || !this.targets(u).includes(t)) return []; this.fire(u, t); this.spend(u, 1, true); this.after(u); return this.done(); }
  reload(u) { if (!this.can(u, 'reload')) return []; u.ammo = gun(u).ammo; this.ev.push({ t: 'status', id: u.id, what: 'reload' }); this.spend(u, 1); return this.done(); }
  overwatch(u) { if (!this.can(u, 'overwatch')) return []; u.ow = true; this.spend(u, 1, true); this.ev.push({ t: 'status', id: u.id, what: 'overwatch' }); return this.done(); }
  brace(u) { if (!this.can(u, 'brace')) return []; u.brace = true; this.spend(u, 1, true); this.ev.push({ t: 'status', id: u.id, what: 'brace' }); return this.done(); }
  steady(u, o) { if (!this.savable(u).includes(o)) return []; o.steady = true; this.spend(u, 1); this.ev.push({ t: 'status', id: o.id, by: u.id, what: 'steady' }); return this.done(); }

  // who would be caught by something going off at (x, z)
  blast(x, z, r, all) { return this.s.units.filter(o => (o.state === 'ok' || o.state === 'down') && (all || o.side === 'moth') && Math.hypot(o.x - x, o.z - z) <= r && (this.field.clear(x, z, o.x, o.z) || Math.hypot(o.x - x, o.z - z) < 1.5)); }
  shatter(x, z, r) { this.level.props.forEach((p, n) => { if (!p.low || this.s.f.gone.includes(n)) return; for (let cz = p.z; cz < p.z + p.d; cz++) for (let cx = p.x; cx < p.x + p.w; cx++) if (Math.hypot(cx - x, cz - z) <= r && this.field.smash(n)) { this.ev.push({ t: 'smash', prop: n }); return; } }); }
  barrierTiles(u, x, z) {
    const dx = x - u.x, dz = z - u.z, side = Math.abs(dx) > Math.abs(dz) ? [0, 1] : [1, 0];
    return [-1, 0, 1].map(k => [x + side[0] * k, z + side[1] * k]).filter(([a, b]) => this.field.standAt(a, b) === 0 && !this.at(a, b));
  }
  powerTargets(u, id) {
    const p = POWERS[id];
    if (id === 'after') return this.up.filter(o => o !== u && dist(o, u) <= p.range && this.sees(u, o));
    if (id === 'patch') return this.squad.filter(o => (o.state === 'down' || (o.state === 'ok' && o.hp < o.max)) && dist(o, u) <= p.range && (o === u || this.sees(u, o)));
    if (id === 'arc') return this.inView().filter(m => dist(m, u) <= p.range && this.sees(u, m));
    return [];
  }
  arcChain(t) { const hit = [t]; while (hit.length < 3) { const last = hit[hit.length - 1], n = this.moths.filter(m => !hit.includes(m) && dist(m, last) <= T.arcJump && this.visible(m)).sort((a, b) => dist(a, last) - dist(b, last))[0]; if (!n) break; hit.push(n); } return hit; }

  // arg: a unit for ally and enemy powers, [x, z] for the ones you aim at the ground
  power(u, id, arg) {
    const p = POWERS[id]; if (!this.can(u, id)) return [];
    const pay = () => { if (p.cd) u.cd[id] = p.cd; if (p.uses) u.uses[id]--; this.spend(u, p.cost, p.ends); };
    if (id === 'bolt') { const r = this.range(u), i = this.field.i(...arg), c = r.cost.get(i); if (!c || c > def(u).move + 0.01) return []; pay(); this.say(null, 'bolt'); this.walk(u, r.path(i).slice(1), { quiet: true, how: 'bolt' }); }
    else if (id === 'leap') {
      if (!this.leapSpots(u).some(s => s[0] === arg[0] && s[1] === arg[1])) return [];
      pay(); u.brace = false; const from = [u.x, u.z]; u.x = arg[0]; u.z = arg[1]; this.look(); this.ev.push({ t: 'leap', id: u.id, from, to: [...arg], vis: [...this.s.vis], foes: this.inView().map(m => m.id) }); if (this.high(u) > 1) this.say(u.id, 'leap'); this.notice(); this.rescue(u);
    } else if (id === 'thump') { const hit = this.blast(u.x, u.z, T.thumpRadius); pay(); this.ev.push({ t: 'thump', id: u.id }); this.shatter(u.x, u.z, T.thumpRadius); this.noise(u.x, u.z); for (const m of hit) this.harm(m, p.dmg, u, { stun: true }); if (u.bonus) this.spend(u, 0); }
    else if (id === 'after') { if (!this.powerTargets(u, id).includes(arg)) return []; pay(); arg.ap = Math.min(2, arg.ap + 1); arg.ow = false; this.ev.push({ t: 'status', id: arg.id, by: u.id, what: 'after' }); this.say(u.id, 'after'); }
    else if (id === 'barrier') {
      const cells = this.barrierTiles(u, arg[0], arg[1]); if (!cells.length || dist(u, { x: arg[0], z: arg[1] }) > p.range) return [];
      pay(); for (const [x, z] of cells) { const i = this.field.i(x, z); this.s.f.block[i] = 1.4; this.s.f.stand[i] = -1; } this.s.barriers.push({ cells, turns: T.barrierTurns }); this.look(); this.ev.push({ t: 'barrier', by: u.id, cells, vis: [...this.s.vis] });
    } else if (id === 'frag') {
      if (dist(u, { x: arg[0], z: arg[1] }) > p.range) return [];
      const hit = this.blast(arg[0], arg[1], T.fragRadius, true); pay(); this.ev.push({ t: 'frag', id: u.id, x: arg[0], z: arg[1] }); this.noise(...arg); this.shatter(arg[0], arg[1], T.fragRadius);
      for (const m of hit) this.harm(m, p.dmg, u, { pierce: true });
    } else if (id === 'patch') { if (!this.powerTargets(u, id).includes(arg)) return []; pay(); const was = arg.state; arg.state = 'ok'; arg.steady = false; arg.hp = Math.min(arg.max, arg.hp + (was === 'down' ? 3 : p.heal)); if (was === 'down') arg.ap = 0; this.look(); this.ev.push({ t: 'heal', id: arg.id, by: u.id, hp: arg.hp, up: was === 'down', vis: [...this.s.vis] }); if (was === 'down') this.say(arg.id, 'back_up'); }
    else if (id === 'arc') { if (!this.powerTargets(u, id).includes(arg)) return []; const hit = this.arcChain(arg); pay(); this.ev.push({ t: 'arc', id: u.id, ids: hit.map(m => m.id) }); this.noise(u.x, u.z); for (const m of hit) this.harm(m, p.dmg, u, { stun: true, pierce: true }); }
    this.after(u); return this.done();
  }
  after() { this.look(); if (this.s.side === 'squad') this.notice(); this.check(); }

  // ---- turns ----
  endTurn() {
    if (this.s.over || this.s.side !== 'squad') return [];
    this.s.side = 'moth'; this.ev.push({ t: 'turn', side: 'moth', turn: this.s.turn });
    for (const u of this.squad) if (u.state === 'down' && !u.steady) { u.bleed--; if (u.bleed <= 0) { u.state = 'dead'; this.ev.push({ t: 'dead', id: u.id, bled: true }); const f = this.up[0]; if (f) this.say(f.id, 'mate_dead'); this.check(); } else this.ev.push({ t: 'bleed', id: u.id, left: u.bleed }); }
    if (!this.s.over) mothTurn(this);
    if (!this.s.over) this.hatch();
    if (!this.s.over) {
      this.s.side = 'squad'; this.s.turn++;
      for (const b of this.s.barriers) if (--b.turns <= 0) { for (const [x, z] of b.cells) { const i = this.field.i(x, z); this.s.f.block[i] = 0; this.s.f.stand[i] = 0; } this.ev.push({ t: 'barrierEnd', cells: b.cells }); }
      this.s.barriers = this.s.barriers.filter(b => b.turns > 0);
      for (const u of this.squad) { u.ow = u.brace = u.red = u.bonus = false; if (u.state === 'ok') u.ap = 2; for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--; }
      this.look(); this.ev.push({ t: 'vis', vis: [...this.s.vis] }); this.notice();
      this.ev.push({ t: 'turn', side: 'squad', turn: this.s.turn });
    }
    return this.done();
  }
  hatch() {
    const nest = this.moths.find(m => m.kind === 'clutch'); if (!nest || !nest.awake) return;
    if (--this.s.nest > 0) return; this.s.nest = T.nestEvery;
    if (this.moths.filter(m => m.hatched).length >= T.nestLimit) return;
    const at = this.free(nest.x, nest.z + 2); if (!at) return;
    const g = this.add({ side: 'moth', kind: 'grub', x: at[0], z: at[1], pod: 98, awake: true, hatched: true }); this.ev.push({ t: 'spawn', id: g.id, x: g.x, z: g.z, seen: this.visible(g) }); if (this.visible(g)) this.say(null, 'hatch');
  }
  check() {
    if (this.s.over) return;
    if (!this.moths.length) { this.s.over = 'win'; for (const u of this.squad) if (u.state === 'down') u.steady = true; this.s.stats.saved += this.civs.length; }
    else if (!this.up.length) { this.s.over = 'lose'; for (const u of this.squad) if (u.state === 'down') u.state = 'dead'; }
    if (this.s.over) this.ev.push({ t: 'over', win: this.s.over === 'win' });
  }
}
