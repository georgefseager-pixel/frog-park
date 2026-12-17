// Restaurant: turns data/restaurant.js into a block World can build (walls, floors, tables, kitchen
// equipment, empty slots), and knows where the otter stands for each job.
const Restaurant = (() => {
  let R;
  function block(data) {
    R = data;
    const b = R.building, t = b.wallThickness, H = b.wallHeight, d = R.door, T = R.table;
    const B = { bounds: R.bounds, groundColour: R.groundColour, van: R.van, playerStart: R.playerStart,
      grounds: [R.street, R.kitchenFloor, R.diningFloor], boxes: [], shapes: [], trees: R.trees, lamps: R.lamps.map(l => Object.assign({ indoor: true }, l)), hidingSpots: [] };
    const box = (x0, x1, z0, z1, y1, colour, o) => B.boxes.push(Object.assign({ x0, x1, z0, z1, y0: 0, y1, colour, solid: true }, o || {}));
    // three full walls, and a low one at the front so you can see in, with a gap for the door
    box(b.x0, b.x1, b.z0, b.z0 + t, H, b.wall, { tall: true });
    box(b.x0, b.x0 + t, b.z0 + t, b.z1, H, b.wall, { tall: true });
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
    for (const tb of R.tables) {
      if (!tb.owned) { B.grounds.push({ x0: tb.x - 0.9, x1: tb.x + 0.9, z0: tb.z - 1.4, z1: tb.z + 0.9, colour: R.slotColour, y: 0.035 }); continue; }
      B.shapes.push({ kind: 'cyl', x: tb.x, y: T.height, z: tb.z, r: T.radius, h: 0.08, colour: T.colour });
      box(tb.x - 0.1, tb.x + 0.1, tb.z - 0.1, tb.z + 0.1, T.height, '#8A5A44');
      B.shapes.push({ kind: 'cyl', x: tb.x, y: 0.2, z: tb.z + T.seatOffsetZ, r: 0.26, h: 0.4, colour: T.stoolColour });
    }
    for (const s of R.equipmentSlots) B.grounds.push({ x0: s.x - 1, x1: s.x + 1, z0: s.z - 0.45, z1: s.z + 0.45, colour: '#B7CCD8', y: 0.035 });
    return B;
  }
  return {
    block,
    tables: () => R.tables.filter(t => t.owned).map(t => ({ x: t.x, z: t.z, seat: { x: t.x, y: R.table.seatHeight, z: t.z + R.table.seatOffsetZ } })),
    // tables and stools are in the way: you walk round them
    colliders: () => R.tables.filter(t => t.owned).flatMap(t => [{ x0: t.x - R.table.collider, x1: t.x + R.table.collider, z0: t.z - R.table.collider, z1: t.z + R.table.collider },
      { x0: t.x - 0.3, x1: t.x + 0.3, z0: t.z + R.table.seatOffsetZ - 0.3, z1: t.z + R.table.seatOffsetZ + 0.3 }]),
    stand: id => ({ x: R.stations[id].x, z: R.stations[id].standZ, faceZ: R.stations[id].z }),
    get data() { return R; }
  };
})();
