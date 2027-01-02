/** What's on the films: a minute or so of each, in very few dots, going round for as long as it's left on. */
import type { Pen } from './kit';

const WIDE = 128;
const TALL = 96;
export const FILM_SIZE = { wide: WIDE, tall: TALL } as const;
type Shot = readonly [seconds: number, draw: (pen: Pen, t: number) => void];

/** The same dice every time: between 0 and 1, for whichever one you ask about. */
const dice = (n: number) => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1;
const ease = (t: number) => t * t * (3 - 2 * t);
const part = (t: number, from: number, to: number) => Math.min(Math.max((t - from) / (to - from), 0), 1);
const wrap = (v: number, by: number) => ((v % by) + by) % by;

function sky(pen: Pen, ...colours: readonly string[]): void {
  const each = TALL / colours.length;
  colours.forEach((colour, i) => {
    pen.box(0, i * each, WIDE, each + 1, colour);
    // One colour runs into the next a row at a time.
    if (i) for (let x = i % 2; x < WIDE; x += 2) pen.box(x, i * each - 1, 1, 1, colour);
  });
}
function stars(pen: Pen, t: number, many = 40, drift = 0, tall = 60): void {
  for (let i = 0; i < many; i++) pen.box(wrap(dice(i) * WIDE - drift * (1 + dice(i + 90)), WIDE), dice(i + 50) * tall, 1, 1, Math.floor(t * 3 + i) % 11 ? '#8f93ab' : '#f4f2e4');
}
const title = (words: readonly string[], colour: string, behind: (pen: Pen, t: number) => void): Shot => [
  5,
  (pen, t) => {
    behind(pen, t);
    pen.wash('#07070a', 0.35);
    words.forEach((word, i) => pen.shout(word, WIDE / 2, 40 - words.length * 7 + i * 15, colour, { size: 2 }));
    pen.wash('#07070a', 1 - part(t, 0, 0.7) + part(t, 4.4, 5));
  },
];

/** Somebody, seen from a long way off. `gait` is how far through a step they are, or null if they're standing. */
function somebody(pen: Pen, x: number, feet: number, colours: { readonly coat: string; readonly legs: string; readonly skin?: string; readonly hat?: string }, { gait = null, size = 1 }: { readonly gait?: number | null; readonly size?: number } = {}): void {
  const { coat, legs, skin = '#e0b48c', hat } = colours;
  const step = gait === null ? 0 : Math.round(Math.sin(gait * Math.PI * 2) * 2);
  const at = (dx: number, dy: number, wide: number, tall: number, colour: string) => pen.box(x + dx * size, feet - dy * size, wide * size, tall * size, colour);
  at(-1.5 - step / 2, 5, 1.5, 5, legs);
  at(0.5 + step / 2, 5, 1.5, 5, legs);
  at(-2.5, 12, 5, 8, coat);
  at(-1.5, 16, 3, 4, skin);
  if (hat) {
    at(-2.5, 17, 5, 1, hat);
    at(-1.5, 19, 3, 2, hat);
  }
}

function sea(pen: Pen, t: number, from: number, dark: string, light: string): void {
  pen.box(0, from, WIDE, TALL - from, dark);
  for (let y = from + 2; y < TALL; y += 4) for (let i = 0; i < 9; i++) pen.box(wrap(dice(i + y) * WIDE + Math.sin(t * 0.8 + y) * 6 + t * (y - from) * 0.05, WIDE + 12) - 12, y + Math.round(Math.sin(t * 1.3 + i)), 4 + (y - from) * 0.16, 1, light);
}

function ferry(pen: Pen, x: number, y: number, lit: number): void {
  pen.box(x, y, 62, 9, '#14171d');
  pen.box(x + 3, y + 9, 56, 3, '#5d2320');
  pen.box(x + 7, y - 8, 46, 8, '#c9c4b4');
  pen.box(x + 14, y - 14, 26, 6, '#a9a596');
  pen.box(x + 29, y - 24, 6, 10, '#7f2c26');
  pen.box(x + 29, y - 22, 6, 2, '#e4ddc8');
  for (let i = 0; i < 7; i++) pen.box(x + 10 + i * 6, y - 6, 3, 3, i < lit ? '#ffd879' : '#1d222b');
}
const night = (pen: Pen, t: number) => {
  sky(pen, '#0a0f1c', '#101a2c', '#182740', '#20324c');
  stars(pen, t, 36);
  pen.disc(98, 20, 8, '#efe9cf');
  pen.disc(101, 18, 7, '#131d31');
};
const pier = (pen: Pen, t: number) => {
  night(pen, t);
  sea(pen, t, 62, '#0c1624', '#35506b');
  pen.box(0, 76, 76, 4, '#1c1713');
  for (let i = 0; i < 6; i++) pen.box(6 + i * 13, 80, 3, 16, '#14100d');
};

