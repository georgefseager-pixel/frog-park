// The ground a fight happens on: what blocks what, who can see what, and how far anybody can get.
// Everything that can change during a fight lives in the plain object `f`, so a fight can be saved as it stands.
import { T } from '../data/tuning.js';

export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // north, east, south, west
export const WALL = { wall: 9, brick: 1.6, window: 0.7, rail: 0.7, parapet: 0.7, stage: 1.2 };   // stage: the rail round something raised
const LOW = 0.5, HIGH = 1.15;

export class Field {
  constructor(level, f) { this.level = level; this.w = level.w; this.h = level.h; this.f = f || Field.fresh(level); }

  static fresh(level) {
    const n = level.w * level.h, f = { block: Array(n).fill(0), stand: Array(n).fill(0), east: Array(n).fill(0), south: Array(n).fill(0), gone: [] };
    level.ground.forEach((row, z) => [...row].forEach((c, x) => { if (c === '#') { const i = z * level.w + x; f.block[i] = 9; f.stand[i] = -1; } if (c === 'w') f.stand[z * level.w + x] = -1; }));
    for (const w of level.walls) (w.side === 'e' ? f.east : f.south)[w.z * level.w + w.x] = WALL[w.kind];
    for (const p of level.props) for (let z = p.z; z < p.z + p.d; z++) for (let x = p.x; x < p.x + p.w; x++) {
      const i = z * level.w + x; f.block[i] = p.h; f.stand[i] = p.top ? p.h : -1;
    }
    return f;
  }

  i(x, z) { return z * this.w + x; }
  inside(x, z) { return x >= 0 && z >= 0 && x < this.w && z < this.h; }
  standAt(x, z) { return this.inside(x, z) ? this.f.stand[this.i(x, z)] : -1; }
  propAt(x, z) { const k = this.level.props.findIndex((p, n) => !this.f.gone.includes(n) && x >= p.x && x < p.x + p.w && z >= p.z && z < p.z + p.d); return k; }

  // height of the wall on the d side of a tile
  wall(x, z, d) {
    const rim = this.level.rim ?? 9; if (d === 0) return z > 0 ? this.f.south[this.i(x, z - 1)] : rim; if (d === 1 && x === this.w - 1 || d === 2 && z === this.h - 1) return rim;
    if (d === 1) return this.f.east[this.i(x, z)];
    if (d === 2) return this.f.south[this.i(x, z)];
    return x > 0 ? this.f.east[this.i(x - 1, z)] : rim;
  }

  // how high the shelter on the d side of a tile is, measured from where you stand
  shelter(x, z, d) {
    const [dx, dz] = DIRS[d], base = Math.max(0, this.standAt(x, z)), nx = x + dx, nz = z + dz;
    const w = this.wall(x, z, d), b = this.inside(nx, nz) ? this.f.block[this.i(nx, nz)] : this.level.rim ?? 9;
    return Math.max(w, b) - base;
  }
  // 0 none, 1 low, 2 high, for each side
  covers(x, z) { return DIRS.map((_, d) => { const s = this.shelter(x, z, d); return s >= HIGH ? 2 : s >= LOW ? 1 : 0; }); }
  // the best cover a tile has against somebody at (ax, az)
  coverFrom(x, z, ax, az) {
    const vx = ax - x, vz = az - z, len = Math.hypot(vx, vz) || 1; let best = 0;
    this.covers(x, z).forEach((c, d) => { if (c > best && (vx * DIRS[d][0] + vz * DIRS[d][1]) / len > 0.3) best = c; });
    return best;
  }

  // ---- sight ----
  clear(ax, az, bx, bz) {
    if (az > bz || (az === bz && ax > bx)) return this.clear(bx, bz, ax, az);   // the same both ways
    const f = this.f, ha = Math.max(0, this.standAt(ax, az)) + T.eye, hb = Math.max(0, this.standAt(bx, bz)) + T.eye;
    const dx = bx - ax, dz = bz - az, sx = Math.sign(dx), sz = Math.sign(dz), nx = Math.abs(dx), nz = Math.abs(dz);
    const high = t => ha + (hb - ha) * t;
    const edgeX = (x, z, t) => f.east[this.i(sx > 0 ? x : x - 1, z)] <= high(t) + 0.02;
    const edgeZ = (x, z, t) => f.south[this.i(x, sz > 0 ? z : z - 1)] <= high(t) + 0.02;
    const open = (x, z, t) => f.block[this.i(x, z)] <= high(t) + 0.02;
    let x = ax, z = az, ix = 0, iz = 0, t = 0;
    while (ix < nx || iz < nz) {
      const tx = nx ? (ix + 0.5) / nx : 9, tz = nz ? (iz + 0.5) / nz : 9;
      if (Math.abs(tx - tz) < 1e-9) {              // exactly through a corner: fine if either way round it is
        const a = edgeX(x, z, tx) && open(x + sx, z, tx) && edgeZ(x + sx, z, tx), b = edgeZ(x, z, tx) && open(x, z + sz, tx) && edgeX(x, z + sz, tx);
        if (!a && !b) return false;
        x += sx; z += sz; ix++; iz++; t = tx;
      } else if (tx < tz) { if (!edgeX(x, z, tx)) return false; x += sx; ix++; t = tx; }
      else { if (!edgeZ(x, z, tz)) return false; z += sz; iz++; t = tz; }
      if (x === bx && z === bz) return true;
      const out = Math.min(nx ? (ix + 0.5) / nx : 9, nz ? (iz + 0.5) / nz : 9);
      if (!open(x, z, (t + out) / 2)) return false;
    }
    return true;
  }

