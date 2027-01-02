/** What a shut door gives away: how near it is to coming down, and who's on the other side of the glass. */
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type Texture } from 'three';
import { once, paint, single, soft, type Ctx } from '../art/paint';
import { between, makeRng } from '../rng';

/** One pane: its middle, and how big it is. */
export type Pane = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/** The shadow is drawn on a square this big, in metres, from this high up. */
const [SHADE, FROM] = [1.1, 1.06];
/** How far off something can be and still show on the glass, and how close it has to be to be all there. */
const [FAINT, PLAIN] = [1.7, 0.45];
/** How hurt a door is when each lot of splits opens. */
const STAGES = [0.08, 0.28, 0.5, 0.74] as const;

/** Pixels to the metre. */
const FINE = 420;
const [RAW, DARK] = ['#cba878', '#15100c'];

/** Wood splits along the grain, and it's pale inside. `worst` is how many lots there are, and `top` how high they can go: glass does as it likes. */
function splits(width: number, height: number, top: number, worst: number): Texture {
  return once(`splits-${width}-${height}-${top}-${worst}`, () =>
    single(
      paint(Math.round(width * FINE), Math.round(height * FINE), (ctx) => {
        const rng = makeRng(41);
        ctx.scale(FINE, FINE);
        ctx.beginPath();
        ctx.rect(0, height - top, width, top);
        ctx.clip();
        // By the lock first, where it takes the strain, and then in the panels. Metres from the hinge and the floor, how long and how wide.
        const lots = [
          [[width - 0.1, 1.02, 0.5, 0.0055], [width - 0.16, 0.9, 0.3, 0.0035]],
          [[width - 0.065, 0.9, 0.74, 0.009], [width - 0.28, 0.46, 0.5, 0.007], [0.27, 0.5, 0.44, 0.006]],
          [[width - 0.13, 1.1, 0.84, 0.012], [0.2, 0.62, 0.52, 0.009], [width - 0.24, 1.12, 0.5, 0.008], [0.33, 1.2, 0.5, 0.007]],
          [[0.17, 0.42, 0.6, 0.01], [width - 0.33, 0.5, 0.54, 0.012], [0.36, 1.05, 0.66, 0.01]],
        ] as const;
        lots.slice(0, worst).forEach((lot) => {
          for (const [x, y, long, wide] of lot) split(ctx, rng, x, height - y, long, wide);
        });
        // Whole slips of it have gone, round the lock and then out of the panels.
        if (worst > 2) slip(ctx, rng, width - 0.1, height - 1.04, 0.3, 0.045);
        if (worst < 4) return;
        slip(ctx, rng, 0.25, height - 0.52, 0.52, 0.085);
        slip(ctx, rng, width - 0.255, height - 0.44, 0.44, 0.06);
        slip(ctx, rng, width - 0.09, height - 1.02, 0.56, 0.07);
      }),
    ),
  );
}