function cottage(pen: Pen, t: number, eyes: number): void {
  const flash = t % 7 > 6.7 && Math.floor(t * 20) % 2 === 0;
  sky(pen, ...(flash ? ['#8f96b8', '#a7adc9', '#bcc0d4'] : ['#0b0b14', '#12121f', '#1b1a2a']));
  for (let i = 0; i < 46; i++) pen.box(wrap(dice(i) * 140 + t * 20, 140) - 6, wrap(dice(i + 7) * TALL + t * 150, TALL), 1, 5, flash ? '#d5d8e6' : '#3b3d55');
  pen.box(0, 78, WIDE, 18, '#0d110d');
  pen.box(36, 52, 58, 28, flash ? '#a9a28f' : '#3a352c');
  // The thatch, which is thicker than it ought to be.
  for (let y = 0; y < 30; y++) pen.box(64 - 14 - y * 0.85, 26 + y, 28 + y * 1.7, 1, y % 3 ? (flash ? '#8a7748' : '#2e2719') : flash ? '#6f5f38' : '#211b11');
  pen.box(60, 62, 10, 18, '#120e0b');
  for (const x of [42, 78]) pen.box(x, 60, 9, 8, Math.floor(t * 9) % 13 ? '#c98a2c' : '#8a5a18');
  for (let i = 0; i < eyes; i++) {
    const [x, y] = [44 + dice(i * 3 + 1) * 40, 36 + dice(i * 5 + 2) * 15];
    if (Math.floor(t * 1.7 + i * 1.3) % 6 === 0) continue;
    pen.box(x, y, 2, 1, '#f5e04c');
    pen.box(x + 4, y, 2, 1, '#f5e04c');
  }
}

const AUNT = { coat: '#a3355f', legs: '#3b3247', hat: '#d8a02e' };
const LAW = { coat: '#26375f', legs: '#1b2340', hat: '#1b2340' };
function town(pen: Pen, along: number): void {
  sky(pen, '#8cc4dd', '#a5d2e2', '#bfe0e6');
  for (let i = -1; i < 7; i++) {
    const x = wrap(i * 26 - along, 182) - 26;
    const colours = ['#c9705a', '#d9b46a', '#7ba08c', '#b98aa8', '#d98f55', '#8a9bc4', '#c4b79a'];
    const colour = colours[wrap(i, 7)]!;
    pen.box(x, 34, 25, 44, colour);
    pen.box(x, 31, 25, 3, '#6a4a3c');
    for (const [dx, dy] of [[4, 40], [15, 40], [15, 56]] as const) pen.box(x + dx, dy, 6, 8, '#3f5866');
    pen.box(x + 4, 62, 7, 16, '#4b3328');
  }
  pen.box(0, 78, WIDE, 4, '#b5ada0');
  pen.box(0, 82, WIDE, 14, '#5e5d60');
}

function autumn(pen: Pen, t: number): void {
  sky(pen, '#e8b98a', '#efc99b', '#f3d9b0', '#f2dfc0');
  pen.box(0, 74, WIDE, 22, '#a2814b');
  pen.box(0, 74, WIDE, 2, '#b9965a');
  for (const [x, size] of [[14, 20], [112, 24]] as const) {
    pen.box(x - 2, 40, 5, 36, '#4d3424');
    for (let i = 0; i < 7; i++) pen.disc(x + (dice(i + x) - 0.5) * size * 1.5, 30 + (dice(i * 3 + x) - 0.5) * size, 9, ['#c0562e', '#d98a33', '#b3432a'][i % 3]!);
  }
  for (let i = 0; i < 16; i++) pen.box(wrap(dice(i) * WIDE + Math.sin(t * 1.5 + i) * 7 - t * 4, WIDE), wrap(dice(i + 30) * TALL + t * (7 + dice(i + 9) * 6), TALL), 2, 1, i % 2 ? '#c0562e' : '#d98a33');
}

