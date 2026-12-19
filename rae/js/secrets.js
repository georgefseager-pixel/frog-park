// Secrets: things tucked away round Ealing (and in the shops) that you only find by poking about. Some hand out power-ups (buffs.js).
// The list shows every secret, with a hint for the ones still to find.
import * as THREE from 'three';
import { Builder, C, canvasTexture } from './geo.js';
import { sfx } from './sfx.js';

export const SECRETS = [
  ['goat', 'Wrong game, mate', 'Somebody is on the wrong roof. Baa.'],
  ['burrow', 'Down the rabbit hole', 'Rabbits live in holes. Haven Green, perhaps?'],
  ['golden', 'The Golden Carrot', 'Something glitters deep underground'],
  ['fairy', 'The fairy door', 'Tiny doors live at the bottom of trees'],
  ['film', 'Lights, camera, Rae', 'Ealing has a famous film studio. Hit your mark.'],
  ['icecream', 'Mr Whippy', 'Follow the chimes on Haven Green'],
  ['support', 'Emotional support', 'Someone on Haven Green could do with a sit-down and a friend'],
  ['churchbell', 'For whom the bell tolls', 'Christ the Saviour has a bell, very high up'],
  ['overcharge', 'OVERCHARGED', 'What happens if you never let go?'],
  ['phone', 'It\'s for you', 'Somewhere, a red phone box is ringing'],
  ['hopper', 'Space hopper', 'Something orange with horns, on Haven Green'],
  ['pint', 'A cheeky half', 'The taps at the Shanakee'],
  ['180', 'ONE HUNDRED AND EIGHTY', 'The Shanakee dartboard'],
  ['espresso', 'Triple shot', 'Get behind the counter at Blank Street'],
  ['spellbook', 'The forbidden book', 'Something glows in Waterstones'],
  ['bouncyballs', 'Bouncy ball bonanza', 'Sainsbury\'s has a cage that should stay shut'],
  ['steakbake', 'Steak bake of power', 'Up on top of the fridge in Greggs'],
  ['lucky', 'Lucky rabbit', 'Win big at Ladbrokes'],
  ['helium', 'Full of helium', 'The big balloon bunch at Card Factory'],
  ['mcflurry', 'It actually works?!', 'The McDonald\'s ice cream machine. Keep trying.'],
];

