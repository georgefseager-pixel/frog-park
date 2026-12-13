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
  // A character is built from about a hundred and thirty little meshes,
  // far too many for a phone to draw a crowd of. skinRig welds them into
  // three skinned meshes (body, face, hair) that the joints still move:
  // each vertex is tied to the joint its piece hung from. Every joint
  // group becomes a bone, so code that turns joints keeps working.
  const flipWinding = (g) => {
    for (const name of ["position", "normal", "uv", "color"]) {
      const a = g.attributes[name];
      if (!a) continue;
      const k = a.itemSize, arr = a.array;
      for (let t = 0; t < a.count; t += 3) {
        for (let j = 0; j < k; j++) {
          const i1 = (t + 1) * k + j, i2 = (t + 2) * k + j, tmp = arr[i1];
          arr[i1] = arr[i2]; arr[i2] = tmp;
        }
      }
    }
    const n = g.attributes.normal;
    if (n) for (let i = 0; i < n.array.length; i++) n.array[i] = -n.array[i];
  };
  const flatNormals = (g) => {
    const p = g.attributes.position.array, n = new Float32Array(p.length);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.length; i += 9) {
      a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6);
      b.sub(a); c.sub(a); b.cross(c).normalize();
      for (let k = 0; k < 3; k++) b.toArray(n, i + k * 3);
    }
    g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
  };

  function skinRig(root, joints, o) {
    o = o || {};
    const bones = [root].concat(joints);
    const boneIndex = new Map(bones.map((b, i) => [b, i]));
    const faceMat = root.userData.faceMat, hairMat = root.userData.hairMat;
    root.updateMatrixWorld(true);
    const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const meshes = [];
    root.traverse(m => { if (m.isMesh) meshes.push(m); });
    const buckets = { body: [], face: [], hair: [] };
    const rel = new THREE.Matrix4(), col = new THREE.Color();
    // cloth that drapes (the robe and skirts, marked userData.drape): its front, below the hips,
    // follows the thighs and, below the knees, the shins, so it folds over the lap when they sit
    // and moves with the legs when they walk, instead of the legs passing through it
    const U = root.userData, legs = U.hipL && U.kneeL ? [[U.hipL, U.kneeL], [U.hipR, U.kneeR]].map(([h, k]) => ({
      hip: boneIndex.get(h), knee: boneIndex.get(k), hy: h.getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv).y,
      ky: k.getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv).y })) : null;
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (const m of meshes) {
      let joint = m.parent;
      while (!boneIndex.has(joint)) joint = joint.parent;
      const mat = m.material;
      const kind = mat === faceMat ? "face" : mat === hairMat ? "hair" : "body";
      let g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone());
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(rel.multiplyMatrices(rootInv, m.matrixWorld));
      if (kind === "body" && mat.flatShading) flatNormals(g);
      if (kind === "body") {
        // plain parts: their colour goes into the vertices
        const n = g.attributes.position.count, c = new Float32Array(n * 3), vc = g.attributes.color;
        for (let i = 0; i < n; i++) {
          if (vc) col.fromBufferAttribute(vc, i); else col.setRGB(1, 1, 1);
          col.multiply(mat.color);
          c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
        }
        g.setAttribute("color", new THREE.BufferAttribute(c, 3));
      }
      const parts = [];
      if (kind === "body" && mat.side === THREE.BackSide) { flipWinding(g); parts.push(g); }
      else if (kind === "body" && mat.side === THREE.DoubleSide) { const h = g.clone(); flipWinding(h); parts.push(g, h); }
      else parts.push(g);
      for (const part of parts) buckets[kind].push({ g: part, bone: boneIndex.get(joint), drape: legs && m.userData.drape });
      m.geometry.dispose();
      if (kind === "body") mat.dispose();
    }
    for (const m of meshes) m.parent.remove(m);

    const skeleton = new THREE.Skeleton(bones);
    const out = [];
    for (const kind of ["body", "face", "hair"]) {
      const list = buckets[kind];
      if (!list.length) continue;
      let n = 0;
      for (const p of list) n += p.g.attributes.position.count;
      const withUV = kind !== "body", withColor = kind !== "face";
      const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3);
      const uv = withUV ? new Float32Array(n * 2) : null, colr = withColor ? new Float32Array(n * 3) : null;
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      let o2 = 0;
      for (const p of list) {
        const a = p.g.attributes, k = a.position.count;
        pos.set(a.position.array, o2 * 3);
        nrm.set(a.normal.array, o2 * 3);
        if (uv && a.uv) uv.set(a.uv.array, o2 * 2);
        if (colr) { if (a.color) colr.set(a.color.array, o2 * 3); else colr.fill(1, o2 * 3, (o2 + k) * 3); }
        for (let i = 0; i < k; i++) { si[(o2 + i) * 4] = p.bone; sw[(o2 + i) * 4] = 1; }
        if (p.drape) {
          const P = a.position.array;
          for (let i = 0; i < k; i++) {
            const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], j = (o2 + i) * 4;
            const w = p.drape * sm(-0.03, 0.12, z) * sm(legs[0].hy + 0.04, legs[0].hy - 0.2, y);
            if (w <= 0.001) continue;
            const l = sm(-0.07, 0.07, x), below = (L) => y < L.ky - 0.02 ? L.knee : L.hip;
            si[j + 1] = below(legs[0]); sw[j + 1] = w * l;
            si[j + 2] = below(legs[1]); sw[j + 2] = w * (1 - l);
            sw[j] = 1 - w;
          }
        }
        o2 += k;
        p.g.dispose();
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
      if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      if (colr) g.setAttribute("color", new THREE.BufferAttribute(colr, 3));
      g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
      g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
      g.computeBoundingSphere();
      g.boundingSphere.radius += 0.35;             // room for swinging arms
      const material = kind === "face" ? faceMat : kind === "hair" ? hairMat
        : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
      const mesh = new THREE.SkinnedMesh(g, material);
      mesh.castShadow = true;
      mesh.receiveShadow = kind !== "face";          // hair shouldn't throw shadow on the painted face
      root.add(mesh);
      out.push(mesh);
    }
    root.updateMatrixWorld(true);
    for (const mesh of out) mesh.bind(skeleton);
    root.userData.meshes = out;
    return out.length;
  }

  // Free a welded character's memory (its own geometry, materials, face texture)
  function disposeRig(root) {
    for (const m of root.userData.meshes || []) {
      m.geometry.dispose();
      if (m.material.map && m.material.map !== root.userData.hairMat.map) m.material.map.dispose();
      m.material.dispose();
    }
  }

  // ---------- light in the air ----------
  // a soft round glow, for candle haloes, dust and mist
  let glowTex = null, mistTex = null;
  function glowTexture() {
    if (glowTex) return glowTex;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.45)");
    r.addColorStop(0.6, "rgba(255,255,255,0.1)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }
  // haloes round a list of points ([x, y, z], ...), all one size and colour;
  // one draw call. Fade them with .material.opacity.
  function glows(points, size, colour) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    const m = new THREE.PointsMaterial({ map: glowTexture(), color: colour || 0xffa050, size, sizeAttenuation: true,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.6 });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false; pts.renderOrder = 4;
    return pts;
  }
  // wisps of low cloud, for mist on the ground
  function mistTexture() {
    if (mistTex) return mistTex;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), rand = GW.rng(404);
    for (let i = 0; i < 46; i++) {
      const x = rand() * 128, y = rand() * 128, r = 14 + rand() * 30;
      for (const [dx, dy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    mistTex = new THREE.CanvasTexture(c);
    mistTex.wrapS = mistTex.wrapT = THREE.RepeatWrapping;
    return mistTex;
  }

  return { Builder, archShape, archedWall, stoneTexture, flagTexture, roseTexture, tallyTexture, canvasTex, skinRig, disposeRig, glowTexture, glows, mistTexture };
})();
