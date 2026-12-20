// The cracks in a room's ice. One picture laid over all its ponds, clipped to the ponds' own outline
// (the same rounded shape the floor paints them in, see room.js), so a crack never runs out onto the
// snow. Each tile has its own crack, spreading from a point near its middle as it weakens: a few short
// lines, then longer ones that branch and cross into the ice next to it, then a web, with dark water
// showing through. Redrawn only when a crack has changed enough to see.
import * as THREE from 'three';

const T = 64;   // pixels to a tile
const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

// one tile's crack, made once: arms from a point near the middle, each a wobbly line, with side
// branches and links between neighbouring arms (in tile units, the tile's middle at 0, 0)
function pattern(x, z) {
  const r = seeded(Math.abs(x * 73856 + z * 19349 + 977) % 233280);
  const cx = (r() - 0.5) * 0.3, cz = (r() - 0.5) * 0.3, n = 4 + ((r() * 3) | 0), arms = [];
  for (let i = 0; i < n; i++) {
    let a = (i + r() * 0.7) / n * Math.PI * 2, px = cx, pz = cz; const pts = [[px, pz]];
    const len = 0.55 + r() * 0.45, steps = 6;
    for (let k = 0; k < steps; k++) { a += (r() - 0.5) * 0.8; px += Math.cos(a) * len / steps; pz += Math.sin(a) * len / steps; pts.push([px, pz]); }
    const bi = 2 + ((r() * 3) | 0), ba = a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.5), branch = [pts[bi]];
    let bx = pts[bi][0], bz = pts[bi][1], aa = ba; for (let k = 0; k < 3; k++) { aa += (r() - 0.5) * 0.7; bx += Math.cos(aa) * 0.09; bz += Math.sin(aa) * 0.09; branch.push([bx, bz]); }
    arms.push({ pts, branch, at: r() * 0.25 });
  }
  const links = arms.map((A, i) => { const B = arms[(i + 1) % n], k = 2 + ((r() * 2) | 0), p = A.pts[k], q = B.pts[k]; return [p, [(p[0] + q[0]) / 2 + (r() - 0.5) * 0.06, (p[1] + q[1]) / 2 + (r() - 0.5) * 0.06], q]; });
  return { cx, cz, arms, links };
}

export function makeIceSheet(ponds, hole) {
  const xs = ponds.map(t => Math.round(t.x)), zs = ponds.map(t => Math.round(t.z));
  const x0 = Math.min(...xs) - 1.5, z0 = Math.min(...zs) - 1.5, w = Math.max(...xs) - Math.min(...xs) + 3, h = Math.max(...zs) - Math.min(...zs) + 3;
  const c = document.createElement('canvas'); c.width = w * T; c.height = h * T; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  mesh.position.set(x0 + w / 2, 0.011, z0 + h / 2); mesh.renderOrder = 1;
  const X = x => (x - x0) * T, Z = z => (z - z0) * T;
  // the ponds' outline: each tile rounded off at a corner with no pond on either side (as room.js paints it)
  const wet = new Set(ponds.map(t => Math.round(t.x) + ',' + Math.round(t.z))), has = (i, j) => wet.has(i + ',' + j);
  const outline = () => {
    g.beginPath();
    for (const k of wet) {
      const [i, j] = k.split(',').map(Number), rad = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => !has(i + a, j) && !has(i, j + b) ? T * 0.42 : 0);
      const px = X(i - 0.5), pz = Z(j - 0.5);
      if (g.roundRect) g.roundRect(px, pz, T, T, rad); else g.rect(px, pz, T, T);
    }
  };
  const pats = new Map(), dark = new THREE.Color(hole || 0x2f6fae), rgb = `${(dark.r * 255) | 0},${(dark.g * 255) | 0},${(dark.b * 255) | 0}`;
  const path = (pts, frac, ox, oz) => {   // the first `frac` of a line
    const n = pts.length - 1, upto = frac * n; if (upto <= 0) return;
    g.moveTo(X(ox + pts[0][0]), Z(oz + pts[0][1]));
    for (let k = 1; k <= Math.ceil(upto); k++) {
      const f = Math.min(1, upto - (k - 1)), [ax, az] = pts[k - 1], [bx, bz] = pts[k];
      g.lineTo(X(ox + ax + (bx - ax) * f), Z(oz + az + (bz - az) * f));
    }
  };
  let shown = '';
  return {
    mesh,
    // tiles: the room's ice. Only redraws when something can be seen to have changed
    draw(tiles) {
      const key = tiles.map(t => t.open ? 'o' : Math.round(t.crack * 24)).join();
      if (key === shown) return; shown = key;
      g.clearRect(0, 0, c.width, c.height);
      g.save(); outline(); g.clip();
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const t of tiles) {
        if (t.open || t.crack <= 0.02) continue;
        const k = Math.round(t.x) + ',' + Math.round(t.z), P = pats.get(k) || pats.set(k, pattern(Math.round(t.x), Math.round(t.z))).get(k), s = t.crack;
        // thin ice: the dark water showing through, round where it's cracked
        const gr = g.createRadialGradient(X(t.x + P.cx), Z(t.z + P.cz), 0, X(t.x + P.cx), Z(t.z + P.cz), T * (0.35 + 0.4 * s));
        gr.addColorStop(0, `rgba(${rgb},${(Math.pow(s, 1.5) * 0.55).toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.fillRect(X(t.x - 1.5), Z(t.z - 1.5), T * 3, T * 3);
        // the crack: arms grow out as it weakens, branches past half way, a web when it's about to go
        const lines = () => {
          g.beginPath();
          for (const A of P.arms) {
            const f = Math.max(0, Math.min(1, (s - A.at) / (1 - A.at) * 1.25));
            path(A.pts, f, t.x, t.z);
            if (s > 0.45) path(A.branch, Math.min(1, (s - 0.45) / 0.25), t.x, t.z);
          }
          if (s > 0.75) for (const L of P.links) path(L, Math.min(1, (s - 0.75) / 0.2), t.x, t.z);
        };
        lines(); g.strokeStyle = `rgba(${rgb},0.6)`; g.lineWidth = 2.4; g.stroke();
        g.save(); g.translate(-0.8, -0.8); lines(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.1; g.stroke(); g.restore();
      }
      g.restore();
      tex.needsUpdate = true;
    },
  };
}