export function createSecrets({ scene, RAPIER, physics, world, life, player, rae, hud, toast, fx, buffs, onTeleport, avoidRoofs = [] }) {
  const sec = { place: null, where: {} };
  let found; try { found = new Set(JSON.parse(localStorage.getItem('rae-secrets') || '[]')); } catch { found = new Set(); }
  const btn = document.createElement('button'); btn.id = 'secretBtn';
  const panel = document.createElement('div'); panel.id = 'secrets';
  hud.append(btn, panel);
  const draw = () => {
    btn.textContent = `🔍 ${found.size}/${SECRETS.length}`;
    panel.innerHTML = '<b>Secrets</b>' + SECRETS.map(([id, name, hint]) => found.has(id) ? `<div class="found">★ ${name}</div>` : `<div>? <i>${hint}</i></div>`).join('') + '<small>tap to close</small>';
  };
  btn.addEventListener('click', () => panel.classList.toggle('open'));
  panel.addEventListener('click', () => panel.classList.remove('open'));
  draw();
  const v = new THREE.Vector3(), v2 = new THREE.Vector3();
  sec.found = id => {
    if (found.has(id)) return false;
    const s = SECRETS.find(q => q[0] === id); if (!s) return false;
    found.add(id); try { localStorage.setItem('rae-secrets', JSON.stringify([...found])); } catch { /* private mode */ }
    draw(); sfx('secret'); life.score(75, 'secret');
    setTimeout(() => { toast(`🔍 SECRET: ${s[1]}  (${found.size}/${SECRETS.length})`); const t = document.getElementById('toast'); if (t) { t.classList.add('secret'); clearTimeout(t._sec); t._sec = setTimeout(() => t.classList.remove('secret'), 3200); } }, 900);
    fx.burst('confetti', v.copy(player.pos).setY(player.pos.y + 0.8), 40, null, 1.1);
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); setTimeout(() => btn.classList.remove('bump'), 1900);
    return true;
  };
  sec.has = id => found.has(id);

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const add = (b, x, y, z, ry = 0, shadow = true) => { const m = b.mesh(mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; scene.add(m); return m; };
  const fixedBox = (x, y, z, sx, sy, sz, ry = 0) => physics.createCollider(RAPIER.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2).setTranslation(x, y, z).setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry)).setFriction(0.8));
  const signMesh = (text, bg, fg, w, h, font = 'bold') => {
    const tex = canvasTexture(512, Math.round(512 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.fillStyle = fg; g.font = `${font} ${Math.round(ch * 0.5)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2, cw * 0.92); }, false);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  };
  const near = (x, y, z, r, dy = 1.5) => Math.abs(player.pos.y - y) < dy && Math.hypot(player.pos.x - x, player.pos.z - z) < r;
  const free = () => player.mode !== 'held' && player.mode !== 'ride';
  const teleport = (x, y, z, vel) => {
    player.setMode('walk'); player.body.setTranslation({ x, y, z }, true); player.body.setLinvel(vel || { x: 0, y: 0, z: 0 }, true); player.pos.set(x, y, z);
    if (vel) player.toss(vel, 3);
    if (onTeleport) onTeleport();
  };

  // ---- open spots on Haven Green, spread out
  const spots = [];
  { const trees = world.trees || [], benches = world.data.benches || [];
    for (let x = -185; x < -35; x += 3) for (let y = 0; y < 150; y += 3) {
      if (!world.inPark(x, y) || world.inBuilding(x, y) || world.onRoad(x, y, 3)) continue;
      if (trees.some(t => Math.hypot(t[0] - x, t[1] - y) < 4) || benches.some(b => Math.hypot(b[0] - x, b[1] - y) < 4)) continue;
      if (!world.inPark(x + 4, y) || !world.inPark(x - 4, y) || !world.inPark(x, y + 4) || !world.inPark(x, y - 4)) continue;
      spots.push([x, y]);
    } }
  const used = [];
  const spotNear = (tx, ty) => {
    let best = null, bd = 1e9;
    for (const s of spots) { if (used.some(u => Math.hypot(u[0] - s[0], u[1] - s[1]) < 14)) continue; const d = Math.hypot(s[0] - tx, s[1] - ty); if (d < bd) { bd = d; best = s; } }
    if (best) used.push(best); return best;
  };
  const tick = [];      // per-frame updaters

  // ------------------------------------------------------------ the goat on the roof
  {
    const sp = world.spawn || [0, 0];
    const roofs = (world.roofs || []).filter(r => r.h > 4.5 && r.h < 11 && !avoidRoofs.includes(r.id)).sort((a, b) => Math.abs(Math.hypot(a.x - sp[0], a.y - sp[1]) - 45) - Math.abs(Math.hypot(b.x - sp[0], b.y - sp[1]) - 45));
    const r = roofs[0];
    if (r) {
      const body = new Builder(), wool = C('#e9e4d8'), dark = C('#3a3430'), horn = C('#8a7a5c');
      body.blob(0, 0.62, 0, 0.26, 0.24, 0.46, wool, 10, 6);
      for (const [lx, lz] of [[-0.14, -0.3], [0.14, -0.3], [-0.14, 0.3], [0.14, 0.3]]) { body.box(lx, 0.25, lz, 0.08, 0.5, 0.08, wool); body.box(lx, 0.03, lz, 0.09, 0.06, 0.09, dark); }
      body.box(0, 0.78, -0.48, 0.04, 0.16, 0.04, wool);      // tail
      const head = new Builder();
      head.blob(0, 0, 0.12, 0.12, 0.13, 0.2, wool, 9, 5); head.box(0, -0.06, 0.3, 0.13, 0.1, 0.1, C('#d9d2c4'));
      head.box(0, -0.17, 0.22, 0.03, 0.12, 0.03, C('#cfc7b6'));      // beard
      for (const s of [-1, 1]) { head.box(s * 0.06, 0.15, 0.02, 0.035, 0.18, 0.035, horn, 0); head.box(s * 0.13, 0.03, 0.06, 0.1, 0.03, 0.05, wool); head.box(s * 0.055, 0.04, 0.24, 0.025, 0.03, 0.01, C('#d6a72b')); head.box(s * 0.055, 0.04, 0.25, 0.012, 0.02, 0.005, dark); }
      const g = new THREE.Group(), bm = body.mesh(mat), hm = head.mesh(mat); bm.castShadow = hm.castShadow = true;
      hm.position.set(0, 0.86, 0.42); g.add(bm, hm); g.position.set(r.x, r.h, -r.y); scene.add(g);
      const goat = { g, hm, yaw: 0, cool: 0, butt: 0, baa: 0, wx: r.x, wy: r.y, t: 0 };
      sec.goat = goat;
      tick.push(dt => {
        goat.t += dt; goat.cool -= dt; goat.baa -= dt;
        const dx = player.pos.x - g.position.x, dz = player.pos.z - g.position.z, d = Math.hypot(dx, dz), dy = player.pos.y - g.position.y;
        let want = goat.yaw;
        if (d < 12 && Math.abs(dy) < 4) want = Math.atan2(dx, dz);
        else if (goat.t % 8 < 3) { want += dt * 0.6; }
        goat.yaw += Math.atan2(Math.sin(want - goat.yaw), Math.cos(want - goat.yaw)) * Math.min(1, dt * 4);
        g.rotation.y = goat.yaw;
        hm.rotation.x = goat.butt > 0 ? 0.7 * Math.sin((1 - goat.butt) * Math.PI) : (d > 6 ? 0.35 + Math.sin(goat.t * 3) * 0.12 : Math.sin(goat.t * 9) * 0.03);      // grazing on the roof felt
        hm.position.z = 0.42 + (goat.butt > 0 ? Math.sin((1 - goat.butt) * Math.PI) * 0.3 : 0);
        if (goat.butt > 0) goat.butt -= dt * 3;
        if (d < 30 && goat.baa < 0) { goat.baa = 6 + Math.random() * 8; sfx('baa', Math.max(0.1, 1 - d / 30)); }
        if (d < 1.5 && Math.abs(dy) < 1.4 && goat.cool <= 0 && free()) {
          goat.cool = 2.5; goat.butt = 1; sfx('baa'); sfx('thud', 0.8); fx.shake(0.4); fx.burst('fluff', player.pos, 18);
          const n = d || 1; player.toss(v.set(dx / n * 13, 9, dz / n * 13), 10);
          life.shout(v2.set(g.position.x, g.position.y + 1.4, g.position.z), ['Wrong game, mate.', 'BAAA. This is MY roof.', 'Get your own simulator.'][Math.floor(Math.random() * 3)]);
          life.score(30, 'headbutt'); sec.found('goat');
        }
      });
    }
  }

  // ------------------------------------------------------------ the rabbit hole and Rae's burrow
  const BX = -120, BY = 92, FY = -11, BW = 11, BD = 8, BH = 2.8;
  {
    const hs = spotNear(-120, 70);
    if (hs) {
      const [hx, hy] = hs, hb = new Builder();
      hb.cyl(0, 0.02, 0, 0.75, 0.75, 0.03, C('#5a4230'), 14); hb.cyl(0, 0.05, 0, 0.5, 0.5, 0.02, C('#0b0806'), 14);
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; hb.blob(Math.cos(a) * 0.8, 0.06, Math.sin(a) * 0.8, 0.22, 0.12, 0.18, C('#6b4f37'), 6, 3); }
      add(hb, hx, 0, -hy, 0, false);
      const sign = new Builder(); sign.box(0, 0.35, 0, 0.05, 0.7, 0.05, C('#6b4a2e')); sign.box(0, 0.68, 0, 0.42, 0.2, 0.03, C('#c9a46a')); add(sign, hx + 1.2, 0, -hy - 0.6, 0.4);
      const s = signMesh('NO GOATS', '#c9a46a', '#3a2416', 0.4, 0.18); s.position.set(hx + 1.2 + Math.sin(0.4) * 0.02, 0.68, -hy - 0.6 + Math.cos(0.4) * 0.02); s.rotation.y = 0.4; scene.add(s);
      let cool = 0;
      tick.push(dt => {
        cool -= dt;
        if (cool <= 0 && free() && near(hx, 0.4, -hy, 0.55, 0.8)) {
          cool = 2; sfx('whoosh'); sfx('pop'); toast('Down the rabbit hole…');
          teleport(BX, FY + 1.3, -BY + BD / 2 - 1.5); sec.found('burrow');
        }
      });
      sec.hole = [hx, hy];
    }
    // the burrow: earth walls with roots, a rug, a tiny armchair and telly, a stash of carrots and THE carrot
    const earth = C('#6b4b33'), dirt = C('#4d3525'), root = C('#8a6a48'), cx = BX, cz = -BY;
    const b = new Builder();
    b.box(cx, FY - 0.5, cz, BW + 1, 1, BD + 1, dirt);
    b.box(cx, FY + BH + 0.25, cz, BW + 1, 0.5, BD + 1, earth);
    b.box(cx, FY + BH / 2, cz - BD / 2 - 0.25, BW + 1, BH, 0.5, earth); b.box(cx, FY + BH / 2, cz + BD / 2 + 0.25, BW + 1, BH, 0.5, earth);
    b.box(cx - BW / 2 - 0.25, FY + BH / 2, cz, 0.5, BH, BD, earth); b.box(cx + BW / 2 + 0.25, FY + BH / 2, cz, 0.5, BH, BD, earth);
    fixedBox(cx, FY - 0.5, cz, BW + 1, 1, BD + 1); fixedBox(cx, FY + BH + 0.25, cz, BW + 1, 0.5, BD + 1);
    fixedBox(cx, FY + BH / 2, cz - BD / 2 - 0.25, BW + 1, BH, 0.5); fixedBox(cx, FY + BH / 2, cz + BD / 2 + 0.25, BW + 1, BH, 0.5);
    fixedBox(cx - BW / 2 - 0.25, FY + BH / 2, cz, 0.5, BH, BD); fixedBox(cx + BW / 2 + 0.25, FY + BH / 2, cz, 0.5, BH, BD);
    for (let k = 0; k < 18; k++) { const x = cx - BW / 2 + 0.5 + (k * 0.61) % (BW - 1), z = cz - BD / 2 + 0.4 + ((k * 1.37) % (BD - 0.8)); b.box(x, FY + BH - 0.25 - (k % 3) * 0.15, z, 0.06, 0.5 + (k % 3) * 0.3, 0.06, root, k); }
    for (let k = 0; k < 10; k++) b.blob(cx - BW / 2 + 0.2, FY + 0.3 + (k % 4) * 0.6, cz - BD / 2 + 0.6 + k * 0.7, 0.12, 0.2, 0.25, dirt, 6, 3);
    b.cyl(cx, FY + 0.01, cz, 2.2, 2.2, 0.02, C('#a8323a'), 20); b.cyl(cx, FY + 0.02, cz, 1.7, 1.7, 0.02, C('#d9a23a'), 20); b.cyl(cx, FY + 0.03, cz, 1.0, 1.0, 0.02, C('#a8323a'), 20);     // round rug
    // armchair and a tiny telly showing static
    b.box(cx - 2, FY + 0.18, cz - 2.6, 1.0, 0.36, 0.8, C('#5b7a3a')); b.box(cx - 2, FY + 0.55, cz - 2.95, 1.0, 0.6, 0.2, C('#5b7a3a')); for (const s of [-1, 1]) b.box(cx - 2 + s * 0.45, FY + 0.45, cz - 2.6, 0.15, 0.5, 0.8, C('#4d6a30'));
    fixedBox(cx - 2, FY + 0.25, cz - 2.65, 1.0, 0.5, 0.9);
    b.box(cx + 2, FY + 0.3, cz - 3.2, 0.9, 0.6, 0.5, C('#6b4a2e')); b.box(cx + 2, FY + 0.85, cz - 3.2, 0.8, 0.55, 0.45, C('#2b2b2b')); fixedBox(cx + 2, FY + 0.55, cz - 3.2, 0.9, 1.1, 0.5);
    // the exit shaft: a ladder of roots up to a patch of daylight
    b.cyl(cx + BW / 2 - 1.2, FY + BH + 0.02, cz + BD / 2 - 1.2, 0.6, 0.6, 0.06, C('#f4e8c0'), 12);
    for (let k = 0; k < 5; k++) b.box(cx + BW / 2 - 1.2, FY + 0.3 + k * 0.5, cz + BD / 2 - 0.55, 0.9, 0.06, 0.08, root);
    const burrow = add(b, 0, 0, 0, 0, false);
    burrow.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x3a2818 });
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.42), new THREE.MeshBasicMaterial({ map: canvasTexture(64, 48, (g, w, h) => { for (let i = 0; i < 900; i++) { const c = Math.random() * 255 | 0; g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) }));
    tv.position.set(cx + 2, FY + 0.87, cz - 2.97); scene.add(tv);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a })); lamp.position.set(cx, FY + BH - 0.35, cz); scene.add(lamp);
    const s1 = signMesh("RAE'S BURROW", '#3a2416', '#ffd98a', 2.4, 0.45); s1.position.set(cx, FY + 1.9, cz - BD / 2 + 0.01); scene.add(s1);
    const s2 = signMesh('No goats. No wardens. No Acton.', '#3a2416', '#e9dcc0', 2.6, 0.3, 'italic'); s2.position.set(cx, FY + 1.5, cz - BD / 2 + 0.01); scene.add(s2);
    const s3 = signMesh('↑ OUT', '#f4e8c0', '#3a2416', 0.7, 0.25); s3.position.set(cx + BW / 2 - 0.01, FY + 1.6, cz + BD / 2 - 1.2); s3.rotation.y = -Math.PI / 2; scene.add(s3);
    // carrot stash: real props, to kick about
    for (let k = 0; k < 12; k++) life.addProp('bcarrot', q => { q.cyl(0, 0, 0, 0.02, 0.06, 0.3, C('#ff7a1a'), 8); q.box(0, 0.18, 0, 0.04, 0.1, 0.04, C('#3fae2a')); }, RAPIER.ColliderDesc.cylinder(0.15, 0.06), cx + 3.6 + (k % 4) * 0.2, -(cz + 2.6 - Math.floor(k / 4) * 0.25), FY + 0.2 + Math.floor(k / 4) * 0.12, k, { density: 10, points: 2, name: 'carrot' }).body.wakeUp();
    // the Golden Carrot on its plinth
    const pb = new Builder(); pb.cyl(0, 0, 0, 0.35, 0.3, 0.7, C('#e9e1cf'), 12); add(pb, cx - 4, FY, cz + 2, 0, false); fixedBox(cx - 4, FY + 0.35, cz + 2, 0.6, 0.7, 0.6);
    const gb = new Builder(); gb.cyl(0, -0.15, 0, 0.02, 0.09, 0.4, C('#ffd23f'), 10); for (let k = 0; k < 3; k++) gb.box(Math.cos(k * 2) * 0.03, 0.12, Math.sin(k * 2) * 0.03, 0.035, 0.18, 0.035, C('#ffe680'), k);
    const gold = new THREE.Mesh(gb.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.25, emissive: 0x806010 })); gold.position.set(cx - 4, FY + 1.1, cz + 2); scene.add(gold);
    let goldCool = 0;
    tick.push(dt => {
      const inside = player.pos.y < FY + BH + 0.5 && player.pos.y > FY - 1 && Math.abs(player.pos.x - cx) < BW / 2 + 1 && Math.abs(player.pos.z - cz) < BD / 2 + 1;
      sec.place = inside ? "Rae's Burrow" : null;
      gold.rotation.y += dt * 2; gold.position.y = FY + 1.1 + Math.sin(performance.now() / 400) * 0.06;
      goldCool -= dt; gold.visible = goldCool <= 0;
      if (!inside) return;
      tv.material.map.offset.set(Math.random(), Math.random()); tv.material.map.wrapS = tv.material.map.wrapT = THREE.RepeatWrapping;
      if (gold.visible && player.pos.distanceTo(gold.position) < 0.9) { goldCool = 60; sfx('cash'); fx.burst('coin', gold.position, 30); buffs.give('golden'); sec.found('golden'); }
      if (Math.hypot(player.pos.x - (cx + BW / 2 - 1.2), player.pos.z - (cz + BD / 2 - 1.2)) < 0.8 && free()) {      // out through the top
        const h = sec.hole || [BX, BY - 20]; sfx('whoosh'); teleport(h[0] + 1.6, 1.2, -h[1], { x: 3, y: 9, z: 0 });
      }
    });
  }

  // ------------------------------------------------------------ the fairy door
  {
    const t = (world.trees || []).filter(q => world.inPark(q[0], q[1])).sort((a, b) => Math.hypot(a[0] + 140, a[1] - 40) - Math.hypot(b[0] + 140, b[1] - 40))[0];
    if (t) {
      sec.where.fairy = t; const a = 0.6, ox = t[0] + Math.cos(a) * 0.335, oy = t[1] + Math.sin(a) * 0.335, fb = new Builder();
      fb.box(0, 0.16, 0, 0.2, 0.32, 0.04, C('#c0392b')); fb.box(0, 0.33, 0, 0.24, 0.05, 0.05, C('#f2c14e')); fb.box(0.06, 0.15, 0.025, 0.03, 0.03, 0.02, C('#f2c14e'));
      fb.box(-0.17, 0.12, 0.03, 0.06, 0.06, 0.01, C('#bfe3f2')); fb.blob(0.2, 0.03, 0.05, 0.06, 0.04, 0.06, C('#e84a8a'), 6, 3);      // window and a tiny toadstool
      add(fb, ox, 0, -oy, Math.atan2(Math.cos(a), -Math.sin(a)), false);
      let cool = 0;
      tick.push(dt => { cool -= dt; if (cool <= 0 && near(ox, 0.3, -oy, 0.55, 0.8)) { cool = 40; sfx('chirp'); sfx('powerup'); fx.burst('spark', player.pos, 20, null, 0.5); buffs.give('tiny'); sec.found('fairy'); } });
    }
  }

  // ------------------------------------------------------------ a film set (Ealing Studios is just up the road)
  {
    const s = spotNear(-90, 30);
    if (s) {
      sec.where.film = s; const [x, y] = s, b = new Builder(), blk = C('#1c1c1c'), steel = C('#9aa0a6');
      for (let k = 0; k < 3; k++) { const a = k * 2.09; b.box(x - 3 + Math.cos(a) * 0.3, 0.7, -y + Math.sin(a) * 0.3, 0.04, 1.4, 0.04, blk, a); }
      b.box(x - 3, 1.5, -y, 0.5, 0.35, 0.3, blk); b.cyl(x - 2.7, 1.5, -y, 0.1, 0.12, 0.22, C('#333'), 10); b.cyl(x - 3, 1.78, -y - 0.05, 0.16, 0.16, 0.06, blk, 10); b.cyl(x - 3, 1.78, -y + 0.1, 0.16, 0.16, 0.06, blk, 10);
      b.box(x - 3.6, 0.45, -y - 1.2, 0.5, 0.05, 0.45, C('#2b2b2b')); for (const sx of [-0.22, 0.22]) b.box(x - 3.6 + sx, 0.22, -y - 1.2, 0.03, 0.45, 0.45, C('#6b4a2e')); b.box(x - 3.6, 0.8, -y - 1.42, 0.5, 0.3, 0.03, C('#2b2b2b'));     // director's chair
      b.box(x + 1.6, 1.1, -y + 1.6, 0.04, 2.2, 0.04, steel); b.box(x + 1.6, 2.2, -y + 1.6, 0.9, 0.9, 0.06, C('#f8f4e0'), 0.8);     // a reflector on a stand
      b.box(x - 1.5, 2.3, -y - 1, 2.4, 0.04, 0.04, steel); b.cyl(x - 0.35, 2.2, -y - 1, 0.06, 0.06, 0.3, C('#555'), 8);           // boom mic
      for (const [dx, dz, r] of [[0, 0, 0.785], [0, 0, -0.785]]) b.box(x + dx, 0.015, -y + dz, 0.9, 0.02, 0.1, C('#f2c14e'), r);    // the mark
      add(b, 0, 0, 0);
      const sign = signMesh('QUIET ON SET', '#111111', '#f2c14e', 1.2, 0.35); sign.position.set(x - 3.6, 1.3, -y - 1.44); scene.add(sign);
      if (life.addPerson) life.addPerson(470, { home: [x - 3.4, y + 1.6], face: Math.PI / 2, kind: 'queue', coat: '#2b2b2b' });
      let cool = 0;
      tick.push(dt => {
        cool -= dt;
        if (cool <= 0 && near(x, 0.4, -y, 0.6, 1)) {
          cool = 25; sfx('clap'); fx.shake(0.1);
          const P = v2.set(x - 3.4, 2, -y - 1.6);
          life.shout(P, 'ACTION!'); setTimeout(() => { sfx('cheer'); life.shout(P, ['CUT! ...no, keep rolling, she\'s a natural!', 'That\'s a wrap! Get that rabbit an agent!', 'Magnificent. Ealing comedy is BACK.'][Math.floor(Math.random() * 3)]); }, 1800);
          life.gawk(x, y, 20, ['Is that a film?', 'Is she famous?', 'Ooh, Ealing Studios!']); life.score(50, 'star turn'); sec.found('film');
        }
      });
    }
  }

  // ------------------------------------------------------------ the ice cream van
  {
    const s = spotNear(-60, 110);
    if (s) {
      sec.where.van = s; const [x, y] = s, ry = 0.3, b = new Builder(), cream = C('#f7f3ea'), pink = C('#f28cb1'), blue = C('#7fc3e8');
      b.box(0, 1.25, 0, 2.0, 1.9, 4.8, cream); b.box(0, 0.65, 0, 2.02, 0.25, 4.82, pink); b.box(0, 2.0, 0, 2.02, 0.12, 4.82, blue); b.box(0, 0.95, 2.2, 1.9, 1.2, 0.8, cream);
      b.box(0, 1.6, 2.62, 1.6, 0.55, 0.02, C('#3c5a6e')); b.box(1.01, 1.55, -0.2, 0.02, 0.8, 1.6, C('#2b2b2b')); b.box(1.15, 1.12, -0.2, 0.3, 0.05, 1.6, C('#d8d8d8'));   // windscreen, serving hatch, counter
      for (const [sx, sz] of [[-0.9, 1.6], [0.9, 1.6], [-0.9, -1.5], [0.9, -1.5]]) b.blob(sx, 0.36, sz, 0.13, 0.36, 0.36, C('#1c1c1c'), 10, 6);
      b.cyl(0, 2.3, -0.6, 0.02, 0.32, 0.8, C('#d9a043'), 10); b.blob(0, 3.15, -0.6, 0.36, 0.3, 0.36, C('#fff9ee'), 10, 6); b.box(0.12, 3.4, -0.55, 0.06, 0.28, 0.06, C('#6b3a1e'), 0.3);   // the giant 99 on the roof
      add(b, x, 0, -y, ry);
      fixedBox(x, 1.25, -y, 2.0, 2.5, 4.8, ry);
      const sign = signMesh('Mr Whippy 99s', '#f28cb1', '#ffffff', 1.6, 0.3); sign.position.set(x + Math.cos(ry) * 1.03 + Math.sin(ry) * -0.2, 1.95, -y - Math.sin(ry) * 1.03 + Math.cos(ry) * -0.2); sign.rotation.y = ry + Math.PI / 2; scene.add(sign);
      const hx = x + Math.cos(ry) * 1.5 - Math.sin(ry) * 0.2, hz = -y - Math.sin(ry) * 1.5 - Math.cos(ry) * 0.2;
      let chime = 0, cool = 0;
      tick.push(dt => {
        chime -= dt; cool -= dt;
        const d = Math.hypot(player.pos.x - x, player.pos.z + y);
        if (d < 35 && chime <= 0) { chime = 22; sfx('chime', Math.max(0.15, 1 - d / 35)); }
        if (cool <= 0 && Math.hypot(player.pos.x - hx, player.pos.z - hz) < 1.1 && player.pos.y < 2) {
          cool = 30; sfx('ding'); toast('One 99 with a flake. On the house.'); buffs.give('sugar'); sec.found('icecream');
          life.shout(v2.set(x, 2.4, -y), ['Flake\'s extra, love. Go on then.', 'Strawberry sauce? Course.', 'Don\'t tell the others.'][Math.floor(Math.random() * 3)]);
        }
      });
    }
  }

  // ------------------------------------------------------------ somebody having a bad day, who needs Rae to sit with them for a bit
  {
    const bench = (world.data.benches || []).find(b => world.inPark(b[0], b[1]));
    if (bench && life.addPerson) {
      let [x, y] = [bench[0] + 0.9, bench[1] + 0.7]; sec.where.sad = [x, y];
      const who = life.addPerson(471, { home: [x, y], face: 0.4, kind: 'queue', coat: '#5a6a7a' });
      const cloud = new Builder(); for (let k = 0; k < 4; k++) cloud.blob((k - 1.5) * 0.22, Math.sin(k * 2) * 0.05, 0, 0.22, 0.16, 0.2, C('#7d858c'), 8, 4);
      const cm = add(cloud, x, 2.55, -y, 0, false);
      const rg = new THREE.BufferGeometry(), N = 14, rp = new Float32Array(N * 6); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
      const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x8fb4d9, transparent: true, opacity: 0.8 })); rain.frustumCulled = false; scene.add(rain);
      const drops = Array.from({ length: N }, () => [(Math.random() - 0.5) * 0.7, Math.random(), (Math.random() - 0.5) * 0.3]);
      let sitT = 0, happy = false, said = 0;
      tick.push(dt => {
        cm.visible = rain.visible = !happy;
        if (happy) return;
        if (who) { x = who.x; y = who.y; cm.position.x = x; cm.position.z = -y; }
        const d = Math.hypot(player.pos.x - x, player.pos.z + y);
        if (d > 60) return;
        cm.position.y = 2.55 + Math.sin(performance.now() / 700) * 0.04;
        for (let i = 0; i < N; i++) { const q = drops[i]; q[1] -= dt * 2.2; if (q[1] < 0) q[1] = 1; const yy = 0.6 + q[1] * 1.8; rp.set([x + q[0], yy, -y + q[2], x + q[0], yy - 0.12, -y + q[2]], i * 6); }
        rg.attributes.position.needsUpdate = true;
        said -= dt; if (d < 6 && said <= 0) { said = 9; life.shout(v2.set(x, 2.1, -y), ['*sigh*', 'What a week.', 'Nobody ever sits with me.', 'Could do with a hug, honestly.'][Math.floor(Math.random() * 4)]); }
        sitT = d < 2 && rae.sit > 0.6 ? sitT + dt : 0;
        if (sitT > 1.5) {
          happy = true; sfx('cheer'); fx.burst('confetti', v2.set(x, 1.8, -y), 50, null, 1); life.shout(v2.set(x, 2.1, -y), 'Thanks, Rae. I really needed that.');
          toast('💛 EMOTIONAL + SUPPORT BEAR 💛'); life.score(60, 'support'); sec.found('support');
        }
      });
    }
  }

  // ------------------------------------------------------------ the church bell, up the tower
  if (world.church) {
    const [tx, ty] = world.church; let cool = 0;
    tick.push(dt => {
      cool -= dt;
      if (cool <= 0 && player.pos.y > 13 && Math.hypot(player.pos.x - tx, player.pos.z + ty) < 7) {
        cool = 12; for (let k = 0; k < 3; k++) setTimeout(() => sfx('bong'), k * 900); fx.shake(0.3); toast('BONG. BONG. BONG.');
        life.scare(tx, ty, 40, 0.5); life.score(40, 'bell'); sec.found('churchbell');
      }
    });
  }

  // ------------------------------------------------------------ overcharge: keep holding at full power
  {
    let over = 0, live = false;
    const prev = player.onLaunch;
    player.onLaunch = vel => {
      if (live) { vel.multiplyScalar(1.9); vel.y += 4; sfx('crash'); sfx('whoosh'); fx.burst('spark', player.pos, 40, null, 1.2); fx.burst('smoke', player.pos, 14); fx.thump(player.pos, 1.2); fx.shake(0.8); life.scare(player.pos.x, -player.pos.z, 10, 1); toast('💥 OVERCHARGED FLING 💥'); life.score(40, 'overcharge'); sec.found('overcharge'); }
      live = false; over = 0; if (prev) prev(vel);
    };
    tick.push(dt => {
      over = player.mode === 'charge' && player.charge >= 0.999 ? over + dt : 0;
      if (over > 4 && !live) { live = true; sfx('zap'); toast('…OVERCHARGING…'); }
      if (over > 2) { rae.squashG.position.x += (Math.random() - 0.5) * 0.03 * Math.min(1, over / 4); if (Math.random() < dt * (live ? 30 : 8)) fx.burst('spark', player.pos, 2, null, 0.4); }
      if (live && Math.random() < dt * 4) fx.shake(0.05);
    });
  }

  // ------------------------------------------------------------ a phone box that rings when she's near
  {
    const sp = world.spawn || [0, 0];
    const ph = (world.data.phones || []).slice().sort((a, b) => Math.hypot(a[0] - sp[0], a[1] - sp[1]) - Math.hypot(b[0] - sp[0], b[1] - sp[1]))[0];
    if (ph) {
      let ring = 0, cool = 0;
      tick.push(dt => {
        ring -= dt; cool -= dt;
        const d = Math.hypot(player.pos.x - ph[0], player.pos.z + ph[1]);
        if (d < 25 && ring <= 0 && cool <= 0) { ring = 2.6; sfx('ring', Math.max(0.15, 1 - d / 25)); }
        if (d < 1.4 && cool <= 0) {
          cool = 45; sfx('pop');
          toast(['☎ "Hello, is this the rabbit? Your car warranty has expired."', '☎ "It\'s your mum. Are you eating properly?"', '☎ "This is the Ealing Broadway Centre. Your trolley is ready."', '☎ "Wrong number. Unless you\'re a goat?"'][Math.floor(Math.random() * 4)]);
          life.score(20, 'phone'); sec.found('phone');
        }
      });
    }
  }

  // ------------------------------------------------------------ a space hopper left on the green
  {
    const s = spotNear(-150, 110);
    if (s) {
      const hop = life.addProp('hopper', b => { b.blob(0, 0, 0, 0.34, 0.32, 0.34, C('#ff7f1f'), 12, 8); for (const sx of [-0.1, 0.1]) b.blob(sx, 0.36, 0.18, 0.04, 0.12, 0.04, C('#ff7f1f'), 6, 3); b.box(0, 0.05, 0.33, 0.2, 0.1, 0.02, C('#2b2b2b')); }, RAPIER.ColliderDesc.ball(0.34), s[0], s[1], 0.35, 0, { density: 3, restitution: 0.9, points: 5, name: 'space hopper' });
      let cool = 0;
      sec.where.hopper = s;
      tick.push(dt => { cool -= dt; const t = hop.body.translation(); if (cool <= 0 && player.pos.distanceTo(t) < 0.85) { cool = 35; sfx('boing'); buffs.give('bouncy'); sec.found('hopper'); } });
    }
  }

  sec.update = dt => { for (const f of tick) f(dt); };
  return sec;
}
