/** Comics, games in their boxes, posters and collectors' guides. Every title, hero and studio is made up. Flat, as seen from above. Metres. */
import { BoxGeometry, CylinderGeometry, type Group, MeshStandardMaterial as Standard, PlaneGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeRng } from '../rng';
import { dull, Parts, pieces, shiny, type XYZ } from './build';
import { burst, disc, fill, SANS, say, SERIF, star, stroke } from './draw';
import { cartridgeArt } from './machines';
import { picture } from './ornaments';
import { speckle, type Ctx } from './paint';

const FLAT: XYZ = [-Math.PI / 2, 0, 0];
const printed = (map: ReturnType<typeof picture>, roughness = 0.5) => new Standard({ map, roughness });

// Comics -------------------------------------------------------------------------------------

type Comic = { readonly title: readonly string[]; readonly no: string; readonly price: string; readonly ink: string; readonly edge: string; readonly draw: (ctx: Ctx) => void; readonly blurb?: string };
/** 256 by 384. The title goes in the top 90. */
const COMICS: Readonly<Record<string, Comic>> = {
  heron: {
    title: ['THE NIGHT', 'HERON'], no: '214', price: '40p', ink: '#f0cf52', edge: '#131a2c', blurb: 'NOBODY FISHES HERE!',
    draw: (ctx) => {
      ctx.fillStyle = '#31476e';
      ctx.fillRect(0, 0, 256, 384);
      disc(ctx, '#e9e2bb', 176, 168, 62);
      for (const [x, w, h] of [[0, 46, 120], [44, 34, 90], [196, 60, 140], [160, 40, 84]] as const) {
        ctx.fillStyle = '#18223a';
        ctx.fillRect(x, 384 - h, w, h);
        ctx.fillStyle = '#d8b04a';
        for (let i = 0; i < 6; i++) if ((i * 7 + x) % 4) ctx.fillRect(x + 7 + (i % 3) * 12, 392 - h + Math.floor(i / 3) * 22, 5, 8);
      }
      // Coming down, cape and all.
      fill(ctx, '#0f1526', [[118, 168], [24, 196], [8, 262], [44, 240], [58, 282], [88, 252], [112, 300], [134, 250], [170, 286], [176, 242], [224, 258], [210, 204]]);
      fill(ctx, '#3c5f9c', [[100, 186], [146, 186], [140, 258], [150, 322], [128, 322], [122, 268], [112, 318], [90, 312], [104, 256]]);
      disc(ctx, '#3c5f9c', 122, 166, 20, 23);
      fill(ctx, '#e8b23c', [[108, 166], [66, 186], [112, 178]]);
      disc(ctx, '#f5f0dc', 113, 160, 5, 3.4);
      stroke(ctx, '#0f1526', 6, [[128, 146], [150, 132], [166, 138]]);
      fill(ctx, '#f0ead4', [[112, 204], [134, 204], [122, 224]]);
    },
  },
  thunder: {
    title: ['LADY', 'THUNDER'], no: '61', price: '35p', ink: '#fbe36a', edge: '#4a1f5a',
    draw: (ctx) => {
      burst(ctx, 128, 236, 320, 14, '#8a4aa0', '#a768b4');
      fill(ctx, '#f6df6a', [[190, 92], [128, 196], [160, 196], [112, 300], [214, 176], [176, 176], [226, 92]]);
      fill(ctx, '#e0b02e', [[74, 226], [40, 372], [132, 346], [142, 226]]);
      fill(ctx, '#5f2a86', [[82, 222], [140, 222], [130, 290], [142, 384], [84, 384], [92, 292]]);
      stroke(ctx, '#5f2a86', 19, [[136, 232], [172, 204], [172, 158]]);
      disc(ctx, '#8a5a3c', 172, 146, 13);
      stroke(ctx, '#5f2a86', 18, [[86, 234], [58, 268], [76, 300]]);
      disc(ctx, '#2a1a16', 110, 184, 34, 38);
      disc(ctx, '#8a5a3c', 112, 190, 21, 26);
      ctx.fillStyle = '#f0cf52';
      ctx.fillRect(90, 172, 44, 7);
      for (const x of [104, 121]) disc(ctx, '#fff8e0', x, 190, 4, 3);
      fill(ctx, '#f6df6a', [[116, 240], [98, 266], [110, 266], [104, 288], [128, 258], [114, 258]]);
    },
  },
  xul: {
    title: ['TALES OF THE', 'NINTH MOON'], no: '8', price: '50p', ink: '#b9f07a', edge: '#1d1030', blurb: 'XUL WANTS A WORD',
    draw: (ctx) => {
      ctx.fillStyle = '#35204c';
      ctx.fillRect(0, 0, 256, 384);
      const rng = makeRng(77);
      for (let i = 0; i < 60; i++) disc(ctx, '#e6dcf0', rng() * 256, rng() * 300, 0.6 + rng() * 1.3);
      disc(ctx, '#d9925a', 210, 140, 46), disc(ctx, '#c27a48', 222, 130, 30, 9, 0.3);
      ctx.strokeStyle = '#ead0a0', ctx.lineWidth = 7, ctx.beginPath(), ctx.ellipse(210, 140, 74, 15, -0.3, 0, 7), ctx.stroke();
      disc(ctx, '#5f9a3c', 104, 226, 62, 76);
      fill(ctx, '#5f9a3c', [[70, 280], [138, 280], [176, 384], [30, 384]]);
      for (const side of [-1, 1]) disc(ctx, '#f0503c', 104 + side * 27, 232, 20, 12, side * 0.45), disc(ctx, '#ffe9a0', 104 + side * 27, 232, 5, 9);
      stroke(ctx, '#2f5420', 5, [[78, 276], [104, 268], [130, 276]]);
      for (let i = 0; i < 6; i++) stroke(ctx, '#82bb52', 4, [[64 + i * 16, 172 + Math.abs(i - 2.5) * 5], [66 + i * 16, 160 + Math.abs(i - 2.5) * 6]]);
      fill(ctx, '#b9bec6', [[150, 340], [226, 284], [234, 296], [176, 356]]), disc(ctx, '#f6df6a', 232, 286, 9);
    },
  },
  marsh: {
    title: ['BOG', 'HORROR'], no: '13', price: '35p', ink: '#e8ddc0', edge: '#3a0f10', blurb: 'IT KNEW HER NAME',
    draw: (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 384);
      sky.addColorStop(0, '#7a1f1e'), sky.addColorStop(0.6, '#c0602e'), sky.addColorStop(0.62, '#20281a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 256, 384);
      for (const [x, h] of [[18, 150], [48, 120], [222, 160], [196, 112]] as const) stroke(ctx, '#170f0c', 7, [[x, 240], [x + 4, 240 - h * 0.6], [x - 6, 240 - h]]), stroke(ctx, '#170f0c', 4, [[x + 4, 240 - h * 0.6], [x + 22, 240 - h * 0.85]]);
      fill(ctx, '#2f4020', [[62, 336], [72, 216], [98, 172], [146, 166], [182, 206], [196, 336]]);
      for (let i = 0; i < 12; i++) stroke(ctx, '#55702e', 5, [[72 + i * 11, 210 + Math.abs(i - 5) * 9], [68 + i * 11, 262 + (i % 3) * 18]]);
      for (const x of [108, 146]) disc(ctx, '#f3df52', x, 208, 11, 8), disc(ctx, '#180d08', x, 208, 3.4, 6);
      fill(ctx, '#160c08', [[98, 238], [156, 238], [146, 262], [136, 246], [126, 264], [116, 246], [106, 262]]);
      stroke(ctx, '#2f4020', 20, [[190, 262], [226, 292], [206, 330]]), stroke(ctx, '#2f4020', 20, [[70, 262], [32, 286], [50, 326]]);
      fill(ctx, '#131a10', [[0, 330], [60, 318], [130, 332], [200, 316], [256, 330], [256, 384], [0, 384]]);
      stroke(ctx, '#e6c8a4', 8, [[128, 352], [122, 326]]), disc(ctx, '#e6c8a4', 128, 360, 9, 11);
    },
  },
  squad: {
    title: ['FATHOM', 'PATROL'], no: '3', price: '45p', ink: '#f2a23a', edge: '#102c3a', blurb: 'DEEPER THAN EVER!',
    draw: (ctx) => {
      const sea = ctx.createLinearGradient(0, 90, 0, 384);
      sea.addColorStop(0, '#3f9aa6'), sea.addColorStop(1, '#0c2536');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, 256, 384);
      for (let i = 0; i < 4; i++) fill(ctx, 'rgba(190,236,226,.12)', [[40 + i * 54, 0], [64 + i * 54, 0], [44 + i * 74, 384], [-16 + i * 74, 384]]);
      for (let i = 0; i < 5; i++) stroke(ctx, '#7c3550', 20 - i, [[232 - i * 50, 384], [214 - i * 46, 318 - (i % 2) * 16], [236 - i * 52, 268 + (i % 2) * 20], [212 - i * 44, 238]]);
      for (const [x, y, s, suit] of [[78, 246, 1, '#c8702c'], [158, 214, 1.15, '#d9b03c'], [122, 314, 1.1, '#a8323a']] as const) {
        stroke(ctx, suit, 16 * s, [[x - 20 * s, y + 42 * s], [x, y + 26 * s], [x + 22 * s, y + 44 * s]]);
        stroke(ctx, suit, 17 * s, [[x - 8 * s, y + 72 * s], [x, y + 32 * s], [x + 12 * s, y + 70 * s]]);
        disc(ctx, '#c9973c', x, y, 23 * s), disc(ctx, '#8a6424', x, y + 1, 15 * s), disc(ctx, '#bfe6e2', x, y + 1, 12 * s), disc(ctx, '#f0faf4', x - 4 * s, y - 4 * s, 3.4 * s);
      }
      for (const [x, y, r] of [[40, 170, 6], [52, 150, 4], [206, 150, 7], [196, 128, 4], [90, 190, 4]] as const) ctx.strokeStyle = '#cfeee8', ctx.lineWidth = 2, ctx.beginPath(), ctx.arc(x, y, r, 0, 7), ctx.stroke();
    },
  },
  gran: {
    title: ['GRAN', 'WITH A TANK'], no: '77', price: '20p', ink: '#fff6dc', edge: '#b0402c', blurb: 'AND A FREE SWEET',
    draw: (ctx) => {
      ctx.fillStyle = '#8cc4d4';
      ctx.fillRect(0, 0, 256, 384);
      disc(ctx, '#fff6dc', 60, 150, 34, 15), disc(ctx, '#fff6dc', 204, 130, 40, 14);
      fill(ctx, '#7aa352', [[0, 322], [256, 300], [256, 384], [0, 384]]);
      stroke(ctx, '#56663a', 15, [[150, 246], [246, 214]]), disc(ctx, '#56663a', 246, 214, 10);
      fill(ctx, '#67793f', [[76, 270], [92, 228], [170, 228], [186, 270]]);
      fill(ctx, '#7c8f4c', [[26, 270], [220, 270], [238, 300], [12, 300]]);
      fill(ctx, '#33352a', [[14, 300], [238, 300], [216, 346], [36, 346]]);
      for (let i = 0; i < 6; i++) disc(ctx, '#8a8c74', 46 + i * 32, 322, 14), disc(ctx, '#33352a', 46 + i * 32, 322, 5);
      fill(ctx, '#b55a84', [[100, 230], [108, 192], [150, 192], [156, 230]]);
      disc(ctx, '#f0cfae', 128, 172, 24, 25), disc(ctx, '#e6e4dc', 128, 148, 27, 17), disc(ctx, '#e6e4dc', 128, 130, 13, 11);
      for (const x of [118, 140]) ctx.strokeStyle = '#33352a', ctx.lineWidth = 3, ctx.beginPath(), ctx.arc(x, 170, 8, 0, 7), ctx.stroke(), disc(ctx, '#33352a', x, 170, 2.6);
      stroke(ctx, '#a8323a', 4, [[116, 186], [128, 191], [140, 186]]);
      stroke(ctx, '#f0cfae', 11, [[152, 206], [184, 182]]);
      star(ctx, '#f6df6a', 36, 220, 26), say(ctx, 'OI!', 36, 221, 19, '#b0402c');
    },
  },
  space: {
    title: ['ROCKET', 'PARISH'], no: '40', price: '30p', ink: '#ffffff', edge: '#a8321f', blurb: 'THE VICAR LIFTS OFF',
    draw: (ctx) => {
      ctx.fillStyle = '#16233c';
      ctx.fillRect(0, 0, 256, 384);
      const rng = makeRng(12);
      for (let i = 0; i < 70; i++) disc(ctx, '#f2ecd6', rng() * 256, 80 + rng() * 300, 0.5 + rng() * 1.4);
      disc(ctx, '#5f9a8a', 24, 384, 120, 90), disc(ctx, '#8ab87a', 56, 342, 34, 18, 0.4);
      ctx.save();
      ctx.translate(146, 244);
      ctx.rotate(0.34);
      for (const [colour, r] of [['#f08a2c', 30], ['#f8dc6a', 17]] as const) fill(ctx, colour, [[-r, 78], [0, 78 + r * 2.6], [r, 78]]);
      fill(ctx, '#b0382a', [[-34, 84], [-34, 30], [34, 30], [34, 84]]);
      fill(ctx, '#d8d2c0', [[-28, 80], [-28, -24], [28, -24], [28, 80]]);
      fill(ctx, '#7a8796', [[-28, -24], [0, -104], [28, -24]]);
      stroke(ctx, '#e8c24a', 5, [[0, -104], [0, -126]]), stroke(ctx, '#e8c24a', 5, [[-8, -117], [8, -117]]);
      for (const y of [-2, 40]) disc(ctx, '#3c4c60', 0, y, 13), disc(ctx, '#f6df8a', 0, y, 9);
      disc(ctx, '#e6c3a0', 0, -2, 6), fill(ctx, '#20242c', [[-5, 5], [5, 5], [3, 9], [-3, 9]]);
      ctx.restore();
    },
  },
  dogs: {
    title: ['DOGS OF', 'THE YARD'], no: '102', price: '30p', ink: '#f0d9a0', edge: '#22201c', blurb: 'INSPECTOR BISCUIT RETURNS',
    draw: (ctx) => {
      ctx.fillStyle = '#b8a888';
      ctx.fillRect(0, 0, 256, 384);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) ctx.fillStyle = (x + y * 3) % 5 ? '#9a6a4c' : '#84563c', ctx.fillRect(x * 32 - (y % 2) * 16, 96 + y * 15, 30, 13);
      fill(ctx, '#f3e6a8', [[186, 88], [256, 384], [60, 384]]);
      fill(ctx, '#7c6a50', [[78, 384], [88, 254], [172, 254], [186, 384]]);
      fill(ctx, '#4e4232', [[128, 262], [108, 250], [128, 320], [150, 250]]);
      disc(ctx, '#a8743c', 128, 206, 42, 40), disc(ctx, '#6a4423', 84, 212, 15, 36, 0.3), disc(ctx, '#6a4423', 172, 212, 15, 36, -0.3);
      disc(ctx, '#d8b88a', 128, 226, 24, 17), disc(ctx, '#1f1a17', 128, 217, 9, 7);
      for (const x of [112, 144]) disc(ctx, '#fff6e0', x, 196, 7, 8), disc(ctx, '#1f1a17', x + 2, 197, 4);
      disc(ctx, '#544636', 128, 172, 52, 11), fill(ctx, '#544636', [[92, 170], [98, 136], [158, 136], [164, 170]]);
      stroke(ctx, '#3a2c20', 7, [[152, 236], [184, 246]]), fill(ctx, '#3a2c20', [[180, 228], [204, 228], [200, 254], [184, 254]]);
    },
  },
  romance: {
    title: ['HEARTS', 'AT SEA'], no: '19', price: '25p', ink: '#fff0ea', edge: '#b03a5a', blurb: 'HE’D ALREADY LEFT PORT',
    draw: (ctx) => {
      const dusk = ctx.createLinearGradient(0, 60, 0, 270);
      dusk.addColorStop(0, '#e68aa0'), dusk.addColorStop(1, '#f6cf94');
      ctx.fillStyle = dusk;
      ctx.fillRect(0, 0, 256, 384);
      disc(ctx, '#fff2c8', 192, 236, 32);
      ctx.fillStyle = '#4a6a92';
      ctx.fillRect(0, 262, 256, 122);
      for (let i = 0; i < 9; i++) stroke(ctx, '#f6cf94', 2.4, [[170 - i * 3, 272 + i * 12], [214 + i * 3, 272 + i * 12]]);
      fill(ctx, '#2c3448', [[206, 254], [250, 254], [244, 264], [212, 264]]), fill(ctx, '#fff0ea', [[228, 222], [228, 252], [246, 252]]);
      disc(ctx, '#7a3a22', 96, 212, 48, 56), fill(ctx, '#7a3a22', [[52, 220], [40, 318], [86, 300], [140, 250]]);
      disc(ctx, '#f0c8a4', 106, 220, 31, 39), fill(ctx, '#3f8a80', [[40, 384], [66, 296], [136, 292], [172, 384]]), fill(ctx, '#f0c8a4', [[92, 250], [120, 250], [126, 300], [86, 300]]);
      for (const x of [100, 126]) stroke(ctx, '#3a2018', 4, [[x - 8, 213], [x, 217], [x + 7, 212]]);
      disc(ctx, '#62aee0', 131, 230, 4, 7);
      disc(ctx, '#c0344c', 117, 242, 7, 4);
    },
  },
  quiz: {
    title: ['THE BIG BOOK', 'OF THINGS'], no: 'ANNUAL', price: '£1.20', ink: '#f6df6a', edge: '#1f4a3a', blurb: 'WHY? HOW? WHO SAYS?',
    draw: (ctx) => {
      ctx.fillStyle = '#3f8a62';
      ctx.fillRect(0, 0, 256, 384);
      for (const [x, y, colour] of [[18, 110, '#d9703c'], [134, 110, '#4a7ab0'], [18, 232, '#b04a7a'], [134, 232, '#d9b03c']] as const) ctx.fillStyle = colour, ctx.fillRect(x, y, 104, 110);
      // A volcano, a whale, a bone and a train.
      fill(ctx, '#5a3a2c', [[26, 214], [56, 148], [84, 148], [114, 214]]), fill(ctx, '#f6c84a', [[54, 150], [70, 118], [86, 150], [78, 176], [70, 156], [62, 178]]);
      disc(ctx, '#dfe9ee', 182, 170, 36, 19), fill(ctx, '#dfe9ee', [[212, 168], [232, 148], [230, 180]]), disc(ctx, '#1e2a3a', 158, 166, 3), stroke(ctx, '#dfe9ee', 4, [[176, 150], [172, 134], [162, 130]]), stroke(ctx, '#dfe9ee', 4, [[176, 150], [182, 132], [192, 130]]);
      stroke(ctx, '#f2ead4', 13, [[46, 310], [96, 266]]);
      for (const [x, y] of [[40, 304], [50, 318], [90, 258], [103, 272]] as const) disc(ctx, '#f2ead4', x, y, 10);
      ctx.fillStyle = '#2a2c34', ctx.fillRect(148, 284, 56, 24), ctx.fillRect(184, 262, 28, 46), ctx.fillRect(154, 266, 9, 20);
      for (const x of [158, 178, 200]) disc(ctx, '#8a2c24', x, 314, 9);
      disc(ctx, '#f2ead4', 158, 254, 9), disc(ctx, '#f2ead4', 172, 246, 11);
    },
  },
};
function comic(look: string): Group {
  const { title, no, price, ink, edge, draw, blurb } = COMICS[look] ?? COMICS.heron!;
  const front = picture(`comic-${look}`, 256, 384, (ctx) => {
    draw(ctx);
    title.forEach((line, i) => say(ctx, line, 128, title.length > 1 ? 29 + i * 38 : 48, i === title.length - 1 ? 44 : 30, ink, { wide: 232, edge }));
    ctx.fillStyle = '#f4efdf';
    ctx.fillRect(7, 348, no.length > 4 ? 60 : 42, 29);
    say(ctx, no.length > 4 ? no : `No. ${no}`, no.length > 4 ? 37 : 28, 356, 10, '#1d1b19', { font: SANS, wide: 54 }), say(ctx, price, no.length > 4 ? 37 : 28, 369, 11, '#1d1b19', { font: SANS });
    if (blurb) ctx.fillStyle = edge, ctx.fillRect(74, 352, 176, 22), say(ctx, blurb, 162, 364, 14, '#fff8e4', { wide: 166 });
    // Read, and read again.
    ctx.globalAlpha = 0.16;
    stroke(ctx, '#fff8e4', 2, [[0, 52], [44, 0]]), stroke(ctx, '#1d1b19', 2, [[3, 54], [47, 2]]), stroke(ctx, '#fff8e4', 2, [[222, 384], [256, 340]]);
    ctx.globalAlpha = 1;
    speckle(ctx, makeRng(no.length * 31 + title[0]!.length), 900, 0.1);
  });
  const parts = new Parts();
  const [w, l] = [0.17, 0.258];
  const pages = dull('#cfc4a6', 0.95);
  // Six sheets, folded over and not quite lying flat.
  for (let i = 0; i < 3; i++) parts.box([w - 0.003, 0.0008, l - 0.003], pages, [0.0008, 0.0006 + i * 0.0011, 0], [0, 0, 0.002 * i]);
  const sheet = new PlaneGeometry(w, l, pieces(10, 3), 1);
  const at = sheet.getAttribute('position');
  for (let i = 0; i < at.count; i++) at.setZ(i, ((at.getX(i) / w + 0.5) ** 2) * 0.0024);
  sheet.computeVertexNormals();
  parts.add(sheet, printed(front, 0.42), [0, 0.0037, 0], FLAT);
  parts.add(new CylinderGeometry(0.0019, 0.0019, l, pieces(8, 5)), dull(edge, 0.7), [-w / 2, 0.0019, 0], [Math.PI / 2, 0, 0]);
  return parts.build();
}

