/* Overworld engine: tile-grid movement (classic handheld-RPG style), camera, depth-sorted
 * rendering, doors and warps, NPC talk, signs, roaming monsters that notice and chase you and
 * start a battle on contact, snowstorm and night-light overlays, fades.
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
  const BLOCK = new Set('#Tto-|LS~gYXWwkBKFbpm'.split(''));
  const OBJ = { T: ['pine', 16], t: ['bush', 0], o: ['rock', 0], '-': ['fenceH', 0], '|': ['fenceV', 0], L: ['brazier', 8], S: ['sign', 0], g: ['grave', 0], Y: ['deadTree', 16], B: ['bed', 16], b: ['table', 0], p: ['barrel', 0], m: ['snowman', 0] };

  const W = {
    input: { dir: null, a: false, b: false },
    map: null, x: 0, y: 0, dir: 'down', move: null, walkT: 0,
    npcs: [], roamers: [], t: 0, fade: null, busy: false, W: 0, H: 0, scale: 1,
    cooldown: 0,
  };

  /* ---------------- sprites ---------------- */
  const peopleCache = {};
  function personFrames(look) {
    if (peopleCache[look]) return peopleCache[look];
    const f = SH.people.build(look), out = {};
    for (const d in f) out[d] = f[d].map((fr) => SH.tiles.toCanvas(fr));
    return (peopleCache[look] = out);
  }
  // monsters on the map: the battle rigs re-rasterised small (crisp, same style as the fights)
  const MINI = { wolf: 0.3, wight: 0.32, wyrm: 0.42 };
  const miniCache = {};
  function miniFrames(id) {
    if (miniCache[id]) return miniCache[id];
    const spr = SH.sprites[id], d = spr.def, sc = MINI[id];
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
    W.busy = false;   // a fresh map is never mid-encounter (e.g. waking at the inn after a loss)
    W.npcs = (m.npcs || []).map((n) => Object.assign({ hx: n.x, hy: n.y, t: Math.random() * 2, move: null }, n));
    const S = W.hooks.state;
    // the gate warden steps aside once the barrow-light is out
    const guard = W.npcs.find((n) => n.id === 'guard');
    if (guard && S.gateOpen()) { guard.x = guard.hx = 12; guard.y = guard.hy = 2; guard.dir = 'right'; }
    W.roamers = [];
    let k = 0;
    for (const spec of m.roamers || []) for (let i = 0; i < spec.n; i++) W.roamers.push(spawnRoamer(spec.enemy, k++));
    W.boss = m.boss && !S.flag(m.boss.flag) ? Object.assign({ gone: false }, m.boss) : null;
    W.lights = [];
    m.rows.forEach((r, yy) => [...r].forEach((c, xx) => { if (c === 'L') W.lights.push([xx * T + 8, yy * T + 2, 26]); if (c === 'F') W.lights.push([xx * T + 8, yy * T + 10, 30]); }));
    for (const b of m.buildings || []) for (const wc of b.windows || []) W.lights.push([(b.x + wc) * T + 8, (b.y + b.h - 1) * T, 18]);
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
    if (wp && wp.gate && !W.hooks.state.gateOpen()) { W.hooks.say(['The gate is barred.']); return; }
    if (!walkable(nx, ny)) {
      const b = buildingAt(nx, ny);
      if (b && b.latched && ny === b.y + b.h - 1 && nx === b.x + b.door) W.hooks.say(['The door is latched from inside.', 'Someone is singing very quietly behind it.']);
      return;
    }
    if (npcAt(nx, ny)) return;
    W.move = { fx: W.x, fy: W.y, tx: nx, ty: ny, t: 0 };
  }

  function arrive() {
    const wp = (W.map.warps || []).find((w) => w.x === W.x && w.y === W.y);
    const b = buildingAt(W.x, W.y);
    if (b && b.to) { const dest = SH.maps.get(b.to); const exit = dest.warps[0]; warpTo(b.to, exit.x, exit.y - 1, 'up'); return; }
    if (wp) warpTo(wp.to, wp.tx, wp.ty, wp.dir);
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
      const lines = typeof n.talk === 'function' ? n.talk(W.hooks.state) : n.talk;
      W.hooks.say(lines, { name: n.name });
      return;
    }
    if (W.boss && !W.boss.gone && bossBlocks(fx, fy)) {
      W.hooks.say(W.boss.talk, { name: '???', then: () => { W.busy = true; W.hooks.battle(W.boss.enemy, { boss: W.boss.flag, theme: W.map.theme }); } });
      return;
    }
    const sign = W.map.signs && W.map.signs[fx + ',' + fy];
    if (sign) { W.hooks.say(sign); return; }
    const b = buildingAt(fx, fy);
    if (b && b.latched) W.hooks.say(['The door is latched from inside.']);
  }

  /* ---------------- update ---------------- */
  W.update = function (dt) {
    W.t += dt;
    if (W.cooldown > 0) W.cooldown -= dt;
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
    // villagers potter about
    for (const n of W.npcs) {
      if (n.move) { n.move.t += dt / 0.3; if (n.move.t >= 1) { n.x = n.move.tx; n.y = n.move.ty; n.move = null; } continue; }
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
      const speed = r.state === 'chase' ? 0.27 : 0.5;
      if (r.move) {
        r.move.t += dt / speed;
        if (r.move.t >= 1) { r.x = r.move.tx; r.y = r.move.ty; r.move = null; }
        continue;
      }
      if (blocked) continue;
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

  function groundTile(c, x, y) {
    const v = Math.floor(SH.tiles.hash(x, y, 3) * 6);
    switch (c) {
      case '=': return ['cobble', v % 3];
      case '"': return ['drift', Math.floor(SH.tiles.hash(x, y, 9) * 16), Math.floor(W.t * 2 + x * 0.3) % 2];
      case '#': return [tileAt(x, y - 1) === '#' ? 'cliff' : 'cliffCap', v % 4];
      case '~': return ['ice', v % 3];
      case 'X': return null;
      case 'W': return ['wall', x % 2];
      case 'w': return ['window', 0];
      case 'K': return ['shelf', 0];
      case 'F': return ['fireplace', 0, Math.floor(W.t * 8) % 3];
      case 'k': return ['counter', 0];
      case 'R': return ['rug', x % 4];
      case 'M': return ['mat', 0];
      case '_': return ['floor', (x + y) % 3];
      case 'B': case 'b': case 'p': return W.map.interior ? ['floor', (x + y) % 3] : ['snow', v];
      default: return W.map.interior ? ['floor', 0] : ['snow', v];
    }
  }

  W.draw = function () {
    const ctx = W.ctx; if (!ctx || !W.map) return;
    const VW = W.W, VH = W.H, MW = W.map.rows[0].length * T, MH = W.map.rows.length * T;
    const [px, py] = pos(W);
    let cx = Math.round(px + 8 - VW / 2), cy = Math.round(py + 8 - VH / 2);
    cx = MW <= VW ? Math.round((MW - VW) / 2) : Math.max(0, Math.min(MW - VW, cx));
    cy = MH <= VH ? Math.round((MH - VH) / 2) : Math.max(0, Math.min(MH - VH, cy));
    ctx.fillStyle = HEX(W.map.interior ? 'ink' : 'night1'); ctx.fillRect(0, 0, VW, VH);
    const x0 = Math.floor(cx / T) - 1, y0 = Math.floor(cy / T) - 1, x1 = Math.ceil((cx + VW) / T) + 1, y1 = Math.ceil((cy + VH) / T) + 2;
    const objs = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = W.map.rows[y] && W.map.rows[y][x];
      if (c == null) continue;
      const g = groundTile(c, x, y);
      if (g) ctx.drawImage(SH.tiles.get(g[0], g[1], g[2] || 0), x * T - cx, y * T - cy);
      if (c === '=') cobbleEdges(ctx, x, y, cx, cy);
      const o = OBJ[c];
      if (o && !(c === 'B' && tileAt(x, y - 1) === 'B')) {
        const img = SH.tiles.get(o[0], Math.floor(SH.tiles.hash(x, y) * 4), c === 'L' ? Math.floor(W.t * 8) % 3 : 0);
        const base = c === 'B' ? y * T + 2 * T : y * T + T;   // the bed spans two tiles downward
        objs.push({ y: base, draw: () => ctx.drawImage(img, x * T - cx, base - img.height - cy) });
      }
    }
    for (const b of W.map.buildings || []) {
      const img = SH.tiles.building({ w: b.w, h: b.h, roof: b.roof, wall: b.wall, door: b.door, windows: b.windows, icon: b.icon });
      objs.push({ y: (b.y + b.h) * T, draw: () => ctx.drawImage(img, b.x * T - cx, b.y * T - cy) });
    }
    const shadow = (sx, sy, w) => { ctx.fillStyle = HEX(W.map.interior ? 'wine' : 'frost'); ctx.fillRect(sx - w, sy, w * 2, 2); ctx.fillRect(sx - w + 1, sy - 1, w * 2 - 2, 1); };
    const person = (o, look, moving) => {
      const fr = personFrames(look)[o.dir];
      const i = moving ? 1 + (Math.floor(W.t / 0.11) % 2) * 2 : 0;
      const [ox, oy] = pos(o);
      objs.push({ y: oy + T, draw: () => { shadow(ox + 8 - cx, oy + 14 - cy, 5); ctx.drawImage(fr[i], Math.round(ox - cx), Math.round(oy - 6 - cy)); } });
    };
    for (const n of W.npcs) person(n, n.look, !!n.move);
    person(W, 'wren', !!W.move);
    for (const r of W.roamers) {
      if (r.gone) continue;
      const frames = miniFrames(r.enemy), f = frames[Math.floor(W.t * 4 + r.hx) % frames.length];
      const [ox, oy] = pos(r);
      const img = r.dir === 'right' ? f.right : f.left;
      const bob = r.enemy === 'wight' ? Math.round(Math.sin(W.t * 3 + r.hx) * 1.5) - 3 : 0;
      objs.push({ y: oy + T, draw: () => {
        shadow(ox + 8 - cx, oy + 14 - cy, Math.min(10, f.w / 3));
        ctx.drawImage(img, Math.round(ox + 8 - f.w / 2 - cx), Math.round(oy + T + 1 - f.h - cy + bob));
        if (r.state === 'notice' || r.state === 'chase' && r.notice > -0.1) {
          const bx = Math.round(ox + 8 - cx), by = Math.round(oy + T - f.h - 10 - cy);
          ctx.fillStyle = HEX('ink'); ctx.fillRect(bx - 4, by - 1, 9, 11);
          ctx.fillStyle = HEX('snow1'); ctx.fillRect(bx - 3, by, 7, 9);
          ctx.fillStyle = HEX('crim1'); ctx.fillRect(bx, by + 1, 1, 5); ctx.fillRect(bx, by + 7, 1, 1);
        }
      } });
    }
    if (W.boss && !W.boss.gone) {
      const frames = miniFrames(W.boss.enemy), f = frames[Math.floor(W.t * 3) % frames.length];
      objs.push({ y: (W.boss.y + 1) * T, draw: () => { shadow(W.boss.x * T + 8 - cx, (W.boss.y + 1) * T - 2 - cy, 18); ctx.drawImage(f.left, Math.round(W.boss.x * T + 8 - f.w / 2 - cx), Math.round((W.boss.y + 1) * T - f.h - cy)); } });
    }
    objs.sort((a, b) => a.y - b.y);
    for (const o of objs) o.draw();
    overlays(ctx, cx, cy, VW, VH);
  };

  // packed-snow fringe where the cobbles meet open snow
  function cobbleEdges(ctx, x, y, cx, cy) {
    const sx = x * T - cx, sy = y * T - cy;
    const soft = (c) => c === '.' || c === '"';
    ctx.fillStyle = HEX('snow2');
    for (let i = 0; i < T; i += 2) {
      const j = Math.floor(SH.tiles.hash(x * 31 + i, y) * 3);
      if (soft(tileAt(x, y - 1))) ctx.fillRect(sx + i, sy, 2, 1 + j);
      if (soft(tileAt(x, y + 1))) ctx.fillRect(sx + i, sy + T - 1 - j, 2, 1 + j);
      if (soft(tileAt(x - 1, y))) ctx.fillRect(sx, sy + i, 1 + j, 2);
      if (soft(tileAt(x + 1, y))) ctx.fillRect(sx + T - 1 - j, sy + i, 1 + j, 2);
    }
  }

  const flakes = Array.from({ length: 160 }, (_, i) => ({ x: SH.tiles ? Math.random() : 0, y: Math.random(), z: Math.random(), k: i }));
  function overlays(ctx, cx, cy, VW, VH) {
    const m = W.map;
    // night: cool dimming outdoors, warm light pools round braziers, hearths and windows
    if (m.night || m.storm) {
      ctx.save(); ctx.globalAlpha = m.night ? 0.22 : 0.12; ctx.fillStyle = HEX('night1'); ctx.fillRect(0, 0, VW, VH); ctx.restore();
    }
    if (W.lights.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [lx, ly, r0] of W.lights) {
        const fl = 1 + Math.sin(W.t * 9 + lx) * 0.06;
        for (const [rr, a] of [[1, 0.05], [0.66, 0.06], [0.36, 0.08]]) {
          const r = Math.round(r0 * rr * fl);
          ctx.globalAlpha = a; ctx.fillStyle = HEX('amber');
          for (let yy = -r; yy <= r; yy += 1) { const w = Math.round(Math.sqrt(r * r - yy * yy)); ctx.fillRect(lx - cx - w, ly - cy + yy, w * 2, 1); }
        }
      }
      ctx.restore();
    }
    if (m.gloom) { ctx.save(); ctx.globalAlpha = m.gloom * 0.5; ctx.fillStyle = HEX('vio0'); ctx.fillRect(0, 0, VW, VH); ctx.restore(); }
    // snow: gentle in town, a driving storm outside
    const storm = m.storm || 0;
    if (!m.interior) {
      const n = Math.round(50 + storm * 110);
      for (let i = 0; i < n; i++) {
        const f = flakes[i];
        const sp = 18 + f.z * 30 + storm * 90;
        const x = ((f.x * (VW + 40) + W.t * (6 + storm * 120) * (0.6 + f.z)) % (VW + 40)) - 20;
        const y = ((f.y * (VH + 20) + W.t * sp) % (VH + 20)) - 10;
        ctx.fillStyle = HEX(f.z > 0.7 ? 'white' : 'snow1');
        if (storm > 0.3 && f.z > 0.45) ctx.fillRect(Math.round(x), Math.round(y), 3, 1);
        else ctx.fillRect(Math.round(x), Math.round(y), f.z > 0.85 ? 2 : 1, 1);
      }
      if (storm) {
        // whiteout gusts and a stepped vignette that closes the view in
        const gust = 0.05 + 0.04 * Math.sin(W.t * 0.7);
        ctx.save(); ctx.globalAlpha = gust * storm; ctx.fillStyle = HEX('snow2'); ctx.fillRect(0, 0, VW, VH);
        ctx.globalAlpha = 0.18 * storm; ctx.fillStyle = HEX('night2');
        for (let s = 0; s < 4; s++) { const b = 6 + s * 7; ctx.fillRect(0, 0, VW, b); ctx.fillRect(0, VH - b, VW, b); ctx.fillRect(0, 0, b, VH); ctx.fillRect(VW - b, 0, b, VH); }
        ctx.restore();
      }
    }
    if (W.fade) {
      const k = Math.min(1, W.fade.t / W.fade.dur);
      ctx.save(); ctx.globalAlpha = W.fade.out ? k : 1 - k; ctx.fillStyle = HEX('ink'); ctx.fillRect(0, 0, VW, VH); ctx.restore();
    }
  }

  W.init = function (canvas, stage, hooks) { W.canvas = canvas; W.stage = stage; W.hooks = hooks; };
  SH.world = W;
})(typeof window !== 'undefined' ? window : globalThis);
