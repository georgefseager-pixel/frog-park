// Ealing Broadway, built from OpenStreetMap data (data/ealing.json, made by tools/build_ealing.py).
// Map space: x = east, y = north, origin at the station. Game space: x = east, z = -north. 1 unit = 1 metre.
import * as THREE from 'three';
import { Builder, C, hash, polyArea, centroid, pointInPoly, nearestOnSeg, addPoly, addRibbon, addDisc, addWalls, canvasTexture } from './geo.js';

const FLOOR = 3.3, BAY = 3.2, SHOP_H = 4.3, TRENCH = -5.5;

// Facade looks. Each is one texture tile = one bay wide, one storey tall.
const PALETTES = {
  red:      { wall: '#9a4f3e', mortar: '#7d3f32', trim: '#e9e2d2', glass: '#2e3a45', style: 'sash' },
  redDark:  { wall: '#874437', mortar: '#6c352b', trim: '#d9cfbb', glass: '#2b3640', style: 'sash' },
  stock:    { wall: '#b39a6c', mortar: '#94804f', trim: '#efe8d8', glass: '#303b46', style: 'sash' },
  centre:   { wall: '#96543f', mortar: '#7b4433', trim: '#6e3a2c', glass: '#27323b', style: 'small' },
  stucco:   { wall: '#e4dccb', mortar: '#d8cfbc', trim: '#f7f3e8', glass: '#313c47', style: 'sash' },
  concrete: { wall: '#8f8a80', mortar: '#827d73', trim: '#a39e93', glass: '#2a3540', style: 'ribbon' },
  modern:   { wall: '#c9b79a', mortar: '#bdab8e', trim: '#4a4a4c', glass: '#33414d', style: 'big' },
  stone:    { wall: '#8d8a7f', mortar: '#77746a', trim: '#cfc4a6', glass: '#232a33', style: 'lancet' },
  glass:    { wall: '#4d5a63', mortar: '#3f4a52', trim: '#c9ced1', glass: '#6f8a99', style: 'curtain' },
};

function facadeTexture(p) {
  return canvasTexture(128, 128, (g, W, H) => {
    g.fillStyle = p.wall; g.fillRect(0, 0, W, H);
    if (p.style === 'lancet') {            // ragstone: irregular blocks
      for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? p.mortar : '#9c998d'; g.globalAlpha = 0.35; g.fillRect(Math.random() * W, Math.random() * H, 8 + Math.random() * 14, 5 + Math.random() * 7); }
      g.globalAlpha = 1;
      g.fillStyle = p.trim; g.beginPath(); g.moveTo(48, 112); g.lineTo(48, 52); g.quadraticCurveTo(64, 18, 80, 52); g.lineTo(80, 112); g.fill();
      g.fillStyle = p.glass; g.beginPath(); g.moveTo(53, 108); g.lineTo(53, 54); g.quadraticCurveTo(64, 30, 75, 54); g.lineTo(75, 108); g.fill();
      return;
    }
    if (p.style !== 'curtain' && p.style !== 'ribbon' && p.style !== 'big') {
      g.strokeStyle = p.mortar; g.lineWidth = 1;        // brick courses
      for (let y = 0; y < H; y += 6) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
      for (let y = 0; y < H; y += 6) for (let x = (y / 6 % 2) * 8; x < W; x += 16) { g.beginPath(); g.moveTo(x + 0.5, y); g.lineTo(x + 0.5, y + 6); g.stroke(); }
    }
    if (p.style === 'sash') {
      g.fillStyle = p.trim; g.fillRect(36, 26, 56, 80); g.fillRect(32, 20, 64, 8); g.fillRect(32, 104, 64, 6);
      g.fillStyle = p.glass; g.fillRect(41, 31, 46, 70);
      g.fillStyle = p.trim; g.fillRect(41, 64, 46, 4); g.fillRect(62, 31, 3, 70);
    } else if (p.style === 'small') {
      g.fillStyle = p.trim; g.fillRect(40, 40, 48, 52);
      g.fillStyle = p.glass; g.fillRect(44, 44, 40, 44);
      g.fillStyle = p.trim; g.fillRect(63, 44, 3, 44); g.fillRect(44, 64, 40, 3);
    } else if (p.style === 'ribbon') {
      g.fillStyle = p.trim; g.fillRect(0, 0, W, 10);
      g.fillStyle = p.glass; g.fillRect(0, 36, W, 56);
      g.fillStyle = p.wall; for (let x = 0; x < W; x += 32) g.fillRect(x, 36, 4, 56);
    } else if (p.style === 'big') {
      g.fillStyle = p.trim; g.fillRect(16, 16, 96, 100);
      g.fillStyle = p.glass; g.fillRect(20, 20, 88, 92);
      g.fillStyle = p.trim; g.fillRect(62, 20, 4, 92);
    } else if (p.style === 'curtain') {
      g.fillStyle = p.glass; g.fillRect(0, 0, W, H);
      g.fillStyle = p.trim; g.fillRect(0, 0, W, 4); g.fillRect(0, 0, 4, H); g.fillRect(62, 0, 3, H);
    }
  });
}

function shopfrontTexture() {
  return canvasTexture(128, 128, (g, W, H) => {
    g.fillStyle = '#3b3f45'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#3d5362'; g.fillRect(6, 34, 78, 68);            // window
    g.fillStyle = '#6f8fa3'; g.fillRect(6, 34, 78, 20);
    g.fillStyle = '#e8d9a8'; g.fillRect(12, 70, 30, 26); g.fillStyle = '#c96f4a'; g.fillRect(48, 76, 28, 20);
    g.fillStyle = '#18222a'; g.fillRect(92, 34, 30, 90);           // door
    g.fillStyle = '#6f8fa3'; g.fillRect(94, 36, 26, 60);
    g.fillStyle = '#c9a15a'; g.fillRect(114, 78, 3, 10);
    g.fillStyle = '#2a2d31'; g.fillRect(0, 102, 88, 26);           // stall riser
    g.fillStyle = '#54595f'; g.fillRect(0, 0, W, 30);              // fascia (the sign sits over this)
  });
}

