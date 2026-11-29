/* GLOAMWIGHT — a hooded barrow-spirit carrying a soul-lantern. Faces left. Floats.
 * 104 x 100 frame; the hem hovers ~8px above the ground line (y = 96).
 * Violet-black shroud with a ragged, animated hem; a skull glimpsed in the hood; one bony claw
 * raised behind; a teal soul-flame lantern swinging on a chain from the near hand. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;
  const W = 104, H = 100;

  const bones = {
    root:  { pivot: [52, 96] },
    body:  { parent: 'root', pivot: [56, 54] },
    hood:  { parent: 'body', pivot: [50, 36] },
    drape: { parent: 'body', pivot: [62, 34] },
    armB:  { parent: 'body', pivot: [62, 42] },
    handB: { parent: 'armB', pivot: [72, 26] },
    armF:  { parent: 'body', pivot: [46, 46] },
    foreF: { parent: 'armF', pivot: [37, 55] },
    chain: { parent: 'foreF', pivot: [28, 62] },
  };

  const hemShape = (phase) => S.hem(S.poly([[43, 40], [62, 38], [70, 56], [74, 80], [52, 82], [36, 80], [37, 60]], 3),
    { y0: 76, n: 6, amp: 11, x0: 34, x1: 76, phase, sharp: 1.2, vary: true });
  const drapeShape = (phase) => S.hem(S.poly([[58, 28], [72, 36], [86, 58], [92, 80], [70, 80], [64, 50]], 2),
    { y0: 74, n: 4, amp: 12, x0: 62, x1: 94, phase: phase * 1.3 + 0.3, sharp: 1.3, vary: true });

  const parts = [
    // trailing back drape, darkest
    { name: 'drape', bone: 'drape', ramp: R.shroud, R: 8, tone: -1, form: [80, 60, 18, 26, 0.5], fringe: { period: 5, len: 3 },
      shapeFn: (p) => drapeShape(p._hem || 0), shape: drapeShape(0) },
    // far arm: sleeve and a raised bony claw
    { name: 'armB', bone: 'armB', ramp: R.shroud, R: 4, tone: -1, cast: 'shadow',
      shape: S.tufts(S.chain([[62, 42, 5.5], [68, 33, 4.2], [71, 27, 3.6]], 2), { cx: 66, cy: 36, from: 0, to: 120, n: 3, amp: 2.2, sweep: 0.5 }) },
    { name: 'clawB1', bone: 'handB', ramp: R.bone, R: 1, tone: -1, line: [[72, 26], [70, 17]], lineCols: ['fur4'] },
    { name: 'clawB2', bone: 'handB', ramp: R.bone, R: 1, tone: -1, line: [[73, 26], [74, 16]], lineCols: ['fur4'] },
    { name: 'clawB3', bone: 'handB', ramp: R.bone, R: 1, tone: -1, line: [[74, 27], [78, 19]], lineCols: ['fur3'] },
    { name: 'clawB4', bone: 'handB', ramp: R.bone, R: 1, tone: -1, line: [[71, 27], [66, 21]], lineCols: ['fur3'] },
    // robe body with ragged hem
    { name: 'robe', bone: 'body', ramp: R.shroud, R: 12, form: [52, 54, 24, 34, 0.55], fringe: { period: 4, len: 3 },
      shapeFn: (p) => hemShape(p._hem || 0), shape: hemShape(0),
      mark: (x, y) => (y > 76 ? -1 : 0) },
    // hood: rounded crown with a pointed tip flopping back
    { name: 'hood', bone: 'hood', ramp: R.shroud, R: 8, cast: 'shadow', form: [48, 30, 14, 14, 0.6], fringe: { period: 4, len: 2 },
      shape: S.union(3, S.circle(47, 30, 12), S.cap(52, 23, 66, 13, 6.5, 1.2), S.cap(48, 36, 54, 46, 10, 8.5)) },
    // the dark hollow of the hood, and the skull inside it
    { name: 'void', bone: 'hood', ramp: R.shroud, flat: 'ink', noOutline: true, shape: S.ellipse(41.5, 34, 6.2, 8.4, 8) },
    { name: 'skull', bone: 'hood', ramp: R.bone, R: 4, tone: -2, rim: false, maxBand: 2, noOutline: true,
      shape: S.union(1, S.ellipse(39.2, 35.5, 3.4, 3.6), S.cap(38.5, 38, 39.2, 41, 2, 1.6)) },
    // near arm reaching forward with the lantern chain
    { name: 'armF', bone: 'armF', ramp: R.shroud, R: 5, cast: 'shadow',
      shape: S.tufts(S.cap(46, 46, 37, 55, 6, 4.8), { cx: 42, cy: 52, from: 40, to: 160, n: 3, amp: 2.6, sweep: 0.6 }) },
    { name: 'foreF', bone: 'foreF', ramp: R.shroud, R: 4, cast: 'shadow',
      shape: S.tufts(S.cap(37, 55, 30, 60, 4.6, 3.8), { cx: 33, cy: 58, from: 40, to: 170, n: 3, amp: 2.4, sweep: 0.6 }) },
    { name: 'chainL', bone: 'chain', ramp: R.iron, line: [[28, 62], [27, 72]], lineCols: ['slate'], lineSeg: (t) => (Math.round(t * 10) % 2 ? 'night4' : 'frost') },
    { name: 'handF', bone: 'foreF', ramp: R.bone, R: 1.6, tone: -1, rim: false, shape: S.union(1, S.circle(28.5, 61.5, 2), S.cap(27, 61, 25, 64, 1, 0.8)) },
    // lantern: iron cage with soul-flame
    { name: 'lanternCap', bone: 'chain', ramp: R.iron, R: 2, shape: S.poly([[23.5, 73], [30.5, 73], [29, 70.5], [25, 70.5]], 0.4) },
    { name: 'lanternGlass', bone: 'chain', ramp: R.teal, R: 4, tone: 1, rim: false, form: [26, 77, 4, 5, 0.7], outline: 'teal0',
      shape: S.poly([[23, 74], [31, 74], [30.5, 81], [23.5, 81]], 0.6) },
    { name: 'lanternBase', bone: 'chain', ramp: R.iron, R: 2, shape: S.poly([[22.5, 81], [31.5, 81], [30, 84], [24, 84]], 0.4) },
  ];

  const flame = [
    [[0, 0, 'white'], [0, -1, 'teal3'], [-1, 1, 'teal3'], [1, 1, 'teal3'], [0, 1, 'white'], [0, -2, 'teal3'], [0, 2, 'teal3']],
    [[0, 0, 'white'], [1, -1, 'teal3'], [-1, 1, 'teal3'], [1, 1, 'teal3'], [0, 1, 'white'], [1, -2, 'teal3'], [0, 2, 'teal3']],
    [[0, 0, 'white'], [-1, -1, 'teal3'], [-1, 1, 'teal3'], [1, 1, 'teal3'], [0, 1, 'teal3'], [-1, -2, 'teal3'], [0, 2, 'teal3'], [0, -1, 'teal3']],
  ];
  const decals = [
    { name: 'eyes', bone: 'hood', at: [37.5, 34.5], pixels: (p) => (p._eye === 'shut'
      ? [[0, 0, 'teal1'], [1, 0, 'teal1'], [3, 0, 'teal1']]
      : [[0, 0, 'white'], [1, 0, 'teal3'], [3, 0, 'teal3'], [-1, 0, 'teal2'], [0, -1, 'teal1'], [3, -1, 'teal1'], [0, 1, 'teal1']]) },
    { name: 'teeth', bone: 'hood', at: [37.5, 39.5], pixels: [[0, 0, 'fur3'], [1, 0, 'fur1'], [2, 0, 'fur3'], [0, 1, 'fur1'], [2, 1, 'fur1']] },
    { name: 'flame', bone: 'chain', at: [26.7, 77.5], pixels: (p) => flame[(p._flame || 0) % 3] },
    { name: 'cageBars', bone: 'chain', at: [24.5, 75], pixels: [[0, 0, 'night2'], [0, 1, 'night2'], [0, 2, 'night2'], [0, 3, 'night2'], [5, 0, 'night2'], [5, 1, 'night2'], [5, 2, 'night2'], [5, 3, 'night2']] },
  ];

  const anchors = {
    mouth: { bone: 'hood', at: [38, 40] }, head: { bone: 'hood', at: [44, 22] },
    chest: { bone: 'body', at: [50, 52] }, lantern: { bone: 'chain', at: [27, 77] },
  };

  const def = { w: W, h: H, bounce: 'night4', bones, parts, decals, anchors, bands: [-0.02, 0.3, 0.62, 0.9] };

  const idle = (t) => ({
    root: { y: [0, -1, -2, -1][t] },
    hood: { r: [0, -1, -1, 0][t] },
    armF: { r: [0, 1, 2, 1][t] }, chain: { r: [-3, 0, 3, 0][t] },
    armB: { r: [0, -2, -3, -2][t] },
    _hem: t * 0.25, _flame: t,
  });
  const POSES = {
    idle0: idle(0), idle1: idle(1), idle2: idle(2), idle3: idle(3),
    windup0: { root: { y: -4, x: 3 }, body: { r: 6 }, hood: { r: 8 }, armB: { r: 12 }, armF: { r: 30 }, foreF: { r: 20 }, chain: { r: -10 }, drape: { r: 4 }, _hem: 0.4, _flame: 1 },
    windup1: { root: { y: -7, x: 5 }, body: { r: 10 }, hood: { r: 12 }, armB: { r: 20 }, handB: { r: 10 }, armF: { r: 46 }, foreF: { r: 30 }, chain: { r: -16 }, drape: { r: 8 }, _hem: 0.6, _flame: 2 },
    lunge: { root: { x: -8, y: 2 }, body: { r: -14 }, hood: { r: -10 }, armB: { r: -60 }, handB: { r: -20 }, armF: { r: -30 }, foreF: { r: -10 }, chain: { r: 30 }, drape: { r: -10 }, _hem: 0.8, _flame: 0 },
    recoil: { root: { x: 4, y: -2 }, body: { r: 10 }, hood: { r: 16 }, armB: { r: 30 }, armF: { r: 20 }, chain: { r: -24 }, drape: { r: 10 }, _hem: 0.15, _flame: 2, _eye: 'shut' },
    stagger0: { root: { y: 3 }, body: { r: -4 }, hood: { r: -14 }, armB: { r: 20 }, armF: { r: 10 }, chain: { r: 8 }, _hem: 0.5, _flame: 1, _eye: 'shut' },
    stagger1: { root: { y: 4, x: 1 }, body: { r: -6 }, hood: { r: -18 }, armB: { r: 24 }, armF: { r: 12 }, chain: { r: 12 }, _hem: 0.7, _flame: 2, _eye: 'shut' },
  };
  const ORDER = ['idle0', 'idle1', 'idle2', 'idle3', 'windup0', 'windup1', 'lunge', 'lungeSmear', 'recoil', 'stagger0', 'stagger1'];

  function build() {
    const frames = {};
    for (const k in POSES) frames[k] = SH.rig.render(def, POSES[k]);
    frames.lungeSmear = SH.rig.smear(frames.lunge, +1, 16, ['vio1', 'vio0', 'night2', 'night1']);
    return frames;
  }

  SH.sprites = SH.sprites || {};
  SH.sprites.wight = { def, POSES, ORDER, build, facing: -1, floats: true, shadowW: 22, groundY: 96,
    anim: { idle: ['idle0', 'idle1', 'idle2', 'idle3'], windup: ['windup0', 'windup1'], lunge: ['lungeSmear', 'lunge'], recoil: ['recoil'], stagger: ['stagger0', 'stagger1'] } };
})(typeof window !== 'undefined' ? window : globalThis);
