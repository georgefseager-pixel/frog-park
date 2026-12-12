// ============================================================
// world.js — the places of the Academy, and moving between them
// ============================================================
// Each place (the Cloister Quad, the Great Hall, the schoolroom, the library,
// the dormitory corridor, your room) is built once, the first time you go
// there, and only the one you are in is in the scene. A place is an object:
//   id, name, indoor           which one, what it's called, roofed or not
//   build(group)               make it (props into the group)
//   boxes, circles             what's solid, on the ground plan
//   interactables              things to examine, doors, seats, beds
//   doors                      [{ id, to, toDoor, x, z, inX, inZ }]: x,z is the
//                              doorway, inX,inZ the step just inside
//   spots                      { activity: [{ x, z, fx, fz, kind, seat }] }
//   bounds                     where the camera may be { minX, maxX, minZ, maxZ, maxY }
//   heightAt, placeAt, route, update (all optional)
// Every place carries exactly four point lights, so the shaders never need
// rebuilding when you walk through a door.
//
// GW.world (the place you are in):
//   resolve(pos, radius)  push a walker out of walls and props
//   heightAt(x, z)        ground height
//   placeAt(x, z)         the name of where you're standing
//   route(from, to)       waypoints for a walker
//   enter(id)             switch places (call behind a fade)

GW.world = (function () {
  const api = { places: {}, current: null };
  let scene;

  api.register = function (place) {
    place.boxes = place.boxes || []; place.circles = place.circles || [];
    place.interactables = place.interactables || []; place.doors = place.doors || []; place.spots = place.spots || {};
    api.places[place.id] = place;
    return place;
  };

  api.build = function (s) { scene = s; api.enter("quad"); };

  function ensure(place) {
    if (place.group) return;
    place.group = new THREE.Group();
    place.group.name = place.id;
    place.build(place.group);
    let lights = 0;
    place.group.traverse(o => { if (o.isPointLight) lights++; });
    if (lights !== 4) console.warn(place.id + " has " + lights + " point lights; every place should have 4");
  }
  api.enter = function (id) {
    const next = api.places[id];
    if (!next) throw new Error("No such place: " + id);
    if (api.current && api.current.group) scene.remove(api.current.group);
    ensure(next);
    scene.add(next.group);
    api.current = next;
    GW.sky.setIndoor(!!next.indoor);
    return next;
  };
  api.place = (id) => { const p = api.places[id]; ensure(p); return p; };

  Object.defineProperty(api, "interactables", { get: () => api.current.interactables });
  Object.defineProperty(api, "doors", { get: () => api.current.doors });
  Object.defineProperty(api, "spots", { get: () => api.current.spots });
  Object.defineProperty(api, "cameraBounds", { get: () => api.current.bounds });

  // Push a walker (a circle on the ground) out of anything solid
  api.resolve = function (pos, radius) {
    const P = api.current;
    for (let pass = 0; pass < 2; pass++) {
      for (const c of P.circles) {
        const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz), min = c.r + radius;
        if (d < min) {
          if (d < 1e-5) { pos.x += min; continue; }
          pos.x = c.x + dx / d * min; pos.z = c.z + dz / d * min;
        }
      }
      for (const b of P.boxes) {
        const cx = GW.clamp(pos.x, b.minX, b.maxX), cz = GW.clamp(pos.z, b.minZ, b.maxZ);
        const dx = pos.x - cx, dz = pos.z - cz, d = Math.hypot(dx, dz);
        if (d >= radius) continue;
        if (d > 1e-5) { pos.x = cx + dx / d * radius; pos.z = cz + dz / d * radius; continue; }
        // inside the box: leave by the nearest side
        const l = pos.x - b.minX, r = b.maxX - pos.x, n = pos.z - b.minZ, s = b.maxZ - pos.z, m = Math.min(l, r, n, s);
        if (m === l) pos.x = b.minX - radius; else if (m === r) pos.x = b.maxX + radius;
        else if (m === n) pos.z = b.minZ - radius; else pos.z = b.maxZ + radius;
      }
    }
  };
  api.heightAt = (x, z) => api.current.heightAt ? api.current.heightAt(x, z) : 0;
  api.placeAt = (x, z) => api.current.placeAt ? api.current.placeAt(x, z) : api.current.name;
  api.route = (from, to) => api.current.route ? api.current.route(from, to) : [{ x: to.x, z: to.z }];
  api.update = function (dt, time, night) { if (api.current.update) api.current.update(dt, time, night); };

  // ---------- Helpers for building places ----------
  // A room in a "long tables" layout: walkers keep to lanes (aisles that run
  // along z) and cross between them only at the ends.
  api.laneRoute = function (lanes, crossZ) {
    return function (from, to) {
      const lane = (x) => lanes.reduce((b, l) => Math.abs(l - x) < Math.abs(b - x) ? l : b, lanes[0]);
      const lf = lane(from.x), lt = lane(to.x);
      const cz = crossZ.reduce((b, c) => Math.abs(c - from.z) + Math.abs(c - to.z) < Math.abs(b - from.z) + Math.abs(b - to.z) ? c : b, crossZ[0]);
      const pts = [];
      if (lf === lt) { pts.push({ x: lf, z: from.z }, { x: lt, z: to.z }); }
      else pts.push({ x: lf, z: from.z }, { x: lf, z: cz }, { x: lt, z: cz }, { x: lt, z: to.z });
      pts.push({ x: to.x, z: to.z });
      // drop points that are where we already are
      const out = [];
      let px = from.x, pz = from.z;
      for (const p of pts) { if (Math.hypot(p.x - px, p.z - pz) > 0.3) { out.push(p); px = p.x; pz = p.z; } }
      if (!out.length) out.push({ x: to.x, z: to.z });
      return out;
    };
  };
  return api;
})();
