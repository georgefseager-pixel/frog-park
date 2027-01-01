import { CanvasTexture, MathUtils, RepeatWrapping, type Texture } from 'three';
import { paint, single, soft, speckle, tiled, type Ctx } from '../art/paint';
import { between, makeRng } from '../rng';

/** Bare floorboards running away from the window. Returns colour and height. */
export function floorboards(): { map: Texture; bump: Texture } {
  const rng = makeRng(11);
  const size = 1024;
  const boards = 8;
  const boardWidth = size / boards;
  const layout = Array.from({ length: boards }, () => ({
    joint: rng() * size,
    tones: [between(rng, -9, 9), between(rng, -9, 9)] as const,
  }));

  const map = paint(size, size, (ctx) => {
    layout.forEach(({ joint, tones }, i) => {
      const x = i * boardWidth;
      // One joint per copy, wrapping round so the tile repeats cleanly.
      for (const [tone, from, to] of [
        [tones[0], 0, joint],
        [tones[1], joint, size],
      ] as const) {
        ctx.fillStyle = `rgb(${128 + tone}, ${97 + tone * 0.85}, ${68 + tone * 0.7})`;
        ctx.fillRect(x, from, boardWidth, to - from);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, boardWidth, size);
      ctx.clip();
      for (let g = 0; g < 34; g++) {
        const gx = x + rng() * boardWidth;
        const sway = between(rng, 2, 7);
        const phase = rng() * Math.PI * 2;
        ctx.strokeStyle = rng() < 0.75 ? `rgba(58,36,20,${between(rng, 0.05, 0.22)})` : 'rgba(214,176,128,0.09)';
        ctx.lineWidth = between(rng, 0.6, 2.6);
        ctx.beginPath();
        for (let y = 0; y <= size; y += 32) ctx.lineTo(gx + Math.sin((y / size) * Math.PI * 2 + phase) * sway, y);
        ctx.stroke();
      }
      if (rng() < 0.7) {
        const kx = x + between(rng, 0.25, 0.75) * boardWidth;
        const ky = rng() * size;
        for (let ring = 5; ring > 0; ring--) {
          ctx.fillStyle = `rgba(52,30,16,${0.12 + (5 - ring) * 0.07})`;
          ctx.beginPath();
          ctx.ellipse(kx, ky, ring * 2.4, ring * 4.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(24,15,9,0.88)';
      ctx.fillRect(x, 0, 3.5, size);
      ctx.fillRect(x, joint, boardWidth, 3);
      ctx.fillStyle = 'rgba(30,20,14,0.8)';
      for (const nail of [0.22, 0.78]) {
        ctx.beginPath();
        ctx.arc(x + boardWidth * nail, (joint + 14) % size, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    speckle(ctx, rng, 9000, 0.1);
  });

  const bump = paint(size, size, (ctx) => {
    layout.forEach(({ joint }, i) => {
      const x = i * boardWidth;
      const across = ctx.createLinearGradient(x, 0, x + boardWidth, 0);
      across.addColorStop(0, '#8a8a8a');
      across.addColorStop(0.5, '#c4c4c4');
      across.addColorStop(1, '#8a8a8a');
      ctx.fillStyle = across;
      ctx.fillRect(x, 0, boardWidth, size);
      ctx.fillStyle = '#000';
      ctx.fillRect(x, 0, 4, size);
      ctx.fillRect(x, joint, boardWidth, 4);
    });
  });

  return { map: tiled(map, [1.2, 2.4]), bump: tiled(bump, [1.2, 2.4], false) };
}

/** Old wallpaper: a faded sprig on a narrow stripe. */
export function wallpaper(): Texture {
  const rng = makeRng(23);
  const size = 512;
  const canvas = paint(size, size, (ctx) => {
    ctx.fillStyle = '#b4b39c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(232,226,200,0.26)';
      ctx.fillRect(i * 128 + 48, 0, 32, size);
      ctx.fillStyle = 'rgba(104,112,90,0.32)';
      ctx.fillRect(i * 128 + 46, 0, 2, size);
      ctx.fillRect(i * 128 + 80, 0, 2, size);
    }
    const sprig = (x: number, y: number, flip: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip, 1);
      ctx.strokeStyle = 'rgba(92,104,78,0.75)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-4, 34);
      ctx.quadraticCurveTo(8, 8, 0, -26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(98,112,84,0.68)';
      for (const [lx, ly, turn] of [
        [10, 14, 0.7],
        [-6, 4, -0.8],
        [11, -8, 0.6],
      ] as const) {
        ctx.beginPath();
        ctx.ellipse(lx, ly, 11, 4.6, turn - Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(158,108,88,0.72)';
      for (let petal = 0; petal < 5; petal++) {
        const angle = (petal / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * 7, -32 + Math.sin(angle) * 7, 5.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(206,178,116,0.9)';
      ctx.beginPath();
      ctx.arc(0, -32, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 2; row++) sprig(col * 128, row * 256 + (col % 2 ? 192 : 64), col % 2 ? -1 : 1);
    }
    // The first column sits on the seam, so draw its other half on the far edge.
    for (let row = 0; row < 2; row++) sprig(size, row * 256 + 64, 1);
    speckle(ctx, rng, 5000, 0.05);
  });
  return tiled(canvas, [0.64, 0.64]);
}

/** Darkening towards the edges of a wall, floor or ceiling, where daylight doesn't reach. */
export function cornerShade(): Texture {
  const size = 256;
  const canvas = paint(size, size, (ctx) => {
    const image = ctx.createImageData(size, size);
    const edge = (t: number) => 1 - 0.62 * Math.exp(-Math.min(t, 1 - t) * 11);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const value = 255 * edge((x + 0.5) / size) * edge((y + 0.5) / size);
        image.data.set([value, value, value, 255], (y * size + x) * 4);
      }
    }
    ctx.putImageData(image, 0, 0);
  });
  const texture = new CanvasTexture(canvas);
  texture.channel = 1;
  return texture;
}

/** Soft dark patch for the floor under things. */
export function contactShadow(): Texture {
  const size = 128;
  const canvas = paint(size, size, (ctx) => {
    const image = ctx.createImageData(size, size);
    const inside = (t: number) => MathUtils.smoothstep(0.5 - Math.abs(t - 0.5), 0.02, 0.3);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        image.data[(y * size + x) * 4 + 3] = 255 * inside((x + 0.5) / size) * inside((y + 0.5) / size);
      }
    }
    ctx.putImageData(image, 0, 0);
  });
  return single(canvas);
}

/** Cream ticking with thin blue stripes. */
export function ticking(): Texture {
  const rng = makeRng(31);
  const canvas = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#cfc8b4';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = 'rgba(74,88,110,0.75)';
      ctx.fillRect(x + 14, 0, 7, 256);
      ctx.fillStyle = 'rgba(74,88,110,0.5)';
      ctx.fillRect(x + 8, 0, 2, 256);
      ctx.fillRect(x + 25, 0, 2, 256);
    }
    speckle(ctx, rng, 3000, 0.08);
  });
  return tiled(canvas, [0.2, 0.2]);
}

/** Checked wool blanket. */
export function blanketCheck(): Texture {
  const rng = makeRng(37);
  const canvas = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#6d4a3c';
    ctx.fillRect(0, 0, 256, 256);
    for (const [at, width, colour] of [
      [20, 60, 'rgba(46,52,50,0.5)'],
      [128, 14, 'rgba(196,172,124,0.5)'],
      [168, 44, 'rgba(46,52,50,0.38)'],
    ] as const) {
      ctx.fillStyle = colour;
      ctx.fillRect(at, 0, width, 256);
      ctx.fillRect(0, at, 256, width);
    }
    speckle(ctx, rng, 9000, 0.16);
  });
  return tiled(canvas, [0.34, 0.34]);
}

/** The view across the road: a bungalow and a hedge, nearly lost in fog, bins still out. */
export function street(): Texture {
  const rng = makeRng(53);
  const canvas = paint(2048, 1024, (ctx) => {
    const { width, height } = ctx.canvas;
    const ground = height * 0.72;
    const sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#b9bdb8');
    sky.addColorStop(0.7, '#dcd2ba');
    sky.addColorStop(1, '#e6d9bc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(560, 210, 10, 560, 210, 620);
    glow.addColorStop(0, 'rgba(255,240,206,0.95)');
    glow.addColorStop(0.16, 'rgba(255,232,190,0.55)');
    glow.addColorStop(1, 'rgba(255,226,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Trees and roofs further off.
    soft(ctx, 7, (far) => {
      far.fillStyle = 'rgba(158,158,142,0.6)';
      for (let i = 0; i < 26; i++) {
        far.beginPath();
        far.arc(rng() * width, ground - between(rng, 60, 170), between(rng, 50, 120), 0, Math.PI * 2);
        far.fill();
      }
      far.fillRect(0, ground - 100, width, 100);
    });

    // Bungalows opposite.
    const bungalow = (house: Ctx, x: number, shade: number) => {
      const tone = (r: number, g: number, b: number) => `rgb(${r + shade}, ${g + shade}, ${b + shade})`;
      house.fillStyle = tone(142, 126, 110);
      house.beginPath();
      house.moveTo(x - 30, ground - 168);
      house.lineTo(x + 105, ground - 292);
      house.lineTo(x + 455, ground - 292);
      house.lineTo(x + 590, ground - 168);
      house.fill();
      house.fillRect(x + 400, ground - 352, 46, 90);
      house.fillRect(x + 406, ground - 374, 14, 26);
      house.fillRect(x + 426, ground - 374, 14, 26);
      house.fillStyle = tone(182, 170, 148);
      house.fillRect(x, ground - 170, 560, 172);
      for (const [wx, ww] of [
        [44, 150],
        [366, 150],
      ] as const) {
        house.fillStyle = tone(212, 204, 184);
        house.fillRect(x + wx, ground - 140, ww, 88);
        house.fillStyle = tone(112, 112, 106);
        for (let pane = 0; pane < 3; pane++) {
          house.fillRect(x + wx + 6 + (pane * (ww - 6)) / 3, ground - 134, (ww - 6) / 3 - 6, 76);
        }
      }
      house.fillStyle = tone(110, 100, 92);
      house.fillRect(x + 248, ground - 146, 62, 146);
    };
    soft(ctx, 2.5, (houses) => {
      bungalow(houses, 150, 14);
      bungalow(houses, 930, 4);
      bungalow(houses, 1690, 20);
    });

    // Pavement, road, and the hedge on the far side.
    soft(ctx, 1.8, (near) => {
      near.fillStyle = '#a5a291';
      near.fillRect(0, ground, width, height - ground);
      near.fillStyle = '#8f8d82';
      near.fillRect(0, ground + 26, width, height - ground);
      near.fillStyle = '#7d8270';
      for (let x = -20; x < width + 20; x += 13) {
        if ((x > 380 && x < 470) || (x > 1150 && x < 1250) || (x > 1900 && x < 1980)) continue;
        near.beginPath();
        near.arc(x, ground - between(rng, 26, 40), between(rng, 18, 27), 0, Math.PI * 2);
        near.fill();
        near.fillRect(x - 13, ground - 34, 26, 38);
      }

      // Wheelie bins at the kerb, one with its lid up.
      const bin = (x: number, colour: string, open: boolean) => {
        near.fillStyle = colour;
        near.beginPath();
        near.moveTo(x, ground - 62);
        near.lineTo(x + 40, ground - 62);
        near.lineTo(x + 35, ground + 14);
        near.lineTo(x + 6, ground + 14);
        near.fill();
        near.save();
        near.translate(x - 2, ground - 64);
        if (open) near.rotate(-1.9);
        near.fillRect(0, -7, 45, 8);
        near.restore();
      };
      bin(1090, '#5e6a60', false);
      bin(1262, '#5a5f66', true);
      bin(1312, '#5e6a60', false);
      bin(520, '#666f66', false);

      // Telegraph pole and wires.
      near.fillStyle = '#7d7468';
      near.fillRect(806, 120, 13, ground - 112);
      near.fillRect(776, 150, 73, 8);
      near.strokeStyle = 'rgba(100,96,88,0.7)';
      near.lineWidth = 2;
      for (const [from, to, sag] of [
        [780, -60, 70],
        [845, 2100, 120],
        [812, 1180, 60],
      ] as const) {
        near.beginPath();
        near.moveTo(from, 152);
        near.quadraticCurveTo((from + to) / 2, 152 + sag, to, to === 1180 ? ground - 300 : 130);
        near.stroke();
      }
    });

    // Fog lying over all of it, thickest low down.
    const fog = ctx.createLinearGradient(0, ground - 420, 0, height);
    fog.addColorStop(0, 'rgba(224,214,192,0.16)');
    fog.addColorStop(0.55, 'rgba(224,214,192,0.5)');
    fog.addColorStop(1, 'rgba(216,207,186,0.32)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, width, height);
  });
  return single(canvas);
}

/** Overgrown privet, a few weeks past its last trim, softened by fog. Clear above the top edge. */
export function privet(): Texture {
  const rng = makeRng(89);
  const canvas = paint(2048, 192, (ctx) => {
    const { width, height } = ctx.canvas;
    const top = (x: number) => 46 + Math.sin(x * 0.011) * 7 + Math.sin(x * 0.037 + 1) * 4;
    ctx.fillStyle = '#7c7f69';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 8) ctx.lineTo(x, top(x) + 6);
    ctx.lineTo(width, height);
    ctx.fill();
    const leaf = (x: number, y: number, light: number) => {
      ctx.fillStyle = `rgba(${108 + light * 58}, ${113 + light * 55}, ${88 + light * 52}, 0.75)`;
      ctx.beginPath();
      ctx.ellipse(x, y, between(rng, 2.4, 4.6), between(rng, 1.4, 2.4), rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    };
    for (let i = 0; i < 15000; i++) {
      const x = rng() * width;
      const down = rng() ** 1.4;
      const y = top(x) + down * (height - top(x));
      leaf(x, y, (1 - down) * 0.75 + rng() * 0.3 - 0.1);
    }
    // New growth sticking up past the old line.
    for (let i = 0; i < 260; i++) {
      const x = rng() * width;
      const tall = between(rng, 4, 26);
      for (let y = 0; y < tall; y += 4) leaf(x + Math.sin(y * 0.3 + i) * 2.5, top(x) - y, 0.7 + rng() * 0.25);
    }
  });
  return single(canvas);
}

/** The front room's paper: a faded trellis with a small flower where the lines cross. */
export function trellis(): Texture {
  const rng = makeRng(29);
  const size = 512;
  const canvas = paint(size, size, (ctx) => {
    ctx.fillStyle = '#b9a78a';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(232,220,190,0.42)';
    ctx.lineWidth = 7;
    const wave = (x: number, y: number, flip: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + flip * 86, y + 20, x + flip * 128, y + 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + flip * 128, y + 128);
      ctx.quadraticCurveTo(x + flip * 86, y + 236, x, y + 256);
      ctx.stroke();
    };
    for (let col = 0; col <= 2; col++) for (let row = 0; row < 2; row++) for (const flip of [-1, 1]) wave(col * 256, row * 256, flip);
    for (const [x, y] of [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => [c * 256, r * 256] as const)).concat([0, 1].flatMap((c) => [0, 1].map((r) => [c * 256 + 128, r * 256 + 128] as const)))) {
      ctx.fillStyle = 'rgba(126,82,62,0.62)';
      for (let petal = 0; petal < 6; petal++) {
        const angle = (petal / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle) * 11, y + Math.sin(angle) * 11, 9, 5.5, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(214,190,130,0.85)';
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(92,98,70,0.55)';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + side * 27, y + 9, 12, 4.4, side * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    speckle(ctx, rng, 5000, 0.05);
  });
  return tiled(canvas, [0.56, 0.56]);
}

/** Kitchen lino: two quiet colours of square, scuffed. */
export function lino(): Texture {
  const rng = makeRng(31);
  const canvas = paint(512, 512, (ctx) => {
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        ctx.fillStyle = (x + y) % 2 ? '#8f8b78' : '#6d5a4b';
        ctx.fillRect(x * 256, y * 256, 256, 256);
      }
    }
    for (let i = 0; i < 700; i++) {
      ctx.strokeStyle = `rgba(${rng() < 0.5 ? '240,228,200' : '40,30,24'},${rng() * 0.16})`;
      ctx.lineWidth = between(rng, 1, 3);
      const [x, y] = [rng() * 512, rng() * 512];
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + between(rng, -26, 26), y + between(rng, -10, 10), x + between(rng, -44, 44), y + between(rng, -18, 18));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(34,26,20,0.5)';
    ctx.lineWidth = 2;
    for (const at of [0, 256]) {
      ctx.strokeRect(at, -4, 0.1, 520);
      ctx.strokeRect(-4, at, 520, 0.1);
    }
    speckle(ctx, rng, 8000, 0.09);
  });
  return tiled(canvas, [0.6, 0.6]);
}

/** Glazed tiles, for the hearth and behind the sink. */
export function tiles(): Texture {
  const rng = makeRng(41);
  const canvas = paint(256, 256, (ctx) => {
    ctx.fillStyle = '#a49e8c';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        const tone = between(rng, -7, 7);
        ctx.fillStyle = `rgb(${214 + tone}, ${210 + tone}, ${192 + tone})`;
        ctx.fillRect(x * 128 + 2, y * 128 + 2, 124, 124);
        ctx.fillStyle = 'rgba(255,250,232,0.16)';
        ctx.fillRect(x * 128 + 8, y * 128 + 8, 112, 40);
      }
    }
    speckle(ctx, rng, 1600, 0.07);
  });
  return tiled(canvas, [0.17, 0.17]);
}

