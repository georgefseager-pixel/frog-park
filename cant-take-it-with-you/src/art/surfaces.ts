/** Materials shared by furniture and the house: wood, upholstery, enamel. UVs are in metres. */
import { BoxGeometry, type BufferGeometry, MeshStandardMaterial, type Texture } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { between, makeRng } from '../rng';
import { type Parts, pieces, type XYZ } from './build';
import { once, paint, speckle, tiled } from './paint';

const WOODS: Record<string, { base: string; dark: string; rough: number }> = {
  oak: { base: '#7a573d', dark: '44,25,13', rough: 0.5 },
  pine: { base: '#ab8655', dark: '112,70,32', rough: 0.55 },
  walnut: { base: '#5b4130', dark: '26,15,9', rough: 0.42 },
  mahogany: { base: '#5a2f22', dark: '24,9,6', rough: 0.36 },
  teak: { base: '#86583a', dark: '58,30,14', rough: 0.48 },
  white: { base: '#cfc9b9', dark: '120,112,96', rough: 0.5 },
  painted: { base: '#7c8d84', dark: '62,74,66', rough: 0.55 },
  pale: { base: '#b39468', dark: '92,62,34', rough: 0.85 },
};

export function wood(kind: keyof typeof WOODS | string): MeshStandardMaterial {
  const { base, dark, rough } = WOODS[kind] ?? WOODS.oak!;
  const coated = kind === 'white' || kind === 'painted';
  const map = once(`wood-${kind}`, () => {
    const rng = makeRng(163 + kind.length * 7);
    return tiled(
      paint(1024, 512, (ctx) => {
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, 1024, 512);
        for (let i = 0; i < (coated ? 46 : 230); i++) {
          const y = rng() * 512;
          const swing = between(rng, 1, 11);
          const phase = rng() * 6.3;
          // Whole waves, so the board repeats without a join.
          const turns = Math.ceil(rng() * 3);
          ctx.strokeStyle = rng() < 0.78 ? `rgba(${dark},${between(rng, 0.05, coated ? 0.09 : 0.22)})` : 'rgba(255,222,174,0.07)';
          ctx.lineWidth = between(rng, 0.6, 3);
          ctx.beginPath();
          for (let x = 0; x <= 1024; x += 32) ctx.lineTo(x, y + Math.sin((x / 1024) * Math.PI * 2 * turns + phase) * swing);
          ctx.stroke();
        }
        speckle(ctx, rng, 7000, coated ? 0.06 : 0.09);
      }),
      [1.1, 0.42],
    );
  });
  return new MeshStandardMaterial({ map, roughness: rough });
}

/** Woven cloth for covering chairs. The colour comes from the material, so one weave does for all. */
export function upholstery(color: string, rough = 0.97): MeshStandardMaterial {
  const map = once('weave', () => {
    const rng = makeRng(211);
    return tiled(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = '#e2ded4';
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 4) {
          for (let x = 0; x < 256; x += 4) {
            const over = (x / 4 + y / 4) % 2 === 0;
            ctx.fillStyle = over ? `rgba(255,252,244,${between(rng, 0.05, 0.5)})` : `rgba(30,24,18,${between(rng, 0.06, 0.3)})`;
            ctx.fillRect(x, y, 4, 4);
          }
        }
      }),
      [0.13, 0.13],
    );
  });
  return new MeshStandardMaterial({ color, map, roughness: rough });
}

/** Lays a texture out in metres on whichever way each face looks. `along` picks which way the grain runs. */
export function inMetres(geometry: BufferGeometry, along: 'x' | 'y' | 'z', seed = 0): BufferGeometry {
  const p = geometry.getAttribute('position');
  const n = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  const shift = (seed * 0.377) % 1;
  for (let i = 0; i < p.count; i++) {
    const [nx, ny, nz] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const at = { x: p.getX(i), y: p.getY(i), z: p.getZ(i) };
    const face: ['x' | 'y' | 'z', 'x' | 'y' | 'z'] = ny >= nx && ny >= nz ? ['x', 'z'] : nx >= nz ? ['z', 'y'] : ['x', 'y'];
    const [u, v] = face[1] === along ? [face[1], face[0]] : face;
    uv.setXY(i, at[u] + shift, at[v] + shift * 1.7);
  }
  return geometry;
}

let planks = 0;
/** A board with the grain running along its longest side. */
export function plank(parts: Parts, size: XYZ, material: MeshStandardMaterial, at: XYZ, turn?: XYZ): void {
  const longest = Math.max(...size);
  const along = size[0] === longest ? 'x' : size[1] === longest ? 'y' : 'z';
  parts.add(inMetres(new BoxGeometry(...size), along, planks++ % 23), material, at, turn);
}

/** A stuffed block with rounded edges. `plump` swells its faces. */
export function pad(parts: Parts, size: XYZ, round: number, material: MeshStandardMaterial, at: XYZ, turn?: XYZ, plump = 0): void {
  const geometry = new RoundedBoxGeometry(...size, pieces(4, 1), Math.min(round, Math.min(...size) / 2 - 0.001));
  if (plump) {
    const p = geometry.getAttribute('position');
    const curve = (v: number, half: number) => Math.cos((Math.min(Math.abs(v) / half, 1) * Math.PI) / 2);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const [a, b, c] = [curve(x, size[0] / 2), curve(y, size[1] / 2), curve(z, size[2] / 2)];
      p.setXYZ(i, x + Math.sign(x) * plump * b * c * 0.6, y + Math.sign(y) * plump * a * c, z + Math.sign(z) * plump * a * b * 0.6);
    }
    geometry.computeVertexNormals();
  }
  parts.add(inMetres(geometry, 'x'), material, at, turn);
}

export const cloth = (key: string, make: () => Texture, rough = 1) => new MeshStandardMaterial({ map: once(key, make), roughness: rough });