// Games in their boxes ------------------------------------------------------------------------------

const MAKERS: Readonly<Record<string, readonly [maker: string, line: string, colour: string]>> = {
  steeple: ['HOLLOW HILL', 'Every brick counts.', '#5b4a7a'],
  bramble: ['LANTERN JAW', 'Mind the thorns.', '#3f6a3c'],
  longway: ['HOLLOW HILL', 'It’s getting dark.', '#8a3f2c'],
  tideline: ['SALTMARSH SOFT', 'Be back before the tide.', '#2f6a7c'],
  attic: ['LANTERN JAW', 'There’s room for one more.', '#8a6a2c'],
};
/** With the game in it, or somebody else's game, or nothing. The box looks the same. */
function gameCase(look: string): Group {
  const { name, draw } = cartridgeArt(look);
  const [maker, line, colour] = MAKERS[look] ?? MAKERS.steeple!;
  const front = picture(`case-${look}`, 192, 256, (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 192, 256);
    ctx.save();
    ctx.beginPath(), ctx.rect(9, 50, 174, 168), ctx.clip();
    ctx.translate(0, 43);
    ctx.scale(0.88, 0.88);
    draw(ctx);
    ctx.restore();
    ctx.strokeStyle = '#f0e6cb';
    ctx.lineWidth = 3;
    ctx.strokeRect(9, 50, 174, 168);
    say(ctx, name, 96, 26, 34, '#f8eecf', { wide: 172, edge: 'rgba(0,0,0,.35)', font: SERIF });
    say(ctx, line, 96, 231, 13, '#f8eecf', { wide: 172, font: SERIF });
    say(ctx, maker, 96, 246, 9, '#f8eecf', { wide: 120, font: SANS });
    speckle(ctx, makeRng(name.length * 7), 500, 0.1);
  });
  const spine = picture(`case-${look}-spine`, 256, 32, (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 256, 32);
    say(ctx, name, 128, 17, 21, '#f8eecf', { wide: 236, font: SERIF });
  });
  const parts = new Parts();
  const [w, t, l] = [0.118, 0.026, 0.158];
  const shell = dull(colour, 0.6);
  parts.add(new RoundedBoxGeometry(w, t, l, pieces(2, 1), 0.0015), shell, [0, t / 2, 0]);
  parts.add(new PlaneGeometry(w - 0.002, l - 0.002), printed(front, 0.4), [0, t + 0.0002, 0], FLAT);
  const side = new PlaneGeometry(l - 0.002, t - 0.002);
  side.rotateY(-Math.PI / 2);
  parts.add(side, printed(spine, 0.45), [-w / 2 - 0.0002, t / 2, 0]);
  return parts.build();
}

