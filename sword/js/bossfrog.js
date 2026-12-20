// The boss frog: the stuffed frog every boss is made from (models/boss.glb, made from a photo of a
// real plush, see art/STYLE.md). It is rigged in code like Rae, so a boss can waddle, wave its arms,
// crouch and wobble its head. Each boss is this frog in its own colour, size and props.
// Later boss frogs from other plushes: add a model, measure its joints into a JOINTS entry.
import * as THREE from 'three';
import { frogModel, texture, APE } from './frogs.js';
import { skinTexture } from './skins.js';
import { autoSkin } from './rig.js';

// Measured on the model scaled to 1.1 tall, feet on y = 0, centred. Model faces +Z.
const JOINTS = {
  boss: {
    hips: [0, 0.22, -0.03], chest: [0, 0.48, -0.02], neck: [0, 0.57, 0], headA: [0, 0.7, 0], headB: [0, 0.97, 0],
    shoulder: [0.21, 0.5, 0], hand: [0.48, 0.29, 0.02], hip: [0.13, 0.22, 0], foot: [0.17, 0.05, 0.02],
    headC: [0, 0.83, 0], headR: [0.33, 0.26, 0.28], torsoR: 0.2, headSegR: 0.3, armR: 0.075, legR: 0.11,
    top: 0.52,   // top of the head, above the neck: where hats go
  },
  // Mermiggle Mermaggle (models/merm.glb): a frog on top, a mermaid tail where the legs would be.
  // He keeps the colours Meshy painted (own: true) and has two tail bones instead of legs.
  merm: {
    hips: [0, 0.42, -0.04], chest: [0, 0.58, -0.04], neck: [0, 0.64, -0.03], headA: [0, 0.74, -0.03], headB: [0, 1.0, -0.03],
    shoulder: [0.2, 0.53, -0.04], hand: [0.33, 0.44, -0.02], tail: [0, 0.2, -0.03], fin: [-0.08, 0.04, 0.12],
    headC: [0, 0.86, -0.03], headR: [0.31, 0.24, 0.26], torsoR: 0.2, headSegR: 0.28, armR: 0.07, tailR: 0.22, finR: 0.16,
    top: 0.44, own: true,
  },
  // Moss the goblin (models/moss.glb): big, with long ears (they count as head) and fists hanging low.
  moss: {
    hips: [0, 0.2, 0], chest: [0, 0.5, 0], neck: [0, 0.64, 0], headA: [0, 0.72, 0], headB: [0, 1.0, 0],
    shoulder: [0.32, 0.55, 0], hand: [0.5, 0.22, 0.02], hip: [0.18, 0.17, 0], foot: [0.21, 0.03, 0.02],
    headC: [0, 0.86, 0], headR: [0.53, 0.25, 0.3], torsoR: 0.28, headSegR: 0.3, armR: 0.11, legR: 0.12,
    top: 0.46, own: true,
  },
  // Snow the bat (models/snow.glb): her arms are her wings, and they flap.
  snow: {
    hips: [0, 0.15, 0], chest: [0, 0.42, 0], neck: [0, 0.54, 0], headA: [0, 0.62, 0], headB: [0, 0.98, 0],
    shoulder: [0.22, 0.45, 0], hand: [0.6, 0.22, 0], hip: [0.1, 0.12, 0], foot: [0.13, 0.02, 0.02],
    headC: [0, 0.78, 0], headR: [0.37, 0.3, 0.3], torsoR: 0.25, headSegR: 0.3, armR: 0.14, legR: 0.08,
    top: 0.5, own: true, flap: true,
  },
  // Mucky and Crusty, the dogs (models/mucky.glb, crusty.glb: the same shape), floppy ears and bobble hats
  mucky: {
    hips: [0, 0.14, 0], chest: [0, 0.36, 0], neck: [0, 0.43, 0], headA: [0, 0.5, 0], headB: [0, 0.98, -0.08],
    shoulder: [0.18, 0.4, 0], hand: [0.33, 0.28, 0.02], hip: [0.11, 0.13, 0], foot: [0.14, 0.03, 0.04],
    headC: [0, 0.7, -0.02], headR: [0.37, 0.33, 0.3], torsoR: 0.18, headSegR: 0.3, armR: 0.07, legR: 0.08,
    top: 0.66, own: true,
  },
};
JOINTS.crusty = JOINTS.mucky;
// The monkey (models/monkey.glb): every monkey in the jungle, recoloured (tint: its skin is a colour,
// see COLOURS in js/enemies.js, not a pattern). The tail curls up over its head: it goes with the head.
JOINTS.monkey = {
  hips: [0, 0.18, 0], chest: [0, 0.38, 0], neck: [0, 0.45, 0], headA: [0, 0.5, 0], headB: [0, 1.08, -0.02],
  shoulder: [0.17, 0.4, 0], hand: [0.35, 0.28, 0.02], hip: [0.09, 0.16, 0], foot: [0.11, 0.03, 0.02],
  headC: [0, 0.65, 0], headR: [0.42, 0.25, 0.27], torsoR: 0.17, headSegR: 0.25, armR: 0.07, legR: 0.08,
  top: 0.42, tint: true,
};
// Cornelius the orangutan (models/cornelius.glb): long arms, his hands nearly on the floor.
JOINTS.cornelius = {
  hips: [0, 0.24, -0.02], chest: [0, 0.5, -0.02], neck: [0, 0.62, 0], headA: [0, 0.7, 0], headB: [0, 1.04, 0],
  shoulder: [0.36, 0.6, 0], hand: [0.56, 0.12, 0.02], hip: [0.15, 0.22, 0], foot: [0.17, 0.03, 0.02],
  headC: [0, 0.84, 0.02], headR: [0.33, 0.25, 0.3], torsoR: 0.3, headSegR: 0.28, armR: 0.11, legR: 0.1,
  top: 0.44, own: true,
};
// Skelefrog (models/skelefrog.glb): the skeleton boss, and (smaller) the graveyard's skeletons. Bone colours as made.
JOINTS.skelefrog = {
  hips: [0, 0.27, 0.03], chest: [0, 0.5, 0.03], neck: [0, 0.63, 0.03], headA: [0, 0.68, 0.02], headB: [0, 1.08, 0.02],
  shoulder: [0.2, 0.52, 0.03], hand: [0.41, 0.28, 0.05], hip: [0.17, 0.24, 0.03], foot: [0.2, 0.03, 0.08],
  headC: [0, 0.86, 0.02], headR: [0.33, 0.24, 0.24], torsoR: 0.2, headSegR: 0.3, armR: 0.07, legR: 0.08,
  top: 0.46, own: true,
};
export const BOSS_HEAD_TOP = JOINTS.boss.top;
export const headTop = kind => JOINTS[kind].top;
// Paint a skin ahead of time (it takes a moment), so the fight doesn't stutter when it starts.
export const prepSkin = (skin, kind = 'boss') => !JOINTS[kind] ? null : JOINTS[kind].tint ? (rigged(kind), texture(kind, APE[skin] || skin)) : JOINTS[kind].own ? rigged(kind) : skinTexture(kind, rigged(kind), JOINTS[kind], skin);
const vec = (a, sx = 1) => new THREE.Vector3(a[0] * sx, a[1], a[2]);
const geoCache = {};

