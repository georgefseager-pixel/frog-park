/** What's printed and worn in the cab: the dials, the radio, the vinyl, and somebody's map. */
import type { Texture } from 'three';
import { between, makeRng } from '../rng';
import { once, paint, single, speckle, tiled } from './paint';

/** How fast the needle can go, in miles an hour, and how far round that is each way from straight up. */
export const DIAL = { top: 40, sweep: 2.1 } as const;
/** Where the two dials are on the panel, and how big it is, in metres. */
export const PANEL = { wide: 0.36, tall: 0.132, speed: [-0.05, -0.004], fuel: [0.088, 0.012], lamp: [0.088, -0.044] } as const;

/** The panel behind the wheel. */
export function dials(): Texture {
  return once('cab-dials', () =>
    single(
      paint(1024, 376, (ctx) => {
        const scale = 1024 / PANEL.wide;
        const at = ([x, y]: readonly [number, number]) => [512 + x * scale, 188 - y * scale] as const;
        ctx.fillStyle = '#1b1a17';
        ctx.fillRect(0, 0, 1024, 376);
        const face = (x: number, y: number, r: number) => {
          const shade = ctx.createRadialGradient(x, y - r * 0.2, r * 0.2, x, y, r);
          shade.addColorStop(0, '#2c2a25');
          shade.addColorStop(1, '#131210');
          ctx.fillStyle = shade;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#8b887c';
          ctx.lineWidth = 5;
          ctx.stroke();
        };
        const tick = (x: number, y: number, way: number, from: number, to: number, wide: number, colour: string) => {
          ctx.strokeStyle = colour;
          ctx.lineWidth = wide;
          ctx.beginPath();
          ctx.moveTo(x + Math.sin(way) * from, y - Math.cos(way) * from);
          ctx.lineTo(x + Math.sin(way) * to, y - Math.cos(way) * to);
          ctx.stroke();
        };
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const [sx, sy] = at(PANEL.speed);
        face(sx, sy, 168);
        for (let v = 0; v <= DIAL.top; v += 2) {
          const way = (v / DIAL.top - 0.5) * 2 * DIAL.sweep;
          const big = v % 10 === 0;
          tick(sx, sy, way, big ? 126 : 140, 156, big ? 7 : 3, '#e6dfc8');
          if (!big) continue;
          ctx.fillStyle = '#e6dfc8';
          ctx.font = '600 40px "Helvetica Neue", Arial, sans-serif';
          ctx.fillText(`${v}`, sx + Math.sin(way) * 97, sy - Math.cos(way) * 97);
        }
        ctx.fillStyle = '#9c9786';
        ctx.font = '500 24px "Helvetica Neue", Arial, sans-serif';
        ctx.fillText('mph', sx, sy + 62);
        ctx.fillStyle = '#0d0c0b';
        ctx.fillRect(sx - 62, sy + 86, 124, 34);
        ctx.fillStyle = '#d9d2bd';
        ctx.font = '500 28px "Helvetica Neue", Arial, sans-serif';
        ctx.fillText('1 4 8 0 3 6', sx, sy + 104);
        const [hx, hy] = at(PANEL.fuel);
        face(hx, hy, 84);
        for (let i = 0; i <= 4; i++) tick(hx, hy, -0.95 + i * 0.475, 52, 74, i % 4 ? 4 : 6, i === 0 ? '#b8442c' : '#e6dfc8');
        ctx.font = '600 26px "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#b8442c';
        ctx.fillText('E', hx - 40, hy + 18);
        ctx.fillStyle = '#e6dfc8';
        ctx.fillText('F', hx + 40, hy + 18);
        ctx.font = '500 18px "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#9c9786';
        ctx.fillText('FUEL', hx, hy + 44);
        // Lights that only mean something when one of them comes on.
        for (const [x, y, colour] of [[44, 120, '#2f4a33'], [44, 250, '#2b3c52'], [980, 120, '#2f4a33'], [980, 250, '#54291f'], [880, 314, '#4a3d1e']] as const) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.arc(x, y, 15, 0, Math.PI * 2);
          ctx.fill();
        }
        speckle(ctx, makeRng(8), 2600, 0.1);
        // Years of being wiped with a sleeve.
        const dust = ctx.createLinearGradient(0, 240, 0, 376);
        dust.addColorStop(0, 'rgba(160,142,104,0)');
        dust.addColorStop(1, 'rgba(160,142,104,0.22)');
        ctx.fillStyle = dust;
        ctx.fillRect(0, 240, 1024, 136);
      }),
    ),
  );
}