// Box sets ------------------------------------------------------------------------------------------

type Series = { readonly title: readonly string[]; readonly line: string; readonly colour: string; readonly ink: string; readonly draw: (ctx: Ctx) => void };
/** 200 by 256. */
const SERIES: Readonly<Record<string, Series>> = {
  whelk: {
    title: ['INSPECTOR', 'WHELK'], line: 'Series one to nine', colour: '#2c3b40', ink: '#e6dcc0',
    draw: (ctx) => {
      const mist = ctx.createLinearGradient(0, 0, 0, 256);
      mist.addColorStop(0, '#2c3b40'), mist.addColorStop(0.6, '#7d8f8c'), mist.addColorStop(1, '#39484a');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, 200, 256);
      for (const [x, h] of [[14, 54], [40, 40], [156, 46], [178, 62]] as const) fill(ctx, '#4a5b5c', [[x - 13, 196], [x - 13, 196 - h], [x, 182 - h], [x + 13, 196 - h], [x + 13, 196]]);
      // Collar up, hat down. He's got a feeling about the harbourmaster.
      fill(ctx, '#1b2224', [[48, 256], [56, 186], [82, 166], [122, 166], [148, 186], [156, 256]]);
      fill(ctx, '#27312f', [[74, 176], [84, 142], [96, 176]]), fill(ctx, '#27312f', [[130, 176], [120, 142], [108, 176]]);
      disc(ctx, '#c49a7a', 102, 138, 21, 25), fill(ctx, '#b0846a', [[96, 140], [88, 150], [100, 151]]);
      fill(ctx, '#5b4a3c', [[88, 155], [102, 151], [118, 155], [114, 161], [102, 158], [90, 161]]);
      disc(ctx, '#151b1c', 102, 122, 40, 7), fill(ctx, '#151b1c', [[78, 120], [82, 92], [102, 98], [122, 92], [126, 120]]), ctx.fillRect(78, 112, 48, 5);
      for (const x of [94, 111]) disc(ctx, '#141414', x, 137, 2.4, 2);
      stroke(ctx, '#d9cfb0', 2, [[126, 150], [142, 144]]), disc(ctx, 'rgba(230,226,210,.4)', 150, 134, 9, 6), disc(ctx, 'rgba(230,226,210,.3)', 160, 120, 12, 7);
    },
  },
  patrol: {
    title: ['FATHOM', 'PATROL'], line: 'Every single episode', colour: '#e07b2f', ink: '#fbe7a0',
    draw: (ctx) => {
      const sea = ctx.createLinearGradient(0, 0, 0, 256);
      sea.addColorStop(0, '#3f9fb0'), sea.addColorStop(1, '#14304f');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, 200, 256);
      for (let i = 0; i < 5; i++) fill(ctx, 'rgba(190,236,230,.16)', [[20 + i * 40, 0], [44 + i * 40, 0], [6 + i * 44, 256], [-24 + i * 44, 256]]);
      fill(ctx, 'rgba(250,232,150,.5)', [[132, 150], [200, 112], [200, 196]]);
      disc(ctx, '#e07b2f', 88, 152, 56, 27), ctx.fillRect(66, 108, 34, 24), fill(ctx, '#b5581f', [[40, 150], [12, 130], [12, 178]]);
      for (const x of [62, 90, 118]) disc(ctx, '#f6ecc6', x, 150, 10), disc(ctx, '#1d3550', x, 150, 6.4);
      for (const [x, suit] of [[44, '#c9a23a'], [84, '#a3293a'], [124, '#4f8a5c'], [160, '#d6d2c4']] as const) {
        fill(ctx, suit, [[x - 13, 256], [x - 11, 222], [x + 11, 222], [x + 13, 256]]);
        disc(ctx, '#b58a3e', x, 212, 14), disc(ctx, '#173148', x, 212, 9), disc(ctx, '#e8c9a4', x, 213, 6);
        for (const side of [-2.4, 2.4]) disc(ctx, '#1a1512', x + side, 212, 1);
      }
      for (const [x, y, r] of [[176, 92, 5], [164, 76, 3.4], [184, 70, 4]] as const) disc(ctx, 'rgba(230,250,250,.6)', x, y, r);
    },
  },
  allotment: {
    title: ['ALLOTMENT', 'WARS'], line: 'The complete first spring', colour: '#5f8a3f', ink: '#fff3cd',
    draw: (ctx) => {
      ctx.fillStyle = '#bfe0e6', ctx.fillRect(0, 0, 200, 256);
      ctx.fillStyle = '#6f8f3e', ctx.fillRect(0, 150, 200, 106);
      for (let i = 0; i < 5; i++) fill(ctx, '#6a4a2e', [[18 + i * 38, 176], [36 + i * 38, 176], [30 + i * 46 - 20, 256], [0 + i * 46 - 20, 256]]);
      fill(ctx, '#8a5b3a', [[128, 156], [128, 112], [156, 92], [184, 112], [184, 156]]), fill(ctx, '#5c3a26', [[146, 156], [146, 124], [166, 124], [166, 156]]);
      // Two of them, one marrow, and neither letting go.
      disc(ctx, '#3f6f2c', 100, 178, 58, 17, -0.06), disc(ctx, '#7aa64c', 98, 173, 48, 6, -0.06);
      for (const [x, coat, hat, way] of [[44, '#a8452f', '#d8c48a', 1], [156, '#3f5f8a', '#4a4038', -1]] as const) {
        fill(ctx, coat, [[x - 18, 236], [x - 15, 172], [x + 15, 172], [x + 18, 236]]), stroke(ctx, coat, 9, [[x + way * 6, 182], [x + way * 26, 184]]);
        disc(ctx, '#e0a987', x, 156, 14, 16), disc(ctx, '#c24a36', x + way * 7, 160, 5, 4);
        disc(ctx, hat, x, 144, 21, 5), fill(ctx, hat, [[x - 12, 144], [x - 10, 130], [x + 10, 130], [x + 12, 144]]);
        stroke(ctx, '#33241c', 2.4, [[x + way * 1, 150], [x + way * 10, 154]]), disc(ctx, '#1a1512', x + way * 6, 155, 1.7);
      }
    },
  },
};
/** Too many discs, in a box of card that was never going to last. */
function boxSet(look: string): Group {
  const { title, line, colour, ink, draw } = SERIES[look] ?? SERIES.whelk!;
  const front = picture(`box-${look}`, 200, 256, (ctx) => {
    draw(ctx);
    title.forEach((word, i) => say(ctx, word, 100, 26 + i * 32, 36, ink, { wide: 186, edge: look === 'allotment' ? '#33501f' : 'rgba(0,0,0,.45)' }));
    say(ctx, line, 100, 246, 12, ink, { wide: 180, font: SERIF, slant: true, edge: 'rgba(0,0,0,.4)' });
    speckle(ctx, makeRng(title[0]!.length * 7), 500, 0.1);
  });
  const spine = picture(`box-${look}-spine`, 256, 72, (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 256, 72);
    say(ctx, title.join(' '), 128, 30, 30, ink, { wide: 236 });
    say(ctx, line, 128, 56, 14, ink, { wide: 220, font: SERIF, slant: true });
  });
  const parts = new Parts();
  const [w, t, l] = [0.14, 0.05, 0.18];
  parts.add(new RoundedBoxGeometry(w, t, l, pieces(2, 1), 0.0012), dull(colour, 0.7), [0, t / 2, 0]);
  parts.add(new PlaneGeometry(w - 0.002, l - 0.002), printed(front, 0.42), [0, t + 0.0002, 0], FLAT);
  const side = new PlaneGeometry(l - 0.002, t - 0.002);
  side.rotateY(-Math.PI / 2);
  parts.add(side, printed(spine, 0.45), [-w / 2 - 0.0002, t / 2, 0]);
  // The cases inside it, from the open end.
  const [dark, pale] = [dull('#1d1d20', 0.5), dull('#cfc8b8', 0.7)];
  parts.box([0.0008, t - 0.005, l - 0.005], dark, [w / 2, t / 2, 0]);
  for (let i = 0; i < 4; i++) parts.box([0.0012, 0.0072, l - 0.012], pale, [w / 2 + 0.0002, 0.0085 + i * 0.011, 0]);
  return parts.build();
}

