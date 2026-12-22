// Pixel-art toolkit for the level pictures. Everything is drawn in code, on a
// small grid, in a fixed 16-colour palette. Read STYLE.md before drawing.
//
//   const s = scene(24, 24, 'C');      // the picture: every cell filled
//   const cup = layer(24, 24);         // a see-through layer to build a thing on
//   cup.ell(11, 13, 7, 5, 'W').outline().shade('W');
//   s.draw(cup);
//
// Coordinates: x right, y down, (0,0) top left. Shapes take inclusive pixel
// bounds or a centre and radii (halves such as 11.5 are fine and often needed
// for even widths). A colour is one palette letter; '.' rubs out.

export const PALETTE = {
  K: '#2b2d3a', // black: outlines, night
  W: '#f6f3ea', // white
  S: '#a3abbb', // silver grey: metal, stone, shadow on white
  R: '#e5484d', // red
  O: '#f5933a', // orange
  Y: '#f3d34a', // yellow
  G: '#46b85e', // green
  D: '#1f7d4f', // dark green: shadow on green, pine
  C: '#6fd3e6', // sky blue
  B: '#3f74e0', // blue
  V: '#33409a', // navy: shadow on blue and purple, deep night
  P: '#a66bf0', // purple
  M: '#ff8fc0', // pink
  U: '#8e2f5c', // plum: shadow on red and pink
  N: '#96603a', // brown
  A: '#f2c79a', // sand: skin, bread, light wood
};

// The lighter and darker neighbour of each colour: [highlight, shadow].
export const RAMP = {
  K: ['S', 'K'], W: ['W', 'S'], S: ['W', 'V'], R: ['M', 'U'], O: ['Y', 'R'], Y: ['W', 'O'],
  G: ['Y', 'D'], D: ['G', 'V'], C: ['W', 'B'], B: ['C', 'V'], V: ['B', 'K'], P: ['M', 'V'],
  M: ['W', 'R'], U: ['R', 'K'], N: ['A', 'K'], A: ['W', 'N'],
};

const round = Math.round;