const deep = (pen: Pen, t: number) => {
  pen.fill('#090914');
  stars(pen, t, 60, t * 5, TALL);
};
function saturn(pen: Pen, x: number, y: number, r: number): void {
  const ring = (front: boolean) => {
    for (let a = 0; a < 260; a++) {
      const turn = (a / 260) * Math.PI * 2;
      if (Math.sin(turn) > 0 !== front) continue;
      for (const [far, colour] of [[2.1, '#a98d5f'], [1.85, '#d8c08a'], [1.6, '#8d7650']] as const) pen.box(x + Math.cos(turn) * r * far, y + Math.sin(turn) * r * far * 0.26 - Math.cos(turn) * r * 0.22, 1, 1, colour);
    }
  };
  ring(false);
  pen.disc(x, y, r, '#d9b777');
  for (let i = -3; i < 4; i++) {
    const half = Math.sqrt(Math.max(r * r - (i * r * 0.25) ** 2, 0));
    if (i % 2) pen.box(x - half, y + i * r * 0.25, half * 2, r * 0.1, '#b98f54');
  }
  ring(true);
}
function rocket(pen: Pen, x: number, y: number, t: number): void {
  pen.box(x - 9 - (Math.floor(t * 20) % 3) * 2, y + 2, 9, 3, '#ffcf6b');
  pen.box(x - 5, y + 3, 5, 1, '#fff6d8');
  pen.box(x, y, 20, 7, '#d9dbe0');
  pen.box(x + 20, y + 1, 4, 5, '#d8553f');
  pen.box(x + 24, y + 2, 2, 3, '#d8553f');
  pen.box(x, y - 3, 5, 3, '#d8553f');
  pen.box(x, y + 7, 5, 3, '#d8553f');
  pen.box(x + 13, y + 2, 3, 3, '#58a6c9');
}

function desert(pen: Pen, along: number): void {
  sky(pen, '#7a2e35', '#b2473a', '#dd7a3c', '#f0a94e', '#f5c870');
  pen.disc(92, 52, 13, '#fbe7a6');
  for (let i = -1; i < 4; i++) {
    const x = wrap(i * 52 - along * 0.3, 208) - 52;
    pen.box(x, 48, 30, 20, '#7d3b34');
    pen.box(x + 5, 42, 17, 8, '#7d3b34');
  }
  pen.box(0, 66, WIDE, 30, '#b06a3c');
  for (let i = -1; i < 4; i++) {
    const x = wrap(i * 47 + 20 - along, 188) - 20;
    pen.box(x, 56, 4, 20, '#31442c');
    pen.box(x - 5, 60, 5, 3, '#31442c');
    pen.box(x - 5, 55, 3, 6, '#31442c');
    pen.box(x + 4, 63, 5, 3, '#31442c');
    pen.box(x + 7, 58, 3, 6, '#31442c');
  }
}
function rider(pen: Pen, x: number, feet: number, t: number): void {
  const up = Math.round(Math.abs(Math.sin(t * 9)) * 2);
  const y = feet - up;
  const kick = Math.sin(t * 9) * 4;
  for (const [dx, way] of [[1, 1], [4, -1], [15, 1], [18, -1]] as const) pen.line(x + dx, y - 8, x + dx + kick * way, feet, '#2a1a14', 2);
  pen.box(x, y - 14, 20, 7, '#3a241a');
  pen.box(x + 18, y - 20, 5, 9, '#3a241a');
  pen.box(x + 21, y - 20, 6, 4, '#3a241a');
  pen.box(x - 4, y - 13, 4, 2, '#2a1a14');
  pen.box(x + 8, y - 23, 5, 10, '#8a3528');
  pen.box(x + 9, y - 27, 4, 4, '#d9a67c');
  pen.box(x + 7, y - 28, 8, 1, '#221711');
  pen.box(x + 9, y - 31, 4, 3, '#221711');
}

const GREYS = { coat: '#33363a', legs: '#26282b', skin: '#8d9094', hat: '#45494e' };
function river(pen: Pen, t: number, bridge: boolean): void {
  sky(pen, '#8d9196', '#9fa3a7', '#b3b6b8', '#c4c6c6');
  for (let i = 0; i < 5; i++) pen.disc(wrap(dice(i) * 160 + t * 3, 160) - 16, 14 + dice(i + 4) * 20, 8 + dice(i + 2) * 6, '#a9adb0');
  for (let x = 0; x < WIDE; x++) pen.box(x, 58 + Math.sin(x * 0.07) * 4 + Math.sin(x * 0.19) * 2, 1, 20, '#6a6e70');
  sea(pen, t, 76, '#55595c', '#7f8487');
  if (!bridge) return;
  pen.box(0, 60, WIDE, 5, '#3c3f42');
  for (let i = 0; i < 9; i++) {
    pen.line(i * 16, 60, i * 16 + 8, 42, '#3c3f42', 2);
    pen.line(i * 16 + 8, 42, i * 16 + 16, 60, '#3c3f42', 2);
  }
  pen.box(0, 41, WIDE, 2, '#3c3f42');
  for (const x of [22, 84]) pen.box(x, 65, 9, 31, '#45494c');
}
/** Old film: it jumps, it's scratched, and it was never in colour. */
function worn(pen: Pen, t: number): void {
  const tick = Math.floor(t * 12);
  for (let i = 0; i < 5; i++) pen.box(dice(tick + i * 7) * WIDE, dice(tick * 3 + i) * TALL, 1, 1 + dice(tick + i) * 3, i % 2 ? '#e9e9e4' : '#1a1b1d');
  if (dice(Math.floor(t * 2)) > 0.6) pen.box(dice(Math.floor(t * 2) + 9) * WIDE, 0, 1, TALL, '#d5d6d2');
}