/** How many metres of long grass the picture of it covers. */
export const MEADOW = 5;

/** The same garden underfoot, to go between the house and the picture. */
export function meadow(): Texture {
  const rng = makeRng(61);
  const texture = single(
    paint(512, 512, (ctx) => {
      ctx.fillStyle = '#8f9270';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5200; i++) {
        const [x, y] = [rng() * 512, rng() * 512];
        ctx.strokeStyle = `rgba(${between(rng, 96, 156)},${between(rng, 100, 146)},${between(rng, 62, 92)},0.5)`;
        ctx.lineWidth = between(rng, 1, 2.2);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + between(rng, -5, 5), y - between(rng, 5, 15));
        ctx.stroke();
      }
    }),
  );
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** Out of the kitchen window: a garden left to itself, a shed, and fog. */
export function garden(): Texture {
  const rng = makeRng(59);
  return single(
    paint(1536, 768, (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, 560);
      sky.addColorStop(0, '#d6d3c4');
      sky.addColorStop(1, '#e4dcc4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1536, 768);
      soft(ctx, 6, (far) => {
        for (let i = 0; i < 26; i++) {
          far.fillStyle = `rgba(176,176,158,${between(rng, 0.2, 0.5)})`;
          far.beginPath();
          far.ellipse(rng() * 1536, between(rng, 380, 500), between(rng, 60, 150), between(rng, 60, 130), 0, 0, Math.PI * 2);
          far.fill();
        }
      });
      soft(ctx, 3, (mid) => {
        mid.fillStyle = '#a5a28a';
        mid.fillRect(0, 505, 1536, 70);
        // A larch-lap fence and the shed in front of it.
        for (let x = 0; x < 1536; x += 22) {
          mid.fillStyle = `rgba(104,92,72,${between(rng, 0.4, 0.62)})`;
          mid.fillRect(x, 470 + rng() * 8, 20, 110);
        }
        mid.fillStyle = '#7d6f58';
        mid.fillRect(905, 478, 112, 100);
        for (let x = 905; x < 1017; x += 9) {
          mid.fillStyle = `rgba(60,50,38,${between(rng, 0.1, 0.4)})`;
          mid.fillRect(x, 478, 2, 100);
        }
        mid.fillStyle = '#5f5949';
        mid.beginPath();
        mid.moveTo(893, 484);
        mid.lineTo(961, 452);
        mid.lineTo(1029, 484);
        mid.fill();
        mid.fillStyle = '#4b4438';
        mid.fillRect(966, 506, 34, 72);
        mid.fillStyle = '#b9bdaf';
        mid.fillRect(918, 506, 32, 26);
        mid.fillStyle = '#8f9270';
        mid.fillRect(0, 566, 1536, 202);
      });
      for (let i = 0; i < 5200; i++) {
        const y = 566 + rng() ** 0.7 * 202;
        const tall = between(rng, 5, 16) * (0.5 + (y - 560) / 130);
        const x = rng() * 1536;
        ctx.strokeStyle = `rgba(${between(rng, 96, 156)},${between(rng, 100, 146)},${between(rng, 62, 92)},0.5)`;
        ctx.lineWidth = between(rng, 1, 2.4);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + between(rng, -4, 4), y - tall * 0.6, x + between(rng, -9, 9), y - tall);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(84,78,66,0.8)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(420, 650);
      ctx.lineTo(420, 372);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-40, 372);
      ctx.quadraticCurveTo(190, 408, 420, 380);
      ctx.quadraticCurveTo(1000, 440, 1580, 366);
      ctx.stroke();
      speckle(ctx, rng, 7000, 0.05);
    }),
  );
}
