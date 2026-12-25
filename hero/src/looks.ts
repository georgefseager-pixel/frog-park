/** What you wear. You start in what you had lying about; the rest are earned, and none of them does anything. */
export type LookId = 'rags' | 'steel' | 'blue' | 'orange' | 'robe' | 'fur' | 'gi' | 'gold' | 'black' | 'white' | 'violet' | 'mint' | 'red' | 'hearse' | 'hivis' | 'hat' | 'silk' | 'bobby' | 'cowboy' | 'sack' | 'bed' | 'riot' | 'pair' | 'scrubs' | 'safari' | 'clock' | 'swapped' | 'office' | 'muffs' | 'motley' | 'peace' | 'dash' | 'plaster' | 'plain' | 'match' | 'pizza' | 'bowls' | 'mac' | 'ref' | 'blind' | 'cardy' | 'devil' | 'half' | 'bell' | 'mop' | 'splendid';
export type Shape = 'bowler' | 'topper' | 'cap' | 'hard' | 'dial' | 'parting' | 'muff' | 'helmet' | 'ranch' | 'nightcap' | 'bag' | 'riot' | 'surgery' | 'jester' | 'daisies' | 'wings' | 'wraps' | 'bobble' | 'quiff' | 'sou' | 'fold' | 'specs' | 'shade' | 'peak' | 'halo' | 'pill';
export type Top = 'goggles' | 'cowl' | 'hood' | 'ears' | 'horns' | 'crest' | 'antenna' | 'band' | 'visor' | Shape;
type Pt = [number, number];
const disc = (x: number, y: number, r: number): Pt[] => Array.from({ length: 14 }, (_, i) => [x + Math.cos(i * 0.449) * r, y + Math.sin(i * 0.449) * r]);
/** Hats, as outlines around a head at 0,0: forwards, then up, in metres. c, d and s are the cape, its shade and the suit. */
export const HATS: Record<Shape, ['c' | 'd' | 's' | number, Pt[]][]> = {
  bowler: [['c', [[-0.13, 0.08], [-0.12, 0.2], [-0.05, 0.26], [0.05, 0.26], [0.12, 0.2], [0.13, 0.08]]], ['d', [[-0.2, 0.07], [0.21, 0.07], [0.21, 0.11], [-0.2, 0.11]]]],
  topper: [['c', [[-0.12, 0.08], [-0.14, 0.38], [0.14, 0.38], [0.12, 0.08]]], ['d', [[-0.12, 0.11], [0.12, 0.11], [0.125, 0.17], [-0.125, 0.17]]], ['c', [[-0.21, 0.07], [0.21, 0.07], [0.21, 0.11], [-0.21, 0.11]]]],
  cap: [['c', [[-0.14, 0.05], [-0.14, 0.16], [-0.02, 0.21], [0.11, 0.17], [0.14, 0.09]]], ['d', [[0.04, 0.05], [0.27, 0.05], [0.25, 0.1], [0.06, 0.1]]]],
  hard: [['c', [[-0.15, 0.06], [-0.13, 0.19], [-0.04, 0.25], [0.06, 0.24], [0.13, 0.17], [0.15, 0.06]]], ['d', [[-0.21, 0.05], [0.23, 0.05], [0.22, 0.09], [-0.2, 0.09]]], ['d', [[-0.03, 0.09], [0.03, 0.09], [0.03, 0.27], [-0.03, 0.27]]]],
  dial: [['c', disc(0.01, 0.02, 0.19)], [0xf6efd8, disc(0.01, 0.02, 0.155)], [0x20242e, [[-0.005, 0.02], [0.025, 0.02], [0.025, 0.14], [-0.005, 0.14]]], [0x20242e, [[0.01, 0.005], [0.01, 0.035], [0.1, -0.02], [0.09, -0.045]]]],
  parting: [[0x5a3a22, [[-0.14, -0.04], [-0.16, 0.12], [-0.05, 0.19], [0.1, 0.18], [0.14, 0.08], [0.02, 0.11], [-0.08, 0.06]]]],
  muff: [['c', [[-0.06, 0.05], [-0.05, 0.19], [0.03, 0.19], [0.04, 0.05], [0.0, 0.05], [0.0, 0.155], [-0.02, 0.155], [-0.02, 0.05]]], ['c', disc(-0.02, 0.02, 0.075)], ['d', disc(-0.02, 0.02, 0.04)]],
  helmet: [['c', [[-0.15, 0.05], [-0.14, 0.2], [-0.07, 0.31], [0.04, 0.32], [0.12, 0.22], [0.15, 0.05]]], ['d', [[-0.17, 0.04], [0.21, 0.03], [0.17, 0.08], [-0.16, 0.08]]], [0xe9eef8, disc(0.09, 0.16, 0.04)]],
  ranch: [['c', [[-0.12, 0.08], [-0.11, 0.25], [0.0, 0.21], [0.11, 0.25], [0.12, 0.08]]], ['c', [[-0.3, 0.15], [-0.16, 0.06], [0.16, 0.06], [0.3, 0.15], [0.16, 0.11], [-0.16, 0.11]]], [0xe8323f, [[-0.13, -0.02], [0.14, -0.02], [0.07, -0.16], [-0.1, -0.12]]]],
  nightcap: [['c', [[-0.15, 0.04], [-0.12, 0.19], [0.04, 0.22], [0.14, 0.07]]], ['c', [[0.0, 0.22], [-0.2, 0.2], [-0.33, 0.02], [-0.27, 0.0], [-0.14, 0.09]]], ['d', disc(-0.31, -0.02, 0.055)], ['d', [[-0.16, 0.03], [0.15, 0.06], [0.14, 0.1], [-0.15, 0.08]]]],
  bag: [['c', [[-0.15, -0.15], [-0.18, 0.08], [-0.14, 0.24], [-0.04, 0.2], [0.07, 0.24], [0.16, 0.08], [0.14, -0.14]]], ['d', [[-0.15, -0.16], [0.14, -0.15], [0.14, -0.11], [-0.15, -0.12]]]],
  riot: [['c', [[-0.17, -0.06], [-0.17, 0.14], [-0.05, 0.22], [0.08, 0.2], [0.14, 0.1], [0.0, 0.07], [-0.03, -0.06]]], [0x9fe6ff, [[0.02, 0.09], [0.17, 0.09], [0.18, -0.08], [0.07, -0.1]]]],
  jester: [['c', [[-0.15, 0.03], [-0.16, 0.14], [-0.3, 0.24], [-0.34, 0.1], [-0.25, 0.32], [-0.06, 0.24], [0.0, 0.1]]], ['d', [[0.0, 0.06], [-0.02, 0.22], [0.1, 0.33], [0.29, 0.26], [0.33, 0.1], [0.23, 0.18], [0.15, 0.14], [0.14, 0.06]]], [0xffd34d, disc(-0.34, 0.08, 0.045)], [0xffd34d, disc(0.33, 0.08, 0.045)]],
  daisies: [[0x6a4424, [[-0.17, -0.2], [-0.19, 0.06], [-0.1, 0.2], [0.07, 0.2], [0.14, 0.1], [0.0, 0.09], [-0.05, -0.2]]], ['d', [[-0.17, 0.05], [0.15, 0.09], [0.15, 0.13], [-0.17, 0.1]]], ...[[-0.13, 0.1], [0.0, 0.13], [0.12, 0.13]].flatMap(([x, y]): [number, Pt[]][] => [[0xffffff, disc(x, y, 0.055)], [0xffd34d, disc(x, y, 0.025)]])],
  wings: [['c', [[-0.15, 0.03], [-0.14, 0.17], [-0.02, 0.22], [0.11, 0.17], [0.15, 0.05]]], ['d', [[-0.16, 0.02], [0.16, 0.04], [0.16, 0.08], [-0.16, 0.07]]], [0xffffff, [[-0.02, 0.08], [-0.1, 0.36], [-0.17, 0.33], [-0.24, 0.36], [-0.26, 0.24], [-0.14, 0.08]]]],
  bobble: [['c', [[-0.15, 0.03], [-0.15, 0.17], [-0.03, 0.25], [0.09, 0.2], [0.15, 0.06]]], ['d', [[-0.16, 0.02], [0.16, 0.04], [0.16, 0.1], [-0.16, 0.08]]], [0xffffff, disc(-0.04, 0.29, 0.065)]],
  quiff: [[0x2a1c16, [[-0.14, -0.06], [-0.16, 0.12], [-0.06, 0.2], [0.06, 0.2], [0.2, 0.31], [0.21, 0.17], [0.13, 0.07], [0.02, 0.1], [-0.07, 0.05]]], ['d', [[-0.02, 0.0], [0.15, 0.0], [0.15, 0.07], [-0.02, 0.07]]]],
  sou: [['c', [[-0.15, 0.05], [-0.12, 0.2], [0.0, 0.25], [0.11, 0.19], [0.15, 0.06]]], ['d', [[-0.33, -0.08], [-0.15, 0.08], [0.15, 0.08], [0.25, 0.03], [0.15, 0.04], [-0.14, 0.03]]]],
  fold: [[0x2a1c16, [[-0.15, -0.02], [-0.15, 0.13], [-0.04, 0.2], [0.09, 0.18], [0.14, 0.08], [0.0, 0.07]]], [0x2a1c16, [[-0.08, 0.17], [-0.12, 0.29], [-0.02, 0.29], [0.0, 0.18]]], ['c', [[-0.16, -0.03], [0.16, -0.03], [0.16, 0.06], [-0.16, 0.06]]], ['c', [[-0.15, 0.04], [-0.36, 0.0], [-0.33, -0.08], [-0.15, -0.02]]]],
  specs: [[0x9b8a78, [[-0.16, -0.08], [-0.17, 0.12], [-0.06, 0.2], [0.08, 0.19], [0.14, 0.1], [0.0, 0.08], [-0.07, -0.06]]], [0x20242e, disc(0.09, 0.0, 0.065)], [0xdff2ff, disc(0.09, 0.0, 0.043)], [0x20242e, [[-0.1, 0.0], [0.04, 0.0], [0.04, 0.02], [-0.1, 0.02]]]],
  shade: [[0x3a2418, [[-0.15, -0.04], [-0.15, 0.13], [-0.05, 0.2], [0.09, 0.18], [0.14, 0.08], [0.0, 0.07]]], ['c', [[-0.16, 0.05], [0.15, 0.05], [0.15, 0.11], [-0.16, 0.11]]], ['d', [[0.05, 0.05], [0.29, 0.03], [0.24, 0.1], [0.06, 0.1]]]],
  halo: [[0x3a2418, [[-0.15, -0.04], [-0.15, 0.13], [-0.05, 0.2], [0.09, 0.18], [0.14, 0.08], [0.0, 0.07]]], [0xd01828, [[-0.13, 0.13], [-0.2, 0.32], [-0.03, 0.2]]], [0xffd34d, [[-0.02, 0.29], [0.24, 0.33], [0.24, 0.37], [-0.02, 0.33]]]],
  pill: [[0x2a1c16, [[-0.15, -0.04], [-0.15, 0.11], [0.0, 0.14], [0.14, 0.08], [0.0, 0.05]]], ['c', [[-0.13, 0.12], [-0.11, 0.26], [0.11, 0.24], [0.12, 0.1]]], [0xffd34d, [[-0.13, 0.12], [0.12, 0.1], [0.12, 0.135], [-0.13, 0.155]]]],
  peak: [['c', [[-0.15, 0.04], [-0.14, 0.18], [0.0, 0.22], [0.12, 0.17], [0.15, 0.06]]], ['d', [[0.05, 0.03], [0.28, 0.0], [0.24, 0.08], [0.05, 0.09]]], [0xffffff, disc(0.03, 0.14, 0.045)]],
  wraps: [[0xf4f1e8, [[-0.16, 0.0], [-0.15, 0.16], [-0.04, 0.22], [0.09, 0.19], [0.15, 0.08], [0.05, 0.05]]], [0xc9c4b4, [[-0.16, 0.05], [0.12, 0.15], [0.11, 0.17], [-0.16, 0.08]]], [0xc9c4b4, [[-0.13, 0.13], [0.15, 0.07], [0.15, 0.09], [-0.12, 0.16]]], [0xf4f1e8, [[-0.14, 0.06], [-0.3, 0.02], [-0.33, -0.08], [-0.27, -0.03], [-0.13, 0.01]]], [0xe8323f, disc(-0.02, 0.15, 0.035)]],
  surgery: [['c', [[-0.15, 0.03], [-0.14, 0.17], [0.0, 0.21], [0.12, 0.15], [0.14, 0.06]]], [0xf4f7ff, [[0.0, 0.0], [0.15, 0.0], [0.13, -0.11], [0.02, -0.12]]], [0xffffff, disc(0.11, 0.16, 0.05)], [0x7d8aa6, disc(0.11, 0.16, 0.025)]],
};
type Pair = [number, number];
export interface Look { name: string; top: Top; cape: Pair; shade: Pair; suit: Pair; body: Pair; glove?: Pair; /** A towel with stripes, and not much of it. */ stripe?: boolean; short?: number }
const p = (a: number, b: number): Pair => [a, b];
/** Pairs are in the dark, in the light. */
export const LOOKS: Record<LookId, Look> = {
  splendid: { name: 'Captain Splendid', top: 'quiff', cape: p(0x8a6410, 0xffc93a), shade: p(0x6a4a08, 0xd99a1c), suit: p(0x1c2f7a, 0x3563e0), body: p(0x7d86a0, 0xf6f8ff), glove: p(0x8a6410, 0xffc93a), short: 1.12 },
  rags: { name: 'Laundry day', top: 'goggles', cape: p(0x6b6a66, 0xe6e0cf), shade: p(0x4a3238, 0xc05a5a), suit: p(0x2b2f3a, 0x59617a), body: p(0x3a3440, 0x7a6a72), glove: p(0x7a6a14, 0xf2d02e), stripe: true, short: 0.72 },
  steel: { name: 'Shed built', top: 'visor', cape: p(0x7a2a18, 0xe0562f), shade: p(0x3a4458, 0x7d8aa6), suit: p(0x3a4458, 0x8d9ab8), body: p(0x4a566e, 0xaab6cf) },
  blue: { name: 'Visitor', top: 'antenna', cape: p(0x174a80, 0x4aa8ff), shade: p(0x0f3560, 0x2a7ac9), suit: p(0x2c5a34, 0x63b56a), body: p(0x34683c, 0x76cc7c) },
  orange: { name: 'Hazmat', top: 'visor', cape: p(0x4a5210, 0xb8d02a), shade: p(0x343a0c, 0x8a9c1c), suit: p(0x7a3a10, 0xff8a2a), body: p(0x8a4414, 0xff9d48) },
  robe: { name: 'Sunday best', top: 'hood', cape: p(0x4a1030, 0xb02a68), shade: p(0x340a22, 0x7e1c4a), suit: p(0x1c1420, 0x3a2a42), body: p(0x241a2a, 0x4a3654) },
  fur: { name: 'Off the lead', top: 'ears', cape: p(0x5a3414, 0xc47a34), shade: p(0x40240e, 0x8e5522), suit: p(0x4a3018, 0x946236), body: p(0x5c3e22, 0xb98a56), short: 0.6 },
  gi: { name: 'Year twenty', top: 'band', cape: p(0x7a1420, 0xe8323f), shade: p(0x560c16, 0xb81f30), suit: p(0x5c6070, 0xe4e2da), body: p(0x6a6e80, 0xf4f1e8), short: 0.4 },
  gold: { name: 'The Mural', top: 'crest', cape: p(0x7a5a10, 0xffd34d), shade: p(0x57400a, 0xd1a01f), suit: p(0x4a1a2c, 0x8a2f50), body: p(0x561f34, 0xa23a5e) },
  black: { name: 'Bad Dream', top: 'horns', cape: p(0x1a1c26, 0x3a3f52), shade: p(0x12141b, 0x282c3a), suit: p(0x101118, 0x1f222e), body: p(0x14161f, 0x282c3a) },
  white: { name: 'Clean Hands', top: 'cowl', cape: p(0x76809c, 0xf4f7ff), shade: p(0x59627c, 0xc3cbe0), suit: p(0x46506e, 0x9aa7c8), body: p(0x525d7e, 0xb4c0dc) },
  violet: { name: 'Nobody', top: 'hood', cape: p(0x43267a, 0xa678ff), shade: p(0x2f1a57, 0x7a4fd0), suit: p(0x1c1a34, 0x35325e), body: p(0x211f3d, 0x403c6e) },
  mint: { name: 'Proper suit', top: 'cowl', cape: p(0x0f6a5d, 0x2ff3d0), shade: p(0x0a4a42, 0x18b79d), suit: p(0x18244a, 0x2b3c70), body: p(0x1c2a56, 0x324781) },
  hearse: { name: 'Undertaker', top: 'topper', cape: p(0x15161c, 0x2c2f3a), shade: p(0x4a4c55, 0xa7abb8), suit: p(0x1c1d24, 0x3a3d49), body: p(0x5c6070, 0xd8dae2) },
  hivis: { name: 'Lollipop', top: 'cap', cape: p(0x5e6e08, 0xd8ff2a), shade: p(0x6a6e78, 0xf0f4ff), suit: p(0x1e2a44, 0x3d5078), body: p(0x5e6e08, 0xc9f018), stripe: true, short: 0.8 },
  hat: { name: 'Demolition', top: 'hard', cape: p(0x7a5a08, 0xffc21a), shade: p(0x5a4206, 0xd19a0c), suit: p(0x1f3358, 0x3f68ac), body: p(0x5a2a14, 0xc4552a), short: 0.5 },
  silk: { name: 'Black tie', top: 'topper', cape: p(0x5c6070, 0xffffff), shade: p(0x5a1420, 0xc4283c), suit: p(0x585c6c, 0xeceef6), body: p(0x606476, 0xf7f8fc) },
  bobby: { name: 'Special constable', top: 'helmet', cape: p(0x141c38, 0x26345f), shade: p(0x0e1428, 0x1a2444), suit: p(0x182240, 0x30427a), body: p(0x1c2850, 0x3a5092) },
  cowboy: { name: 'Wanted', top: 'ranch', cape: p(0x4a2e14, 0x9a6230), shade: p(0x34200e, 0x70451f), suit: p(0x243452, 0x4c6fae), body: p(0x5a4a34, 0xcbb084), short: 0.75 },
  sack: { name: 'Bad apple', top: 'bag', cape: p(0x54462e, 0xb89c68), shade: p(0x3c321f, 0x86704a), suit: p(0x2c2a28, 0x5a5550), body: p(0x3a3630, 0x7a7064), short: 0.6 },
  bed: { name: 'Early night', top: 'nightcap', cape: p(0x2a4470, 0x8fc0ff), shade: p(0x5c6070, 0xffffff), suit: p(0x2a4470, 0x7db2f4), body: p(0x34507e, 0xa8d0ff), stripe: true, short: 0.8 },
  riot: { name: 'Exhibit A', top: 'riot', cape: p(0x15181f, 0x2a303c), shade: p(0x6a1018, 0xe02c3c), suit: p(0x14171e, 0x2a2f3b), body: p(0x1c222e, 0x3c4658), stripe: true, short: 0.55 },
  pair: { name: 'Plus one', top: 'bowler', cape: p(0x2c1a30, 0x6e3a78), shade: p(0x54202e, 0xe06a8a), suit: p(0x201826, 0x46304e), body: p(0x5c6070, 0xeceef6), short: 0.85 },
  scrubs: { name: 'Locum', top: 'surgery', cape: p(0x18564e, 0x46c4b0), shade: p(0x104038, 0x2f9484), suit: p(0x18564e, 0x3db09e), body: p(0x5c6070, 0xf2f6fa) },
  safari: { name: 'Fair game', top: 'hard', cape: p(0x5a4c2a, 0xd8c08a), shade: p(0x42381f, 0xa58f5e), suit: p(0x4c4224, 0xb8a064), body: p(0x5a4e2c, 0xcdb67c), short: 0.45 },
  clock: { name: 'Half past', top: 'dial', cape: p(0x5a3a12, 0xd0943a), shade: p(0x40290c, 0x9c6c26), suit: p(0x2a2420, 0x5c4a3c), body: p(0x36302a, 0x7a6450) },
  swapped: { name: 'Lost property', top: 'cap', cape: p(0x14506a, 0x2fb4e0), shade: p(0x6a1840, 0xe8408c), suit: p(0x6a1840, 0xd8387f), body: p(0x5e5408, 0xe6d22e), stripe: true },
  office: { name: 'Nobody in particular', top: 'parting', cape: p(0x6a1018, 0xd83040), shade: p(0x4a0c12, 0xa02430), suit: p(0x3a3f4a, 0x808998), body: p(0x454b58, 0x98a2b2), short: 0.45 },
  muffs: { name: 'Do not disturb', top: 'muff', cape: p(0x54303c, 0xff9ab4), shade: p(0x3c222b, 0xd06a86), suit: p(0x16161e, 0x30303e), body: p(0x1e1e28, 0x3e3e50) },
  motley: { name: 'Patchwork', top: 'jester', cape: p(0x5a1a7a, 0xb04ae0), shade: p(0x0f6a3a, 0x2fd07a), suit: p(0x7a4a08, 0xff9a2a), body: p(0x12507a, 0x33a4ea), stripe: true },
  peace: { name: 'Summer of love', top: 'daisies', cape: p(0x7a3a10, 0xff9d3a), shade: p(0x5a1a5a, 0xc83ac0), suit: p(0x243a6a, 0x4a74c4), body: p(0x5a1a5a, 0xe05ad0), stripe: true, short: 0.7 },
  dash: { name: 'Next day delivery', top: 'wings', cape: p(0x7a5208, 0xffb91f), shade: p(0x5a2408, 0xe0561a), suit: p(0x4a1c0a, 0xa8421a), body: p(0x6a3408, 0xf08a1c), stripe: true, short: 0.5 },
  plaster: { name: 'Walking wounded', top: 'wraps', cape: p(0x4a5a5c, 0xa9c4c2), shade: p(0x5c5a52, 0xe4dfd0), suit: p(0x5a5850, 0xd8d3c4), body: p(0x4a5a5c, 0x9dbab8), stripe: true, short: 0.65 },
  plain: { name: 'Day off', top: 'bobble', cape: p(0x7a2434, 0xd8465c), shade: p(0x5c6070, 0xf0ece0), suit: p(0x22304e, 0x47659c), body: p(0x4a4f5a, 0x9aa2b0), stripe: true, short: 0.22 },
  match: { name: 'Family discount', top: 'quiff', cape: p(0x7a6408, 0xffe14a), shade: p(0x12507a, 0x1f8fe0), suit: p(0x0f5a34, 0x25b868), body: p(0x7a1420, 0xf0384c), stripe: true, short: 0.6 },
  pizza: { name: 'Extra olives', top: 'peak', cape: p(0x7a1a14, 0xe8392c), shade: p(0x0f5a34, 0x2ab25c), suit: p(0x2a3044, 0x56607e), body: p(0x7a1a14, 0xf04a3a), stripe: true, short: 0.45 },
  bowls: { name: 'League night', top: 'shade', cape: p(0x0e5a60, 0x22b8bc), shade: p(0x6a1a50, 0xe0489c), suit: p(0x3a3024, 0x8a7458), body: p(0x0e5a60, 0x2cced0), stripe: true, short: 0.4 },
  mac: { name: 'Light showers', top: 'sou', cape: p(0x7a6408, 0xffd91f), shade: p(0x5c4a06, 0xd8ac10), suit: p(0x12304e, 0x2a5f94), body: p(0x7a6408, 0xffe34a) },
  ref: { name: 'Neutral', top: 'peak', cape: p(0x15161c, 0x23252e), shade: p(0x5c6070, 0xf4f7ff), suit: p(0x15161c, 0x2b2e39), body: p(0x5c6070, 0xf0f2f8), stripe: true, short: 0.5 },
  blind: { name: 'Seen enough', top: 'fold', cape: p(0x5a0c18, 0xc8182e), shade: p(0x40080f, 0x8e1020), suit: p(0x14151c, 0x262936), body: p(0x191b24, 0x323646), short: 0.8 },
  cardy: { name: 'Back in a minute', top: 'specs', cape: p(0x4e3a24, 0xb48a5a), shade: p(0x382a1a, 0x866440), suit: p(0x34405e, 0x7488b8), body: p(0x4e3a24, 0xc49a68), short: 0.35 },
  half: { name: 'Two minds', top: 'halo', cape: p(0x5a0a10, 0xd01828), shade: p(0x6c7086, 0xf4f1ea), suit: p(0x6c7086, 0xf4f1ea), body: p(0x15161c, 0x2c2e3a), glove: p(0x5a0a10, 0xd01828) },
  mop: { name: 'Caretaker', top: 'cap', cape: p(0x5c6070, 0xe8edf6), shade: p(0x3a4a74, 0x8fa6da), suit: p(0x123a4a, 0x2b7f98), body: p(0x0e2c3a, 0x1f5f78), glove: p(0x7a6408, 0xffd91f), short: 0.45 },
  bell: { name: 'Bellhop', top: 'pill', cape: p(0x5c0f1c, 0xc4203a), shade: p(0x8a6410, 0xffc93a), suit: p(0x5c0f1c, 0xc4203a), body: p(0x40080f, 0x9c1830), glove: p(0x6c7086, 0xffffff), short: 0.5 },
  devil: { name: 'Small print', top: 'horns', cape: p(0x5a0a10, 0xd01828), shade: p(0x3c060a, 0x92101c), suit: p(0x15161c, 0x24262f), body: p(0x5c6070, 0xf4f1ea) },
  red: { name: 'Eviction', top: 'cowl', cape: p(0x7a1420, 0xff3b4e), shade: p(0x560c16, 0xb81f30), suit: p(0x23202c, 0x3f3a4e), body: p(0x2a2635, 0x4b455d) },
};
export const ALL_LOOKS = (Object.keys(LOOKS) as LookId[]).filter((k) => k !== 'splendid');
/** You can't see his eyes. */
export const FACE: Top[] = ['goggles', 'visor', 'dial', 'riot'];
/** The one being worn. The scene reads this every frame. */
export const worn = { id: 'rags' as LookId };
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const TOPS: Record<Exclude<Top, Shape>, (cape: string, suit: string, shade: string) => string> = {
  cowl: (_, s) => `<path d="M15 4l2 3 2 1-3 3z" fill="${s}"/>`, ears: (_, s) => `<path d="M15 9V2l4 4zM20 6l4-4v7z" fill="${s}"/>`, hood: (c) => `<path d="M12 15C10 6 16 2 21 3l5 4-4 2-1 6z" fill="${c}"/>`,
  horns: (c) => `<path d="M15 8C10 7 11 2 13 0c0 3 1 4 5 5zM22 5c4 0 4-3 4-5 3 3 2 7-2 8z" fill="${c}"/>`, crest: (c) => `<path d="M13 11C11 3 17 0 24 3l-1 3c-4-1-7 0-8 5z" fill="${c}"/>`, antenna: (c, s) => `<path d="M17 7l-3-6M22 7l3-6" stroke="${s}" stroke-width="1.200"/><circle cx="14" cy="1.500" r="1.500" fill="${c}"/><circle cx="25" cy="1.500" r="1.500" fill="${c}"/>`,
  band: (c) => `<path d="M15 7h10v2.500H15zM15 8l-7-1 1 2-3 2 9-1z" fill="${c}"/>`, visor: (_c, _s, d) => `<path d="M15 8q1-4 5-4t5 4z" fill="${d}"/><path d="M19 8h7v2.600h-7z" fill="#7fe9ff"/>`, goggles: (c, _, d) => `<path d="M15 8q0-5 5-5t5 4z" fill="${d}"/><circle cx="18" cy="2.500" r="1.700" fill="${c}"/><path d="M15 9h8" stroke="#20242e"/><circle cx="23" cy="9" r="2.400" fill="#20242e"/><circle cx="23" cy="9" r="1.500" fill="#ffb347"/>`,
};
/** A little picture of one, for a menu. */
export function figure(l: LookId): string {
  const q = LOOKS[l], c = hex(q.cape[1]), s = hex(q.suit[1]), b = hex(q.body[1]), d = hex(q.shade[1]), k = q.short ?? 1;
  return `<svg viewBox="0 -6 40 58" aria-hidden="true"><path d="M17 14Q${17 - 13 * k} 26 ${17 - 14 * k} ${14 + 32 * k}q${8 * k}-3 ${13 * k} 0L22 18z" fill="${c}"/>${q.stripe ? `<path d="M9.500 24l8 2M7.500 30l8 2" stroke="${d}" stroke-width="2"/>` : ''}<path d="M15 14h10l-1 15 3 20h-5l-3-17-4 17h-5l5-20z" fill="${b}"/><path d="M24 15l7 8-2 9-3-1 1-7-5-4z" fill="${s}"/>${q.glove ? `<circle cx="27.500" cy="31.500" r="2.600" fill="${hex(q.glove[1])}"/>` : ''}<circle cx="20" cy="9" r="5" fill="${s}"/>${q.top in HATS ? HATS[q.top as Shape].map(([k, l]) => `<path d="M${l.map(([x, y]) => `${(20 + x * 37).toFixed(1)} ${(9 - y * 37).toFixed(1)}`).join('L')}z" fill="${typeof k === 'number' ? hex(k) : k === 'c' ? c : k === 'd' ? d : s}"/>`).join('') : TOPS[q.top as Exclude<Top, Shape>](c, s, d)}${FACE.includes(q.top) ? '' : '<path d="M21 9.500h4" stroke="#fff" stroke-width="1.600"/>'}<path d="M15 29h9" stroke="${c}" stroke-width="2"/></svg>`;
}
