// ============================================================
// flashlight.js — the flashlight from the storeroom (Night 3)
// ============================================================
// It sits on the workbench at the back of the storeroom, glowing faintly so
// you can spot it. Walk up and press Use to take it: from then on it's in your
// hand and switched on, lighting up whatever you look at. Shine it on Biggle
// Baggle and it hisses and runs away.

const Flashlight = {
  have: false,
  available: false,

  init(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    scene.add(camera); // (so things attached to the camera get drawn)

    // ---- the one on the workbench ----
    const spot = World.flashlightSpot;
    const pickup = new THREE.Group();
    pickup.position.copy(spot);
    pickup.rotation.y = 0.5;
    scene.add(pickup);
    this.buildModel(pickup);
    pickup.rotation.z = Math.PI / 2; // lying on its side
    pickup.position.y += 0.035;
    this.pickup = pickup;
    // A soft glow so you can find it
    this.glowMat = new THREE.MeshBasicMaterial({ map: World.glowTexture(), color: 0xfff0b0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), this.glowMat);
    this.glow.rotation.x = -Math.PI / 2;
    this.glow.position.set(spot.x, spot.y + 0.01, spot.z);
    scene.add(this.glow);

    // ---- the one in your hand (bottom right of the screen) ----
    const held = new THREE.Group();
    held.position.set(0.25, -0.24, -0.5);
    held.scale.setScalar(0.72);
    held.rotation.set(0.05, 0.08, 0);
    camera.add(held);
    this.buildModel(held);
    this.held = held;

    // The beam (always present, just switched off, so lighting doesn't need rebuilding)
    this.beam = new THREE.SpotLight(0xfff2d6, 0, 26, 0.36, 0.45, 1.1);
    this.beam.position.set(0.2, -0.18, -0.3);
    const target = new THREE.Object3D();
    target.position.set(0, -0.3, -10);
    camera.add(this.beam, target);
    this.beam.target = target;
    this.reset(false);
  },

  // A chunky yellow-and-black torch, pointing along -Z
  buildModel(parent) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 7), new THREE.MeshPhongMaterial({ color: 0xd4a514, flatShading: true }));
    body.rotation.x = Math.PI / 2;
    parent.add(body);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.08, 7), new THREE.MeshPhongMaterial({ color: 0x1a1a1a, flatShading: true }));
    grip.rotation.x = Math.PI / 2;
    grip.position.z = 0.05;
    parent.add(grip);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.06, 8), new THREE.MeshPhongMaterial({ color: 0x1a1a1a, flatShading: true }));
    head.rotation.x = Math.PI / 2;
    head.position.z = -0.12;
    parent.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.04, 8), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }));
    lens.position.z = -0.151;
    lens.rotation.y = Math.PI;
    parent.add(lens);
  },

  // Start of a night: is there a flashlight to find tonight?
  reset(available) {
    this.available = available;
    this.have = false;
    this.pickup.visible = available;
    this.glow.visible = available;
    this.held.visible = false;
    this.beam.intensity = 0;
  },

  // Close enough to the workbench (and facing it) to take it?
  canTake(px, pz, fx, fz) {
    if (!this.available || this.have) return false;
    const dx = this.pickup.position.x - px, dz = this.pickup.position.z - pz;
    const d = Math.hypot(dx, dz);
    return d < 1.9 && (dx * fx + dz * fz) / d > 0.4;
  },

  take() {
    this.have = true;
    this.pickup.visible = false;
    this.glow.visible = false;
    this.held.visible = true;
    this.beam.intensity = 2.6;
    Sound.click();
    Litter.toast("Got the flashlight! Shine it at anything that moves.");
    Nights.onFlashlight();
    Biggle.wake(1.6); // ...something in the storeroom giggles
  },

  update(dt, time) {
    if (this.glow.visible) this.glowMat.opacity = 0.55 + Math.sin(time * 3) * 0.2;
    if (this.have) {
      // A slight lag and sway in your hand, and the odd flicker
      this.held.position.y = -0.24 + Math.sin(Player.stepPhase) * 0.006 * Player.swayAmount;
      this.beam.intensity = Math.random() < dt * 0.25 ? 0.8 : 2.6;
    }
  },

  // Is this point lit up by the beam (in the cone, in range, nothing in the way)?
  dir: new THREE.Vector3(),
  camPos: new THREE.Vector3(),
  lights(point) {
    if (!this.have) return false;
    this.camera.getWorldPosition(this.camPos);
    this.camera.getWorldDirection(this.dir);
    const v = point.clone().sub(this.camPos);
    const d = v.length();
    if (d > 22 || d < 0.01) return false;
    if (v.dot(this.dir) / d < Math.cos(0.32)) return false;
    return !Monster.blocked(this.camPos.x, this.camPos.z, point.x, point.z);
  },
};