// Posters -------------------------------------------------------------------------------------------

/** 256 by 360. */
const POSTERS: Readonly<Record<string, (ctx: Ctx) => void>> = {
  gull: (ctx) => {
    // Come to the seaside.
    const sky = ctx.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#5fa6b8'), sky.addColorStop(1, '#f0dfa8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#2f6f86', ctx.fillRect(0, 178, 256, 50);
    fill(ctx, '#e9d9a0', [[0, 226], [256, 210], [256, 300], [0, 300]]);
    for (let i = 0; i < 5; i++) fill(ctx, i % 2 ? '#f6efdc' : '#c0442f', [[136 + i * 18, 262], [154 + i * 18, 262], [180, 206]]);
    stroke(ctx, '#6a4a30', 4, [[180, 206], [180, 288]]);
    disc(ctx, '#f6f2e6', 84, 122, 34, 15, -0.2), fill(ctx, '#f6f2e6', [[80, 114], [30, 66], [104, 106]]), fill(ctx, '#aab4b6', [[90, 112], [150, 74], [110, 124]]), disc(ctx, '#f6f2e6', 118, 112, 12), fill(ctx, '#e8a13a', [[128, 109], [144, 114], [128, 118]]), disc(ctx, '#1f2428', 121, 109, 2.2);
    ctx.fillStyle = '#1f3c48', ctx.fillRect(0, 298, 256, 62);
    say(ctx, 'SKELTHWICK-ON-SEA', 128, 320, 25, '#f6e6b4', { wide: 236, font: SERIF }), say(ctx, 'It’s bracing', 128, 345, 15, '#f6e6b4', { font: SERIF });
  },
  ferry: (ctx) => {
    ctx.fillStyle = '#22303f';
    ctx.fillRect(0, 0, 256, 360);
    disc(ctx, '#d8c48c', 176, 118, 44);
    fill(ctx, '#0c1219', [[20, 232], [236, 232], [212, 268], [46, 268]]), ctx.fillRect(70, 196, 104, 38), ctx.fillRect(112, 160, 18, 38);
    for (let i = 0; i < 5; i++) ctx.fillStyle = '#e8be5c', ctx.fillRect(80 + i * 18, 208, 8, 8);
    for (let i = 0; i < 7; i++) stroke(ctx, '#3f5668', 3, [[14 + (i % 2) * 24, 276 + i * 9], [90 + (i % 3) * 50, 274 + i * 9]]);
    say(ctx, 'THE LAST FERRY', 128, 40, 34, '#e6dcb8', { wide: 232, font: SERIF }), say(ctx, 'NOBODY GETS OFF', 128, 344, 15, '#e6dcb8', { font: SANS });
  },
  moths: (ctx) => {
    ctx.fillStyle = '#e6dcc0';
    ctx.fillRect(0, 0, 256, 360);
    say(ctx, 'MOTHS OF THE BRITISH ISLES', 128, 24, 17, '#3c3226', { wide: 232, font: SERIF });
    for (let i = 0; i < 12; i++) {
      const [x, y] = [48 + (i % 3) * 80, 74 + Math.floor(i / 3) * 74];
      const [a, b] = ([['#8a6a42', '#5a4028'], ['#c9b06a', '#8a5a34'], ['#6f7a5c', '#3f4a34'], ['#b06a5a', '#4a2c2c'], ['#a8a49a', '#5c5a54'], ['#d9a84a', '#7a3f2a']] as const)[i % 6]!;
      for (const side of [-1, 1]) {
        fill(ctx, a, [[x, y - 8], [x + side * 29, y - 19 + (i % 2) * 5], [x + side * 24, y + 3], [x, y + 5]]), fill(ctx, b, [[x, y], [x + side * 19, y + 4], [x + side * 13, y + 18], [x, y + 11]]);
        disc(ctx, b, x + side * 17, y - 8, 4), disc(ctx, '#efe6cc', x + side * 17, y - 8, 1.6);
        stroke(ctx, '#3c3226', 1.2, [[x, y - 11], [x + side * 8, y - 21]]);
      }
      disc(ctx, '#3c3226', x, y, 3.2, 12);
      ctx.fillStyle = '#8a7c62', ctx.fillRect(x - 20, y + 27, 40, 2.4), ctx.fillRect(x - 13, y + 32, 26, 1.8);
    }
  },
  patrol: (ctx) => {
    const sea = ctx.createLinearGradient(0, 0, 0, 360);
    sea.addColorStop(0, '#2f8a96'), sea.addColorStop(1, '#081a28');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, 256, 360);
    for (let i = 0; i < 5; i++) fill(ctx, 'rgba(190,236,226,.1)', [[20 + i * 52, 0], [40 + i * 52, 0], [30 + i * 66, 360], [-30 + i * 66, 360]]);
    [['#c8702c', 128, 190, 1.5], ['#d9b03c', 62, 222, 1.1], ['#d8d6cc', 196, 222, 1.1], ['#a8323a', 34, 286, 1], ['#3f7ab0', 224, 288, 1], ['#4f6a3a', 128, 292, 1.15]].forEach(([suit, x, y, s]) => {
      const [cx, cy, k] = [x as number, y as number, s as number];
      stroke(ctx, suit as string, 17 * k, [[cx - 21 * k, cy + 48 * k], [cx - 6 * k, cy + 26 * k], [cx + 6 * k, cy + 26 * k], [cx + 21 * k, cy + 48 * k]]), fill(ctx, suit as string, [[cx - 15 * k, cy + 18 * k], [cx + 15 * k, cy + 18 * k], [cx + 14 * k, cy + 70 * k], [cx - 14 * k, cy + 70 * k]]);
      disc(ctx, '#c9973c', cx, cy, 24 * k), disc(ctx, '#7a5820', cx, cy + 1, 16 * k), disc(ctx, '#bfe6e2', cx, cy + 1, 12.5 * k), disc(ctx, '#f0faf4', cx - 4 * k, cy - 4 * k, 3.4 * k);
    });
    say(ctx, 'FATHOM PATROL', 128, 48, 46, '#f2a23a', { wide: 236, edge: '#0c2230' }), say(ctx, 'COLLECT THE CREW', 128, 88, 19, '#f4efdc', { wide: 200 });
    ctx.fillStyle = '#081a28', ctx.fillRect(0, 344, 256, 16);
  },
  fenlings: (ctx) => {
    ctx.fillStyle = '#e8d25a';
    ctx.fillRect(0, 0, 256, 360);
    burst(ctx, 128, 196, 300, 16, '#e8d25a', '#f0df7c');
    fill(ctx, '#5f8a4a', [[0, 300], [70, 280], [160, 296], [256, 276], [256, 360], [0, 360]]);
    const eyes = (x: number, y: number, r: number) => [-1, 1].forEach((side) => (disc(ctx, '#1c1917', x + side * r * 1.9, y, r), disc(ctx, '#ffffff', x + side * r * 1.9 - r * 0.3, y - r * 0.35, r * 0.34)));
    // The frog, the ember, the toadstool and the cross one.
    disc(ctx, '#5f9a4f', 86, 216, 50, 44), disc(ctx, '#5f9a4f', 62, 172, 17), disc(ctx, '#5f9a4f', 110, 172, 17), disc(ctx, '#dfe0a2', 86, 230, 32, 26), eyes(86, 170, 8), stroke(ctx, '#2a3a20', 4, [[64, 204], [86, 214], [108, 204]]);
    disc(ctx, '#c4512b', 184, 258, 30, 25), disc(ctx, '#c4512b', 190, 224, 24, 21), stroke(ctx, '#c4512b', 12, [[160, 262], [140, 272], [136, 244]]), disc(ctx, '#f4c84a', 136, 232, 9, 15), eyes(194, 222, 5);
    disc(ctx, '#e0d2b8', 60, 296, 22, 25), disc(ctx, '#9c2f5a', 60, 274, 38, 21), disc(ctx, '#efe3cf', 44, 268, 6, 4), disc(ctx, '#efe3cf', 74, 264, 7, 4), eyes(60, 299, 4);
    star(ctx, '#59383a', 198, 314, 36, 11, 0.74), disc(ctx, '#a62f35', 198, 314, 27), eyes(198, 312, 5), stroke(ctx, '#59383a', 4, [[182, 300], [194, 306]]), stroke(ctx, '#59383a', 4, [[214, 300], [202, 306]]);
    say(ctx, 'FENLINGS', 128, 52, 58, '#a62f35', { wide: 236, edge: '#fff8e0' }), say(ctx, 'They’re in there somewhere', 128, 98, 17, '#4a3520', { font: SERIF });
  },
  tour: (ctx) => {
    ctx.fillStyle = '#17141a';
    ctx.fillRect(0, 0, 256, 360);
    burst(ctx, 128, 176, 260, 11, '#17141a', '#2c2030');
    fill(ctx, '#e0562e', [[152, 62], [88, 190], [126, 190], [96, 296], [182, 158], [140, 158], [176, 62]]);
    say(ctx, 'WET', 78, 76, 62, '#f0e6cf', { lean: -0.12 }), say(ctx, 'MAGNETS', 128, 250, 56, '#f0e6cf', { wide: 228, lean: -0.05, edge: '#17141a' });
    ['GRIMSBY', 'HULL', 'GOOLE', 'GRIMSBY AGAIN'].forEach((town, i) => say(ctx, town, 128, 298 + i * 15, 12, '#c9a84a', { font: SANS }));
  },
  moon: (ctx) => {
    ctx.fillStyle = '#1b2233';
    ctx.fillRect(0, 0, 256, 360);
    disc(ctx, '#d6d1bf', 128, 176, 102);
    const rng = makeRng(99);
    ctx.save();
    ctx.beginPath(), ctx.arc(128, 176, 102, 0, 7), ctx.clip();
    for (const [x, y, rx, ry] of [[90, 130, 40, 30], [158, 120, 26, 20], [172, 168, 30, 24], [88, 196, 30, 34]] as const) disc(ctx, 'rgba(128,128,124,.55)', x, y, rx, ry, 0.3);
    for (let i = 0; i < 60; i++) {
      const [x, y, r] = [30 + rng() * 196, 78 + rng() * 196, 1.5 + rng() * 6];
      disc(ctx, 'rgba(112,110,104,.5)', x, y, r), disc(ctx, 'rgba(238,234,220,.6)', x + r * 0.25, y + r * 0.25, r * 0.72);
    }
    ctx.restore();
    say(ctx, 'THE MOON', 128, 34, 32, '#e6dfc4', { font: SERIF }), say(ctx, 'nearer than you’d think', 128, 312, 15, '#e6dfc4', { font: SERIF });
    ctx.strokeStyle = '#8f8a74', ctx.lineWidth = 2, ctx.strokeRect(10, 10, 236, 340);
  },
  circus: (ctx) => {
    burst(ctx, 128, 200, 320, 12, '#e6d9b4', '#c9473a');
    disc(ctx, '#e6d9b4', 128, 202, 88);
    fill(ctx, '#35548a', [[62, 246], [194, 246], [182, 284], [74, 284]]), ctx.fillStyle = '#e0b04a', ctx.fillRect(60, 240, 136, 9);
    disc(ctx, '#6b4a34', 128, 200, 32, 40), disc(ctx, '#6b4a34', 128, 150, 24, 22), disc(ctx, '#6b4a34', 109, 134, 8), disc(ctx, '#6b4a34', 147, 134, 8), disc(ctx, '#c9a47c', 128, 158, 12, 9), disc(ctx, '#1e1815', 128, 153, 4.5, 3.4);
    for (const x of [119, 137]) disc(ctx, '#1e1815', x, 146, 2.6);
    fill(ctx, '#c9473a', [[116, 132], [140, 132], [128, 98]]), disc(ctx, '#e0b04a', 128, 97, 5);
    for (const [x, colour] of [[78, '#35548a'], [178, '#4c8a52'], [128, '#e0b04a']] as const) disc(ctx, colour, x, x === 128 ? 72 : 104, 11);
    stroke(ctx, '#6b4a34', 15, [[104, 186], [82, 160], [80, 128]]), stroke(ctx, '#6b4a34', 15, [[152, 186], [174, 160], [176, 128]]);
    ctx.fillStyle = '#1f2c48', ctx.fillRect(0, 0, 256, 52), ctx.fillRect(0, 304, 256, 56);
    say(ctx, 'PEGG & DAUGHTERS', 128, 28, 27, '#f0dca0', { wide: 236, font: SERIF }), say(ctx, 'CIRCUS', 128, 333, 42, '#f0dca0', { wide: 220, font: SERIF });
  },
};
const posterPicture = (look: string) =>
  picture(`poster-${look}`, 256, 360, (ctx) => {
    (POSTERS[look] ?? POSTERS.gull!)(ctx);
    ctx.globalAlpha = 0.1;
    for (const y of [92, 181, 268]) ctx.fillStyle = '#ffffff', ctx.fillRect(0, y, 256, 1.6), ctx.fillStyle = '#000000', ctx.fillRect(0, y + 1.6, 256, 1.6);
    ctx.globalAlpha = 1;
    speckle(ctx, makeRng(look.length * 17), 1200, 0.08);
  });
