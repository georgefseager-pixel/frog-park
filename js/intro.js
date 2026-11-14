// ============================================================
// intro.js — scenes in the manager's office
// ============================================================
// A dark back room under a single hanging lamp. Across the table sits the
// park manager: a tired low-poly man in a Friggle Fraggle frog hat. He talks
// to you in subtitled dialogue (with a mumbly made-up voice), then it fades to
// black and the next night begins.
//
//   "intro"  — the job interview, before Night 1 (the start of the game)
//   "night1" — the briefing after Night 1, before Night 2. The same room,
//              but a little wrong: dimmer, sicklier light that flickers more,
//              a full-size Friggle Fraggle standing in the dark corner behind
//              him, the incident sign reset to 0 again, a bandage on his hand,
//              a fixed smile, and he barely moves.
//   "night2" — the briefing after Night 2, before Night 3. Wronger still:
//              dimmer again, the figure in the corner is closer (just behind
//              his shoulder), and the little plush is gone from the table...
//              until the lamp goes out. Then it's back, right in front of you.
//   "night3" — after Night 3 (about Biggle Baggle). The darkest yet: the
//              figure in the corner is right behind his chair, his smile is
//              wider, and the little plush on the table is wearing a pink
//              bowtie. When the lamp goes out and comes back, it's gone.
//
// Use (E / left click / A or X) shows the whole line at once, or moves on to
// the next one. Lines also move on by themselves after a moment. You can look
// around a little with the mouse / right stick.

const INTRO_LINES = [
  { text: "Ah. You came. Good... good. Take a seat." },
  { text: "So. We need someone to work the night shift here at Lilypad Park.", gesture: "hand" },
  { text: "We have a bit of a... high turnover rate. People don't tend to stay long.", gesture: "look" },
  { text: "Someone has to make sure the place is clean for the guests in the morning.", gesture: "hand" },
  { text: "For now, you'll just be picking up litter. Bag it, bin it. Nice and simple." },
  { text: "Do a good job and we'll give you more... responsibilities.", gesture: "nod" },
  { text: "Oh, and one more thing.", gesture: "pause" },
  { text: "Just... be polite.", gesture: "lean" },
  { text: "It's not your home.", gesture: "dark" },
  { text: "Your shift starts now. Off you go." },
];

const AFTER_NIGHT1_LINES = [
  { text: "Ah. You're back." },
  { text: "You did... adequately. The park was clean enough for the guests.", gesture: "nod" },
  { text: "Creepy? What do you mean, it felt creepy?", gesture: "still" },
  { text: "Lilypad Park is a place of fun and whimsy.", gesture: "hand" },
  { text: "Fun. And. Whimsy.", gesture: "still" },
  { text: "Anyway. Some kids messed with the statues today. Mud, muck, all sorts.", gesture: "look" },
  { text: "We'll pay you a little extra to clean them off." },
  { text: "Just be gentle with them.", gesture: "lean" },
  { text: "Friggle Fraggle deserves your respect.", gesture: "dark" },
  { text: "Off you go, then." },
];

const AFTER_NIGHT2_LINES = [
  { text: "Sit down. Please." },
  { text: "The statues look... much better. Thank you for being gentle.", gesture: "nod" },
  { text: "Now. There have been some reports. Movement in the park. After dark.", gesture: "look" },
  { text: "Probably just kids. Sneaking in over the fence." },
  { text: "Kids. That's all it is.", gesture: "still" },
  { text: "There's a storeroom past the west gate. I've had it unlocked for you.", gesture: "hand" },
  { text: "There's a flashlight in there. Take it." },
  { text: "If you see anything moving about... shine it at them. Scare them off.", gesture: "lean" },
  { text: "And don't touch the old figures in there. They're... resting.", gesture: "dark" },
  { text: "Off you go." },
];

