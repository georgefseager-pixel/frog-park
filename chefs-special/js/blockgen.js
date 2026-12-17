// BlockGen: makes up a city block from a seed. The block it returns has the same shape as the
// hand-made one in data/block.js, so the rest of the game doesn't care which it gets.
//   make(seed, G, T)  lays out streets and lots and fills every lot from its type
//   link(block, G)    once World has built it: joins up the walking routes, drops anything unreachable
// Every lot is written facing one way, then randomly turned and mirrored, so no two look quite alike.
const BlockGen = (() => {
  function make(seed, G, T) {
    // a small seeded random number generator, so a seed always gives the same city
    let s = seed >>> 0;
    const R = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const rand = (a, b) => a + R() * (b - a), range = r => rand(r[0], r[1]);
    const int = (a, b) => Math.floor(rand(a, b + 1)), count = r => int(r[0], r[1]);
    const pick = arr => arr[Math.floor(R() * arr.length)], chance = p => R() < p;
    const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

    const cols = count(G.columns), rows = count(G.rows), sw = G.streetWidth, pav = G.pavement;
    const widths = [], depths = [];
    for (let c = 0; c < cols; c++) widths.push(Math.round(range(G.lotSize)));
    for (let r = 0; r < rows; r++) depths.push(Math.round(range(G.lotSize)));
    const W = widths.reduce((a, b) => a + b, 0) + (cols + 1) * sw, D = depths.reduce((a, b) => a + b, 0) + (rows + 1) * sw;
    const bounds = { x0: -W / 2, x1: W / 2, z0: -D / 2, z1: D / 2 };
    // sx[c] / sz[r]: the middle of each street. lx[c] / lz[r]: where each lot starts.
    const sx = [], sz = [], lx = [], lz = [];
    let x = bounds.x0;
    for (let c = 0; c <= cols; c++) { sx.push(x + sw / 2); x += sw; if (c < cols) { lx.push(x); x += widths[c]; } }
    let z = bounds.z0;
    for (let r = 0; r <= rows; r++) { sz.push(z + sw / 2); z += sw; if (r < rows) { lz.push(z); z += depths[r]; } }

    const B = {
      seed, generated: true, bounds, groundColour: G.groundColour,
      grounds: [], buildings: [], rooms: [], boxes: [], shapes: [], trees: [], benches: [], lamps: [],
      hidingSpots: [], seats: [], spots: [], lots: [],
      walkNodes: {}, walkEdges: [], noSpawnNodes: [], exitNodes: [], policeRoute: []
    };

    // ---- streets: a junction node at every crossing, and one half way along every stretch between ----
    const node = (id, x, z, poi) => { B.walkNodes[id] = { x, z, poi: !!poi }; return id; };
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) node('i' + r + '_' + c, sx[c], sz[r]);
    for (let r = 0; r <= rows; r++) for (let c = 0; c < cols; c++) {
      node('h' + r + '_' + c, lx[c] + widths[c] / 2, sz[r]);
      B.walkEdges.push(['i' + r + '_' + c, 'h' + r + '_' + c], ['h' + r + '_' + c, 'i' + r + '_' + (c + 1)]);
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) {
      node('v' + r + '_' + c, sx[c], lz[r] + depths[r] / 2);
      B.walkEdges.push(['i' + r + '_' + c, 'v' + r + '_' + c], ['v' + r + '_' + c, 'i' + (r + 1) + '_' + c]);
    }
    B.exitNodes = ['i0_0', 'i0_' + cols, 'i' + rows + '_0', 'i' + rows + '_' + cols];
    // the police walk a loop round a random rectangle of streets
    let r0, r1, c0, c1;
    do { r0 = int(0, rows - 1); r1 = int(r0 + 1, rows); c0 = int(0, cols - 1); c1 = int(c0 + 1, cols); } while ((r1 - r0) + (c1 - c0) < Math.min(3, rows + cols - 1));
    B.policeRoute = ['i' + r0 + '_' + c0, 'i' + r0 + '_' + c1, 'i' + r1 + '_' + c1, 'i' + r1 + '_' + c0];

    // the van waits on the southern street, and that's where the night starts
    const vc = int(0, cols - 1), van = { x: lx[vc] + widths[vc] * rand(0.2, 0.8), z: bounds.z1 - 1.3, length: 4.4, width: 2, height: 2 };
    B.van = van;
    B.playerStart = { x: van.x + van.length / 2 + 1.5, z: bounds.z1 - sw / 2 };   // beside the van, so the camera has room behind you

    // street lamps on the corners of some crossings
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      if (!chance(G.streets.lampChance)) continue;
      const corners = [];
      for (const dc of [-1, 0]) for (const dr of [-1, 0]) if (c + dc >= 0 && c + dc < cols && r + dr >= 0 && r + dr < rows) corners.push([dc, dr]);
      const [dc, dr] = pick(corners);
      B.lamps.push({ x: sx[c] + (dc ? -1 : 1) * (sw / 2 + 0.4), z: sz[r] + (dr ? -1 : 1) * (sw / 2 + 0.4) });
    }

    // a car: a low body you can see over, or a van you can't
    function car(x0, x1, z0, z1, isVan) {
      const colour = pick(G.carColours), longX = x1 - x0 > z1 - z0, i = 0.25;
      if (isVan) { B.boxes.push({ x0, x1, z0, z1, y0: 0.3, y1: 2.1, colour, solid: true, tall: true }); }
      else {
        B.boxes.push({ x0, x1, z0, z1, y0: 0.3, y1: 1.0, colour, solid: true });
        B.boxes.push(longX ? { x0: x0 + 0.9, x1: x1 - 0.9, z0: z0 + i, z1: z1 - i, y0: 1.0, y1: 1.5, colour: 'cream' } : { x0: x0 + i, x1: x1 - i, z0: z0 + 0.9, z1: z1 - 0.9, y0: 1.0, y1: 1.5, colour: 'cream' });
      }
      for (const wx of longX ? [x0 + 0.8, x1 - 0.8] : [x0, x1]) for (const wz of longX ? [z0, z1] : [z0 + 0.8, z1 - 0.8]) B.shapes.push({ kind: 'ball', x: wx, y: 0.32, z: wz, r: 0.34, colour: '#1A2038' });
    }
    // a few cars parked along the streets, clear of the middle of each lot's side
    for (let n = count(G.streets.parkedCars); n > 0; n--) {
      const c = int(0, cols - 1), r = int(0, rows - 1), t = pick([0.22, 0.78]);
      if (chance(0.5)) { const x = lx[c] + widths[c] * t, zs = lz[r] - 1.05; if (Math.abs(x - van.x) > 6 || r < rows - 1) car(x - 2, x + 2, zs - 0.9, zs + 0.9, chance(0.2)); }
      else { const zc = lz[r] + depths[r] * t, xs = lx[c] - 1.05; car(xs - 0.9, xs + 0.9, zc - 2, zc + 2, chance(0.2)); }
    }

    // trees, bins and the odd bench on the pavements, near the corners of lots
    const used = new Set();
    for (let n = count(G.streets.props); n > 0; n--) {
      const c = int(0, cols - 1), r = int(0, rows - 1), t = pick([0.1, 0.9]), l = pick(['n', 's', 'w', 'e']), key = [c, r, t, l].join();
      if (used.has(key)) continue;
      used.add(key);
      const o = pav / 2, x = l === 'w' ? lx[c] + o : l === 'e' ? lx[c] + widths[c] - o : lx[c] + widths[c] * t, z = l === 'n' ? lz[r] + o : l === 's' ? lz[r] + depths[r] - o : lz[r] + depths[r] * t;
      const what = R();
      if (what < G.streets.treeShare) B.trees.push({ x, z, size: rand(0.8, 1.05) });
      else if (what < G.streets.treeShare + G.streets.binShare) B.hidingSpots.push({ type: 'bin', x, z, facingDeg: 0 });
      else {
        const along = l === 'n' || l === 's', deg = { n: 180, s: 0, w: -90, e: 90 }[l], f = deg * Math.PI / 180;
        B.benches.push({ x, z, length: along ? 2 : 0.6, width: along ? 0.6 : 2 });
        for (const q of [-0.5, 0.5]) { const sx2 = x + (along ? q : 0), sz2 = z + (along ? 0 : q); B.seats.push({ x: sx2, z: sz2, y: 0.3, facingDeg: deg, stand: { x: sx2 + Math.sin(f) * 0.85, z: sz2 + Math.cos(f) * 0.85 } }); }
      }
    }

    // ---- lots ----
    const types = G.required.slice(), names = Object.keys(G.lotTypes);
    while (types.length < cols * rows) {
      const open = names.filter(n => types.filter(t => t === n).length < G.lotTypes[n].max);
      let roll = R() * open.reduce((a, n) => a + G.lotTypes[n].weight, 0), chosen = open[0];
      for (const n of open) { roll -= G.lotTypes[n].weight; if (roll <= 0) { chosen = n; break; } }
      types.push(chosen);
    }
    shuffle(types);

    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const type = types[r * cols + c], id = 'L' + r + '_' + c;
      const lot = { id, type, x0: lx[c], x1: lx[c] + widths[c], z0: lz[r], z1: lz[r] + depths[r], nodes: [], gates: { n: 'h' + r + '_' + c, s: 'h' + (r + 1) + '_' + c, w: 'v' + r + '_' + c, e: 'v' + r + '_' + (c + 1) } };
      B.lots.push(lot);
      B.grounds.push({ x0: lot.x0, x1: lot.x1, z0: lot.z0, z1: lot.z1, colour: G.pavementColour, y: 0.01 });
      fill(lot);
    }

    function fill(lot) {
      // local coordinates: u across, v down (towards "south"), measured from the middle of the lot,
      // then turned and mirrored at random on the way to the real world
      const tr = chance(0.5), mx = chance(0.5), mz = chance(0.5);
      const cx = (lot.x0 + lot.x1) / 2, cz = (lot.z0 + lot.z1) / 2, HW = (lot.x1 - lot.x0) / 2 - pav, HD = (lot.z1 - lot.z0) / 2 - pav;
      const hw = tr ? HD : HW, hd = tr ? HW : HD;
      const vec = (u, v) => { if (mx) u = -u; if (mz) v = -v; return tr ? [v, u] : [u, v]; };
      const P = (u, v) => { const [a, b] = vec(u, v); return { x: cx + a, z: cz + b }; };
      const rect = (u0, u1, v0, v1) => { const a = P(u0, v0), b = P(u1, v1); return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) }; };
      const face = deg => { const f = deg * Math.PI / 180, [a, b] = vec(Math.sin(f), Math.cos(f)); return Math.round(Math.atan2(a, b) * 180 / Math.PI); };
      const SIDES = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
      const side = l => { const [a, b] = vec(SIDES[l][0], SIDES[l][1]); return a > 0.5 ? 'e' : a < -0.5 ? 'w' : b > 0.5 ? 's' : 'n'; };
      let k = 0;
      const wp = (u, v, poi) => { const p = P(u, v), nid = lot.id + '_' + (k++); B.walkNodes[nid] = { x: p.x, z: p.z, poi: !!poi }; lot.nodes.push(nid); return nid; };
      // a waypoint out on the pavement, half way along (or t metres along) one side
      const entry = (l, t) => { t = t || 0; const o = pav * 0.5; return l === 'n' ? wp(t, -hd - o) : l === 's' ? wp(t, hd + o) : l === 'w' ? wp(-hw - o, t) : wp(hw + o, t); };
      const ground = (u0, u1, v0, v1, colour, y) => B.grounds.push(Object.assign(rect(u0, u1, v0, v1), { colour, y: y || 0.02 }));
      const box = (u0, u1, v0, v1, y1, colour, o) => B.boxes.push(Object.assign(rect(u0, u1, v0, v1), { y0: 0, y1, colour, solid: true }, o || {}));
      const building = (u0, u1, v0, v1, h) => { const b = Object.assign(rect(u0, u1, v0, v1), { h: h || range(G.buildingHeight), colour: pick(G.buildingColours) }); B.buildings.push(b); return b; };
      const shape = (kind, u, y, v, o) => B.shapes.push(Object.assign({ kind }, P(u, v), { y }, o));
      const hide = (type, u, v, deg) => B.hidingSpots.push(Object.assign({ type }, P(u, v), { facingDeg: face(deg || 0) }));
      const lamp = (u, v, indoorY) => B.lamps.push(Object.assign(P(u, v), indoorY ? { indoor: true, y: indoorY } : {}));
      const tree = (u, v, size) => B.trees.push(Object.assign(P(u, v), { size: size || rand(0.85, 1.2) }));
      const spot = (u, v, deg, kind) => B.spots.push(Object.assign(P(u, v), { facingDeg: face(deg), kind, lot: lot.id }));
      const seat = (u, v, deg, y, standU, standV) => B.seats.push(Object.assign(P(u, v), { facingDeg: face(deg), y, stand: standU === undefined ? null : P(standU, standV), lot: lot.id }));
      // a bench with room for two, facing deg (0 = down the lot, 90 = right, 180 = up, -90 = left)
      function bench(u, v, deg) {
        const alongU = deg === 0 || deg === 180, r = alongU ? rect(u - 1, u + 1, v - 0.3, v + 0.3) : rect(u - 0.3, u + 0.3, v - 1, v + 1);
        B.benches.push({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, length: r.x1 - r.x0, width: r.z1 - r.z0 });
        const f = deg * Math.PI / 180, fu = Math.sin(f), fv = Math.cos(f);
        for (const o of [-0.5, 0.5]) { const su = u + (alongU ? o : 0), sv = v + (alongU ? 0 : o); seat(su, sv, deg, 0.3, su + fu * 0.85, sv + fv * 0.85); }
      }
      const crate = (u, v, size, h) => box(u - size / 2, u + size / 2, v - size / 2, v + size / 2, h, pick(['#8A5A44', '#9A6A4C', '#7A5240']), { tall: h >= 1.7 });
      // a hiding doorway set in one wall of a building (given in world coordinates)
      function doorway(b, l, tLo, tHi) {
        const t = rand(tLo === undefined ? 0.25 : tLo, tHi === undefined ? 0.75 : tHi), x = b.x0 + (b.x1 - b.x0) * t, z = b.z0 + (b.z1 - b.z0) * t;
        if (l === 's') B.hidingSpots.push({ type: 'doorway', x, z: b.z1 + 0.5, facingDeg: 0 });
        if (l === 'n') B.hidingSpots.push({ type: 'doorway', x, z: b.z0 - 0.5, facingDeg: 180 });
        if (l === 'e') B.hidingSpots.push({ type: 'doorway', x: b.x1 + 0.5, z, facingDeg: 90 });
        if (l === 'w') B.hidingSpots.push({ type: 'doorway', x: b.x0 - 0.5, z, facingDeg: -90 });
      }
      // a room you can walk into. doors: [{ side, at, width }] in local terms
      function room(u0, u1, v0, v1, doors, o) {
        const d = Object.assign(rect(u0, u1, v0, v1), { doors: doors.map(dr => { const n = dr.side === 'n' || dr.side === 's', p = n ? P(dr.at, 0) : P(0, dr.at), ws = side(dr.side); return { side: ws, at: ws === 'n' || ws === 's' ? p.x : p.z, width: dr.width }; }) }, o);
        B.rooms.push(d);
        return d;
      }
      // fill a rectangle with crates and clutter on a 3 x 3 grid, leaving the cells in keep clear
      function clutter(u0, u1, v0, v1, keep, chanceOf, extras) {
        const cw = (u1 - u0) / 3, cd = (v1 - v0) / 3, at = (i, j) => [u0 + cw * (i + 0.5), v0 + cd * (j + 0.5)];
        const free = [];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const [u, v] = at(i, j);
          if (keep.some(q => q[0] === i && q[1] === j)) { wp(u, v, i === 1 && j === 1); continue; }
          if (!chance(chanceOf)) { free.push([u, v]); continue; }
          const what = pick(extras);
          if (what === 'crates') { crate(u - 0.5, v - 0.3, rand(1.1, 1.5), rand(1.0, 2.4)); if (chance(0.6)) crate(u + 0.75, v + 0.5, rand(0.8, 1.1), rand(0.7, 1.2)); }
          else if (what === 'pipes') { box(u - 1.2, u + 1.2, v - 0.6, v + 0.6, 0.9, '#55608F', { tall: false }); }
          else if (what === 'van') { const r = rect(u - 1, u + 1, v - Math.min(2, cd / 2 - 0.2), v + Math.min(2, cd / 2 - 0.2)); car(r.x0, r.x1, r.z0, r.z1, true); }
          else if (what === 'bin') { hide('bin', u, v); }
          else free.push([u, v]);
        }
        return free;
      }

      ({
        // one big building, sometimes with a corner cut out to make a nook
        tower() {
          const q = rand(0.2, 1.2), C = G.tower;
          if (chance(0.45)) {
            const b = building(-hw + q, hw - q, -hd + q, hd - q);
            const sides = shuffle(['n', 's', 'e', 'w']);
            doorway(b, sides[0]);
            if (chance(C.doorwayChance)) doorway(b, sides[1]);
            if (chance(C.binChance)) { const l = sides[2]; const along = pick([-1, 1]) * rand(2, Math.min(hw, hd) - 1.5); if (l === 'n') hide('bin', along, -hd - 0.45); if (l === 's') hide('bin', along, hd + 0.45); if (l === 'w') hide('bin', -hw - 0.45, along); if (l === 'e') hide('bin', hw + 0.45, along); }
          } else {
            // an L: the nook is the bottom-right corner (before turning)
            const nw = range(C.nook), nd = range(C.nook);
            const a = building(-hw, hw, -hd, hd - nd), b = building(-hw, hw - nw, hd - nd, hd, a.h * rand(0.55, 0.85));
            wp(hw - nw / 2, hd - nd / 2, true); wp(hw - nw / 2, hd + 0.5); wp(hw + 0.5, hd - nd / 2);
            if (chance(0.5)) hide('bin', hw - nw + 0.55, hd - nd + 0.55); else hide('bush', hw - nw + 0.7, hd - nd + 0.7);
            if (chance(0.5)) crate(hw - 0.65, hd - nd + 0.65, 1.0, 1.1);
            doorway(a, side('n'));
            if (chance(C.doorwayChance)) doorway(b, side('w'));
          }
        },
        // two or four buildings with dark alleys between them
        alleys() {
          const C = G.alleys, aw = range(C.alleyWidth), o = rand(-1.5, 1.5), cross = chance(0.4), o2 = rand(-1.2, 1.2), u0 = o - aw / 2, u1 = o + aw / 2, v0 = o2 - aw / 2, v1 = o2 + aw / 2;
          if (cross) {
            building(-hw, u0, -hd, v0); building(u1, hw, -hd, v0); building(-hw, u0, v1, hd); building(u1, hw, v1, hd);
            wp(o, o2, true); wp(-hw - 0.5, o2); wp(hw + 0.5, o2);
            if (chance(C.binChance)) hide('bin', rand(u1 + 1.5, hw - 1.5), v0 + 0.5);
            if (chance(C.doorwayChance)) hide('doorway', rand(-hw + 1.5, u0 - 1.5), v1 - 0.5, 180);
          } else { building(-hw, u0, -hd, hd); building(u1, hw, -hd, hd); wp(o, 0, true); }
          wp(o, -hd - 0.5); wp(o, hd + 0.5);
          if (chance(C.binChance)) hide('bin', u0 + 0.5, cross ? rand(v1 + 1.5, hd - 1.5) : rand(1, hd - 1.5));
          if (chance(C.binChance)) hide('bin', u1 - 0.5, cross ? rand(-hd + 1.5, v0 - 1.5) : rand(-hd + 1.5, -1));
          if (chance(C.doorwayChance)) hide('doorway', u0 + 0.5, cross ? rand(-hd + 1.5, v0 - 1.5) : rand(-hd + 1.5, -1.5), 90);
          if (!cross && chance(0.5)) crate(u1 - 0.75, rand(1.5, hd - 2), 1.2, 1.2);
        },
        // grass, trees, bushes to hide in, benches along two crossing paths, maybe a pond
        park() {
          const C = G.park, pw = C.pathWidth / 2, placed = [];
          ground(-hw, hw, -hd, hd, C.grass);
          ground(-pw, pw, -hd, hd, C.path, 0.03); ground(-hw, hw, -pw, pw, C.path, 0.03);
          wp(0, 0, true); wp(0, -hd + 0.2); wp(0, hd - 0.2); wp(-hw + 0.2, 0); wp(hw - 0.2, 0);
          const clear = (u, v, gap) => Math.abs(u) > 2.4 && Math.abs(v) > 2.4 && placed.every(p => Math.hypot(p[0] - u, p[1] - v) > gap + p[2]);
          const scatter = (n, gap, put) => { for (let tries = 0; n > 0 && tries < 60; tries++) { const u = rand(-hw + 0.9, hw - 0.9), v = rand(-hd + 0.9, hd - 0.9); if (clear(u, v, gap)) { put(u, v); placed.push([u, v, gap]); n--; } } };
          if (chance(C.pondChance)) {
            const u = pick([-1, 1]) * (hw / 2 + 0.6), v = pick([-1, 1]) * (hd / 2 + 0.6), r = Math.min(2.2, hw / 2 - 1.4, hd / 2 - 1.4);
            shape('cyl', u, 0.05, v, { r, h: 0.08, colour: C.pond });
            box(u - r * 0.7, u + r * 0.7, v - r * 0.7, v + r * 0.7, 0.04, C.pond);
            placed.push([u, v, r + 0.4]);
            spot(u - Math.sign(u) * (r + 0.6), v, u > 0 ? 90 : -90, 'loiter');
          }
          let n = count(C.benches);
          for (const [u, v, deg] of shuffle([[pw + 0.45, -hd * 0.55, -90], [-pw - 0.45, hd * 0.55, 90], [hw * 0.55, pw + 0.45, 180], [-hw * 0.55, -pw - 0.45, 0]])) if (n-- > 0) { bench(u, v, deg); placed.push([u, v, 1.2]); }
          scatter(count(C.trees), 1.5, (u, v) => tree(u, v));
          scatter(count(C.bushes), 1.2, (u, v) => hide('bush', u, v));
          if (chance(C.lampChance)) lamp(pw + 0.35, pw + 0.35);
        },
        // an open square: a fountain, benches, lamps, people standing about
        plaza() {
          const C = G.plaza, r = C.fountainRadius;
          ground(-hw, hw, -hd, hd, C.paving);
          shape('cyl', 0, 0.25, 0, { r, h: 0.5, colour: 'lavender' });
          shape('cyl', 0, 0.28, 0, { r: r - 0.25, h: 0.5, colour: C.water });
          shape('cyl', 0, 0.9, 0, { r: 0.28, h: 1.8, colour: 'lavender' });
          shape('ball', 0, 1.9, 0, { r: 0.42, colour: C.water });
          box(-r * 0.85, r * 0.85, -r * 0.85, r * 0.85, 0.3, 'lavender');
          const ring = Math.min(4.2, hw - 1, hd - 1);
          for (const [u, v] of [[0, -ring], [0, ring], [-ring, 0], [ring, 0]]) wp(u, v, true);
          const corners = shuffle([[-1, -1], [1, -1], [-1, 1], [1, 1]]);
          corners.slice(0, C.benches).forEach(([a, b], i) => { if (i % 2) bench(a * (hw - 2.2), b * (hd - 0.5), b > 0 ? 180 : 0); else bench(a * (hw - 0.5), b * (hd - 2.2), a > 0 ? -90 : 90); });
          corners.slice(0, count(C.lamps)).forEach(([a, b]) => lamp(a * (hw - 0.3), b * 2.4));
          for (let i = 0; i < C.loiterers; i++) { const a = rand(0, Math.PI * 2), d = r + 1.1; spot(Math.sin(a) * d, Math.cos(a) * d, a * 180 / Math.PI + 180, 'loiter'); }
          if (chance(0.6)) hide('bin', pick([-1, 1]) * (hw - 0.5), pick([-1, 1]) * 1.9);
        },
        // two rows of market stalls facing an aisle, stallholders behind their counters, a lane round the back
        market() {
          const C = G.market, n = Math.max(2, Math.floor((2 * hw - 1.5) / C.stallSpacing)), half = C.stallWidth / 2;
          ground(-hw, hw, -hd, hd, C.paving);
          for (const rowSide of [-1, 1]) for (let i = 0; i < n; i++) {
            const u = (i - (n - 1) / 2) * C.stallSpacing, s = rowSide;
            if (chance(C.emptyStallChance)) { if (chance(0.6)) crate(u, s * 2.6, 1.3, rand(1.2, 2.2)); continue; }
            const awning = pick(C.awnings);
            box(u - half, u + half, s * 1.5, s * 2.2, 0.95, 'warmBrown', { tall: false });                    // the counter
            for (const g of [-0.7, 0, 0.7]) shape('ball', u + g, 1.08, s * 1.85, { r: 0.16, colour: pick(['orange', 'alertRed', 'mint', 'butter', 'pink']) });   // things for sale
            for (const pu of [u - half, u + half]) for (const pv of [1.45, 3.7]) box(pu - 0.05, pu + 0.05, s * pv - 0.05, s * pv + 0.05, 2.3, 'cream', { solid: false });
            for (let k2 = 0; k2 < 4; k2++) box(u - half + k2 * half / 2, u - half + (k2 + 1) * half / 2, s * 1.3, s * 3.8, 2.42, k2 % 2 ? 'cream' : awning, { y0: 2.3, solid: false });
            spot(u, s * 2.95, s > 0 ? 180 : 0, 'keeper');
            if (chance(0.5)) spot(u + rand(-0.5, 0.5), s * 0.75, s > 0 ? 0 : 180, 'browse');
          }
          wp(-hw + 0.4, 0); wp(0, 0, true); wp(hw - 0.4, 0);
          for (const a of [-1, 1]) for (const b of [-1, 1]) wp(a * (hw - 0.4), b * (hd - 0.5));
          for (const b of [-1, 1]) wp(0, b * (hd - 0.5));
          for (let i = count(C.bins); i > 0; i--) hide('bin', rand(-hw + 2, hw - 2), pick([-1, 1]) * (hd - 1.55));
          lamp(-hw + 0.3, -1.25); lamp(hw - 0.3, 1.25);
        },
        // tall hedges in two rings with gaps in different places, and a quiet bench in the middle
        garden() {
          const C = G.garden, h = C.hedgeHeight, t = 0.7, g = C.openingWidth / 2, hedge = (u0, u1, v0, v1) => { if (u1 - u0 > 0.05 && v1 - v0 > 0.05) box(u0, u1, v0, v1, h, C.hedge, { tall: true }); };
          ground(-hw, hw, -hd, hd, C.grass);
          const sides = shuffle(['n', 's', 'w', 'e']), open = sides.slice(0, count(C.openings)), inner = [sides[3]];
          if (chance(0.4)) inner.push(sides[2]);
          const ring = (ru, rv, th, gaps) => {
            for (const sgn of [-1, 1]) {
              const hGap = gaps.includes(sgn < 0 ? 'n' : 's'), v0 = sgn < 0 ? -rv : rv - th, v1 = v0 + th;
              if (hGap) { hedge(-ru, -g, v0, v1); hedge(g, ru, v0, v1); } else hedge(-ru, ru, v0, v1);
              const vGap = gaps.includes(sgn < 0 ? 'w' : 'e'), u0 = sgn < 0 ? -ru : ru - th, u1 = u0 + th;
              if (vGap) { hedge(u0, u1, -rv + th, -g); hedge(u0, u1, g, rv - th); } else hedge(u0, u1, -rv + th, rv - th);
            }
          };
          ring(hw, hd, t, open);
          const ru = hw - 3.5, rv = hd - 3.5, path = 2.45;
          ring(ru, rv, 0.6, inner);
          for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) wp(a * (hw - path), b * (hd - path));
          wp(0, 0, true);
          for (const l of inner) { if (l === 'n') wp(0, -rv + 0.3); if (l === 's') wp(0, rv - 0.3); if (l === 'w') wp(-ru + 0.3, 0); if (l === 'e') wp(ru - 0.3, 0); }
          const cu = ru - 0.6, cv = rv - 0.6;   // the clearing
          if (!inner.includes('n')) bench(0, -cv + 0.35, 0); else if (!inner.includes('s')) bench(0, cv - 0.35, 180);
          if (cu > 2.2 && cv > 2.2) hide('bush', pick([-1, 1]) * (cu - 0.6), (inner.includes('s') ? -1 : 1) * (cv - 0.6));
          for (const [a, b] of shuffle([[-1, -1], [1, -1], [-1, 1], [1, 1]]).slice(0, count(C.bushes))) hide('bush', a * (hw - 1.25), b * (hd - 1.25));
        },
        // parked cars in bays either side of an aisle
        carpark() {
          const C = G.carpark, n = Math.floor(2 * hw / C.bayWidth), bw = 2 * hw / n;
          ground(-hw, hw, -hd, hd, C.asphalt);
          const corner = [pick([0, n - 1]), pick([-1, 1])], lampAt = [corner[0] ? 0 : n - 1, -corner[1]];
          for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {
            const u = -hw + i * bw;
            box(u - 0.06, u + 0.06, s > 0 ? hd - 4.4 : -hd, s > 0 ? hd : -hd + 4.4, 0.04, C.line, { solid: false });
            if (i === n) continue;
            const mid = u + bw / 2, v = s * (hd - 2.3);
            if (i === corner[0] && s === corner[1]) { hide('bin', mid, s * (hd - 0.6)); continue; }
            if (i === lampAt[0] && s === lampAt[1]) { lamp(mid, s * (hd - 0.4)); continue; }
            if (chance(C.carChance)) { const r = rect(mid - 0.9, mid + 0.9, v - 1.9, v + 1.9); car(r.x0, r.x1, r.z0, r.z1, chance(C.vanChance)); }
            else if (chance(0.2)) spot(mid, v, s > 0 ? 180 : 0, 'loiter');
          }
          wp(-hw + 0.4, 0); wp(0, 0, true); wp(hw - 0.4, 0);
        },
        // a building you can go inside: a store with shelves, a cafe with tables, or a warehouse with two doors
        shop() {
          const C = G.shop, kind = pick(C.kinds), u0 = -hw + 0.6, u1 = hw - 0.6, v0 = -hd + 0.6, v1 = hd - 1.4, H = C.height, w = u1 - u0;
          const du = kind === 'warehouse' ? w / 3 * pick([-1, 0, 1]) : rand(1.2, hw - 2.4), doors = [{ side: 's', at: du, width: C.doorWidth }];
          const backCol = pick([0, 1, 2]), frontCol = Math.round(du / (w / 3)) + 1;
          if (kind === 'warehouse') doors.push({ side: 'n', at: u0 + w / 3 * (backCol + 0.5), width: C.doorWidth + 0.4 });
          lot.kind = kind;
          room(u0, u1, v0, v1, doors, { kind, h: H, wall: pick(C.walls), floor: C.floors[kind], sign: kind === 'cafe' ? 'peach' : kind === 'store' ? 'butter' : 'sky' });
          wp(du, v1 + 0.9); wp(du, v1 - 1.0);
          lamp((u0 + u1) / 2, (v0 + v1) / 2, H - 0.35);
          if (chance(0.6)) hide('bin', -Math.sign(du || 1) * (hw - 1.2), v1 + 0.55);
          if (kind === 'store') {
            // the counter by the door, the shopkeeper behind it, rows of tall shelves with aisles between
            box(u0 + 0.5, u0 + 2.9, v1 - 2.3, v1 - 1.6, 1, C.shelf, { tall: false });
            spot(u0 + 1.7, v1 - 0.95, 180, 'keeper');
            const n = Math.max(2, Math.floor((w - 3.8) / 2.4) + 1), step = (w - 3.8) / (n - 1), sv0 = v0 + 1.6, sv1 = v1 - 3.4;
            for (let i = 0; i < n; i++) {
              const su = u0 + 1.9 + i * step;
              box(su - 0.3, su + 0.3, sv0, sv1, 1.8, C.shelf, { tall: true });
              for (let j = 0; j < 3; j++) shape('ball', su, 1.95, sv0 + (sv1 - sv0) * (j + 0.5) / 3, { r: 0.2, colour: pick(['orange', 'mint', 'pink', 'butter', 'sky']) });
            }
            for (let i = 0; i <= n; i++) {
              const au = i === 0 ? u0 + 0.95 : i === n ? u1 - 0.95 : u0 + 1.9 + (i - 0.5) * step;
              wp(au, v0 + 0.95); wp(au, v1 - 2.85, i > 0);
              if (i > 0 && i < n && chance(0.6)) spot(au + 0.2, rand(sv0 + 0.5, sv1 - 0.5), -90, 'browse');
            }
          } else if (kind === 'cafe') {
            // the counter along the back wall, tables with two stools each
            box(-2, 2, v0 + 1.3, v0 + 2.0, 1, C.shelf, { tall: false });
            spot(0, v0 + 0.85, 0, 'keeper');
            wp(0, v0 + 2.9, true); wp(0, (v0 + v1) / 2 + 1);
            const tu = Math.max(2.4, w / 4);
            for (const a of [-1, 1]) for (const tv of [v0 + 4, v1 - 2.2]) {
              if (tv - v0 < 3.6 || (a * tu > du - 1.6 && a * tu < du + 1.6 && tv > v1 - 2.5)) continue;
              shape('cyl', a * tu, 0.72, tv, { r: 0.6, h: 0.08, colour: 'cream' });
              box(a * tu - 0.12, a * tu + 0.12, tv - 0.12, tv + 0.12, 0.7, 'warmBrown');
              for (const e of [-1, 1]) { shape('cyl', a * tu + e * 1.0, 0.2, tv, { r: 0.22, h: 0.4, colour: pick(G.market.awnings) }); seat(a * tu + e * 1.0, tv, e > 0 ? -90 : 90, 0.22); }
            }
          } else {
            // crates and clutter, with a way through from the front door to the back door
            const keep = [[frontCol, 2], [backCol, 0], [0, 1], [1, 1], [2, 1]];
            const free = clutter(u0 + 0.5, u1 - 0.5, v0 + 0.5, v1 - 0.5, keep, C.crateChance, ['crates', 'crates', 'crates', 'bin', 'pipes']);
            if (free.length) { const [fu, fv] = pick(free); spot(fu, fv, pick([0, 90, 180, -90]), 'loiter'); }
            wp(u0 + w / 3 * (backCol + 0.5), v0 - 0.9);
          }
        },
        // a fenced yard full of crates, with a gate at each end
        yard() {
          const C = G.yard, t = 0.2, gw = C.gateWidth / 2, w = 2 * hw - 1, front = pick([0, 1, 2]), back = pick([0, 1, 2]);
          const gu = c2 => -hw + 0.5 + w / 3 * (c2 + 0.5), fence = (a, b, c2, d) => { if (b - a > 0.05 && d - c2 > 0.05) box(a, b, c2, d, C.fenceHeight, C.fence, { tall: true }); };
          ground(-hw, hw, -hd, hd, C.ground);
          fence(-hw, gu(back) - gw, -hd, -hd + t); fence(gu(back) + gw, hw, -hd, -hd + t);
          fence(-hw, gu(front) - gw, hd - t, hd); fence(gu(front) + gw, hw, hd - t, hd);
          fence(-hw, -hw + t, -hd + t, hd - t); fence(hw - t, hw, -hd + t, hd - t);
          const keep = [[front, 2], [back, 0], [0, 1], [1, 1], [2, 1]];
          const free = clutter(-hw + 0.5, hw - 0.5, -hd + 0.5, hd - 0.5, keep, C.crateChance, ['crates', 'crates', 'pipes', 'van', 'bin', 'bin']);
          wp(gu(front), hd + 0.5); wp(gu(back), -hd - 0.5);
          if (free.length) { const [fu, fv] = free[0]; spot(fu, fv, pick([0, 90, 180, -90]), 'loiter'); }
          if (free.length > 1 && chance(C.lampChance)) lamp(free[1][0], free[1][1]);
        }
      })[lot.type]();
      // a waypoint on the pavement outside the middle of each side, so every lot joins on to its streets
      for (const l of ['n', 's', 'w', 'e']) entry(l);
    }
    return B;
  }

  // Join up the walking routes now that World knows what's solid. A lot's waypoints (and the street
  // nodes at its four sides) are joined wherever there's a clear line to walk. Anything that can't be
  // reached from where the night starts is thrown away.
  function link(B, G) {
    const N = B.walkNodes, pad = G.walkerPad, have = new Set(B.walkEdges.map(e => e.join('|')));
    const clear = (a, b) => !World.blocked(N[a].x, N[a].z, N[b].x, N[b].z, pad, false);
    for (const id of Object.keys(N)) if (id[0] === 'L' && !World.free(N[id].x, N[id].z, pad * 0.9)) delete N[id];
    for (const lot of B.lots) {
      const mine = lot.nodes.filter(id => N[id]), gates = Object.values(lot.gates), all = mine.concat(gates);
      for (let i = 0; i < mine.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = mine[i], b = all[j];
        if (have.has(a + '|' + b) || Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z) > G.linkDistance || !clear(a, b)) continue;
        have.add(a + '|' + b); B.walkEdges.push([a, b]);
      }
    }
    B.walkEdges = B.walkEdges.filter(([a, b]) => N[a] && N[b] && clear(a, b));
    // flood out from the street by the van
    const next = {};
    for (const [a, b] of B.walkEdges) { (next[a] = next[a] || []).push(b); (next[b] = next[b] || []).push(a); }
    let start = null, best = Infinity;
    for (const id in N) { const d = Math.hypot(N[id].x - B.playerStart.x, N[id].z - B.playerStart.z); if (d < best && next[id]) { best = d; start = id; } }
    const seen = new Set([start]), todo = [start];
    while (todo.length) for (const n of next[todo.pop()] || []) if (!seen.has(n)) { seen.add(n); todo.push(n); }
    for (const id of Object.keys(N)) if (!seen.has(id)) delete N[id];
    B.walkEdges = B.walkEdges.filter(([a, b]) => N[a] && N[b]);
    B.exitNodes = B.exitNodes.filter(id => N[id]);
    B.policeRoute = B.policeRoute.filter(id => N[id]);
    B.noSpawnNodes = Object.keys(N).filter(id => Math.hypot(N[id].x - B.playerStart.x, N[id].z - B.playerStart.z) < G.noSpawnRadius);
    // people need somewhere clear to stand, and somewhere clear to get up to from a seat
    B.spots = B.spots.filter(s => World.free(s.x, s.z, 0.3));
    B.seats = B.seats.filter(s => !s.stand || World.free(s.stand.x, s.stand.z, 0.3));
    return B;
  }

  return { make, link };
})();
