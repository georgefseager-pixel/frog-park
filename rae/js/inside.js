// Shops you can go inside. Each interior is built inside its real building at street level, behind a swinging glass door cut
// into the front: Rae walks (or flings herself) straight in from the pavement.
import * as THREE from 'three';
import { Builder, C, canvasTexture } from './geo.js';
import { sfx } from './sfx.js';

export function createInside({ scene, RAPIER, physics, world, life, player, toast, complete, fx }) {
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
  for (const [id, name] of [['books', 'Waterstones'], ['greggs', 'Greggs'], ['bookie', 'Ladbrokes'], ['cards', 'Card Factory']]) { const d = fromSign(name); if (d) doors[id] = d; }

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
    for (let x = -W / 2 + 2; x < W / 2; x += 3.5) for (let z = -D / 2 + 2; z < D / 2; z += 3.5) { const [a, b] = P(x, z); fit.box(a, H - 0.05, b, 1.2, 0.08, 0.3, C('#fff6dc'), rot); }
    const api = {
      r, cx, cz,
      box: (lx, ly, lz, sx, sy, sz, col, top) => solidBox(fit, lx, ly, lz, sx, sy, sz, col, top),
      decor: (lx, ly, lz, sx, sy, sz, col, rr = 0) => { const [x, z] = P(lx, lz); fit.box(x, ly, z, sx, sy, sz, col, rot + rr); },
      cyl: (lx, ly, lz, r0, r1, h, col, seg = 10) => { const [x, z] = P(lx, lz); fit.cyl(x, ly, z, r0, r1, h, col, seg); },
      prop: (key, make, desc, lx, lh, lz, rr, o) => { const [x, z] = P(lx, lz); const p = life.addProp(key, make, desc, x, -z, lh, rot + (rr || 0), o); p.home = new THREE.Vector3(x, lh, z); p.body.wakeUp(); return p; },
      person: (lx, lz, face, coat) => { const [x, z] = P(lx, lz); if (life.addPerson) r.people.push(life.addPerson(300 + rooms.length * 10 + r.people.length, { home: [x, -z], face: face + rot, kind: 'queue', coat })); },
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

  // ---- The Shanakee: pints on the bar and the tables, a pool table, regulars, the last-orders bell
  room('pub', 'The Shanakee', 13, 8, 3.6, { floor: C('#4a3323'), kind: 'wood', ceil: C('#d8ceb8'), wall: C('#2f5a3c'), dado: C('#3b2a1c') }, R => {
    const amber = C('#d99a1f'), froth = C('#fff4d6');
    const pint = (x, h, z) => R.prop('pint', b => { b.cyl(0, -0.09, 0, 0.05, 0.065, 0.15, amber, 8); b.cyl(0, 0.06, 0, 0.065, 0.065, 0.03, froth, 8); }, RAPIER.ColliderDesc.cylinder(0.09, 0.065), x, h, z, 0, { density: 30, points: 5, name: 'pint' });
    R.r.items.pints = [];
    R.box(0, 0.55, -2.6, 8, 1.1, 0.8, C('#5a3a22'), C('#3a2416'));                                    // the bar
    R.decor(0, 1.9, -3.88, 8, 2.2, 0.25, C('#3a2416'));                                                 // back bar
    for (let i = 0; i < 22; i++) R.cyl(-3.7 + (i % 11) * 0.74, 1.35 + Math.floor(i / 11) * 0.7, -3.7, 0.05, 0.03, 0.34, C(['#2f6b3f', '#7a2f2f', '#c9a227', '#d7e3ea'][i % 4]), 6);
    for (let i = 0; i < 4; i++) { R.cyl(-2.4 + i * 1.6, 1.1, -2.5, 0.03, 0.03, 0.32, steel, 6); R.decor(-2.4 + i * 1.6, 1.46, -2.42, 0.1, 0.16, 0.12, C(['#1c5b33', '#b3261e', '#1f3f7a', '#111'][i])); }   // beer taps
    for (let i = 0; i < 7; i++) R.r.items.pints.push(pint(-3.3 + i * 1.1, 1.19, -2.35));
    const stool = (x, z) => R.prop('stool', b => { b.cyl(0, 0.3, 0, 0.19, 0.19, 0.07, C('#7a2f2f'), 10); for (const [sx, sz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) b.box(sx, -0.03, sz, 0.04, 0.66, 0.04, wood); }, RAPIER.ColliderDesc.cylinder(0.36, 0.2), x, 0.37, z, 0, { density: 12, points: 5, name: 'bar stool' });
    for (let i = 0; i < 5; i++) stool(-3 + i * 1.5, -1.65);
    for (const [x, z] of [[-4.6, 0.4], [-4.6, 2.7], [-1.6, 1.4]]) {
      R.prop('pubtable', b => { b.cyl(0, 0.33, 0, 0.45, 0.45, 0.05, wood, 12); b.cyl(0, -0.36, 0, 0.05, 0.05, 0.7, dark, 6); b.cyl(0, -0.37, 0, 0.26, 0.26, 0.04, dark, 10); }, RAPIER.ColliderDesc.cylinder(0.38, 0.42), x, 0.39, z, 0, { density: 20, points: 10, name: 'table' });
      R.r.items.pints.push(pint(x - 0.15, 0.865, z + 0.1), pint(x + 0.18, 0.865, z - 0.12)); stool(x + 0.8, z); stool(x - 0.8, z);
    }
    // pool table with a rack of balls
    R.box(3.9, 0.4, 1.6, 2.6, 0.8, 1.4, C('#3a2416'), C('#1f7a45'));
    for (const [x, z, sx, sz] of [[3.9, 0.94, 2.6, 0.08], [3.9, 2.26, 2.6, 0.08], [2.64, 1.6, 0.08, 1.4], [5.16, 1.6, 0.08, 1.4]]) R.box(x, 0.84, z, sx, 0.09, sz, C('#3a2416'));
    R.r.items.balls = [];
    ['#f2f2f2', '#e2c21f', '#1f3f9a', '#b3261e', '#5a2a82', '#e07a1f', '#1c6b3a', '#111111', '#7a2f2f', '#e2c21f'].forEach((c, i) => {
      const row = i === 0 ? -6 : Math.floor((Math.sqrt(8 * (i - 1) + 1) - 1) / 2), k = i === 0 ? 0 : (i - 1) - row * (row + 1) / 2;
      R.r.items.balls.push(R.prop('ball' + i, b => b.cyl(0, -0.07, 0, 0.075, 0.075, 0.14, C(c), 10), RAPIER.ColliderDesc.ball(0.075), 4.3 + row * 0.14, 0.88, 1.6 + (k - row / 2) * 0.16, 0, { density: 25, restitution: 0.7, friction: 0.2, points: 3, name: 'pool ball' }));
    });
    R.decor(-6.45, 2.1, -1, 0.06, 0.9, 0.9, C('#16181b')); R.decor(-6.4, 2.1, -1, 0.05, 0.55, 0.55, C('#b3261e')); R.decor(-6.36, 2.1, -1, 0.05, 0.2, 0.2, C('#1c6b3a'));   // dartboard
    R.cyl(4.6, 1.75, -2.5, 0.02, 0.13, 0.22, C('#c9a227'), 10); R.r.items.bell = [4.6, -2.5];                                                                                    // last-orders bell
    R.sign('the shanakee', '#1c4d2e', '#d9b23c', 0, 3.1, -3.74, 4.6, 0.7);
    R.person(-1.5, -1.2, 0, '#5a3d2b'); R.person(1.6, -1.3, 0.3, '#2b4f86'); R.person(5.4, 0.2, -1.2, '#7a2f6b'); R.person(0.5, -3.3, Math.PI, '#111');
  });

  // ---- Sainsbury's Local: shelves that topple, a pyramid of beans, the self-checkout
  room('shop', "Sainsbury's Local", 16, 12, 3.8, { floor: C('#e6e2d8'), kind: 'tile', ceil: C('#f4f4f2'), wall: C('#efe9df'), dado: C('#f06c00') }, R => {
    const stock = ['#d8433b', '#2f6fb5', '#e6b831', '#3c9a5f', '#f08a2c', '#8a4fb5', '#f2f2f2'];
    R.r.items.shelves = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      const v = (row * 5 + i) % 4;
      R.r.items.shelves.push(R.prop('gondola' + v, b => {
        b.box(0, 0, 0, 1.3, 1.7, 0.08, white); b.box(0, -0.82, 0, 1.3, 0.08, 0.5, steel);
        for (let s = 0; s < 4; s++) { b.box(0, -0.55 + s * 0.42, 0, 1.3, 0.04, 0.5, steel); for (const side of [-1, 1]) for (let k = 0; k < 5; k++) b.box(-0.5 + k * 0.25, -0.4 + s * 0.42, side * 0.15, 0.2, 0.26, 0.16, C(stock[(k * 3 + s * 2 + v + (side > 0 ? 1 : 0)) % 7])); }
      }, box(0.65, 0.86, 0.25), -5.2 + i * 1.34, 0.87, -2.6 + row * 2.6, 0, { density: 7, points: 15, name: 'shelves' }));
    }
    // the beans
    R.box(4.6, 0.15, 3.6, 1.5, 0.3, 0.7, C('#f06c00'));
    R.r.items.cans = [];
    for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++)
      R.r.items.cans.push(R.prop('beans', b => { b.cyl(0, -0.13, 0, 0.11, 0.11, 0.26, C('#1fa3a8'), 10); b.cyl(0, -0.06, 0, 0.113, 0.113, 0.1, C('#e8a01f'), 10); b.cyl(0, 0.13, 0, 0.11, 0.11, 0.01, steel, 10); },
        RAPIER.ColliderDesc.cylinder(0.13, 0.11), 4.6 + (k - (3 - row) / 2) * 0.24, 0.44 + row * 0.265, 3.6, 0, { density: 18, points: 4, name: 'beans', friction: 0.9 }));
    R.sign('BEANZ  3 for 2', '#e8a01f', '#14213d', 4.6, 2.3, 3.2, 1.6, 0.4);
    // tills
    for (const x of [-6, -4.6]) { R.box(x, 0.5, 4.2, 0.8, 1.0, 0.7, C('#4a4f55'), C('#8d9399')); R.decor(x, 1.3, 4.45, 0.5, 0.4, 0.06, C('#16324a')); R.decor(x + 0.55, 0.35, 4.2, 0.3, 0.7, 0.6, C('#f06c00')); }
    R.r.items.tills = [[-6, 4.2], [-4.6, 4.2]];
    R.box(7.2, 1.0, -2, 1.2, 2.0, 5, C('#dfe6ea'), C('#c9d2d8'));                                         // chiller cabinet
    for (let s = 0; s < 4; s++) for (let k = 0; k < 9; k++) R.decor(6.56, 0.35 + s * 0.45, -4.1 + k * 0.52, 0.1, 0.3, 0.4, C(stock[(k + s * 2) % 7]));
    R.sign("Sainsbury's Local", '#f06c00', '#ffffff', 0, 3.2, -5.96, 6, 0.8);
    R.person(-2, 1.2, 2.2, '#f06c00'); R.person(2.6, -1.2, -1.5, '#3d6b52'); R.person(-5.3, 3.0, 0, '#55585e');
  });

  // ---- Waterstones: a row of tall bookcases set up like dominoes, piles of books, somebody trying to read
  room('books', 'Waterstones', 14, 10, 3.8, { floor: C('#8a2f2a'), kind: 'carpet', ceil: C('#efe9df'), wall: C('#e9dfc8'), dado: C('#1b1b1b') }, R => {
    const spines = ['#7a2f2f', '#1f3f7a', '#2f6b3f', '#c9a227', '#3a3a3a', '#d8d2c2', '#b3561e'];
    R.r.items.cases = [];
    for (let i = 0; i < 7; i++) R.r.items.cases.push(R.prop('bookcase' + (i % 3), b => {
      b.box(0, 0, 0, 0.34, 2.3, 1.5, C('#1b1b1b'));
      for (let s = 0; s < 6; s++) for (const side of [-1, 1]) for (let k = 0; k < 9; k++) b.box(side * 0.15, -0.95 + s * 0.37, -0.64 + k * 0.16, 0.08, 0.28 - ((k + s + i) % 3) * 0.03, 0.13, C(spines[(k * 2 + s * 3 + i) % 7]));
    }, box(0.19, 1.15, 0.75), -4.8 + i * 1.25, 1.16, -1.6, 0, { density: 9, points: 20, name: 'bookcase' }));
    R.r.items.books = [];
    for (const [x, z] of [[-3.5, 2.4], [0.5, 2.6], [4.3, 2.2]]) {
      R.box(x, 0.4, z, 1.6, 0.8, 1.0, C('#1b1b1b'), C('#2a2a2a'));
      for (let k = 0; k < 4; k++) for (let s = 0; s < 3; s++) R.r.items.books.push(R.prop('book' + ((k + s) % 5), b => b.box(0, 0, 0, 0.24, 0.07, 0.32, C(spines[(k + s * 2) % 7]), 0, C('#efe9df')), box(0.12, 0.035, 0.16), x - 0.5 + k * 0.33, 0.84 + s * 0.075, z + (k % 2) * 0.2 - 0.1, (k * 1.3 + s) % 1, { density: 20, points: 2, name: 'book' }));
    }
    R.decor(6.2, 0.35, -3.6, 0.9, 0.7, 0.9, C('#5b4636')); R.decor(6.2, 0.9, -4.0, 0.9, 0.9, 0.15, C('#5b4636'));      // reading chair
    R.sign('Waterstones', '#111111', '#ffffff', 0, 3.2, -4.96, 5, 0.7);
    R.sign('Quiet please', '#efe9df', '#1b1b1b', -4, 2.2, -4.96, 1.8, 0.4);
    R.person(5.6, -2.6, 2.4, '#3d2b5a'); R.person(-6, 3.4, 1.4, '#14213d');
  });

  // ---- Blank Street Coffee: sage green and pale wood, a queue for matcha, a tower of cups, people on laptops
  room('coffee', 'Blank Street Coffee', 10, 8, 3.4, { floor: C('#d9c4a0'), kind: 'wood', ceil: C('#f4f4f0'), wall: C('#e3ebe2'), dado: C('#2f5d4a') }, R => {
    const sage = C('#2f5d4a'), oak = C('#c8a77a'), cream = C('#f4efe2');
    R.box(0, 0.5, -2.7, 6, 1.0, 0.8, sage, oak);                                         // the counter
    R.box(0, 0.5, -3.75, 9.6, 1.0, 0.5, oak, cream);                                     // back bench
    R.decor(-1.6, 1.25, -2.8, 0.9, 0.5, 0.5, steel); R.decor(-1.6, 1.55, -2.8, 0.7, 0.1, 0.4, dark);    // espresso machine
    for (const x of [-1.85, -1.35]) R.cyl(x, 0.85, -2.55, 0.05, 0.05, 0.14, dark, 8);
    R.decor(-0.4, 1.1, -2.7, 0.3, 0.2, 0.35, dark); R.decor(-0.4, 1.3, -2.75, 0.28, 0.2, 0.03, C('#7fb8a0'));   // the till
    for (let k = 0; k < 6; k++) R.cyl(-3 + k * 0.12, 1.0, -3.75, 0.05, 0.06, 0.13, cream, 8);       // cups waiting on the bench
    R.sign('BLANK STREET', '#2f5d4a', '#f4efe2', 0, 2.75, -3.96, 4.2, 0.6);
    R.sign('matcha · oat latte · flat white', '#f4efe2', '#2f5d4a', 0, 2.2, -3.96, 4.2, 0.4);
    // a pyramid of takeaway cups on the end of the counter
    R.r.items.cups = [];
    const cup = (x, h, z) => R.prop('bscup', b => { b.cyl(0, -0.075, 0, 0.045, 0.06, 0.15, cream, 8); b.cyl(0, 0.07, 0, 0.062, 0.062, 0.02, sage, 8); b.cyl(0, -0.02, 0, 0.055, 0.058, 0.05, C('#c8a77a'), 8, false); }, RAPIER.ColliderDesc.cylinder(0.08, 0.06), x, h, z, 0, { density: 5, points: 2, name: 'cup' });
    for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) R.r.items.cups.push(cup(1.4 + (k - (3 - row) / 2) * 0.13, 1.08 + row * 0.165, -2.6));
    // little tables, stools and laptops
    R.r.items.laptops = [];
    for (const [x, z] of [[-3.3, 0.4], [-0.2, 1.4], [3.2, 0.2], [3.4, 2.6]]) {
      R.box(x, 0.37, z, 0.75, 0.04, 0.75, oak, oak); R.decor(x, 0.18, z, 0.08, 0.36, 0.08, dark);
      for (const o of [-0.65, 0.65]) R.decor(x + o, 0.24, z, 0.38, 0.06, 0.38, sage);
      R.r.items.laptops.push(R.prop('laptop', b => { b.box(0, -0.01, 0, 0.34, 0.02, 0.24, C('#c9ccd0')); b.box(0, 0.11, -0.12, 0.34, 0.24, 0.015, C('#c9ccd0')); b.box(0, 0.11, -0.11, 0.3, 0.2, 0.005, C('#3c6e91')); }, box(0.17, 0.05, 0.12), x, 0.42, z, (x * 7) % 3, { density: 6, points: 10, name: 'laptop' }));
    }
    R.r.items.counter = [0.3, -1.9];
    R.person(0.3, -3.25, 0, '#2f5d4a');                                                   // the barista
    for (let i = 0; i < 4; i++) R.person(0.3 + (i % 2) * 0.25, -1.3 + i * 0.75, Math.PI, ['#6b4a2e', '#14213d', '#c0392b', '#d5d8dc'][i]);     // the queue
    R.person(-3.3, 1.1, Math.PI * 0.9, '#5b2c6f'); R.person(3.2, 0.9, Math.PI, '#1e5631');      // on their laptops
  });


  // ---- Greggs: a counter of sausage rolls, a hot cabinet, a queue that will not be hurried
  room('greggs', 'Greggs', 9, 7, 3.2, { floor: C('#c9cdd1'), kind: 'tile', ceil: C('#f2f2f0'), wall: C('#e9edf2'), dado: C('#00539f') }, R => {
    const blue = C('#00539f'), yellow = C('#fbb800'), pastry = C('#d9a043'), pale = C('#d7e9f2');
    R.box(-0.5, 0.5, -1.6, 6, 1.0, 0.8, blue, C('#e8e8e8'));                                   // the counter
    R.decor(-0.5, 1.2, -1.75, 6, 0.4, 0.5, pale);                                             // hot cabinet glass
    R.decor(-0.5, 1.42, -1.75, 6, 0.04, 0.5, C('#9aa4ab'));
    R.box(0, 0.6, -3.15, 8.6, 1.2, 0.6, C('#d8dde2'), C('#f2f2f0'));                           // back counter
    for (let k = 0; k < 5; k++) R.decor(-3.4 + k * 1.7, 2.0, -3.38, 1.4, 0.9, 0.1, k % 2 ? yellow : blue);     // menu boards
    R.box(3.9, 1.0, 0.2, 0.7, 2.0, 1.6, C('#dfe6ea'), C('#c9d2d8'));                              // drinks fridge
    for (let s = 0; s < 4; s++) for (let k = 0; k < 5; k++) R.decor(3.53, 0.4 + s * 0.42, -0.4 + k * 0.3, 0.06, 0.28, 0.12, C(['#c0392b', '#2f6fb5', '#e6b831', '#3c9a5f', '#f2f2f2'][(k + s) % 5]));
    R.r.items.rolls = [];
    for (let k = 0; k < 14; k++) R.r.items.rolls.push(R.prop('sroll', b => { b.box(0, 0, 0, 0.16, 0.055, 0.075, pastry, 0, C('#e8b45e')); }, box(0.08, 0.028, 0.038), -2.9 + (k % 7) * 0.62, 1.03, -1.75 + Math.floor(k / 7) * 0.22, (k % 3) * 0.2, { density: 8, points: 3, name: 'sausage roll' }));
    for (let k = 0; k < 4; k++) R.r.items.rolls.push(R.prop('sbag', b => { b.box(0, 0, 0, 0.16, 0.22, 0.04, C('#f4f1e8'), 0, C('#f4f1e8')); b.box(0, 0.02, 0.021, 0.1, 0.06, 0.002, blue); }, box(0.08, 0.11, 0.02), 1.4 + k * 0.3, 1.11, -1.45, 0, { density: 5, points: 2, name: 'paper bag' }));
    R.sign('GREGGS', '#00539f', '#fbb800', 0, 2.75, -3.46, 3.2, 0.55);
    R.sign('sausage roll · steak bake · vegan sausage roll', '#fbb800', '#00539f', 0, 2.25, -3.46, 4.4, 0.3);
    R.person(-1.6, -2.4, 0, '#00539f'); R.person(0.8, -2.4, 0, '#00539f');                    // staff
    for (let i = 0; i < 3; i++) R.person(-1.2 + i * 0.2, -0.6 + i * 0.75, Math.PI, ['#55585e', '#7a2f2f', '#2b4f86'][i]);
  });

  // ---- Ladbrokes: a wall of tellies, fixed-odds machines that pay out (rarely) when she bodyslams them
  room('bookie', 'Ladbrokes', 9, 7, 3.2, { floor: C('#3b3f46'), kind: 'carpet', ceil: C('#e9e9e9'), wall: C('#f0eeea'), dado: C('#c8102e') }, R => {
    const red = C('#c8102e'), dark = C('#1b1d21');
    for (let k = 0; k < 6; k++) { R.decor(-3.1 + k * 1.24, 2.15, -3.42, 1.12, 0.66, 0.08, dark); R.decor(-3.1 + k * 1.24, 2.15, -3.37, 1.02, 0.56, 0.02, C(['#2e8b57', '#1f5fa8', '#3a7d2c', '#b8860b', '#1f5fa8', '#2e8b57'][k])); }
    R.box(-2.6, 0.55, -2.6, 3, 1.1, 0.7, red, C('#2a2c30'));                                         // the counter
    R.r.items.slots = [];
    for (let k = 0; k < 3; k++) { const z = -1.8 + k * 1.3; R.box(4.05, 0.85, z, 0.6, 1.7, 0.8, dark, dark); R.decor(3.74, 1.25, z, 0.04, 0.5, 0.6, C('#f2c14e')); R.decor(3.73, 1.25, z, 0.03, 0.36, 0.48, C('#c8102e')); R.r.items.slots.push([3.5, z]); }
    for (const z of [-0.6, 1.4]) { R.box(-0.4, 0.55, z, 1.6, 0.05, 0.5, C('#d8d2c2')); R.decor(-0.4, 0.27, z, 0.08, 0.5, 0.08, dark); }    // shelf for filling in slips
    R.r.items.stools = [];
    for (const [x, z] of [[-1.8, 0.4], [0.9, 0.4], [-1.2, 2.2], [1.5, 2.2]]) R.r.items.stools.push(R.prop('bstool', b => { b.cyl(0, 0.3, 0, 0.18, 0.18, 0.06, C('#c8102e'), 10); b.cyl(0, -0.33, 0, 0.03, 0.03, 0.64, dark, 6); b.cyl(0, -0.34, 0, 0.2, 0.2, 0.03, dark, 10); }, RAPIER.ColliderDesc.cylinder(0.34, 0.19), x, 0.35, z, 0, { density: 10, points: 4, name: 'stool' }));
    for (let k = 0; k < 6; k++) R.prop('slips', b => b.box(0, 0, 0, 0.1, 0.02, 0.14, C('#fdfdf7'), 0, C('#fdfdf7')), box(0.05, 0.01, 0.07), -0.9 + k * 0.2, 0.59, -0.6, k, { density: 3, points: 1, name: 'betting slips' });
    R.sign('Ladbrokes', '#c8102e', '#ffffff', -2.6, 2.95, -3.46, 3, 0.45);
    R.person(-2.6, -3.1, 0, '#c8102e'); R.person(3.2, -0.5, -Math.PI / 2, '#5a4a3a'); R.person(-0.3, 1.9, 0, '#2f3e46'); R.person(1.1, -0.2, 0.4, '#6b4a2e');
  });

  // ---- Card Factory: racks of cards, a ceiling full of helium balloons waiting to be popped
  room('cards', 'Card Factory', 10, 7, 3.4, { floor: C('#d9d4cc'), kind: 'tile', ceil: C('#faf8f5'), wall: C('#f6eef3'), dado: C('#7a2a7c') }, R => {
    const purple = C('#7a2a7c'), cols = ['#e84a8a', '#3fa7d6', '#f2c14e', '#59cd90', '#ee6352', '#ac80a0', '#fafafa'];
    for (const side of [-1, 1]) { R.decor(side * 4.85, 1.3, 0, 0.2, 2.2, 5.6, C('#efe6dc')); for (let s = 0; s < 6; s++) for (let k = 0; k < 14; k++) R.decor(side * 4.72, 0.45 + s * 0.34, -2.6 + k * 0.38, 0.03, 0.24, 0.18, C(cols[(k * 3 + s + (side > 0 ? 2 : 0)) % 7])); }
    R.box(0, 0.5, -2.9, 4, 1.0, 0.7, purple, C('#f4f1e8'));                                 // the till
    R.r.items.spinners = [];
    for (const [x, z] of [[-2.2, -0.6], [0.4, 0.2], [2.4, -0.8], [-1, 1.7]]) R.r.items.spinners.push(R.prop('spinner', b => { b.box(0, 0, 0, 0.7, 1.7, 0.7, C('#e9e1d6')); for (let s = 0; s < 4; s++) for (const [dx, dz, w, d] of [[0.36, 0, 0.02, 0.6], [-0.36, 0, 0.02, 0.6], [0, 0.36, 0.6, 0.02], [0, -0.36, 0.6, 0.02]]) b.box(dx, -0.6 + s * 0.4, dz, w, 0.28, d, C(cols[(s + Math.round(dx * 9 + dz * 5) + 9) % 7])); }, box(0.36, 0.85, 0.36), x, 0.86, z, 0.4, { density: 6, points: 10, name: 'card stand' }));
    R.r.items.balloons = [];
    for (let k = 0; k < 14; k++) {
      const c = C(cols[k % 6]), x = -3.6 + (k % 7) * 1.2 + (k > 6 ? 0.5 : 0), z = -1.8 + Math.floor(k / 7) * 2.2;
      const bl = R.prop('balloon' + (k % 6), b => { b.blob(0, 0, 0, 0.26, 0.31, 0.26, c, 10, 7); b.box(0, -0.7, 0, 0.006, 0.8, 0.006, C('#dddddd')); }, RAPIER.ColliderDesc.ball(0.28), x, 3.0, z, 0, { density: 0.4, restitution: 0.6, points: 2, name: 'balloon' });
      bl.body.setGravityScale(-0.25, true); bl.body.setLinearDamping(1.2); bl.body.setAngularDamping(2); R.r.items.balloons.push(bl);
    }
    R.sign('cardfactory', '#7a2a7c', '#ffffff', 0, 2.75, -3.46, 3.4, 0.5);
    R.sign('BALLOONS · CARDS · GIFTS', '#e84a8a', '#ffffff', 0, 2.25, -3.46, 3.4, 0.3);
    R.person(0.6, -3.5, 0, '#7a2a7c'); R.person(-3.6, 0.9, -Math.PI / 2, '#3d6b52'); R.person(2.9, 1.6, 2.6, '#8a5a3a');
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
          sfx('ding'); setTimeout(() => sfx('ding'), 150); setTimeout(() => sfx('cheer'), 300); toast('JACKPOT!'); fx.burst('coin', v2.set(...r.P(sl[0], sl[1]).flatMap((c, i) => i ? [1.4, c] : [c])), 20); fx.burst('confetti', v2, 30); complete('jackpot'); life.score(50, 'jackpot'); say(r, 'She\'s won AGAIN?!', 0);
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
  };
  api.inside = () => !!here;
  api.room = () => here;
  return api;
}
