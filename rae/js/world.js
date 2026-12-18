// Grey-box test yard: things to knock over while the feel gets tuned.
import * as THREE from '../vendor/three.module.min.js';

export function createWorld(scene, RAPIER, physics) {
  const props = [];
  const world = { props, chaos: 0, onChaos: null };
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });

  // ---- ground
  const SIZE = 44;
  {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#a9c98a'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#a0c181'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(SIZE / 4, SIZE / 4); tex.colorSpace = THREE.SRGBColorSpace;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);
    physics.createCollider(RAPIER.ColliderDesc.cuboid(SIZE, 1, SIZE).setTranslation(0, -1, 0).setFriction(0.9));
  }

  function addStatic(mesh, desc) {
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    const p = mesh.position, q = mesh.quaternion;
    return physics.createCollider(desc.setTranslation(p.x, p.y, p.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }));
  }

  // ---- walls
  for (const [x, z, w, d] of [[0, SIZE / 2, SIZE, 0.6], [0, -SIZE / 2, SIZE, 0.6], [SIZE / 2, 0, 0.6, SIZE], [-SIZE / 2, 0, 0.6, SIZE]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.6, d), mat(0xd9cdbb));
    m.position.set(x, 0.8, z);
    addStatic(m, RAPIER.ColliderDesc.cuboid(w / 2, 0.8, d / 2));
  }

  // ---- dynamic props
  function addProp(mesh, desc, { density = 40, restitution = 0.25, friction = 0.7, points = 10 } = {}) {
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    const p = mesh.position, q = mesh.quaternion;
    const body = physics.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z)
      .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setCanSleep(true));
    physics.createCollider(desc.setDensity(density).setRestitution(restitution).setFriction(friction), body);
    body.sleep();
    props.push({ mesh, body, points, scored: false });
    return body;
  }
  const CRATE = [0xd8a45c, 0xcf9650, 0xe0b06c];
  const crate = (x, y, z, s = 0.5) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(CRATE[(Math.random() * 3) | 0]));
    m.position.set(x, y, z);
    addProp(m, RAPIER.ColliderDesc.cuboid(s / 2, s / 2, s / 2), { density: 30 });
  };

  // crate pyramid, straight ahead
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 5 - row; i++) crate((i - (4 - row) / 2) * 0.52, 0.25 + row * 0.5, 9);

  // crate tower behind
  for (let i = 0; i < 7; i++) crate(0, 0.25 + i * 0.5, -9);

  // bowling pins
  {
    const geo = new THREE.CylinderGeometry(0.07, 0.11, 0.6, 14);
    let n = 0;
    for (let row = 0; row < 4; row++)
      for (let i = 0; i <= row; i++) {
        const m = new THREE.Mesh(geo, mat(n++ % 2 ? 0xffffff : 0xf25c54));
        m.position.set(-8 + (i - row / 2) * 0.36, 0.3, 6 + row * 0.32);
        addProp(m, RAPIER.ColliderDesc.cylinder(0.3, 0.1), { density: 50, points: 5 });
      }
  }

  // an orderly queue of dummies
  {
    const colors = [0x4f7cac, 0xc0576b, 0x6a9a5b, 0xd8973c, 0x7d6aa8, 0x3f8f8a];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.1, 16), mat(colors[i]));
      body.position.y = -0.17; body.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), mat(0xf1cfa9));
      head.position.y = 0.55; head.castShadow = true;
      g.add(body, head);
      g.position.set(8, 0.72, 3 + i * 0.75);
      addProp(g, RAPIER.ColliderDesc.cylinder(0.72, 0.22), { density: 45, points: 25, restitution: 0.3 });
    }
  }

  // traffic cones
  {
    const geo = new THREE.ConeGeometry(0.2, 0.55, 14);
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(geo, mat(0xff7a1a));
      m.position.set(-5 + i * 0.9, 0.275, -4 + Math.sin(i) * 0.6);
      addProp(m, RAPIER.ColliderDesc.cone(0.275, 0.2), { density: 25, points: 5 });
    }
  }

  // wheelie bins
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 0.7), mat([0x3d7a4a, 0x35566e, 0x6b4a3a][i]));
    m.position.set(5 + i * 0.8, 0.525, -6);
    addProp(m, RAPIER.ColliderDesc.cuboid(0.3, 0.525, 0.35), { density: 35, points: 15 });
  }

  // beach balls
  for (const [x, z, c] of [[3, 3, 0xff5d73], [-3, 4, 0x4cc9f0], [2, -3, 0xffd166], [-11, 9, 0xb388eb]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), mat(c));
    m.position.set(x, 0.45, z);
    addProp(m, RAPIER.ColliderDesc.ball(0.45), { density: 4, restitution: 0.85, points: 5 });
  }

  // ramp up to a platform with a prize stack
  {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(3, 0.2, 6), mat(0xb9b2a6));
    ramp.position.set(-12, 0.95, -3); ramp.rotation.x = 0.33;
    addStatic(ramp, RAPIER.ColliderDesc.cuboid(1.5, 0.1, 3).setFriction(1));
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5, 2, 5), mat(0xb9b2a6));
    deck.position.set(-12, 1, -8.2);
    addStatic(deck, RAPIER.ColliderDesc.cuboid(2.5, 1, 2.5));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) crate(-12 + (j - (2 - i) / 2) * 0.52, 2.25 + i * 0.5, -9.5);
  }

  // trampoline
  {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 28), mat(0x3a3a48));
    m.position.set(11, 0.15, -9);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.02, 28), mat(0x5ad1c5));
    top.position.y = 0.16; m.add(top);
    const col = addStatic(m, RAPIER.ColliderDesc.cylinder(0.15, 1.5).setRestitution(1.35));
    col.setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max);
  }

  world.update = () => {
    for (const p of props) {
      if (p.body.isSleeping()) continue;
      const t = p.body.translation(), r = p.body.rotation();
      p.mesh.position.set(t.x, t.y, t.z);
      p.mesh.quaternion.set(r.x, r.y, r.z, r.w);
      if (!p.scored) {
        const v = p.body.linvel();
        if (v.x * v.x + v.y * v.y + v.z * v.z > 2.2) {
          p.scored = true; world.chaos += p.points;
          if (world.onChaos) world.onChaos(world.chaos, p);
        }
      }
    }
  };
  return world;
}
