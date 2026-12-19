// Shops you can go inside. Each interior is a closed room built far above the map (out of sight from the street); walking onto
// the doormat outside moves Rae into it, and walking back out of the room's door puts her on the pavement again.
import * as THREE from 'three';
import { Builder, C, canvasTexture } from './geo.js';
import { sfx } from './sfx.js';

const Y0 = 700;        // floor level of every interior

export function createInside({ scene, RAPIER, physics, world, life, player, toast, complete, onTeleport }) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const shell = new Builder(), fit = new Builder(), marks = new Builder();      // walls and ceilings (cast no shadow), fittings, doormats outside
  const rooms = [], arrows = [];
  let here = null, cool = 0, armed = false, time = 0;
  const tangent = n => [-n[1], n[0]];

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
  { const q = (world.signs || []).find(q => q.poi.n === 'Waterstones'); if (q) { const dx = (q.e.c[0] - q.e.a[0]) / q.len, dy = (q.e.c[1] - q.e.a[1]) / q.len; doors.books = { at: q.poi.signAt, n: [dy, -dx] }; } }

  { const d = onFace('centre3', 0.82, /blank street/i); if (d) doors.coffee = d; }      // Blank Street is the right-hand shop on that picture      // Blank Street is the right-hand shop on that picture

  function room(id, name, W, D, H, cols, build) {
    const d = doors[id]; if (!d) return;
    const cx = d.at[0], cz = -d.at[1];                    // straight above the real shop
    const r = { id, name, cx, cz, W, D, H, out: d, items: {}, people: [] };
    const solidBox = (b, lx, ly, lz, sx, sy, sz, col, top) => {
      b.box(cx + lx, Y0 + ly, cz + lz, sx, sy, sz, col, 0, top);
      physics.createCollider(RAPIER.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2).setTranslation(cx + lx, Y0 + ly, cz + lz).setFriction(0.8));
    };
    // floor, ceiling, four walls (the south wall has the way out in the middle)
    solidBox(fit, 0, -0.5, 0, W, 1, D, cols.floor, cols.floor);
    solidBox(shell, 0, H + 0.5, 0, W, 1, D, cols.ceil);
    solidBox(shell, 0, H / 2, -D / 2 - 0.5, W + 2, H, 1, cols.wall); solidBox(shell, -W / 2 - 0.5, H / 2, 0, 1, H, D, cols.wall); solidBox(shell, W / 2 + 0.5, H / 2, 0, 1, H, D, cols.wall);
    solidBox(shell, -W / 4 - 0.45, H / 2, D / 2 + 0.5, W / 2 - 0.9, H, 1, cols.wall); solidBox(shell, W / 4 + 0.45, H / 2, D / 2 + 0.5, W / 2 - 0.9, H, 1, cols.wall);
    solidBox(shell, 0, H / 2 + 1.2, D / 2 + 0.5, 1.8, H - 2.4, 1, cols.wall); solidBox(shell, 0, 1.2, D / 2 + 1.6, 1.8, 2.4, 0.2, C('#cfe6f2'));   // daylight in the doorway
    fit.box(cx, Y0 + 0.02, cz + D / 2 - 0.5, 1.6, 0.04, 0.9, C('#5a4632'));                                                                           // doormat
    for (const sx of [-W / 2 + 0.02, W / 2 - 0.02]) fit.box(cx + sx, Y0 + 0.5, cz, 0.04, 1.0, D, cols.dado);                                           // dado
    fit.box(cx, Y0 + 0.5, cz - D / 2 + 0.02, W, 1.0, 0.04, cols.dado);
    for (let x = -W / 2 + 2; x < W / 2; x += 3.5) for (let z = -D / 2 + 2; z < D / 2; z += 3.5) fit.box(cx + x, Y0 + H - 0.05, cz + z, 1.2, 0.08, 0.3, C('#fff6dc'));   // strip lights
    const api = {
      r, cx, cz,
      box: (lx, ly, lz, sx, sy, sz, col, top) => solidBox(fit, lx, ly, lz, sx, sy, sz, col, top),
      decor: (lx, ly, lz, sx, sy, sz, col, rot = 0) => fit.box(cx + lx, Y0 + ly, cz + lz, sx, sy, sz, col, rot),
      cyl: (lx, ly, lz, r0, r1, h, col, seg = 10) => fit.cyl(cx + lx, Y0 + ly, cz + lz, r0, r1, h, col, seg),
      prop: (key, make, desc, lx, lh, lz, rot, o) => { const p = life.addProp(key, make, desc, cx + lx, -(cz + lz), Y0 + lh, rot, o); p.home = new THREE.Vector3(cx + lx, Y0 + lh, cz + lz); return p; },
      person: (lx, lz, face, coat) => { if (life.addPerson) r.people.push(life.addPerson(300 + rooms.length * 10 + r.people.length, { home: [cx + lx, -(cz + lz)], base: Y0, face, kind: 'queue', coat })); },
      sign: (text, bg, fg, lx, ly, lz, w, h) => {
        const tex = canvasTexture(512, Math.round(512 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = fg; g.font = `bold ${Math.round(ch * 0.55)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2, cw * 0.92); }, false);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(cx + lx, Y0 + ly, cz + lz); scene.add(m);
      },
    };
    build(api);
    // the doormat and arrow out on the street
    const ox = d.at[0] + d.n[0] * 0.9, oy = d.at[1] + d.n[1] * 0.9, rot = Math.atan2(d.n[0], -d.n[1]);
    marks.box(ox, 0.03, -oy, 1.5, 0.05, 0.9, C('#2f6b3f'), rot, C('#3f8f55'));
    const a = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), new THREE.MeshBasicMaterial({ color: 0xffd23f })); a.rotation.x = Math.PI; a.position.set(ox, 2.6, -oy); scene.add(a); arrows.push(a);
    r.mat = [ox, oy];
    rooms.push(r);
  }

  const wood = C('#6b4a2e'), dark = C('#2b2f33'), white = C('#f1f1ee'), steel = C('#b9bcc0');
  const box = (x, y, z) => RAPIER.ColliderDesc.cuboid(x, y, z);

  // ---- The Shanakee: pints on the bar and the tables, a pool table, regulars, the last-orders bell
  room('pub', 'The Shanakee', 14, 10, 3.6, { floor: C('#4a3323'), ceil: C('#d8ceb8'), wall: C('#2f5a3c'), dado: C('#3b2a1c') }, R => {
    const amber = C('#d99a1f'), froth = C('#fff4d6');
    const pint = (x, h, z) => R.prop('pint', b => { b.cyl(0, -0.09, 0, 0.05, 0.065, 0.15, amber, 8); b.cyl(0, 0.06, 0, 0.065, 0.065, 0.03, froth, 8); }, RAPIER.ColliderDesc.cylinder(0.09, 0.065), x, h, z, 0, { density: 30, points: 5, name: 'pint' });
    R.r.items.pints = [];
    R.box(0, 0.55, -3.6, 8, 1.1, 0.8, C('#5a3a22'), C('#3a2416'));                                    // the bar
    R.decor(0, 1.9, -4.9, 8, 2.2, 0.25, C('#3a2416'));                                                 // back bar
    for (let i = 0; i < 22; i++) R.cyl(-3.7 + (i % 11) * 0.74, 1.35 + Math.floor(i / 11) * 0.7, -4.72, 0.05, 0.03, 0.34, C(['#2f6b3f', '#7a2f2f', '#c9a227', '#d7e3ea'][i % 4]), 6);
    for (let i = 0; i < 4; i++) { R.cyl(-2.4 + i * 1.6, 1.1, -3.5, 0.03, 0.03, 0.32, steel, 6); R.decor(-2.4 + i * 1.6, 1.46, -3.42, 0.1, 0.16, 0.12, C(['#1c5b33', '#b3261e', '#1f3f7a', '#111'][i])); }   // beer taps
    for (let i = 0; i < 7; i++) R.r.items.pints.push(pint(-3.3 + i * 1.1, 1.2, -3.35));
    const stool = (x, z) => R.prop('stool', b => { b.cyl(0, 0.3, 0, 0.19, 0.19, 0.07, C('#7a2f2f'), 10); for (const [sx, sz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) b.box(sx, -0.03, sz, 0.04, 0.66, 0.04, wood); }, RAPIER.ColliderDesc.cylinder(0.36, 0.2), x, 0.37, z, 0, { density: 12, points: 5, name: 'bar stool' });
    for (let i = 0; i < 5; i++) stool(-3 + i * 1.5, -2.6);
    for (const [x, z] of [[-4.6, 0.6], [-4.6, 3.2], [-1.4, 2.4]]) {
      R.prop('pubtable', b => { b.cyl(0, 0.33, 0, 0.45, 0.45, 0.05, wood, 12); b.cyl(0, -0.36, 0, 0.05, 0.05, 0.7, dark, 6); b.cyl(0, -0.37, 0, 0.26, 0.26, 0.04, dark, 10); }, RAPIER.ColliderDesc.cylinder(0.38, 0.42), x, 0.39, z, 0, { density: 20, points: 10, name: 'table' });
      R.r.items.pints.push(pint(x - 0.15, 0.88, z + 0.1), pint(x + 0.18, 0.88, z - 0.12)); stool(x + 0.8, z); stool(x - 0.8, z);
    }
    // pool table with a rack of balls
    R.box(3.9, 0.4, 1.6, 2.6, 0.8, 1.4, C('#3a2416'), C('#1f7a45'));
    for (const [x, z, sx, sz] of [[3.9, 0.94, 2.6, 0.08], [3.9, 2.26, 2.6, 0.08], [2.64, 1.6, 0.08, 1.4], [5.16, 1.6, 0.08, 1.4]]) R.box(x, 0.84, z, sx, 0.09, sz, C('#3a2416'));
    R.r.items.balls = [];
    ['#f2f2f2', '#e2c21f', '#1f3f9a', '#b3261e', '#5a2a82', '#e07a1f', '#1c6b3a', '#111111', '#7a2f2f', '#e2c21f'].forEach((c, i) => {
      const row = i === 0 ? -6 : Math.floor((Math.sqrt(8 * (i - 1) + 1) - 1) / 2), k = i === 0 ? 0 : (i - 1) - row * (row + 1) / 2;
      R.r.items.balls.push(R.prop('ball' + i, b => b.cyl(0, -0.07, 0, 0.075, 0.075, 0.14, C(c), 10), RAPIER.ColliderDesc.ball(0.075), 4.3 + row * 0.14, 0.88, 1.6 + (k - row / 2) * 0.16, 0, { density: 25, restitution: 0.7, friction: 0.2, points: 3, name: 'pool ball' }));
    });
    R.decor(-6.95, 2.1, -1, 0.06, 0.9, 0.9, C('#16181b')); R.decor(-6.9, 2.1, -1, 0.05, 0.55, 0.55, C('#b3261e')); R.decor(-6.86, 2.1, -1, 0.05, 0.2, 0.2, C('#1c6b3a'));   // dartboard
    R.cyl(4.6, 1.75, -3.5, 0.02, 0.13, 0.22, C('#c9a227'), 10); R.r.items.bell = [4.6, -3.5];                                                                                    // last-orders bell
    R.sign('the shanakee', '#1c4d2e', '#d9b23c', 0, 3.1, -4.76, 4.6, 0.7);
    R.person(-1.5, -2.2, 0, '#5a3d2b'); R.person(1.6, -2.3, 0.3, '#2b4f86'); R.person(5.4, 0.2, -1.2, '#7a2f6b'); R.person(0.5, -4.25, Math.PI, '#111');
  });

  // ---- Sainsbury's Local: shelves that topple, a pyramid of beans, the self-checkout
  room('shop', "Sainsbury's Local", 16, 12, 3.8, { floor: C('#e6e2d8'), ceil: C('#f4f4f2'), wall: C('#efe9df'), dado: C('#f06c00') }, R => {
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
  room('books', 'Waterstones', 14, 10, 3.8, { floor: C('#8a2f2a'), ceil: C('#efe9df'), wall: C('#e9dfc8'), dado: C('#1b1b1b') }, R => {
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
  room('coffee', 'Blank Street Coffee', 10, 8, 3.4, { floor: C('#d9c4a0'), ceil: C('#f4f4f0'), wall: C('#e3ebe2'), dado: C('#2f5d4a') }, R => {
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

  const shellMesh = shell.mesh(mat); scene.add(shellMesh);
  const fitMesh = fit.mesh(mat); fitMesh.receiveShadow = true; scene.add(fitMesh);
  if (marks.count) scene.add(marks.mesh(mat));

  const put = (x, y, z) => { player.setMode('walk'); player.body.setTranslation({ x, y, z }, true); player.body.setLinvel({ x: 0, y: 0, z: 0 }, true); cool = 1.2; armed = false; if (onTeleport) onTeleport(); };
  const leave = () => { const r = here; here = null; api.place = null; if (r) put(r.out.at[0] + r.out.n[0] * 2.6, 0.7, -(r.out.at[1] + r.out.n[1] * 2.6)); };
  const tipped = p => { const q = p.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z) < 0.55; };
  const moved = (p, d) => { const t = p.body.translation(); return Math.hypot(t.x - p.home.x, t.y - p.home.y, t.z - p.home.z) > d; };
  const said = {};
  const say = (r, text, every = 3) => { if (time - (said[text] || -9) < every || !r.people.length) return; said[text] = time; const p = r.people[Math.floor(time * 7) % r.people.length]; life.shout(new THREE.Vector3(p.x, Y0 + 1.9, -p.y), text); };

  const api = { place: null, rooms };
  api.update = dt => {
    time += dt; cool -= dt;
    arrows.forEach((a, i) => { a.position.y = 2.6 + Math.sin(time * 3 + i) * 0.15; a.rotation.y = time * 2; });
    const p = player.pos;
    if (!here) {
      if (cool > 0 || p.y > 2.2 || player.mode === 'ride' || player.mode === 'held') return;
      for (const r of rooms) if (Math.hypot(p.x - r.mat[0], -p.z - r.mat[1]) < 1.0) { here = r; api.place = r.name; put(r.cx, Y0 + 0.6, r.cz + r.D / 2 - 1.6); sfx('doors'); toast(r.name); break; }
      return;
    }
    const r = here;
    if (p.y < Y0 - 30) { here = null; api.place = null; return; }                          // respawned or otherwise gone
    const lx = p.x - r.cx, lz = p.z - r.cz;
    if (lz < r.D / 2 - 3) armed = true;
    if (armed && cool <= 0 && lz > r.D / 2 - 0.55 && Math.abs(lx) < 0.95) { leave(); return; }
    const it = r.items, flying = player.mode === 'fling' || player.mode === 'tumble';
    if (it.pints) {
      for (const g of it.pints) if (!g.gone && (g.body.translation().y < g.home.y - 0.35 || tipped(g) || (player.vel.length() > 2.5 && player.pos.distanceTo(g.body.translation()) < 0.55))) { g.gone = true; g.mesh.visible = false; g.body.setEnabled(false); sfx('smash'); life.score(5, 'pint'); it.smashed = (it.smashed || 0) + 1; say(r, ['My pint!', 'I was drinking that!', 'Barred. You are BARRED.'][it.smashed % 3], 1.5); if (it.smashed === 6) complete('pints'); }
      if (flying && Math.hypot(lx - it.bell[0], lz - it.bell[1]) < 1.3 && p.y > Y0 + 0.9 && time - (it.rang || -9) > 5) { it.rang = time; sfx('bell'); setTimeout(() => sfx('bell'), 250); toast('LAST ORDERS!'); say(r, 'Already?!', 0); life.score(15, 'last orders'); }
      if (!it.potted && it.balls.filter(b => b.body.translation().y < Y0 + 0.5).length >= 3) { it.potted = true; toast('Not how pool works'); life.score(20, 'pool'); }
    }
    if (it.cans) {
      if (!it.beansDone && it.cans.filter(c => moved(c, 0.35)).length >= 7) { it.beansDone = true; complete('beans'); toast('CLEAN UP, AISLE THREE'); sfx('crash', 0.6); life.score(30, 'beans'); say(r, 'Not the beans!', 0); }
      const down = it.shelves.filter(tipped).length; if (down > (it.down || 0)) { it.down = down; sfx('crash', 0.5); say(r, ['Security!', 'I only came in for milk.', 'Every little helps…'][down % 3]); }
      for (const t of it.tills) if (Math.hypot(lx - t[0], lz - t[1]) < 0.8 && p.y > Y0 + 0.9 && time - (it.beeped || -9) > 4) { it.beeped = time; sfx('beep'); life.shout(new THREE.Vector3(r.cx + t[0], Y0 + 2, r.cz + t[1]), 'Unexpected item in the bagging area'); complete('bagging'); life.score(15, 'bagging area'); }
    }
    if (it.cups) {
      if (!it.cupsDone && it.cups.filter(c => moved(c, 0.3)).length >= 6) { it.cupsDone = true; sfx('crash', 0.4); toast('CUPS EVERYWHERE'); life.score(20, 'cups'); say(r, 'That\'s fifty quid of cups!', 0); }
      const lap = it.laptops.filter(l => moved(l, 0.4)).length; if (lap > (it.lap || 0)) { it.lap = lap; sfx('thud', 0.5); life.score(10, 'laptop'); say(r, ['My dissertation!', 'I hadn\'t saved!', 'That\'s a MacBook!'][lap % 3], 0); }
      if (Math.hypot(lx - it.counter[0], lz - it.counter[1]) < 0.7 && time - (it.served || -20) > 12) {
        it.served = time; sfx('ding', 0.7); toast('Oat matcha for… a rabbit?');
        say(r, ['Oi, there\'s a queue!', 'She just pushed in!', 'Typical.'][Math.floor(time) % 3], 0); complete('queue'); life.score(25, 'pushing in');
      }
    }
    if (it.cases) {
      const down = it.cases.filter(tipped).length;
      if (down > (it.down || 0)) { it.down = down; sfx('thud', 1); say(r, ['Shhh!', 'This is a BOOKSHOP.', 'Some of us are reading!'][down % 3], 1.5); if (down >= 5 && !it.done) { it.done = true; complete('domino'); toast('DOMINO!'); life.score(40, 'bookcases'); } }
    }
  };
  api.inside = () => !!here;
  return api;
}
