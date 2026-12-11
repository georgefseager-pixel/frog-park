// ============================================================
// build.js — tools for building the Academy out of merged low-poly pieces
// ============================================================
// Phones dislike many separate objects, so buildings are assembled from lots
// of small shapes and then merged into a handful of meshes. A Builder
// collects coloured pieces; build() welds them into one mesh.

GW.build = (function () {
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const UP = new THREE.Vector3(0, 1, 0);

  class Builder {
    constructor(rand) { this.parts = []; this.rand = rand || Math.random; }

    // Add any geometry at a position, with a colour. o: { rx, ry, rz, sx, sy, sz, quat, jitter }
    add(geo, x, y, z, color, o) {
      o = o || {};
      let g = geo.index ? geo.toNonIndexed() : geo.clone();
      if (o.quat) tmpQ.copy(o.quat); else tmpQ.setFromEuler(tmpE.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ"));
      tmpM.compose(new THREE.Vector3(x, y, z), tmpQ, new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
      g.applyMatrix4(tmpM);
      const c = new THREE.Color(color);
      const j = o.jitter === undefined ? 0.06 : o.jitter;     // each piece a slightly different shade
      if (j) c.multiplyScalar(1 + (this.rand() - 0.5) * 2 * j);
      this.parts.push({ pos: g.attributes.position.array, color: c });
      return this;
    }
    box(w, h, d, x, y, z, color, o) { return this.add(new THREE.BoxGeometry(w, h, d), x, y, z, color, o); }
    // a tapered limb from point a to point b (trees, posts, blades)
    limb(a, b, r0, r1, color, sides) {
      const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      return this.add(new THREE.CylinderGeometry(r1, r0, len, sides || 5, 1), mid.x, mid.y, mid.z, color, { quat: q });
    }

    // Weld everything into one geometry. uvScale: metres per texture repeat
    // (UVs are laid out from world position so stone courses line up).
    geometry(uvScale) {
      let n = 0;
      for (const p of this.parts) n += p.pos.length;
      const pos = new Float32Array(n), col = new Float32Array(n), uv = new Float32Array(n / 3 * 2);
      let o = 0;
      for (const p of this.parts) {
        pos.set(p.pos, o);
        for (let i = 0; i < p.pos.length; i += 3) { col[o + i] = p.color.r; col[o + i + 1] = p.color.g; col[o + i + 2] = p.color.b; }
        o += p.pos.length;
      }
      if (uvScale) {
        const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3();
        for (let t = 0; t < n / 9; t++) {
          a.fromArray(pos, t * 9); b.fromArray(pos, t * 9 + 3); c.fromArray(pos, t * 9 + 6);
          nrm.subVectors(b, a).cross(c.sub(a));
          const ax = Math.abs(nrm.x), ay = Math.abs(nrm.y), az = Math.abs(nrm.z);
          for (let k = 0; k < 3; k++) {
            const x = pos[t * 9 + k * 3], y = pos[t * 9 + k * 3 + 1], z = pos[t * 9 + k * 3 + 2];
            let u, v;
            if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; }
            uv[(t * 3 + k) * 2] = u / uvScale; uv[(t * 3 + k) * 2 + 1] = v / uvScale;
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      if (uvScale) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.computeVertexNormals();
      return g;
    }
    build(material, uvScale) {
      const m = new THREE.Mesh(this.geometry(uvScale), material);
      m.castShadow = true; m.receiveShadow = true;
      return m;
    }
  }

  // The outline of a pointed (gothic) arch: straight sides up to the
  // springing line, then two curves meeting at a point.
  function archPath(path, cx, base, w, spring, rise) {
    const l = cx - w / 2, r = cx + w / 2, s = base + spring;
    path.moveTo(l, base);
    path.lineTo(l, s);
    path.quadraticCurveTo(l + w * 0.04, s + rise * 0.72, cx, s + rise);
    path.quadraticCurveTo(r - w * 0.04, s + rise * 0.72, r, s);
    path.lineTo(r, base);
    path.lineTo(l, base);
    return path;
  }
  function archShape(w, spring, rise) { return archPath(new THREE.Shape(), 0, 0, w, spring, rise); }

  // A wall (in the XY plane, extruded along Z) with pointed-arch openings.
  // holes: [{ x, base, w, spring, rise }]
  function archedWall(width, height, depth, holes) {
    const s = new THREE.Shape();
    s.moveTo(-width / 2, 0); s.lineTo(width / 2, 0); s.lineTo(width / 2, height); s.lineTo(-width / 2, height); s.lineTo(-width / 2, 0);
    for (const h of holes) s.holes.push(archPath(new THREE.Path(), h.x, h.base || 0, h.w, h.spring, h.rise));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 5 });
    g.translate(0, 0, -depth / 2);
    return g;
  }

  // ---------- Painted textures (made on a canvas, no image files) ----------
  function canvasTex(size, paint, repeat) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    paint(c.getContext("2d"), size);
    const t = new THREE.CanvasTexture(c);
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    t.anisotropy = 4;
    return t;
  }
  // Coursed stone blocks, near-white so vertex colours tint it
  function stoneTexture(rand) {
    return canvasTex(256, (g, S) => {
      g.fillStyle = "#cfcfcf"; g.fillRect(0, 0, S, S);
      const rows = 4, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        const cols = 2, cw = S / cols, off = (r % 2) * cw / 2;
        for (let c = -1; c <= cols; c++) {
          const v = 190 + Math.floor(rand() * 60);
          g.fillStyle = "rgb(" + v + "," + v + "," + (v + 3) + ")";
          g.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
      for (let i = 0; i < 900; i++) {           // pitting and stains
        const v = rand() < 0.5 ? 0 : 255;
        g.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (0.03 + rand() * 0.05) + ")";
        g.fillRect(rand() * S, rand() * S, 1 + rand() * 5, 1 + rand() * 3);
      }
      g.strokeStyle = "rgba(40,40,46,0.55)"; g.lineWidth = 3;   // mortar
      for (let r = 0; r <= rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(S, r * rh); g.stroke(); }
      for (let r = 0; r < rows; r++) {
        const cw = S / 2, off = (r % 2) * cw / 2;
        for (let c = 0; c <= 2; c++) { g.beginPath(); g.moveTo((c * cw + off) % S, r * rh); g.lineTo((c * cw + off) % S, (r + 1) * rh); g.stroke(); }
      }
    }, true);
  }
  // Irregular flagstones for the courtyard floor
  function flagTexture(rand) {
    return canvasTex(512, (g, S) => {
      g.fillStyle = "#3a3a40"; g.fillRect(0, 0, S, S);
      const rows = 6, rh = S / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rand() * 60;
        while (x < S) {
          const w = 50 + rand() * 90;
          const v = 150 + Math.floor(rand() * 75);
          g.fillStyle = "rgb(" + v + "," + v + "," + (v + 4) + ")";
          g.fillRect(x + 2, r * rh + 2, w - 4, rh - 4);
          if (x + w > S) g.fillRect(x + 2 - S, r * rh + 2, w - 4, rh - 4);   // wrap round
          x += w;
        }
      }
      for (let i = 0; i < 2600; i++) {
        const v = rand() < 0.6 ? 0 : 255;
        g.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (0.03 + rand() * 0.06) + ")";
        g.fillRect(rand() * S, rand() * S, 1 + rand() * 6, 1 + rand() * 4);
      }
    }, true);
  }
  // A rose window in stained glass
  function roseTexture() {
    return canvasTex(256, (g, S) => {
      const c = S / 2;
      g.fillStyle = "#0b0a0d"; g.fillRect(0, 0, S, S);
      const petals = 12, cols = ["#a8262c", "#2c4f9a", "#c98f2e", "#6b2a7a"];
      for (let ring = 0; ring < 2; ring++) {
        const r0 = ring ? 0.5 * c : 0.14 * c, r1 = ring ? 0.94 * c : 0.46 * c, n = ring ? petals : 6;
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2 + 0.03, a1 = ((i + 1) / n) * Math.PI * 2 - 0.03;
          g.fillStyle = cols[(i + ring) % cols.length];
          g.beginPath(); g.arc(c, c, r1, a0, a1); g.arc(c, c, r0, a1, a0, true); g.closePath(); g.fill();
          const grd = g.createRadialGradient(c, c, r0, c, c, r1);
          grd.addColorStop(0, "rgba(255,240,200,0.35)"); grd.addColorStop(1, "rgba(0,0,0,0.25)");
          g.fillStyle = grd; g.fill();
        }
      }
      g.fillStyle = "#e9c46a"; g.beginPath(); g.arc(c, c, 0.1 * c, 0, Math.PI * 2); g.fill();
    });
  }
  // Rows of scratched names for the Tally Stone
  function tallyTexture(rand) {
    return canvasTex(256, (g, S) => {
      g.fillStyle = "#1c1c20"; g.fillRect(0, 0, S, S);
      g.strokeStyle = "rgba(190,185,175,0.75)"; g.lineWidth = 1.4;
      for (let row = 0; row < 19; row++) {
        const y = 14 + row * 12;
        let x = 16 + rand() * 8;
        const end = S - 20 - rand() * 60;
        g.beginPath();
        while (x < end) {                       // a scrawl that reads as lettering from a distance
          const w = 3 + rand() * 5;
          g.moveTo(x, y + rand() * 5); g.lineTo(x + w * 0.5, y - 2 + rand() * 7); g.lineTo(x + w, y + rand() * 5);
          x += w + (rand() < 0.16 ? 7 : 1.5);
        }
        g.stroke();
      }
    });
  }

  // ---------- Welding a character ----------
  // A character model is built from a hundred-odd little meshes, which is far
  // too many for a phone to draw (and every student will be one of these).
  // This welds them down to a few meshes per moving joint: plain coloured
  // parts become one vertex-coloured mesh; textured or glowing parts are
  // welded with others that share their material.
  function mergeRig(root, joints) {
    const keep = new Set(joints); keep.add(root);
    root.updateMatrixWorld(true);
    const meshes = [];
    root.traverse(o => { if (o.isMesh) meshes.push(o); });
    const buckets = new Map();
    const inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), c = new THREE.Color();
    for (const m of meshes) {
      let joint = m.parent;
      while (!keep.has(joint)) joint = joint.parent;
      const mat = m.material;
      const special = mat.map || mat.emissiveMap || mat.transparent || (mat.emissive && mat.emissive.getHex() !== 0);
      const kind = special ? mat.uuid : ["plain", mat.side, mat.flatShading ? 1 : 0, mat.metalness > 0.3 ? 1 : 0].join(":");
      const key = joint.uuid + "|" + kind + "|" + (m.receiveShadow ? 1 : 0) + (m.castShadow ? 1 : 0);
      let b = buckets.get(key);
      if (!b) { b = { joint, mat, special, parts: [], receive: m.receiveShadow, cast: m.castShadow }; buckets.set(key, b); }
      rel.copy(inv.copy(joint.matrixWorld).invert()).multiply(m.matrixWorld);
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(rel);
      b.parts.push({ g, color: special ? null : mat.color });
    }
    for (const m of meshes) { m.parent.remove(m); m.geometry.dispose(); }
    let count = 0;
    for (const b of buckets.values()) {
      let n = 0;
      for (const p of b.parts) n += p.g.attributes.position.count;
      const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      let o = 0;
      for (const p of b.parts) {
        const a = p.g.attributes, k = a.position.count;
        pos.set(a.position.array, o * 3);
        if (a.normal) nrm.set(a.normal.array, o * 3);
        if (a.uv) uv.set(a.uv.array, o * 2);
        for (let i = 0; i < k; i++) {
          if (a.color) c.fromBufferAttribute(a.color, i); else c.setRGB(1, 1, 1);
          if (p.color) c.multiply(p.color);
          col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b;
        }
        o += k;
        p.g.dispose();
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      let material = b.mat;
      if (!b.special) {
        material = new THREE.MeshStandardMaterial({
          vertexColors: true, flatShading: b.mat.flatShading, side: b.mat.side,
          roughness: b.mat.metalness > 0.3 ? 0.45 : 0.82, metalness: b.mat.metalness > 0.3 ? 0.55 : 0,
        });
      } else if (!material.vertexColors) g.deleteAttribute("color");
      const mesh = new THREE.Mesh(g, material);
      mesh.castShadow = b.cast; mesh.receiveShadow = b.receive;
      b.joint.add(mesh);
      count++;
    }
    return count;
  }

  return { Builder, archShape, archedWall, stoneTexture, flagTexture, roseTexture, tallyTexture, canvasTex, mergeRig };
})();
