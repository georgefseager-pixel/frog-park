/* Overworld engine: tile-grid movement (classic handheld-RPG style), camera, depth-sorted
 * rendering, doors and warps, NPC talk, signs, roaming critters that notice and chase you and
 * start a battle on contact, sunny ambient overlays (drifting cloud shadows, falling petals,
 * butterflies, fireflies, bees), fades.
 *
 *   SH.world.init(canvas, stage, hooks)   hooks: { say(lines, opts), battle(enemyId, info), state }
 *   SH.world.enter(mapId, x, y, dir)
 *   SH.world.update(dt) / draw()          input via SH.world.input = { dir, a, b }
 */
(function (G) {
  'use strict';
  const SH = G.SH;
  const P = SH.pal, HEX = (n) => P.HEX[P.IDX[n]];
  const T = 16;
  const STEP = 0.19;          // seconds per tile for Wren
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const BLOCK = new Set('#Tto-|LS~gYhXWwkBKFbpm'.split(''));
  const OBJ = { T: 'tree', t: 'bush', o: 'rock', '-': 'fenceH', '|': 'fenceV', L: 'lamp', S: 'sign', g: 'mushroom', Y: 'stump', h: 'hive', B: 'bed', b: 'table', p: 'plant', m: 'mailbox' };

  const W = {
    input: { dir: null, a: false, b: false },
    map: null, x: 0, y: 0, dir: 'down', move: null, walkT: 0,
    npcs: [], roamers: [], t: 0, fade: null, busy: false, W: 0, H: 0, scale: 1,
    cooldown: 0,
  };

  /* ---------------- sprites ---------------- */
  const peopleCache = {};
  const mirror = (f) => { const px = new Uint16Array(f.px.length); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) px[y * f.w + x] = f.px[y * f.w + f.w - 1 - x]; return { w: f.w, h: f.h, px }; };
  function personFrames(look) {
    if (peopleCache[look]) return peopleCache[look];
    const art = SH.peopleArt && SH.peopleArt[look];
    if (art) {
      // generated walkers: [stand, ...walk cycle] per direction; missing directions mirror or fall back
      const cv = (fs) => fs.map((f) => SH.tiles.toCanvas(f));
      const right = art.right || (art.left && art.left.map(mirror)) || art.down;
      const left = art.left || (art.right && art.right.map(mirror)) || art.down.map(mirror);
      return (peopleCache[look] = { art: true, down: cv(art.down), up: cv(art.up || art.down), right: cv(right), left: cv(left) });
    }
    const f = SH.people.build(look), out = {};
    for (const d in f) out[d] = f[d].map((fr) => SH.tiles.toCanvas(fr));
    return (peopleCache[look] = out);
  }
  // monsters on the map: the battle rigs re-rasterised small (crisp, same style as the fights)
  const MINI = { jelly: 0.3, moss: 0.3, king: 0.34 };
  const miniCache = {};
  function miniFrames(id) {
    if (miniCache[id]) return miniCache[id];
    const spr = SH.sprites[id], d = spr.def, sc = MINI[id];
    const own = SH.mapArt && SH.mapArt['critter_' + id];
    if (own) {
      // a dedicated map sprite (same design as the battle sprite, drawn for the map camera)
      const right = { w: own.w, h: own.h, px: own.px }, left = mirror(right);
      return (miniCache[id] = [{ left: SH.tiles.toCanvas(right), right: SH.tiles.toCanvas(left), w: own.w, h: own.h, own: true }]);
    }
    if (spr.image) {
      // imported art: a crisp downscale of the idle loop
      return (miniCache[id] = spr.mini(sc).map((f) => ({ left: SH.tiles.toCanvas({ w: f.w, h: f.h, px: f.px }), right: SH.tiles.toCanvas({ w: f.w, h: f.h, px: f.mx }), w: f.w, h: f.h })));
    }
    const frames = spr.anim.idle.map((k) => {
      const pose = JSON.parse(JSON.stringify(spr.POSES[k]));
      pose.root = Object.assign({}, pose.root, { sx: sc, sy: sc });
      const f = SH.rig.render(d, pose);
      // crop to content
      let x0 = f.w, y0 = f.h, x1 = 0, y1 = 0;
      for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y * f.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8Array(w * h), mx = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { px[y * w + x] = f.px[(y + y0) * f.w + x + x0]; mx[y * w + (w - 1 - x)] = px[y * w + x]; }
      return { left: SH.tiles.toCanvas({ w, h, px }), right: SH.tiles.toCanvas({ w, h, px: mx }), w, h };
    });
    return (miniCache[id] = frames);
  }

  const groundCache = {};
  // tall grass recoloured to the ground tileset's greens, so it sits in the same picture
  const tallCache = {};
  function tallTile(v, f) {
    const main = SH.ground.grassMain, k = v + ':' + f;
    if (!main) return SH.tiles.get('tall', v, f);
    if (tallCache[k]) return tallCache[k];
    const src = SH.tiles.get('tall', v, f), cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
    const x = cv.getContext('2d'); x.drawImage(src, 0, 0);
    const id = x.getImageData(0, 0, cv.width, cv.height), map = {};
    for (const [n, m] of [['forest', 0.5], ['leaf', 0.64], ['grass', 0.8], ['lime', 0.95], ['mint', 1.08]]) map[P.RGB[P.IDX[n]].join()] = main.map((c, i) => Math.min(255, c * m * (i === 2 ? 1.05 : 1)));
    for (let i = 0; i < id.data.length; i += 4) { const t = map[id.data[i] + ',' + id.data[i + 1] + ',' + id.data[i + 2]]; if (t) { id.data[i] = t[0]; id.data[i + 1] = t[1]; id.data[i + 2] = t[2]; } }
    x.putImageData(id, 0, 0);
    return (tallCache[k] = cv);
  }
  const artCache = {};
  function artCanvas(id) {
    if (artCache[id] !== undefined) return artCache[id];
    const a = SH.mapArt && SH.mapArt[id];
    return (artCache[id] = a ? { img: SH.tiles.toCanvas(a), w: a.w, h: a.h, cx: a.cx } : null);
  }

  /* ---------------- map queries ---------------- */
  const tileAt = (x, y) => (W.map && W.map.rows[y] && W.map.rows[y][x]) || '#';
  function buildingAt(x, y) {
    for (const b of W.map.buildings || []) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b;
    return null;
  }
  function npcAt(x, y) { return W.npcs.find((n) => n.x === x && n.y === y || (n.move && n.move.tx === x && n.move.ty === y)); }
  function roamerAt(x, y) { return W.roamers.find((r) => !r.gone && (r.x === x && r.y === y || (r.move && r.move.tx === x && r.move.ty === y))); }
  function bossBlocks(x, y) { const b = W.boss; return b && !b.gone && Math.abs(x - b.x) <= 1 && y >= b.y - 1 && y <= b.y; }
  function walkable(x, y, forNpc) {
    if (x < 0 || y < 0 || y >= W.map.rows.length || x >= W.map.rows[0].length) return false;
    if (BLOCK.has(tileAt(x, y))) return false;
    const b = buildingAt(x, y);
    if (b && !(y === b.y + b.h - 1 && x === b.x + b.door && !forNpc)) return false;
    if (bossBlocks(x, y)) return false;
    if (forNpc && (x === W.x && y === W.y)) return false;
    return true;
  }

  /* ---------------- enter / leave ---------------- */
  W.enter = function (id, x, y, dir) {
    const m = SH.maps.get(id);
    W.map = m; W.x = x; W.y = y; W.dir = dir || 'down'; W.move = null;
    W.groundCv = groundCache[id] || (groundCache[id] = SH.ground.bake(m));
    W.busy = false;   // a fresh map is never mid-encounter (e.g. waking at the inn after a loss)
    W.approach = null;
    W.npcs = (m.npcs || []).map((n) => Object.assign({ hx: n.x, hy: n.y, t: Math.random() * 2, move: null }, n));
    const S = W.hooks.state;
    // whoever minds a gate stands still on it, and steps aside (and potters about) once it is open
    for (const g of W.npcs) {
      if (!g.aside) continue;
      if (S[g.open]()) { [g.x, g.y, g.dir] = g.aside; g.hx = g.x; g.hy = g.y; } else g.wander = 0;
    }
    W.roamers = [];
    let k = 0;
    const extra = S.extraRoamers ? S.extraRoamers(m.id) : [];
    for (const spec of [...(m.roamers || []), ...extra]) for (let i = 0; i < spec.n; i++) W.roamers.push(spawnRoamer(spec.enemy, k++));
    W.boss = m.boss && !S.flag(m.boss.flag) ? Object.assign({ gone: false }, m.boss) : null;
    W.lights = [];
    m.rows.forEach((r, yy) => [...r].forEach((c, xx) => { if (c === 'F') W.lights.push([xx * T + 8, yy * T + 10, 30]); }));
    W.setFollower(S.follower ? S.follower() : null);
    W.hooks.entered && W.hooks.entered(m);
  };

  function spawnRoamer(enemy, k) {
    // pick a deterministic-ish drift tile far from the entrance
    const cells = [];
    W.map.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '"' && Math.abs(x - W.x) + Math.abs(y - W.y) > 7) cells.push([x, y]); }));
    const pick = cells.length ? cells[Math.floor(Math.random() * cells.length)] : [W.x + 6, W.y + 6];
    return { enemy, x: pick[0], y: pick[1], hx: pick[0], hy: pick[1], dir: 'left', move: null, t: Math.random() * 2, state: 'wander', notice: 0, gone: false, id: W.map.id + ':' + k };
  }

  /* ---------------- movement ---------------- */
  function tryStep(dir) {
    W.dir = dir;
    const [dx, dy] = DIRS[dir];
    const nx = W.x + dx, ny = W.y + dy;
    // walking into a roaming monster starts the fight
    const r = roamerAt(nx, ny);
    if (r) { encounter(r); return; }
    // warps at the map edge (and the north gate)
    const wp = (W.map.warps || []).find((w) => w.x === nx && w.y === ny);
    if (wp && wp.gate && !W.hooks.state[wp.gate]()) {
      const g = wp.by && W.npcs.find((n) => n.id === wp.by);
      if (g) { W.hooks.say(g.talk(W.hooks.state), { name: W.hooks.state.npcName(g) }); return; }
      W.hooks.say(['The beekeeper is blocking the path up the hill.']); return;
    }
    // until the lab scene is over, the village is the whole world
    if (wp && W.hooks.state.canLeave && !W.hooks.state.canLeave() && !SH.maps.get(wp.to).interior && wp.to !== 'town') { W.hooks.say(W.hooks.state.leaveLine(), { name: W.hooks.state.player() }); return; }
    if (!walkable(nx, ny)) {
      const b = buildingAt(nx, ny);
      if (b && b.latched && ny === b.y + b.h - 1 && nx === b.x + b.door) W.hooks.say(typeof b.latched === 'function' ? b.latched(W.hooks.state) : ['The door is locked.', 'Someone inside is snoring very, very softly.']);
      return;
    }
    if (npcAt(nx, ny)) return;
    W.move = { fx: W.x, fy: W.y, tx: nx, ty: ny, t: 0 };
    // a named friend trots one step behind
    const f = W.follower;
    // (on the same tile right after a door, it simply stays put and is one step behind)
    if (f && (f.x !== W.x || f.y !== W.y)) { f.move = { fx: f.x, fy: f.y, tx: W.x, ty: W.y, t: 0 }; f.dir = W.x < f.x ? 'left' : W.x > f.x ? 'right' : f.dir; }
  }

  /* the follower: a bound critter that walks one tile behind */
  W.setFollower = function (id) {
    if (!id) { W.follower = null; return; }
    const [dx, dy] = DIRS[W.dir];
    let x = W.x - dx, y = W.y - dy;
    if (!W.map || !walkable(x, y, true) || npcAt(x, y)) { x = W.x; y = W.y; }
    W.follower = { id, x, y, dir: W.dir === 'left' ? 'left' : 'right', move: null };
  };

  function arrive() {
    const wp = (W.map.warps || []).find((w) => w.x === W.x && w.y === W.y);
    const b = buildingAt(W.x, W.y);
    if (b && b.to) { const dest = SH.maps.get(b.to); const exit = dest.warps[0]; warpTo(b.to, exit.x, exit.y - 1, 'up'); return; }
    if (wp) { warpTo(wp.to, wp.tx, wp.ty, wp.dir); return; }
    if (spotted()) return;
    if (W.hooks.onStep) W.hooks.onStep(W.x, W.y);   // story triggers (the rival)
  }

  /* ---------------- scripting: people who come and go, scripted walks, a jolt ---------------- */
  W.addNpc = function (n) { const m = Object.assign({ hx: n.x, hy: n.y, t: 0, move: null }, n); W.npcs.push(m); return m; };
  W.removeNpc = function (id) { const i = W.npcs.findIndex((n) => n.id === id); if (i >= 0) W.npcs.splice(i, 1); };
  // walk n through waypoints (each reached x first, then y), then done()
  W.npcWalk = function (n, pts, speed, done) { n.walk = { pts: pts.slice(), done }; if (speed) n.speed = speed; };
  function walkStep(n) {
    const wk = n.walk, p = wk.pts[0];
    if (!p) { n.walk = null; if (wk.done) wk.done(n); return; }
    if (n.x === p[0] && n.y === p[1]) { wk.pts.shift(); return walkStep(n); }
    const sx = Math.sign(p[0] - n.x), sy = sx ? 0 : Math.sign(p[1] - n.y);
    n.dir = sx > 0 ? 'right' : sx < 0 ? 'left' : sy > 0 ? 'down' : 'up';
    n.move = { fx: n.x, fy: n.y, tx: n.x + sx, ty: n.y + sy, t: 0 };
  }
  W.jolt = function (dur) { W.shakeT = dur || 0.3; };

  /* ---------------- the Nameless: they watch a line in front of them, like any good rival ----------------
   * Step into a Nameless one's line of sight (up to n.sight tiles, until something solid is in the
   * way) and a ! pops up over them; they walk up to you and the challenge begins (W.hooks.nameless). */
  const unnamed = (n) => n.nameless && !W.hooks.state.namelessName(n.id);
  function spotted() {
    if (W.busy || W.approach) return false;
    for (const n of W.npcs) {
      if (!unnamed(n) || n.move) continue;
      const [dx, dy] = DIRS[n.dir];
      for (let k = 1; k <= (n.nameless.sight || 4); k++) {
        const x = n.x + dx * k, y = n.y + dy * k;
        if (x === W.x && y === W.y) { challenge(n); return true; }
        if (BLOCK.has(tileAt(x, y)) || npcAt(x, y) || buildingAt(x, y)) break;
      }
    }
    return false;
  }
  function challenge(n) {
    W.busy = true; W.input.dir = null;
    n.alert = 0.9; n.wander = 0;
    W.approach = n;
    W.hooks.sfx && W.hooks.sfx('notice');
  }
  function approachStep(dt) {
    const n = W.approach;
    if (n.alert > 0) { n.alert -= dt; return; }
    if (n.move || W.move) return;
    const dx = W.x - n.x, dy = W.y - n.y;
    if (Math.abs(dx) + Math.abs(dy) <= 1) {
      n.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      W.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir];
      W.approach = null;
      if (n.onReach) { const f = n.onReach; n.onReach = null; f(n); } else W.hooks.nameless(n);
      return;
    }
    const sx = Math.sign(dx), sy = dx ? 0 : Math.sign(dy);
    n.dir = sx > 0 ? 'right' : sx < 0 ? 'left' : sy > 0 ? 'down' : 'up';
    n.move = { fx: n.x, fy: n.y, tx: n.x + sx, ty: n.y + sy, t: 0 };
  }

  function warpTo(id, x, y, dir) {
    W.busy = true;
    W.hooks.sfx && W.hooks.sfx('door');
    W.fade = { t: 0, dur: 0.22, out: true, done: () => {
      W.enter(id, x, y, dir);
      W.fade = { t: 0, dur: 0.22, out: false, done: () => { W.busy = false; } };
    } };
  }

  function encounter(r) {
    if (W.busy || W.cooldown > 0) return;
    W.busy = true; r.notice = 0;
    W.hooks.battle(r.enemy, { roamer: r.id, theme: W.map.theme });
  }
  // after a battle: the beaten roamer is gone; brief grace so nothing pounces immediately
  W.resolveEncounter = function (roamerId, won) {
    const r = W.roamers.find((q) => q.id === roamerId);
    if (r && won) r.gone = true;
    if (r && !won) { r.x = r.hx; r.y = r.hy; r.state = 'wander'; }
    // anything else that was closing in backs off to its own drift and calms down
    for (const q of W.roamers) {
      if (q.gone || q === r) continue;
      if (Math.abs(q.x - W.x) + Math.abs(q.y - W.y) <= 5) { q.x = q.hx; q.y = q.hy; q.move = null; }
      q.state = 'wander'; q.notice = 0;
    }
    W.cooldown = 3.0; W.busy = false; W.move = null;
  };

  function facing() { const [dx, dy] = DIRS[W.dir]; return [W.x + dx, W.y + dy]; }

  function interact() {
    let [fx, fy] = facing();
    // talk across a shop counter, as in any good inn
    if (tileAt(fx, fy) === 'k') { const [dx, dy] = DIRS[W.dir]; if (npcAt(fx + dx, fy + dy)) { fx += dx; fy += dy; } }
    const n = npcAt(fx, fy);
    if (n) {
      n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[W.dir];
      if (n.inn) { W.hooks.inn(n); return; }
      if (unnamed(n)) { challenge(n); n.alert = 0.4; return; }
      if (W.hooks.npcTalk && W.hooks.npcTalk(n)) return;   // someone who has lost their name
      const lines = typeof n.talk === 'function' ? n.talk(W.hooks.state) : n.talk;
      W.hooks.say(lines, { name: W.hooks.state.npcName ? W.hooks.state.npcName(n) : n.name });
      return;
    }
    if (W.boss && !W.boss.gone && bossBlocks(fx, fy)) {
      W.hooks.say(W.boss.talk, { name: '???', then: () => { W.busy = true; W.hooks.battle(W.boss.enemy, { boss: W.boss.flag, theme: W.map.theme }); } });
      return;
    }
    let sign = W.map.signs && W.map.signs[fx + ',' + fy];
    if (typeof sign === 'function') sign = sign(W.hooks.state);
    if (sign) { W.hooks.say(sign); return; }
    const b = buildingAt(fx, fy);
    if (b && b.latched) W.hooks.say(typeof b.latched === 'function' ? b.latched(W.hooks.state) : ['The door is locked. A sign says: NAPPING. DO NOT KNOCK.']);
  }

  /* ---------------- update ---------------- */
  W.update = function (dt) {
    W.t += dt;
    if (W.cooldown > 0) W.cooldown -= dt;
    if (W.shakeT > 0) W.shakeT -= dt;
    if (W.alert > 0) W.alert -= dt;
    if (W.fade) { W.fade.t += dt; if (W.fade.t >= W.fade.dur) { const d = W.fade.done; W.fade = null; d && d(); } }
    const inp = W.input;
    const blocked = W.busy || W.hooks.talking();
    // Wren
    if (W.move) {
      W.move.t += dt / STEP;
      W.walkT += dt;
      if (W.move.t >= 1) { W.x = W.move.tx; W.y = W.move.ty; W.move = null; arrive(); if (!W.busy && inp.dir && !blocked) tryStep(inp.dir); }
    } else if (!blocked) {
      if (inp.a) { inp.a = false; interact(); }
      else if (inp.dir) tryStep(inp.dir);
    } else inp.a = false;
    const f = W.follower;
    if (f && f.move) { f.move.t += dt / STEP; if (f.move.t >= 1) { f.x = f.move.tx; f.y = f.move.ty; f.move = null; } }
    if (W.approach) approachStep(dt);
    // villagers potter about
    for (const n of W.npcs) {
      if (n.move) { n.move.t += dt / (n.speed || 0.3); if (n.move.t >= 1) { n.x = n.move.tx; n.y = n.move.ty; n.move = null; } continue; }
      if (n.walk) { walkStep(n); continue; }
      if (!n.wander || W.hooks.talking()) continue;
      n.t -= dt;
      if (n.t <= 0) {
        n.t = 1.2 + Math.random() * 2.2;
        const d = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
        const [dx, dy] = DIRS[d]; n.dir = d;
        const nx = n.x + dx, ny = n.y + dy;
        if (Math.abs(nx - n.hx) <= n.wander && Math.abs(ny - n.hy) <= n.wander && walkable(nx, ny, true) && !npcAt(nx, ny) && tileAt(nx, ny) !== '"')
          n.move = { fx: n.x, fy: n.y, tx: nx, ty: ny, t: 0 };
      }
    }
    // roaming monsters: wander in the drifts; notice Wren nearby, then chase
    for (const r of W.roamers) {
      if (r.gone) continue;
      const gait = (SH.enemyById(r.enemy) || {}).gait;
      const speed = (r.state === 'chase' ? 0.27 : 0.5) * (gait === 'crawl' ? 2.2 : 1);
      if (r.move) {
        r.move.t += dt / speed;
        if (r.move.t >= 1) { r.x = r.move.tx; r.y = r.move.ty; r.move = null; }
        continue;
      }
      if (blocked || r.state === 'still') continue;
      const dist = Math.abs(r.x - W.x) + Math.abs(r.y - W.y);
      if (dist <= 1 && W.cooldown <= 0) { encounter(r); continue; }
      if (r.state === 'wander' && dist <= 4 && W.cooldown <= 0) { r.state = 'notice'; r.notice = 0.55; W.hooks.sfx && W.hooks.sfx('notice'); continue; }
      if (r.state === 'notice') { r.notice -= dt; if (r.notice <= 0) r.state = 'chase'; continue; }
      if (r.state === 'chase' && (dist > 9 || Math.abs(r.x - r.hx) + Math.abs(r.y - r.hy) > 12)) r.state = 'wander';
      r.t -= dt;
      if (r.t > 0 && r.state !== 'chase') continue;
      r.t = 0.7 + Math.random() * 1.4;
      let opts;
      if (r.state === 'chase') {
        const dx = Math.sign(W.x - r.x), dy = Math.sign(W.y - r.y);
        opts = Math.abs(W.x - r.x) > Math.abs(W.y - r.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
        opts = opts.filter(([a, b]) => a || b);
      } else opts = [[[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)]];
      for (const [dx, dy] of opts) {
        const nx = r.x + dx, ny = r.y + dy;
        if (dx) r.dir = dx < 0 ? 'left' : 'right';
        if (nx === W.x && ny === W.y) { encounter(r); break; }
        const okTile = walkable(nx, ny, true) && !roamerAt(nx, ny) && !npcAt(nx, ny) && (r.state === 'chase' || tileAt(nx, ny) === '"');
        if (okTile) { r.move = { fx: r.x, fy: r.y, tx: nx, ty: ny, t: 0 }; break; }
      }
    }
  };

  /* ---------------- render ---------------- */
  W.resize = function (canvas, stage) {
    W.canvas = canvas; W.stage = stage; W.ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
    const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    const scale = Math.max(1, Math.min(Math.floor(pw / 176), Math.floor(ph / 144)));
    W.scale = scale; W.W = Math.floor(pw / scale); W.H = Math.floor(ph / scale);
    canvas.width = W.W; canvas.height = W.H;
    canvas.style.width = (W.W * scale / dpr) + 'px'; canvas.style.height = (W.H * scale / dpr) + 'px';
    W.ctx.imageSmoothingEnabled = false;
  };

  const lerp = (a, b, k) => a + (b - a) * k;
  function pos(o) { return o.move ? [lerp(o.move.fx, o.move.tx, Math.min(1, o.move.t)) * T, lerp(o.move.fy, o.move.ty, Math.min(1, o.move.t)) * T] : [o.x * T, o.y * T]; }

  W.draw = function () {
    const ctx = W.ctx; if (!ctx || !W.map) return;
    const VW = W.W, VH = W.H, MW = W.map.rows[0].length * T, MH = W.map.rows.length * T;
    const [px, py] = pos(W);
    let cx = Math.round(px + 8 - VW / 2), cy = Math.round(py + 8 - VH / 2);
    cx = MW <= VW ? Math.round((MW - VW) / 2) : Math.max(0, Math.min(MW - VW, cx));
    cy = MH <= VH ? Math.round((MH - VH) / 2) : Math.max(0, Math.min(MH - VH, cy));
    if (W.shakeT > 0) { cx += Math.round((Math.random() - 0.5) * 6); cy += Math.round((Math.random() - 0.5) * 4); }
    ctx.fillStyle = HEX(W.map.interior ? 'shade' : 'forest'); ctx.fillRect(0, 0, VW, VH);
    const x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1, x1 = Math.ceil((cx + VW) / T) + 1, y1 = Math.ceil((cy + VH) / T) + 2;
    const objs = [], f = W.follower;
    // the ground is one baked painting; only the moving bits are drawn per tile
    ctx.drawImage(W.groundCv, -cx, -cy);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = W.map.rows[y] && W.map.rows[y][x];
      if (c == null) continue;
      if (c === '"') ctx.drawImage(tallTile(Math.floor(SH.tiles.hash(x, y, 9) * 4), Math.floor(W.t * 1.6 + x * 0.35 + y * 0.2) % 2), x * T - cx, y * T - cy);
      else if (c === 'F') ctx.drawImage(SH.tiles.get('stove', 0, Math.floor(W.t * 5) % 3), x * T - cx, y * T - cy);
      else if (c === 'u' && W.map.fx === 'rain') {
        // raindrops landing in the puddle: little rings that open out and fade
        for (let k = 0; k < 2; k++) {
          const h = SH.tiles.hash(x, y, 90 + k), ph = (W.t * 0.9 + h * 7) % 1;
          if (ph > 0.55) continue;
          const r = 1 + Math.floor(ph * 6), rx0 = x * T + 5 + Math.floor(h * 6) - cx, ry0 = y * T + 8 + Math.floor(SH.tiles.hash(y, x, 95 + k) * 3) - cy;
          ctx.save(); ctx.globalAlpha = 1 - ph / 0.55; ctx.fillStyle = HEX('white');
          ctx.fillRect(rx0 - r, ry0, 1, 1); ctx.fillRect(rx0 + r, ry0, 1, 1);
          ctx.fillRect(rx0 - Math.max(0, r - 1), ry0 - 1, Math.max(1, 2 * r - 1), 1); ctx.fillRect(rx0 - Math.max(0, r - 1), ry0 + 1, Math.max(1, 2 * r - 1), 1);
          ctx.restore();
        }
      }
      else if (c === '~') {
        // glints winking on the water
        for (let k = 0; k < 2; k++) {
          const h = SH.tiles.hash(x, y, 60 + k);
          if (Math.sin(W.t * 2.2 + h * 40) < 0.8) continue;
          ctx.fillStyle = HEX('white');
          ctx.fillRect(x * T + 3 + Math.floor(h * 9) - cx, y * T + 4 + Math.floor(SH.tiles.hash(y, x, 70 + k) * 8) - cy, 2 + k, 1);
        }
      }
      const o = OBJ[c];
      const oart = (c === 'T' && artCanvas('tree')) || (c === 't' && artCanvas('bush'));
      if (oart) {
        // generated trees and bushes, centred on their tile with a slight per-tile jitter
        const jx = Math.round((SH.tiles.hash(x, y, 5) - 0.5) * 4), bx = x * T + 8 - Math.round(oart.cx) + jx, by = y * T + T - oart.h + 2;
        objs.push({ y: y * T + T, draw: () => ctx.drawImage(oart.img, bx - cx, by - cy) });
      } else if (o && !(c === 'B' && tileAt(x, y - 1) === 'B')) {
        const img = SH.tiles.get(o, Math.floor(SH.tiles.hash(x, y) * 4), c === 'L' ? Math.floor(W.t * 2 + x) % 2 : 0);
        const base = c === 'B' ? y * T + 2 * T : y * T + T;   // the bed spans two tiles downward
        const ox = Math.round((img.width - T) / 2);         // wide objects (trees) are centred on their tile
        objs.push({ y: base, draw: () => ctx.drawImage(img, x * T - ox - cx, base - img.height - cy) });
      }
    }
    for (const b of W.map.buildings || []) {
      const art = b.art && artCanvas(b.art);
      if (art) {
        // generated house: centred on the footprint (so the door lines up), feet on its bottom edge
        // buildings centre on their door; props (no door) on their footprint
        const ax = Math.round(b.x * T + (b.door != null ? b.door + 0.5 : b.w / 2) * T - art.cx), ay = (b.y + b.h) * T - art.h + 2;
        objs.push({ y: (b.y + b.h) * T, draw: () => ctx.drawImage(art.img, ax - cx, ay - cy) });
        continue;
      }
      const img = SH.tiles.building({ w: b.w, h: b.h, roof: b.roof, door: b.door, windows: b.windows, icon: b.icon });
      objs.push({ y: (b.y + b.h) * T, draw: () => ctx.drawImage(img, b.x * T - cx, b.y * T - cy) });
    }
    const shadow = (sx, sy, w, tx, ty) => {
      const under = tileAt(tx, ty);
      ctx.fillStyle = HEX(W.map.interior ? 'tan' : under === '=' ? 'tan' : 'leaf');
      ctx.fillRect(sx - w, sy, w * 2, 2); ctx.fillRect(sx - w + 1, sy - 1, w * 2 - 2, 1);
    };
    const person = (o, look, moving) => {
      const pf = personFrames(look), fr = pf[o.dir];
      const i = pf.art ? (moving && fr.length > 1 ? 1 + Math.floor(W.t / 0.1) % (fr.length - 1) : 0) : moving ? 1 + (Math.floor(W.t / 0.11) % 2) * 2 : 0;
      const [ox, oy] = pos(o);
      if (pf.art) { objs.push({ y: oy + T, draw: () => {
        shadow(ox + 8 - cx, oy + 14 - cy, 6, Math.round(ox / T), Math.round(oy / T));
        const img = fr[i], dx = Math.round(ox + 8 - img.width / 2 - cx), dy = Math.round(oy + 16 - img.height - cy);
        ctx.drawImage(o.nameless && unnamed(o) ? SH.sketch(img) : img, dx, dy);   // the Nameless: an uncoloured pencil drawing
        if (o.alert > 0) {
          const bx = Math.round(ox + 8 - cx), by = dy - 12;
          ctx.fillStyle = HEX('ink'); ctx.fillRect(bx - 4, by - 1, 9, 11);
          ctx.fillStyle = HEX('white'); ctx.fillRect(bx - 3, by, 7, 9);
          ctx.fillStyle = HEX('cherry'); ctx.fillRect(bx, by + 1, 1, 5); ctx.fillRect(bx, by + 7, 1, 1);
        }
      } }); return; }
      objs.push({ y: oy + T, draw: () => { shadow(ox + 8 - cx, oy + 14 - cy, 5, Math.round(ox / T), Math.round(oy / T)); ctx.drawImage(fr[i], Math.round(ox - cx), Math.round(oy + 15 - fr[i].height - cy)); } });
    };
    for (const n of W.npcs) person(n, n.look, !!n.move);
    person(W, 'wren', !!W.move);
    for (const r of W.roamers) {
      if (r.gone) continue;
      const frames = miniFrames(r.enemy), f = frames[Math.floor(W.t * 4 + r.hx) % frames.length];
      const [ox, oy] = pos(r);
      const img = r.dir === 'right' ? f.right : f.left;
      // critters hop from tile to tile
      const fly = SH.sprites[r.enemy] && SH.sprites[r.enemy].hover;
      const bob = fly ? -4 - Math.round((Math.sin(W.t * 3 + r.hx) + 1) * 1.5)   // a flier floats, gently bobbing
        : (SH.enemyById(r.enemy) || {}).gait === 'crawl' ? 0   // a snail never leaves the ground
        : r.move ? -Math.round(Math.sin(Math.min(1, r.move.t) * Math.PI) * ((SH.enemyById(r.enemy) || {}).gait === 'hop' ? 7 : 4)) : (f.own && Math.floor(W.t * 2.5 + r.hx) % 2 ? -1 : 0);
      objs.push({ y: oy + T, draw: () => {
        shadow(ox + 8 - cx, oy + 14 - cy, Math.min(9, Math.round(f.w / 3) - (bob ? 1 : 0)), Math.round(ox / T), Math.round(oy / T));
        ctx.drawImage(img, Math.round(ox + 8 - f.w / 2 - cx), Math.round(oy + T + 1 - f.h - cy + bob));
        if (r.state === 'notice' || r.state === 'chase' && r.notice > -0.1) {
          const bx = Math.round(ox + 8 - cx), by = Math.round(oy + T - f.h - 10 - cy);
          ctx.fillStyle = HEX('ink'); ctx.fillRect(bx - 4, by - 1, 9, 11);
          ctx.fillStyle = HEX('white'); ctx.fillRect(bx - 3, by, 7, 9);
          ctx.fillStyle = HEX('cherry'); ctx.fillRect(bx, by + 1, 1, 5); ctx.fillRect(bx, by + 7, 1, 1);
        }
      } });
    }
    if (f && !W.map.noFollower) {
      const frames = miniFrames(f.id), fr = frames[Math.floor(W.t * 4) % frames.length];
      const [ox, oy] = pos(f);
      const img = f.dir === 'right' ? fr.right : fr.left;
      const bob = f.move ? -Math.round(Math.sin(Math.min(1, f.move.t) * Math.PI) * 3) : (fr.own && Math.floor(W.t * 2.5) % 2 ? -1 : 0);
      objs.push({ y: oy + T - 0.5, draw: () => {
        shadow(ox + 8 - cx, oy + 14 - cy, Math.min(8, Math.round(fr.w / 3)), Math.round(ox / T), Math.round(oy / T));
        ctx.drawImage(img, Math.round(ox + 8 - fr.w / 2 - cx), Math.round(oy + T + 1 - fr.h - cy + bob));
      } });
    }
    if (W.boss && !W.boss.gone) {
      const frames = miniFrames(W.boss.enemy), f = frames[Math.floor(W.t * 3) % frames.length];
      objs.push({ y: (W.boss.y + 1) * T, draw: () => { shadow(W.boss.x * T + 8 - cx, (W.boss.y + 1) * T - 2 - cy, 16, W.boss.x, W.boss.y); ctx.drawImage(f.left, Math.round(W.boss.x * T + 8 - f.w / 2 - cx), Math.round((W.boss.y + 1) * T - f.h - cy)); } });
    }
    objs.sort((a, b) => a.y - b.y);
    for (const o of objs) o.draw();
    overlays(ctx, cx, cy, VW, VH);
  };

  // stepped soft ellipse (alpha set by the caller)
  function blobAt(ctx, x, y, rx, ry) {
    for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(rx * Math.sqrt(1 - (yy / (ry + 0.5)) ** 2)); ctx.fillRect(Math.round(x - w), Math.round(y + yy), w * 2, 1); }
  }
  const motes = Array.from({ length: 48 }, (_, i) => ({ x: SH.tiles.hash(i, 1, 7), y: SH.tiles.hash(i, 2, 7), z: SH.tiles.hash(i, 3, 7), k: i }));
  function overlays(ctx, cx, cy, VW, VH) {
    const m = W.map;
    // a cosy glow round the stove indoors
    if (W.lights.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath(); ctx.rect(T - cx, T - cy, (m.rows[0].length - 2) * T, (m.rows.length - 2) * T); ctx.clip();   // stay inside the room
      for (const [lx, ly, r0] of W.lights) {
        const fl = 1 + Math.sin(W.t * 6 + lx) * 0.05;
        for (const [rr, a] of [[1, 0.04], [0.66, 0.05], [0.36, 0.06]]) {
          ctx.globalAlpha = a; ctx.fillStyle = HEX('honey'); blobAt(ctx, lx - cx, ly - cy, Math.round(r0 * rr * fl), Math.round(r0 * rr * fl));
        }
      }
      ctx.restore();
    }
    if (!m.interior) {
      const MW = m.rows[0].length * T, MH = m.rows.length * T;
      // big soft cloud shadows drifting across the map
      ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = HEX('navy');
      for (let k = 0; k < 3; k++) {
        const span = MW + 260;
        const x = ((W.t * (5 + k * 2) + k * 197) % span) - 130 - cx;
        const y = ((k * 131 + 60) % Math.max(1, MH)) - cy;
        blobAt(ctx, x, y, 54 + k * 10, 22 + k * 4); blobAt(ctx, x + 40, y + 8, 34, 16);
      }
      ctx.restore();
      if (m.shade) { ctx.save(); ctx.globalAlpha = m.shade; ctx.fillStyle = HEX('forest'); ctx.fillRect(0, 0, VW, VH); ctx.restore(); }
      const fx = m.fx || 'petals';
      if (fx === 'rain') {
        // a soft grey sky over everything, slanting rain, and splashes where the drops land
        ctx.save(); ctx.globalAlpha = 0.17; ctx.fillStyle = HEX('navy'); ctx.fillRect(0, 0, VW, VH);
        ctx.fillStyle = HEX('white');
        for (let i = 0; i < 48; i++) for (let j = 0; j < 2; j++) {
          const f = motes[i], z = (f.z + j * 0.5) % 1, sp = 150 + z * 80, span = VH + 30;
          const y = ((((f.y + j * 0.37) % 1) * span + W.t * sp) % span) - 15, x = ((((f.x + j * 0.61) % 1) * (VW + 30) - (y + 15) * 0.25) % (VW + 30) + VW + 30) % (VW + 30) - 15;
          ctx.globalAlpha = 0.45 + z * 0.35;
          ctx.fillRect(Math.round(x), Math.round(y), 1, 3); ctx.fillRect(Math.round(x) - 1, Math.round(y) + 3, 1, 3);
        }
        ctx.globalAlpha = 0.7; ctx.fillStyle = HEX('white');
        for (let i = 0; i < 14; i++) {
          const ph = (W.t * 1.7 + motes[i].z * 5 + i * 0.37) % 1, cyc = Math.floor(W.t * 1.7 + motes[i].z * 5 + i * 0.37);
          if (ph > 0.3) continue;
          const sx = Math.round(SH.tiles.hash(i, cyc, 3) * VW), sy = Math.round(SH.tiles.hash(cyc, i, 4) * VH), r = ph < 0.15 ? 1 : 2;
          ctx.fillRect(sx - r, sy - r + 1, 1, 1); ctx.fillRect(sx + r, sy - r + 1, 1, 1); if (r === 1) ctx.fillRect(sx, sy - 1, 1, 1);
        }
        ctx.restore();
      }
      // drifting petals everywhere outdoors (not in the rain)
      const nP = fx === 'rain' ? 0 : fx === 'fireflies' ? 10 : 22;
      for (let i = 0; i < nP; i++) {
        const f = motes[i];
        const x = ((f.x * (VW + 40) + W.t * (10 + f.z * 12)) % (VW + 40)) - 20 + Math.sin(W.t * 1.7 + i) * 6;
        const y = ((f.y * (VH + 20) + W.t * (8 + f.z * 10)) % (VH + 20)) - 10;
        ctx.fillStyle = HEX(i % 3 === 0 ? 'white' : i % 3 === 1 ? 'pink' : 'blush');
        const flip = Math.floor(W.t * 4 + i) % 3;
        ctx.fillRect(Math.round(x), Math.round(y), flip === 1 ? 1 : 2, 1);
        if (flip === 2) ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 1);
      }
      if (fx === 'butterflies' || fx === 'petals') {
        const n = fx === 'butterflies' ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const f = motes[20 + i];
          const bx = f.x * MW + Math.sin(W.t * 0.5 + i * 2) * 40 - cx, by = f.y * MH + Math.sin(W.t * 0.8 + i) * 24 - cy;
          if (bx < -8 || by < -8 || bx > VW + 8 || by > VH + 8) continue;
          const open = Math.floor(W.t * 8 + i) % 2, col = ['lemon', 'pink', 'white', 'lavender', 'sky'][i % 5];
          ctx.fillStyle = HEX('ink'); ctx.fillRect(Math.round(bx), Math.round(by), 1, 2);
          ctx.fillStyle = HEX(col);
          if (open) { ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 1, 2, 2); ctx.fillRect(Math.round(bx) + 1, Math.round(by) - 1, 2, 2); }
          else { ctx.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 1, 2); ctx.fillRect(Math.round(bx) + 1, Math.round(by) - 1, 1, 2); }
        }
      }
      if (fx === 'fireflies') {
        for (let i = 0; i < 18; i++) {
          const f = motes[24 + i];
          const x = f.x * VW + Math.sin(W.t * 0.6 + i * 1.3) * 18, y = f.y * VH + Math.cos(W.t * 0.5 + i) * 12;
          const on = (Math.sin(W.t * 2 + i * 2.1) + 1) / 2;
          if (on < 0.35) continue;
          ctx.fillStyle = HEX(on > 0.8 ? 'white' : 'lemon'); ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
          if (on > 0.7) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = HEX('lime'); ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); ctx.restore(); }
        }
      }
      if (fx === 'bees') {
        for (let i = 0; i < 6; i++) {
          const f = motes[30 + i];
          const bx = f.x * MW + Math.cos(W.t * 1.3 + i * 2) * 26 - cx, by = f.y * MH + Math.sin(W.t * 2.6 + i) * 10 - cy;
          if (bx < -8 || by < -8 || bx > VW + 8 || by > VH + 8) continue;
          ctx.fillStyle = HEX('honey'); ctx.fillRect(Math.round(bx), Math.round(by), 3, 2);
          ctx.fillStyle = HEX('ink'); ctx.fillRect(Math.round(bx) + 1, Math.round(by), 1, 2);
          ctx.fillStyle = HEX('white'); ctx.fillRect(Math.round(bx) + (Math.floor(W.t * 20) % 2), Math.round(by) - 1, 2, 1);
        }
      }
    }
    if (W.fade) {
      const k = Math.min(1, W.fade.t / W.fade.dur);
      ctx.save(); ctx.globalAlpha = W.fade.out ? k : 1 - k; ctx.fillStyle = HEX('white'); ctx.fillRect(0, 0, VW, VH); ctx.restore();
    }
  }

  W.init = function (canvas, stage, hooks) { W.canvas = canvas; W.stage = stage; W.hooks = hooks; };
  SH.world = W;
})(typeof window !== 'undefined' ? window : globalThis);
