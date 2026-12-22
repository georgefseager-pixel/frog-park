// Level pictures, drawn in code. Each is a full frame of big flat colour areas
// on a background. Preview: node pixel-clear/tools/pictures.mjs <folder>
// writes one <name>.json per picture.

export const PALETTE = {
  K: '#2b2d3a', W: '#f6f3ea', R: '#e5484d', O: '#f5933a', Y: '#f3d34a', G: '#46b85e',
  C: '#6fd3e6', B: '#3f74e0', P: '#a66bf0', N: '#96603a', M: '#ff8fc0',
};

function pic(w, h, bg) {
  const g = Array.from({ length: h }, () => new Array(w).fill(bg));
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const p = {
    put(c, ...pts) { for (const [x, y] of pts) if (inside(x, y)) g[y][x] = c; return p; },
    // Fills every cell passing test with c; with o, cells on the shape's rim get o.
    shape(test, c, o) {
      const m = (x, y) => inside(x, y) && test(x, y);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!m(x, y)) continue;
        const rim = o && !(m(x - 1, y) && m(x + 1, y) && m(x, y - 1) && m(x, y + 1));
        g[y][x] = rim ? o : c;
      }
      return p;
    },
    ell: (cx, cy, rx, ry, c, o) => p.shape((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c, o),
    rect: (x0, y0, x1, y1, c, o) => p.shape((x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, c, o),
    poly(pts, c, o) {
      return p.shape((x, y) => {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi + 0.01) hit = !hit;
        }
        return hit;
      }, c, o);
    },
    line(x0, y0, x1, y1, c) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) p.put(c, [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
      return p;
    },
    // Recolours cells of colour `from` that pass test.
    tint(test, from, to) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === from && test(x, y)) g[y][x] = to;
      return p;
    },
    rows: () => g.map((r) => r.join('')),
  };
  return p;
}