// Sign colours for well-known names: [background, text]
const BRANDS = [
  ['mcdonald', '#c8102e', '#ffc72c'], ['starbucks', '#00704a', '#fff'], ['m&s', '#111', '#b9d77e'], ['marks', '#111', '#b9d77e'],
  ['boots', '#05054b', '#fff'], ['lloyds', '#006a4d', '#fff'], ['natwest', '#42145f', '#fff'], ['metro bank', '#0f3ea3', '#fff'],
  ['morrisons', '#00563f', '#ffd500'], ['tk maxx', '#d6001c', '#fff'], ['greggs', '#00539f', '#f9b000'], ['pret', '#7b1c2e', '#fff'],
  ['costa', '#6d1f37', '#fff'], ['subway', '#008c15', '#ffc600'], ['five guys', '#d21033', '#fff'], ['nando', '#161616', '#e4002b'],
  ['whsmith', '#0057b8', '#fff'], ['sainsbury', '#f06c00', '#fff'], ['tesco', '#00539f', '#ee1c2e'], ['waterstones', '#111', '#fff'],
  ['holland', '#00693c', '#fff'], ['halifax', '#005eb8', '#fff'], ['santander', '#ec0000', '#fff'], ['barclays', '#00aeef', '#fff'],
  ['hsbc', '#fff', '#db0011'], ['nationwide', '#1b2a6b', '#fff'], ['ee', '#007b85', '#ffe600'], ['three', '#111', '#fff'],
  ['vodafone', '#e60000', '#fff'], ['o2', '#0019a5', '#fff'], ['h&m', '#fff', '#e50010'], ['jd sports', '#111', '#fff'],
  ['superdrug', '#e6007e', '#fff'], ['specsavers', '#009b48', '#fff'], ['vision express', '#e2001a', '#fff'], ['clarks', '#00563f', '#fff'],
  ['ladbrokes', '#e1001a', '#fff'], ['betfred', '#00215e', '#e30613'], ['paddy power', '#004833', '#fff'], ['kfc', '#a3080c', '#fff'],
  ['popeyes', '#f25600', '#fff'], ['wingstop', '#00503c', '#fff'], ['wasabi', '#7ab800', '#111'], ['itsu', '#e5007d', '#fff'],
  ['rituals', '#111', '#d8c9a3'], ['tiger', '#111', '#fff'], ['decathlon', '#0082c3', '#fff'], ['miniso', '#e60012', '#fff'],
  ['river island', '#111', '#fff'], ['robert dyas', '#c8102e', '#fff'], ['card factory', '#00458a', '#ffdd00'], ['poundland', '#00a19a', '#fff'],
  ['game', '#111', '#a020f0'], ['deichmann', '#00843d', '#fff'], ['sports direct', '#16408b', '#e31b23'], ['body shop', '#004236', '#fff'],
  ['foot locker', '#111', '#fff'], ['warren james', '#111', '#c9a15a'], ['smiggle', '#ec008c', '#fff'], ['pandora', '#f3c6cf', '#111'],
  ['hotel chocolat', '#1c1410', '#d9b77a'], ['north star', '#1d3a2b', '#e9d9a6'], ['shanakee', '#12492f', '#f1d27a'], ['bagel', '#f2b632', '#111'],
  ['joe blake', '#222', '#fff'], ['puccino', '#3a2418', '#f4e3c1'], ['electric coffee', '#1b1b1b', '#f2c94c'], ['hare & tortoise', '#7a1420', '#fff'],
  ['black sheep', '#111', '#fff'], ['caff', '#5a3a26', '#fff'], ['timpson', '#1f1f1f', '#ffd200'], ['post office', '#da291c', '#fff'],
];
const SIGN_COLOURS = [['#27374d', '#fff'], ['#5c2a2a', '#f6e7c8'], ['#1f4d3a', '#fff'], ['#f3efe4', '#222'], ['#2b2b2b', '#e8c46a'], ['#3d2f5b', '#fff'], ['#a33b2a', '#fff'], ['#e9e2d0', '#7a1c1c'], ['#234e6b', '#fff'], ['#4a3b2a', '#f3e2c0']];
function signColours(name) {
  const n = name.toLowerCase();
  for (const [k, bg, fg] of BRANDS) if (n.includes(k)) return [bg, fg];
  return SIGN_COLOURS[Math.floor(hash(name) * SIGN_COLOURS.length)];
}

const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';
function fitText(g, text, cx, cy, maxW, px, weight = 700) {
  g.font = `${weight} ${px}px ${FONT}`;
  const w = g.measureText(text).width;
  g.save(); g.translate(cx, cy); if (w > maxW) g.scale(maxW / w, 1);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 0); g.restore();
}

