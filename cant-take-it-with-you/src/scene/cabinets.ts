/** Furniture that opens, from offices, garages and works. */
import { CircleGeometry, CylinderGeometry, Group, MeshStandardMaterial, PlaneGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { alight, dull, Parts, pieces, shiny, tube } from '../art/build';
import { burst, disc, fill, SANS, say, SERIF, stroke } from '../art/draw';
import { picture } from '../art/ornaments';
import { plank, wood } from '../art/surfaces';
import { type Bay, bay, BAY_WIDE, D, door, FRONT, H, lid, shelfBay, type Unit } from './bays';

const enamel = (colour: string) => shiny(colour, 0.34, 0.15, 0.55);
const steel = () => shiny('#a3a29b', 0.3, 0.85, 0.9);

/** Steel, with a lid, and a handle that folds down flat when something's put on top. */
export function toolbox(look = 'red'): Unit {
  const skin = enamel(look === 'blue' ? '#2f5a86' : '#a8332a');
  const tray = dull(look === 'blue' ? '#274766' : '#7d2a24', 0.8);
  const metal = steel();
  const [width, depth, height] = [BAY_WIDE + 0.006, 0.52, 0.31];
  const edge = height - 0.055;
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) {
    parts.box([0.012, edge, depth], skin, [side * (width / 2 - 0.006), edge / 2, depth / 2]).box([width, edge, 0.012], skin, [0, edge / 2, side > 0 ? depth - 0.006 : 0.006]);
    // Folded corners, and a couple of ribs pressed into the front.
    for (const z of [0.008, depth - 0.008]) parts.box([0.02, edge - 0.02, 0.02], skin, [side * (width / 2 - 0.008), edge / 2, z]);
    parts.add(new RoundedBoxGeometry(0.05, 0.07, 0.014, pieces(2, 1), 0.005), metal, [side * 0.21, edge - 0.02, depth + 0.006]).box([0.03, 0.012, 0.022], metal, [side * 0.21, edge - 0.03, depth + 0.012]);
  }
  for (const y of [0.05, 0.105]) parts.box([width - 0.14, 0.014, 0.006], skin, [0, y, depth + 0.002]);
  parts.box([width, 0.012, depth], skin, [0, 0.006, depth / 2]);
  const plate = picture(`toolbox-${look}`, 192, 56, (ctx) => {
    ctx.fillStyle = '#1f2022', ctx.fillRect(0, 0, 192, 56);
    ctx.fillStyle = '#e0b83c', ctx.fillRect(0, 0, 192, 5), ctx.fillRect(0, 51, 192, 5);
    say(ctx, 'GRIPWELL', 96, 29, 32, '#e6e0d0', { slant: true, wide: 170 });
  });
  parts.add(new PlaneGeometry(0.19, 0.055), new MeshStandardMaterial({ map: plate, roughness: 0.45 }), [0, 0.168, depth + 0.0012]);
  group.add(parts.build());
  const bays = [bay({ floor: edge - H - 0.012, shut: depth / 2, travel: 0, lining: tray, hidden: true, rim: { side: 0.03, front: 0.01, up: H + 0.015 } })];
  group.add(bays[0]!.group);
  const leaves = [
    lid(group, edge, 0.01, (top) => {
      const mid = depth / 2;
      top.box([width + 0.006, 0.03, depth + 0.006], skin, [0, edge + 0.015, mid]).add(new RoundedBoxGeometry(width - 0.03, 0.036, depth - 0.08, pieces(2, 1), 0.014), skin, [0, edge + 0.037, mid]);
      for (const side of [-1, 1]) top.box([0.03, 0.016, 0.026], metal, [side * 0.1, height - 0.002, mid]);
      top.add(tube([[-0.1, height + 0.002, mid], [-0.095, height + 0.022, mid], [-0.07, height + 0.026, mid], [0.07, height + 0.026, mid], [0.095, height + 0.022, mid], [0.1, height + 0.002, mid]], 0.006, 30, 7), metal).add(new CylinderGeometry(0.011, 0.011, 0.13, pieces(12, 6)), dull('#1f1f20', 0.7), [0, height + 0.026, mid], [0, 0, Math.PI / 2]);
    }),
  ];
  return { group, bays, leaves, width, height: height + 0.03, depth, words: '' };
}