const S = 28;
export const PICTURES = {
  sailboat: () => pic(S, S, 'C')
    .ell(22, 5, 3.2, 3.2, 'Y')
    .rect(0, 20, 27, 27, 'B')
    .put('W', [2, 22], [3, 22], [4, 22], [20, 23], [21, 23], [22, 23], [9, 25], [10, 25], [11, 25], [24, 26], [25, 26])
    .rect(13, 2, 13, 18, 'K')
    .poly([[12.5, 3], [12.5, 16.5], [3, 16.5]], 'W', 'K')
    .poly([[14.5, 5], [14.5, 16.5], [23, 16.5]], 'R', 'K')
    .poly([[4, 17.5], [24, 17.5], [20.5, 22.5], [7.5, 22.5]], 'N', 'K'),

  mushroom: () => pic(S, S, 'C')
    .rect(0, 22, 27, 27, 'G')
    .rect(10, 14, 17, 24, 'W', 'K')
    .shape((x, y) => y <= 15 && ((x - 13.5) / 12) ** 2 + ((y - 15) / 11) ** 2 <= 1, 'R', 'K')
    .ell(8, 10, 1.8, 1.8, 'W').ell(14, 8, 2.3, 2.3, 'W').ell(20, 11, 1.8, 1.8, 'W').ell(4.5, 13.5, 1, 1, 'W')
    .put('Y', [3, 24], [4, 25], [22, 24], [23, 25], [24, 24]),

  house: () => pic(S, S, 'C')
    .ell(5, 5, 3.6, 1.8, 'W').ell(8, 4, 2.4, 1.6, 'W')
    .rect(0, 21, 27, 27, 'G')
    .rect(6, 12, 21, 22, 'Y', 'K')
    .poly([[2.5, 12.5], [13.5, 2.5], [24.5, 12.5]], 'R', 'K')
    .rect(12, 16, 15, 22, 'N', 'K')
    .rect(8, 14, 10, 17, 'B', 'K').rect(17, 14, 19, 17, 'B', 'K')
    .rect(18, 4, 20, 8, 'N', 'K'),

  rainbow: () => pic(S, S, 'C')
    .ell(13.5, 22, 14, 14, 'R').ell(13.5, 22, 12, 12, 'O').ell(13.5, 22, 10, 10, 'Y')
    .ell(13.5, 22, 8, 8, 'G').ell(13.5, 22, 6, 6, 'B').ell(13.5, 22, 4, 4, 'P').ell(13.5, 22, 2, 2, 'C')
    .rect(0, 23, 27, 27, 'G')
    .ell(3, 21.5, 3.6, 2.6, 'W').ell(24, 21.5, 3.6, 2.6, 'W')
    .ell(21, 3, 2.5, 2.5, 'Y'),

  fish: () => pic(S, S, 'B')
    .rect(0, 25, 27, 27, 'Y')
    .rect(2, 18, 3, 26, 'G').rect(5, 21, 5, 26, 'G').rect(24, 20, 25, 26, 'G')
    .poly([[20, 13.5], [27.5, 7], [27.5, 20]], 'O', 'K')
    .ell(12.5, 13.5, 9.5, 6.5, 'O', 'K')
    .tint((x) => x === 11 || x === 12 || x === 16 || x === 17, 'O', 'W')
    .ell(6.5, 11.5, 1.5, 1.5, 'W').put('K', [7, 12])
    .put('W', [3, 4], [4, 3], [8, 5], [22, 3], [23, 4]),

  cactus: () => pic(S, S, 'O')
    .ell(21, 6, 3.5, 3.5, 'Y')
    .rect(0, 22, 27, 27, 'N')
    .rect(4, 9, 7, 16, 'G', 'K').rect(7, 13, 11, 16, 'G', 'K')
    .rect(19, 7, 22, 14, 'G', 'K').rect(16, 11, 19, 14, 'G', 'K')
    .rect(10, 4, 16, 23, 'G', 'K')
    .put('G', [10, 14], [10, 15], [16, 12], [16, 13], [7, 14], [7, 15], [19, 12], [19, 13])
    .ell(13, 3.5, 1.8, 1.8, 'M')
    .put('W', [13, 8], [13, 12], [13, 16], [13, 20]),

  donut: () => pic(S, S, 'Y')
    .ell(13.5, 13.5, 11.5, 11.5, 'N', 'K')
    .ell(13.5, 13, 9.5, 9, 'M')
    .ell(13.5, 13.5, 3.6, 3.6, 'Y', 'K')
    .put('W', [8, 8], [9, 8], [18, 7], [19, 8], [20, 15], [21, 15], [7, 17], [8, 18])
    .put('B', [12, 6], [13, 6], [6, 12], [6, 13], [17, 19], [18, 19], [20, 11])
    .put('R', [10, 19], [11, 20], [16, 9], [15, 5], [9, 14]),

  butterfly: () => pic(S, S, 'G')
    .ell(7.5, 10, 6.5, 6.5, 'P', 'K').ell(19.5, 10, 6.5, 6.5, 'P', 'K')
    .ell(8.5, 19.5, 5.2, 4.6, 'O', 'K').ell(18.5, 19.5, 5.2, 4.6, 'O', 'K')
    .ell(7.5, 10, 2.6, 2.6, 'Y').ell(19.5, 10, 2.6, 2.6, 'Y')
    .ell(8.5, 19.5, 1.6, 1.6, 'W').ell(18.5, 19.5, 1.6, 1.6, 'W')
    .rect(13, 6, 14, 24, 'K')
    .put('K', [12, 4], [11, 3], [15, 4], [16, 3])
    .put('W', [2, 2], [25, 3], [3, 25], [24, 25]),

  cherries: () => pic(S, S, 'M')
    .line(9, 13, 15, 3, 'G').line(20, 14, 15, 3, 'G').line(10, 13, 16, 3, 'G').line(21, 14, 16, 3, 'G')
    .ell(20.5, 5, 4.5, 2.3, 'G', 'K')
    .ell(8.5, 19, 6, 6, 'R', 'K').ell(20, 20, 5.5, 5.5, 'R', 'K')
    .put('W', [6, 16], [6, 17], [7, 16], [18, 17], [18, 18], [19, 17]),

  owl: () => pic(S, S, 'B')
    .ell(22.5, 4.5, 3, 3, 'Y')
    .put('W', [3, 3], [8, 2], [16, 2], [25, 12], [2, 13])
    .rect(0, 24, 27, 25, 'N', 'K')
    .ell(13.5, 14, 8.5, 9.5, 'N', 'K')
    .ell(13.5, 17.5, 5, 5.5, 'W')
    .ell(10, 10, 2.8, 2.8, 'W', 'K').ell(17, 10, 2.8, 2.8, 'W', 'K')
    .put('K', [10, 10], [17, 10])
    .put('O', [13, 12], [14, 12], [13, 13], [14, 13], [10, 24], [11, 24], [16, 24], [17, 24]),

  planet: () => pic(S, S, 'K')
    .put('W', [3, 3], [24, 2], [6, 22], [22, 24], [10, 4], [25, 17], [2, 12], [17, 25])
    .shape((x, y) => y < 14 && ((x - 13.5) / 13.5) ** 2 + ((y - 14) / 4) ** 2 <= 1 && ((x - 13.5) / 10.5) ** 2 + ((y - 14) / 2.2) ** 2 > 1, 'Y')
    .ell(13.5, 13.5, 8.5, 8.5, 'O', 'N')
    .tint((x, y) => y === 9 || y === 10 || y === 17, 'O', 'R')
    .shape((x, y) => y >= 14 && ((x - 13.5) / 13.5) ** 2 + ((y - 14) / 4) ** 2 <= 1 && ((x - 13.5) / 10.5) ** 2 + ((y - 14) / 2.2) ** 2 > 1, 'Y')
    .ell(22, 22, 1.6, 1.6, 'C'),

  lighthouse: () => pic(S, S, 'C')
    .rect(0, 22, 27, 27, 'B')
    .put('W', [2, 24], [3, 24], [23, 25], [24, 25], [9, 26], [10, 26])
    .ell(13.5, 23.5, 9.5, 3, 'N', 'K')
    .poly([[9.5, 22.5], [11, 7.5], [17, 7.5], [18.5, 22.5]], 'W', 'K')
    .tint((x, y) => (y >= 10 && y <= 12) || (y >= 16 && y <= 18), 'W', 'R')
    .ell(5, 6, 3.6, 1.8, 'W').ell(22.5, 13, 3, 1.5, 'W')
    .rect(11, 4, 16, 7, 'Y', 'K')
    .poly([[9.5, 4.5], [13.5, 0.5], [17.5, 4.5]], 'R', 'K'),
};

export function art(name) {
  const picture = PICTURES[name]().rows();
  const palette = {};
  for (const k of Object.keys(PALETTE)) if (picture.some((r) => r.includes(k))) palette[k] = PALETTE[k];
  return { name, palette, picture };
}

if (process.argv[2] && import.meta.url.endsWith('pictures.mjs') && process.argv[1].endsWith('pictures.mjs')) {
  const { writeFileSync, mkdirSync } = await import('node:fs');
  mkdirSync(process.argv[2], { recursive: true });
  for (const name of Object.keys(PICTURES)) writeFileSync(`${process.argv[2]}/${name}.json`, JSON.stringify(art(name)));
}
