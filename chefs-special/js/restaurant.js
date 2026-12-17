// Restaurant: turns data/restaurant.js into a block World can build (walls, floors, tables, kitchen
// equipment, empty slots), and knows where the otter stands for each job.
const Restaurant = (() => {
  let R;
  // which tables are yours: the first three, then one more per 'tables' upgrade, then the patio's
  function owned() {
    const inside = R.tables.filter(t => !t.patio), base = inside.filter(t => t.owned).length;
    return inside.slice(0, base + Upgrades.level('tables')).concat(Upgrades.level('patio') ? R.tables.filter(t => t.patio) : []);
  }
  function block(data) {
    R = data;
    const b = R.building, t = b.wallThickness, H = b.wallHeight, d = R.door, T = R.table;
    const B = { bounds: R.bounds, groundColour: R.groundColour, van: R.van, playerStart: R.playerStart,
      grounds: [R.street, R.kitchenFloor, R.diningFloor], boxes: [], shapes: [], trees: R.trees, lamps: R.lamps.map(l => Object.assign({ indoor: true }, l)), hidingSpots: [] };
    const box = (x0, x1, z0, z1, y1, colour, o) => B.boxes.push(Object.assign({ x0, x1, z0, z1, y0: 0, y1, colour, solid: true }, o || {}));
    // three full walls, and a low one at the front so you can see in, with a gap for the door
    box(b.x0, b.x1, b.z0, b.z0 + t, H, b.wall, { tall: true });
    const P = R.patio, patio = Upgrades.level('patio') > 0;
    if (patio) {
      // the side door, the paving and a low fence round two sides (the street side is open for customers)
      box(b.x0, b.x0 + t, b.z0 + t, P.doorZ0, H, b.wall, { tall: true });
      box(b.x0, b.x0 + t, P.doorZ1, b.z1, H, b.wall, { tall: true });
      B.grounds.push({ x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, colour: P.colour, y: 0.03 });
      B.grounds.push({ x0: P.x0 + 2, x1: P.x1 - 2, z0: P.z1, z1: R.street.z0, colour: P.colour, y: 0.03 });
      box(P.x0, P.x0 + 0.2, P.z0, P.z1, P.fenceHeight, P.fence);
      box(P.x0, P.x1, P.z0, P.z0 + 0.2, P.fenceHeight, P.fence);
      B.lamps.push({ x: P.x0 + 0.6, z: P.z0 + 0.6, y: 2.9, power: 0.1 });
    } else box(b.x0, b.x0 + t, b.z0 + t, b.z1, H, b.wall, { tall: true });
    box(b.x1 - t, b.x1, b.z0 + t, b.z1, H, b.wall, { tall: true });
    box(b.x0 + t, d.x - d.width / 2, b.z1 - t, b.z1, b.frontWallHeight, b.trim);
    box(d.x + d.width / 2, b.x1 - t, b.z1 - t, b.z1, b.frontWallHeight, b.trim);
    B.grounds.push({ x0: d.x - d.width / 2, x1: d.x + d.width / 2, z0: b.z1, z1: R.street.z0, colour: R.diningFloor.colour, y: 0.03 });   // the path to the door
    // the pass: a counter between kitchen and dining room
    const p = R.passCounter;
    box(p.x0, p.x1, p.z0, p.z1, p.height, p.colour);
    // kitchen equipment
    for (const id in R.stations) {
      const s = R.stations[id];
      if (id !== 'plate') box(s.x - s.width / 2, s.x + s.width / 2, s.z - 0.45, s.z + 0.45, 0.95, s.colour);
    }
    const c = R.stations.chop, st = R.stations.stir, pl = R.stations.plate;
    box(c.x - 0.6, c.x + 0.6, c.z - 0.3, c.z + 0.3, 1.02, '#E3C9A4', { y0: 0.95, solid: false });                       // the board
    for (const dx of [-0.5, 0.5]) B.shapes.push({ kind: 'cyl', x: st.x + dx, y: 0.97, z: st.z, r: 0.3, h: 0.05, colour: '#1A2038' });   // hobs
    B.shapes.push({ kind: 'cyl', x: st.x - 0.5, y: 1.2, z: st.z, r: 0.34, h: 0.42, colour: '#CDB8F0' });                 // the pot
    for (const sl of R.passSlots) B.shapes.push({ kind: 'cyl', x: sl.x, y: p.height + 0.01, z: sl.z, r: 0.38, h: 0.02, colour: '#E3C9A4' });   // mats on the pass where finished plates wait
    for (const [tx, tz] of [[c.x - 0.25, c.z], [c.x + 0.2, c.z + 0.05], [pl.x - 3.3, pl.z], [pl.x - 3.0, pl.z + 0.1]]) box(tx - 0.13, tx + 0.13, tz - 0.13, tz + 0.13, 1.28, '#FFF8EA', { y0: 1.02, solid: false });   // blocks of tofu
    box(R.pantry.x - 0.6, R.pantry.x + 0.6, R.pantry.z - 0.5, R.pantry.z + 0.5, 2.1, R.pantry.colour);                   // the pantry
    // tables you own, and the outlines of the places where more could go
    const mine = owned(), decor = Upgrades.level('decor'), Dc = R.decor;
    for (const tb of R.tables) {
      if (!mine.includes(tb)) { if (!tb.patio) B.grounds.push({ x0: tb.x - 0.9, x1: tb.x + 0.9, z0: tb.z - 1.4, z1: tb.z + 0.9, colour: R.slotColour, y: 0.035 }); continue; }
      B.shapes.push({ kind: 'cyl', x: tb.x, y: T.height, z: tb.z, r: T.radius, h: 0.08, colour: T.colour });
      box(tb.x - 0.1, tb.x + 0.1, tb.z - 0.1, tb.z + 0.1, T.height, '#8A5A44');
      B.shapes.push({ kind: 'cyl', x: tb.x, y: 0.2, z: tb.z + T.seatOffsetZ, r: 0.26, h: 0.4, colour: T.stoolColour });
      if (decor >= 3) { B.shapes.push({ kind: 'cyl', x: tb.x + 0.45, y: T.height + 0.12, z: tb.z - 0.35, r: 0.06, h: 0.16, colour: '#A9D8F0' }); B.shapes.push({ kind: 'ball', x: tb.x + 0.45, y: T.height + 0.27, z: tb.z - 0.35, r: 0.1, colour: Dc.flowerColour }); }
    }
    // kitchen kit you've bought sits in its slot; the rest are still outlines
    R.equipmentSlots.forEach((s, i) => {
      const id = Object.keys(R.equipment).find(k => R.equipment[k].slot === i && Upgrades.level(k) > 0);
      if (!id) return B.grounds.push({ x0: s.x - 1, x1: s.x + 1, z0: s.z - 0.45, z1: s.z + 0.45, colour: '#B7CCD8', y: 0.035 });
      box(s.x - 1, s.x + 1, s.z - 0.45, s.z + 0.45, 0.95, '#C9B8A0');
      if (id === 'steamer') for (const k of [0, 1, 2]) B.shapes.push({ kind: 'cyl', x: s.x, y: 1.06 + k * 0.2, z: s.z, r: 0.4 - k * 0.03, h: 0.18, colour: k % 2 ? '#FFF4E0' : R.equipment[id].colour });
      else { box(s.x - 0.8, s.x + 0.8, s.z - 0.35, s.z + 0.35, 1.08, R.equipment[id].colour, { y0: 0.95, solid: false }); for (const dx of [-0.5, -0.25, 0, 0.25, 0.5]) box(s.x + dx - 0.04, s.x + dx + 0.04, s.z - 0.3, s.z + 0.3, 1.11, '#1A2038', { y0: 1.08, solid: false }); }
    });
    // decor, by level: pot plants, then rugs and lanterns (flowers on the tables are above)
    if (decor >= 1) for (const pl of Dc.plants) { B.shapes.push({ kind: 'cyl', x: pl.x, y: 0.22, z: pl.z, r: 0.26, h: 0.44, colour: Dc.potColour }); B.shapes.push({ kind: 'ball', x: pl.x, y: 0.85, z: pl.z, r: 0.42, colour: Dc.plantColour }); }
    if (decor >= 2) {
      for (const r of Dc.rugs) B.grounds.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, colour: Dc.rugColour, y: 0.04 });
      for (const l of Dc.lanterns) box(l.x - 0.14, l.x + 0.14, l.z - 0.14, l.z + 0.14, 2.3, Dc.lanternColour, { y0: 1.9, solid: false, glow: true });
    }
    return B;
  }
  return {
    block,
    tables: () => owned().map(t => ({ x: t.x, z: t.z, patio: !!t.patio, seat: { x: t.x, y: R.table.seatHeight, z: t.z + R.table.seatOffsetZ } })),
    // tables and stools are in the way: you walk round them
    colliders: () => owned().flatMap(t => [{ x0: t.x - R.table.collider, x1: t.x + R.table.collider, z0: t.z - R.table.collider, z1: t.z + R.table.collider },
      { x0: t.x - 0.3, x1: t.x + 0.3, z0: t.z + R.table.seatOffsetZ - 0.3, z1: t.z + R.table.seatOffsetZ + 0.3 }]),
    plants: () => Upgrades.level('decor') >= 1 ? R.decor.plants.map(p => ({ x0: p.x - 0.3, x1: p.x + 0.3, z0: p.z - 0.3, z1: p.z + 0.3 })) : [],
    stand: id => ({ x: R.stations[id].x, z: R.stations[id].standZ, faceZ: R.stations[id].z }),
    get data() { return R; }
  };
})();
