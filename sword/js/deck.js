// Rae's ship between runs, The Carrot (ship.js draws it). She walks about the deck; the rabbits she has
// saved hop about; walking to the wheel at the point sets sail on a new run.
//
// Along the deck are places for buildings (shipyard.js says what each needs and sells). A place with no
// building is a roped-off plot with a sign: a padlock until its blueprint turns up on the Notice Board,
// then the building's picture and how many rabbits it needs. Stand on the plot and free rabbits hop over
// one by one and vanish into it; when the last is in, the building pops up and they come out to work
// there. Step up to a building's counter to shop. These are methods of Game (game.js).
import * as THREE from 'three';
import { save, addCarrots, store } from './save.js';
import { makeRabbit, loadRabbits } from './rabbits.js';
import { PLACES, ORDER, DRINKS, TRINKETS, TOYS, UPGRADES, MAX_LEVEL, PATCH, isBuilt, hasBlueprint, freeRabbits, addToPlot, inPlot, takeBack, newBlueprints, markSeen, growPatch, buyDrink, buyTrinket, equip, buyToy, level, upCost, allBuilt, forSale, drinks, drinkSlots, worn } from './shipyard.js';
import { makeBuilding, loadBuildings, makeBoard, makePatch, makePlot, makeSign, makeStars } from './buildings.js';

const wrap = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CONFETTI = [0xff5a7a, 0xffd23f, 0x5fd6c9, 0x7fb4ff, 0xb58cff];

// where each place is: x across the deck, and how far along the ship (0 the leafy back, 1 the point);
// and its half width and half depth. Buildings face the point (+z). They take turns left and right down
// the ship, in from the rail, so there's deck all round each for the rabbits who work there and a
// winding path down the middle to the wheel.
const LAYOUT = { board: [2.0, 0.15], bar: [-1.7, 0.27], trinket: [1.7, 0.4], workshop: [-1.5, 0.53], patch: [1.3, 0.66] };
const SIZE = { board: [0.8, 0.2], bar: [1.25, 1], trinket: [1.15, 1], workshop: [1.2, 1], patch: [1.05, 0.85] };
const SHOP = { board: 1, bar: 1, trinket: 1, workshop: 1 };   // stepping up to these opens a panel

