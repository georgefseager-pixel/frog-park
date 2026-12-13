// Draws the meadow, the ponds, the scenery, the frogs and the little effects on top.
import { W, H, PAD_FLAT, pondAt, pondEdge, padAt } from './world.js';
import { drawFrog, star, FROG_SCALE, FROG_EYES, FROG_TOP } from './frog-art.js';

const TAU = Math.PI * 2;

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
}

// A smooth closed outline of a pond at a given scale.
function blob(p, scale, n = 72) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(pondEdge(p, (i / n) * TAU, scale));
  const path = new Path2D();
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = mid(pts[n - 1], pts[0]);
  path.moveTo(start.x, start.y);
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    path.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y);
  }
  path.closePath();
  return path;
}

const PETALS = ['#ffffff', '#ffc4de', '#fff2a8', '#dccbff'];
const CENTRES = ['#ffd24a', '#ff86ad', '#ffab3d', '#ffd24a'];

export class Renderer {
  constructor(canvas, sim, cam) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sim = sim;
    this.cam = cam;
    this.dpr = 1;
    this.time = 0;
    this.fx = [];
    this.ripples = [];
    this.ponds = sim.world.ponds.map((p) => ({
      p, rim: blob(p, 1.09), sand: blob(p, 1.055), wet: blob(p, 1.022),
      water: blob(p, 1), mid: blob(p, 0.74), deep: blob(p, 0.46),
    }));
    this.butterflies = [
      { hx: 250, hy: 420, a: 1.0, b: 1.3, ph: 0.3, col: '#ffb3d1', col2: '#ff7fb0' },
      { hx: 760, hy: 1260, a: 0.8, b: 1.1, ph: 2.1, col: '#fff0a0', col2: '#ffc93c' },
      { hx: 700, hy: 520, a: 1.2, b: 0.9, ph: 4.2, col: '#c9d8ff', col2: '#8fa8ff' },
    ];
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.max(1, Math.round(r.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * this.dpr));
    this.cam.resize(r.width, r.height);
  }

  // ---------------------------------------------------------------- effects

  ripple(x, y, size = 1, delay = 0) {
    const pond = pondAt(this.sim.world, x, y);
    if (!pond) return;
    this.ripples.push({ x, y, pond: pond.id, life: -delay, ttl: 1.1 + size * 0.5, max: 26 + 44 * size, w: 1.2 + size });
  }

  splash(x, y, strength, small) {
    const n = small ? 6 : Math.round(10 + 14 * strength);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = (30 + Math.random() * 120) * (small ? 0.5 : strength);
      this.fx.push({
        kind: 'drop', x, y, z: 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.55,
        vz: (170 + Math.random() * 260) * Math.sqrt(small ? 0.35 : strength), g: 900,
        r: 1.5 + Math.random() * 2.3, life: 0, ttl: 2,
      });
    }
    this.ripple(x, y, small ? 0.5 : strength, 0);
    this.ripple(x, y, small ? 0.4 : strength * 0.8, 0.16);
    if (!small) this.ripple(x, y, strength * 0.6, 0.34);
  }

  dust(x, y, strength) {
    const n = Math.round(3 + strength * 5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.6, sp = 30 + Math.random() * 50 * (0.5 + strength);
      this.fx.push({
        kind: 'dust', x, y, z: 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.45, vz: 14, g: 0,
        r: 4 + Math.random() * 4 * (0.5 + strength), life: 0, ttl: 0.45 + Math.random() * 0.2,
      });
    }
  }

  hearts(x, y, n = 3) {
    for (let i = 0; i < n; i++) {
      this.fx.push({
        kind: 'heart', x: x + (Math.random() - 0.5) * 26, y, z: 40 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 14, vy: 0, vz: 34 + Math.random() * 16, g: 0,
        r: 5 + Math.random() * 2.5, life: -i * 0.16, ttl: 1.3, ph: Math.random() * 6,
      });
    }
  }

  stars(x, y, n = 7) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.5, sp = 60 + Math.random() * 60;
      this.fx.push({
        kind: 'star', x, y, z: 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5, vz: 90 + Math.random() * 90, g: 260,
        r: 3.5 + Math.random() * 3, life: 0, ttl: 0.75 + Math.random() * 0.3,
      });
    }
  }

  leaves(x, y, z) {
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * TAU, sp = 40 + Math.random() * 90;
      this.fx.push({
        kind: 'leaf', x, y, z: z + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5, vz: 60 + Math.random() * 140, g: 420,
        r: 3 + Math.random() * 2.5, life: 0, ttl: 1.1, rot: Math.random() * 6, rv: (Math.random() - 0.5) * 14,
        col: Math.random() < 0.5 ? '#4fae62' : '#7fd07a',
      });
    }
  }

  updateFx(dt) {
    for (const p of this.fx) {
      p.life += dt;
      if (p.life < 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= p.g * dt;
      if (p.rv) p.rot += p.rv * dt;
      if (p.kind === 'drop' && p.z < 0) p.life = p.ttl + 1;
      if (p.kind === 'leaf' && p.z < 0) { p.z = 0; p.vx = p.vy = p.vz = 0; p.rv = 0; }
    }
    this.fx = this.fx.filter((p) => p.life < p.ttl);
    for (const r of this.ripples) r.life += dt;
    this.ripples = this.ripples.filter((r) => r.life < r.ttl);
  }

  // ------------------------------------------------------------------ frame

  draw(dt, pointerWorld) {
    this.time += dt;
    this.updateFx(dt);
    const { ctx, cam, dpr } = this;
    const z = cam.zoom;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#3f8a52';
    ctx.fillRect(0, 0, cam.vw, cam.vh);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cam.vw / 2 - cam.x * z), dpr * (cam.vh / 2 - cam.y * z));

    const hw = cam.vw / 2 / z, hh = cam.vh / 2 / z;
    const view = { x0: cam.x - hw - 130, x1: cam.x + hw + 130, y0: cam.y - hh - 40, y1: cam.y + hh + 190 };

    this.drawGround(view);
    this.drawPonds();
    this.drawShadows();
    this.drawSprites(view, pointerWorld);
    this.drawButterflies();
    this.drawFx();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawTags();
  }

  drawGround(view) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 96);
    ctx.fillStyle = '#b7e585';
    ctx.fill();
    ctx.clip();
    for (const p of this.sim.world.patches) {
      if (p.x + p.rx < view.x0 || p.x - p.rx > view.x1 || p.y + p.ry < view.y0 || p.y - p.ry > view.y1) continue;
      ctx.fillStyle = p.light ? 'rgba(212,243,158,0.55)' : 'rgba(150,212,112,0.38)';
      ell(ctx, p.x, p.y, p.rx, p.ry);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPonds() {
    const ctx = this.ctx, t = this.time;
    for (const { p, rim, sand, wet, water, mid, deep } of this.ponds) {
      ctx.fillStyle = 'rgba(126,190,96,0.5)';
      ctx.fill(rim);
      ctx.fillStyle = '#f4e8bd';
      ctx.fill(sand);
      ctx.fillStyle = '#e6d6a0';
      ctx.fill(wet);
      const g = ctx.createLinearGradient(0, p.cy - p.ry, 0, p.cy + p.ry);
      g.addColorStop(0, '#aaeeee');
      g.addColorStop(1, '#58c8e0');
      ctx.fillStyle = g;
      ctx.fill(water);

      ctx.save();
      ctx.clip(water);
      ctx.fillStyle = 'rgba(46,160,208,0.2)';
      ctx.fill(mid);
      ctx.fillStyle = 'rgba(40,138,200,0.2)';
      ctx.fill(deep);
      // A broad sheen and some drifting glints make the water look wet.
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ell(ctx, p.cx - p.rx * 0.28, p.cy - p.ry * 0.5, p.rx * 0.5, p.ry * 0.2, -0.18);
      ctx.fill();
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.2;
      const glints = p.id === 0 ? 12 : 4;
      for (let i = 0; i < glints; i++) {
        const gx = p.cx + Math.sin(i * 12.9898) * p.rx * 0.78 + Math.sin(t * 0.35 + i) * 9;
        const gy = p.cy + Math.cos(i * 78.233) * p.ry * 0.78;
        const len = 7 + (i % 3) * 4;
        ctx.strokeStyle = `rgba(255,255,255,${0.28 + 0.24 * Math.sin(t * 1.3 + i * 2.1)})`;
        ctx.beginPath();
        ctx.moveTo(gx - len, gy);
        ctx.lineTo(gx + len, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 5;
      ctx.stroke(water);

      for (const r of this.ripples) {
        if (r.pond !== p.id || r.life < 0) continue;
        const u = r.life / r.ttl;
        const rad = 6 + r.max * (1 - (1 - u) * (1 - u));
        ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - u)})`;
        ctx.lineWidth = r.w * (1 - u * 0.6);
        ell(ctx, r.x, r.y, rad, rad * 0.45);
        ctx.stroke();
      }
      if (p.id === 0) this.drawPads();
      ctx.restore();
    }
  }

  drawPads() {
    const ctx = this.ctx, t = this.time;
    for (const pad of this.sim.world.pads) {
      const y = pad.y + pad.bob * 2.5;
      ctx.fillStyle = 'rgba(20,96,130,0.22)';
      ell(ctx, pad.x + 2, y + 4, pad.r, pad.r * PAD_FLAT);
      ctx.fill();

      ctx.save();
      ctx.translate(pad.x, y);
      ctx.scale(1 + pad.bob * 0.015, PAD_FLAT * (1 - pad.bob * 0.02));
      ctx.rotate(pad.rot + Math.sin(t * 0.4 + pad.phase) * 0.06);
      const g = ctx.createRadialGradient(-pad.r * 0.3, -pad.r * 0.4, 2, 0, 0, pad.r);
      g.addColorStop(0, '#8fdd82');
      g.addColorStop(1, '#46aa5e');
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, pad.r, 0.24, TAU - 0.24);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2f8d4e';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(47,141,78,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 7; i++) {
        const a = 0.24 + (i / 7) * (TAU - 0.48);
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * pad.r * 0.82, Math.sin(a) * pad.r * 0.82);
      }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(pad.x, y, pad.r * 0.78, pad.r * PAD_FLAT * 0.78, 0, Math.PI * 1.08, Math.PI * 1.42);
      ctx.stroke();

      if (pad.flower) {
        const fx = pad.x + pad.r * 0.48, fy = y - pad.r * 0.12;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          ctx.fillStyle = i % 2 ? '#ffb4d2' : '#ff8fbd';
          ell(ctx, fx + Math.cos(a) * 4.6, fy + Math.sin(a) * 2.9, 4.4, 2.9, a);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe17a';
        ell(ctx, fx, fy - 0.6, 2.7, 2);
        ctx.fill();
      }
    }
  }

  padBob(f) {
    return f.state === 'pad' && f.pad >= 0 ? this.sim.world.pads[f.pad].bob * 2.5 : 0;
  }

  drawShadows() {
    const ctx = this.ctx;
    for (const f of this.sim.frogs) {
      if (f.state === 'swim') continue;
      const k = 1 / (1 + f.z / 150);
      ctx.fillStyle = `rgba(28,72,44,${0.05 + 0.19 * k})`;
      ell(ctx, f.x, f.y + 1.5 + this.padBob(f), 18.5 * f.size * k, 6.2 * f.size * k);
      ctx.fill();
    }
    const h = this.sim.held;
    if (h) {
      // A ring on the ground shows where the frog will come down.
      const world = this.sim.world;
      const pond = pondAt(world, h.x, h.y);
      const pi = pond && pond.id === 0 ? padAt(world, h.x, h.y, 0.95) : -1;
      const onPad = pi >= 0 && world.pads[pi].occupant === null;
      const col = onPad ? '255,226,110' : pond ? '255,255,255' : '255,255,255';
      ctx.fillStyle = `rgba(${col},${pond ? 0.2 : 0.14})`;
      ell(ctx, h.x, h.y + 1.5, 27, 10.5);
      ctx.fill();
      ctx.strokeStyle = `rgba(${col},0.9)`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -this.time * 22;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  lookFor(f, pointerWorld) {
    if (f.state === 'held') return { x: 0, y: 0.75 };
    if (f.state === 'air' && !f.gentle) return { x: Math.sign(f.vx) * 0.5, y: f.vz > 0 ? -0.6 : 0.6 };
    let tx = null, ty = 0;
    for (const o of this.sim.frogs) {
      if (o === f || (o.state !== 'held' && o.state !== 'air')) continue;
      if (Math.hypot(o.x - f.x, o.y - f.y) < 460) { tx = o.x; ty = o.y - o.z - 30; break; }
    }
    if (tx === null && pointerWorld && Math.hypot(pointerWorld.x - f.x, pointerWorld.y - f.y) < 260) {
      tx = pointerWorld.x; ty = pointerWorld.y;
    }
    if (tx === null) return { x: f.face * 0.45, y: 0.12 };
    const dx = tx - f.x, dy = ty - (f.y - f.z - FROG_EYES * FROG_SCALE * f.size);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 40);
    return { x: (dx / d) * k, y: (dy / d) * k };
  }

  drawSprites(view, pointerWorld) {
    const ctx = this.ctx;
    const props = this.sim.world.props;
    const ground = [], above = [];
    for (const f of this.sim.frogs) (f.state === 'held' || (f.state === 'air' && f.z > 55) ? above : ground).push(f);
    ground.sort((a, b) => a.y - b.y);

    // Props are already sorted top to bottom; find the first one in view.
    let lo = 0, hi = props.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (props[m].y < view.y0) lo = m + 1; else hi = m;
    }
    let gi = 0;
    const frogsUpTo = (y) => {
      while (gi < ground.length && ground[gi].y <= y) {
        const f = ground[gi++];
        drawFrog(ctx, f, this.lookFor(f, pointerWorld), this.padBob(f));
      }
    };
    for (let i = lo; i < props.length; i++) {
      const p = props[i];
      if (p.y > view.y1) break;
      if (p.x < view.x0 || p.x > view.x1) continue;
      frogsUpTo(p.y);
      this.drawProp(p);
    }
    frogsUpTo(Infinity);
    above.sort((a, b) => a.z - b.z);
    for (const f of above) drawFrog(ctx, f, this.lookFor(f, pointerWorld));
  }

  drawProp(p) {
    const ctx = this.ctx, t = this.time;
    const sway = Math.sin(t * 1.4 + p.seed * 40);
    const { x, y, s } = p;
    switch (p.type) {
      case 'tuft': {
        ctx.fillStyle = p.seed < 0.5 ? '#8bcd62' : '#9bd670';
        ctx.beginPath();
        for (let i = -1; i <= 1; i++) {
          const bx = x + i * 3.2, tip = sway * 1.3 + i * 3.4;
          ctx.moveTo(bx - 1.7, y);
          ctx.quadraticCurveTo(bx + tip * 0.4, y - 8 * s, bx + tip, y - (12 + (i === 0 ? 3 : 0)) * s);
          ctx.quadraticCurveTo(bx + tip * 0.5 + 1.2, y - 6 * s, bx + 1.7, y);
        }
        ctx.fill();
        break;
      }
      case 'flower': {
        const hx = x + sway * 1.2, hy = y - 11 * s;
        ctx.strokeStyle = '#6fba55';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x, y - 6 * s, hx, hy);
        ctx.stroke();
        ctx.fillStyle = PETALS[p.color];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + p.seed * 6;
          ell(ctx, hx + Math.cos(a) * 3.3 * s, hy + Math.sin(a) * 2.9 * s, 2.9 * s, 2.9 * s);
          ctx.fill();
        }
        ctx.fillStyle = CENTRES[p.color];
        ell(ctx, hx, hy, 2.2 * s, 2.1 * s);
        ctx.fill();
        break;
      }
      case 'mushroom': {
        ctx.fillStyle = 'rgba(28,72,44,0.16)';
        ell(ctx, x, y + 1, 11 * s, 3.6 * s);
        ctx.fill();
        ctx.fillStyle = '#fff3dc';
        ctx.strokeStyle = 'rgba(150,110,80,0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x - 4.5 * s, y - 11 * s, 9 * s, 12 * s, 4 * s);
        ctx.fill(); ctx.stroke();
        const g = ctx.createLinearGradient(0, y - 25 * s, 0, y - 8 * s);
        if (p.color === 0) { g.addColorStop(0, '#ff8177'); g.addColorStop(1, '#e2485a'); }
        else { g.addColorStop(0, '#ffc266'); g.addColorStop(1, '#f08a3c'); }
        ctx.beginPath();
        ctx.moveTo(x - 12.5 * s, y - 9 * s);
        ctx.bezierCurveTo(x - 13 * s, y - 27 * s, x + 13 * s, y - 27 * s, x + 12.5 * s, y - 9 * s);
        ctx.quadraticCurveTo(x, y - 5.5 * s, x - 12.5 * s, y - 9 * s);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = p.color === 0 ? 'rgba(150,40,60,0.55)' : 'rgba(170,90,30,0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        for (const [dx, dy, r] of [[-5.5, -15, 2.3], [3.5, -18.5, 2.8], [7.5, -12.5, 1.7], [-1, -11.5, 1.4]]) {
          ell(ctx, x + dx * s, y + dy * s, r * s, r * 0.8 * s);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ell(ctx, x - 6 * s, y - 20.5 * s, 4 * s, 1.6 * s, -0.5);
        ctx.fill();
        break;
      }
      case 'pebble': {
        ctx.fillStyle = 'rgba(28,72,44,0.15)';
        ell(ctx, x + 1, y + 1, 8.5 * s, 3.4 * s);
        ctx.fill();
        const g = ctx.createLinearGradient(0, y - 9 * s, 0, y + 2);
        g.addColorStop(0, '#dfe5ea');
        g.addColorStop(1, '#a3afba');
        ctx.fillStyle = g;
        ell(ctx, x, y - 3.5 * s, 8 * s, 5.2 * s, p.seed - 0.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ell(ctx, x - 2.5 * s, y - 5.8 * s, 2.6 * s, 1.1 * s, -0.4);
        ctx.fill();
        break;
      }
      case 'reed': {
        ctx.lineCap = 'round';
        for (let i = 0; i < p.n; i++) {
          const bx = x + (i - (p.n - 1) / 2) * 6;
          const h = (30 + ((p.seed * 97 + i * 31) % 14)) * s;
          const tipX = bx + sway * 2.4 + (i - 1) * 2;
          ctx.strokeStyle = '#69ad4e';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(bx, y);
          ctx.quadraticCurveTo(bx, y - h * 0.6, tipX, y - h);
          ctx.stroke();
          ctx.strokeStyle = '#8c5a3a';
          ctx.lineWidth = 5.2;
          ctx.beginPath();
          ctx.moveTo(tipX - sway * 0.3, y - h + 9 * s);
          ctx.lineTo(tipX, y - h + 1);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(tipX - 1.4 - sway * 0.3, y - h + 8 * s);
          ctx.lineTo(tipX - 1.4, y - h + 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#7cc05a';
        ctx.beginPath();
        ctx.moveTo(x - 2, y);
        ctx.quadraticCurveTo(x - 10 + sway, y - 14 * s, x - 14 + sway * 2, y - 20 * s);
        ctx.quadraticCurveTo(x - 6 + sway, y - 10 * s, x + 2, y);
        ctx.fill();
        break;
      }
      case 'bush': {
        const r = 30 * s;
        ctx.fillStyle = 'rgba(20,60,36,0.22)';
        ell(ctx, x, y + 2, r * 1.35, r * 0.34);
        ctx.fill();
        const lumps = [[-0.62, -0.5, 0.7], [0.62, -0.48, 0.72], [0, -0.82, 0.9]];
        ctx.fillStyle = '#3d9853';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r, y + dy * r, r * k, r * k); ctx.fill(); }
        ctx.fillStyle = '#56b565';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r - r * 0.08, y + dy * r - r * 0.1, r * k * 0.8, r * k * 0.78); ctx.fill(); }
        ctx.fillStyle = '#7fd27c';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r - r * 0.2, y + dy * r - r * 0.26, r * k * 0.42, r * k * 0.34, -0.4); ctx.fill(); }
        if (p.seed > 0.6) {
          ctx.fillStyle = p.seed > 0.8 ? '#ff7f9f' : '#fff4b0';
          for (const [dx, dy] of [[-0.5, -0.4], [0.3, -0.9], [0.7, -0.35], [0.05, -0.45]]) {
            ell(ctx, x + dx * r, y + dy * r, 2.6, 2.6);
            ctx.fill();
          }
        }
        break;
      }
      case 'tree': {
        const r = 44 * s;
        ctx.fillStyle = 'rgba(20,60,36,0.22)';
        ell(ctx, x, y + 2, r * 0.9, r * 0.24);
        ctx.fill();
        ctx.fillStyle = '#a27150';
        ctx.beginPath();
        ctx.roundRect(x - 7 * s, y - 34 * s, 14 * s, 36 * s, 5 * s);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.roundRect(x - 5 * s, y - 30 * s, 3.5 * s, 28 * s, 2 * s);
        ctx.fill();
        const cy = y - 34 * s - r * 0.78 + sway * 0.6;
        const lumps = [[-0.55, 0.22, 0.66], [0.55, 0.22, 0.66], [0, -0.08, 1]];
        ctx.fillStyle = '#358c53';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r, cy + dy * r, r * k, r * k * 0.94); ctx.fill(); }
        ctx.fillStyle = '#48a862';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r - r * 0.07, cy + dy * r - r * 0.09, r * k * 0.82, r * k * 0.78); ctx.fill(); }
        ctx.fillStyle = '#6cc779';
        for (const [dx, dy, k] of lumps) { ell(ctx, x + dx * r - r * 0.2, cy + dy * r - r * 0.26, r * k * 0.44, r * k * 0.34, -0.4); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ell(ctx, x - r * 0.3, cy - r * 0.5, r * 0.22, r * 0.1, -0.5);
        ctx.fill();
        break;
      }
    }
  }

  drawButterflies() {
    const ctx = this.ctx, t = this.time;
    for (const b of this.butterflies) {
      const x = b.hx + Math.sin(t * 0.5 * b.a + b.ph) * 95 + Math.sin(t * 1.3 + b.ph) * 22;
      const y = b.hy + Math.cos(t * 0.4 * b.b + b.ph) * 64 + Math.cos(t * 1.1 + b.ph) * 14;
      const z = 34 + Math.sin(t * 2 + b.ph) * 8;
      const flap = 0.2 + 0.8 * Math.abs(Math.sin(t * 14 + b.ph));
      ctx.fillStyle = 'rgba(28,72,44,0.12)';
      ell(ctx, x, y, 5, 2);
      ctx.fill();
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(x, y - z);
        ctx.scale(side * flap, 1);
        ctx.fillStyle = b.col;
        ell(ctx, 4.6, -2.4, 4.8, 5.6, 0.35);
        ctx.fill();
        ctx.fillStyle = b.col2;
        ell(ctx, 3.6, 3.6, 3.2, 3.6, -0.2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = '#5a4a44';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - z - 4);
      ctx.lineTo(x, y - z + 4);
      ctx.stroke();
    }
  }

  drawFx() {
    const ctx = this.ctx;
    for (const p of this.fx) {
      if (p.life < 0) continue;
      const u = p.life / p.ttl;
      const x = p.x, y = p.y - p.z;
      switch (p.kind) {
        case 'drop':
          ctx.fillStyle = 'rgba(220,248,255,0.95)';
          ctx.strokeStyle = 'rgba(70,170,214,0.55)';
          ctx.lineWidth = 0.7;
          ell(ctx, x, y, p.r, p.r * 1.15);
          ctx.fill(); ctx.stroke();
          break;
        case 'dust':
          ctx.fillStyle = `rgba(255,255,242,${0.7 * (1 - u)})`;
          ell(ctx, x, y, p.r * (0.6 + u), p.r * (0.6 + u) * 0.8);
          ctx.fill();
          break;
        case 'heart': {
          const sc = p.r * Math.min(1, u * 6) * (u > 0.75 ? (1 - u) * 4 : 1);
          const hx = x + Math.sin(p.life * 4 + p.ph) * 4;
          ctx.save();
          ctx.translate(hx, y);
          ctx.scale(sc / 10, sc / 10);
          ctx.beginPath();
          ctx.moveTo(0, 8);
          ctx.bezierCurveTo(-13, -1, -7.5, -11, 0, -4.5);
          ctx.bezierCurveTo(7.5, -11, 13, -1, 0, 8);
          ctx.fillStyle = '#ff6b90';
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ell(ctx, -4.2, -4.2, 2.2, 1.4, -0.6);
          ctx.fill();
          ctx.restore();
          break;
        }
        case 'star':
          ctx.globalAlpha = Math.min(1, (1 - u) * 2.5);
          star(ctx, x, y, p.r * (1 - u * 0.4), '#ffe066', '#f2a81d');
          ctx.globalAlpha = 1;
          break;
        case 'leaf':
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.min(1, (1 - u) * 3);
          ctx.fillStyle = p.col;
          ell(ctx, 0, 0, p.r * 1.5, p.r * 0.7);
          ctx.fill();
          ctx.restore();
          ctx.globalAlpha = 1;
          break;
      }
    }
  }

  // Name labels are drawn in screen space so they stay readable at any zoom.
  drawTags() {
    const ctx = this.ctx, cam = this.cam;
    ctx.font = '700 14px ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.sim.frogs) {
      if (f.tag <= 0) continue;
      const a = Math.min(1, f.tag * 4);
      const top = (f.state === 'swim' ? 40 : FROG_TOP + 4) * FROG_SCALE;
      const s = cam.toScreen(f.x, f.y - f.z - top * f.size);
      const w = ctx.measureText(f.name).width + 20, h = 24;
      const x = Math.max(w / 2 + 6, Math.min(cam.vw - w / 2 - 6, s.x));
      const y = Math.max(h / 2 + 6, s.y - 8);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(40,80,50,0.18)';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2 + 2, w, h, 12);
      ctx.fill();
      ctx.fillStyle = '#fffdf3';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 12);
      ctx.fill();
      ctx.fillStyle = '#3d6b46';
      ctx.fillText(f.name, x, y + 0.5);
      ctx.globalAlpha = 1;
    }
  }
}