/** Where it's been hit from the other side, and the slats have gone out of line. Stretched over whatever size of shutter it is. */
function dents(worst: number): Texture {
  return once(`dents-${worst}`, () =>
    single(
      paint(256, 256, (ctx) => {
        const rng = makeRng(43);
        for (let i = 0; i < worst * 4; i++) {
          const [x, y, r] = [between(rng, 30, 226), between(rng, 96, 232), between(rng, 12, 20 + worst * 5)];
          for (const [dx, dy, ink, size] of [[0, -r * 0.3, '12,12,10', 1], [0, r * 0.42, '246,246,236', 0.72]] as const) {
            const round = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r * size);
            round.addColorStop(0, `rgba(${ink},${0.24 + worst * 0.06})`);
            round.addColorStop(1, `rgba(${ink},0)`);
            ctx.fillStyle = round;
            ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
          }
          if (i % 3) continue;
          // A crease along a slat.
          ctx.strokeStyle = `rgba(20,20,17,${0.3 + worst * 0.1})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x - r * 1.5, y + between(rng, -3, 3));
          ctx.quadraticCurveTo(x, y + between(rng, 3, 9), x + r * 1.5, y + between(rng, -3, 3));
          ctx.stroke();
        }
      }),
    ),
  );
}

/** One crack, wandering no more than the grain does, with a pale edge where it has lifted. */
function split(ctx: Ctx, rng: () => number, x: number, y: number, long: number, wide: number): void {
  const steps = 22;
  let at = x;
  const line = Array.from({ length: steps + 1 }, (_, i) => {
    at += (rng() - 0.5) * 0.0042;
    return [at, y + (i / steps - 0.5) * long, wide * Math.sin((i / steps) * Math.PI) ** 0.7 * between(rng, 0.6, 1.1)] as const;
  });
  for (const [colour, left, right] of [[RAW, 0.5, 2.3], [DARK, 0.5, 0.5]] as const) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const [px, py, open] of line) ctx.lineTo(px - open * left, py);
    for (const [px, py, open] of [...line].reverse()) ctx.lineTo(px + open * right, py);
    ctx.fill();
  }
}

/** A long piece that has come away, torn to points at the ends. */
function slip(ctx: Ctx, rng: () => number, x: number, y: number, long: number, wide: number): void {
  const points = [[-0.5, -0.34], [-0.22, -0.43], [-0.05, -0.5], [0.12, -0.4], [0.26, -0.47], [0.5, -0.3], [0.5, 0.33], [0.24, 0.44], [0.05, 0.37], [-0.16, 0.5], [-0.3, 0.41], [-0.5, 0.35]] as const;
  for (const [colour, more] of [[RAW, 0.0042], [DARK, 0]] as const) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const [px, py] of points) ctx.lineTo(x + px * wide + Math.sign(px) * more, y + py * long + Math.sign(py) * more * 2.6);
    ctx.fill();
  }
  // Fibres still hanging across it.
  ctx.strokeStyle = RAW;
  ctx.lineWidth = 0.0014;
  for (let i = 0; i < 5; i++) {
    const [fx, end] = [x + (rng() - 0.5) * wide * 0.7, rng() < 0.5 ? -1 : 1];
    ctx.beginPath();
    ctx.moveTo(fx, y + end * long * 0.4);
    ctx.lineTo(fx + (rng() - 0.5) * 0.006, y + end * long * (0.4 - between(rng, 0.08, 0.3)));
    ctx.stroke();
  }
}

/** Head and shoulders, through frosted glass. The canvas is kept, as it's tiny and every pane has a copy made from it. */
const figure = () =>
  once('behind-glass', () => {
    const texture = new CanvasTexture(
      paint(128, 128, (ctx) =>
        soft(ctx, 4, (layer) => {
          layer.fillStyle = '#14110f';
          layer.beginPath();
          layer.ellipse(64, 47, 11, 15, 0.12, 0, 7);
          layer.fill();
          layer.beginPath();
          layer.ellipse(64, 106, 29, 43, 0, 0, 7);
          layer.fill();
        }),
      ),
    );
    texture.colorSpace = SRGBColorSpace;
    return texture;
  });

export class Battered {
  readonly root = new Group();
  readonly #panes: readonly { readonly pane: Pane; readonly side: number; readonly mesh: Mesh; readonly map: Texture; readonly material: MeshBasicMaterial }[];
  readonly #top: number;
  #splits: Mesh[] = [];
  #stage = 0;

  constructor(
    readonly width: number,
    readonly height: number,
    panes: readonly Pane[],
    /** Steel doesn't split. It gets knocked in. */
    readonly steel = false,
  ) {
    this.#top = panes.length ? panes[0]!.y - panes[0]!.height / 2 - 0.02 : height;
    this.#panes = panes.flatMap((pane) =>
      [-1, 1].map((side) => {
        // Each pane looks at its own part of the same picture.
        const map = figure().clone();
        map.repeat.set(pane.width / SHADE, pane.height / SHADE);
        const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false });
        const mesh = new Mesh(new PlaneGeometry(pane.width, pane.height), material);
        mesh.position.set(pane.x, pane.y, side * 0.0142);
        mesh.rotation.y = side < 0 ? Math.PI : 0;
        mesh.visible = false;
        this.root.add(mesh);
        return { pane, side, mesh, map, material };
      }),
    );
  }

  /** How close it is to coming down, from 0 to 1. */
  hurt(share: number): void {
    const stage = STAGES.filter((least) => share >= least).length;
    if (stage === this.#stage) return;
    this.#stage = stage;
    if (!this.#splits.length) {
      for (const side of [-1, 1]) {
        const mesh = new Mesh(new PlaneGeometry(this.width, this.height), new MeshStandardMaterial({ transparent: true, roughness: 1, depthWrite: false }));
        mesh.position.set(this.width / 2, this.height / 2, side * (this.steel ? 0.0135 : 0.0214));
        // The same cracks seen from behind, so they're the other way round.
        if (side < 0) {
          mesh.rotation.y = Math.PI;
          const uv = mesh.geometry.getAttribute('uv');
          for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
        }
        mesh.receiveShadow = true;
        this.#splits.push(mesh);
        this.root.add(mesh);
      }
    }
    for (const mesh of this.#splits) {
      mesh.visible = stage > 0;
      if (!stage) continue;
      const material = mesh.material as MeshStandardMaterial;
      material.map = this.steel ? dents(stage) : splits(this.width, this.height, this.#top, stage);
      material.needsUpdate = true;
    }
  }

  /** Who's behind it: how far along the door, and how far off. `side` is the side you're on. Null for nobody. */
  behind(who: { readonly x: number; readonly away: number } | null, side: number): void {
    const plain = who ? Math.min(Math.max((FAINT - who.away) / (FAINT - PLAIN), 0), 1) ** 1.5 : 0;
    for (const { pane, side: mine, mesh, map, material } of this.#panes) {
      mesh.visible = plain > 0.02 && mine === side;
      if (!mesh.visible) continue;
      material.opacity = plain * 0.86;
      // Seen from behind, left is right.
      const along = mine * (pane.x - who!.x) - pane.width / 2;
      map.offset.set((along + SHADE / 2) / SHADE, (pane.y - pane.height / 2 - FROM) / SHADE);
    }
  }
}