/** On wheels, with a mat on top for whatever's being mended. */
export function toolChest(look = 'red'): Unit {
  const skin = enamel(look === 'black' ? '#2a2b2e' : '#b0342a');
  const front = enamel(look === 'black' ? '#36383c' : '#b93a2f');
  const metal = steel();
  const black = dull('#1f1f20', 0.85);
  const liner = dull('#4a4b4d', 1);
  const [width, depth, height] = [0.72, D + 0.045, 0.92];
  const base = 0.13;
  const body = height - 0.03;
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) {
    parts.box([0.02, body - base, depth], skin, [side * (width / 2 - 0.01), base + (body - base) / 2, depth / 2]);
    for (const z of [0.07, depth - 0.07]) parts.add(new CylinderGeometry(0.05, 0.05, 0.03, pieces(20, 9)), black, [side * (width / 2 - 0.07), 0.05, z], [0, 0, Math.PI / 2]).box([0.05, 0.05, 0.06], metal, [side * (width / 2 - 0.07), 0.105, z]);
  }
  parts.box([width, body - base, 0.01], skin, [0, base + (body - base) / 2, 0.005]).box([width, 0.02, depth], skin, [0, base + 0.01, depth / 2]).box([width, 0.03, depth], skin, [0, body - 0.015, depth / 2]);
  // A rim round the top, so that nothing rolls off it.
  for (const side of [-1, 1]) parts.box([0.016, 0.03, depth], skin, [side * (width / 2 - 0.008), body + 0.015, depth / 2]).box([width, 0.03, 0.016], skin, [0, body + 0.015, side > 0 ? depth - 0.008 : 0.008]);
  parts.box([width - 0.034, 0.006, depth - 0.034], black, [0, body + 0.003, depth / 2]);
  // Something to push it by.
  parts.add(tube([[width / 2, body - 0.06, 0.1], [width / 2 + 0.035, body - 0.06, 0.1], [width / 2 + 0.035, body - 0.06, depth - 0.1], [width / 2, body - 0.06, depth - 0.1]], 0.01, 24, 8), metal);
  group.add(parts.build());
  const pitch = (body - 0.03 - base - 0.024) / 3;
  const bays = Array.from({ length: 3 }, (_, i): Bay => {
    const from = base + 0.022 + (2 - i) * pitch;
    return bay({
      floor: from + 0.014,
      shut: depth - FRONT - D / 2 + 0.002,
      lining: liner,
      sides: metal,
      face: { y: from + pitch / 2, wide: width, tall: pitch },
      more: (each) => {
        each.box([width - 0.046, pitch - 0.008, FRONT], front, [0, from + pitch / 2, D / 2 + FRONT / 2]);
        each.box([width - 0.07, 0.016, 0.018], metal, [0, from + pitch - 0.022, D / 2 + FRONT + 0.007]).box([width - 0.07, 0.006, 0.012], black, [0, from + pitch - 0.032, D / 2 + FRONT + 0.004]);
      },
    });
  });
  for (const { group: drawer } of bays) group.add(drawer);
  return { group, bays, leaves: [], width, height, depth, words: 'Tap a drawer' };
}

/** A card in a holder, with what's meant to be in there. */
const label = (key: string, words: string) =>
  new MeshStandardMaterial({
    roughness: 0.8,
    map: picture(key, 96, 48, (ctx) => {
      ctx.fillStyle = '#e4dcc4', ctx.fillRect(0, 0, 96, 48);
      say(ctx, words, 48, 25, 19, '#3a3430', { font: SERIF, slant: true, wide: 84 });
    }),
  });

export function filingCabinet(look = 'green'): Unit {
  const skin = shiny(look === 'grey' ? '#85888a' : '#56654f', 0.5, 0.1, 0.35);
  const metal = steel();
  const liner = dull('#77786f', 1);
  const [width, depth, height] = [0.71, D + 0.05, 0.98];
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) parts.box([0.018, height - 0.02, depth], skin, [side * (width / 2 - 0.009), (height - 0.02) / 2 + 0.02, depth / 2]);
  parts.box([width, 0.02, depth], skin, [0, height - 0.01, depth / 2]).box([width, height - 0.03, 0.01], skin, [0, height / 2, 0.005]).box([width - 0.03, 0.06, depth - 0.03], dull('#1f1f1e', 1), [0, 0.03, depth / 2 - 0.012]);
  group.add(parts.build());
  const pitch = (height - 0.03 - 0.065) / 3;
  const names = look === 'grey' ? ['Invoices', 'Urgent', 'Biscuits'] : ['A – K', 'L – Z', 'Misc.'];
  const bays = Array.from({ length: 3 }, (_, i): Bay => {
    const from = 0.065 + (2 - i) * pitch;
    return bay({
      floor: from + 0.016,
      shut: depth - FRONT - D / 2 + 0.002,
      lining: liner,
      sides: skin,
      face: { y: from + pitch / 2, wide: width, tall: pitch },
      more: (each) => {
        const z = D / 2 + FRONT;
        each.box([width - 0.042, pitch - 0.01, FRONT], skin, [0, from + pitch / 2, z - FRONT / 2]);
        for (const y of [from + 0.022, from + pitch - 0.026]) each.box([width - 0.09, 0.005, 0.004], skin, [0, y, z + 0.001]);
        each.add(new RoundedBoxGeometry(0.14, 0.024, 0.024, pieces(2, 1), 0.008), metal, [0, from + pitch * 0.45, z + 0.014]).box([0.118, 0.056, 0.004], metal, [0, from + pitch * 0.73, z + 0.002]);
        each.add(new PlaneGeometry(0.104, 0.044), label(`file-${look}-${i}`, names[i]!), [0, from + pitch * 0.73, z + 0.0046]);
      },
    });
  });
  for (const { group: drawer } of bays) group.add(drawer);
  return { group, bays, leaves: [], width, height, depth, words: 'Tap a drawer' };
}