  // Tiles somebody can lean out to when they have their back to high cover
  leans(x, z) {
    const out = [[x, z]], base = this.standAt(x, z);
    for (let d = 0; d < 4; d++) {
      if (this.shelter(x, z, d) < HIGH) continue;
      for (const s of [(d + 1) % 4, (d + 3) % 4]) {
        const nx = x + DIRS[s][0], nz = z + DIRS[s][1];
        if (this.wall(x, z, s) < HIGH && this.standAt(nx, nz) >= 0 && Math.abs(this.standAt(nx, nz) - base) < 0.4) out.push([nx, nz]);
      }
    }
    return out;
  }
  sees(ax, az, bx, bz, range = T.sight) {
    if (Math.hypot(ax - bx, az - bz) > range + 0.01) return false;
    if (this.clear(ax, az, bx, bz)) return true;
    const A = this.leans(ax, az), B = this.leans(bx, bz);
    return A.some(a => B.some(b => this.clear(a[0], a[1], b[0], b[1])));
  }
  // every tile in view from one spot, marked in `out`
  look(x, z, out, range = T.sight) {
    const from = this.leans(x, z), r = Math.ceil(range);
    for (let cz = Math.max(0, z - r); cz <= Math.min(this.h - 1, z + r); cz++) for (let cx = Math.max(0, x - r); cx <= Math.min(this.w - 1, x + r); cx++) {
      const i = this.i(cx, cz);
      if (!out[i] && Math.hypot(cx - x, cz - z) <= range + 0.01 && from.some(a => this.clear(a[0], a[1], cx, cz))) out[i] = 1;
    }
    return out;
  }

  // ---- getting about ----
  // can somebody step from a tile to the one next to it?  who: { climbs, smashes }
  step(x, z, dx, dz, who = {}) {
    const nx = x + dx, nz = z + dz;
    if (!this.inside(nx, nz)) return 0;
    let to = this.standAt(nx, nz), extra = 0;
    if (to < 0) { const p = who.smashes ? this.propAt(nx, nz) : -1; if (p < 0 || !this.level.props[p].low) return 0; to = 0; extra = 0.5; }
    const from = Math.max(0, this.standAt(x, z));
    if (to - from > 0.4 && !who.climbs) return 0;
    if (dx && dz) {   // no cutting corners
      if (Math.abs(to - from) > 0.4) return 0;
      if (!this.step(x, z, dx, 0, { climbs: who.climbs }) || !this.step(x, z, 0, dz, { climbs: who.climbs }) || !this.step(x + dx, z, 0, dz, { climbs: who.climbs }) || !this.step(x, z + dz, dx, 0, { climbs: who.climbs })) return 0;
      if (this.standAt(nx, nz) < 0) return 0;
      return 1.41;
    }
    const wall = this.wall(x, z, DIRS.findIndex(d => d[0] === dx && d[1] === dz));
    if (wall > 0.9 + from && !(who.climbs && wall < 2)) return 0;
    if (wall > 0) extra += 0.5;                       // over a sill
    if (to - from > 0.4) extra += 1;
    return 1 + extra;
  }
  // everywhere within `max` steps. taken: Set of tile numbers nobody can stop on or walk through.
  reach(x, z, max, taken = new Set(), who = {}) {
    const start = this.i(x, z), cost = new Map([[start, 0]]), prev = new Map(), open = [[0, x, z]];
    while (open.length) {
      let b = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[b][0]) b = k;
      const [c, cx, cz] = open.splice(b, 1)[0], ci = this.i(cx, cz);
      if (c > cost.get(ci)) continue;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const s = this.step(cx, cz, dx, dz, who); if (!s) continue;
        const ni = this.i(cx + dx, cz + dz), nc = c + s;
        if (nc > max + 0.01 || taken.has(ni) || (cost.has(ni) && cost.get(ni) <= nc + 1e-9)) continue;
        cost.set(ni, nc); prev.set(ni, ci); open.push([nc, cx + dx, cz + dz]);
      }
    }
    return { cost, prev, start, path: i => { const p = []; for (let k = i; k !== undefined; k = prev.get(k)) p.unshift([k % this.w, Math.floor(k / this.w)]); return p; } };
  }

  smash(n) {
    const p = this.level.props[n]; if (this.f.gone.includes(n)) return false;
    this.f.gone.push(n);
    for (let z = p.z; z < p.z + p.d; z++) for (let x = p.x; x < p.x + p.w; x++) { const i = this.i(x, z); this.f.block[i] = 0; this.f.stand[i] = 0; }
    return true;
  }
}