const POSTER = [0.47, 0.66] as const;
/** Rolled up, with a band round it, and a bit of the picture showing. */
function poster(look: string): Group {
  const parts = new Parts();
  const outside = new CylinderGeometry(0.0235, 0.0235, POSTER[0], pieces(26, 9), 1, true);
  const uv = outside.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), 0.02 + uv.getX(i) * 0.22);
  parts.add(outside, printed(posterPicture(look), 0.5), [0, 0.0235, 0], [Math.PI / 2, 0, 0]);
  const paper = dull('#d9d2be', 0.9);
  paper.side = 2;
  for (const r of [0.0228, 0.0188, 0.0148]) parts.add(new CylinderGeometry(r, r, POSTER[0] - 0.002, pieces(22, 8), 1, true), paper, [0.0235 - r - 0.0004 > 0 ? 0.0004 : 0, 0.0235, 0], [Math.PI / 2, 0, 0]);
  parts.add(new CylinderGeometry(0.0241, 0.0241, 0.005, pieces(26, 9), 1, true), dull('#a8402f', 0.6), [0, 0.0235, 0.03], [Math.PI / 2, 0, 0]);
  return parts.build();
}
/** Up on a wall, with a drawing pin in each corner. Flat on its back here, like anything else that hangs. */
function posterUp(look: string): Group {
  const parts = new Parts();
  const [w, l] = POSTER;
  const sheet = new BoxGeometry(w, 0.0012, l);
  parts.add(sheet, dull('#d9d2be', 0.9), [0, 0.0008, 0]);
  parts.add(new PlaneGeometry(w, l), printed(posterPicture(look), 0.55), [0, 0.0018, 0], FLAT);
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.add(new CylinderGeometry(0.0042, 0.0052, 0.0028, pieces(12, 6)), shiny('#b08f45', 0.3, 0.8, 0.8), [x * (w / 2 - 0.014), 0.003, z * (l / 2 - 0.014)]);
  return parts.build();
}