/** Drawers down the right, and room for your knees on the left. */
export function desk(look = 'teak'): Unit {
  const metalled = look === 'grey';
  const board = wood('teak');
  const skin = metalled ? shiny('#8d9190', 0.5, 0.1, 0.35) : board;
  const top = metalled ? dull('#5d6b62', 0.6) : board;
  const metal = steel();
  const liner = dull(metalled ? '#77786f' : '#a98a5e', 1);
  const [width, depth, height] = [1.44, 0.68, 0.74];
  const [bank, from] = [0.692, metalled ? 0.05 : 0.14];
  const x = (width - bank) / 2;
  const under = height - 0.032;
  const group = new Group();
  const parts = new Parts();
  const slab = (size: [number, number, number], at: [number, number, number]) => (metalled ? void parts.box(size, skin, at) : plank(parts, size, skin, at));
  if (metalled) parts.add(new RoundedBoxGeometry(width, 0.032, depth, pieces(2, 1), 0.008), top, [0, height - 0.016, depth / 2]).box([width + 0.004, 0.012, depth + 0.004], metal, [0, height - 0.018, depth / 2]);
  else plank(parts, [width, 0.032, depth], top, [0, height - 0.016, depth / 2]);
  for (const side of [-1, 1]) slab([0.018, under - from, depth - 0.04], [x + side * (bank / 2 - 0.009), from + (under - from) / 2, depth / 2]);
  slab([bank, 0.018, depth - 0.04], [x, from + 0.009, depth / 2]);
  slab([bank, under - from, 0.012], [x, from + (under - from) / 2, 0.026]);
  // A panel across the back, so that nobody had to look at anybody's legs.
  slab([width - bank - 0.02, 0.36, 0.014], [-bank / 2, under - 0.2, 0.05]);
  if (metalled) {
    slab([0.03, under, depth - 0.06], [-width / 2 + 0.03, under / 2, depth / 2]);
    parts.box([bank - 0.03, 0.05, depth - 0.1], dull('#1f1f1e', 1), [x, 0.025, depth / 2 - 0.01]);
  } else {
    for (const z of [0.07, depth - 0.07]) {
      for (const leg of [-width / 2 + 0.06, x - bank / 2 + 0.05, x + bank / 2 - 0.05]) {
        const long = leg < -0.4 ? under : from;
        parts.add(new CylinderGeometry(0.02, 0.013, long, pieces(14, 7)), board, [leg, long / 2, z]);
      }
    }
    plank(parts, [0.03, 0.05, depth - 0.18], board, [-width / 2 + 0.06, under - 0.03, depth / 2]);
  }
  group.add(parts.build());
  const pitch = (under - from - 0.026) / 2;
  const front = depth - 0.022;
  const bays = Array.from({ length: 2 }, (_, i): Bay => {
    const low = from + 0.02 + (1 - i) * pitch;
    return bay({
      x,
      floor: low + 0.014,
      shut: front - FRONT - D / 2 + 0.002,
      lining: liner,
      face: { y: low + pitch / 2, wide: bank, tall: pitch },
      more: (each) => {
        const z = D / 2 + FRONT;
        if (metalled) each.box([bank - 0.042, pitch - 0.008, FRONT], skin, [0, low + pitch / 2, z - FRONT / 2]).add(new RoundedBoxGeometry(0.15, 0.02, 0.022, pieces(2, 1), 0.007), metal, [0, low + pitch * 0.72, z + 0.012]);
        else {
          plank(each, [bank - 0.042, pitch - 0.008, FRONT], board, [0, low + pitch / 2, z - FRONT / 2]);
          // A lip cut along the top of it, to pull it by.
          each.box([0.2, 0.014, 0.002], dull('#1d130c', 1), [0, low + pitch - 0.022, z + 0.0006]);
          plank(each, [0.2, 0.01, 0.014], wood('walnut'), [0, low + pitch - 0.034, z + 0.006]);
        }
      },
    });
  });
  for (const { group: drawer } of bays) group.add(drawer);
  return { group, bays, leaves: [], width, height, depth, words: 'Tap a drawer' };
}