export class Layer {
  constructor(w, h, fill = null) {
    this.w = w; this.h = h;
    this.g = Array.from({ length: h }, () => new Array(w).fill(fill));
  }

  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inside(x, y) ? this.g[y][x] : null; }
  set(x, y, c) { if (this.inside(x, y)) this.g[y][x] = c === '.' ? null : c; return this; }
  clone() { const l = new Layer(this.w, this.h); l.g = this.g.map((r) => r.slice()); return l; }

  // Calls fn(x, y) for every cell; fills those where it returns true.
  where(test, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (test(x, y)) this.set(x, y, c);
    return this;
  }

  // ----- shapes -----

  // Single pixels: px('K', [3, 4], [5, 4])
  px(c, ...pts) { for (const [x, y] of pts) this.set(x, y, c); return this; }

  rect(x0, y0, x1, y1, c) { return this.where((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, c); }

  // Rectangle with the corners rounded off by r pixels.
  rrect(x0, y0, x1, y1, r, c) {
    return this.where((x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
  }

  // Ellipse by centre and radii. For a 10-wide circle use cx = 4.5 or similar, r = 5.
  ell(cx, cy, rx, ry, c) { return this.where((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); }
  circ(cx, cy, r, c) { return this.ell(cx, cy, r, r, c); }

  // Filled polygon through the given corners.
  poly(pts, c) {
    return this.where((x, y) => {
      let hit = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi + 0.01) hit = !hit;
      }
      if (hit) return true;
      // corners and edges count too, so thin shapes do not vanish
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[j], [bx, by] = pts[i], l2 = (bx - ax) ** 2 + (by - ay) ** 2;
        const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2)) : 0;
        if ((x - ax - t * (bx - ax)) ** 2 + (y - ay - t * (by - ay)) ** 2 <= 0.2) return true;
      }
      return false;
    }, c);
  }

  // Draws a path through points. One pixel thick paths are tidied so that they
  // never double up at a bend; thicker ones are dabbed with a round brush.
  stroke(points, c, t = 1) {
    if (t > 1) { for (const [x, y] of points) this.dab(x, y, c, t); return this; }
    const path = [];
    for (const [fx, fy] of points) {
      const x = round(fx), y = round(fy), last = path[path.length - 1];
      if (!last || last[0] !== x || last[1] !== y) path.push([x, y]);
    }
    for (let i = 1; i < path.length - 1; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i + 1];
      if (Math.abs(ax - bx) === 1 && Math.abs(ay - by) === 1) path.splice(i--, 1); // the corner of an L
    }
    for (const [x, y] of path) this.set(x, y, c);
    return this;
  }

  // Straight line, t pixels thick.
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
    return this.stroke(pts, c, t);
  }

  // Curve from a to c, pulled towards b (a quadratic Bezier), t pixels thick.
  curve(a, b, c, col, t = 1) {
    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const u = i / 80, v = 1 - u;
      pts.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return this.stroke(pts, col, t);
  }

  // Part of an ellipse's edge, from angle a0 to a1 in degrees (0 = right, 90 = down, 270 = up).
  arc(cx, cy, rx, ry, a0, a1, c, t = 1) {
    const steps = Math.ceil((Math.abs(a1 - a0) / 360) * 10 * Math.max(rx, ry)) + 4, pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return this.stroke(pts, c, t);
  }

  // Five-pointed star, r from centre to tip. inner: how deep the notches go (0.38 to 0.5 look right).
  star(cx, cy, r, c, inner = 0.45) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * inner : r;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return this.poly(pts, c);
  }

  // Heart, w pixels wide, with its top edge at y.
  heart(cx, y, w, c) {
    const r = w / 4;
    return this.circ(cx - r, y + r, r + 0.3, c).circ(cx + r, y + r, r + 0.3, c)
      .poly([[cx - w / 2 - 0.2, y + r + 0.3], [cx + w / 2 + 0.2, y + r + 0.3], [cx, y + w * 0.92]], c);
  }

  // Four-pointed twinkle: arm = 1 is a plus sign, 2 has longer arms.
  twinkle(x, y, c, arm = 1) {
    for (let d = -arm; d <= arm; d++) { this.set(x + d, y, c); this.set(x, y + d, c); }
    return this;
  }

  // Puffy cloud, w pixels wide, flat underneath, with its base on row y.
  cloud(cx, y, w, c) {
    const r = w / 5;
    return this.circ(cx - w * 0.25, y - r * 0.8, r, c).circ(cx + w * 0.2, y - r * 0.9, r * 1.15, c).circ(cx, y - r * 1.5, r * 1.25, c)
      .rect(round(cx - w / 2 + 1), y - round(r * 0.9), round(cx + w / 2 - 1), y, c);
  }

  dab(x, y, c, t = 1) {
    if (t <= 1) return this.set(round(x), round(y), c);
    const r = t / 2;
    for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
      if ((xx - x) ** 2 + (yy - y) ** 2 <= r * r + 0.3) this.set(xx, yy, c);
    }
    return this;
  }

  // Stamps a little hand-drawn bitmap with its top left at (x, y). '.' and ' '
  // are see-through. rows(3, 4, ['.KK.', 'KWWK', '.KK.'])
  rows(x, y, lines) {
    lines.forEach((line, dy) => [...line].forEach((c, dx) => { if (c !== '.' && c !== ' ') this.set(x + dx, y + dy, c); }));
    return this;
  }

  // Flood fill: recolours the joined-up area of one colour that contains (x, y).
  fill(x, y, c) {
    const from = this.get(x, y), to = c === '.' ? null : c;
    if (!this.inside(x, y) || from === to) return this;
    const stack = [[x, y]];
    while (stack.length) {
      const [px, py] = stack.pop();
      if (!this.inside(px, py) || this.g[py][px] !== from) continue;
      this.g[py][px] = to;
      stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }
    return this;
  }

  // Recolours every `from` cell (where test passes, if a test is given).
  swap(from, to, test) { return this.where((x, y) => this.g[y][x] === from && (!test || test(x, y)), to); }

  // ----- whole-layer moves -----

  // Copies the left side onto the right, about a vertical line. axis is the x of
  // the line: 11.5 mirrors columns 0..11 onto 23..12; 12 keeps column 12 as the middle.
  mirror(axis) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < axis; x++) {
      const m = round(2 * axis - x);
      if (m !== x && this.inside(m, y)) this.g[y][m] = this.g[y][x];
    }
    return this;
  }

  flipX() { for (const r of this.g) r.reverse(); return this; }

  shift(dx, dy) {
    const old = this.g;
    this.g = Array.from({ length: this.h }, () => new Array(this.w).fill(null));
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (old[y][x] !== null) this.set(x + dx, y + dy, old[y][x]);
    return this;
  }

  // Paints another layer on top of this one (its see-through cells leave this one alone).
  draw(other, dx = 0, dy = 0) {
    for (let y = 0; y < other.h; y++) for (let x = 0; x < other.w; x++) if (other.g[y][x] !== null) this.set(x + dx, y + dy, other.g[y][x]);
    return this;
  }

  // ----- finishing -----

  // Dark line round the outside of everything drawn so far (grows the shape by
  // one pixel). diag: true also fills the diagonal corners, for a heavier line.
  outline(c = 'K', { diag = false } = {}) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.g[y][x] !== null) continue;
      const near = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1) ||
        (diag && (this.get(x - 1, y - 1) || this.get(x + 1, y - 1) || this.get(x - 1, y + 1) || this.get(x + 1, y + 1)));
      if (near) add.push([x, y]);
    }
    for (const [x, y] of add) this.g[y][x] = c;
    return this;
  }

  // Recolours the cells of `base` that lie along the given sides of their area.
  // sides: any of t, l, b, r. depth: how many pixels in from the edge.
  // An edge is wherever the next cell is not `base` (or, with `against`, only
  // where it is one of those colours, e.g. against: 'K' for the outline only).
  edge(base, to, sides, { depth = 1, against = null } = {}) {
    const step = { t: [0, -1], l: [-1, 0], b: [0, 1], r: [1, 0] }, hits = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.g[y][x] !== base) continue;
      let hit = false;
      for (const s of sides) {
        for (let d = 1; d <= depth && !hit; d++) {
          const nx = x + step[s][0] * d, ny = y + step[s][1] * d, v = this.get(nx, ny);
          if (v === base) continue;
          hit = against === null ? true : (v !== null && against.includes(v)) || (v === null && against.includes('.'));
          break;
        }
        if (hit) break;
      }
      if (hit) hits.push([x, y]);
    }
    for (const [x, y] of hits) this.g[y][x] = to;
    return this;
  }

  // Shadow along the bottom and right of every `base` area (light comes from the top left).
  shade(base, lo = RAMP[base][1], opts = {}) { return this.edge(base, lo, opts.sides || 'br', opts); }

  // Light along the top and left of every `base` area. Use sparingly: a small
  // glint usually looks better than a whole lit edge.
  light(base, hi = RAMP[base][0], opts = {}) { return this.edge(base, hi, opts.sides || 'tl', opts); }

  // A small shine: the pixel at (x, y), plus one to the right and one below for n = 3.
  glint(x, y, c = 'W', n = 3) {
    this.set(x, y, c);
    if (n >= 2) this.set(x + 1, y, c);
    if (n >= 3) this.set(x, y + 1, c);
    return this;
  }

  // Checkerboard of `to` over the `from` cells inside a box: a half-tone between two colours.
  dither(x0, y0, x1, y1, from, to, phase = 0) {
    return this.where((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && this.g[y][x] === from && (x + y + phase) % 2 === 0, to);
  }

  // A simple cute face: two eyes `gap` pixels apart about cx, with a smile under
  // them. eyes: 'dot' (1 px), 'tall' (1x2), 'big' (2x2 with a shine), 'shut' (^ ^),
  // 'none'. mouth: 'smile', 'o', 'flat', 'grin', 'none'. blush: a colour, or null.
  face(cx, cy, { gap = 4, eyes = 'tall', mouth = 'smile', blush = 'M', ink = 'K' } = {}) {
    const l = round(cx - gap / 2), r = round(cx + gap / 2);
    for (const x of [l, r]) {
      if (eyes === 'dot') this.set(x, cy, ink);
      else if (eyes === 'tall') { this.set(x, cy, ink); this.set(x, cy - 1, ink); }
      else if (eyes === 'big') {
        const x0 = x === l ? x - 1 : x;
        this.rect(x0, cy - 1, x0 + 1, cy, ink).set(x0, cy - 1, 'W');
      } else if (eyes === 'shut') { this.set(x - 1, cy, ink); this.set(x, cy - 1, ink); this.set(x + 1, cy, ink); }
    }
    const mid = round(cx), my = cy + (eyes === 'big' ? 2 : 1);
    if (mouth === 'smile') { this.set(mid - 1, my, ink); this.set(mid, my + (gap >= 4 ? 1 : 0), ink); this.set(mid + 1, my, ink); if (gap < 4) this.set(mid, my, ink); }
    else if (mouth === 'grin') { this.rect(mid - 1, my, mid + 1, my, ink); this.set(mid - 2, my - 1, ink); this.set(mid + 2, my - 1, ink); }
    else if (mouth === 'o') this.set(mid, my, ink);
    else if (mouth === 'flat') this.rect(mid - 1, my, mid + 1, my, ink);
    if (blush) { this.set(l - 2, cy + 1, blush); this.set(r + 2, cy + 1, blush); if (gap >= 5) { this.set(l - 1, cy + 1, blush); this.set(r + 1, cy + 1, blush); } }
    return this;
  }

  // ----- backgrounds (meant for the scene, before the subject is drawn on) -----

  // Horizontal band from row y0 to y1.
  band(y0, y1, c) { return this.rect(0, y0, this.w - 1, y1, c); }

  // Polka dots of c on a grid, every sx across and sy down, alternate rows offset.
  dots(c, sx = 6, sy = 6, { x0 = 2, y0 = 2, y1 = this.h - 1, only = null } = {}) {
    for (let y = y0, row = 0; y <= y1; y += sy, row++) for (let x = x0 + (row % 2 ? sx / 2 : 0); x < this.w; x += sx) {
      if (only === null || this.get(round(x), y) === only) this.set(round(x), y, c);
    }
    return this;
  }

  // Diagonal stripes of c, `wide` thick every `every` pixels, over cells of colour `only` (or all).
  stripes(c, every = 6, wide = 2, { only = null, y0 = 0, y1 = this.h - 1, lean = 1 } = {}) {
    return this.where((x, y) => y >= y0 && y <= y1 && (((x + lean * y) % every) + every) % every < wide && (only === null || this.g[y][x] === only), c);
  }

  // Checkerboard of two colours in squares of `size`, between rows y0 and y1.
  checker(y0, y1, size, c1, c2) {
    return this.where((x, y) => y >= y0 && y <= y1 && (Math.floor(x / size) + Math.floor((y - y0) / size)) % 2 === 0, c1)
      .where((x, y) => y >= y0 && y <= y1 && (Math.floor(x / size) + Math.floor((y - y0) / size)) % 2 === 1, c2);
  }

  // n single pixels (or little plus-shaped stars with plus: true) of c scattered
  // over cells of colour `only`, always the same for the same seed. Keeps `clear`
  // pixels away from anything on the `avoid` layer.
  sprinkle(c, n, seed = 1, { only = null, avoid = null, clear = 2, plus = false, y0 = 0, y1 = this.h - 1 } = {}) {
    let a = seed * 7919 + 13;
    const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    const placed = [];
    for (let tries = 0; tries < 600 && placed.length < n; tries++) {
      const x = 1 + Math.floor(rnd() * (this.w - 2)), y = Math.max(1, y0) + Math.floor(rnd() * (Math.min(this.h - 2, y1) - Math.max(1, y0) + 1));
      if (only !== null && this.g[y][x] !== only) continue;
      if (placed.some(([px, py]) => Math.abs(px - x) < 4 && Math.abs(py - y) < 4)) continue;
      let ok = true;
      if (avoid) for (let dy = -clear; dy <= clear && ok; dy++) for (let dx = -clear; dx <= clear; dx++) if (avoid.get(x + dx, y + dy) !== null) { ok = false; break; }
      if (!ok) continue;
      placed.push([x, y]);
      this.set(x, y, c);
      if (plus) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (only === null || this.get(x + dx, y + dy) === only) this.set(x + dx, y + dy, c);
    }
    return this;
  }

  // The finished picture as rows of letters. Throws if any cell is empty or not in the palette.
  toRows() {
    return this.g.map((r, y) => r.map((c, x) => {
      if (c === null || !(c in PALETTE)) throw new Error(`cell ${x},${y} is ${c === null ? 'empty' : `"${c}", not a palette letter`}`);
      return c;
    }).join(''));
  }
}

export const layer = (w, h) => new Layer(w, h);
export const scene = (w, h, bg) => new Layer(w, h, bg);