// What there is to find ------------------------------------------------------------------------------

/** A stapled booklet about the size of your hand. It's been looked at a lot. */
function setGuide(look: string): Group {
  const sea = look !== 'fenlings';
  const front = picture(`guide-${look}`, 192, 256, (ctx) => {
    ctx.save();
    ctx.scale(0.75, 0.711);
    POSTERS[sea ? 'patrol' : 'fenlings']!(ctx);
    ctx.restore();
    ctx.fillStyle = sea ? '#c8702c' : '#5f8a4a';
    ctx.fillRect(0, 210, 192, 46);
    say(ctx, sea ? 'CATALOGUE' : 'SPOTTER’S GUIDE', 96, 225, 22, '#f8eed2', { wide: 176 });
    say(ctx, 'Have you got them all?', 96, 245, 11, '#f8eed2', { font: SERIF });
    // A mug's been on it.
    ctx.strokeStyle = 'rgba(92,58,26,.35)';
    ctx.lineWidth = 4;
    ctx.beginPath(), ctx.arc(140, 158, 31, 0.4, 5.6), ctx.stroke();
    ctx.globalAlpha = 0.25;
    stroke(ctx, '#fff8e4', 2, [[150, 0], [192, 38]]), stroke(ctx, '#1d1b19', 2, [[147, 0], [192, 41]]);
    ctx.globalAlpha = 1;
    speckle(ctx, makeRng(5), 900, 0.2);
  });
  const parts = new Parts();
  const [w, l] = [0.105, 0.148];
  for (let i = 0; i < 3; i++) parts.box([w - 0.002, 0.0009, l - 0.002], dull('#cfc4a6', 0.95), [0.0005, 0.0006 + i * 0.0011, 0], [0, i * 0.008, 0.003 * i]);
  parts.add(new PlaneGeometry(w, l), printed(front, 0.6), [0, 0.0044, 0], FLAT);
  return parts.build();
}

export const PAPER_MODELS = { comic, gameCase, boxSet, poster, posterUp, setGuide };
