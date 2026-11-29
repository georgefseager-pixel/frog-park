/* WREN: the hero, a small word-mage. Faces right. 96 x 80 frame, ground at y = 62 (+oy).
 * Chibi proportions (about 2.2 heads tall): a big round head with a fringe, a floppy lilac
 * wizard hat with a star badge, a red scarf whose tail flutters, a sky-blue tunic, little boots,
 * and a star-tipped wand. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;
  const W = 96, H = 80;

  const star = (cx, cy, ro, ri) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return S.poly(pts, 0.3);
  };

  const bones = {
    root:   { pivot: [28, 62] },
    body:   { parent: 'root', pivot: [28, 57] },
    head:   { parent: 'body', pivot: [28, 46] },
    hat:    { parent: 'head', pivot: [28, 28] },
    hatTip: { parent: 'hat', pivot: [21, 16] },
    scarf:  { parent: 'body', pivot: [24, 47] },
    armF:   { parent: 'body', pivot: [32, 48] },
    staff:  { parent: 'armF', pivot: [36.5, 54] },
    armB:   { parent: 'body', pivot: [24, 48] },
    foreB:  { parent: 'armB', pivot: [21, 53] },
    legF:   { parent: 'root', pivot: [31, 56] },
    legB:   { parent: 'root', pivot: [25, 56] },
  };

  const parts = [
    // far arm and leg, a tone darker
    { name: 'armB', bone: 'armB', ramp: R.tunic, R: 2.4, tone: -1, shape: S.cap(24, 48, 21.5, 53, 2.5, 2.1) },
    { name: 'handB', bone: 'foreB', ramp: R.skin, R: 1.8, tone: -1, shape: S.circle(21, 54.2, 2) },
    { name: 'legB', bone: 'legB', ramp: R.boots, R: 2.4, tone: -1, shape: S.union(1.2, S.cap(25, 55, 25, 59.5, 2.7, 2.5), S.ellipse(26.4, 60.6, 3.4, 2)) },
    // scarf tail flutters behind
    { name: 'scarfTail', bone: 'scarf', ramp: R.scarf, R: 2.2, cast: 'shadow',
      shape: S.union(1, S.cap(24, 47, 18, 50.5, 2.7, 1.8), S.cap(18, 50.5, 15.5, 49, 1.8, 1.2)) },
    { name: 'legF', bone: 'legF', ramp: R.boots, R: 2.4, cast: 'shadow', shape: S.union(1.2, S.cap(31, 55, 31, 59.5, 2.8, 2.6), S.ellipse(32.8, 60.6, 3.6, 2)) },
    // tunic: a little bell shape
    { name: 'tunic', bone: 'body', ramp: R.tunic, R: 5.5, cast: 'shadow', form: [28, 50, 9, 8, 0.55],
      shape: S.poly([[22.5, 45.5], [33.5, 45.5], [36.5, 56.5], [19.5, 56.5]], 2.4),
      mark: (x, y) => (y > 55 ? -1 : 0) },
    { name: 'buttons', bone: 'body', ramp: R.star, flat: 'lemon', noOutline: true, shape: S.union(0, S.circle(29.5, 50.5, 0.9), S.circle(29.8, 53.5, 0.9)) },
    // head: hair behind, face, fringe in front
    // a soft bob: rounded at the back with a little flick, combed strands catching the light
    { name: 'hairBack', bone: 'head', ramp: R.hair, R: 7, form: [26, 34, 12, 12, 0.5], strands: { angle: 75, period: 3.2, amp: 0.22 },
      shape: S.union(1.5, S.circle(27.6, 35.4, 10.6), S.chain([[20, 40, 3.2], [18.5, 44.5, 2.2], [20.5, 46.5, 1.2]], 1)) },
    { name: 'face', bone: 'head', ramp: R.skin, R: 7, tone: 1, rim: false, form: [31, 36, 10, 10, 0.45], shape: S.ellipse(30.2, 37.6, 8.6, 8.3) },
    { name: 'fringe', bone: 'head', ramp: R.hair, R: 3, cast: 'line', form: [28, 30, 10, 4, 0.5],
      shape: S.poly([[19.5, 29.5], [38.5, 28.5], [38.5, 32], [35.5, 31], [33, 33.6], [30.5, 31.4], [27.5, 33.8], [24.5, 31.6], [21, 34]], 0.5) },
    // scarf wrap
    { name: 'scarf', bone: 'body', ramp: R.scarf, R: 2.6, cast: 'shadow', form: [27, 45, 8, 3, 0.5], shape: S.ellipse(28.4, 46.3, 7.8, 2.7) },
    // the floppy hat
    { name: 'hatCone', bone: 'hat', ramp: R.hat, R: 6, cast: 'shadow', form: [26, 21, 10, 9, 0.5],
      shape: S.chain([[28, 27.5, 8.2], [27, 21.5, 6.2], [24.5, 17, 4.2], [21, 15.5, 2.6]], 2) },
    { name: 'hatTip', bone: 'hatTip', ramp: R.hat, R: 2, cast: 'shadow', shape: S.chain([[21, 15.5, 2.6], [17, 17, 1.8], [15, 20, 1.3]], 1) },
    { name: 'hatBrim', bone: 'hat', ramp: R.hat, R: 3, cast: 'line', tone: -1, form: [28, 28, 14, 4, 0.5], shape: S.ellipse(28.5, 28.6, 14, 3.3, -5) },
    { name: 'hatBand', bone: 'hat', ramp: R.scarf, R: 2, rim: false, shape: S.inter(S.chain([[28, 27.5, 8.4], [27, 21.5, 6.4]], 2), S.poly([[15, 24], [42, 24], [42, 26.5], [15, 26.5]])) },
    { name: 'tassel', bone: 'hatTip', ramp: R.star, R: 1.5, shape: S.circle(14.7, 21.4, 1.9) },
    // near arm, hand and the wand
    { name: 'armF', bone: 'armF', ramp: R.tunic, R: 2.4, cast: 'shadow', shape: S.cap(32, 48, 35.5, 52.8, 2.6, 2.2) },
    { name: 'staff', bone: 'staff', ramp: R.wood, line: [[37.5, 58.5], [44.5, 45.5]], width: 2, lineCols: ['sand', 'tan'] },
    { name: 'starTip', bone: 'staff', ramp: R.star, R: 3, rim: false, form: [45, 42, 4, 4, 0.6], shape: star(45.3, 42.4, 4.4, 2) },
    { name: 'hand', bone: 'armF', ramp: R.skin, R: 1.8, cast: 'shadow', shape: S.circle(36.6, 54, 2.1) },
  ];

  // big chibi eyes: a lash line, a shine, and a blue tint in the lower iris (the far eye is narrower)
  const eyeNear = [[0, -1, 'ink'], [1, -1, 'ink'], [2, -1, 'ink'], [0, 0, 'white'], [1, 0, 'ink'], [2, 0, 'ink'], [0, 1, 'ink'], [1, 1, 'ink'], [2, 1, 'ink'], [0, 2, 'ink'], [1, 2, 'ocean'], [2, 2, 'ink']];
  const eyeFar = [[0, -1, 'ink'], [1, -1, 'ink'], [0, 0, 'white'], [1, 0, 'ink'], [0, 1, 'ink'], [1, 1, 'ink'], [0, 2, 'ocean'], [1, 2, 'ink']];
  const eyeShut = [[0, 1, 'ink'], [1, 2, 'ink'], [2, 1, 'ink']];
  const eyeHappy = [[0, 2, 'ink'], [1, 1, 'ink'], [2, 2, 'ink']];
  const eyes = (open) => (p) => (p._eye === 'shut' ? eyeShut : p._eye === 'happy' ? eyeHappy : open);
  const decals = [
    { name: 'eyeNear', bone: 'head', at: [34.2, 35.6], pixels: eyes(eyeNear) },
    { name: 'eyeFar', bone: 'head', at: [28.8, 35.6], pixels: eyes(eyeFar) },
    { name: 'blush', bone: 'head', at: [26.6, 39.8], pixels: [[0, 0, 'blush'], [1, 0, 'pink'], [9, 0, 'pink'], [10, 0, 'blush']] },
    { name: 'mouth', bone: 'head', at: [31.8, 41.6], pixels: (p) => (p._eye === 'shut' ? [[0, 0, 'skin0'], [1, 0, 'skin0']] : [[0, 0, 'rose'], [1, 1, 'berry'], [2, 0, 'rose']]) },
    { name: 'badge', bone: 'hat', at: [29.5, 22], pixels: [[0, -1, 'lemon'], [-1, 0, 'lemon'], [0, 0, 'white'], [1, 0, 'lemon'], [0, 1, 'honey']] },
    { name: 'glint', bone: 'staff', at: [44.2, 41], pixels: (p) => (p._glow ? [[0, 0, 'white'], [-2, -2, 'butter'], [3, -3, 'white'], [-3, 2, 'butter'], [4, 2, 'butter']] : [[0, 0, 'white']]) },
  ];

  const anchors = {
    staffTip: { bone: 'staff', at: [45.3, 42.4] },
    chest: { bone: 'body', at: [28, 50] },
    head: { bone: 'head', at: [29, 24] },
    handB: { bone: 'foreB', at: [21, 54] },
  };

  const def = { w: W, h: H, ox: 12, oy: 16, bones, parts, decals, anchors, bounce: null, bands: [-0.12, 0.2, 0.55, 0.85] };

  const idle = (t) => ({
    body: { sy: [1, 1.015, 1.03, 1.015][t], sx: [1, 0.995, 0.99, 0.995][t] },
    head: { y: [0, 0, -1, 0][t], r: [0, -1, -1.5, -1][t] },
    hat: { r: [0, 1, 2, 1][t] }, hatTip: { r: [0, 4, 7, 4][t] },
    scarf: { r: [0, 4, 7, 3][t] }, armF: { r: [0, -2, -3, -2][t] },
  });
  const POSES = {
    idle0: idle(0), idle1: idle(1), idle2: idle(2), idle3: idle(3),
    // cast: wand swung up and back, then flung forward with a little hop
    cast0: { body: { r: -6, sy: 0.96 }, head: { r: -6 }, armF: { r: -140 }, staff: { r: 80 }, armB: { r: 30 }, hat: { r: -6 }, hatTip: { r: -12 }, scarf: { r: 10 }, _glow: true },
    cast1: { root: { y: -2 }, body: { r: 8, sy: 1.04 }, head: { r: 6 }, armF: { r: -70 }, staff: { r: 110 }, armB: { r: -40 }, foreB: { r: -20 }, hat: { r: 10 }, hatTip: { r: 18 }, scarf: { r: -14 }, legF: { r: -12 }, legB: { r: 14 }, _glow: true, _eye: 'happy' },
    guard: { body: { r: -4, sy: 0.95 }, head: { r: -6 }, armF: { r: -96 }, staff: { r: 166 }, armB: { r: -30 }, hat: { r: -4 }, hatTip: { r: -8 }, legF: { r: -8 }, legB: { r: 10 }, _glow: true },
    hurt: { root: { x: -2 }, body: { r: -12, sx: 1.04, sy: 0.96 }, head: { r: -14, x: -1 }, armF: { r: 30 }, staff: { r: -5 }, armB: { r: 40 }, hat: { r: -18, y: -2 }, hatTip: { r: -20 }, scarf: { r: 20 }, legF: { r: 8 }, _eye: 'shut' },
    victory: { root: { y: -3 }, body: { sy: 1.05 }, head: { r: -4 }, armF: { r: -165 }, staff: { r: 165 }, armB: { r: 120 }, hat: { r: -6 }, hatTip: { r: 10 }, scarf: { r: 14 }, _glow: true, _eye: 'happy' },
    down: { body: { r: 10, y: 5, sy: 0.92 }, head: { r: 18, y: 2 }, armF: { r: 20 }, staff: { r: -70 }, hat: { r: 34, x: 3, y: 2 }, hatTip: { r: 30 }, _hide: ['legF', 'legB'], _eye: 'shut' },
  };
  const ORDER = ['idle0', 'idle1', 'idle2', 'idle3', 'cast0', 'cast1', 'guard', 'hurt', 'victory', 'down'];

  function build() {
    const frames = {};
    for (const k in POSES) frames[k] = SH.rig.render(def, POSES[k]);
    return frames;
  }

  SH.sprites = SH.sprites || {};
  SH.sprites.hero = { def, POSES, ORDER, build, facing: 1,
    anim: { idle: ['idle0', 'idle1', 'idle2', 'idle3'], cast: ['cast0', 'cast1'], guard: ['guard'], hurt: ['hurt'], victory: ['victory'], down: ['down'] } };
})(typeof window !== 'undefined' ? window : globalThis);