function otter(pen: Pen, x: number, y: number, t: number, way = 1): void {
  const bob = Math.round(Math.sin(t * 1.6 + x));
  const at = (dx: number, dy: number, wide: number, tall: number, colour: string) => pen.box(way > 0 ? x + dx : x - dx - wide, y + bob + dy, wide, tall, colour);
  at(0, 0, 26, 6, '#6a4630');
  at(4, -1, 16, 3, '#c9a77c');
  at(26, -4, 9, 8, '#7a5238');
  at(32, -1, 4, 3, '#d8bd96');
  at(30, -2, 1, 1, '#14100d');
  at(-9, 1, 10, 3, '#54372a');
  at(13, -3, 2, 3, '#54372a');
  at(18, -3, 2, 3, '#54372a');
  pen.box(x - 14, y + 6 + bob, 54, 1, '#bfe0dc');
}
function bank(pen: Pen, t: number): void {
  sky(pen, '#bfe3ee', '#d3ecee');
  pen.box(0, 26, WIDE, 20, '#4f8a4c');
  for (let i = 0; i < 24; i++) pen.disc(dice(i) * WIDE, 24 + dice(i + 5) * 8, 5 + dice(i + 2) * 5, i % 3 ? '#3f7441' : '#5f9a55');
  sea(pen, t, 44, '#3d7f86', '#6fb0ae');
  for (let i = 0; i < 12; i++) pen.line(4 + i * 4 + dice(i) * 3, 58, 4 + i * 4 + Math.sin(t + i) * 2, 30 + dice(i) * 10, '#2f5c33');
}

function harbour(pen: Pen, t: number): void {
  sky(pen, '#5d6d70', '#748587', '#8b9a99', '#9ba8a4');
  for (let i = 0; i < 9; i++) {
    const [x, tall] = [i * 15 - 4, 20 + dice(i + 3) * 16];
    pen.box(x, 62 - tall, 14, tall, ['#4c5a5c', '#586668', '#435052'][i % 3]!);
    for (let j = 0; j < 7; j++) pen.box(x + j, 62 - tall - j, 14 - j * 2, 1, '#3a4648');
    if (dice(i + Math.floor(t / 4)) > 0.55) pen.box(x + 5, 62 - tall * 0.6, 3, 4, '#e6c77a');
  }
  pen.box(0, 62, WIDE, 4, '#5f5a50');
  sea(pen, t, 66, '#3d4c50', '#6f8286');
  // Fog, in off the water.
  for (let i = 0; i < 26; i++) {
    const long = 16 + dice(i + 2) * 34;
    pen.box(wrap(dice(i) * 190 + t * (2 + dice(i + 8) * 4), 190) - 50, 46 + dice(i + 6) * 32, long, 1, i % 2 ? '#9aa8a6' : '#87979a');
  }
}
const WHELK = { coat: '#2b3330', legs: '#1d2322', hat: '#161b1b' };
function below(pen: Pen, t: number): void {
  sky(pen, '#3f9fb0', '#2f8399', '#256a84', '#1c506d', '#163c57');
  for (let i = 0; i < 4; i++) pen.line(20 + i * 34, 0, 4 + i * 34 + Math.sin(t * 0.5 + i) * 6, 80, '#4aaabb', 3);
  for (let i = 0; i < 14; i++) pen.box(dice(i) * WIDE, wrap(dice(i + 20) * TALL - t * (6 + dice(i) * 9), TALL), 2, 2, '#a8e0e2');
  for (let x = 0; x < WIDE; x++) pen.box(x, 84 + Math.sin(x * 0.11) * 3, 1, 14, '#b59a63');
}
function submarine(pen: Pen, x: number, y: number, t: number): void {
  for (let i = 0; i < 24; i += 2) pen.box(x + 25 + i, y - i * 0.35 + 2, 2, 3 + i * 0.7, '#6fb6b4');
  pen.disc(x, y + 3, 10, '#e07b2f');
  pen.box(x, y - 6, 18, 20, '#e07b2f');
  pen.disc(x + 17, y + 3, 10, '#e07b2f');
  pen.box(x + 4, y - 13, 11, 8, '#c9681f');
  pen.box(x + 8, y - 18, 2, 6, '#8d4a1a');
  pen.box(x + 8, y - 18, 6, 2, '#8d4a1a');
  for (const dx of [0, 9, 18]) pen.disc(x + dx, y + 2, 3, '#f6ecc6');
  const spin = Math.floor(t * 12) % 2;
  pen.box(x - 15, y - 2 + spin * 3, 3, 10 - spin * 6, '#8d4a1a');
}
function plots(pen: Pen, t: number): void {
  sky(pen, '#9fd2e6', '#b7dfea', '#d2ecee');
  for (let i = 0; i < 3; i++) pen.disc(wrap(dice(i) * 160 + t * 3, 160) - 16, 12 + i * 7, 7, '#f2f6f4');
  pen.box(0, 42, WIDE, 8, '#5f8a3f');
  pen.box(0, 48, WIDE, 48, '#7fa04a');
  for (let i = 0; i < 5; i++) pen.box(0, 62 + i * 8, WIDE, 3, '#6a4a2e');
  for (const [x, tone] of [[8, '#8a5b3a'], [98, '#5b7f8c']] as const) {
    pen.box(x, 28, 22, 24, tone);
    for (let j = 0; j < 8; j++) pen.box(x - 2 + j, 28 - j, 26 - j * 2, 1, '#4a3a30');
    pen.box(x + 7, 36, 8, 16, '#3a2a20');
  }
  for (let i = 0; i < 20; i++) pen.box(4 + i * 6.4, 58 + (i % 3) * 8, 3, 4, i % 4 ? '#4f8a34' : '#c9d27a');
}
const DORIS = { coat: '#a8452f', legs: '#4a3b34', hat: '#d8c48a' };
const LEN = { coat: '#3f5f8a', legs: '#33302e', hat: '#4a4038' };
function marrow(pen: Pen, x: number, y: number, long: number): void {
  pen.box(x + 2, y, long - 4, 7, '#3f6f2c');
  pen.box(x, y + 1, long, 5, '#3f6f2c');
  pen.box(x + 2, y + 2, long - 4, 1, '#8fbf5a');
}