const DRINKS = ['#e0503a', '#e8a63a', '#5aa04a', '#7a4a9a', '#3a7ab0'];
/** The front of a vending machine, 256 by 416, less the slot and the flap. */
const VENDS: Readonly<Record<string, { readonly skin: string; readonly draw: (ctx: CanvasRenderingContext2D) => void }>> = {
  zip: {
    skin: '#2f5f8a',
    draw: (ctx) => {
      ctx.fillStyle = '#2a6aa0', ctx.fillRect(0, 0, 256, 416);
      burst(ctx, 110, 250, 300, 15, '#3a80b8', '#2a6aa0');
      // A can, going like a rocket, with the fizz coming out of it.
      for (let i = 0; i < 26; i++) disc(ctx, 'rgba(240,248,250,.85)', 60 + Math.sin(i * 1.7) * (16 + i) - i * 0.6, 322 + i * 3.4, 4 + ((i * 7) % 9));
      ctx.save(), ctx.translate(118, 236), ctx.rotate(0.32);
      ctx.fillStyle = '#c9d2d4', ctx.fillRect(-44, -84, 88, 168), disc(ctx, '#e2e8ea', 0, -84, 44, 12), disc(ctx, '#aab4b8', 0, 84, 44, 12);
      ctx.fillStyle = '#e8b53a', ctx.fillRect(-44, -66, 88, 132);
      fill(ctx, '#d8452f', [[-44, 30], [44, -30], [44, 14], [-44, 66]]);
      say(ctx, 'ZIPP', 0, -14, 42, '#d8452f', { edge: '#fdf4d8', slant: true, lean: -0.3, wide: 82 });
      ctx.fillStyle = 'rgba(255,255,255,.28)', ctx.fillRect(-36, -80, 10, 158), ctx.restore();
      say(ctx, 'ZIPP', 112, 66, 88, '#f6d24a', { edge: '#16324e', slant: true, lean: -0.09, wide: 190 });
      say(ctx, 'GETS UP YOUR NOSE', 112, 122, 18, '#f4f0e0', { font: SANS, slant: true, wide: 190 });
    },
  },
  crisps: {
    skin: '#8a3a2c',
    draw: (ctx) => {
      ctx.fillStyle = '#c04a32', ctx.fillRect(0, 0, 256, 416);
      ctx.fillStyle = '#ecc457', ctx.beginPath(), ctx.arc(108, 236, 92, 0, 7), ctx.fill();
      // A potato, delighted about what's going to happen to it.
      disc(ctx, '#8f6236', 108, 246, 56, 70, 0.14), disc(ctx, '#b98a50', 104, 242, 53, 67, 0.14);
      for (const [x, y] of [[76, 210], [132, 288], [84, 286], [134, 200]] as const) disc(ctx, '#8f6236', x, y, 4, 3);
      for (const x of [88, 120]) disc(ctx, '#fff8e6', x, 230, 12, 15), disc(ctx, '#2a1c14', x + 3, 232, 6, 8), disc(ctx, '#fff', x + 5, 229, 2);
      fill(ctx, '#5a1f18', Array.from({ length: 14 }, (_, i) => [104 + Math.cos((i / 13) * Math.PI) * 30, 256 + Math.sin((i / 13) * Math.PI) * 24] as const)), disc(ctx, '#e0705a', 104, 273, 13, 6);
      for (const side of [-1, 1]) stroke(ctx, '#8f6236', 9, [[104 + side * 50, 250], [104 + side * 78, 216], [104 + side * 84, 190]]), disc(ctx, '#f6e6b4', 104 + side * 86, 180, 17, 12, side * 0.5);
      say(ctx, 'CRUNCHY’S', 112, 60, 56, '#fff4d8', { edge: '#4a1a14', lean: -0.06, wide: 204 });
      say(ctx, 'CRISPS & SUCH', 112, 110, 20, '#4a1a14', { font: SANS, wide: 190 });
    },
  },
};
/** The whole front of it opens, for whoever used to fill it. */
export function vendingMachine(look = 'zip'): Unit {
  const { skin: tone, draw } = VENDS[look] ?? VENDS.zip!;
  const skin = enamel(tone);
  const metal = steel();
  const black = dull('#1c1c1e', 0.7);
  const lining = dull('#b9bdba', 0.6);
  const [width, depth, height] = [0.92, 0.72, 1.74];
  const body = depth - 0.07;
  const group = new Group();
  const parts = new Parts();
  for (const side of [-1, 1]) parts.box([0.04, height - 0.05, body], skin, [side * (width / 2 - 0.02), 0.05 + (height - 0.05) / 2, body / 2]);
  parts.box([width, 0.05, body], skin, [0, height - 0.025, body / 2]).box([width, 0.1, body], skin, [0, 0.1, body / 2]).box([width - 0.02, height - 0.06, 0.02], lining, [0, height / 2, 0.012]).box([width - 0.08, 0.05, body - 0.08], black, [0, 0.025, body / 2]);
  // The works, down the side of the shelves.
  for (const side of [-1, 1]) parts.box([(width - 0.08 - BAY_WIDE) / 2, height - 0.2, body - 0.06], metal, [side * (BAY_WIDE / 2 + (width - 0.08 - BAY_WIDE) / 4), height / 2 + 0.05, body / 2]);
  group.add(parts.build());
  const shut = body - D / 2 - 0.02;
  const bays = [1.32, 0.97, 0.62, 0.27].map((floor) => shelfBay({ floor, shut }, lining));
  for (const { group: shelf } of bays) group.add(shelf);

  const art = picture(`vending-${look}`, 256, 416, (ctx) => {
    draw(ctx);
    // Buttons down the right, with what you'd have been given.
    ctx.fillStyle = '#1c1c20', ctx.fillRect(214, 0, 42, 416);
    DRINKS.forEach((colour, i) => {
      ctx.fillStyle = colour, ctx.fillRect(219, 84 + i * 42, 32, 26);
      say(ctx, `${i + 1}`, 235, 98 + i * 42, 16, '#fff6e0', { font: SANS });
    });
    say(ctx, 'COINS', 235, 318, 10, '#d8d4c8', { font: SANS }), say(ctx, 'NO', 235, 34, 13, '#e0503a', { font: SANS }), say(ctx, 'CHANGE', 235, 48, 9, '#e0503a', { font: SANS });
  });
  const face = new MeshStandardMaterial({ map: art, roughness: 0.3 });
  const z = body + 0.06;
  const leaves = [
    door(group, 1, width / 2 - 0.004, body, (leaf) => {
      leaf.box([width - 0.004, height - 0.08, 0.058], skin, [0, 0.07 + (height - 0.08) / 2, body + 0.03]);
      leaf.add(new PlaneGeometry(0.8, 1.3), face, [0, 1.04, z + 0.0015]);
      for (const side of [-1, 1]) leaf.box([0.016, 1.33, 0.014], metal, [side * 0.408, 1.04, z + 0.003]).box([0.832, 0.016, 0.014], metal, [0, 1.04 + side * 0.658, z + 0.003]);
      leaf.box([0.05, 0.008, 0.006], metal, [0.334, 0.66, z + 0.004]).box([0.034, 0.004, 0.008], black, [0.334, 0.66, z + 0.0045]);
      leaf.add(new CircleGeometry(0.014, pieces(16, 8)), metal, [0.334, 0.6, z + 0.003]);
      // Where it came out, if it did.
      leaf.box([0.42, 0.15, 0.012], metal, [-0.06, 0.25, z + 0.001]).box([0.38, 0.11, 0.004], black, [-0.06, 0.25, z + 0.0085]).box([0.36, 0.06, 0.004], metal, [-0.06, 0.272, z + 0.012]);
      leaf.add(new CylinderGeometry(0.016, 0.016, 0.02, pieces(14, 7)), metal, [-width / 2 + 0.03, 1.0, z + 0.004], [Math.PI / 2, 0, 0]);
    }, false),
  ];
  const lights = (on: boolean) => {
    if (on) alight(face, '#ffffff', 0.85), (face.emissiveMap = art);
    else face.emissiveIntensity = 0;
    face.needsUpdate = true;
  };
  return { group, bays, leaves, width, height, depth, words: 'Tap a shelf', lights };
}
