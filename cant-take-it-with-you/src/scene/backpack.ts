/** The backpack, unzipped and lying open. Its squares are stitched into the lining. */
import {
  CatmullRomCurve3,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  TubeGeometry,
  Vector3,
} from 'three';
import { Parts, shiny } from '../art/build';
import { once, paint, single, speckle, tiled } from '../art/paint';
import { makeRng } from '../rng';
import { DRAWER, GRIDS } from '../tuning';

const { cols, rows } = GRIDS.backpack;
const S = DRAWER.square;
export const BACKPACK = { width: cols * S, length: rows * S, depth: 0.085, rim: 0.026 };

function lining() {
  const px = 128;
  const rng = makeRng(173);
  return single(
    paint(cols * px, rows * px, (ctx) => {
      const { width, height } = ctx.canvas;
      ctx.fillStyle = '#8a8168';
      ctx.fillRect(0, 0, width, height);
      for (let y = 0; y < height; y += 4) {
        ctx.fillStyle = `rgba(38,32,22,${0.05 + rng() * 0.07})`;
        ctx.fillRect(0, y, width, 2);
      }
      for (let x = 0; x < width; x += 4) {
        ctx.fillStyle = `rgba(236,226,198,${0.02 + rng() * 0.05})`;
        ctx.fillRect(x, 0, 2, height);
      }
      const seam = (x0: number, y0: number, x1: number, y1: number) => {
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(34,28,18,0.42)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.setLineDash([9, 6]);
        ctx.strokeStyle = 'rgba(222,208,168,0.75)';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      };
      for (let c = 1; c < cols; c++) seam(c * px, 0, c * px, height);
      for (let r = 1; r < rows; r++) seam(0, r * px, width, r * px);
      // Darker into the corners, where the sides shade it.
      for (const [x0, y0, x1, y1] of [
        [0, 0, 60, 0],
        [width, 0, width - 60, 0],
        [0, 0, 0, 60],
        [0, height, 0, height - 60],
      ] as const) {
        const edge = ctx.createLinearGradient(x0, y0, x1, y1);
        edge.addColorStop(0, 'rgba(20,16,10,0.5)');
        edge.addColorStop(1, 'rgba(20,16,10,0)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, width, height);
      }
      speckle(ctx, rng, 9000, 0.08);
    }),
  );
}

function canvasCloth() {
  const rng = makeRng(179);
  return tiled(
    paint(256, 256, (ctx) => {
      ctx.fillStyle = '#56593f';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        for (let x = 0; x < 256; x += 4) {
          ctx.fillStyle = (x + y) % 8 ? `rgba(24,22,12,${rng() * 0.3})` : `rgba(224,216,176,${rng() * 0.16})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
      speckle(ctx, rng, 4000, 0.12);
    }),
    [0.09, 0.09],
  );
}

/** A rounded rectangle at a given height, as a closed path. */
function loop(halfX: number, halfZ: number, corner: number, y: number): Vector3[] {
  const points: Vector3[] = [];
  for (const [sx, sz, start] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ] as const) {
    for (let i = 0; i <= 8; i++) {
      const angle = ((start + i / 8) * Math.PI) / 2;
      points.push(
        new Vector3(sx * (halfX - corner) + Math.cos(angle) * corner, y, sz * (halfZ - corner) + Math.sin(angle) * corner),
      );
    }
  }
  return points;
}

/** The middle of its floor is at the origin, and its zip is at y = depth. */
export function buildBackpack(): Group {
  const group = new Group();
  const { width, length, depth, rim } = BACKPACK;
  const cloth = new MeshStandardMaterial({ map: once('backpack-cloth', canvasCloth), roughness: 0.96, side: DoubleSide });
  const inner = new MeshStandardMaterial({ color: '#6f6853', roughness: 1, side: DoubleSide });

  // A little past the sides, so nothing shows through the seam.
  const floor = new Mesh(new PlaneGeometry(width + 0.006, length + 0.006), new MeshStandardMaterial({ map: once('backpack-lining', lining), roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Sides, leaning out a little.
  const low = loop(width / 2 + 0.001, length / 2 + 0.001, 0.012, 0);
  const high = loop(width / 2 + 0.01, length / 2 + 0.01, 0.03, depth);
  const wall = new PlaneGeometry(1, 1, low.length, 1);
  const p = wall.getAttribute('position');
  for (let i = 0; i <= low.length; i++) {
    const at = i % low.length;
    p.setXYZ(i, high[at]!.x, high[at]!.y, high[at]!.z);
    p.setXYZ(i + low.length + 1, low[at]!.x, low[at]!.y, low[at]!.z);
  }
  wall.computeVertexNormals();
  const sides = new Mesh(wall, inner);
  sides.receiveShadow = true;
  group.add(sides);

  const ring = (halfX: number, halfZ: number, corner: number, y: number, radius: number, flat: number) => {
    const path = new CatmullRomCurve3(loop(halfX, halfZ, corner, 0), true, 'centripetal');
    const geometry = new TubeGeometry(path, 220, radius, 10, true);
    const around = (halfX + halfZ) * 4;
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * around, uv.getY(i) * radius * 6);
    geometry.scale(1, flat, 1);
    geometry.computeVertexNormals();
    geometry.translate(0, y, 0);
    return geometry;
  };
  const roll = new Mesh(ring(width / 2 + rim, length / 2 + rim, 0.05, depth - 0.012, 0.02, 0.85), cloth);
  const piping = new Mesh(
    ring(width / 2 + 0.0125, length / 2 + 0.0125, 0.032, depth, 0.0055, 0.6),
    new MeshStandardMaterial({ color: '#33352a', roughness: 0.8 }),
  );
  // Zip teeth, all the way round.
  const teeth = tiled(
    paint(64, 32, (ctx) => {
      ctx.fillStyle = '#1f1c17';
      ctx.fillRect(0, 0, 64, 32);
      ctx.fillStyle = '#b39a62';
      ctx.fillRect(4, 4, 24, 24);
      ctx.fillRect(36, 4, 24, 24);
    }),
    [0.011, 0.01],
  );
  teeth.wrapS = teeth.wrapT = RepeatWrapping;
  const brass = shiny('#ffffff', 0.4, 0.5, 0.45);
  brass.map = teeth;
  const zip = new Mesh(ring(width / 2 + 0.0062, length / 2 + 0.0062, 0.027, depth + 0.0022, 0.0028, 0.7), brass);
  for (const mesh of [roll, piping, zip]) {
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Shoulder straps and grab loop, trailing off the bottom edge, and the zip pull.
  const extras = new Parts();
  const strap = (points: Vector3[], radius: number, flat: number) => {
    const geometry = new TubeGeometry(new CatmullRomCurve3(points), 40, radius, 10);
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.1);
    geometry.scale(1, flat, 1);
    geometry.computeVertexNormals();
    return geometry;
  };
  const edge = length / 2 + rim;
  for (const side of [-1, 1]) {
    extras.add(
      strap(
        [
          new Vector3(side * 0.09, 0.2, -edge + 0.01),
          new Vector3(side * 0.13, 0.18, -edge - 0.02),
          new Vector3(side * 0.2, 0.12, -edge - 0.012),
        ],
        0.017,
        0.3,
      ),
      cloth,
    );
  }
  const pull = shiny('#a98f58', 0.35, 0.9, 0.6);
  extras.box([0.0075, 0.003, 0.012], pull, [width / 2 - 0.07, depth + 0.005, length / 2 + 0.0062]);
  extras.box([0.006, 0.0022, 0.024], pull, [width / 2 - 0.066, depth + 0.0045, length / 2 + 0.024], [0, 0.25, 0]);
  group.add(extras.build());
  return group;
}