export const deck = {
  // ------------------------------------------------------------ arriving on the ship
  goShip(opts = this.runOpts || {}) {
    this.runOpts = opts;
    this.floorNum = 0; this.owned = []; this.temp = null; this.clock = 0; this.pool = []; this.metBosses = []; this.drinks = []; this.drink = null; this.trinkets = [];
    this.p = this.freshRae(); this.tally = { rooms: 0, floors: 0 }; this.god = !!opts.god;
    this.recompute(true); this.p.hp = this.S.maxHp;
    this.hud.mode('ship'); this.hud.carrots(save.carrots); this.shipPill();
    this.shape = [this.VW, this.VH];
    const room = { type: 'ship', gx: 0, gy: 0, W: Math.max(this.VW, 10.4), H: this.VH + 13, doors: {}, cleared: true, seen: true, visited: true, blocks: [], ponds: [], pedestals: [], pickups: [] };
    this.floor = { rooms: new Map([['0,0', room]]), start: room, boss: room };
    this.state = 'play'; this.trans = null;
    this.enterRoom(room, null);
    const s = this.ship, p = this.p; p.x = 0; p.z = s.z0 + 2.3; p.angle = 0; this.snapCam = true;
    for (const c of this.carriers) { c.x = p.x; c.z = p.z; }
    s.stuff = new THREE.Group(); this.actors.add(s.stuff);   // everything on deck that sails off with it
    s.places = ORDER.map(id => {
      const [x, t] = LAYOUT[id], [w, d] = SIZE[id], z = s.z0 + (s.z1 - s.z0) * t;
      return { id, x, z, w, d, fz: z + d + 0.55, armed: true, inT: 0, staff: [], waiting: [] };
    });
    s.bunnies = [];
    for (const P of s.places) this.dressPlace(P);
    const grown = growPatch(); this.patchShow();
    this.hud.banner('The Carrot', 'Walk to the wheel to set sail', 2.6, false, 'map');
    const fresh = newBlueprints();
    if (fresh.length) { this.hud.banner('New blueprint!', fresh.map(id => PLACES[id].name).join(', ') + ': see the Notice Board', 3, true, 'blueprint'); this.later(0.5, () => this.fx.sfx.synergy()); }
    if (grown) this.hud.banner('Carrot Patch', grown + ' carrots ready to pick', 2, false, 'sprout');
    loadRabbits().then(() => { if (this.ship === s) this.deckRabbits(); });
    if (ORDER.some(id => isBuilt(id) && id !== 'board' && id !== 'patch')) loadBuildings().then(() => { if (this.ship === s) for (const P of s.places) if (P.inner && P.inner.userData.stand) this.dressPlace(P); });
  },
  shipPill() { const free = freeRabbits().length, all = save.rescued.length; this.hud.rabbits(all > free ? free + '/' + all : all); this.hud.gear(worn(), drinks()); },

  // what stands on a place: its building, or a plot with a sign
  dressPlace(P) {
    const s = this.ship;
    if (P.m) s.stuff.remove(P.m);
    for (const r of P.staff.concat(P.waiting || [])) s.stuff.remove(r.m);
    P.staff = []; P.waiting = [];
    const g = P.m = new THREE.Group(); g.position.set(P.x, 0, P.z); s.stuff.add(g);
    P.built = isBuilt(P.id);
    P.solid = P.built && P.id !== 'patch';
    if (P.id === 'board') { P.inner = makeBoard(); g.add(P.inner); P.inner.userData.bang.visible = newBlueprints().length > 0; }
    else if (P.built && P.id === 'patch') { P.inner = makePatch(level('patch')); g.add(P.inner); P.inner.userData.setCarrots(save.patch.n); }
    else if (P.built) { P.inner = makeBuilding(P.id); g.add(P.inner); }
    else {
      P.inner = makePlot(P.w, P.d); g.add(P.inner);
      P.sign = makeSign('padlock', ''); P.sign.position.y = 1.2; g.add(P.sign);
      this.signFor(P);
      // the rabbits already in a part-built plot: they sit on it and wait for the rest
      (save.progress[P.id] || []).forEach((idx, i) => {
        const r = save.rescued[idx]; if (!r) return;
        const m = makeRabbit(r), q = this.plotSlot(P, i); m.position.set(q.x, 0, q.z); s.stuff.add(m);
        P.waiting.push({ m, idx, x: q.x, z: q.z, t: Math.random() * 5, face: 0 });
      });
    }
    // an upgraded building: a gold star over it for each level past the first
    P.stars = null;
    if (P.built && level(P.id) > 1) {
      const top = new THREE.Box3().setFromObject(P.inner).max.y;
      P.stars = makeStars(level(P.id) - 1); P.stars.position.y = Math.max(0.9, isFinite(top) ? top + 0.35 : 2.2); g.add(P.stars);
    }
    if (P.waiting.some(r => r.m.userData.stand)) loadRabbits().then(() => { if (this.ship === s && P.waiting.some(r => r.m.userData.stand)) this.dressPlace(P); });
    if (P.built && P.id !== 'board') {   // the rabbits who work here: by the counter, then round the outer side
      // (only spots with room on deck: by the counter, round the outer side, then the inner side)
      const out = Math.sign(P.x) || 1, spots = [[-(P.w - 0.3), P.d + 0.2], [P.w - 0.3, P.d + 0.2], [out * (P.w + 0.4), 0.35], [out * (P.w + 0.4), -0.45], [-out * (P.w + 0.4), 0.35], [-(P.w + 0.2), P.d + 0.6], [P.w + 0.2, P.d + 0.6]]
        .filter(([dx, dz]) => Math.abs(P.x + dx) < s.width(P.z + dz) - 0.45);
      (save.built[P.id] || []).forEach((idx, i) => {
        const r = save.rescued[idx]; if (!r || !spots[i]) return;
        const m = makeRabbit(r), [dx, dz] = spots[i]; m.position.set(P.x + dx, 0, P.z + dz); s.stuff.add(m);
        P.staff.push({ m, idx, x: P.x + dx, z: P.z + dz, t: Math.random() * 5, face: 0 });
      });
      if (P.staff.some(r => r.m.userData.stand)) loadRabbits().then(() => { if (this.ship === s && P.staff.some(r => r.m.userData.stand)) this.dressPlace(P); });
    }
  },
  // where the i-th rabbit sits in a plot: the corners, clear of the sign
  plotSlot(P, i) {
    const k = [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.45], [0.55, 0.45]][i % 4];
    return { x: P.x + k[0] * P.w, z: P.z + k[1] * P.d };
  },
  signFor(P) {
    if (!P.sign) return;
    const pl = PLACES[P.id], job = P.job;
    if (!hasBlueprint(P.id)) P.sign.userData.set('padlock', '');
    else P.sign.userData.set(pl.icon, inPlot(P.id) + '/' + pl.cost);
  },
  // not enough free rabbits for place P: the ones waiting in other half-finished places hop out to help
  // (js/shipyard.js takeBack). They join the free rabbits on deck, and P's call brings them over.
  recall(P, n) {
    const s = this.ship, from = new Set();
    const moved = takeBack(P.id, n, id => { const Q = s.places.find(q => q.id === id); return !Q || !Q.job; });
    for (const { from: id, idx } of moved) {
      const Q = s.places.find(q => q.id === id); from.add(id);
      const w = Q ? Q.waiting.findIndex(r => r.idx === idx) : -1;
      let m, x, z;
      if (w >= 0) { ({ m, x, z } = Q.waiting[w]); Q.waiting.splice(w, 1); }
      else {   // (an upgrade part way: they were inside the building) out of its door
        m = makeRabbit(save.rescued[idx]); x = Q ? Q.x + (Math.random() - 0.5) * 0.6 : 0; z = Q ? (Q.fz ?? Q.z) + 0.3 : 0;
        m.position.set(x, 0, z); s.stuff.add(m);
      }
      if (m.userData.body) m.userData.body.position.y = 0;
      this.fx.puff(x, 0.3, z, 8, [0xffffff, 0xfff1a8], 1.5, 0.06);
      s.bunnies.push({ m, idx, x, z, tx: x, tz: z, wait: 0, t: Math.random() * 5, face: m.rotation.y });
    }
    for (const id of from) { const Q = s.places.find(q => q.id === id); if (Q) this.signFor(Q); }
    if (moved.length) this.shipPill();
    return [...from].map(id => PLACES[id].name);
  },
  patchShow() { const P = this.ship.places.find(q => q.id === 'patch'); if (P && P.built) P.inner.userData.setCarrots(save.patch.n); },

  // the free rabbits (the newest 16), hopping about on deck
  deckRabbits() {
    const s = this.ship;
    for (const b of s.bunnies) s.stuff.remove(b.m);
    s.bunnies = [];
    for (const idx of freeRabbits().slice(0, 16)) {
      const m = makeRabbit(save.rescued[idx]), q = this.deckSpot(); m.position.set(q.x, 0, q.z); m.rotation.y = Math.random() * 6; s.stuff.add(m);
      s.bunnies.push({ m, idx, x: q.x, z: q.z, tx: q.x, tz: q.z, wait: Math.random() * 2, t: Math.random() * 5, face: m.rotation.y });
    }
  },
  // somewhere on deck clear of the buildings and plots and the wheel
  deckSpot() {
    const s = this.ship;
    for (let i = 0; i < 40; i++) {
      const z = s.z0 + 2.4 + Math.random() * (s.z1 - s.z0 - 5.2), w = s.width(z) - 0.5; if (w <= 0) continue;
      const x = (Math.random() * 2 - 1) * w;
      if (Math.hypot(x - s.wheel.x, z - s.wheel.z) < 1) continue;
      if ((s.places || []).some(P => Math.abs(x - P.x) < P.w + 0.4 && z > P.z - P.d - 0.4 && z < P.fz + 0.6)) continue;
      return { x, z };
    }
    return { x: 0, z: s.z0 + 3 };
  },
  // Rae can't walk through a building
  collideDeck(p) {
    for (const P of this.ship.places || []) {
      if (!P.solid) continue;
      const nx = clamp(p.x, P.x - P.w, P.x + P.w), nz = clamp(p.z, P.z - P.d, P.z + P.d), dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
      if (d >= p.r) continue;
      if (d > 1e-6) { p.x += dx / d * (p.r - d); p.z += dz / d * (p.r - d); }
      else { const ox = P.w - Math.abs(p.x - P.x), oz = P.d - Math.abs(p.z - P.z); if (ox < oz) p.x = P.x + Math.sign(p.x - P.x || 1) * (P.w + p.r); else p.z = P.z + Math.sign(p.z - P.z || 1) * (P.d + p.r); }
    }
  },

  // ------------------------------------------------------------ setting sail
  setSail() {
    if (this.trans) return;
    if (this.ship.sailing) return;
    this.ship.sailing = true; this.ship.sailT = 0; this.fx.sfx.pickup(); this.hud.banner('Set sail!', 'Off to find the frogs', 1.6, false, 'map');
  },
  // the wheel spins, then the ship (Rae and everything on deck) speeds off down the pond and out of
  // sight, leaving a wake; then the run begins
  sailAway(dt) {
    const s = this.ship, p = this.p, fx = this.fx; s.sailT += dt;
    const t = Math.max(0, s.sailT - 0.6), v = Math.min(14, t * t * 7 + t * 2), dz = v * dt;
    s.off += dz; s.vessel.position.z = s.off; s.stuff.position.z = s.off; p.z += dz; p.angle = 0; p.moveSpeed = 0;
    this.carriers[0].x = p.x; this.carriers[0].z = p.z;
    s.wg.rotation.z += dt * 9;
    if (v > 0.5) {   // the wake: foam rings behind and spray off the sides
      s.wakeT = (s.wakeT || 0) - dt;
      if (s.wakeT <= 0) { s.wakeT = 0.08; fx.ring((Math.random() - 0.5) * 2, s.z0 + s.off - 0.2, 0.8 + Math.random() * 0.6, 0xffffff, 0.6, -0.42); const zz = s.z1 + s.off - 1 - Math.random() * 3; for (const sx of [-1, 1]) fx.puff(sx * (s.width(zz - s.off) + 0.2), -0.2, zz, 3, [0xffffff, 0xdff6ff], 2, 0.08); }
    }
    if (s.off > this.H + 4 && !this.trans) { this.trans = { t: 0, dir: 'run' }; this.hud.fade(true); this.fx.sfx.door(); }
  },

  // ------------------------------------------------------------ every frame on deck
  updateShip(dt) {
    const s = this.ship, p = this.p, fx = this.fx;
    s.wt.offset.x += dt * 0.01; s.wt.offset.y -= dt * 0.025;   // the pond drifts past
    s.pads.forEach((m, i) => { m.position.y = -0.43 + Math.sin(this.clock * 1.3 + i) * 0.015; m.position.z += dt * 0.15; if (m.position.z > s.z1 + 3) m.position.z = s.z0 - 3; });
    s.sign.position.y = 1.75 + Math.sin(this.clock * 3) * 0.08;
    s.wg.rotation.z += dt * (s.sailing ? 9 : 0.3 * Math.sin(this.clock * 0.7));
    if (s.sailing) return;
    if (Math.hypot(p.x - s.wheel.x, p.z - s.wheel.z) < 0.55 + p.r) this.setSail();
    for (const P of s.places) this.updatePlace(P, dt);
    // the free rabbits: hop to a spot, sit a while, hop somewhere else; out of Rae's way. Called to a plot: hop over and in.
    for (let i = s.bunnies.length - 1; i >= 0; i--) {
      const b = s.bunnies[i]; b.t += dt; b.wait -= dt;
      if (b.job) { b.tx = b.gx; b.tz = b.gz; b.wait = 0; }
      else {
        const near = Math.hypot(b.x - p.x, b.z - p.z) < 0.9;
        if (near && b.wait > 0.3) b.wait = 0;
        if (b.wait <= 0 && Math.hypot(b.tx - b.x, b.tz - b.z) < 0.05) { const q = this.deckSpot(); b.tx = q.x; b.tz = q.z; }
      }
      const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
      let hop = 0;
      if (d > 0.05 && b.wait <= 0) {
        const v = Math.min(d, dt * (b.job ? 3.4 : 1.6)); b.x += dx / d * v; b.z += dz / d * v; b.face = Math.atan2(dx, dz); hop = Math.abs(Math.sin(b.t * (b.job ? 12 : 9))) * (b.job ? 0.22 : 0.14);
        if (d - v <= 0.05 && !b.job) b.wait = 1.5 + Math.random() * 4;
      } else if (Math.hypot(p.x - b.x, p.z - b.z) < 2.5) b.face = Math.atan2(p.x - b.x, p.z - b.z);   // watches Rae
      b.m.position.set(b.x, hop, b.z);
      b.m.rotation.y += wrap(b.face - b.m.rotation.y) * (1 - Math.exp(-8 * dt));
      if (b.job && d < 0.08) {   // on the plot: sits and waits for the rest, or the last one in and up it goes
        const P = b.job.place, J = b.job; s.bunnies.splice(i, 1); J.have++;
        fx.sfx.plop();
        const up = P.built;
        if (addToPlot(P.id, b.idx)) {   // (kept straight away: a plot can be filled a bit at a time)
          for (const r of P.waiting.concat([b])) { s.stuff.remove(r.m); fx.puff(r.x, 0.4, r.z, 10, [0xffffff, 0xffc2d6, 0xfff1a8], 2, 0.07); }
          P.waiting = []; this.raise(P, up);
        } else if (up) {   // an upgrade: in they go, to get to work
          s.stuff.remove(b.m); fx.puff(b.gx, 0.4, b.gz, 10, [0xffffff, 0xffc2d6, 0xfff1a8], 2, 0.07); this.shipPill();
          if (J.have === J.sent.length && !s.bunnies.some(o => !o.job)) {
            P.job = null; const need = upCost(P.id), left = need - inPlot(P.id);
            this.hud.banner(PLACES[P.id].name + ': ' + inPlot(P.id) + '/' + need, 'Save ' + left + ' more rabbit' + (left > 1 ? 's' : '') + ' for level ' + (level(P.id) + 1), 2.6, false, PLACES[P.id].icon);
          }
        } else {
          b.m.position.set(b.gx, 0, b.gz);
          P.waiting.push({ m: b.m, idx: b.idx, x: b.gx, z: b.gz, t: Math.random() * 5, face: b.face });
          fx.puff(b.gx, 0.15, b.gz, 6, [0xffffff, 0xfff1a8], 1.2, 0.05);
          this.signFor(P); P.sign.scale.set(1.6, 0.7, 1); this.shipPill();
          if (J.have === J.sent.length && !s.bunnies.some(o => !o.job)) {   // that's everyone free: the rest another time
            P.job = null; const left = PLACES[P.id].cost - inPlot(P.id);
            this.hud.banner(PLACES[P.id].name + ': ' + inPlot(P.id) + '/' + PLACES[P.id].cost, 'Save ' + left + ' more rabbit' + (left > 1 ? 's' : '') + ' to finish it', 2.6, false, PLACES[P.id].icon);
          }
        }
      }
    }
    // the rabbits at work: bob about and watch Rae go by
    for (const P of s.places) for (const r of P.staff.concat(P.waiting)) {
      r.t += dt;
      const look = Math.hypot(p.x - r.x, p.z - r.z) < 2.6 ? Math.atan2(p.x - r.x, p.z - r.z) : 0;
      r.m.rotation.y += wrap(look - r.m.rotation.y) * (1 - Math.exp(-5 * dt));
      r.m.userData.body.position.y = Math.max(0, Math.sin(r.t * 1.7)) ** 8 * 0.12;   // a little hop now and then
    }
  },

  updatePlace(P, dt) {
    const p = this.p, fx = this.fx, pl = PLACES[P.id];
    // a building that has just gone up: it pops in with a wobble
    if (P.pop !== undefined) {
      P.pop += dt; const k = P.pop / 0.7, e = k >= 1 ? 1 : 1 + Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.35 - (1 - k) ** 3;
      P.inner.scale.set(Math.max(0.01, e), Math.max(0.01, e * (k < 1 ? 1 + 0.15 * Math.sin(k * 9) * (1 - k) : 1)), Math.max(0.01, e));
      if (k >= 1) P.pop = undefined;
    }
    if (P.sign) { P.sign.position.y = 1.2 + Math.sin(this.clock * 2.5 + P.x) * 0.06; P.sign.scale.x += (1.3 - P.sign.scale.x) * (1 - Math.exp(-8 * dt)); P.sign.scale.y += (0.57 - P.sign.scale.y) * (1 - Math.exp(-8 * dt)); }
    if (P.stars) { P.stars.rotation.y += dt * 1.2; P.stars.children.forEach((m, i) => { m.position.y = Math.sin(this.clock * 2.5 + i) * 0.06; }); }
    if (P.job && P.job.up) this.sendRabbits(P, dt);
    if (P.id === 'board' && P.inner.userData.bang.visible) P.inner.userData.bang.position.y = 2.35 + Math.abs(Math.sin(this.clock * 4)) * 0.15;
    // where she has to stand: at a shop, in front of its counter; on a plot or the patch, on it
    const front = SHOP[P.id] && P.built;
    const inside = front ? Math.hypot(p.x - P.x, p.z - P.fz) < 0.7 : Math.abs(p.x - P.x) < P.w + 0.1 && Math.abs(p.z - P.z) < P.d + 0.1;
    if (!inside) { P.armed = true; P.inT = 0; return; }
    P.inT += dt;
    if (front) { if (P.armed && P.inT > 0.3) { P.armed = false; this.openShop(P.id); } return; }
    if (P.built) {   // the Carrot Patch: walk through it to pick what's grown
      const n = save.patch.n;
      if (n > 0) {
        save.patch.n = 0; store(); addCarrots(n); this.hud.carrots(save.carrots, true); this.patchShow();
        fx.sfx.pickup(); fx.puff(P.x, 0.4, P.z, 24, [0xff8a2a, 0x4cc35b, 0x6b4226], 3, 0.08); this.rae.kick(3);
        this.hud.banner('+' + n + ' carrots', 'Fresh from the patch', 1.6, false, 'carrots');
      }
      return;
    }
    if (!hasBlueprint(P.id)) {   // not yet: what it takes
      if (P.armed) { P.armed = false; fx.sfx.block(); this.hud.banner(pl.name + ': no blueprint', 'Goal: ' + pl.goal.text + ' (' + Math.min(pl.goal.have(), pl.goal.need) + '/' + pl.goal.need + ')', 2.4, false, 'padlock'); }
      return;
    }
    // building: call the free rabbits over, one at a time
    // (as many as she has: a plot can be part filled, and finished once she has saved more)
    if (!P.job) {
      const need = pl.cost - inPlot(P.id);
      const came = freeRabbits().length < need ? this.recall(P, need - freeRabbits().length) : [];   // (help from other half-built plots)
      const free = freeRabbits().length;
      if (!free) {
        if (P.armed) { P.armed = false; fx.sfx.block(); this.hud.banner(pl.name + ': ' + inPlot(P.id) + '/' + pl.cost + ' rabbits', 'No free rabbits. Save more from cages in the runs', 2.6, false, 'bunny'); }
        return;
      }
      P.job = { place: P, need, have: 0, sent: [], t: 0.2, x: P.x, z: P.z };
      this.hud.banner('Building the ' + pl.name, came.length ? 'Rabbits are coming over from the ' + came.join(' and the ') + '. Stay here'
        : free >= need ? 'Stay here while the rabbits hop in' : free + ' of the ' + need + ' rabbits it still needs. Stay here', 2.2, false, pl.icon);
    }
    this.sendRabbits(P, dt);
  },
  // the free rabbits hop over one at a time: onto a plot, or (an upgrade) up to the building's front
  sendRabbits(P, dt) {
    const J = P.job;
    J.t -= dt;
    if (J.t <= 0 && J.sent.length < J.need) {
      const b = this.ship.bunnies.filter(o => !o.job).sort((a, c) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(c.x - P.x, c.z - P.z))[0];
      if (b) {
        const i = inPlot(P.id) + J.sent.length, q = J.up ? { x: P.x + ((i % 3) - 1) * 0.45, z: P.fz - 0.2 } : this.plotSlot(P, i);
        b.gx = q.x; b.gz = q.z; b.job = J; J.sent.push(b.idx); J.t = 0.45; this.fx.sfx.plop();
      } else if (!J.sent.length) P.job = null;
    }
  },
  // Upgrade (from a counter or the Notice Board): the free rabbits hop over and in
  startUpgrade(id) {
    const P = this.ship.places.find(q => q.id === id), pl = PLACES[id];
    if (!P || P.job || !upCost(id)) return;
    const need = upCost(id) - inPlot(id);
    if (Math.min(freeRabbits().length, this.ship.bunnies.length) < need) this.recall(P, need - Math.min(freeRabbits().length, this.ship.bunnies.length));   // (help from other upgrades part way)
    const free = Math.min(freeRabbits().length, this.ship.bunnies.length);
    if (!free) { this.fx.sfx.block(); return; }
    this.hud.closePanel();
    P.job = { place: P, need, have: 0, sent: [], t: 0.3, up: true };
    this.hud.banner('Upgrading the ' + pl.name, free >= need ? 'Here come the rabbits' : free + ' of the ' + need + ' rabbits it needs', 2, false, pl.icon);
  },
  // the last rabbit is in: up it goes
  raise(P, up = false) {
    const fx = this.fx, pl = PLACES[P.id];
    P.job = null; P.sign = null; P.armed = false;   // (no shopping till she has stepped away and back)
    this.dressPlace(P); P.pop = 0; P.inner.scale.setScalar(0.01);
    for (const r of P.staff) { r.m.scale.setScalar(0.01); let k = 0; this.prop(null, dt => { k += dt / 0.4; r.m.scale.setScalar(Math.min(1, 0.01 + k)); return k < 1; }); }
    fx.sfx.build(); fx.puff(P.x, 1.2, P.z, 50, CONFETTI, 5, 0.1); fx.ring(P.x, P.z, 2.2, 0xfff1a8); fx.shake = Math.max(fx.shake, 0.35);
    if (up) { this.hud.banner(pl.name + ': level ' + level(P.id) + '!', UPGRADES[P.id].adds[level(P.id) - 2], 3.4, true, pl.icon); fx.sfx.synergy(); }
    else this.hud.banner(pl.name + ' built!', pl.sub, 3, true, pl.icon);
    if (!up && allBuilt()) this.hud.banner('Every building is up!', 'Now rabbits can upgrade them: see the Notice Board', 3, true, 'blueprint');
    this.shipPill();
    if (P.id === 'patch') { growPatch(); this.patchShow(); }
    else loadBuildings().then(() => { if (this.ship && P.m && P.inner.userData.stand) { const pop = P.pop; this.dressPlace(P); P.pop = pop; } });
  },

  // ------------------------------------------------------------ the shops
  openShop(id) {
    this.input.release && this.input.release();
    const done = () => { this.shipPill(); this.hud.carrots(save.carrots); };
    const money = n => save.carrots >= n;
    // the row for going up a level (once every building is up)
    const upRow = k => {
      if (!allBuilt()) return [];
      const pl = PLACES[k], lv = level(k), need = upCost(k), busy = this.ship.places.find(q => q.id === k)?.job;
      if (lv >= MAX_LEVEL) return [{ icon: pl.icon, name: pl.name + ': level ' + lv, desc: 'All the way up.', tag: 'Max level' }];
      const left = need - inPlot(k), free = freeRabbits().length;
      return [{ icon: pl.icon, name: 'Upgrade to level ' + (lv + 1), desc: UPGRADES[k].adds[lv - 1] + '.' + (inPlot(k) ? ` (${inPlot(k)} of ${need} rabbits in so far.)` : '') + (free ? '' : ' No free rabbits: save more from cages in the runs.'),
        tag: busy ? 'Rabbits on the way' : '', btn: { price: left, unit: 'bunny', label: 'Upgrade', disabled: !free || !!busy, on: () => this.startUpgrade(k) } }];
    };
    const lvl = k => level(k) > 1 ? ' (level ' + level(k) + ')' : '';
    const panel = {
      board: () => ({
        title: 'Notice Board', icon: 'noticeboard', sub: `${save.rescued.length} rabbit${save.rescued.length === 1 ? '' : 's'} saved, ${freeRabbits().length} free to build with`,
        rows: allBuilt() ? ORDER.filter(k => k !== 'board').map(k => {   // all up: upgrades
          const pl = PLACES[k], lv = level(k), need = upCost(k), left = need - inPlot(k), busy = this.ship.places.find(q => q.id === k)?.job;
          if (lv >= MAX_LEVEL) return { icon: pl.icon, name: pl.name, desc: pl.sub + '. All the way up.', tag: 'Level ' + lv };
          return { icon: pl.icon, name: pl.name, tag: busy ? 'Rabbits on the way' : 'Level ' + lv, desc: 'Level ' + (lv + 1) + ': ' + UPGRADES[k].adds[lv - 1] + '.' + (inPlot(k) ? ` (${inPlot(k)} of ${need} in so far.)` : ''),
            btn: { price: left, unit: 'bunny', label: 'Upgrade', disabled: !freeRabbits().length || !!busy, on: () => this.startUpgrade(k) } };
        }) : ORDER.filter(k => k !== 'board').map(k => {
          const pl = PLACES[k], built = isBuilt(k), bp = hasBlueprint(k);
          return { icon: bp ? pl.icon : 'padlock', name: pl.name, desc: built ? pl.sub + '. Built.' : bp ? `Blueprint ready! Stand on its plot: it needs ${pl.cost} rabbits` + (inPlot(k) ? ` (${inPlot(k)} in so far).` : '.') : `Goal: ${pl.goal.text} (${Math.min(pl.goal.have(), pl.goal.need)}/${pl.goal.need}). Then it needs ${pl.cost} rabbits.`, tag: built ? 'Built' : bp ? 'Ready' : '', dim: !bp };
        }),
        foot: allBuilt() ? 'Upgrade a building with more rabbits: they stay on to work there too. Each one goes up to level 3.' : 'Rescue rabbits from cages in the runs. The ones who help build stay on to work there. Once every building is up, more rabbits can upgrade them.',
      }),
      bar: () => ({
        title: 'Juice Bar' + lvl('bar'), icon: 'juice', sub: (drinks().length ? `Your ${drinks().map(id => DRINKS.find(d => d.id === id).name).join(' and ')} ${drinks().length > 1 ? 'are' : 'is'} waiting for your next run.` : drinkSlots() > 1 ? 'Two drinks, good for your next run.' : 'One drink, good for your next run.') + (drinks().length && drinks().length < drinkSlots() ? ' Room for one more.' : ''),
        rows: forSale(DRINKS, 'bar').map(d => ({ icon: d.id, name: d.name, desc: d.desc, tag: drinks().includes(d.id) ? 'Ready' : (d.lv || 1) > 1 ? 'New' : '', btn: drinks().length >= drinkSlots() || drinks().includes(d.id) ? null : { price: d.price, label: 'Buy', disabled: !money(d.price), on: () => { if (buyDrink(d.id)) { this.fx.sfx.pickup(); done(); } } } })).concat(upRow('bar')),
      }),
      trinket: () => ({
        title: 'Trinket Shop' + lvl('trinket'), icon: 'compass', sub: level('trinket') >= 3 ? 'Trinkets are yours to keep. Wear two at a time, on every run.' : 'Trinkets are yours to keep. Wear one at a time, on every run.',
        rows: forSale(TRINKETS, 'trinket').map(t => {
          const own = save.trinkets.includes(t.id), on = own && worn().includes(t.id);
          return { icon: t.id, name: t.name, desc: t.desc, tag: on ? 'Wearing' : !own && (t.lv || 1) > 1 ? 'New' : '', btn: own ? { label: on ? 'Take off' : 'Wear', on: () => { equip(t.id); this.fx.sfx.block(); done(); } } : { price: t.price, label: 'Buy', disabled: !money(t.price), on: () => { if (buyTrinket(t.id)) { this.fx.sfx.pickup(); done(); } } } };
        }).concat(upRow('trinket')),
      }),
      workshop: () => ({
        title: 'Toy Workshop' + lvl('workshop'), icon: 'windup', sub: 'Have a toy made and it can turn up as an item in your runs from then on.',
        rows: forSale(TOYS, 'workshop').map(t => {
          const made = save.bought.includes(t.id);
          return { icon: t.id, name: t.name, desc: t.desc, tag: made ? 'In the item pool' : (t.lv || 1) > 1 ? 'New' : '', btn: made ? null : { price: t.shop, label: 'Make', disabled: !money(t.shop), on: () => { if (buyToy(t.id)) { this.fx.sfx.synergy(); done(); } } } };
        }).concat(upRow('workshop')),
      }),
    }[id];
    if (id === 'board') { markSeen(); const B = this.ship.places.find(q => q.id === 'board'); if (B) B.inner.userData.bang.visible = false; }
    this.fx.sfx.door();
    this.hud.panel(panel);
  },
};
