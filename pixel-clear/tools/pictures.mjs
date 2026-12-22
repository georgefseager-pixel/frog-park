// Placeholder pictures: plain geometric patterns, no theme.
// Each returns an array of equal-length strings; '.' is an empty cell.

function build(w, h, fn) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = 0; x < w; x++) r += fn(x, y) || '.';
    rows.push(r);
  }
  return rows;
}

export const bands = (w, h, cols, t = 2) => build(w, h, (x, y) => cols[Math.floor(y / t) % cols.length]);

export const stripes = (w, h, cols, t = 2) => build(w, h, (x, y) => cols[Math.floor((x + y) / t) % cols.length]);

export const rings = (n, cols, t = 1) =>
  build(n, n, (x, y) => cols[Math.floor(Math.min(x, y, n - 1 - x, n - 1 - y) / t) % cols.length]);

export const diamond = (n, cols, t = 1) => {
  const c = (n - 1) / 2;
  return build(n, n, (x, y) => {
    const d = Math.abs(x - c) + Math.abs(y - c);
    return d > c ? null : cols[Math.floor((c - d) / t) % cols.length];
  });
};

export const disc = (n, cols, t = 2) => {
  const c = (n - 1) / 2;
  return build(n, n, (x, y) => {
    const d = Math.hypot(x - c, y - c);
    return d > c + 0.3 ? null : cols[Math.floor((c + 0.3 - d) / t) % cols.length];
  });
};

export const quads = (n, cols) => {
  const half = n / 2, core = Math.floor(n / 4);
  return build(n, n, (x, y) => {
    if (Math.abs(x - half + 0.5) < core && Math.abs(y - half + 0.5) < core) return cols[4 % cols.length];
    return cols[(x < half ? 0 : 1) + (y < half ? 0 : 2)];
  });
};

export const blocks = (w, h, bs, cols, rng) => {
  const bw = Math.ceil(w / bs), bh = Math.ceil(h / bs), g = [];
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    const left = bx ? g[by * bw + bx - 1] : null, up = by ? g[(by - 1) * bw + bx] : null;
    const options = [...cols].filter((c) => c !== left && c !== up);
    g.push(options[Math.floor(rng() * options.length)]);
  }
  return build(w, h, (x, y) => g[Math.floor(y / bs) * bw + Math.floor(x / bs)]);
};
