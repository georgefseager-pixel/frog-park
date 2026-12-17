// Nav: finding a way round the block. Everyone who walks with a purpose (fleeing civilians, police)
// uses the walking-route network from data/block.js, plus straight lines where the way is clear.
const Nav = (() => {
  let B, N;
  const PAD = 0.38;   // a walker's half-width, for "can I walk this line?"

  function create(block) {
    B = block; N = B.walkNodes;
    for (const id in N) { N[id].id = id; N[id].next = []; }
    for (const [a, b] of B.walkEdges) { N[a].next.push(b); N[b].next.push(a); }
  }
  const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  // shortest way between two nodes: { ids, length }
  function path(from, to) {
    const dist = { [from]: 0 }, prev = {}, todo = new Set(Object.keys(N));
    while (todo.size) {
      let u = null;
      for (const id of todo) if (dist[id] !== undefined && (u === null || dist[id] < dist[u])) u = id;
      if (u === null || u === to) break;
      todo.delete(u);
      for (const v of N[u].next) { const d = dist[u] + gap(N[u], N[v]); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } }
    }
    const ids = [to];
    while (ids[0] !== from && prev[ids[0]]) ids.unshift(prev[ids[0]]);
    return { ids, length: dist[to] === undefined ? Infinity : dist[to] };
  }

  // the closest node you could walk straight to
  function nearestNode(x, z) {
    let best = null, bestD = Infinity, any = null, anyD = Infinity;
    for (const id in N) {
      const d = Math.hypot(N[id].x - x, N[id].z - z);
      if (d < anyD) { any = id; anyD = d; }
      if (d < bestD && !World.blocked(x, z, N[id].x, N[id].z, PAD, false)) { best = id; bestD = d; }
    }
    return best || any;
  }

  // a list of points to walk through to get from one place to another
  function routeTo(x0, z0, x1, z1) {
    if (!World.blocked(x0, z0, x1, z1, PAD, false)) return [{ x: x1, z: z1 }];
    const a = nearestNode(x0, z0), b = nearestNode(x1, z1);
    const pts = path(a, b).ids.map(id => ({ x: N[id].x, z: N[id].z, node: id }));
    pts.push({ x: x1, z: z1 });
    // skip early points we can already walk straight past, so re-planning never doubles back
    while (pts.length > 1 && !World.blocked(x0, z0, pts[1].x, pts[1].z, PAD, false)) pts.shift();
    return pts;
  }
  function routeToNode(x0, z0, id) {
    const a = nearestNode(x0, z0);
    return path(a, id).ids.map(i => ({ x: N[i].x, z: N[i].z, node: i }));
  }
  // which of these nodes is the shortest walk away?
  function closestOf(x, z, ids) {
    const a = nearestNode(x, z);
    let best = ids[0], bestLen = Infinity;
    for (const id of ids) { const len = path(a, id).length; if (len < bestLen) { best = id; bestLen = len; } }
    return best;
  }

  function turn(agent, want, dt, degPerSec) {
    let d = want - agent.facing;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const max = degPerSec * Math.PI / 180 * dt;
    agent.facing += Math.max(-max, Math.min(max, d));
  }
  const faceTo = (agent, x, z, dt, degPerSec) => turn(agent, Math.atan2(x - agent.group.position.x, z - agent.group.position.z), dt, degPerSec);

  // Walk along agent.route. Returns true once the route is finished.
  function follow(agent, dt, speed, degPerSec) {
    const pos = agent.group.position;
    let left = speed * dt;
    while (agent.route && agent.route.length && left > 0) {
      const t = agent.route[0], dx = t.x - pos.x, dz = t.z - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.01) turn(agent, Math.atan2(dx, dz), dt, degPerSec);
      if (d <= left) { pos.x = t.x; pos.z = t.z; left -= d; agent.lastNode = t.node || agent.lastNode; agent.route.shift(); }
      else { pos.x += dx / d * left; pos.z += dz / d * left; left = 0; }
    }
    return !agent.route || agent.route.length === 0;
  }

  return { create, path, nearestNode, routeTo, routeToNode, closestOf, turn, faceTo, follow, get nodes() { return N; } };
})();
