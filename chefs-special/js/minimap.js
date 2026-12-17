// Minimap: a round map in the corner, centred on the otter and turned so that "up" is the way the
// camera faces. Shows walls, rooms, hiding spots, everyone nearby (coloured by how much they've
// noticed), bodies, stains and the van. The van and anyone alerted stay pinned to the rim when
// they are off the map, so you always know which way they are.
const Minimap = (() => {
  let T, M, canvas, g, size = 0;
  const DOWN = ['grabbed', 'stunned', 'carried', 'stored', 'stashed', 'gone'];

  function create(tuning) {
    T = tuning; M = T.minimap;
    canvas = document.getElementById('minimap'); g = canvas.getContext('2d');
  }

  function update() {
    const B = World.block, show = M.enabled && B && !Night.over && !document.body.classList.contains('day');
    canvas.hidden = !show;
    if (!show) return;
    const css = canvas.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (size !== css * dpr) { size = css * dpr; canvas.width = canvas.height = size; }
    const c = size / 2, R = c - 3 * dpr, s = R / M.radiusMetres, pal = T.palette;
    const P = Player.position, yaw = GameCamera.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
    // world (x, z) -> map pixels, relative to the centre
    const at = (x, z) => { const dx = x - P.x, dz = z - P.z; return [(-fz * dx + fx * dz) * s, -(fx * dx + fz * dz) * s]; };

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.save();
    g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = M.outside; g.fillRect(0, 0, size, size);
    // the same turn and scale as at(), so the block's boxes can be drawn straight from their world coordinates
    const a = -fz * s, b = -fx * s, cc = fx * s, d = -fz * s;
    g.setTransform(a, b, cc, d, c - (a * P.x + cc * P.z), c - (b * P.x + d * P.z));
    const rect = (o, colour) => { g.fillStyle = colour; g.fillRect(o.x0, o.z0, o.x1 - o.x0, o.z1 - o.z0); };
    rect(B.bounds, M.street);
    g.globalAlpha = 0.55;
    if (B.park) rect(B.park, B.park.colour);
    for (const o of B.grounds || []) if ((o.y || 0) > 0.015) rect(o, o.colour);
    g.globalAlpha = 1;
    for (const o of B.buildings || []) rect(o, M.building);
    for (const o of B.boxes || []) if (o.solid && o.tall) rect(o, M.wall);
    for (const r of B.rooms || []) {
      // a room you can go into: lighter floor, dark walls, gaps where the doors are
      rect(r, M.room);
      g.strokeStyle = M.building; g.lineWidth = 0.5; g.strokeRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0);
      g.fillStyle = M.room;
      for (const dr of r.doors || []) {
        const w = dr.width / 2;
        if (dr.side === 'n') g.fillRect(dr.at - w, r.z0 - 0.4, w * 2, 0.8); if (dr.side === 's') g.fillRect(dr.at - w, r.z1 - 0.4, w * 2, 0.8);
        if (dr.side === 'w') g.fillRect(r.x0 - 0.4, dr.at - w, 0.8, w * 2); if (dr.side === 'e') g.fillRect(r.x1 - 0.4, dr.at - w, 0.8, w * 2);
      }
    }
    const v = B.van; g.fillStyle = pal.mint; g.fillRect(v.x - v.length / 2, v.z - v.width / 2, v.length, v.width);
    g.setTransform(1, 0, 0, 1, 0, 0);

    const dot = (x, z, r, fill, rim, pin) => {
      let [mx, my] = at(x, z);
      const far = Math.hypot(mx, my), edge = R - r * dpr - 2 * dpr;
      if (far > edge) { if (!pin) return null; mx *= edge / far; my *= edge / far; }
      g.beginPath(); g.arc(c + mx, c + my, r * dpr, 0, Math.PI * 2);
      g.fillStyle = fill; g.fill();
      if (rim) { g.lineWidth = 1.5 * dpr; g.strokeStyle = rim; g.stroke(); }
      return [c + mx, c + my];
    };
    for (const h of B.hidingSpots || []) dot(h.x, h.z, 1.6, M.hiding);
    for (const st of Effects.stains) if (!st.gone) dot(st.x, st.z, 2.2, pal.stainRed);
    // people: a dot, and a short line showing which way they are looking
    const person = (cv, fill, rim, pin, r) => {
      const q = cv.group.position, p = dot(q.x, q.z, r, fill, rim, pin);
      if (!p) return;
      const look = at(q.x + Math.sin(cv.facing) * 3, q.z + Math.cos(cv.facing) * 3), here = at(q.x, q.z), lx = look[0] - here[0], ly = look[1] - here[1], l = Math.hypot(lx, ly) || 1;
      g.strokeStyle = fill; g.lineWidth = 1.5 * dpr; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + lx / l * 7 * dpr, p[1] + ly / l * 7 * dpr); g.stroke();
    };
    for (const cv of Civilians.all) {
      if (DOWN.includes(cv.state)) continue;
      const q = cv.group.position;
      if (cv.state === 'body') { dot(q.x, q.z, 2.6, M.body, pal.stainRed); continue; }
      const alert = cv.state === 'alerted', sus = cv.awareness >= T.perception.suspiciousAt || (!cv.friendly && ['suspicious', 'look', 'investigate', 'checkout'].includes(cv.state));
      person(cv, alert ? pal.alertRed : sus ? pal.butter : pal.cream, M.rim, alert, alert ? 3.6 : 3);
    }
    for (const cv of Police.all) {
      const chase = cv.state === 'chase', sus = cv.awareness >= T.perception.suspiciousAt || ['suspicious', 'investigate', 'lookaround'].includes(cv.state);
      person(cv, chase ? pal.alertRed : sus ? pal.butter : pal.sky, M.police, chase || sus, 3.8);
    }
    // the van, pinned to the rim when it's off the map
    const vp = at(v.x, v.z);
    if (Math.hypot(vp[0], vp[1]) > R - 8 * dpr) { const p = dot(v.x, v.z, 5, pal.mint, M.rim, true); g.fillStyle = M.rim; g.font = '800 ' + 7 * dpr + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('V', p[0], p[1] + 0.5 * dpr); }
    // the otter: an arrowhead pointing the way it faces
    const turn = Player.facing - yaw;
    g.translate(c, c); g.rotate(-turn + Math.PI);
    g.beginPath(); g.moveTo(0, 7 * dpr); g.lineTo(5 * dpr, -5 * dpr); g.lineTo(0, -2.5 * dpr); g.lineTo(-5 * dpr, -5 * dpr); g.closePath();
    g.fillStyle = M.player; g.fill(); g.lineWidth = 1.5 * dpr; g.strokeStyle = M.rim; g.stroke();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.restore();
    g.beginPath(); g.arc(c, c, R, 0, Math.PI * 2); g.lineWidth = 3 * dpr; g.strokeStyle = Police.chasing ? pal.alertRed : M.rim; g.stroke();
  }

  return { create, update };
})();
