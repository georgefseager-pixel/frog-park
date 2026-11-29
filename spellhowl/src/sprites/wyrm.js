/* HOARTONGUE, THE UNSPOKEN — frost wyrm, the boss. Faces left. 136 x 116 frame, ground y = 112.
 * A heavy wingless-bodied drake rearing on an S-curved neck: navy scales lit slate, pale ribbed
 * belly plates, ice-crystal spines along neck and back, swept-back horns, a half-spread violet
 * wing, a planted foreclaw and a coiled tail. Eyes burn magenta. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;
  const W = 136, H = 116;

  const bones = {
    root:  { pivot: [72, 112] },
    body:  { parent: 'root', pivot: [84, 86] },
    tail:  { parent: 'body', pivot: [104, 96] },
    wingB: { parent: 'body', pivot: [88, 64] },
    wingF: { parent: 'body', pivot: [82, 66] },
    neck1: { parent: 'body', pivot: [68, 72] },
    neck2: { parent: 'neck1', pivot: [58, 52] },
    head:  { parent: 'neck2', pivot: [44, 36] },
    jaw:   { parent: 'head', pivot: [36, 36] },
    armF:  { parent: 'body', pivot: [66, 84] },
    armL:  { parent: 'armF', pivot: [58, 98] },
    legH:  { parent: 'root', pivot: [96, 92] },
  };

  // ice spine: small crystal triangle along a direction
  const spike = (x, y, ang, len, w) => {
    const a = ang * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a);
    return S.poly([[x - ny * w, y + nx * w], [x + ny * w, y - nx * w], [x + nx * len, y + ny * len]], 0.3);
  };
  const neckPts = [[70, 74, 12.5], [60, 62, 9.5], [60, 51, 8.5], [55, 42, 7.5], [47, 36, 7]];
  const ribs = (x, y) => (Math.round(y * 0.9) % 3 === 0 ? -1 : 0);

  const parts = [
    // far wing: membrane behind everything
    { name: 'wingB', bone: 'wingB', ramp: R.violet, R: 8, tone: -2, form: [104, 40, 20, 22, 0.4],
      shape: S.poly([[88, 62], [98, 30], [112, 16], [118, 28], [128, 30], [124, 42], [132, 52], [116, 54], [106, 66]], 0.6) },
    // tail coiling on the ground at the right
    { name: 'tail', bone: 'tail', ramp: R.scale, R: 6, cast: 'shadow', form: [112, 100, 18, 10, 0.5], fringe: { period: 3, len: 1 },
      shape: S.chain([[100, 96, 10], [114, 104, 7.5], [126, 104, 5], [132, 96, 3], [130, 89, 1.2]], 3),
      mark: (x, y) => (y > 104 ? 1 : 0) },
    { name: 'tailSpikes', bone: 'tail', ramp: R.ice, R: 2, cast: 'shadow',
      shape: S.union(0, spike(112, 95, -110, 6, 2), spike(122, 97, -80, 5, 1.6), spike(130, 91, -40, 4, 1.3)) },
    // far hind leg
    { name: 'legHB', bone: 'legH', ramp: R.scale, R: 5, tone: -2, shape: S.union(2, S.chain([[100, 88, 8], [106, 100, 5], [100, 110, 4]], 2), S.ellipse(97, 110.5, 6, 2.5)) },
    // body
    { name: 'body', bone: 'body', ramp: R.scale, R: 16, form: [84, 84, 26, 20, 0.6], fringe: { period: 4, len: 2 },
      shape: S.union(6, S.ellipse(84, 86, 24, 17, -8), S.circle(70, 76, 13)) },
    { name: 'belly', bone: 'body', ramp: R.belly, R: 8, tone: -1, cast: 'shadow', form: [74, 92, 14, 12, 0.5], mark: ribs,
      shape: S.inter(S.ellipse(80, 90, 22, 15, -8), S.ellipse(64, 100, 20, 16)) },
    { name: 'backSpikes', bone: 'body', ramp: R.ice, R: 2.5, cast: 'shadow',
      shape: S.union(0, spike(80, 70, -100, 9, 3), spike(90, 70, -80, 8, 2.8), spike(99, 74, -60, 7, 2.5), spike(106, 81, -40, 6, 2.2)) },
    // near hind leg (thigh, shin, foot)
    { name: 'legH', bone: 'legH', ramp: R.scale, R: 8, cast: 'shadow', form: [96, 94, 12, 12, 0.5],
      shape: S.union(2, S.chain([[94, 88, 11], [100, 100, 6], [94, 109, 4.5]], 3), S.ellipse(90, 110.5, 7, 2.8)) },
    // near wing, half spread: arm bones + membrane
    { name: 'wingF', bone: 'wingF', ramp: R.violet, R: 9, tone: -2, cast: 'shadow', form: [100, 46, 18, 20, 0.5], fringe: { period: 5, len: 2 },
      shape: S.poly([[80, 66], [86, 42], [96, 24], [104, 12], [102, 22], [107, 29], [116, 26], [112, 34], [113, 40], [124, 44], [114, 47], [109, 52], [104, 62], [92, 70]], 0.4) },
    { name: 'wingBone', bone: 'wingF', ramp: R.scale, R: 2.5, cast: 'shadow',
      shape: S.union(1.5, S.cap(82, 64, 87, 42, 3.4, 2.4), S.cap(87, 42, 96, 25, 2.4, 1.6), S.cap(96, 25, 104, 12, 1.6, 0.7),
        S.cap(95, 27, 116, 26, 1.3, 0.6), S.cap(93, 31, 124, 44, 1.3, 0.6)) },
    { name: 'wingClaw', bone: 'wingF', ramp: R.bone, R: 1, tone: -1, shape: spike(96, 24, -150, 5, 1.4) },
    // neck: chain of scales with pale throat plates on the front
    { name: 'neck', bone: 'neck2', ramp: R.scale, R: 8, cast: 'shadow', form: [58, 56, 14, 22, 0.5], fringe: { period: 4, len: 2 },
      shapeFn: (p) => S.chain(neckPts, 2.5), shape: S.chain(neckPts, 2.5) },
    { name: 'throat', bone: 'neck2', ramp: R.belly, R: 5, tone: -1, cast: 'shadow', mark: ribs,
      shape: S.inter(S.chain([[66, 76, 9], [56, 63, 6.5], [56, 51, 5.5], [50, 42, 5]], 2.5), S.chain([[58, 80, 9], [49, 64, 7], [50, 51, 6], [43, 42, 5]], 2)) },
    { name: 'neckSpikes', bone: 'neck2', ramp: R.ice, R: 2, cast: 'shadow',
      shape: S.union(0, spike(71, 64, -30, 7, 2.4), spike(68, 55, -10, 7, 2.2), spike(65, 46, -30, 6, 2), spike(59, 37, -20, 6, 1.8), spike(52, 31, -40, 5, 1.6)) },
    // foreleg planted forward with talons
    { name: 'armF', bone: 'armF', ramp: R.scale, R: 6, cast: 'shadow', form: [62, 90, 10, 12, 0.5],
      shape: S.chain([[66, 82, 8], [58, 98, 5]], 2.5) },
    { name: 'armL', bone: 'armL', ramp: R.scale, R: 4, cast: 'shadow',
      shape: S.union(1.5, S.cap(58, 97, 54, 108, 4.4, 3.6), S.ellipse(50.5, 109.8, 6.5, 2.6)) },
    // head: skull, long snout, brow ridge, horns
    { name: 'hornB', bone: 'head', ramp: R.ice, R: 2.5, tone: -2,
      shape: S.chain([[46, 27, 2.6], [53, 23, 1.8], [58, 23, 1.0]], 1.5) },
    { name: 'mouth', bone: 'head', ramp: R.mouth, R: 3, show: true, noLine: true,
      shape: S.poly([[38, 35], [14, 36], [14, 44], [34, 44]], 0.6) },
    { name: 'jaw', bone: 'jaw', ramp: R.scale, R: 3.5, cast: 'line',
      shape: S.union(1.5, S.cap(38, 37, 14, 39.5, 4.4, 2.6)), mark: (x, y) => (y > 39.5 ? 1 : 0) },
    { name: 'head', bone: 'head', ramp: R.scale, R: 7, cast: 'shadow', form: [32, 30, 18, 10, 0.55],
      shape: S.union(2.5, S.ellipse(42, 30, 10, 8.5, -10), S.cap(36, 31, 12, 34.5, 7, 4), S.cap(41, 23.5, 27, 26.5, 3.4, 2.2)),
      mark: (x, y) => (y > 34.5 ? 1 : 0) },
    { name: 'hornF', bone: 'head', ramp: R.ice, R: 2.5, tone: -1, cast: 'shadow', fringe: { period: 3, len: 1 },
      shape: S.chain([[44, 26, 3.2], [50, 19, 2.4], [56, 15, 1.5], [62, 15, 0.5]], 1.5) },
    { name: 'cheekSpike', bone: 'head', ramp: R.ice, R: 2, cast: 'shadow', shape: S.union(0, spike(46, 34, 20, 7, 2), spike(44, 38, 40, 5, 1.6)) },
  ];

  const decals = [
    { name: 'eye', bone: 'head', at: [36, 28], pixels: (p) => (p._eye === 'shut'
      ? [[0, 0, 'ink'], [1, 0, 'ink'], [2, 0, 'ink']]
      : [[-1, -1, 'ink'], [0, -1, 'ink'], [1, -1, 'ink'], [2, -2, 'ink'], [0, 0, 'vio3'], [1, 0, 'white'], [2, 0, 'vio2'], [-1, 0, 'vio1']]) },
    { name: 'nostril', bone: 'head', at: [17, 32.5], pixels: [[0, 0, 'ink'], [1, 0, 'night2']] },
    { name: 'teethU', bone: 'head', at: [16, 37.5], when: (p) => (p._show || []).includes('mouth'),
      pixels: [[0, 0, 'snow1'], [0, 1, 'frost'], [4, 0, 'snow1'], [8, 0, 'snow1'], [8, 1, 'frost'], [12, 0, 'snow2'], [16, 0, 'snow2']] },
    { name: 'teethL', bone: 'jaw', at: [18, 36.5], when: (p) => (p._show || []).includes('mouth'),
      pixels: [[0, 0, 'snow1'], [0, -1, 'frost'], [5, 0, 'snow1'], [10, 0, 'snow2']] },
    { name: 'talons', bone: 'armL', at: [45, 110], pixels: [[0, 0, 'snow1'], [-1, 1, 'frost'], [3, 0, 'snow1'], [2, 1, 'frost'], [6, 0, 'snow2']] },
    { name: 'talonsH', bone: 'legH', at: [84, 110], pixels: [[0, 0, 'snow1'], [-1, 1, 'frost'], [3, 0, 'snow2']] },
    { name: 'breath', bone: 'head', at: [12, 38], when: (p) => p._breath,
      pixels: [[0, 0, 'ice1'], [-1, -1, 'ice0'], [-2, 0, 'ice1'], [-3, 1, 'ice0'], [-1, 1, 'white'], [-4, -1, 'ice0']] },
  ];

  const anchors = {
    mouth: { bone: 'head', at: [16, 38] }, head: { bone: 'head', at: [40, 18] },
    chest: { bone: 'body', at: [70, 80] },
  };

  const def = { w: W, h: H, bounce: 'dusk', bones, parts, decals, anchors, bands: [-0.02, 0.3, 0.6, 0.86] };

  const idle = (t) => ({
    body: { y: [0, 0, 1, 1][t], sy: [1, 1.01, 1.02, 1.01][t] },
    neck1: { r: [0, 1, 2, 1][t] }, neck2: { r: [0, 1, 1.5, 1][t] }, head: { r: [0, -1, -2, -1][t] },
    wingF: { r: [0, -2, -3, -2][t] }, wingB: { r: [0, -1, -2, -1][t] }, tail: { r: [0, 1, 1, 0][t] },
    jaw: { r: [0, 0, -3, -2][t] },
    _show: t >= 2 ? ['mouth'] : [], _breath: t === 2,
  });
  const POSES = {
    idle0: idle(0), idle1: idle(1), idle2: idle(2), idle3: idle(3),
    windup0: { body: { r: 3, y: 1 }, neck1: { r: 10 }, neck2: { r: 10 }, head: { r: 6 }, jaw: { r: -16 }, wingF: { r: -14 }, wingB: { r: -10 },
      armF: { r: -6 }, _show: ['mouth'], _breath: true },
    windup1: { body: { r: 5, y: 2, x: 2 }, neck1: { r: 16 }, neck2: { r: 16 }, head: { r: 10 }, jaw: { r: -28 }, wingF: { r: -24 }, wingB: { r: -18 },
      armF: { r: -10 }, _show: ['mouth'], _breath: true },
    lunge: { root: { x: -5 }, body: { r: -5 }, neck1: { r: -10 }, neck2: { r: -8 }, head: { r: 8, x: -2 }, jaw: { r: -34 }, wingF: { r: 10 }, wingB: { r: 8 },
      armF: { r: 24 }, armL: { r: -10 }, _show: ['mouth'] },
    recoil: { root: { x: 4 }, body: { r: 4 }, neck1: { r: 14 }, neck2: { r: 18 }, head: { r: 16 }, jaw: { r: -18 }, wingF: { r: -20 }, wingB: { r: -14 },
      _show: ['mouth'], _eye: 'shut' },
    stagger0: { body: { y: 3, r: -2 }, neck1: { r: -8 }, neck2: { r: -12 }, head: { r: -14 }, wingF: { r: 12 }, wingB: { r: 8 }, _eye: 'shut' },
    stagger1: { body: { y: 4, r: -3 }, neck1: { r: -10 }, neck2: { r: -14 }, head: { r: -18 }, jaw: { r: -10 }, wingF: { r: 14 }, wingB: { r: 10 }, _show: ['mouth'], _eye: 'shut' },
  };
  const ORDER = ['idle0', 'idle1', 'idle2', 'idle3', 'windup0', 'windup1', 'lunge', 'lungeSmear', 'recoil', 'stagger0', 'stagger1'];

  function build() {
    const frames = {};
    for (const k in POSES) frames[k] = SH.rig.render(def, POSES[k]);
    frames.lungeSmear = SH.rig.smear(frames.lunge, +1, 16, ['slate', 'night4', 'night3', 'night2']);
    return frames;
  }

  SH.sprites = SH.sprites || {};
  SH.sprites.wyrm = { def, POSES, ORDER, build, facing: -1, shadowW: 46, groundY: 112,
    anim: { idle: ['idle0', 'idle1', 'idle2', 'idle3'], windup: ['windup0', 'windup1'], lunge: ['lungeSmear', 'lunge'], recoil: ['recoil'], stagger: ['stagger0', 'stagger1'] } };
})(typeof window !== 'undefined' ? window : globalThis);