// The skinned geometry is the same for every boss of a kind: make it once.
function rigged(kind) {
  if (geoCache[kind]) return geoCache[kind];
  const J = JOINTS[kind], M = frogModel(kind);
  const geo = M.geo.clone();
  const k = 1.1 / M.height; geo.scale(k, k, k);
  geo.userData.shared = true;
  const segs = [];
  // bone indices: 0 torso, 1 head, 2/3 arms, 4/5 legs
  segs.push({ bone: 0, part: 'torso', a: vec(J.hips), b: vec(J.chest), r: J.torsoR });
  segs.push({ bone: 1, part: 'head', a: vec(J.headA), b: vec(J.headB), r: J.headSegR });
  [-1, 1].forEach((sx, i) => segs.push({ bone: 2 + i, part: sx < 0 ? 'armL' : 'armR', a: vec(J.shoulder, sx), b: vec(J.hand, sx), r: J.armR }));
  if (J.tail) {   // bones 4/5: the tail, root to fin
    segs.push({ bone: 4, part: 'tail1', a: vec(J.hips), b: vec(J.tail), r: J.tailR });
    segs.push({ bone: 5, part: 'tail2', a: vec(J.tail), b: vec(J.fin), r: J.finR });
  } else [-1, 1].forEach((sx, i) => segs.push({ bone: 4 + i, part: sx < 0 ? 'legL' : 'legR', a: vec(J.hip, sx), b: vec(J.foot, sx), r: J.legR }));
  autoSkin(geo, segs, 1, J.headC, J.headR);
  return geoCache[kind] = geo;
}

