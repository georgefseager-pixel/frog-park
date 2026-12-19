// Shops you can go inside. Each interior is built inside its real building at street level, behind a swinging glass door cut
// into the front: Rae walks (or flings herself) straight in from the pavement.
import * as THREE from 'three';
import { Builder, C, canvasTexture } from './geo.js';
import { sfx } from './sfx.js';

export function createInside({ scene, RAPIER, physics, world, life, player, toast, complete, fx, buffs, secret = () => {} }) {
  const give = id => buffs && buffs.give(id);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const shell = new Builder(), fit = new Builder();      // walls and ceilings (cast no shadow), fittings
  const rooms = [];
  let here = null, time = 0, lastV = 0;
  const tangent = n => [-n[1], n[0]], v2 = new THREE.Vector3();

  // ---- where the doors are on the street
  const doors = {};
  { const f = (world.faces || []).find(f => f.name === 'shanakee'); if (f) doors.pub = { at: f.at, n: f.n }; }
  // a door partway along a picture front: u across the picture, on whichever end the real shop is
  const onFace = (name, u, re) => {
    const f = (world.faces || []).find(f => f.name === name); if (!f) return null;
    const t = tangent(f.n), o = (u - 0.5) * f.w, poi = (world.data.pois || []).find(p => re.test(p.n)) || { x: f.at[0], y: f.at[1] };
    const at = [1, -1].map(k => [f.at[0] + t[0] * o * k, f.at[1] + t[1] * o * k]).sort((a, b) => Math.hypot(a[0] - poi.x, a[1] - poi.y) - Math.hypot(b[0] - poi.x, b[1] - poi.y))[0];
    return { at, n: f.n };
  };
  { const d = onFace('nero', 0.27, /sainsbury/i); if (d) doors.shop = d; }
  const fromSign = name => { const q = (world.signs || []).find(q => q.poi.n === name); if (!q) return null; const dx = (q.e.c[0] - q.e.a[0]) / q.len, dy = (q.e.c[1] - q.e.a[1]) / q.len; return { at: q.poi.signAt, n: [dy, -dx] }; };
  for (const [id, name] of [['books', 'Waterstones'], ['greggs', 'Greggs'], ['bookie', 'Ladbrokes'], ['cards', 'Card Factory'], ['mcd', "McDonald's"]]) { const d = fromSign(name); if (d) doors[id] = d; }

  { const f = (world.faces || []).find(f => f.name === 'centre3'); if (f) { const t = tangent(f.n), o = (0.82 - 0.5) * f.w; doors.coffee = { at: [f.at[0] + t[0] * o, f.at[1] + t[1] * o], n: f.n }; } }   // picture u runs along tangent(n)      // Blank Street is the right-hand shop on that picture

  // Rooms are built inside the real building, at street level, behind a door in its front wall. Room space: x along the
  // front wall, z out through the door (the door is in the +z wall), y up from the pavement.
  // floors: planks, tiles or carpet, drawn in greys and tinted by each room's floor colour
  const floorTexs = {};
  const floorTex = k => floorTexs[k] || (floorTexs[k] = canvasTexture(512, 512, (g, w, h) => {
    const r = (a, b) => a + Math.random() * (b - a), grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
    if (k === 'wood') {
      const n = 8, pw = w / n;
      for (let i = 0; i < n; i++) { let y = -r(0, h); while (y < h) { const L = r(h * 0.35, h * 0.8); g.fillStyle = grey(r(150, 205)); g.fillRect(i * pw, y, pw, L); for (let s = 0; s < 6; s++) { g.fillStyle = `rgba(80,60,40,${r(0.04, 0.12)})`; g.fillRect(i * pw + r(0, pw), y, r(1, 3), L); } g.fillStyle = 'rgba(40,30,20,.5)'; g.fillRect(i * pw, y, pw, 2); y += L; } g.fillStyle = 'rgba(40,30,20,.55)'; g.fillRect(i * pw, 0, 2, h); }
    } else if (k === 'tile') {
      const n = 4, s = w / n; g.fillStyle = grey(120); g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = grey(r(200, 222)); g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); for (let q = 0; q < 40; q++) { g.fillStyle = `rgba(0,0,0,${r(0.02, 0.06)})`; g.fillRect(i * s + r(4, s - 8), j * s + r(4, s - 8), r(2, 6), r(2, 6)); } }
    } else {
      g.fillStyle = grey(175); g.fillRect(0, 0, w, h);
      for (let q = 0; q < 9000; q++) { g.fillStyle = grey(r(120, 230)); g.fillRect(r(0, w), r(0, h), 2, 2); }
    }
  }));
  // what you see through a shop window from inside: sky, the buildings opposite, the pavement, all a bit overexposed
  let winMat = null;
  const windowMat = () => winMat || (winMat = new THREE.MeshBasicMaterial({ map: canvasTexture(512, 256, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#dcefff'); sky.addColorStop(0.45, '#f2f8ff'); sky.addColorStop(0.46, '#cfc6b8'); sky.addColorStop(0.8, '#bdb3a4'); sky.addColorStop(0.81, '#d9d6cf'); sky.addColorStop(1, '#e6e3dc');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    let x = 0; while (x < w) { const bw = 40 + Math.random() * 90, bh = h * (0.25 + Math.random() * 0.25); g.fillStyle = ['#c9b8a6', '#b9a99a', '#d6cbbd', '#a8a8a2', '#c2a58e'][Math.floor(Math.random() * 5)]; g.fillRect(x, h * 0.62 - bh, bw - 3, bh);
      g.fillStyle = 'rgba(70,80,95,.35)'; for (let wy = h * 0.62 - bh + 10; wy < h * 0.55; wy += 22) for (let wx = x + 8; wx < x + bw - 14; wx += 18) g.fillRect(wx, wy, 9, 13); x += bw; }
    g.fillStyle = 'rgba(40,40,45,.55)'; g.fillRect(0, h * 0.62, w, h * 0.08);      // the road
    g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 110, 0); g.lineTo(i * 110 + 40, 0); g.lineTo(i * 110 - 60, h); g.lineTo(i * 110 - 100, h); g.fill(); }      // reflections
  }, true) }));
  // soft contact shadow under furniture, and a few canvas helpers for menus, tellies and posters
  const shadowMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, map: canvasTexture(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, false) });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9 }), glowGeo = new THREE.SphereGeometry(0.09, 10, 6);
  const ceilTexs = {};
  const ceilTex = k => ceilTexs[k] || (ceilTexs[k] = canvasTexture(256, 256, (g, w) => {
    if (k === 'grid') { g.fillStyle = '#e9e9e6'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2000; i++) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(Math.random() * w, Math.random() * w, 1.5, 1.5); } g.fillStyle = '#bdbdb8'; for (let i = 0; i <= 4; i += 2) { g.fillRect(i * 64 - 2, 0, 4, w); g.fillRect(0, i * 64 - 2, w, 4); } }
    else if (k === 'slats') { g.fillStyle = '#1e1e20'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { g.fillStyle = `rgb(${120 + i % 3 * 8},${88 + i % 2 * 6},60)`; g.fillRect(i * 32 + 4, 0, 22, w); } }
    else if (k === 'beams') { g.fillStyle = '#d9cfb8'; g.fillRect(0, 0, w, w); g.fillStyle = '#3a2416'; g.fillRect(0, 0, w, 30); }
    else { g.fillStyle = '#f6f5f2'; g.fillRect(0, 0, w, w); }
  }));
  const txt = (g, t, x, y, size, col, font = 'bold', align = 'center', face = 'Helvetica, Arial, sans-serif') => { g.fillStyle = col; g.font = `${font} ${size}px ${face}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const cuts = [], quat = r => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r);
  let holes = 0;
  const hole = (x, z, r, hu, top, hv) => { if (holes >= world.holes.a.value.length) return; world.holes.a.value[holes].set(x, z, Math.cos(r), -Math.sin(r)); world.holes.b.value[holes].set(hu, top, hv, 0); holes++; };
  function room(id, name, W, D, H, cols, build) {
    const d = doors[id]; if (!d) return;
    const n = d.n, t = tangent(n), rot = Math.atan2(t[1], t[0]), DEP = D / 2 + 0.35;
    const M = (lx, lz, dx) => [d.at[0] + t[0] * (lx - dx) + n[0] * (lz - DEP), d.at[1] + t[1] * (lx - dx) + n[1] * (lz - DEP)];
    const taken = (x, y) => rooms.some(o => Math.abs(o.local(x, -y)[0]) < o.W / 2 + 0.4 && Math.abs(o.local(x, -y)[1]) < o.D / 2 + 0.4);
    // slide the room along behind the door until it sits wholly inside the buildings
    let dx = null;
    for (const mg of [0.5, 0.3]) for (let k = 0; k <= W - 2.4 && dx === null; k += 0.5) for (const sgn of k ? [1, -1] : [1]) {      // keep clear of the outside walls if we can
      const c = sgn * k / 2; let ok = true;
      for (let a = -W / 2 - mg; a <= W / 2 + mg + 0.01 && ok; a += 0.7) for (const b of [-D / 2 - mg, D / 2]) { const q = M(a, b, c); if (!world.inBuilding(q[0], q[1]) || taken(q[0], q[1])) ok = false; }
      for (let b = -D / 2 - mg; b <= D / 2 && ok; b += 0.5) for (const a of [-W / 2 - mg, W / 2 + mg]) { const q = M(a, b, c); if (!world.inBuilding(q[0], q[1]) || taken(q[0], q[1])) ok = false; }
      if (ok) { dx = c; break; }
    }
    if (dx === null) { console.warn('no room for', id); return; }
    const C0 = M(0, 0, dx), cx = C0[0], cz = -C0[1], ux = [Math.cos(rot), -Math.sin(rot)], uz = [Math.sin(rot), Math.cos(rot)];
    const P = (lx, lz) => [cx + ux[0] * lx + uz[0] * lz, cz + ux[1] * lx + uz[1] * lz];     // room space to three.js x, z
    const r = { P, id, name, cx, cz, W, D, H, rot, dx, out: d, items: {}, people: [], local: (x, z) => [(x - cx) * ux[0] + (z - cz) * ux[1], (x - cx) * uz[0] + (z - cz) * uz[1]] };
    const solidBox = (b, lx, ly, lz, sx, sy, sz, col, top, rr = 0) => {
      const [x, z] = P(lx, lz);
      b.box(x, ly, z, sx, sy, sz, col, rot + rr, top);
      physics.createCollider(RAPIER.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2).setTranslation(x, ly, z).setRotation(quat(rot + rr)).setFriction(0.8));
    };
    const T = 0.3;
    // floor, ceiling and walls; the front wall has the doorway in it, and daylight windows either side
    { const [x, z] = P(0, 0), k = cols.kind || 'tile', tex = floorTex(k), m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tex, color: cols.floor.clone().multiplyScalar(1.3), roughness: k === 'wood' ? 0.55 : 0.85 }));
      const per = { wood: 2, tile: 2.4, carpet: 1.2 }[k]; const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / per, uv.getY(i) * D / per);
      m.rotation.set(-Math.PI / 2, rot, 0, 'YXZ'); m.position.set(x, 0.025, z); scene.add(m); }
    { const [x, z] = P(0, 0), k = cols.ceilKind || 'grid', t = ceilTex(k).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 2.4, D / 2.4);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.rotation.set(Math.PI / 2, rot, 0, 'YXZ'); m.position.set(x, H - 0.01, z); scene.add(m); }
    solidBox(shell, 0, H + T / 2, 0, W + 2 * T, T, D + 2 * T, cols.ceil);
    solidBox(shell, 0, H / 2, -D / 2 - T / 2, W + 2 * T, H, T, cols.wall);
    for (const sx of [-1, 1]) solidBox(shell, sx * (W / 2 + T / 2), H / 2, 0, T, H, D, cols.wall);
    const gl = dx - 0.8, gr = dx + 0.8;
    solidBox(shell, (-W / 2 - T + gl) / 2, H / 2, D / 2 + T / 2, gl + W / 2 + T, H, T, cols.wall);
    solidBox(shell, (gr + W / 2 + T) / 2, H / 2, D / 2 + T / 2, W / 2 + T - gr, H, T, cols.wall);
    solidBox(shell, dx, (2.45 + H) / 2, D / 2 + T / 2, 1.6, H - 2.45, T, cols.wall);
    for (const [a, b] of [[-W / 2 + 0.4, gl - 0.4], [gr + 0.4, W / 2 - 0.4]]) if (b - a > 0.8) {      // shop windows: bright street outside, dark frames
      const [x, z] = P((a + b) / 2, D / 2 - 0.012), m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.1), windowMat());
      const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (b - a) / 6 + ((a * 0.37) % 1));
      m.position.set(x, 1.55, z); m.rotation.y = rot + Math.PI; scene.add(m);
      for (let u = a; u <= b + 0.01; u += Math.max(0.9, (b - a) / Math.max(1, Math.round((b - a) / 1.6)))) { const [fx, fz] = P(Math.min(u, b), D / 2 - 0.03); fit.box(fx, 1.55, fz, 0.06, 2.1, 0.04, C('#2b2d30'), rot); }
      for (const y of [0.5, 2.6]) { const [fx, fz] = P((a + b) / 2, D / 2 - 0.03); fit.box(fx, y, fz, b - a, 0.07, 0.05, C('#2b2d30'), rot); }
    }
    for (const sx of [-W / 2 + 0.02, W / 2 - 0.02]) { const [x, z] = P(sx, 0); fit.box(x, 0.5, z, 0.04, 1.0, D, cols.dado, rot); }
    { const [x, z] = P(0, -D / 2 + 0.02); fit.box(x, 0.5, z, W, 1.0, 0.04, cols.dado, rot); }
    if ((cols.ceilKind || 'grid') === 'grid') for (let x = -W / 2 + 2; x < W / 2; x += 3.5) for (let z = -D / 2 + 2; z < D / 2; z += 3.5) { const [a, b] = P(x, z); fit.box(a, H - 0.05, b, 1.2, 0.08, 0.6, C('#fffbef'), rot); }
    { const [a, b] = P(0, -D / 2 + 0.03); fit.box(a, 0.06, b, W, 0.12, 0.03, cols.dado.clone().multiplyScalar(0.6), rot); }
    const api = {
      r, cx, cz,
      box: (lx, ly, lz, sx, sy, sz, col, top) => solidBox(fit, lx, ly, lz, sx, sy, sz, col, top),
      decor: (lx, ly, lz, sx, sy, sz, col, rr = 0) => { const [x, z] = P(lx, lz); fit.box(x, ly, z, sx, sy, sz, col, rot + rr); },
      cyl: (lx, ly, lz, r0, r1, h, col, seg = 10) => { const [x, z] = P(lx, lz); fit.cyl(x, ly, z, r0, r1, h, col, seg); },
      prop: (key, make, desc, lx, lh, lz, rr, o) => { const [x, z] = P(lx, lz); const p = life.addProp(key, make, desc, x, -z, lh, rot + (rr || 0), o); p.home = new THREE.Vector3(x, lh, z); p.body.wakeUp(); return p; },
      person: (lx, lz, face, coat) => { const [x, z] = P(lx, lz); if (life.addPerson) r.people.push(life.addPerson(300 + rooms.length * 10 + r.people.length, { home: [x, -z], face: face + rot, kind: 'queue', coat })); },
      shadow: (lx, lz, sx, sz = sx) => { const [x, z] = P(lx, lz), m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), shadowMat); m.rotation.set(-Math.PI / 2, rot, 0, 'YXZ'); m.position.set(x, 0.03, z); scene.add(m); },
      pendant: (lx, lz, col, drop = 0.9, r0 = 0.18) => { const [x, z] = P(lx, lz); fit.box(x, H - drop / 2, z, 0.015, drop, 0.015, C('#222'), rot); fit.cyl(x, H - drop - 0.16, z, r0, 0.05, 0.2, col, 10); const g = new THREE.Mesh(glowGeo, glowMat); g.position.set(x, H - drop - 0.17, z); scene.add(g); },
      plant: (lx, lz, s = 1) => { const [x, z] = P(lx, lz); fit.cyl(x, 0, z, 0.17 * s, 0.22 * s, 0.4 * s, C('#c9c2b4'), 10); for (let k = 0; k < 5; k++) fit.blob(x + Math.cos(k * 1.3) * 0.14 * s, (0.6 + (k % 3) * 0.2) * s, z + Math.sin(k * 1.3) * 0.14 * s, 0.2 * s, 0.26 * s, 0.2 * s, C(k % 2 ? '#3f7a3a' : '#4f8f45'), 7, 4); },
      panel: (draw, lx, ly, lz, w, h, rr = 0, px = 256) => { const tex = canvasTexture(px, Math.max(8, Math.round(px * h / w)), draw, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); const [x, z] = P(lx, lz); m.position.set(x, ly, z); m.rotation.y = rot + rr; scene.add(m); return m; },
      sign: (text, bg, fg, lx, ly, lz, w, h) => {
        const tex = canvasTexture(512, Math.round(512 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = fg; g.font = `bold ${Math.round(ch * 0.55)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2, cw * 0.92); }, false);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); const [x, z] = P(lx, lz); m.position.set(x, ly, z); m.rotation.y = rot; scene.add(m);
      },
    };
    build(api);
    // the street door: glass in a dark frame, hinged on one side, swings either way and closes itself
    {
      const [hx, hz] = P(dx - 0.76, DEP), q = quat(rot);
      const anchor = physics.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(hx, 0, hz));
      const body = physics.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(hx, 0, hz).setRotation(q).setAngularDamping(1.5).setCanSleep(false));
      physics.createCollider(RAPIER.ColliderDesc.cuboid(0.72, 1.13, 0.035).setTranslation(0.76, 1.17, 0).setDensity(18).setFriction(0.3), body);
      const j = physics.createImpulseJoint(RAPIER.JointData.revolute({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), anchor, body, true);
      try { j.setLimits(-1.75, 1.75); } catch (e) { /* older Rapier */ }
      try { j.configureMotorPosition(0, 4, 1.2); } catch (e) { /* older Rapier */ }
      const fb = new Builder(), frame = C('#1e2326');
      fb.box(0.04, 1.17, 0, 0.08, 2.34, 0.08, frame); fb.box(1.48, 1.17, 0, 0.08, 2.34, 0.08, frame); fb.box(0.76, 2.3, 0, 1.52, 0.08, 0.08, frame); fb.box(0.76, 0.12, 0, 1.52, 0.24, 0.08, frame);
      fb.box(1.25, 1.05, 0, 0.05, 0.5, 0.14, C('#c9ccd0')); fb.box(0.76, 1.55, 0, 0.5, 0.16, 0.09, cols.dado);
      const g = new THREE.Group(), fm = fb.mesh(mat); fm.castShadow = true; g.add(fm);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.0, 0.02), new THREE.MeshStandardMaterial({ color: 0xbfd9e6, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.2, depthWrite: false }));
      glass.position.set(0.76, 1.26, 0); g.add(glass); scene.add(g);
      r.door = { body, g, last: 0 };
    }
    hole(...P(0, -0.25), rot, W / 2 + T + 0.02, H + T + 0.02, D / 2 + 0.05);      // stops short of the front, so the real shopfronts either side stay
    hole(...P(dx, DEP), rot, 0.8, 2.45, 0.7);
    cuts.push({ x: C0[0], y: C0[1], ux: t[0], uy: t[1], hu: W / 2 + T, hv: D / 2 + T, top: H + T + 0.2 });
    cuts.push({ x: d.at[0], y: d.at[1], ux: t[0], uy: t[1], hu: 0.8, hv: 0.7, top: 2.45 });
    rooms.push(r);
  }

  const wood = C('#6b4a2e'), dark = C('#2b2f33'), white = C('#f1f1ee'), steel = C('#b9bcc0');
  const box = (x, y, z) => RAPIER.ColliderDesc.cuboid(x, y, z);

  // ---- The Shanakee: a small Irish pub. Cream walls over dark panelling, a long bar with a mirror behind, sport on the telly,
  //      pints on the bar and the tables, a pool table, a dartboard, the last-orders bell, and taps you shouldn't help yourself from
  room('pub', 'The Shanakee', 13, 8, 3.6, { floor: C('#4a3323'), kind: 'wood', ceil: C('#d8ceb8'), ceilKind: 'beams', wall: C('#d9c9a0'), dado: C('#4a2c1a') }, R => {
    const amber = C('#d99a1f'), froth = C('#fff4d6'), brass = C('#c9a227');
    const pint = (x, h, z) => R.prop('pint', b => { b.cyl(0, -0.09, 0, 0.05, 0.065, 0.15, amber, 8); b.cyl(0, 0.06, 0, 0.065, 0.065, 0.03, froth, 8); }, RAPIER.ColliderDesc.cylinder(0.09, 0.065), x, h, z, 0, { density: 30, points: 5, name: 'pint' });
    R.r.items.pints = [];
    R.box(0, 0.55, -2.6, 8, 1.1, 0.8, C('#4a2c1a'), C('#2e1a0f'));                                    // the bar
    R.decor(0, 0.15, -2.12, 8, 0.05, 0.05, brass);                                                      // brass foot rail
    R.decor(0, 1.9, -3.88, 8, 2.2, 0.25, C('#3a2416'));                                                 // back bar
    R.decor(0, 2.25, -3.74, 6.4, 0.9, 0.02, C('#9fb0b8'));                                              // the mirror
    for (let i = 0; i < 22; i++) R.cyl(-3.7 + (i % 11) * 0.74, 1.35 + Math.floor(i / 11) * 0.7, -3.7, 0.05, 0.03, 0.34, C(['#2f6b3f', '#7a2f2f', '#c9a227', '#d7e3ea'][i % 4]), 6);
    for (let i = 0; i < 4; i++) { R.cyl(-2.4 + i * 1.6, 1.1, -2.5, 0.03, 0.03, 0.32, steel, 6); R.decor(-2.4 + i * 1.6, 1.46, -2.42, 0.1, 0.16, 0.12, C(['#111', '#b3261e', '#1f3f7a', '#111'][i])); }   // beer taps
    R.decor(-2.4, 1.46, -2.35, 0.08, 0.08, 0.01, C('#efe2c4')); R.decor(2.4, 1.46, -2.35, 0.08, 0.08, 0.01, C('#efe2c4'));    // stout fonts: black with a cream badge
    R.r.items.taps = true;
    for (let i = 0; i < 7; i++) R.r.items.pints.push(pint(-3.3 + i * 1.1, 1.19, -2.35));
    for (let i = 0; i < 4; i++) R.pendant(-3 + i * 2, -2.3, C('#b5651d'), 1.1, 0.14);
    const stool = (x, z) => R.prop('stool', b => { b.cyl(0, 0.3, 0, 0.19, 0.19, 0.07, C('#7a2f2f'), 10); for (const [sx, sz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) b.box(sx, -0.03, sz, 0.04, 0.66, 0.04, wood); }, RAPIER.ColliderDesc.cylinder(0.36, 0.2), x, 0.37, z, 0, { density: 12, points: 5, name: 'bar stool' });
    for (let i = 0; i < 5; i++) stool(-3 + i * 1.5, -1.65);
    for (const [x, z] of [[-4.6, 0.4], [-4.6, 2.7], [-1.6, 1.4]]) {
      R.prop('pubtable', b => { b.cyl(0, 0.33, 0, 0.45, 0.45, 0.05, wood, 12); b.cyl(0, -0.36, 0, 0.05, 0.05, 0.7, dark, 6); b.cyl(0, -0.37, 0, 0.26, 0.26, 0.04, dark, 10); }, RAPIER.ColliderDesc.cylinder(0.38, 0.42), x, 0.39, z, 0, { density: 20, points: 10, name: 'table' });
      R.shadow(x, z, 1.4);
      R.r.items.pints.push(pint(x - 0.15, 0.865, z + 0.1), pint(x + 0.18, 0.865, z - 0.12)); stool(x + 0.8, z); stool(x - 0.8, z);
    }
    // pool table with a rack of balls
    R.box(3.9, 0.4, 1.6, 2.6, 0.8, 1.4, C('#3a2416'), C('#1f7a45')); R.shadow(3.9, 1.6, 3.2, 2);
    for (const [x, z, sx, sz] of [[3.9, 0.94, 2.6, 0.08], [3.9, 2.26, 2.6, 0.08], [2.64, 1.6, 0.08, 1.4], [5.16, 1.6, 0.08, 1.4]]) R.box(x, 0.84, z, sx, 0.09, sz, C('#3a2416'));
    R.pendant(3.4, 1.6, C('#1c4d2e'), 1.3, 0.22); R.pendant(4.4, 1.6, C('#1c4d2e'), 1.3, 0.22);
    R.r.items.balls = [];
    ['#f2f2f2', '#e2c21f', '#1f3f9a', '#b3261e', '#5a2a82', '#e07a1f', '#1c6b3a', '#111111', '#7a2f2f', '#e2c21f'].forEach((c, i) => {
      const row = i === 0 ? -6 : Math.floor((Math.sqrt(8 * (i - 1) + 1) - 1) / 2), k = i === 0 ? 0 : (i - 1) - row * (row + 1) / 2;
      R.r.items.balls.push(R.prop('ball' + i, b => b.cyl(0, -0.07, 0, 0.075, 0.075, 0.14, C(c), 10), RAPIER.ColliderDesc.ball(0.075), 4.3 + row * 0.14, 0.88, 1.6 + (k - row / 2) * 0.16, 0, { density: 25, restitution: 0.7, friction: 0.2, points: 3, name: 'pool ball' }));
    });
    // dartboard, with a chalk scoreboard
    R.decor(-6.45, 2.1, -1, 0.06, 0.9, 0.9, C('#16181b')); R.decor(-6.4, 2.1, -1, 0.05, 0.55, 0.55, C('#b3261e')); R.decor(-6.37, 2.1, -1, 0.05, 0.3, 0.3, C('#e8dfc8')); R.decor(-6.35, 2.1, -1, 0.05, 0.1, 0.1, C('#1c6b3a'));
    R.r.items.dart = [-6.4, -1];
    R.panel((g, w, h) => { g.fillStyle = '#1f2a24'; g.fillRect(0, 0, w, h); txt(g, 'LIVE SPORT', w / 2, h * 0.18, 30, '#f2e6c8'); txt(g, 'trad session · thurs', w / 2, h * 0.42, 22, '#f2e6c8', 'italic', 'center', 'Georgia, serif'); txt(g, 'quiz night · sun', w / 2, h * 0.62, 22, '#f2e6c8', 'italic', 'center', 'Georgia, serif'); txt(g, 'CRAIC: unlimited', w / 2, h * 0.84, 20, '#e8c46a'); }, -6.48, 2.0, 1.8, 1.4, 1.0, Math.PI / 2);
    R.panel((g, w, h) => { g.fillStyle = '#169b62'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#fff'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#ff883e'; g.fillRect(2 * w / 3, 0, w / 3, h); }, -6.48, 2.9, -2.6, 1.2, 0.6, Math.PI / 2, 96);
    // tellies with the football on
    const pitch = (g, w, h) => { g.fillStyle = '#2f8a3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#2a7d36' : '#33923f'; g.fillRect(i * w / 6, 0, w / 6, h); } g.strokeStyle = '#e8f0e0'; g.lineWidth = 2; g.strokeRect(8, 8, w - 16, h - 16); g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 18, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#d33' : '#36c'; g.fillRect(20 + Math.random() * (w - 40), 20 + Math.random() * (h - 40), 5, 5); } g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(6, 6, 90, 18); txt(g, 'EAL 2 - 1 ACT', 51, 15, 11, '#fff'); };
    R.decor(6.48, 2.6, -1.6, 0.06, 0.7, 1.15, C('#111')); R.panel(pitch, 6.44, 2.6, -1.6, 1.05, 0.6, -Math.PI / 2);
    R.decor(-4.8, 2.85, -3.97, 1.15, 0.7, 0.06, C('#111')); R.panel(pitch, -4.8, 2.85, -3.93, 1.05, 0.6, 0);
    R.cyl(4.6, 1.75, -2.5, 0.02, 0.13, 0.22, brass, 10); R.r.items.bell = [4.6, -2.5];                                                                                    // last-orders bell
    R.sign('the shanakee', '#1c4d2e', '#d9b23c', 0, 3.15, -3.74, 4.6, 0.6);
    R.person(-1.5, -1.2, 0, '#5a3d2b'); R.person(1.6, -1.3, 0.3, '#2b4f86'); R.person(5.4, 0.2, -1.2, '#7a2f6b'); R.person(0.5, -3.3, 0, '#111');
  });

  // ---- Sainsbury's Local: white and orange, aisles of gondolas with orange shelf edges, fridges along the back,
  //      a pyramid of beans, the self-checkouts, and a cage of bouncy balls that really should stay shut
  room('shop', "Sainsbury's Local", 16, 12, 3.8, { floor: C('#d9dbd8'), kind: 'tile', ceil: C('#f4f4f2'), wall: C('#f2f2ef'), dado: C('#c9cdd0') }, R => {
    const stock = ['#d8433b', '#2f6fb5', '#e6b831', '#3c9a5f', '#f08a2c', '#8a4fb5', '#f2f2f2'], orange = C('#f06c00');
    R.r.items.shelves = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      const v = (row * 5 + i) % 4;
      R.r.items.shelves.push(R.prop('gondola' + v, b => {
        b.box(0, 0, 0, 1.3, 1.7, 0.08, C('#dcdedf')); b.box(0, -0.82, 0, 1.3, 0.08, 0.5, C('#8d9399'));
        for (let s = 0; s < 4; s++) { b.box(0, -0.55 + s * 0.42, 0, 1.3, 0.04, 0.5, C('#c9cdd0')); for (const side of [-1, 1]) { b.box(0, -0.565 + s * 0.42, side * 0.255, 1.3, 0.05, 0.012, orange); for (let k = 0; k < 5; k++) b.box(-0.5 + k * 0.25, -0.4 + s * 0.42, side * 0.15, 0.2, 0.26, 0.16, C(stock[(k * 3 + s * 2 + v + (side > 0 ? 1 : 0)) % 7])); } }
      }, box(0.65, 0.86, 0.25), -5.2 + i * 1.34, 0.87, -2.6 + row * 2.6, 0, { density: 7, points: 15, name: 'shelves' }));
    }
    // the beans
    R.box(4.6, 0.15, 3.6, 1.5, 0.3, 0.7, orange);
    R.r.items.cans = [];
    for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++)
      R.r.items.cans.push(R.prop('beans', b => { b.cyl(0, -0.13, 0, 0.11, 0.11, 0.26, C('#1fa3a8'), 10); b.cyl(0, -0.06, 0, 0.113, 0.113, 0.1, C('#e8a01f'), 10); b.cyl(0, 0.13, 0, 0.11, 0.11, 0.01, steel, 10); },
        RAPIER.ColliderDesc.cylinder(0.13, 0.11), 4.6 + (k - (3 - row) / 2) * 0.24, 0.44 + row * 0.265, 3.6, 0, { density: 18, points: 4, name: 'beans', friction: 0.9 }));
    R.sign('BEANZ  3 for 2', '#e8a01f', '#14213d', 4.6, 2.3, 3.2, 1.6, 0.4);
    // self-checkouts
    for (const x of [-6, -4.6]) { R.box(x, 0.5, 4.2, 0.8, 1.0, 0.7, C('#4a4f55'), C('#8d9399')); R.decor(x, 1.3, 4.45, 0.5, 0.4, 0.06, C('#16324a')); R.decor(x + 0.55, 0.35, 4.2, 0.3, 0.7, 0.6, orange); R.decor(x, 1.75, 4.45, 0.5, 0.12, 0.04, orange); }
    R.r.items.tills = [[-6, 4.2], [-4.6, 4.2]];
    R.box(7.2, 1.0, -2, 1.2, 2.0, 5, C('#dfe6ea'), C('#c9d2d8'));                                         // open chiller
    for (let s = 0; s < 4; s++) for (let k = 0; k < 9; k++) R.decor(6.56, 0.35 + s * 0.45, -4.1 + k * 0.52, 0.1, 0.3, 0.4, C(stock[(k + s * 2) % 7]));
    // glass-door fridges along the back wall
    R.box(-2, 1.05, -5.6, 11, 2.1, 0.8, C('#2b2f33'), C('#2b2f33'));
    for (let k = 0; k < 10; k++) { const x = -7.2 + k * 1.05; R.decor(x, 1.05, -5.19, 0.98, 1.9, 0.02, C('#a9c4cf')); for (let s = 0; s < 5; s++) R.decor(x, 0.35 + s * 0.38, -5.25, 0.8, 0.22, 0.04, C(stock[(k + s) % 7])); R.decor(x + 0.4, 1.1, -5.17, 0.03, 0.5, 0.03, steel); }
    // orange header band with the department names
    R.decor(0, 3.3, -5.97, 16, 0.5, 0.02, orange);
    for (const [t, x] of [['dairy & eggs', -5], ['drinks', -1.5], ['ready meals', 2.2], ['bakery', 6]]) R.panel((g, w, h) => { g.fillStyle = '#f06c00'; g.fillRect(0, 0, w, h); txt(g, t, w / 2, h / 2, h * 0.6, '#fff', 'bold'); }, x, 3.3, -5.95, 2.4, 0.42, 0, 256);
    R.panel((g, w, h) => { g.fillStyle = '#f06c00'; g.fillRect(0, 0, w, h); txt(g, 'fruit & veg', w / 2, h / 2, h * 0.6, '#fff'); }, -7.97, 3.0, 0, 3, 0.45, Math.PI / 2);
    R.panel((g, w, h) => { g.fillStyle = '#f06c00'; g.fillRect(0, 0, w, h); txt(g, 'beer, wine & spirits', w / 2, h / 2, h * 0.55, '#fff'); }, 7.97, 3.0, -2, 3.6, 0.45, -Math.PI / 2);
    for (let k = 0; k < 5; k++) R.decor(-7.6, 0.6, -3.5 + k * 1.3, 0.7, 0.5, 1.1, C(['#7fb23a', '#e8502a', '#f2c230', '#3c9a5f', '#c0392b'][k]));   // veg crates
    // the bouncy ball cage
    { const x = Math.abs(R.r.dx - 6.6) > 1.8 ? 6.6 : 2.4, z = 3.6, cage = new Builder();
      for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) fit.box(...R.r.P(x + a, z + b).flatMap((c, i) => i ? [0.65, c] : [c]), 0.04, 1.3, 0.04, steel, R.r.rot);
      fit.box(...R.r.P(x, z).flatMap((c, i) => i ? [1.3, c] : [c]), 0.95, 0.04, 0.95, steel, R.r.rot);
      for (let k = 0; k < 40; k++) { const [bx, bz] = R.r.P(x + ((k * 0.37) % 0.8) - 0.4, z + ((k * 0.61) % 0.8) - 0.4); cage.blob(bx, 0.12 + Math.floor(k / 9) * 0.2, bz, 0.09, 0.09, 0.09, C(stock[k % 6]), 7, 4); }
      const m = cage.mesh(mat); scene.add(m);
      for (let k = 0; k < 7; k++) { const [bx, bz] = R.r.P(x - 0.47, z - 0.45 + k * 0.15); fit.box(bx, 0.65, bz, 0.01, 1.3, 0.01, steel, R.r.rot); }
      R.r.items.cage = { x, z, m, out: false };
      R.sign('BOUNCY BALLS 50p', '#f06c00', '#ffffff', x, 1.5, z - 0.5, 0.9, 0.22); }
    R.sign("Sainsbury's Local", '#f06c00', '#ffffff', 0, 2.75, -5.97, 4.8, 0.6);
    R.person(-2, 1.2, 2.2, '#f06c00'); R.person(2.6, -1.2, -1.5, '#3d6b52'); R.person(-5.3, 3.0, 0, '#55585e');
  });

  // ---- Waterstones: oak floor, walls of dark bookcases under black category boards, low tables of books face-up with
  //      staff picks, a children's corner, a row of free-standing bookcases set up like dominoes, and a book that glows
  room('books', 'Waterstones', 14, 10, 3.8, { floor: C('#9a7550'), kind: 'wood', ceil: C('#2b2b2b'), ceilKind: 'plain', wall: C('#efe9df'), dado: C('#2a1f17') }, R => {
    const spines = ['#7a2f2f', '#1f3f7a', '#2f6b3f', '#c9a227', '#3a3a3a', '#d8d2c2', '#b3561e', '#5a2a82'];
    // wall bookcases
    const wallCase = (x0, x1, z, side) => { for (let x = x0; x < x1 - 0.5; x += 1.5) { const w = Math.min(1.5, x1 - x); R.decor(x + w / 2, 1.3, z, w, 2.6, 0.1, C('#2a1f17')); for (let s = 0; s < 7; s++) { R.decor(x + w / 2, 0.15 + s * 0.36, z + side * 0.15, w, 0.03, 0.3, C('#3a2a1e')); for (let k = 0; k < 8; k++) R.decor(x + 0.1 + k * (w - 0.2) / 8, 0.3 + s * 0.36, z + side * 0.15, (w - 0.2) / 9, 0.25 - ((k + s) % 3) * 0.03, 0.22, C(spines[(k * 3 + s * 5 + Math.round(x * 3)) % 8])); } } };
    wallCase(-6.9, 6.9, -4.85, 1);
    for (const [t, x] of [['Fiction', -4.5], ['Crime', -1.5], ['History', 1.5], ['Biography', 4.5]]) R.panel((g, w, h) => { g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, w, h); txt(g, t, w / 2, h / 2, h * 0.62, '#fff', 'normal', 'center', 'Georgia, serif'); }, x, 2.95, -4.58, 1.5, 0.32, 0, 256);
    R.r.items.cases = [];
    for (let i = 0; i < 7; i++) R.r.items.cases.push(R.prop('bookcase' + (i % 3), b => {
      b.box(0, 0, 0, 0.34, 2.3, 1.5, C('#2a1f17'));
      for (let s = 0; s < 6; s++) for (const side of [-1, 1]) for (let k = 0; k < 9; k++) b.box(side * 0.15, -0.95 + s * 0.37, -0.64 + k * 0.16, 0.08, 0.28 - ((k + s + i) % 3) * 0.03, 0.13, C(spines[(k * 2 + s * 3 + i) % 8]));
    }, box(0.19, 1.15, 0.75), -4.8 + i * 1.25, 1.16, -1.6, 0, { density: 9, points: 20, name: 'bookcase' }));
    R.r.items.books = [];
    for (const [x, z] of [[-3.5, 2.4], [0.5, 2.6], [4.3, 2.2]]) {
      R.box(x, 0.4, z, 1.6, 0.8, 1.0, C('#2a1f17'), C('#3a2a1e')); R.shadow(x, z, 2.1, 1.5);
      for (let k = 0; k < 4; k++) for (let s = 0; s < 3; s++) R.r.items.books.push(R.prop('book' + ((k + s) % 5), b => b.box(0, 0, 0, 0.24, 0.07, 0.32, C(spines[(k + s * 2) % 8]), 0, C('#efe9df')), box(0.12, 0.035, 0.16), x - 0.5 + k * 0.33, 0.84 + s * 0.075, z + (k % 2) * 0.2 - 0.1, (k * 1.3 + s) % 0.6, { density: 6, points: 1, name: 'book' }));
      R.decor(x + 0.7, 0.95, z - 0.4, 0.2, 0.28, 0.01, C('#fbf6e6'));      // handwritten staff pick
    }
    R.panel((g, w, h) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); txt(g, 'Staff pick!', w / 2, h * 0.25, 22, '#7a2f2f', 'italic', 'center', 'Georgia, serif'); txt(g, '"Made me cry', w / 2, h * 0.55, 16, '#222', 'italic', 'center', 'Georgia, serif'); txt(g, 'on the Central line"', w / 2, h * 0.75, 16, '#222', 'italic', 'center', 'Georgia, serif'); }, 0.5, 1.15, 2.05, 0.5, 0.35, 0, 160);
    // children's corner
    if (Math.abs(R.r.dx - 5.4) > 2) { const [x, z] = R.r.P(5.4, 3.3); const m = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), new THREE.MeshStandardMaterial({ color: 0x3fa7d6, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.035, z); scene.add(m); }
    if (Math.abs(R.r.dx - 5.4) > 2) for (let k = 0; k < 4; k++) R.box(4.4 + k * 0.7, 0.25, 4.5, 0.6, 0.5, 0.45, C(['#ee6352', '#f2c14e', '#59cd90', '#ac80a0'][k]));
    R.panel((g, w, h) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, w, h); txt(g, "Children's", w / 2, h / 2, h * 0.6, '#1b1b1b', 'bold', 'center', 'Georgia, serif'); }, 6.97, 2.4, 3.2, 1.6, 0.35, -Math.PI / 2);
    // reading chair, and the forbidden book glowing on it
    R.decor(6.2, 0.35, -3.6, 0.9, 0.7, 0.9, C('#5b4636')); R.decor(6.2, 0.9, -4.0, 0.9, 0.9, 0.15, C('#5b4636')); R.shadow(6.2, -3.6, 1.3);
    { const b = new Builder(); b.box(0, 0, 0, 0.3, 0.07, 0.4, C('#4b1a6b'), 0, C('#e8d8ff')); b.box(0, 0.04, 0, 0.12, 0.005, 0.12, C('#ffd23f')); const m = new THREE.Mesh(b.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x6a2aa0, emissiveIntensity: 0.8 })); const [x, z] = R.r.P(6.2, -3.5); m.position.set(x, 0.75, z); m.rotation.y = R.r.rot + 0.4; scene.add(m); R.r.items.spell = { m, x: 6.2, z: -3.5, cool: 0 }; }
    for (let i = 0; i < 4; i++) R.pendant(-4.5 + i * 3, 0.5, C('#111'), 0.8, 0.22);
    R.sign('Waterstones', '#111111', '#ffffff', 0, 3.35, -4.6, 3.6, 0.5);
    R.panel((g, w, h) => { g.fillStyle = '#efe9df'; g.fillRect(0, 0, w, h); txt(g, 'Quiet please', w / 2, h / 2, h * 0.55, '#1b1b1b', 'italic', 'center', 'Georgia, serif'); }, -6.98, 2.2, 3.0, 1.4, 0.35, Math.PI / 2);
    R.person(5.6, -2.6, 2.4, '#3d2b5a'); R.person(-6, 3.4, 1.4, '#14213d'); R.person(2.3, 3.8, Math.PI, '#111');
  });

  // ---- Blank Street Coffee: tiny, sage green and cream, pale terrazzo, a long counter with the espresso machine on it,
  //      a pastry case, a queue for matcha, people on laptops
  room('coffee', 'Blank Street Coffee', 10, 8, 3.4, { floor: C('#d8d4cb'), kind: 'tile', ceil: C('#f4f4f0'), ceilKind: 'plain', wall: C('#f4f1ea'), dado: C('#7fa98a') }, R => {
    const sage = C('#7fa98a'), deep = C('#2f5d4a'), oak = C('#d9c3a0'), cream = C('#f4efe2');
    R.box(0, 0.5, -2.7, 6, 1.0, 0.8, sage, cream);                                       // the counter: green front, pale top
    R.box(0, 0.5, -3.75, 9.6, 1.0, 0.5, sage, cream);                                    // back bench
    R.decor(-1.6, 1.28, -2.8, 0.7, 0.56, 0.5, C('#f4f4f2')); R.decor(-1.6, 1.3, -2.54, 0.5, 0.3, 0.02, deep); R.decor(-1.6, 1.62, -2.8, 0.6, 0.08, 0.45, C('#d8d8d4'));    // white superauto espresso machine
    for (const x of [-1.85, -1.35]) R.cyl(x, 0.95, -2.55, 0.04, 0.05, 0.12, cream, 8);
    R.r.items.espresso = { x: -1.6, z: -2.8, cool: 0 };
    R.decor(-0.4, 1.1, -2.7, 0.3, 0.2, 0.35, dark); R.decor(-0.4, 1.3, -2.75, 0.28, 0.2, 0.03, C('#7fb8a0'));   // the till
    // pastry case
    R.decor(2.3, 1.2, -2.7, 1.2, 0.4, 0.6, C('#cfe3e8')); for (let k = 0; k < 6; k++) R.decor(1.9 + (k % 3) * 0.4, 1.06 + Math.floor(k / 3) * 0.17, -2.7, 0.22, 0.07, 0.14, C(['#d9a043', '#8a5a2b', '#e8c27a'][k % 3]));
    for (let k = 0; k < 6; k++) R.cyl(-3 + k * 0.12, 1.0, -3.75, 0.05, 0.06, 0.13, cream, 8);       // cups waiting on the bench
    R.sign('blank street', '#2f5d4a', '#f4efe2', 0, 2.75, -3.96, 3.6, 0.55);
    R.panel((g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); ['latte', 'cortado', 'flat white', 'matcha latte', 'iced brown sugar'].forEach((t, i) => { txt(g, t, 20, 22 + i * 30, 20, '#2f5d4a', 'normal', 'left'); txt(g, (3.2 + i * 0.3).toFixed(2), w - 20, 22 + i * 30, 20, '#2f5d4a', 'normal', 'right'); }); }, 2.8, 2.05, -3.96, 1.6, 0.95, 0, 256);
    for (let i = 0; i < 3; i++) R.pendant(-1.6 + i * 1.6, -2.7, C('#f4f4f2'), 1.0, 0.13);
    // a pyramid of takeaway cups on the end of the counter
    R.r.items.cups = [];
    const cup = (x, h, z) => R.prop('bscup', b => { b.cyl(0, -0.075, 0, 0.045, 0.06, 0.15, cream, 8); b.cyl(0, 0.07, 0, 0.062, 0.062, 0.02, sage, 8); b.cyl(0, -0.02, 0, 0.055, 0.058, 0.05, C('#c8a77a'), 8, false); }, RAPIER.ColliderDesc.cylinder(0.08, 0.06), x, h, z, 0, { density: 5, points: 2, name: 'cup' });
    for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) R.r.items.cups.push(cup(1.0 + (k - (3 - row) / 2) * 0.13, 1.08 + row * 0.165, -2.5));
    // little tables, stools and laptops
    R.r.items.laptops = [];
    for (const [x, z] of [[-3.3, 0.4], [-0.2, 1.4], [3.2, 0.2], [3.4, 2.6]]) {
      R.box(x, 0.37, z, 0.75, 0.04, 0.75, oak, oak); R.decor(x, 0.18, z, 0.08, 0.36, 0.08, dark); R.shadow(x, z, 1.3);
      for (const o of [-0.65, 0.65]) R.decor(x + o, 0.24, z, 0.38, 0.06, 0.38, deep);
      R.r.items.laptops.push(R.prop('laptop', b => { b.box(0, -0.01, 0, 0.34, 0.02, 0.24, C('#c9ccd0')); b.box(0, 0.11, -0.12, 0.34, 0.24, 0.015, C('#c9ccd0')); b.box(0, 0.11, -0.11, 0.3, 0.2, 0.005, C('#3c6e91')); }, box(0.17, 0.05, 0.12), x, 0.42, z, (x * 7) % 3, { density: 6, points: 10, name: 'laptop' }));
    }
    R.plant(-4.5, -3.0); if (Math.abs(R.r.dx - 4.5) > 1.6) R.plant(4.5, 3.3, 0.8);
    R.r.items.counter = [0.3, -1.9];
    R.person(0.3, -3.25, 0, '#2f5d4a');                                                   // the barista
    for (let i = 0; i < 4; i++) R.person(0.3 + (i % 2) * 0.25, -1.3 + i * 0.75, Math.PI, ['#6b4a2e', '#14213d', '#c0392b', '#d5d8dc'][i]);     // the queue
    R.person(-3.3, 1.1, Math.PI * 0.9, '#5b2c6f'); R.person(3.2, 0.9, Math.PI, '#1e5631');      // on their laptops
  });

  // ---- Greggs: navy and gold, a wood-effect floor, the heated counter, menu boards, the drinks fridge (with something on top)
  room('greggs', 'Greggs', 9, 7, 3.2, { floor: C('#b89a78'), kind: 'wood', ceil: C('#f2f2f0'), wall: C('#f2f4f7'), dado: C('#13285a') }, R => {
    const navy = C('#13285a'), gold = C('#f2b632'), pastry = C('#d9a043'), pale = C('#d7e9f2');
    R.box(-0.5, 0.5, -1.6, 6, 1.0, 0.8, navy, C('#e8e8e8'));                                   // the counter
    R.decor(-0.5, 1.2, -1.75, 6, 0.4, 0.5, pale);                                             // hot cabinet glass
    R.decor(-0.5, 1.42, -1.75, 6, 0.04, 0.5, C('#9aa4ab'));
    R.box(0, 0.6, -3.15, 8.6, 1.2, 0.6, C('#d8dde2'), C('#f2f2f0'));                           // back counter
    R.decor(2.6, 1.45, -3.2, 0.5, 0.5, 0.45, C('#2b2b2b'));                                    // bean-to-cup machine
    // menu boards: navy, white and gold
    const boards = [['Sausage Roll', '1.25'], ['Vegan Sausage Roll', '1.30'], ['Steak Bake', '2.10'], ['Coffee', '1.55'], ['Meal Deal', '3.95']];
    boards.forEach(([t, pr], k) => R.panel((g, w, h) => { g.fillStyle = '#13285a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2b632'; g.fillRect(0, h - 12, w, 12); txt(g, t, w / 2, h * 0.36, Math.min(34, 340 / t.length), '#ffffff'); txt(g, '£' + pr, w / 2, h * 0.7, 30, '#f2b632'); }, -3.4 + k * 1.7, 2.1, -3.44, 1.5, 0.8, 0, 256));
    R.box(3.9, 1.0, 0.2, 0.7, 2.0, 1.6, C('#dfe6ea'), C('#c9d2d8'));                              // drinks fridge
    for (let s = 0; s < 4; s++) for (let k = 0; k < 5; k++) R.decor(3.53, 0.4 + s * 0.42, -0.4 + k * 0.3, 0.06, 0.28, 0.12, C(['#c0392b', '#2f6fb5', '#e6b831', '#3c9a5f', '#f2f2f2'][(k + s) % 5]));
    // the steak bake of power, up on the fridge
    { const b = new Builder(); b.box(0, 0, 0, 0.24, 0.08, 0.14, C('#e8b45e'), 0, C('#f2c46e')); for (let k = 0; k < 3; k++) b.box(-0.06 + k * 0.06, 0.042, 0, 0.012, 0.004, 0.1, C('#8a5a2b')); const m = new THREE.Mesh(b.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0x7a4a00, emissiveIntensity: 0.6 })); const [x, z] = R.r.P(3.9, 0.2); m.position.set(x, 2.08, z); scene.add(m); R.r.items.steak = { m, x: 3.9, z: 0.2, cool: 0 }; }
    // a window bench with stools
    if (Math.abs(R.r.dx + 3.6) > 2) { R.box(-3.6, 0.55, 2.9, 1.6, 0.05, 0.4, C('#d8dde2')); for (let k = 0; k < 2; k++) R.decor(-4 + k * 0.8, 0.32, 2.4, 0.3, 0.64, 0.3, navy); }
    R.r.items.rolls = [];
    for (let k = 0; k < 14; k++) R.r.items.rolls.push(R.prop('sroll', b => { b.box(0, 0, 0, 0.16, 0.055, 0.075, pastry, 0, C('#e8b45e')); }, box(0.08, 0.028, 0.038), -2.9 + (k % 7) * 0.62, 1.03, -1.75 + Math.floor(k / 7) * 0.22, (k % 3) * 0.2, { density: 8, points: 3, name: 'sausage roll' }));
    for (let k = 0; k < 4; k++) R.r.items.rolls.push(R.prop('sbag', b => { b.box(0, 0, 0, 0.16, 0.22, 0.04, C('#f4f1e8'), 0, C('#f4f1e8')); b.box(0, 0.02, 0.021, 0.1, 0.06, 0.002, navy); }, box(0.08, 0.11, 0.02), 1.4 + k * 0.3, 1.11, -1.45, 0, { density: 5, points: 2, name: 'paper bag' }));
    R.sign('greggs', '#13285a', '#ffffff', 0, 2.85, -3.46, 2.4, 0.42);
    R.person(-1.6, -2.4, 0, '#13285a'); R.person(0.8, -2.4, 0, '#13285a');                    // staff
    for (let i = 0; i < 3; i++) R.person(-1.2 + i * 0.2, -0.6 + i * 0.75, Math.PI, ['#55585e', '#7a2f2f', '#2b4f86'][i]);
  });

  // ---- Ladbrokes: red and white, grey carpet, a video wall of racing and football, betting terminals, and fixed-odds machines
  //      that pay out (rarely) when she bodyslams them
  room('bookie', 'Ladbrokes', 9, 7, 3.2, { floor: C('#5a5e66'), kind: 'carpet', ceil: C('#e9e9e9'), wall: C('#f4f2ee'), dado: C('#e30613') }, R => {
    const red = C('#e30613'), dark = C('#1b1d21');
    const racing = (k) => (g, w, h) => { g.fillStyle = k % 2 ? '#3a8a3c' : '#2f6fb5'; g.fillRect(0, 0, w, h); if (k % 2) { g.fillStyle = '#d9e8d0'; g.fillRect(0, h * 0.62, w, 3); for (let i = 0; i < 6; i++) { g.fillStyle = ['#a33', '#333', '#fff', '#36c', '#ec3', '#963'][i]; g.fillRect(20 + i * 28 + Math.random() * 20, h * 0.45 + (i % 3) * 8, 14, 8); } } else { txt(g, '14:35 KEMPTON', w / 2, 16, 13, '#fff'); for (let i = 0; i < 4; i++) { txt(g, ['Bunny Hop', 'Carrot Cake', 'Ealing Comedy', 'Rae of Light'][i], 12, 40 + i * 20, 13, '#fff', 'bold', 'left'); txt(g, ['5/2', '7/1', '12/1', '100/1'][i], w - 10, 40 + i * 20, 13, '#ffd23f', 'bold', 'right'); } } };
    for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) { const x = -3.1 + k * 1.24, y = 1.95 + row * 0.72; R.decor(x, y, -3.42, 1.16, 0.68, 0.08, dark); R.panel(racing(k + row), x, y, -3.37, 1.06, 0.6, 0, 192); }
    R.box(-2.6, 0.55, -2.6, 3, 1.1, 0.7, red, C('#f4f2ee'));                                         // the counter
    R.r.items.slots = [];
    for (let k = 0; k < 3; k++) { const z = -1.8 + k * 1.3; R.box(4.05, 0.85, z, 0.6, 1.7, 0.8, dark, dark); R.decor(3.74, 1.25, z, 0.04, 0.5, 0.6, C('#f2c14e')); R.decor(3.73, 1.25, z, 0.03, 0.36, 0.48, red); R.r.items.slots.push([3.5, z]); }
    for (let k = 0; k < 2; k++) { const z = 0.4 + k * 1.1; R.box(-4.15, 0.8, z, 0.5, 1.6, 0.6, C('#f4f2ee'), red); R.decor(-3.89, 1.2, z, 0.02, 0.45, 0.4, C('#1f3f7a')); }   // self-service terminals
    for (const z of [-0.6, 1.4]) { R.box(-0.4, 0.55, z, 1.6, 0.05, 0.5, C('#d8d2c2')); R.decor(-0.4, 0.27, z, 0.08, 0.5, 0.08, dark); }    // shelf for filling in slips
    R.panel((g, w, h) => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h); txt(g, 'RACING POST', w / 2, 16, 18, '#e30613'); for (let i = 0; i < 9; i++) { g.fillStyle = '#999'; g.fillRect(10, 34 + i * 12, w - 20 - (i % 3) * 30, 4); } }, -4.47, 2.2, -1.2, 0.8, 0.6, Math.PI / 2, 160);
    R.r.items.stools = [];
    for (const [x, z] of [[-1.8, 0.4], [0.9, 0.4], [-1.2, 2.2], [1.5, 2.2]]) R.r.items.stools.push(R.prop('bstool', b => { b.cyl(0, 0.3, 0, 0.18, 0.18, 0.06, red, 10); b.cyl(0, -0.33, 0, 0.03, 0.03, 0.64, dark, 6); b.cyl(0, -0.34, 0, 0.2, 0.2, 0.03, dark, 10); }, RAPIER.ColliderDesc.cylinder(0.34, 0.2), x, 0.35, z, 0, { density: 10, points: 5, name: 'stool' }));
    for (let k = 0; k < 6; k++) R.prop('slips', b => b.box(0, 0, 0, 0.1, 0.02, 0.14, C('#fdfdf7'), 0, C('#fdfdf7')), box(0.05, 0.01, 0.07), -0.9 + k * 0.2, 0.59, -0.6, k, { density: 3, points: 1, name: 'betting slips' });
    R.sign('Ladbrokes', '#e30613', '#ffffff', -2.6, 0.75, -2.24, 2.2, 0.36);
    R.person(-2.6, -3.1, 0, '#e30613'); R.person(3.2, -0.5, -Math.PI / 2, '#5a4a3a'); R.person(-0.3, 1.9, 0, '#2f3e46'); R.person(1.1, -0.2, 0.4, '#6b4a2e');
  });

  // ---- Card Factory: bright white, raspberry signs, floor-to-ceiling card racks, gift tables, helium balloons on the
  //      ceiling waiting to be popped, and the big balloon bunch by the till
  room('cards', 'Card Factory', 10, 7, 3.4, { floor: C('#e4e2de'), kind: 'tile', ceil: C('#faf8f5'), wall: C('#fbfafa'), dado: C('#d2004f') }, R => {
    const rasp = C('#d2004f'), cols = ['#e84a8a', '#3fa7d6', '#f2c14e', '#59cd90', '#ee6352', '#ac80a0', '#fafafa'];
    for (const side of [-1, 1]) { R.decor(side * 4.85, 1.45, 0, 0.2, 2.6, 5.6, C('#f4f2f0')); for (let s = 0; s < 8; s++) for (let k = 0; k < 14; k++) R.decor(side * 4.72, 0.35 + s * 0.31, -2.6 + k * 0.38, 0.03, 0.22, 0.17, C(cols[(k * 3 + s + (side > 0 ? 2 : 0)) % 7])); }
    [['Birthday', -4.88, -1.4, 1], ['Mum', -4.88, 1.4, 1], ['Wedding', 4.88, -1.4, -1], ['Age 30', 4.88, 1.4, -1]].forEach(([t, x, z, s]) => R.panel((g, w, h) => { g.fillStyle = '#d2004f'; g.fillRect(0, 0, w, h); txt(g, t, w / 2, h / 2, h * 0.6, '#fff'); }, x + s * 0.12, 2.95, z, 1.4, 0.3, s * Math.PI / 2, 192));
    R.box(0, 0.5, -2.9, 4, 1.0, 0.7, rasp, C('#f4f1e8'));                                 // the till
    R.box(-1, 0.4, 0.9, 1.8, 0.8, 0.9, C('#f4f2f0'), C('#f4f2f0')); R.shadow(-1, 0.9, 2.3, 1.4);      // gift table: bags, candles, a teddy
    for (let k = 0; k < 6; k++) R.decor(-1.6 + k * 0.24, 0.95, 0.75 + (k % 2) * 0.3, 0.2, 0.28, 0.08, C(cols[k]));
    R.decor(-0.3, 0.95, 1.1, 0.25, 0.3, 0.2, C('#b07a4a'));
    R.r.items.spinners = [];
    for (const [x, z] of [[-2.2, -0.6], [0.6, -0.3], [2.4, -0.8], [2.0, 1.7]]) R.r.items.spinners.push(R.prop('spinner', b => { b.box(0, 0, 0, 0.7, 1.7, 0.7, C('#ece7e1')); for (let s = 0; s < 4; s++) for (const [dx, dz, w, d] of [[0.36, 0, 0.02, 0.6], [-0.36, 0, 0.02, 0.6], [0, 0.36, 0.6, 0.02], [0, -0.36, 0.6, 0.02]]) b.box(dx, -0.6 + s * 0.4, dz, w, 0.25, d, C(cols[(s + Math.round(dx * 10) + Math.round(dz * 7)) % 7 < 0 ? 0 : (s + Math.round(dx * 10) + Math.round(dz * 7) + 14) % 7])); }, box(0.35, 0.85, 0.35), x, 0.86, z, 0.3, { density: 6, points: 10, name: 'card spinner' }));
    R.r.items.balloons = [];
    for (let k = 0; k < 14; k++) {
      const c = C(cols[k % 6]), x = -3.6 + (k % 7) * 1.2 + (k > 6 ? 0.5 : 0), z = -1.8 + Math.floor(k / 7) * 2.2;
      const bl = R.prop('balloon' + (k % 6), b => { b.blob(0, 0, 0, 0.26, 0.31, 0.26, c, 10, 7); b.box(0, -0.7, 0, 0.006, 0.8, 0.006, C('#dddddd')); }, RAPIER.ColliderDesc.ball(0.28), x, 3.0, z, 0, { density: 0.4, restitution: 0.6, points: 2, name: 'balloon' });
      bl.body.setGravityScale(-0.25, true); bl.body.setLinearDamping(1.2); bl.body.setAngularDamping(2); R.r.items.balloons.push(bl);
    }
    // the big bunch of foil balloons by the till
    { const b = new Builder(), gold = C('#e8c24a'), silver = C('#d8dde2'); const [x, z] = R.r.P(2.6, -2.7);
      b.box(0, 0.08, 0, 0.25, 0.16, 0.25, C('#e84a8a'));
      for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.25 + (k % 3) * 0.12, hx = Math.cos(a) * r, hz = Math.sin(a) * r, hy = 2.1 + (k % 3) * 0.28; b.box(hx / 2, (hy + 0.15) / 2, hz / 2, 0.006, hy, 0.006, C('#dddddd'), a); b.blob(hx, hy, hz, 0.22, 0.24, 0.07, k % 3 === 0 ? gold : k % 3 === 1 ? silver : C(cols[k % 6]), 10, 6); }
      b.box(-0.2, 2.75, 0, 0.32, 0.45, 0.07, gold); b.box(0.2, 2.75, 0, 0.32, 0.45, 0.07, gold);       // a big "30"
      const m = b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.25 })); m.position.set(x, 0, z); m.rotation.y = R.r.rot; scene.add(m);
      R.r.items.bunch = { m, x: 2.6, z: -2.7, cool: 0 }; }
    R.sign('cardfactory ♥', '#d2004f', '#ffffff', 0, 2.75, -3.46, 3.4, 0.5);
    R.sign('cards · balloons · gifts · party', '#fbfafa', '#d2004f', 0, 2.25, -3.46, 3.4, 0.3);
    R.person(0.6, -3.5, 0, '#d2004f'); R.person(-3.6, 0.9, -Math.PI / 2, '#3d6b52'); R.person(2.9, 1.6, 2.6, '#8a5a3a');
  });

  // ---- McDonald's: dark grey floor and charcoal walls with wood panels, a green accent wall, a bank of order kiosks,
  //      a counter under the menu screens, booths, a tower of trays and, of course, the ice cream machine
  room('mcd', "McDonald's", 13, 9, 3.6, { floor: C('#55575c'), kind: 'tile', ceil: C('#2a2a2c'), ceilKind: 'slats', wall: C('#38383b'), dado: C('#8a6a48') }, R => {
    const red = C('#da291c'), yellow = C('#ffc72c'), green = C('#264f36'), char = C('#2b2b2b'), woodv = C('#9a774f');
    R.box(-0.5, 0.55, -2.8, 7, 1.1, 0.8, woodv, C('#3a3a3c'));                                        // the counter
    R.box(0, 0.5, -4.15, 12.4, 1.0, 0.6, C('#c9ccd0'), C('#e2e4e6'));                                 // back counter: fryers, drinks, the machine
    for (let k = 0; k < 3; k++) R.decor(-4.6 + k * 0.7, 1.2, -4.15, 0.6, 0.4, 0.5, steel);
    for (let k = 0; k < 6; k++) R.cyl(-1.8 + k * 0.25, 1.0, -4.1, 0.05, 0.05, 0.25, C(['#c0392b', '#2f2f2f', '#f2c14e', '#e8e8e8', '#3c9a5f', '#2f6fb5'][k]), 8);      // drinks fountain
    // menu screens over the counter
    const menu = (items) => (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); items.forEach(([t, pr], i) => { g.fillStyle = ['#da291c', '#ffc72c', '#264f36'][i % 3]; g.fillRect(10, 12 + i * (h - 20) / items.length, 6, (h - 20) / items.length - 8); txt(g, t, 26, 12 + (i + 0.4) * (h - 20) / items.length, 20, '#fff', 'bold', 'left'); txt(g, pr, w - 12, 12 + (i + 0.4) * (h - 20) / items.length, 20, '#ffc72c', 'bold', 'right'); }); };
    [[['Big Mac', '£5.29'], ['Quarter Pounder', '£5.19'], ['McNuggets x9', '£5.49']], [['Fries', '£1.99'], ['McFlurry', '£2.29'], ['Milkshake', '£2.29']], [['Wrap of the Day', '£3.79'], ['Coffee', '£1.49'], ['Rae Meal', '£0.00']]].forEach((it, k) => { R.decor(-2.6 + k * 2.1, 2.55, -4.42, 2.0, 1.1, 0.06, char); R.panel(menu(it), -2.6 + k * 2.1, 2.55, -4.38, 1.9, 1.0, 0, 256); });
    R.panel((g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); txt(g, 'PREPARING', w * 0.25, 16, 16, '#ffc72c'); txt(g, 'READY', w * 0.75, 16, 16, '#3c9a5f'); ['127', '131', '138'].forEach((n, i) => txt(g, n, w * 0.25, 46 + i * 24, 20, '#fff')); ['122', '124'].forEach((n, i) => txt(g, n, w * 0.75, 46 + i * 24, 20, '#fff')); }, 4.2, 2.5, -4.42, 1.4, 0.8, 0, 192);
    // the ice cream machine (out of order, obviously)
    R.box(4.6, 1.45, -4.1, 0.7, 0.9, 0.55, C('#c9ccd0'), C('#d8dadc')); R.decor(4.6, 1.55, -3.82, 0.5, 0.18, 0.02, C('#3a3a3c'));
    R.panel((g, w, h) => { g.fillStyle = '#fff8d8'; g.fillRect(0, 0, w, h); txt(g, 'SORRY!', w / 2, h * 0.3, 22, '#da291c'); txt(g, 'machine out of order', w / 2, h * 0.68, 14, '#222', 'normal'); }, 4.6, 1.2, -3.81, 0.5, 0.22, 0, 160);
    R.r.items.icecream = { x: 4.6, z: -3.6, hits: 0, cool: 0 };
    // order kiosks along the left wall
    R.r.items.kiosks = [];
    for (let k = 0; k < 4; k++) { const z = -1.6 + k * 1.15; R.box(-6.0, 0.95, z, 0.35, 1.9, 0.7, C('#e8e8e8'), yellow); R.decor(-5.81, 1.35, z, 0.02, 0.85, 0.5, C('#202833')); R.decor(-5.8, 1.62, z, 0.02, 0.12, 0.42, red); R.r.items.kiosks.push([-5.6, z]); }
    // booths along the right wall, green upholstery
    for (let k = 0; k < 3; k++) { const z = -1.4 + k * 1.75; R.box(5.4, 0.38, z, 0.9, 0.05, 0.7, woodv, woodv); R.decor(5.4, 0.18, z, 0.08, 0.36, 0.08, char); R.shadow(5.4, z, 1.3);
      for (const o of [-0.62, 0.62]) { R.box(5.6, 0.22, z + o, 1.2, 0.44, 0.4, green, C('#2f6b47')); R.decor(5.6, 0.7, z + o + Math.sign(o) * 0.18, 1.2, 0.55, 0.1, green); } }
    R.panel((g, w, h) => { g.fillStyle = '#264f36'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9e8d0'; g.lineWidth = 3; g.strokeRect(50, 40, 70, 30); g.beginPath(); g.arc(85, 40, 35, Math.PI, 0); g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(170 + i * 10, 40); g.lineTo(165 + i * 12, 105); g.stroke(); } g.strokeRect(160, 70, 70, 50); g.beginPath(); g.arc(320, 75, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(320, 45); g.lineTo(330, 20); g.stroke(); txt(g, 'made for sharing (not with rabbits)', w / 2, h - 20, 16, '#d9e8d0', 'italic'); }, 6.47, 2.2, 0.4, 4.2, 1.4, -Math.PI / 2, 384);
    for (let k = 0; k < 4; k++) R.pendant(-1.5 + k * 2.2, 0.8, C('#ffc72c'), 0.9, 0.16);
    // the tray tower, and stuff on the counter
    R.r.items.trays = [];
    for (let k = 0; k < 10; k++) R.r.items.trays.push(R.prop('tray', b => b.box(0, 0, 0, 0.44, 0.02, 0.32, C('#8a6a48')), box(0.22, 0.012, 0.16), 2.4, 1.13 + k * 0.026, -2.75, 0, { density: 8, points: 2, name: 'tray' }));
    for (let k = 0; k < 4; k++) R.prop('fries', b => { b.box(0, 0, 0, 0.1, 0.12, 0.05, red); for (let i = 0; i < 5; i++) b.box(-0.03 + i * 0.015, 0.08, 0, 0.008, 0.06, 0.008, yellow); }, box(0.05, 0.06, 0.025), -2.8 + k * 0.5, 1.17, -2.7, k, { density: 4, points: 2, name: 'fries' });
    for (let k = 0; k < 3; k++) R.prop('mcdcup', b => { b.cyl(0, -0.08, 0, 0.045, 0.06, 0.16, C('#f4f4f2'), 8); b.cyl(0, -0.03, 0, 0.055, 0.058, 0.05, red, 8, false); }, RAPIER.ColliderDesc.cylinder(0.08, 0.06), -0.6 + k * 0.4, 1.19, -2.65, 0, { density: 5, points: 2, name: 'drink' });
    R.prop('kidsmeal', b => { b.box(0, 0, 0, 0.2, 0.15, 0.12, red); b.box(0, 0.1, 0, 0.12, 0.05, 0.02, yellow); }, box(0.1, 0.1, 0.06), 1.2, 1.2, -2.7, 0, { density: 4, points: 3, name: 'kids\' meal' });
    R.sign("McDonald's", '#da291c', '#ffc72c', 0, 3.2, -4.42, 2.8, 0.45);
    if (Math.abs(R.r.dx + 6) > 1.6) R.plant(-6.0, 3.6, 1.1);
    R.person(-1.6, -3.4, 0, '#2b2b2b'); R.person(0.8, -3.4, 0, '#2b2b2b');                 // staff
    R.person(-5.2, -1.6, -Math.PI / 2, '#c0392b'); R.person(-5.2, 0.7, -Math.PI / 2, '#3d6b52');      // at the kiosks
    R.person(0.3, -1.8, Math.PI, '#14213d'); R.person(4.6, 0.35, Math.PI / 2, '#7a2f6b');
  });

  // cheap ambient occlusion: walls and fittings darken towards the floor
  for (const [b, lo] of [[shell, 0.62], [fit, 0.8]]) for (let i = 0; i < b.col.length; i += 3) { const y = b.pos[i + 1], k = lo + (1 - lo) * Math.min(1, Math.max(0, y) / 2.4); b.col[i] *= k; b.col[i + 1] *= k; b.col[i + 2] *= k; }
  const shellMesh = shell.mesh(mat); scene.add(shellMesh);
  const fitMesh = fit.mesh(mat); scene.add(fitMesh);      // no shadows: the building above would put the whole room in shade
  world.sealWalls(cuts);

  const tipped = p => { const q = p.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z) < 0.55; };
  const moved = (p, d) => { const t = p.body.translation(); return Math.hypot(t.x - p.home.x, t.y - p.home.y, t.z - p.home.z) > d; };
  const said = {};
  const puddles = [];
  const puddle = (x, y, z, r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 14), new THREE.MeshBasicMaterial({ color: 0xc98a1c, transparent: true, opacity: 0.55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.004, z); m.scale.setScalar(0.2); scene.add(m); puddles.push(m); };
  const say = (r, text, every = 3) => { if (time - (said[text] || -9) < every || !r.people.length) return; said[text] = time; const p = r.people[Math.floor(time * 7) % r.people.length]; life.shout(new THREE.Vector3(p.x, 1.9, -p.y), text); };

  const api = { place: null, rooms };
  api.update = dt => {
    time += dt;
    const p = player.pos;
    for (const m of puddles) if (m.scale.x < 1) m.scale.setScalar(Math.min(1, m.scale.x + dt * 1.5));      // spilt beer spreading
    // the doors follow their bodies, and bang when they're shoved hard
    for (const r of rooms) {
      const d = r.door, t = d.body.translation(), q = d.body.rotation(), w = Math.abs(d.body.angvel().y);
      d.g.position.set(t.x, t.y, t.z); d.g.quaternion.set(q.x, q.y, q.z, q.w);
      if (w > 2.2 && time - d.last > 0.6 && Math.abs(t.x - p.x) < 12) { d.last = time; sfx('doors', Math.min(1, w / 6)); }
    }
    // a hard landing or crash shakes loose whatever is standing nearby
    const v = player.vel.length();
    if (lastV - v > 5) for (const o of life.props) { const t = o.body.translation(); if (Math.abs(t.x - p.x) < 3 && Math.abs(t.z - p.z) < 3 && Math.abs(t.y - p.y) < 2.5) { o.body.wakeUp(); o.body.applyImpulse({ x: (Math.random() - 0.5) * 0.04 * o.body.mass(), y: 0.03 * o.body.mass(), z: (Math.random() - 0.5) * 0.04 * o.body.mass() }, true); } }
    lastV = v;
    let now = null;
    for (const r of rooms) { const [lx, lz] = r.local(p.x, p.z); if (Math.abs(lx) < r.W / 2 && Math.abs(lz) < r.D / 2 && p.y < r.H + 0.5) { now = r; break; } }
    if (now !== here) { here = now; api.place = now ? now.name : null; if (now && time - (now.hello || -30) > 30) { now.hello = time; toast(now.name); say(now, ['Morning!', 'Is that a rabbit?', 'Hiya!', 'Shut the door, love'][Math.floor(time) % 4], 0); } }
    if (!here) return;
    const r = here, [lx, lz] = r.local(p.x, p.z);
    const it = r.items, flying = player.mode === 'fling' || player.mode === 'tumble';
    if (it.pints) {
      for (const g of it.pints) {
        const t = g.body.translation();
        if (!g.gone && (t.y < g.home.y - 0.35 || tipped(g))) {
          g.gone = true; life.score(5, 'pint'); puddle(t.x, Math.max(0.025, t.y - 0.06), t.z, t.y < 0.4 ? 0.45 : 0.25);
          if (t.y >= 0.4) sfx('thud', 0.3); fx.burst('beer', t, 10); it.smashed = (it.smashed || 0) + 1; 
          say(r, ['My pint!', 'I was drinking that!', 'Barred. You are BARRED.'][it.smashed % 3], 1.5); if (it.smashed === 6) complete('pints');
        }
        if (g.gone && !g.broken && t.y < 0.3) { g.broken = true; g.hidden = true; g.mesh.visible = false; g.body.setEnabled(false); sfx('smash'); puddle(t.x, 0.025, t.z, 0.4); fx.burst('glass', t, 10); fx.burst('beer', t, 8); }
      }
      if (flying && Math.hypot(lx - it.bell[0], lz - it.bell[1]) < 1.3 && p.y > 0.9 && time - (it.rang || -9) > 5) { it.rang = time; sfx('bell'); setTimeout(() => sfx('bell'), 250); toast('LAST ORDERS!'); say(r, 'Already?!', 0); life.score(15, 'last orders'); }
      if (!it.potted && it.balls.filter(b => b.body.translation().y < 0.5).length >= 3) { it.potted = true; toast('Not how pool works'); life.score(20, 'pool'); }
    }
    if (it.cans) {
      if (!it.beansDone && it.cans.filter(c => moved(c, 0.35)).length >= 7) { it.beansDone = true; complete('beans'); toast('CLEAN UP, AISLE THREE'); sfx('crash', 0.6); life.score(30, 'beans'); say(r, 'Not the beans!', 0); }
      const ts = it.shelves.filter(tipped), down = ts.length; if (down > (it.down || 0)) { fx.thump(ts[down - 1].body.translation(), 0.8); it.down = down; sfx('crash', 0.5); say(r, ['Security!', 'I only came in for milk.', 'Every little helps…'][down % 3]); }
      for (const t of it.tills) if (Math.hypot(lx - t[0], lz - t[1]) < 0.8 && p.y > 0.9 && time - (it.beeped || -9) > 4) { it.beeped = time; sfx('beep'); life.shout(new THREE.Vector3(r.P(t[0], t[1])[0], 2, r.P(t[0], t[1])[1]), 'Unexpected item in the bagging area'); complete('bagging'); life.score(15, 'bagging area'); }
    }
    if (it.cups) {
      if (!it.cupsDone && it.cups.filter(c => moved(c, 0.3)).length >= 6) { it.cupsDone = true; sfx('crash', 0.4); toast('CUPS EVERYWHERE'); life.score(20, 'cups'); say(r, 'That\'s fifty quid of cups!', 0); }
      const lap = it.laptops.filter(l => moved(l, 0.4)).length; if (lap > (it.lap || 0)) { it.lap = lap; sfx('thud', 0.5); life.score(10, 'laptop'); say(r, ['My dissertation!', 'I hadn\'t saved!', 'That\'s a MacBook!'][lap % 3], 0); }
      if (Math.hypot(lx - it.counter[0], lz - it.counter[1]) < 0.7 && time - (it.served || -20) > 12) {
        it.served = time; sfx('ding', 0.7); toast('Oat matcha for… a rabbit?');
        say(r, ['Oi, there\'s a queue!', 'She just pushed in!', 'Typical.'][Math.floor(time) % 3], 0); complete('queue'); life.score(25, 'pushing in');
      }
    }
    if (it.rolls) {
      const down = it.rolls.filter(g => g.body.translation().y < 0.3).length;
      if (down > (it.down || 0)) { it.down = down; if (down % 2) say(r, ['Not the sausage rolls!', 'Those are 1.25 each!', 'There\'s a QUEUE, madam.'][down % 3], 1.5); if (down >= 5 && !it.done) { it.done = true; complete('sausage'); toast('SAUSAGE ROLL CARNAGE'); life.score(30, 'sausage rolls'); } }
    }
    if (it.slots) {
      for (const sl of it.slots) if (Math.hypot(lx - sl[0], lz - sl[1]) < 0.9 && (flying || v > 4) && time - (it.played || -9) > 3) {
        it.played = time; it.spins = (it.spins || 0) + 1; sfx('beep');
        if (it.spins % 3 === 0) {
          sfx('ding'); setTimeout(() => sfx('ding'), 150); setTimeout(() => sfx('cheer'), 300); toast('JACKPOT!'); fx.burst('coin', v2.set(...r.P(sl[0], sl[1]).flatMap((c, i) => i ? [1.4, c] : [c])), 20); fx.burst('confetti', v2, 30); complete('jackpot'); give('lucky'); secret('lucky'); life.score(50, 'jackpot'); say(r, 'She\'s won AGAIN?!', 0);
          const [mx, mz] = r.P(sl[0] - 0.4, sl[1]);
          for (let k = 0; k < 18; k++) { const c = life.addProp('coin', b => b.cyl(0, -0.01, 0, 0.05, 0.05, 0.02, C('#e8c24a'), 10), RAPIER.ColliderDesc.cylinder(0.01, 0.05), mx, -mz, 1.0 + k * 0.03, k, { density: 20, restitution: 0.4, points: 1, name: 'coin' }); c.body.wakeUp(); c.body.setLinvel({ x: (Math.random() - 0.5) * 3 - Math.cos(r.rot) * 2, y: 2 + Math.random() * 2, z: (Math.random() - 0.5) * 3 + Math.sin(r.rot) * 2 }, true); }
        } else { toast(['Nothing.', 'So close!', 'Two cherries…'][it.spins % 3]); say(r, 'Machine\'s rigged, love.', 4); }
      }
    }
    if (it.balloons) {
      for (const bl of it.balloons) if (!bl.gone) {
        const t = bl.body.translation();
        if (player.pos.distanceTo(t) < 0.65 && v > 3.5) { bl.gone = true; bl.hidden = true; bl.mesh.visible = false; bl.body.setEnabled(false); sfx('pop'); fx.burst('confetti', t, 26, null, 0.8); fx.shake(0.08); it.popped = (it.popped || 0) + 1; life.score(5, 'balloon'); if (it.popped % 3 === 1) say(r, ['Those are for a party!', 'AAH!', 'That one said Happy Retirement!'][it.popped % 3], 0); if (it.popped >= 5 && !it.done) { it.done = true; complete('balloons'); toast('POP POP POP'); } }
      }
    }
    if (it.cases) {
      const tc = it.cases.filter(tipped), down = tc.length;
      if (down > (it.down || 0)) { fx.thump(tc[down - 1].body.translation(), 1); fx.shake(0.2); it.down = down; sfx('thud', 1); say(r, ['Shhh!', 'This is a BOOKSHOP.', 'Some of us are reading!'][down % 3], 1.5); if (down >= 5 && !it.done) { it.done = true; complete('domino'); toast('DOMINO!'); life.score(40, 'bookcases'); } }
    }
    // ---- secrets and power-ups in the shops
    if (it.taps && time - (it.tapT ?? -60) > 40 && Math.abs(lx) < 2.8 && ((lz < -3.0 && lz > -3.9) || (p.y > 1.0 && Math.abs(lz + 2.5) < 0.5))) {
      it.tapT = time; sfx('pop'); fx.burst('beer', p, 14); give('tipsy'); secret('pint'); life.score(20, 'cheeky half'); say(r, ['Oi! That\'s not self-service!', 'Is that rabbit pulling a pint?', 'She\'s barred. Again.'][Math.floor(time) % 3], 0);
    }
    if (it.dart && flying && Math.hypot(lx - it.dart[0], lz - it.dart[1]) < 0.9 && Math.abs(p.y - 2.1) < 0.75 && time - (it.dartT ?? -9) > 5) {
      it.dartT = time; sfx('thud'); sfx('cheer'); toast('ONE HUNDRED AND EIGHTYYYY!'); say(r, 'ONE HUNDRED AND EIGHTY!', 0); life.score(60, '180'); secret('180'); fx.burst('confetti', p, 30);
    }
    if (it.cage && !it.cage.out && Math.hypot(lx - it.cage.x, lz - it.cage.z) < 1.0 && (flying || v > 3)) {
      const c = it.cage; c.out = true; c.m.visible = false; sfx('boing'); sfx('clatter'); fx.shake(0.2);
      const cols = ['#d8433b', '#2f6fb5', '#e6b831', '#3c9a5f', '#f08a2c', '#8a4fb5'];
      for (let k = 0; k < 30; k++) { const [x, z] = r.P(c.x + (Math.random() - 0.5) * 0.6, c.z + (Math.random() - 0.5) * 0.6); const b = life.addProp('bball' + (k % 6), q => q.blob(0, 0, 0, 0.09, 0.09, 0.09, C(cols[k % 6]), 7, 4), RAPIER.ColliderDesc.ball(0.09), x, -z, 0.3 + (k % 5) * 0.18, 0, { density: 3, restitution: 0.95, friction: 0.3, points: 1, name: 'bouncy ball' }); b.scored = true; b.body.wakeUp(); b.body.setLinvel({ x: (Math.random() - 0.5) * 9, y: 3 + Math.random() * 6, z: (Math.random() - 0.5) * 9 }, true); }
      give('bouncy'); secret('bouncyballs'); toast('BOUNCY BALL BONANZA'); say(r, 'Aisle four, there are balls EVERYWHERE!', 0); life.score(40, 'bouncy balls');
    }
    if (it.spell) {
      const s = it.spell; s.m.position.y = 0.75 + Math.sin(time * 2) * 0.03;
      if (s.m.visible) { if (Math.random() < dt * 6) fx.burst('spark', s.m.position, 1, null, 0.2);
        if (player.pos.distanceTo(s.m.position) < 0.9) { s.m.visible = false; s.t = time; sfx('chime'); fx.burst('spark', s.m.position, 30, null, 0.8); give('spell'); secret('spellbook'); say(r, 'That book is NOT for sale!', 0); } }
      else if (time - s.t > 45) s.m.visible = true;
    }
    if (it.espresso && time - (it.espresso.t ?? -60) > 40 && Math.hypot(lx - it.espresso.x, lz - it.espresso.z) < 0.85) {
      it.espresso.t = time; sfx('beep'); fx.burst('smoke', p, 8, null, 0.5); give('wired'); secret('espresso'); life.score(20, 'espresso'); say(r, ['She\'s drinking straight from the machine!', 'That\'s a quadruple shot!', 'Somebody stop her.'][Math.floor(time) % 3], 0);
    }
    if (it.steak) {
      const s = it.steak; s.m.rotation.y += dt;
      if (s.m.visible && player.pos.distanceTo(s.m.position) < 0.75) { s.m.visible = false; s.t = time; sfx('ding'); give('giant'); secret('steakbake'); life.score(25, 'steak bake'); say(r, 'That was the LAST steak bake!', 0); }
      else if (!s.m.visible && time - s.t > 45) s.m.visible = true;
    }
    if (it.bunch) {
      const b = it.bunch; b.m.rotation.z = Math.sin(time * 1.3) * 0.03;
      if (b.m.visible && Math.hypot(lx - b.x, lz - b.z) < 0.75) { b.m.visible = false; b.t = time; sfx('pop'); give('floaty'); secret('helium'); say(r, 'Those are £4.99 EACH!', 0); }
      else if (!b.m.visible && time - b.t > 40) b.m.visible = true;
    }
    if (it.icecream) {
      const m = it.icecream;
      if (Math.hypot(lx - m.x, lz - m.z) < 0.95 && (flying || v > 2.5) && time - (m.t ?? -9) > 1.2) {
        m.t = time; m.hits++; sfx('clatter'); fx.shake(0.15);
        if (m.hits % 3) toast(['', 'Still broken.', 'Engineer\'s coming Tuesday.'][m.hits % 3]);
        else {
          toast('🍦 IT WORKS?!'); sfx('ding'); sfx('cheer'); give('sugar'); secret('mcflurry'); life.score(40, 'McFlurry'); say(r, 'It... it WORKS?! Nobody move!', 0);
          const [x, z] = r.P(m.x, m.z + 0.4); const f = life.addProp('mcflurry', q => { q.cyl(0, -0.08, 0, 0.05, 0.06, 0.14, C('#f4f4f2'), 8); q.blob(0, 0.08, 0, 0.06, 0.05, 0.06, C('#fff9ee'), 8, 4); q.box(0, 0.12, 0, 0.01, 0.1, 0.01, C('#c0c4c8')); }, RAPIER.ColliderDesc.cylinder(0.08, 0.06), x, -z, 1.4, 0, { density: 5, points: 5, name: 'McFlurry' }); f.body.wakeUp();
        }
      }
    }
    if (it.kiosks) for (const k of it.kiosks) if (Math.hypot(lx - k[0], lz - k[1]) < 0.6 && time - (it.kioskT ?? -9) > 4) {
      it.kioskT = time; sfx('beep'); life.score(5, 'kiosk');
      toast(['Would you like to go large?', 'Your order: 1x carrot. Item unavailable.', 'Please take your receipt (you are a rabbit)', 'Order 139. Please stand by the screen and stare.'][Math.floor(time) % 4]);
    }
    if (it.trays && !it.traysDone && it.trays.filter(t => moved(t, 0.4)).length >= 6) { it.traysDone = true; complete('mcd'); toast('TRAY AVALANCHE'); sfx('clatter'); say(r, 'I\'m on minimum wage for this!', 0); life.score(30, 'trays'); }
  };
  api.inside = () => !!here;
  api.room = () => here;
  return api;
}