const AFTER_NIGHT3_LINES = [
  { text: "You made it back. Good." },
  { text: "Hm? The little one?", gesture: "still" },
  { text: "Oh, yes. That's Biggle Baggle.", gesture: "nod" },
  { text: "Every mascot needs a sidekick.", gesture: "hand" },
  { text: "He never really caught on, though. The kids didn't take to him.", gesture: "look" },
  { text: "So we kept him in the storeroom. With the others." },
  { text: "I'm sure he's just waiting for his time in the spotlight.", gesture: "lean" },
  { text: "Aren't we all.", gesture: "dark" },
  { text: "Get some rest. We'll see you tomorrow night." },
];

// Each scene: its lines, and how wrong the room feels (0 = normal, 1 = creepier, 2, 3 = more so)
const SCENES = {
  intro: { lines: INTRO_LINES, creepy: 0 },
  night1: { lines: AFTER_NIGHT1_LINES, creepy: 1 },
  night2: { lines: AFTER_NIGHT2_LINES, creepy: 2 },
  night3: { lines: AFTER_NIGHT3_LINES, creepy: 3 },
};

const Intro = {
  active: false,
  built: false,
  lineIndex: 0,
  shown: 0,          // characters of the current line shown so far
  holdT: 0,          // time since the line finished typing
  blipT: 0,
  talking: 0,        // mouth open amount
  lookYaw: 0, lookPitch: 0,
  ending: false,
  t: 0,

  build() {
    if (this.built) return;
    this.built = true;
    const scene = (this.scene = new THREE.Scene());
    scene.background = new THREE.Color(0x020203);
    scene.fog = new THREE.Fog(0x020203, 3, 7);
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.05, 30);
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    });

    const mat = (color, extra) => new THREE.MeshPhongMaterial(Object.assign({ color, flatShading: true, shininess: 6 }, extra));
    const add = (geo, m, x, y, z, parent) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      (parent || scene).add(mesh);
      return mesh;
    };
    this.add = add;

    // ---- the room ----
    scene.add(new THREE.HemisphereLight(0x1a1e2a, 0x050403, 0.35));
    const floor = add(new THREE.PlaneGeometry(8, 8), mat(0x1e1a16), 0, 0, 0);
    floor.rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(6, 3.2, 0.1), mat(0x2a2d26), 0, 1.6, -2.3);  // back wall
    add(new THREE.BoxGeometry(0.1, 3.2, 6), mat(0x25281f), -2.4, 1.6, 0);  // side walls
    add(new THREE.BoxGeometry(0.1, 3.2, 6), mat(0x25281f), 2.4, 1.6, 0);
    add(new THREE.BoxGeometry(6, 0.1, 0.04), mat(0x3a3d30), 0, 1.0, -2.24); // dado rail

    // Posters on the back wall
    const poster = (canvasFn, w, h, x, y, rot) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = Math.round(256 * h / w);
      canvasFn(cv.getContext("2d"), cv.width, cv.height);
      const p = add(new THREE.PlaneGeometry(w, h), new THREE.MeshPhongMaterial({ map: new THREE.CanvasTexture(cv), flatShading: true }), x, y, -2.24);
      p.rotation.z = rot || 0;
      return p;
    };
    poster((g, w, h) => {
      g.fillStyle = "#e9e0c4"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#4f8a35"; g.fillRect(8, 8, w - 16, 40);
      g.fillStyle = "#fff"; g.font = "bold 26px Trebuchet MS"; g.textAlign = "center";
      g.fillText("SMILE!", w / 2, 38);
      // Friggle's face
      g.fillStyle = "#8cc85c"; g.strokeStyle = "#3f6a2c"; g.lineWidth = 4;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * 50, 120, 28, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.ellipse(w / 2, 160, 90, 62, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "#111";
      for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * 52, 118, 8, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(w / 2 - 60, 175); g.quadraticCurveTo(w / 2, 200, w / 2 + 60, 175); g.stroke();
      g.fillStyle = "#2b3a22"; g.font = "bold 18px Trebuchet MS";
      g.fillText("Friggle Fraggle is", w / 2, 262); g.fillText("smiling at you!", w / 2, 286);
      g.fillStyle = "rgba(60,40,10,0.18)"; g.fillRect(0, h - 40, w, 40); // water damage
    }, 0.6, 0.8, 0.95, 1.65, 0.03);
    const incidentSign = (scribbled) => (g, w, h) => {
      g.fillStyle = "#f0f0e8"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#222"; g.font = "bold 22px Trebuchet MS"; g.textAlign = "center";
      g.fillText("DAYS SINCE LAST", w / 2, 40); g.fillText("INCIDENT", w / 2, 66);
      g.fillStyle = "#fff"; g.fillRect(w / 2 - 50, 84, 100, 72);
      g.strokeStyle = "#222"; g.lineWidth = 3; g.strokeRect(w / 2 - 50, 84, 100, 72);
      g.fillStyle = "#b01818"; g.font = "bold 60px Trebuchet MS";
      if (!scribbled) { g.fillText("0", w / 2, 142); return; }
      // Someone wrote "1"... then scribbled it out and wrote "0" again
      g.fillText("1", w / 2 - 18, 142);
      g.strokeStyle = "#1a1a1a"; g.lineWidth = 6;
      g.beginPath();
      for (let i = 0; i < 6; i++) { g.moveTo(w / 2 - 38, 96 + i * 9); g.lineTo(w / 2 + 2, 104 + i * 9); }
      g.stroke();
      g.fillStyle = "#1a1a1a"; g.font = "italic bold 46px Trebuchet MS";
      g.fillText("0", w / 2 + 26, 150);
    };
    this.signNormal = poster(incidentSign(false), 0.55, 0.38, -0.95, 1.75, -0.02);
    this.signCreepy = poster(incidentSign(true), 0.55, 0.38, -0.95, 1.75, -0.02);

    // ---- the table ----
    const wood = mat(0x4a3322);
    add(new THREE.BoxGeometry(1.5, 0.06, 1.0), wood, 0, 0.75, 0);
    for (const [x, z] of [[-0.68, -0.43], [0.68, -0.43], [-0.68, 0.43], [0.68, 0.43]]) {
      add(new THREE.BoxGeometry(0.06, 0.72, 0.06), wood, x, 0.36, z);
    }
    // A form in front of you (the contract, or later the bonus form), and a pen
    const form = (title1, title2, signed) => {
      const cv = document.createElement("canvas");
      cv.width = 128; cv.height = 180;
      const g = cv.getContext("2d");
      g.fillStyle = "#e8e4d6"; g.fillRect(0, 0, 128, 180);
      g.fillStyle = "#4f8a35"; g.font = "bold 13px Trebuchet MS"; g.textAlign = "center";
      g.fillText(title1, 64, 20); g.fillText(title2, 64, 34);
      g.fillStyle = "#777";
      for (let y = 48; y < 160; y += 8) g.fillRect(12, y, 104 - (y % 24 === 0 ? 30 : 0), 2);
      g.fillStyle = "#222"; g.fillRect(12, 166, 60, 1);
      if (signed) { // your signature, from last time
        g.strokeStyle = "#1a2a5a"; g.lineWidth = 1.5; g.beginPath();
        g.moveTo(14, 164); g.bezierCurveTo(24, 150, 30, 172, 40, 158); g.bezierCurveTo(48, 150, 52, 168, 64, 160);
        g.stroke();
      }
      const paper = add(new THREE.PlaneGeometry(0.26, 0.36), new THREE.MeshPhongMaterial({ map: new THREE.CanvasTexture(cv) }), 0.05, 0.782, 0.24);
      paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.12;
      return paper;
    };
    this.paperNormal = form("EMPLOYMENT", "CONTRACT", false);
    this.paperCreepy = form("BONUS DUTIES", "AGREEMENT", true);
    const pen = add(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 5), mat(0x1a2a5a), 0.26, 0.787, 0.22);
    pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5;
    // His coffee mug
    add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 8), mat(0xc8c0a8), -0.45, 0.83, -0.25);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 8), mat(0x2a1608), -0.45, 0.878, -0.25);
    // A little Friggle Fraggle plush on the table, watching
    const mini = makeFriggle("sit");
    mini.scale.setScalar(0.13);
    mini.position.set(0.55, 0.78, -0.3);
    mini.rotation.y = -1.5; // looking at the manager... for now
    scene.add(mini);
    this.mini = mini;
    // A pink bowtie it wears later on (like Biggle Baggle's)
    const pink = new THREE.MeshPhongMaterial({ color: 0xff6fae, flatShading: true });
    const tie = new THREE.Group();
    tie.position.set(0, 0.82, 0.3); // (a sitting figure's neck, in its own units)
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 4), pink);
      wing.rotation.z = s * Math.PI / 2;
      wing.position.x = s * 0.12;
      wing.scale.set(1, 1, 0.45);
      tie.add(wing);
    }
    tie.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), pink));
    mini.add(tie);
    this.miniTie = tie;

    // A full-size Friggle Fraggle standing in the dark corner behind him.
    // (Only in the later scene. Barely lit. Is it a figure?)
    const corner = makeFriggle("stand");
    corner.position.set(-2.05, 0, -2.0);
    corner.rotation.y = Math.atan2(0 - corner.position.x, 0.9 - corner.position.z) - 0.15;
    // In deep shadow: a darker copy of the plush, so it's more of a shape than a figure
    const shadowPlush = FriggleMats.get().plush.clone();
    shadowPlush.color.set(0x2c4422);
    corner.traverse((o) => { if (o.isMesh && o.material === FriggleMats.get().plush) o.material = shadowPlush; });
    scene.add(corner);
    this.cornerFig = corner;

    // ---- his chair ----
    const chairMat = mat(0x2a2420);
    add(new THREE.BoxGeometry(0.5, 0.06, 0.45), chairMat, 0, 0.46, -1.0);
    add(new THREE.BoxGeometry(0.5, 0.6, 0.05), chairMat, 0, 0.78, -1.22);

    // ---- the lamp ----
    add(new THREE.CylinderGeometry(0.005, 0.005, 0.9, 4), mat(0x111111), 0, 2.75, -0.15);
    const shade = add(new THREE.ConeGeometry(0.22, 0.18, 8, 1, true), mat(0x2d3a2a, { side: THREE.DoubleSide }), 0, 2.25, -0.15);
    this.bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
    add(new THREE.IcosahedronGeometry(0.05, 1), this.bulbMat, 0, 2.17, -0.15);
    this.lamp = new THREE.SpotLight(0xffd2a0, 2.2, 6, 0.75, 0.55, 1.2);
    this.lamp.position.set(0, 2.15, -0.15);
    this.lamp.target.position.set(0, 0.75, -0.3);
    scene.add(this.lamp, this.lamp.target);
    this.fill = new THREE.PointLight(0xffc890, 0.35, 4, 2);
    this.fill.position.set(0, 1.6, 0.4);
    scene.add(this.fill);

    this.buildManager(mat, add);
  },

  // ---- the manager ----
  buildManager(mat, add) {
    const skin = mat(0xc89270), shirt = mat(0x3d6b35), dark = mat(0x161210), plush = FriggleMats.get().plush;
    const man = new THREE.Group();
    man.position.set(0, 0, -1.0);
    this.scene.add(man);
    this.man = man;

    // Body (a park uniform polo shirt), leaning on the table
    const torso = add(new THREE.CylinderGeometry(0.25, 0.21, 0.62, 6), shirt, 0, 1.06, 0, man);
    torso.scale.z = 0.62;
    this.torso = torso;
    add(new THREE.CylinderGeometry(0.075, 0.08, 0.1, 6), dark, 0, 1.39, 0.01, man); // collar
    // Name badge
    const bcv = document.createElement("canvas");
    bcv.width = 96; bcv.height = 36;
    const bg = bcv.getContext("2d");
    bg.fillStyle = "#f2efe2"; bg.fillRect(0, 0, 96, 36);
    bg.fillStyle = "#4f8a35"; bg.fillRect(0, 0, 96, 10);
    bg.fillStyle = "#222"; bg.font = "bold 15px Trebuchet MS"; bg.textAlign = "center"; bg.fillText("MANAGER", 48, 29);
    add(new THREE.PlaneGeometry(0.09, 0.034), new THREE.MeshPhongMaterial({ map: new THREE.CanvasTexture(bcv) }), 0.1, 1.2, 0.158, man);

    // Head (nods and turns at the neck)
    const neck = new THREE.Group();
    neck.position.set(0, 1.38, 0);
    neck.scale.setScalar(1.3); // a big, low-poly head
    man.add(neck);
    this.neck = neck;
    add(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 6), skin, 0, 0.03, 0, neck);
    const head = add(new THREE.IcosahedronGeometry(0.15, 1), skin, 0, 0.17, 0.01, neck);
    head.scale.set(0.95, 1.18, 1);
    // Ears, nose, tired eyes with heavy brows, a stubbly jaw
    for (const s of [-1, 1]) {
      add(new THREE.IcosahedronGeometry(0.03, 0), skin, s * 0.145, 0.16, 0, neck);
      add(new THREE.IcosahedronGeometry(0.016, 0), dark, s * 0.05, 0.19, 0.135, neck);
      const bag = add(new THREE.BoxGeometry(0.04, 0.008, 0.01), mat(0x8a5a48), s * 0.05, 0.168, 0.137, neck);
      bag.rotation.z = s * 0.15;
      const brow = add(new THREE.BoxGeometry(0.055, 0.012, 0.015), dark, s * 0.052, 0.222, 0.135, neck);
      brow.rotation.z = s * -0.18; // a worried frown
      if (s < 0) this.browL = brow; else this.browR = brow;
    }
    const nose = add(new THREE.ConeGeometry(0.022, 0.06, 4), skin, 0, 0.155, 0.16, neck);
    nose.rotation.x = Math.PI / 2;
    const stubble = add(new THREE.IcosahedronGeometry(0.12, 1), mat(0x6a4a3a), 0, 0.09, 0.03, neck);
    stubble.scale.set(1.0, 0.6, 0.95);
    this.mouth = add(new THREE.BoxGeometry(0.06, 0.01, 0.012), mat(0x3a1210), 0, 0.105, 0.143, neck);

    // The Friggle Fraggle frog hat
    const hat = new THREE.Group();
    hat.position.set(0, 0.25, 0.005);
    neck.add(hat);
    const dome = add(new THREE.SphereGeometry(0.165, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), plush, 0, 0, 0, hat);
    dome.scale.set(1.1, 0.95, 1.12);
    add(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 10), plush, 0, 0.005, 0, hat); // band
    for (const s of [-1, 1]) {
      add(new THREE.IcosahedronGeometry(0.065, 1), plush, s * 0.095, 0.13, 0.07, hat);
      add(new THREE.IcosahedronGeometry(0.018, 1), FriggleMats.get().eye, s * 0.1, 0.145, 0.13, hat);
    }
    const smilePts = [];
    for (let i = 0; i <= 8; i++) {
      const a = -0.6 + (i / 8) * 1.2;
      smilePts.push(new THREE.Vector3(Math.sin(a) * 0.19, 0.045 + a * a * 0.03, Math.cos(a) * 0.19));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smilePts), 10, 0.005, 3, false), FriggleMats.get().dark, 0, 0, 0, hat);

    // Arms resting on the table, hands together
    const limb = (from, to, r, m, parent) => {
      const len = from.distanceTo(to);
      const geo = new THREE.CylinderGeometry(r, r * 0.9, len, 6);
      geo.translate(0, len / 2, 0);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.copy(from);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      parent.add(mesh);
      return mesh;
    };
    this.elbows = [];
    for (const s of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(s * 0.25, 1.3, 0);
      man.add(shoulder);
      const elbowAt = new THREE.Vector3(s * 0.08, -0.47, 0.32);
      limb(new THREE.Vector3(), elbowAt, 0.065, shirt, shoulder);
      add(new THREE.IcosahedronGeometry(0.075, 1), shirt, 0, 0, 0, shoulder);
      const elbow = new THREE.Group();
      elbow.position.copy(elbowAt);
      shoulder.add(elbow);
      const handAt = new THREE.Vector3(-s * 0.18, 0.0, 0.3);
      limb(new THREE.Vector3(), handAt, 0.045, skin, elbow);
      const hand = add(new THREE.IcosahedronGeometry(0.05, 1), skin, handAt.x, handAt.y, handAt.z, elbow);
      hand.scale.set(1, 0.6, 1.3);
      this.elbows.push(elbow);
      // A fresh bandage round one hand (later scene only)
      if (s > 0) {
        const wrap = add(new THREE.CylinderGeometry(0.052, 0.05, 0.07, 7), mat(0xd8d2c0), handAt.x * 0.8, handAt.y + 0.005, handAt.z * 0.8, elbow);
        wrap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), handAt.clone().normalize());
        const spot = add(new THREE.IcosahedronGeometry(0.018, 0), mat(0x5a1610), handAt.x * 0.8, handAt.y + 0.04, handAt.z * 0.8, elbow);
        spot.scale.set(1, 0.3, 1);
        this.bandage = [wrap, spot];
      }
    }
  },

  // Dress the room for a scene: 0 = as it was at the interview, 1 = a little wrong
  setMood(creepy) {
    this.creepy = creepy;
    const c = creepy > 0;
    this.signNormal.visible = !c;
    this.signCreepy.visible = c;
    this.paperNormal.visible = !c;
    this.paperCreepy.visible = c;
    this.cornerFig.visible = c;
    this.bandage.forEach((b) => (b.visible = c));
    // The little plush starts off looking at him... or, later, already at you
    this.mini.position.set(0.55, 0.78, -0.3);
    this.mini.rotation.y = c ? Math.atan2(-this.mini.position.x, 0.9 - this.mini.position.z) : -1.5;
    this.mini.visible = creepy !== 2; // (gone, the third time)
    this.miniTie.visible = creepy >= 3; // (and then it turns up in a pink bowtie)
    // The figure in the corner: further back the first time, closer each time after
    if (creepy >= 3) this.cornerFig.position.set(-0.85, 0, -1.6);
    else if (creepy >= 2) this.cornerFig.position.set(-1.45, 0, -1.75);
    else this.cornerFig.position.set(-2.05, 0, -2.0);
    this.cornerFig.rotation.y = Math.atan2(-this.cornerFig.position.x, 0.9 - this.cornerFig.position.z) - 0.15;
    // Dimmer, sicklier light
    this.lampBase = creepy >= 3 ? 1.15 : creepy >= 2 ? 1.3 : c ? 1.55 : 2.2;
    this.lamp.color.set(c ? 0xe8e0a8 : 0xffd2a0);
    this.scene.fog.far = c ? 5.5 : 7;
    // His face: a worried frown at the interview, a fixed, too-wide smile later
    this.mouth.scale.x = creepy >= 3 ? 2.0 : c ? 1.7 : 1;
    this.mouth.position.y = c ? 0.108 : 0.105;
  },

  // ---------- running the scene ----------
  // Play a scene ("intro" or "night1"), then call onDone once it's faded to black
  start(sceneId, onDone) {
    this.build();
    const sc = SCENES[sceneId] || SCENES.intro;
    if (typeof reached === "function") reached("scene:" + sceneId); // (main.js: remember how far you've got)
    this.skipT = 0;
    this.lines = sc.lines;
    this.setMood(sc.creepy);
    this.onDone = onDone;
    this.active = true;
    this.ending = false;
    this.lineIndex = -1;
    this.t = 0;
    this.lookYaw = this.lookPitch = 0;
    this.leanAmt = 0;
    this.gesture = null;
    this.gestureT = 0;
    this.lineDelay = sc.creepy ? 2.2 : 1.2; // a moment of silence first (longer, later)
    this.ui = this.ui || {
      box: document.getElementById("subtitles"),
      text: document.getElementById("subtitle-text"),
    };
    this.ui.text.textContent = "";
    this.ui.box.classList.add("hidden");
    document.body.classList.add("intro");
  },

  nextLine() {
    this.lineIndex++;
    this.shown = 0;
    this.holdT = 0;
    this.typeT = 0;
    this.blipCount = 0;
    if (this.lineIndex >= this.lines.length) { this.finish(); return; }
    const line = this.lines[this.lineIndex];
    this.gesture = line.gesture || null;
    this.gestureT = 0;
    this.ui.box.classList.remove("hidden");
    this.ui.text.textContent = "";
    if (line.gesture === "dark") Sound.drone();
  },

  finish() {
    if (this.ending) return;
    this.ending = true;
    this.ui.box.classList.add("hidden");
    const black = document.getElementById("blackout");
    black.style.transition = "opacity 1.6s ease-in";
    black.classList.add("on");
    setTimeout(() => {
      this.active = false;
      document.body.classList.remove("intro");
      black.style.transition = "";
      black.classList.remove("on"); // fades back in to the park
      if (this.onDone) this.onDone();
    }, 2200);
  },

  update(dt) {
    this.t += dt;

    // Hold Tab / Y to skip the whole scene
    if (!this.ending) {
      this.skipT = Input.skipHeld() ? (this.skipT || 0) + dt : 0;
      document.getElementById("skip-fill").style.width = (Math.min(1, this.skipT / 0.8) * 100).toFixed(0) + "%";
      if (this.skipT > 0.8) { this.skipT = 0; this.finish(); }
    }
    const line = this.lines[this.lineIndex];

    // Advance the dialogue
    const pressed = Input.interactPressed();
    if (!this.ending) {
      if (this.lineIndex < 0 || this.lineDelay > 0) {
        this.lineDelay -= dt;
        if (this.lineDelay <= 0 && this.lineIndex < 0) this.nextLine();
      } else if (line) {
        const full = this.shown >= line.text.length;
        if (!full) {
          // Typewriter, pausing a beat on "..." and full stops
          this.typeT += dt * 34;
          while (this.typeT >= 1 && this.shown < line.text.length) {
            this.typeT -= 1;
            const ch = line.text[this.shown++];
            if (ch === "." || ch === ",") this.typeT -= 5;
            if (/[a-z]/i.test(ch) && this.blipCount++ % 2 === 0) { Sound.voiceBlip(); this.talking = 1; }
          }
          if (pressed) this.shown = line.text.length;
          this.ui.text.textContent = line.text.slice(0, this.shown);
        } else {
          this.holdT += dt;
          this.ui.text.textContent = line.text;
          const wait = 2.2 + line.text.length * 0.025;
          if (pressed || this.holdT > wait) {
            this.lineDelay = line.gesture === "pause" || line.gesture === "dark" ? 0.6 : 0.25;
            this.nextLine();
          }
        }
      }
    }

    this.animate(dt);

    // Look around a little (you're sat down)
    const look = Input.consumeLook(dt);
    this.lookYaw = Math.max(-0.7, Math.min(0.7, this.lookYaw + look.yaw));
    this.lookPitch = Math.max(-0.5, Math.min(0.4, this.lookPitch + look.pitch));
    const cam = this.camera;
    const breathe = Math.sin(this.t * 1.5) * 0.004;
    cam.position.set(0, 1.2 + breathe, 0.9);
    cam.rotation.set(-0.05 + this.lookPitch + breathe * 0.5, this.lookYaw, 0, "YXZ");
  },

  animate(dt) {
    const t = this.t;
    this.gestureT += dt;
    const gt = this.gestureT;
    const ease = (a, b) => Math.max(0, Math.min(1, (gt - a) / (b - a)));
    const pulse = (a, b) => Math.sin(Math.PI * ease(a, b)); // 0 -> 1 -> 0

    // Mouth flaps with the voice
    this.talking = Math.max(0, this.talking - dt * 9);
    this.mouth.scale.y = 1 + this.talking * 3.5;

    // Idle: breathing, small head movements (later on he hardly moves at all)
    const fidget = this.creepy ? 0.2 : 1;
    this.torso.scale.x = 1 + Math.sin(t * 1.4) * 0.012 * fidget;
    let nodX = Math.sin(t * 0.9) * 0.03 * fidget, turnY = Math.sin(t * 0.37) * 0.05 * fidget, lean = 0;
    let handLift = 0;
    const g = this.gesture;
    // "still": he stops dead, head tilted slightly, staring at you
    if (g === "still") { nodX = 0.04; turnY = 0; this.neck.rotation.z = 0.12 * ease(0.2, 0.6); }
    else this.neck.rotation.z *= 1 - Math.min(1, dt * 3);
    if (g === "hand") handLift = pulse(0.1, 1.8) * 0.9;
    if (g === "nod") nodX += pulse(0.2, 0.7) * 0.18 + pulse(0.8, 1.3) * 0.15;
    if (g === "look") turnY += pulse(0.1, 2.4) * 0.5; // glances off to the side
    if (g === "lean" || g === "dark") lean = 1;
    if (g === "pause") nodX -= pulse(0, 1.5) * 0.08;

    // Leaning in close for the last warning, and stopping all the fidgeting
    this.leanAmt = (this.leanAmt || 0) + (lean - (this.leanAmt || 0)) * (1 - Math.exp(-3 * dt));
    this.man.position.z = -1.0 + this.leanAmt * 0.1;
    this.neck.position.z = this.leanAmt * 0.14;          // head pushes forward, towards you
    this.neck.position.y = 1.38 - this.leanAmt * 0.05;
    this.neck.rotation.x = nodX * (1 - this.leanAmt) + this.leanAmt * 0.12;
    this.neck.rotation.y = turnY * (1 - this.leanAmt);
    // Brows: worried at the interview, raised in forced cheer later; lower when he leans in
    const browBase = this.creepy ? -0.14 : 0.18;
    this.browL.rotation.z = browBase + this.leanAmt * 0.35;
    this.browR.rotation.z = -browBase - this.leanAmt * 0.35;
    this.elbows[1].rotation.x = -handLift;
    this.elbows[1].rotation.z = handLift * 0.3;

    // The lamp: steady, then on "It's not your home." it flickers and dims
    let k = 1;
    if (g === "dark") {
      k = gt < 0.15 ? 0.05 : gt < 0.25 ? 1 : gt < 0.4 ? 0.1 : 0.55 + Math.sin(t * 31) * 0.05;
    } else if (Math.random() < dt * (this.creepy ? 0.9 : 0.15)) k = 0.6; // flickers (more often, later)
    this.lamp.intensity = this.lampBase * k;
    this.fill.intensity = 0.35 * k * (this.creepy ? 0.7 : 1);
    this.bulbMat.color.setRGB(k, (this.creepy ? 0.9 : 0.85) * k, (this.creepy ? 0.55 : 0.63) * k);

    // When the light comes back after going out...
    if (g === "dark" && k < 0.2) {
      // ...the little plush on the table is facing you,
      this.mini.rotation.y = Math.atan2(-this.mini.position.x, 0.9 - this.mini.position.z);
      // ...and the one in the corner isn't there any more.
      if (this.creepy) this.cornerFig.visible = false;
      // (Third time: the missing plush is back, right in front of you)
      // (Fourth time: the plush in the bowtie just... isn't there any more)
      if (this.creepy >= 3) this.mini.visible = false;
      else if (this.creepy >= 2) {
        this.mini.visible = true;
        this.mini.position.set(0.12, 0.78, 0.05);
        this.mini.rotation.y = Math.atan2(-this.mini.position.x, 0.9 - this.mini.position.z);
      }
    }
  },
};