export class BossFrog {
  // height: how tall it stands in the game. skin: a name from SKINS (js/skins.js).
  constructor(kind, height, skin) {
    const J = this.J = JOINTS[kind], M = frogModel(kind);
    this.group = new THREE.Group();
    this.group.scale.setScalar(height / 1.1);
    const bone = (at, parent, parentAt) => { const b = new THREE.Bone(); b.position.copy(vec(at)); if (parentAt) b.position.sub(vec(parentAt)); parent.add(b); return b; };
    this.torso = bone(J.hips, this.group);
    this.head = bone(J.neck, this.torso, J.hips);
    this.limbs = [];
    for (const sx of [-1, 1]) {
      const p = new THREE.Bone(); p.position.copy(vec(J.shoulder, sx)).sub(vec(J.hips)); this.torso.add(p);
      this.limbs.push({ kind: 'arm', sx, pivot: p, bind: vec(J.hand, sx).sub(vec(J.shoulder, sx)).normalize() });
    }
    let bones;
    if (J.tail) {
      this.tail = [bone(J.hips, this.group)]; this.tail.push(bone(J.tail, this.tail[0], J.hips));
      bones = [this.torso, this.head, ...this.limbs.map(l => l.pivot), ...this.tail];
    } else {
      for (const sx of [-1, 1]) {
        const p = new THREE.Bone(); p.position.copy(vec(J.hip, sx)); this.group.add(p);
        this.limbs.push({ kind: 'leg', sx, pivot: p, bind: vec(J.foot, sx).sub(vec(J.hip, sx)).normalize() });
      }
      bones = [this.torso, this.head, ...this.limbs.map(l => l.pivot)];
    }
    const mat = new THREE.MeshStandardMaterial({ map: J.own ? M.map : J.tint ? texture(kind, APE[skin] || skin) : skinTexture(kind, rigged(kind), J, skin), normalMap: M.normalMap, roughness: 0.65, metalness: 0 });
    this.mesh = new THREE.SkinnedMesh(rigged(kind), mat);
    this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
    this.group.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(bones));
    this.phase = Math.random() * 6; this.t = 0;
    this._tg = new THREE.Vector3(); this._q = new THREE.Quaternion();
  }

  // e: the boss. Reads how fast it moves and the pose its AI asks for:
  // e.armsUp (0..1, arms raised), e.armsFwd (0..1, arms thrown forward), e.crouch (0..1), e.dizzy (0..1).
  update(dt, e) {
    this.t += dt;
    const speed = e.air ? 0 : Math.hypot(e.mvx, e.mvz), walk = Math.min(1, speed / 3);
    this.phase += dt * (4 + speed * 2.2) * (walk > 0.05 ? 1 : 0);
    const sw = Math.sin(this.phase), t = this.t, k = 1 - Math.exp(-14 * dt);
    const up = e.armsUp || 0, fwd = e.armsFwd || 0, crouch = e.crouch || 0, dizzy = e.dizzy || 0;
    // body: waddle side to side, lean in to a crouch, breathe when still
    this.torso.position.y = this.J.hips[1] - crouch * 0.08 + Math.abs(sw) * 0.03 * walk;
    this.torso.rotation.set(0.1 * walk + 0.35 * crouch, 0, sw * 0.12 * walk);
    this.torso.scale.set(1, 1 + Math.sin(t * 2.2) * 0.015 * (1 - walk), 1);
    this.head.rotation.set(-0.2 * crouch + Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.7) * 0.15 * (1 - walk) + Math.sin(t * 9) * 0.35 * dizzy, Math.sin(t * 6) * 0.25 * dizzy - sw * 0.06 * walk);
    if (this.tail) {   // the tail swishes, harder when he swims
      const f = 1 + walk * 1.5, amp = 0.12 + walk * 0.18;
      this.tail[0].rotation.set(0.05 * Math.sin(t * 2.3 * f), Math.sin(t * 3 * f) * amp * 0.6, Math.sin(t * 3 * f) * amp);
      this.tail[1].rotation.set(0.15 * Math.sin(t * 2.3 * f - 1), Math.sin(t * 3 * f - 1.2) * amp, Math.sin(t * 3 * f - 1.2) * amp * 1.4);
    }
    for (const l of this.limbs) {
      const tg = this._tg.copy(l.bind);
      if (l.kind === 'arm' && this.J.flap) {   // wings: flap, faster and harder when flying (e.flapping 0..1)
        const f = e.flapping ?? 0.3, a = Math.sin(t * (6 + 8 * f)) * (0.35 + 0.6 * f);
        tg.set(l.bind.x * Math.cos(a) , l.bind.y + Math.sin(a) * 0.9, l.bind.z + 0.15 * Math.sin(a + 1));
        tg.lerp(new THREE.Vector3(l.sx * 0.35, 1, 0.1), up); tg.lerp(new THREE.Vector3(l.sx * 0.3, 0.1, 1), fwd);
      } else if (l.kind === 'arm') {
        const a = -sw * l.sx * 0.7 * walk;
        tg.set(l.bind.x, l.bind.y * Math.cos(a), Math.sin(a) * 0.8);
        tg.lerp(new THREE.Vector3(l.sx * 0.35, 1, 0.1), up);                 // arms in the air
        tg.lerp(new THREE.Vector3(l.sx * 0.15, 0.05, 1), fwd);               // arms thrown forward
        tg.x += Math.sin(t * 2 + l.sx) * 0.05;
      } else {
        const a = sw * l.sx * 0.65 * walk;
        tg.set(l.bind.x * (1 + crouch * 1.5), -Math.cos(a), Math.sin(a));   // crouching: knees out
      }
      tg.normalize();
      l.pivot.quaternion.slerp(this._q.setFromUnitVectors(l.bind, tg), k);
    }
  }
}

// A skinned mesh frozen in its current pose as a plain mesh (for cutting in half).
export function bakeSkinned(sm) {
  const geo = sm.geometry.clone(), pos = geo.attributes.position, v = new THREE.Vector3();
  sm.skeleton.update();
  for (let i = 0; i < pos.count; i++) { sm.getVertexPosition(i, v); pos.setXYZ(i, v.x, v.y, v.z); }
  geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight');
  geo.userData = {};
  const m = new THREE.Mesh(geo, sm.material); m.position.copy(sm.position); m.quaternion.copy(sm.quaternion); m.scale.copy(sm.scale);
  m.castShadow = true;
  return m;
}