/** A radio with a slot for tapes, and the heater under it. */
export function stack(): Texture {
  return once('cab-stack', () =>
    single(
      paint(512, 512, (ctx) => {
        ctx.fillStyle = '#24221e';
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = '#151412';
        ctx.fillRect(20, 24, 472, 196);
        ctx.strokeStyle = '#5a564b';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 24, 472, 196);
        ctx.fillStyle = '#0b0a09';
        ctx.fillRect(126, 128, 260, 56);
        ctx.fillStyle = '#2c2a25';
        ctx.fillRect(134, 148, 244, 8);
        // The tuning strip.
        ctx.fillStyle = '#8c8158';
        ctx.fillRect(126, 48, 260, 54);
        ctx.fillStyle = '#2a2618';
        for (let i = 0; i < 27; i++) ctx.fillRect(134 + i * 9.4, i % 5 ? 66 : 58, 2, i % 5 ? 12 : 20);
        ctx.font = '600 17px "Helvetica Neue", Arial, sans-serif';
        ctx.fillText('MW   55   70   100   130', 138, 97);
        ctx.fillStyle = '#b8442c';
        ctx.fillRect(238, 50, 4, 50);
        for (const x of [74, 438]) {
          const knob = ctx.createRadialGradient(x - 8, 108, 4, x, 122, 46);
          knob.addColorStop(0, '#a8a498');
          knob.addColorStop(0.7, '#4b4840');
          knob.addColorStop(1, '#1b1a17');
          ctx.fillStyle = knob;
          ctx.beginPath();
          ctx.arc(x, 122, 40, 0, Math.PI * 2);
          ctx.fill();
        }
        // Heater: three sliders, red to blue.
        for (const [i, place] of [0.24, 0.8, 0.5].entries()) {
          const y = 288 + i * 76;
          const strip = ctx.createLinearGradient(110, 0, 402, 0);
          strip.addColorStop(0, i ? '#6f6b5e' : '#41657a');
          strip.addColorStop(1, i ? '#6f6b5e' : '#9a3a26');
          ctx.fillStyle = strip;
          ctx.fillRect(110, y - 22, 292, 5);
          ctx.fillStyle = '#0c0b0a';
          ctx.fillRect(104, y, 304, 14);
          ctx.fillStyle = '#8e8a7c';
          ctx.fillRect(104 + place * 280, y - 14, 24, 42);
          ctx.fillStyle = '#3a372f';
          ctx.fillRect(114 + place * 280, y - 14, 4, 42);
        }
        speckle(ctx, makeRng(12), 4200, 0.12);
      }),
    ),
  );
}

/** Dark textured plastic, and the same in lighter colours through the material. In metres. */
export function vinyl(): Texture {
  return once('cab-vinyl', () =>
    tiled(
      paint(512, 512, (ctx) => {
        const rng = makeRng(44);
        ctx.fillStyle = '#e9e7e0';
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 5200; i++) {
          ctx.strokeStyle = `rgba(${rng() < 0.6 ? '30,26,20' : '255,252,240'},${between(rng, 0.05, 0.2)})`;
          ctx.lineWidth = between(rng, 0.8, 1.8);
          const [x, y, way, long] = [rng() * 512, rng() * 512, rng() * Math.PI, between(rng, 2, 7)];
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(way) * long, y + Math.sin(way) * long);
          ctx.stroke();
        }
      }),
      [0.3, 0.3],
    ),
  );
}

/** Roads, folded and refolded until it gave up. Nowhere real. */
export function roadMap(): Texture {
  return once('cab-map', () =>
    single(
      paint(512, 384, (ctx) => {
        const rng = makeRng(23);
        ctx.fillStyle = '#cbc3a4';
        ctx.fillRect(0, 0, 512, 384);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = rng() < 0.6 ? 'rgba(128,146,98,0.42)' : 'rgba(110,142,150,0.4)';
          ctx.beginPath();
          ctx.ellipse(rng() * 512, rng() * 384, between(rng, 16, 74), between(rng, 12, 50), rng() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        const road = (wide: number, colour: string, edge: string) => {
          const points = Array.from({ length: 6 }, (_, i) => [(i / 5) * 560 - 24, rng() * 384] as const);
          const turned = rng() < 0.5;
          for (const [w, c] of [[wide + 2, edge], [wide, colour]] as const) {
            ctx.strokeStyle = c;
            ctx.lineWidth = w;
            ctx.beginPath();
            points.forEach(([x, y], i) => {
              const [px, py] = turned ? [y * 1.33, x * 0.75] : [x, y];
              if (i) ctx.lineTo(px, py);
              else ctx.moveTo(px, py);
            });
            ctx.stroke();
          }
        };
        ctx.lineJoin = 'round';
        for (let i = 0; i < 26; i++) road(1.6, '#efe7cd', '#8d8468');
        for (let i = 0; i < 5; i++) road(4, '#c9983f', '#6d5a34');
        road(6, '#4f7690', '#33485a');
        ctx.fillStyle = 'rgba(40,34,24,0.8)';
        ctx.font = '600 11px "Helvetica Neue", Arial, sans-serif';
        for (let i = 0; i < 34; i++) ctx.fillRect(rng() * 490, rng() * 370, between(rng, 12, 34), 2.4);
        // Creases, and a ring from a mug.
        for (const x of [128, 256, 384]) {
          ctx.fillStyle = 'rgba(60,50,32,0.28)';
          ctx.fillRect(x, 0, 2.5, 384);
          ctx.fillStyle = 'rgba(255,250,228,0.4)';
          ctx.fillRect(x + 2.5, 0, 2.5, 384);
        }
        ctx.fillStyle = 'rgba(60,50,32,0.28)';
        ctx.fillRect(0, 191, 512, 2.5);
        ctx.strokeStyle = 'rgba(96,62,30,0.4)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(374, 118, 44, 0.4, 5.9);
        ctx.stroke();
      }),
    ),
  );
}