export function buildEaling(scene, RAPIER, physics, data) {
  const [X0, X1, Y0, Y1] = data.bounds;
  const flatMat = (off = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, polygonOffset: off !== 0, polygonOffsetFactor: off, polygonOffsetUnits: off * 2 });
  const solid = new Builder();        // anything in here is drawn AND is solid to bump into
  const decor = new Builder();        // drawn only
  const world = { data, solid, bounds: data.bounds, walls: [], trees: [], stopsInfo: [] };

  // ------------------------------------------------------------ buildings: classify
  const B = data.buildings;
  for (const b of B) { b.c = centroid(b.p); b.h = b.l <= 1.6 ? b.l * 4 : SHOP_H + (b.l - 1) * FLOOR; b.pois = []; }
  const byName = n => B.filter(b => b.n === n);
  const edges = [];                   // every outside wall: { b, a, c (ends), len }
  for (const b of B) {
    const ring = polyArea(b.p) > 0 ? b.p : [...b.p].reverse();
    b.ring = ring;
    for (let i = 0; i < ring.length; i++) edges.push({ b, a: ring[i], c: ring[(i + 1) % ring.length] });
  }
  // each named place goes on the nearest outside wall
  for (const poi of data.pois) {
    let best = null;
    for (const e of edges) {
      if (Math.abs(e.b.c[0] - poi.x) > 120 || Math.abs(e.b.c[1] - poi.y) > 120) continue;
      const n = nearestOnSeg(poi.x, poi.y, e.a, e.c);
      if (!best || n.d < best.d) best = { ...n, e };
    }
    if (best && best.d < 13) { poi.wall = best; best.e.b.pois.push(poi); }
  }
  const station = B.find(b => b.k === 'train_station') || byName('Ealing Broadway')[0];
  const church = byName('Christ The Saviour')[0];
  for (const b of B) {
    const a = Math.abs(polyArea(b.p));
    b.shop = b.pois.length > 0 || ['retail', 'commercial'].includes(b.k);
    if (b === station) { b.pal = 'glass'; b.shop = false; }
    else if (b === church || b.k === 'church' || b.n.includes('Church')) { b.pal = b === church ? 'stone' : 'red'; b.shop = false; }
    else if (b.n === 'Villiers House') b.pal = 'concrete';
    else if (b.n === 'Ealing Broadway Centre' || (a > 3000 && b.c[1] < -150 && b.c[0] > -200 && b.c[0] < 0)) b.pal = 'centre';
    else if (/House$/.test(b.n) && b.l >= 8) b.pal = 'modern';
    else if (b.n === 'Springbridge Road' || b.k === 'parking') b.pal = 'concrete';
    else if (b.pois.some(p => /natwest/i.test(p.n))) { b.pal = 'stone'; b.oldTownHall = true; }
    else if (a > 2500) b.pal = 'modern';
    else if (b.k === 'house' || b.k === 'residential') b.pal = hash(b.id) < 0.6 ? 'stock' : 'red';
    else b.pal = ['red', 'red', 'redDark', 'red', 'stock', 'stucco'][Math.floor(hash(b.id) * 6)];
  }

  // ------------------------------------------------------------ buildings: geometry
  const white = C('#ffffff');
  const facades = {};                 // palette -> Builder
  const shopB = new Builder(), roofB = new Builder();
  const collide = new Builder();
  for (const b of B) {
    const fb = facades[b.pal] || (facades[b.pal] = new Builder());
    const tint = C('#ffffff').multiplyScalar(0.9 + 0.1 * hash(b.id + 'tint'));
    if (b.shop && b.h > SHOP_H + 1) {
      addWalls(shopB, b.ring, 0, SHOP_H, white, 4.2, SHOP_H);
      addWalls(fb, b.ring, SHOP_H, b.h, tint, BAY, FLOOR);
    } else {
      addWalls(fb, b.ring, 0, b.h, tint, b.pal === 'stone' ? 4.5 : BAY, b.pal === 'stone' ? Math.max(6, b.h) : FLOOR);
    }
    const roofCol = b.pal === 'stone' || b.pal === 'centre' ? C('#4d5158') : C(hash(b.id + 'r') < 0.5 ? '#5a5a5e' : '#6b6660');
    addPoly(roofB, b.ring, b.h, roofCol);
    addWalls(collide, b.ring, 0, b.h, white);
    addPoly(collide, b.ring, b.h, white);
    // parapet lip so roofs do not look like lids
    if (b.h > 5 && b.pal !== 'glass') addWalls(roofB, b.ring, b.h, b.h + 0.5, C(PALETTES[b.pal].wall).multiplyScalar(0.8));
  }
  for (const [pal, fb] of Object.entries(facades)) {
    const m = fb.mesh(new THREE.MeshStandardMaterial({ map: facadeTexture(PALETTES[pal]), vertexColors: true, roughness: 0.95 }));
    m.castShadow = true; scene.add(m);
  }
  scene.add(shopB.mesh(new THREE.MeshStandardMaterial({ map: shopfrontTexture(), roughness: 0.7 })));
  { const m = roofB.mesh(flatMat()); m.castShadow = true; scene.add(m); }

  // ------------------------------------------------------------ shop signs
  {
    const CW = 340, CH = 56, COLS = 6, ROWS = 36;
    const quads = [];
    const used = new Map();           // wall -> list of [from, to] already taken
    const pois = data.pois.filter(p => p.wall);
    for (const poi of pois) {
      const e = poi.wall.e, len = Math.hypot(e.c[0] - e.a[0], e.c[1] - e.a[1]);
      if (len < 2.2 || e.b === station) continue;
      const w = Math.min(len - 0.4, 2.2 + poi.n.length * 0.22, 7);
      let at = Math.max(w / 2 + 0.2, Math.min(len - w / 2 - 0.2, poi.wall.t * len));
      const taken = used.get(e) || [];
      let ok = true;
      for (let tries = 0; tries < 8; tries++) {
        const clash = taken.find(t => at + w / 2 > t[0] && at - w / 2 < t[1]);
        if (!clash) { ok = true; break; }
        ok = false;
        at = at < (clash[0] + clash[1]) / 2 ? clash[0] - w / 2 - 0.15 : clash[1] + w / 2 + 0.15;
        if (at - w / 2 < 0.1 || at + w / 2 > len - 0.1) break;
      }
      if (!ok || at - w / 2 < 0.1 || at + w / 2 > len - 0.1) continue;
      taken.push([at - w / 2, at + w / 2]); used.set(e, taken);
      quads.push({ poi, e, len, at, w });
      poi.signAt = [e.a[0] + (e.c[0] - e.a[0]) * at / len, e.a[1] + (e.c[1] - e.a[1]) * at / len];
      if (quads.length >= COLS * ROWS) break;
    }
    const sb = new Builder();
    const tex = canvasTexture(COLS * CW, ROWS * CH, g => {
      quads.forEach((q, i) => {
        const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
        const [bg, fg] = signColours(q.poi.n);
        g.fillStyle = bg; g.fillRect(cx, cy, CW, CH);
        g.fillStyle = fg; fitText(g, q.poi.n, cx + CW / 2, cy + CH / 2 + 2, CW - 24, 34);
      });
    }, false);
    quads.forEach((q, i) => {
      const { e, len, at, w } = q;
      const dx = (e.c[0] - e.a[0]) / len, dy = (e.c[1] - e.a[1]) / len;
      const nx = dy, ny = -dx;          // outward for a counter-clockwise ring
      const u0 = (i % COLS) / COLS, v1 = 1 - Math.floor(i / COLS) / ROWS, u1 = u0 + 1 / COLS, v0 = v1 - 1 / ROWS;
      const P = (s, y, u, v) => sb.vert(e.a[0] + dx * s + nx * 0.12, y, -(e.a[1] + dy * s + ny * 0.12), white, u, v);
      const top = Math.min(SHOP_H - 0.1, q.e.b.h - 0.1), bot = top - 0.95;
      sb.quad(P(at - w / 2, bot, u0, v0), P(at + w / 2, bot, u1, v0), P(at + w / 2, top, u1, v1), P(at - w / 2, top, u0, v1));
    });
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })));
    world.signs = quads;
  }

  // ------------------------------------------------------------ railway cutting
  // The railway runs in a cutting under the bridge. Work out, strip by strip, where the ground is open.
  const STRIP = 4, strips = [];
  const mainRoads = data.roads.filter(r => ['primary', 'secondary', 'tertiary'].includes(r.k));
  for (let x = X0 - 60; x < X1 + 60; x += STRIP) {
    const xc = x + STRIP / 2;
    let lo = Infinity, hi = -Infinity;
    for (const r of data.rails) for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1];
      if ((a[0] - xc) * (b[0] - xc) > 0 || a[0] === b[0]) continue;
      const y = a[1] + (b[1] - a[1]) * (xc - a[0]) / (b[0] - a[0]);
      lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    const s = { x, xc, open: false, lo: 0, hi: 0 };
    if (lo < Infinity) {
      lo -= 3.2; hi += 3.2;
      let covered = 0;
      for (let k = 0; k <= 4; k++) {
        const y = lo + (hi - lo) * k / 4;
        if (B.some(b => Math.abs(b.c[0] - xc) < 90 && pointInPoly(xc, y, b.p)) ||
            mainRoads.some(r => r.p.some((p, i) => i < r.p.length - 1 && nearestOnSeg(xc, y, p, r.p[i + 1]).d < r.w / 2 + 3))) covered++;
      }
      s.open = covered < 2; s.lo = lo; s.hi = hi;
    }
    strips.push(s);
  }
  // short open gaps between covered bits are part of the bridge
  for (let i = 0; i < strips.length; i++) {
    if (!strips[i].open) continue;
    let j = i; while (j < strips.length && strips[j].open) j++;
    const before = i > 0 && strips[i - 1].lo !== strips[i - 1].hi, after = j < strips.length && strips[j].lo !== strips[j].hi;
    if (before && after && (j - i) * STRIP < 14) for (let k = i; k < j; k++) strips[k].open = false;
    i = j;
  }
  world.inCutting = (x, y) => { const s = strips[Math.floor((x - (X0 - 60)) / STRIP)]; return !!s && s.open && y > s.lo && y < s.hi; };

  const ground = new Builder(), paving = C('#b7b1a5'), brick = C('#8a5a48'), cutWall = C('#6b6259');
  const GN = Y1 + 60, GS = Y0 - 60;
  const slab = (x, ya, yb) => {
    const U = 1 / 2.4, a = ground.vert(x, 0, -ya, paving, x * U, ya * U), b = ground.vert(x + STRIP, 0, -ya, paving, (x + STRIP) * U, ya * U), c = ground.vert(x + STRIP, 0, -yb, paving, (x + STRIP) * U, yb * U), d = ground.vert(x, 0, -yb, paving, x * U, yb * U);
    ground.quad(a, b, c, d);
    physics.createCollider(RAPIER.ColliderDesc.cuboid(STRIP / 2, 1, (yb - ya) / 2).setTranslation(x + STRIP / 2, -1, -(ya + yb) / 2).setFriction(0.9));
  };
  const vface = (xa, ya, xb, yb, col) => {   // vertical face of the cutting, from ground down to the tracks
    const a = decor.vert(xa, TRENCH, -ya, col), b = decor.vert(xb, TRENCH, -yb, col), c = decor.vert(xb, 0, -yb, col), d = decor.vert(xa, 0, -ya, col);
    decor.quad(a, b, c, d); decor.quad(b, a, d, c);
  };
  const parapet = (xa, ya, xb, yb) => {
    const len = Math.hypot(xb - xa, yb - ya), rot = Math.atan2(yb - ya, xb - xa);
    solid.box((xa + xb) / 2, 0.6, -(ya + yb) / 2, len + 0.3, 1.2, 0.35, brick, rot, C('#b8b0a2'));
  };
  strips.forEach((s, i) => {
    if (!s.open) { slab(s.x, GS, GN); return; }
    slab(s.x, GS, s.lo); slab(s.x, s.hi, GN);
    const nx = strips[i + 1], pv = strips[i - 1];
    vface(s.x, s.lo, s.x + STRIP, s.lo, cutWall); vface(s.x, s.hi, s.x + STRIP, s.hi, cutWall);
    parapet(s.x, s.lo, s.x + STRIP, s.lo); parapet(s.x, s.hi, s.x + STRIP, s.hi);
    for (const [o, xe] of [[pv, s.x], [nx, s.x + STRIP]]) if (o && !o.open) { vface(xe, s.lo, xe, s.hi, C('#3a3531')); parapet(xe, s.lo, xe, s.hi); }
  });
  // plain ground beyond the map edge, so the streets do not hang in the sky
  {
    const far = 500, xa = X0 - 60, xb = strips[strips.length - 1].x + STRIP;
    for (const [x0, x1, y0, y1] of [[xa - far, xa, GS - far, GN + far], [xb, xb + far, GS - far, GN + far], [xa, xb, GN, GN + far], [xa, xb, GS - far, GS]]) {
      const U = 1 / 2.4, a = ground.vert(x0, 0, -y0, paving, x0 * U, y0 * U), b2 = ground.vert(x1, 0, -y0, paving, x1 * U, y0 * U), c = ground.vert(x1, 0, -y1, paving, x1 * U, y1 * U), d = ground.vert(x0, 0, -y1, paving, x0 * U, y1 * U);
      ground.quad(a, b2, c, d);
    }
  }
  {
    const tex = canvasTexture(256, 256, (g, W) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, W);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {     // paving slabs, laid in a staggered bond
        const v = 232 + Math.floor(Math.random() * 20);
        g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(((c + (r % 2) * 0.5) % 4) * 64, r * 64, 64, 64);
        if ((c + (r % 2) * 0.5) > 3.4) g.fillRect(0, r * 64, 32, 64);
      }
      g.strokeStyle = 'rgba(90,85,75,0.55)'; g.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64 + 0.5); g.lineTo(W, r * 64 + 0.5); g.stroke(); for (let c = 0; c < 4; c++) { const x = ((c + (r % 2) * 0.5) % 4) * 64; g.beginPath(); g.moveTo(x + 0.5, r * 64); g.lineTo(x + 0.5, r * 64 + 64); g.stroke(); } }
    });
    tex.anisotropy = 8;
    scene.add(ground.mesh(new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.95 })));
  }
  // track bed
  {
    const bed = new Builder(), ballast = C('#5d554c'), steel = C('#9a9a9a');
    const a = bed.vert(X0 - 60, TRENCH, -(Y0), ballast), b = bed.vert(X1 + 60, TRENCH, -(Y0), ballast), c = bed.vert(X1 + 60, TRENCH, -(Y1), ballast), d = bed.vert(X0 - 60, TRENCH, -(Y1), ballast);
    bed.quad(a, b, c, d);
    physics.createCollider(RAPIER.ColliderDesc.cuboid((X1 - X0) / 2 + 60, 1, (Y1 - Y0) / 2).setTranslation((X0 + X1) / 2, TRENCH - 1, -(Y0 + Y1) / 2).setFriction(0.9));
    for (const r of data.rails) for (const off of [-0.72, 0.72]) {
      const pts = r.p.map((p, i) => {
        const q = r.p[Math.min(r.p.length - 1, i + 1)], o = r.p[Math.max(0, i - 1)];
        const tx = q[0] - o[0], ty = q[1] - o[1], l = Math.hypot(tx, ty) || 1;
        return [p[0] - ty / l * off, p[1] + tx / l * off];
      });
      addRibbon(bed, pts, 0.14, TRENCH + 0.12, steel, false);
    }
    for (const p of data.platforms) { addPoly(bed, p.p, TRENCH + 1, C('#8f8f8c')); addWalls(bed, p.p, TRENCH, TRENCH + 1, C('#77756f')); }
    scene.add(bed.mesh(flatMat()));
  }

  // ------------------------------------------------------------ grass, roads, paths, markings
  const grassB = new Builder(), kerbB = new Builder(), roadB = new Builder(), pathB = new Builder(), markB = new Builder();
  const parks = data.areas.filter(a => a.k === 'grass');
  world.parks = parks;
  for (const a of data.areas) addPoly(a.k === 'grass' ? grassB : pathB, a.p, 0, a.k === 'grass' ? C('#7fa35a') : C('#c4bcae'));
  const inPark = (x, y) => parks.some(p => pointInPoly(x, y, p.p));
  for (const p of data.paths) {
    if (p.k === 'sidewalk' || p.k === 'crossing') continue;
    const mid = p.p[Math.floor(p.p.length / 2)];
    if (inPark(mid[0], mid[1])) addRibbon(pathB, p.p, 2.6, 0, C('#a39a8c'));
  }
  const asphalt = C('#4b4d52'), kerb = C('#cfcac0');
  for (const r of data.roads) {
    addRibbon(kerbB, r.p, r.w + 0.7, 0, kerb);
    addRibbon(roadB, r.p, r.w, 0, r.k === 'service' ? C('#5a5b5e') : asphalt);
  }
  const paint = C('#e9e6dc'), yellow = C('#e0b83a');
  for (const r of data.roads) {
    if (r.k === 'service' || r.w < 6.5) continue;
    let carry = 0;
    for (let i = 0; i < r.p.length - 1; i++) {     // dashed centre line
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = carry; s + 2 < len; s += 6) addRibbon(markB, [[a[0] + (b[0] - a[0]) * s / len, a[1] + (b[1] - a[1]) * s / len], [a[0] + (b[0] - a[0]) * (s + 2) / len, a[1] + (b[1] - a[1]) * (s + 2) / len]], 0.14, 0, paint, false);
      carry = (6 - (len - carry) % 6) % 6;
    }
  }
  // crossings: stripes across the nearest road
  for (const c of data.crossings) {
    let best = null;
    for (const r of data.roads) for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(c[0], c[1], r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, r, a: r.p[i], b: r.p[i + 1] }; }
    if (!best || best.d > 3 || best.r.k === 'service') continue;
    const len = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]), dx = (best.b[0] - best.a[0]) / len, dy = (best.b[1] - best.a[1]) / len;
    const w = best.r.w, zebra = c[2] === 'zebra' || c[2] === 'uncontrolled' || c[3] === 'zebra';
    if (zebra) for (let k = -w / 2 + 0.5; k < w / 2 - 0.3; k += 1.2) {
      const mx = best.x - dy * k, my = best.y + dx * k;
      addRibbon(markB, [[mx - dx * 1.6, my - dy * 1.6], [mx + dx * 1.6, my + dy * 1.6]], 0.6, 0, paint, false);
    } else for (const side of [-1.8, 1.8]) for (let k = -w / 2 + 0.3; k < w / 2 - 0.2; k += 0.6) {
      const mx = best.x - dy * k + dx * side, my = best.y + dx * k + dy * side;
      addRibbon(markB, [[mx - dy * 0.12, my + dx * 0.12], [mx + dy * 0.12, my - dx * 0.12]], 0.2, 0, paint, false);
    }
  }
  [[grassB, -1], [pathB, -2], [kerbB, -2], [roadB, -3], [markB, -4]].forEach(([b, off]) => { if (b.count) { const m = b.mesh(flatMat(off)); m.position.y = 0.005 * -off; scene.add(m); } });
  world.onRoad = (x, y, margin = 0) => data.roads.some(r => r.k !== 'service' && r.p.some((p, i) => i < r.p.length - 1 && nearestOnSeg(x, y, p, r.p[i + 1]).d < r.w / 2 + margin));
  world.inBuilding = (x, y) => B.some(b => Math.abs(b.c[0] - x) < 90 && Math.abs(b.c[1] - y) < 90 && pointInPoly(x, y, b.p));
  world.inPark = inPark;

  // ------------------------------------------------------------ landmarks
  // Christ the Saviour: west tower and a tall stone spire (about 50 m).
  if (church) {
    const xs = church.p.map(p => p[0]), ys = church.p.map(p => p[1]);
    const wx = Math.min(...xs) + 3.5, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const stone = C('#8d8a7f'), dress = C('#cfc4a6');
    solid.box(wx, 13, -cy, 7.5, 26, 7.5, stone);
    decor.box(wx, 26.3, -cy, 8.1, 0.6, 8.1, dress);
    decor.cyl(wx, 26.6, -cy, 4.6, 0.05, 23.5, C('#99968b'), 8, false);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) decor.box(wx + ox * 3.78, 21, -(cy + oy * 3.78), ox ? 0.1 : 1.1, 1.1, ox ? 1.1 : 0.1, C('#f1ead6'));   // the famously tiny clock faces
    // pitched slate roof over the nave
    const x0 = Math.min(...xs) + 7, x1 = Math.max(...xs) - 2, y0 = cy - 6, y1 = cy + 6, h = church.h, slate = C('#474b52');
    const r = [decor.vert(x0, h, -y0, slate), decor.vert(x1, h, -y0, slate), decor.vert(x1, h + 6, -cy, slate), decor.vert(x0, h + 6, -cy, slate), decor.vert(x0, h, -y1, slate), decor.vert(x1, h, -y1, slate)];
    decor.quad(r[0], r[1], r[2], r[3]); decor.quad(r[5], r[4], r[3], r[2]);
    world.church = [wx, cy];
  }
  // Old Town Hall (NatWest on The Mall): little spirelet
  for (const b of B.filter(b => b.oldTownHall)) { decor.cyl(b.c[0], b.h, -b.c[1], 1.6, 0.05, 7, C('#6f6c63'), 6, false); }
  // Ealing Broadway Centre: brick towers with pointed slate roofs
  {
    const centre = B.filter(b => b.pal === 'centre').sort((a, b) => Math.abs(polyArea(b.p)) - Math.abs(polyArea(a.p)))[0];
    if (centre) {
      const placed = [];
      const ring = centre.ring, n = ring.length;
      for (let i = 0; i < n; i++) {
        const p = ring[i], a = ring[(i + n - 1) % n], c = ring[(i + 1) % n];
        const turn = (p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0]);
        if (turn <= 0 || Math.hypot(p[0] - a[0], p[1] - a[1]) < 8 || Math.hypot(c[0] - p[0], c[1] - p[1]) < 8) continue;   // proper outside corners only
        if (placed.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 45)) continue;
        placed.push(p);
        solid.cyl(p[0], 0, -p[1], 3.1, 3.1, centre.h + 3.5, C('#96543f'), 10, false);
        decor.cyl(p[0], centre.h + 3.5, -p[1], 3.5, 0.05, 5.5, C('#474b52'), 10, false);
      }
    }
  }
  // Station: glass front, a thin pale canopy over the forecourt on slim columns, and the name.
  if (station) {
    const ring = station.ring; let best = null;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], c = ring[(i + 1) % ring.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const nx = (c[1] - a[1]) / len;                 // outward normal, x part
      const score = -nx * len;                        // long and facing west
      if (!best || score > best.score) best = { a, c, len, score };
    }
    const { a, c, len } = best, dx = (c[0] - a[0]) / len, dy = (c[1] - a[1]) / len, nx = dy, ny = -dx;
    const metal = C('#d9dcdc'), H = 5.6, D = 6.5;
    const P = (s, o) => [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o];
    const mid = P(len / 2, D / 2), rot = Math.atan2(dy, dx);
    decor.box(mid[0], H, -mid[1], len + 4, 0.28, D, metal, rot);
    for (let s = 2; s < len; s += 7) { const q = P(s, D - 0.6); solid.cyl(q[0], 0, -q[1], 0.14, 0.14, H, C('#b9bdbf'), 8); }
    const tex = canvasTexture(1024, 96, g => {
      g.fillStyle = '#1c1f3b'; g.fillRect(0, 0, 1024, 96);
      const roundel = (x, ring, bar) => { g.strokeStyle = ring; g.lineWidth = 9; g.beginPath(); g.arc(x, 48, 26, 0, 7); g.stroke(); g.fillStyle = bar; g.fillRect(x - 38, 40, 76, 16); };
      roundel(60, '#6950a1', '#6950a1'); roundel(150, '#dc241f', '#0019a8');
      g.fillStyle = '#e32017'; g.fillRect(216, 30, 44, 8); g.fillRect(216, 58, 44, 8); g.beginPath(); g.moveTo(222, 30); g.lineTo(254, 66); g.lineTo(246, 66); g.lineTo(214, 30); g.fill();
      g.fillStyle = '#fff'; fitText(g, 'EALING BROADWAY STATION', 640, 50, 700, 50);
    }, false);
    const sb = new Builder(), sw = Math.min(len - 1, 18), s0 = (len - sw) / 2;
    const V = (s, y, u, v) => { const q = P(s, D + 0.02); return sb.vert(q[0], y, -q[1], white, u, v); };
    sb.quad(V(s0, H - 0.75, 0, 0), V(s0 + sw, H - 0.75, 1, 0), V(s0 + sw, H + 0.95, 1, 1), V(s0, H + 0.95, 0, 1));
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })));
    world.stationFront = { at: P(len / 2, D + 6), face: [nx, ny] };
  }

  // ------------------------------------------------------------ trees
  const treeAt = (x, y, size, kind) => {
    const trunk = C(kind === 'plane' ? '#8a8571' : '#5b4a3a'), s = size;
    solid.cyl(x, 0, -y, 0.32 * s, 0.24 * s, 4.2 * s, trunk, 7, false);
    const g1 = C(kind === 'plane' ? '#6f9a4c' : '#4f7f3c'), g2 = g1.clone().multiplyScalar(0.86);
    decor.blob(x, 7.2 * s, -y, 3.6 * s, 3.2 * s, 3.6 * s, g1, 8, 5);
    decor.blob(x + 1.6 * s, 5.8 * s, -y + 1.2 * s, 2.6 * s, 2.2 * s, 2.6 * s, g2, 7, 4);
    decor.blob(x - 1.5 * s, 6 * s, -y - 1.3 * s, 2.7 * s, 2.3 * s, 2.7 * s, g2, 7, 4);
    world.trees.push([x, y]);
  };
  for (const t of data.trees) treeAt(t[0], t[1], 0.7 + hash(t[0] * 7 + t[1]) * 0.3, 'plane');
  // Haven Green: ringed by big old horse chestnuts, with London planes inside.
  for (const park of parks) {
    const ring = park.p, ctr = centroid(ring);
    if (Math.abs(polyArea(ring)) < 800) continue;
    let carry = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = carry; s < len; s += 17) {
        let x = a[0] + (b[0] - a[0]) * s / len, y = a[1] + (b[1] - a[1]) * s / len;
        const dl = Math.hypot(ctr[0] - x, ctr[1] - y) || 1; x += (ctr[0] - x) / dl * 5; y += (ctr[1] - y) / dl * 5;
        if (pointInPoly(x, y, ring) && x > X0 && x < X1 && y > Y0 && y < Y1) treeAt(x, y, 1.15 + hash(x + y) * 0.35, 'chestnut');
      }
      carry = (17 - (len - carry) % 17) % 17;
    }
    for (let k = 0; k < 9; k++) {
      const x = ctr[0] + (hash('px' + k) - 0.5) * 120, y = ctr[1] + (hash('py' + k) - 0.5) * 90;
      if (pointInPoly(x, y, ring) && !data.paths.some(p => p.p.some((q, i) => i < p.p.length - 1 && nearestOnSeg(x, y, q, p.p[i + 1]).d < 4))) treeAt(x, y, 1.2 + hash(k) * 0.3, 'plane');
    }
  }

  // ------------------------------------------------------------ street furniture that does not move
  const black = C('#1d1f22');
  for (const p of data.bollards) solid.cyl(p[0], 0, -p[1], 0.09, 0.07, 1, black, 6);
  for (const s of data.signals) {   // traffic lights
    solid.cyl(s[0], 0, -s[1], 0.07, 0.07, 3.3, C('#3b3d40'), 6);
    decor.box(s[0], 3.6, -s[1], 0.32, 0.95, 0.3, black);
    [['#e23b2e', 3.9], ['#e8a531', 3.6], ['#3fb950', 3.3]].forEach(([c, y]) => { decor.box(s[0], y, -s[1] + 0.16, 0.18, 0.18, 0.02, C(c)); decor.box(s[0], y, -s[1] - 0.16, 0.18, 0.18, 0.02, C(c)); });
  }
  // lamp posts along the main roads
  for (const r of mainRoads) {
    let carry = 8;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], b = r.p[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      for (let s = carry; s < len; s += 34) {
        const side = Math.floor(s / 34 + i) % 2 ? 1 : -1, o = (r.w / 2 + 1.1) * side;
        const x = a[0] + dx * s - dy * o, y = a[1] + dy * s + dx * o;
        if (world.inBuilding(x, y) || world.inCutting(x, y) || world.onRoad(x, y, 0.3)) continue;
        solid.cyl(x, 0, -y, 0.09, 0.06, 8, C('#2b2d30'), 6);
        decor.box(x + dy * side * 0.7, 8, -(y - dx * side * 0.7), 0.25, 0.12, 0.25, C('#2b2d30'));
        decor.box(x + dy * side * 1.3, 7.92, -(y - dx * side * 1.3), 0.5, 0.1, 0.3, C('#f3ecc8'));
      }
      carry = (34 - (len - carry) % 34) % 34;
    }
  }

  // ------------------------------------------------------------ street name plates and bus stop flags (one shared texture)
  {
    const names = [...new Set(data.roads.filter(r => r.n && r.k !== 'service').map(r => r.n))];
    const stops = data.stops;
    const CW = 512, CH = 128, COLS = 4, cells = names.length + stops.length;
    const ROWS = Math.ceil(cells / COLS);
    const EXTRA = { A: ['E7', 'E8', 'E10'], C: ['65'], D: ['112', '226'], E: ['E2', 'E9'], F: ['E2', 'E7', 'E8'], H: ['207', 'SL8', '483', 'E11'], K: ['207', 'SL8', '112', 'E11'], Z4: ['297', 'E1', 'E2', 'E9', 'E10', 'N7'], Y: ['E1'], X: ['65'], M: ['207', '483', 'E8', 'SL8'], X2: ['297', 'E1'] };
    const tex = canvasTexture(COLS * CW, ROWS * CH, g => {
      names.forEach((n, i) => {
        const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
        g.fillStyle = '#f7f6f0'; g.fillRect(x, y, CW, CH);
        g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(x + 5, y + 5, CW - 10, CH - 10);
        g.fillStyle = '#111'; fitText(g, n.toUpperCase(), x + CW / 2 - 28, y + 54, CW - 120, 50, 800);
        g.fillStyle = '#c8102e'; fitText(g, 'W5', x + CW - 52, y + 54, 70, 46, 800);
        g.fillStyle = '#333'; fitText(g, 'LONDON BOROUGH OF EALING', x + CW / 2, y + 102, CW - 60, 19, 600);
      });
      stops.forEach((s, k) => {
        const i = names.length + k, x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
        const routes = [...new Set([...Object.keys(s.routes), ...(EXTRA[s.ref] || [])])].filter(r => !/^N\d/.test(r)).slice(0, 6);
        s.list = routes;
        g.fillStyle = '#fff'; g.fillRect(x, y, CW, CH);
        g.strokeStyle = '#dc241f'; g.lineWidth = 13; g.beginPath(); g.arc(x + 64, y + 64, 38, 0, 7); g.stroke();
        g.fillStyle = '#dc241f'; g.fillRect(x + 10, y + 53, 108, 22);
        g.fillStyle = '#fff'; fitText(g, 'BUS STOP', x + 64, y + 65, 100, 17, 800);
        g.fillStyle = '#dc241f'; g.beginPath(); g.arc(x + 172, y + 40, 30, 0, 7); g.fill();
        g.fillStyle = '#fff'; fitText(g, s.ref || '', x + 172, y + 42, 50, 34, 800);
        g.fillStyle = '#111'; fitText(g, (s.name || '').replace(' / ', ' /'), x + 356, y + 30, 290, 24, 700);
        routes.forEach((r, j) => { g.fillStyle = '#111'; g.fillRect(x + 140 + j * 60, y + 80, 54, 36); g.fillStyle = '#fff'; fitText(g, r, x + 167 + j * 60, y + 99, 48, 24, 800); });
      });
    }, false);
    const sb = new Builder();
    const cell = (i, pts) => {       // pts: four corners, bottom-left first
      const u0 = (i % COLS) / COLS, v1 = 1 - Math.floor(i / COLS) / ROWS, u1 = u0 + 1 / COLS, v0 = v1 - 1 / ROWS;
      const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      const v = pts.map((p, k) => sb.vert(p[0], p[1], p[2], white, uv[k][0], uv[k][1]));
      sb.quad(v[0], v[1], v[2], v[3]); sb.quad(v[1], v[0], v[3], v[2]);
    };
    names.forEach((n, i) => {
      // one plate per road, beside the stretch nearest the middle of the map
      const segs = data.roads.filter(r => r.n === n).flatMap(r => r.p.slice(0, -1).map((p, k) => ({ a: p, b: r.p[k + 1], w: r.w })));
      const cands = segs.filter(s => { const mx = (s.a[0] + s.b[0]) / 2, my = (s.a[1] + s.b[1]) / 2; return mx > X0 + 10 && mx < X1 - 10 && my > Y0 + 10 && my < Y1 - 10 && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 4; });
      for (const s of cands.sort((p, q) => Math.hypot(p.a[0] + 40, p.a[1] + 40) - Math.hypot(q.a[0] + 40, q.a[1] + 40))) {
        const len = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), dx = (s.b[0] - s.a[0]) / len, dy = (s.b[1] - s.a[1]) / len;
        let done = false;
        for (const side of [1, -1]) {
          const o = (s.w / 2 + 1.6) * side, x = (s.a[0] + s.b[0]) / 2 - dy * o, y = (s.a[1] + s.b[1]) / 2 + dx * o;
          if (world.inBuilding(x, y) || world.inCutting(x, y) || world.onRoad(x, y, 0.4)) continue;
          const hw = 0.75;
          cell(i, [[x - dx * hw, 0.55, -(y - dy * hw)], [x + dx * hw, 0.55, -(y + dy * hw)], [x + dx * hw, 0.93, -(y + dy * hw)], [x - dx * hw, 0.93, -(y - dy * hw)]].map(p => p));
          for (const e of [-0.62, 0.62]) solid.box(x + dx * e, 0.3, -(y + dy * e), 0.07, 0.6, 0.07, black);
          done = true; break;
        }
        if (done) break;
      }
    });
    stops.forEach((s, k) => {
      // flag on a pole, facing along the nearest road, plus a shelter
      let best = null;
      for (const r of data.roads) for (let i = 0; i < r.p.length - 1; i++) { const n = nearestOnSeg(s.x, s.y, r.p[i], r.p[i + 1]); if (!best || n.d < best.d) best = { ...n, a: r.p[i], b: r.p[i + 1], w: r.w }; }
      const len = Math.hypot(best.b[0] - best.a[0], best.b[1] - best.a[1]), dx = (best.b[0] - best.a[0]) / len, dy = (best.b[1] - best.a[1]) / len;
      let ox = s.x - best.x, oy = s.y - best.y; const ol = Math.hypot(ox, oy) || 1; ox /= ol; oy /= ol;
      const px = best.x + ox * (best.w / 2 + 0.9), py = best.y + oy * (best.w / 2 + 0.9);
      if (world.inBuilding(px, py) || world.inCutting(px, py)) return;
      solid.cyl(px, 0, -py, 0.06, 0.06, 3.1, C('#c9ccce'), 6);
      const hw = 0.42;
      cell(names.length + k, [[px - ox * 0.05, 2.45, -(py - oy * 0.05)], [px + ox * hw * 2, 2.45, -(py + oy * hw * 2)], [px + ox * hw * 2, 2.45 + hw * 0.5, -(py + oy * hw * 2)], [px - ox * 0.05, 2.45 + hw * 0.5, -(py - oy * 0.05)]]);
      // shelter: red roof, glass back
      const sx = px + dx * 4 + ox * 1.2, sy = py + dy * 4 + oy * 1.2, rot = Math.atan2(dy, dx);
      if (!world.inBuilding(sx, sy) && !world.inCutting(sx, sy) && !world.onRoad(sx, sy, 0.2)) {
        decor.box(sx, 2.5, -sy, 4.2, 0.12, 1.5, C('#c9242b'), rot);
        solid.box(sx + ox * 0.65, 1.25, -(sy + oy * 0.65), 4, 2.3, 0.06, C('#9fb6c2'), rot);
        for (const e of [-2, 2]) solid.cyl(sx + dx * e + ox * 0.65, 0, -(sy + dy * e + oy * 0.65), 0.05, 0.05, 2.5, C('#3a3d40'), 6);
        solid.box(sx + ox * 0.3, 0.45, -(sy + oy * 0.3), 3, 0.08, 0.35, C('#c9242b'), rot);
      }
      world.stopsInfo.push({ ...s, at: [px, py], dir: [dx, dy], out: [ox, oy] });
    });
    scene.add(sb.mesh(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })));
  }

  // ------------------------------------------------------------ finish: draw and make solid
  { const m = decor.mesh(flatMat()); m.castShadow = true; scene.add(m); }
  const solidMesh = solid.mesh(flatMat());
  solidMesh.castShadow = true; scene.add(solidMesh);
  for (const b of [collide, solid]) {
    physics.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(b.pos), new Uint32Array(b.idx)).setFriction(0.8).setRestitution(0.2));
  }
  // invisible walls at the edge of the map
  const M = 12;
  for (const [x, y, w, d] of [[(X0 + X1) / 2, Y1 + M, (X1 - X0) / 2 + M, 1], [(X0 + X1) / 2, Y0 - M, (X1 - X0) / 2 + M, 1], [X1 + M, (Y0 + Y1) / 2, 1, (Y1 - Y0) / 2 + M], [X0 - M, (Y0 + Y1) / 2, 1, (Y1 - Y0) / 2 + M]])
    physics.createCollider(RAPIER.ColliderDesc.cuboid(w, 40, d).setTranslation(x, 30, -y));

  world.spawn = world.stationFront ? world.stationFront.at : [-8, 8];
  world.spawnFace = world.stationFront ? world.stationFront.face : [-1, 0];
  return world;
}