export const FILMS: Readonly<Record<string, readonly Shot[]>> = {
  ferry: [
    title(['THE LAST', 'FERRY'], '#e9e2cf', (pen, t) => { night(pen, t); sea(pen, t, 56, '#0c1624', '#35506b'); }),
    [9, (pen, t) => {
      night(pen, t);
      sea(pen, t, 56, '#0c1624', '#35506b');
      // One window after another goes dark, and it's a long way to the other side.
      ferry(pen, 96 - t * 9, 52 + Math.round(Math.sin(t * 1.2)), 7 - Math.floor(part(t, 2, 8.5) * 7));
      sea(pen, t + 3, 66, '#0c1624', '#35506b');
    }],
    [8, (pen, t) => {
      pier(pen, t);
      const swing = Math.round(Math.sin(t * 2.4) * 2);
      pen.disc(42 + swing, 64, 13 + (Math.floor(t * 8) % 2), '#3a3524');
      somebody(pen, 34, 76, { coat: '#3a3a44', legs: '#22222a', hat: '#15151a' });
      pen.box(41 + swing, 62, 4, 5, '#ffd879');
      if (t > 5) somebody(pen, 6 + ease(part(t, 5, 8)) * 12, 76, { coat: '#08080c', legs: '#08080c', skin: '#08080c', hat: '#08080c' }, { gait: t * 1.2 });
    }],
  ],
  teeth: [
    title(['SOMETHING', 'IN THE', 'THATCH'], '#c8352a', (pen, t) => cottage(pen, t, 0)),
    [10, (pen, t) => cottage(pen, t, Math.floor(part(t, 2, 9) * 9))],
    [8, (pen, t) => {
      pen.fill('#17130f');
      const open = ease(part(t, 1.5, 6)) * 26;
      pen.box(36, 8, 56, 88, '#3a2c1e');
      pen.box(40, 12, 48, 84, '#050507');
      if (t > 4.2) for (const x of [56, 70]) pen.box(x, 42 - part(t, 4.2, 7) * 12, 4, 2, '#f5e04c');
      if (t > 6.6) for (let i = 0; i < 7; i++) pen.box(54 + i * 3, 42 + (i % 2), 2, 3, '#e9e2cf');
      pen.box(40 + open * 0.2, 12, 48 - open * 1.6, 84, '#6b5136');
      for (let i = 0; i < 4; i++) pen.box(42 + open * 0.2 + i * (11 - open * 0.38), 12, 1, 84, '#4c3925');
      pen.wash('#050507', part(t, 7.4, 8));
    }],
  ],
  aunt: [
    title(['AUNTIE’S', 'BEEN', 'ARRESTED'], '#f3d34a', (pen, t) => town(pen, t * 8)),
    [9, (pen, t) => {
      town(pen, t * 46);
      const gap = 34 - Math.sin(t * 1.1) * 12;
      somebody(pen, 84, 88, AUNT, { gait: t * 3.4 });
      pen.box(88, 78 - (Math.floor(t * 7) % 2) * 2, 5, 4, '#7a3b22');
      for (let i = 0; i < 2; i++) somebody(pen, 84 - gap - i * 13, 88, LAW, { gait: t * 3.2 + i * 0.4 });
    }],
    [7, (pen, t) => {
      // And straight back the other way, with more of them.
      town(pen, 400 - t * 52);
      somebody(pen, 40, 88, AUNT, { gait: t * 3.6 });
      pen.box(33, 78 - (Math.floor(t * 7) % 2) * 2, 5, 4, '#7a3b22');
      for (let i = 0; i < 4; i++) somebody(pen, 66 + i * 12 + Math.sin(t * 2 + i) * 3, 88, LAW, { gait: t * 3.3 + i * 0.3 });
    }],
    [7, (pen, t) => {
      pen.fill('#8a8578');
      for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) pen.box(x * 16 - (y % 2) * 8, y * 12, 15, 11, '#7b766a');
      pen.box(36, 74, 56, 5, '#4b3a2c');
      somebody(pen, 62, 88, AUNT, { size: 2 });
      const click = Math.floor(t * 5) % 2;
      pen.line(54, 72 + click, 66, 68 - click, '#d9dbe0');
      pen.line(70, 72 - click, 58, 68 + click, '#d9dbe0');
      pen.box(54, 72, 16, 3 + Math.floor(t * 1.2), '#58a6c9');
      for (let i = 0; i < 9; i++) pen.box(6 + i * 14, 0, 4, TALL, '#2b2d31');
    }],
  ],
  letters: [
    title(['YOURS,', 'EVENTUALLY'], '#fff2dc', autumn),
    [8, (pen, t) => {
      sky(pen, '#7d93a8', '#93a7b5', '#aebcc0');
      pen.box(0, 80, WIDE, 16, '#67675f');
      pen.box(74, 22, 26, 62, '#a8241f');
      pen.box(72, 18, 30, 6, '#c13029');
      pen.box(79, 34, 16, 3, '#1a0f0e');
      pen.box(80, 46, 14, 10, '#f0e6cf');
      // She nearly does, and then doesn't, and then does.
      const out = t < 3 ? ease(part(t, 0.5, 2.4)) * 0.8 : t < 5 ? 0.8 - ease(part(t, 3, 4)) * 0.5 : 0.3 + ease(part(t, 5, 6.4)) * 0.75;
      const x = 8 + out * 54;
      if (t < 6.6) pen.box(x + 12, 31, 14, 9, '#f6efdd');
      pen.box(x - 40, 33, 50, 9, '#4a6f7f');
      pen.box(x + 8, 33, 8, 7, '#e0b48c');
    }],
    [10, (pen, t) => {
      autumn(pen, t);
      const near = ease(part(t, 1, 7)) * 26;
      somebody(pen, 34 + near, 84, { coat: '#4a6f7f', legs: '#33424c', hat: '#33424c' }, { gait: t < 7 && t > 1 ? t * 1.1 : null, size: 1.4 });
      somebody(pen, 94 - near, 84, { coat: '#9c3b34', legs: '#4b2b2b' }, { gait: t < 7 && t > 1 ? t * 1.1 + 0.5 : null, size: 1.4 });
      pen.wash('#fff2dc', part(t, 8.6, 10));
    }],
  ],
  orbit: [
    title(['SATURN', 'BY SUNDAY'], '#8fe0e6', (pen, t) => { deep(pen, t); saturn(pen, 98, 74, 12); }),
    [10, (pen, t) => {
      deep(pen, t);
      saturn(pen, 92 - t * 2, 44, 13 + t * 1.6);
      rocket(pen, 8 + t * 4, 70 - Math.sin(t * 0.8) * 5, t);
    }],
    [8, (pen, t) => {
      deep(pen, t * 3);
      saturn(pen, 64 + Math.sin(t * 0.7) * 6, 32, 15 + t * 1.5);
      pen.box(0, 62, WIDE, 34, '#3a3f49');
      pen.box(0, 62, WIDE, 3, '#5a616e');
      for (const x of [0, 42, 84, 124]) pen.box(x, 0, 4, 64, '#3a3f49');
      for (let i = 0; i < 30; i++) pen.box(8 + (i % 10) * 11.5, 70 + Math.floor(i / 10) * 8, 5, 3, dice(i + Math.floor(t * 2 + dice(i) * 4)) > 0.45 ? ['#d8553f', '#8fe07a', '#ffcf6b'][i % 3]! : '#23262d');
      somebody(pen, 42, 100, { coat: '#d98a33', legs: '#d98a33', hat: '#e9e9e4' }, { size: 2 });
      somebody(pen, 86, 100, { coat: '#d98a33', legs: '#d98a33', skin: '#8a5a3c' }, { size: 2 });
    }],
  ],
  gold: [
    title(['DEAD MAN’S', 'CREEK'], '#fbe7a6', (pen) => desert(pen, 0)),
    [9, (pen, t) => {
      desert(pen, t * 40);
      rider(pen, 46 + Math.sin(t * 0.6) * 10, 84, t);
      for (let i = 0; i < 5; i++) pen.disc(40 - i * 7 + Math.sin(t * 0.6) * 10 - wrap(t * 20, 7), 84 - i * 1.5, 1.5 + i * 0.5, '#cf9159');
    }],
    [10, (pen, t) => {
      desert(pen, 30);
      const tumble = t * 24 - 20;
      for (let i = 0; i < 9; i++) pen.line(tumble, 84 - Math.abs(Math.sin(t * 3)) * 5, tumble + Math.cos(t * 6 + i * 0.7) * 5, 84 - Math.abs(Math.sin(t * 3)) * 5 + Math.sin(t * 6 + i * 0.7) * 5, '#7a5530');
      const shot = t > 8 && t < 8.25;
      somebody(pen, 20, 90, { coat: '#3b2a22', legs: '#2a1e19', hat: '#1c1411' }, { size: 1.6 });
      if (t < 8.3) somebody(pen, 108, 90, { coat: '#8a3528', legs: '#33241d', hat: '#221711' }, { size: 1.6 });
      else pen.box(98, 86, 26, 5, '#8a3528');
      if (shot) pen.disc(30, 76, 4, '#fff1b8');
    }],
  ],
  bridge: [
    title(['HOLD THE', 'BRIDGE'], '#e9e9e4', (pen, t) => { river(pen, t, true); worn(pen, t); }),
    [10, (pen, t) => {
      river(pen, t, true);
      for (let i = 0; i < 6; i++) {
        const x = t * 15 - i * 13;
        if (x > -6 && x < WIDE + 6) somebody(pen, x, 60, GREYS, { gait: t * 1.7 + i * 0.3 });
      }
      for (let i = 0; i < 3; i++) {
        const since = wrap(t - i * 1.9, 5.7);
        const [x, y] = [20 + dice(i + Math.floor((t - i * 1.9) / 5.7) * 3) * 88, 82];
        if (since < 0.8) for (let j = 0; j < 9; j++) pen.box(x + (dice(j) - 0.5) * 20 * since, y - since * (20 + dice(j + 4) * 40) + since * since * 44, 2, 3, '#e4e5e2');
      }
      worn(pen, t);
    }],
    [7, (pen, t) => {
      river(pen, t, false);
      for (let i = 0; i < 3; i++) {
        const [x, y] = [t * 26 - i * 20 - 10, 24 + i * 7 + Math.sin(t * 2 + i) * 2];
        pen.box(x, y, 16, 3, '#2e3134');
        pen.box(x + 6, y - 4, 4, 11, '#2e3134');
        pen.box(x, y - 3, 2, 4, '#2e3134');
      }
      pen.box(0, 84, WIDE, 12, '#4a4d50');
      for (let i = 0; i < 4; i++) somebody(pen, 18 + i * 29, 96, GREYS, { size: 1.5 });
      worn(pen, t);
    }],
  ],
  otters: [
    title(['A YEAR', 'WITH OTTERS'], '#f6f2dc', bank),
    [10, (pen, t) => {
      bank(pen, t);
      otter(pen, 14 + t * 2.4, 66, t);
      otter(pen, 112 - t * 1.6, 80, t + 1, -1);
    }],
    [9, (pen, t) => {
      // Under the water, after a fish.
      sky(pen, '#5fa7a6', '#3f868c', '#2c6a74', '#1f515c');
      for (let i = 0; i < 9; i++) pen.line(8 + i * 14, 96, 8 + i * 14 + Math.sin(t * 1.4 + i) * 5, 62 + dice(i) * 18, '#2f6b4c', 2);
      const [x, y] = [t * 17 - 20, 44 + Math.sin(t * 1.9) * 12];
      const fish = x + 46 + Math.sin(t * 3) * 6;
      pen.box(fish, y + 2, 9, 4, '#d5d9dc');
      pen.box(fish - 3, y + (Math.floor(t * 8) % 2) * 2, 3, 5, '#aab2b8');
      for (let i = 0; i < 6; i++) pen.box(x - i * 4, y + 2 + Math.sin(t * 7 - i * 0.7) * 2, 5, 6 - i * 0.5, '#6a4630');
      pen.box(x + 4, y + 1, 9, 7, '#7a5238');
      pen.box(x + 10, y + 3, 1, 1, '#14100d');
      for (let i = 0; i < 7; i++) pen.box(x + 8 - i * 5, wrap(y - 4 - i * 6 - t * 9, 60), 2, 2, '#bfe0dc');
    }],
  ],
  whelk: [
    title(['INSPECTOR', 'WHELK'], '#e6dcc0', harbour),
    [10, (pen, t) => {
      harbour(pen, t);
      somebody(pen, 10 + t * 5, 62, WHELK, { gait: t * 0.9 });
      // Somebody's boots, under somebody's tarpaulin.
      pen.box(96, 56, 22, 6, '#3f5a52');
      pen.box(117, 57, 5, 2, '#1a1512');
      pen.box(117, 60, 5, 2, '#1a1512');
      if (t > 7.5) pen.shout('MORNING, CONSTABLE', WIDE / 2, 78, '#e6dcc0');
    }],
    [9, (pen, t) => {
      pen.fill('#2b2622');
      pen.box(10, 10, 46, 40, '#566a70');
      for (let i = 0; i < 12; i++) pen.box(12 + dice(i) * 42, 10 + wrap(dice(i + 4) * 40 + t * 40, 38), 1, 4, '#8fa4a8');
      pen.box(31, 10, 2, 40, '#1d1916');
      pen.box(0, 66, WIDE, 30, '#5b4130');
      somebody(pen, 92, 74, { coat: '#7d3b34', legs: '#2a2422' }, { size: 2 });
      somebody(pen, 44 + ease(part(t, 2, 5)) * 18, 74, WHELK, { size: 2 });
      pen.disc(79, 62, 3, '#e6c77a');
      if (t > 5) pen.shout(t < 7 ? 'YOU SAID IT WAS A COD' : 'IT WAS A HADDOCK', WIDE / 2, 79, '#e6dcc0');
    }],
  ],
  patrol: [
    title(['FATHOM', 'PATROL'], '#fbe7a0', below),
    [10, (pen, t) => {
      below(pen, t);
      submarine(pen, -20 + t * 15, 44 + Math.sin(t * 1.6) * 5, t);
      for (let i = 0; i < 6; i++) pen.box(wrap(120 - t * 20 + i * 9, 150) - 10, 66 + (i % 3) * 5 + Math.sin(t * 3 + i), 5, 2, i % 2 ? '#f0c24e' : '#e9776a');
    }],
    [11, (pen, t) => {
      below(pen, t);
      // All of them, in a row, walking very slowly.
      [['#d6d2c4'], ['#a3293a'], ['#c9a23a'], ['#4f8a5c'], ['#4a6ea8']].forEach(([suit], i) => {
        const x = -40 + t * 11 + i * 15;
        const up = Math.abs(Math.sin(t * 2 + i)) * 2;
        pen.box(x - 3, 74 - up, 7, 11, suit!);
        pen.disc(x, 70 - up, 5, '#b58a3e');
        pen.box(x - 1, 68 - up, 4, 4, '#173148');
        pen.box(x - 3 + (Math.sin(t * 4 + i) > 0 ? 1 : -1), 84, 3, 3, '#3a2f22');
        pen.box(x + 1, 84, 3, 3, '#3a2f22');
      });
      const reach = ease(part(t, 5, 9)) * 46;
      for (let i = 0; i < 9; i++) pen.disc(WIDE + 8 - reach * (1 - i * 0.08), 24 + i * 5 + Math.sin(t * 2 + i) * 4, 5 - i * 0.35, '#8a3f6a');
    }],
  ],
  allotment: [
    title(['ALLOTMENT', 'WARS'], '#fff3cd', plots),
    [10, (pen, t) => {
      plots(pen, t);
      const pull = Math.round(Math.sin(t * 2.2) * 7 * part(t, 1, 3));
      marrow(pen, 46 + pull, 68, 36);
      somebody(pen, 40 + pull, 82, DORIS, { size: 1.4 });
      somebody(pen, 88 + pull, 82, LEN, { size: 1.4 });
      if (t > 6) pen.shout(t < 8 ? 'IT’S OVER THE LINE' : 'YOU MOVED THE LINE', WIDE / 2, 14, '#fff3cd');
    }],
    [8, (pen, t) => {
      plots(pen, t + 10);
      pen.wash('#10142a', 0.62);
      somebody(pen, 20 + ease(part(t, 1, 5)) * 60, 84, LEN, { gait: t * 0.8, size: 1.2 });
      pen.disc(27 + ease(part(t, 1, 5)) * 60, 76, 3, '#ffe9a0');
      const light = t > 5.4;
      pen.box(15, 36, 8, 16, light ? '#ffd879' : '#1a1512');
      if (light) somebody(pen, 19, 52, DORIS);
    }],
  ],
};

/** Shows wherever it's got to. */
export function showFilm(look: string, pen: Pen, time: number): void {
  const shots = FILMS[look]!;
  let t = wrap(time, shots.reduce((sum, [seconds]) => sum + seconds, 0));
  for (const [seconds, draw] of shots) {
    if (t < seconds) {
      draw(pen, t);
      break;
    }
    t -= seconds;
  }
  pen.box(0, 0, WIDE, 7, '#050506');
  pen.box(0, TALL - 7, WIDE, 7, '#050506');
}
