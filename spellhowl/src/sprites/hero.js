/* WREN — the hero, a young lexicaster. Faces right. 56 x 64 frame, ground at y = 62.
 * Crimson hooded cloak, cream fur collar, slate tunic, leather boots, a staff topped with a
 * glowing ice-rune crystal. About 3.5 heads tall: chunky 16-bit battle-sprite proportions. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;

  const W = 96, H = 80;

  const bones = {
    root:  { pivot: [28, 62] },
    body:  { parent: 'root', pivot: [27, 44] },
    head:  { parent: 'body', pivot: [28, 27] },
    cloak: { parent: 'body', pivot: [24, 27] },
    hem:   { parent: 'cloak', pivot: [18, 46] },
    armF:  { parent: 'body', pivot: [30, 30] },
    foreF: { parent: 'armF', pivot: [32, 36] },
    staff: { parent: 'foreF', pivot: [37, 41] },
    armB:  { parent: 'body', pivot: [24, 30] },
    foreB: { parent: 'armB', pivot: [23, 36] },
    legF:  { parent: 'root', pivot: [30, 47] },
    legB:  { parent: 'root', pivot: [25, 47] },
  };

  const parts = [
    // back cloak: hangs from the shoulders, sweeps back, ragged-free tailored hem
    { name: 'cloakB', bone: 'cloak', ramp: R.cloak, R: 7, form: [22, 38, 12, 20, 0.5], fringe: { period: 5, len: 2 },
      shape: S.poly([[21, 25], [30, 26], [28, 44], [27, 58], [12, 58], [9, 54], [15, 38]], 1.5) },
    { name: 'hem', bone: 'hem', ramp: R.cloak, R: 5, tone: -1, form: [16, 54, 10, 6, 0.5],
      shape: S.poly([[13, 46], [26, 48], [27, 58], [17, 59], [8, 57], [9, 52]], 1.2) },
    // far leg
    { name: 'legB', bone: 'legB', ramp: R.leather, R: 2.5, tone: -1, cast: 'shadow',
      shape: S.union(1.2, S.cap(25, 46, 24, 57, 2.6, 2.3), S.ellipse(25.5, 59.6, 3.6, 2.2)) },
    // far arm (mostly hidden until it reaches out to cast)
    { name: 'armB', bone: 'armB', ramp: R.tunic, R: 2.5, tone: -1, shape: S.cap(24, 29, 23, 36, 2.6, 2.2) },
    { name: 'foreB', bone: 'foreB', ramp: R.tunic, R: 2.2, tone: -1, shape: S.cap(23, 36, 24, 41, 2.2, 1.9) },
    { name: 'handB', bone: 'foreB', ramp: R.skin, R: 1.5, tone: -1, shape: S.circle(24.5, 42, 1.8) },
    // near leg
    { name: 'legF', bone: 'legF', ramp: R.leather, R: 2.5, cast: 'shadow',
      shape: S.union(1.2, S.cap(30, 46, 31, 57, 2.7, 2.4), S.ellipse(32.6, 59.6, 3.7, 2.2)) },
    // tunic + robe skirt
    { name: 'tunic', bone: 'body', ramp: R.tunic, R: 6, cast: 'shadow', form: [27, 38, 9, 14, 0.5],
      shape: S.union(2, S.cap(27, 29, 27, 40, 5.6, 5), S.poly([[22, 39], [32, 39], [35, 51], [20, 51]], 1.3)),
      mark: (x, y) => (y > 47 ? -1 : 0) },
    { name: 'belt', bone: 'body', ramp: R.leather, R: 2, tone: -1, cast: 'shadow', rim: false,
      shape: S.poly([[21.5, 39.2], [32.5, 39.2], [32.8, 41.2], [21.3, 41.2]], 0.2) },
    // shoulder capelet
    { name: 'cape', bone: 'body', ramp: R.cloak, R: 5, cast: 'shadow', form: [26, 28, 9, 6, 0.6],
      shape: S.poly([[20, 26], [33, 26], [35, 33], [27, 35], [19, 33]], 2) },
    // head: face then hood over it
    { name: 'face', bone: 'head', ramp: R.skin, R: 5, tone: 1, form: [31, 19, 6, 6, 0.4], rim: false,
      shape: S.ellipse(30.5, 21, 4.8, 5.2) },
    { name: 'hood', bone: 'head', ramp: R.cloak, R: 6, cast: 'line', form: [26, 17, 10, 9, 0.6], fringe: { period: 4, len: 2 },
      shape: S.sub(S.union(2.5, S.circle(28, 18.5, 7.6), S.cap(26, 21, 24, 28, 6.4, 6)), S.ellipse(33.3, 22.2, 4.6, 5.2, 10), 0.6) },
    // fur collar
    { name: 'collar', bone: 'body', ramp: R.cream, R: 4, cast: 'shadow', form: [27, 27, 8, 4, 0.5], fringe: { period: 3, len: 1 },
      shape: S.tufts(S.ellipse(28, 28.3, 7.2, 3.2), { cx: 28, cy: 27, from: 20, to: 160, n: 6, amp: 1.4, sweep: 0 }) },
    // near arm and hand
    { name: 'armF', bone: 'armF', ramp: R.tunic, R: 2.6, cast: 'shadow', shape: S.cap(30, 30, 32, 36, 2.8, 2.3) },
    { name: 'foreF', bone: 'foreF', ramp: R.tunic, R: 2.3, cast: 'shadow', shape: S.cap(32, 36, 36, 40, 2.3, 2) },
    // staff (pixel line) and its head
    { name: 'staff', bone: 'staff', ramp: R.leather, line: [[39.5, 9], [35, 61]], width: 2, lineCols: ['skin1', 'skin0'],
      lineSeg: (t) => (t < 0.04 ? 'gold' : null) },
    { name: 'prong', bone: 'staff', ramp: R.gold, R: 2, tone: 0, rim: false,
      shape: S.sub(S.circle(39.5, 6.5, 4.3), S.union(0, S.circle(39.8, 5.2, 3), S.poly([[36, -2], [43, -2], [41, 3], [38, 3]]))) },
    { name: 'crystal', bone: 'staff', ramp: R.ice, R: 2.5, rim: false, form: [39, 4.5, 3, 4, 0.6], outline: 'night2',
      shape: S.poly([[39.6, 0.5], [42, 4.6], [39.6, 9], [37.2, 4.6]], 0.2) },
    { name: 'hand', bone: 'foreF', ramp: R.skin, R: 1.6, cast: 'shadow', shape: S.circle(37.2, 41, 1.9) },
  ];

  const decals = [
    // eye (3/4 profile), brow shadow from the hood
    { name: 'eye', bone: 'head', at: [33.5, 21], pixels: (p) => (p._eye === 'shut'
      ? [[0, 0, 'skin0'], [1, 0, 'skin0']]
      : [[0, 0, 'ink'], [0, 1, 'night3'], [1, 0, 'skin0']]) },
    { name: 'hair', bone: 'head', at: [30, 17.5], pixels: [[0, 0, 'dusk'], [1, 0, 'frost'], [2, 0, 'snow2'], [3, 0, 'frost'],
      [1, 1, 'dusk'], [2, 1, 'frost'], [3, 1, 'dusk'], [3, 2, 'slate']] },
    { name: 'blush', bone: 'head', at: [33.5, 23.5], pixels: [[0, 0, 'skin1']] },
    { name: 'buckle', bone: 'body', at: [29.5, 39.5], pixels: [[0, 0, 'gold'], [1, 0, 'amber'], [0, 1, 'amber'], [1, 1, 'crim0']] },
    { name: 'glint', bone: 'staff', at: [38.6, 3], pixels: (p) => (p._glow ? [[0, 0, 'white'], [0, 1, 'ice1'], [-1, 0, 'ice1'], [1, 0, 'ice1'], [0, -1, 'ice1']] : [[0, 0, 'white']]) },
  ];

  const anchors = {
    staffTip: { bone: 'staff', at: [39.6, 4] },
    chest: { bone: 'body', at: [28, 34] },
    head: { bone: 'head', at: [29, 14] },
    handB: { bone: 'foreB', at: [24.5, 42] },
  };

  const def = { w: W, h: H, bounce: 'night4', ox: 12, oy: 16, bones, parts, decals, anchors, bands: [-0.05, 0.28, 0.6, 0.86] };

  const idle = (t) => {
    const b = [0, 0, 1, 1][t];
    return {
      body: { y: b }, head: { y: 0, r: [0, 0, -1, -1][t] },
      cloak: { r: [0, 1, 2, 1][t] }, hem: { r: [0, 2, 3, 1][t] },
      armF: { r: 0 }, foreF: { r: 0 }, staff: { y: 0 },
    };
  };
  const POSES = {
    idle0: idle(0), idle1: idle(1), idle2: idle(2), idle3: idle(3),
    // cast: staff drawn back, then thrust forward, far hand flung out
    cast0: { body: { r: -6, x: -1 }, head: { r: -4 }, armF: { r: -30 }, foreF: { r: -40 }, staff: { r: 45 },
      armB: { r: -40 }, foreB: { r: -30 }, cloak: { r: 6 }, hem: { r: 8 }, _glow: true },
    cast1: { body: { r: 8, x: 2 }, head: { r: 4 }, armF: { r: -80 }, foreF: { r: 0 }, staff: { r: 135 },
      armB: { r: -92 }, foreB: { r: 14 }, cloak: { r: -8, x: -1 }, hem: { r: -12 }, legF: { r: -10, x: 1 }, legB: { r: 12, x: -1 }, _glow: true },
    // guard: staff held crosswise to parry
    guard: { body: { r: -4, y: 1 }, head: { r: -6 }, armF: { r: -60 }, foreF: { r: -40 }, staff: { r: 140 },
      armB: { r: -60 }, foreB: { r: -50 }, cloak: { r: 4 }, hem: { r: 6 }, legF: { r: -6 }, legB: { r: 8 }, _glow: true },
    hurt: { root: { x: -2 }, body: { r: -12, x: -2 }, head: { r: -14, x: -1 }, armF: { r: 20 }, foreF: { r: 16 }, staff: { r: -51 },
      cloak: { r: 10 }, hem: { r: 14 }, legF: { r: 8 }, legB: { r: -4 }, _eye: 'shut' },
    victory: { body: { y: -1 }, armF: { r: -112 }, foreF: { r: -12 }, staff: { r: 134 }, head: { r: -6 }, cloak: { r: 4 }, hem: { r: 6 }, _glow: true },
    down: { body: { r: 8, y: 9 }, head: { r: 22, y: 1 }, armF: { r: 10 }, foreF: { r: 30 }, staff: { r: -70 },
      cloak: { r: 4, y: 0 }, hem: { r: -10, y: -6 }, _hide: ['legF', 'legB'], _eye: 'shut' },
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
