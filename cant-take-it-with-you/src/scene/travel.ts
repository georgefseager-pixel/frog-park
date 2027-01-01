/**
 * The drive between places, seen from the side of the road. Putting up a whole street takes a few seconds, when
 * nothing else can be done, so all of this is pictures sliding past in CSS: a phone goes on moving those by itself.
 * Each strip is drawn into a canvas of its own first. A phone may drop a wide picture it's moving, or parts of one, and not
 * get round to putting it back while the game is busy, so that hedges come and go. It never does that to a canvas.
 */
import { SRGBColorSpace } from 'three';
import { clockWords } from '../life/gauges';
import { WHEEL } from './bodywork';
import { Sky } from './sky';
import farUrl from './travel/far.webp?url';
import hedgeUrl from './travel/hedge.webp?url';
import leftUrl from './travel/left.webp?url';
import nearUrl from './travel/near.webp?url';
import rightUrl from './travel/right.webp?url';
import roadUrl from './travel/road.webp?url';
import treesUrl from './travel/trees.webp?url';
import wheelUrl from './travel/wheel.webp?url';

/** How the van's pictures were taken: how big they are and how far below the road they start, all in metres, how far off the middle its back end is, and looking down by how much. */
export const SIDE_ON = { wide: 5.7, tall: 3.1, below: 0.5, back: 2.45, tilt: (10 * Math.PI) / 180 } as const;
/** How far out from the middle of the van the outsides of its wheels are. */
const HUB = 1.04;
/** Where the middle of a wheel is in them, from the back end of the van's picture and up from the bottom. */
const hubAt = (along: number) => ({ x: SIDE_ON.wide / 2 - SIDE_ON.back + along, y: SIDE_ON.below + WHEEL.up * Math.cos(SIDE_ON.tilt) - HUB * Math.sin(SIDE_ON.tilt) });

/** Each strip: how many metres it is from end to end, how tall, how far below the ground it starts, and how fast it goes by. */
const STRIPS = [
  { name: 'far', url: farUrl, wide: 60.3, tall: 9, below: -0.75, speed: 0.5 },
  { name: 'trees', url: treesUrl, wide: 30.6, tall: 8.4, below: -0.75, speed: 2.2 },
  { name: 'road', url: roadUrl, wide: 24, tall: 1.9, below: 0.55, speed: 7.5 },
  { name: 'hedge', url: hedgeUrl, wide: 24.3, tall: 7.4, below: -0.72, speed: 6.6 },
  { name: 'near', url: nearUrl, wide: 19.8, tall: 2.3, below: 2.02, speed: 13 },
] as const;
type Strip = (typeof STRIPS)[number];

/** Somewhere in time: which day, and the hour. */
type When = { readonly day: number; readonly hour: number };

/** The light from the headlamps, in metres: how far off the road they are, and how much of a picture it needs in front of them, behind, above and below. */
const BEAM = { high: 0.69, ahead: 10, behind: 0.3, above: 1.3, below: 0.5, fine: 56 } as const;

/** One light, which shows in the air as a beam, and again on the road wherever that beam comes down. */
function paintBeam(): HTMLCanvasElement {
  const { high, ahead, behind, above, below, fine } = BEAM;
  const canvas = document.createElement('canvas');
  const [cols, rows] = [Math.round((ahead + behind) * fine), Math.round((above + below) * fine)];
  Object.assign(canvas, { width: cols, height: rows });
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(cols, rows);
  const smooth = (v: number, from: number, to: number) => {
    const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
    return t * t * (3 - 2 * t);
  };
  /** How much goes each way, by how steeply it drops. A dipped headlamp has a sharp top to it, and is softer underneath. */
  const shines = (drop: number) => smooth(drop, -0.035, 0.05) * (1 - smooth(drop, 0.1, 0.46));
  // The nearest the beam comes to you, and where that is on the road, which is seen from a little above.
  const near = -0.13;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) / fine - behind;
      const up = above - (j + 0.5) / fine;
      const fades = 1 - smooth(x, 4, ahead);
      let [air, road] = [0, 0];
      if (x > 0) {
        air = (shines((high - up) / (x + 0.12)) * 0.5 * fades * smooth(up, near - 0.05, near + 0.1)) / (1 + (x / 1.3) ** 1.2);
        // It spreads to the sides as well, so the lit part of the road gets wider as it goes.
        const wide = 0.07 + x * 0.034;
        const across = Math.abs(up + 0.03) / wide;
        road = (shines((high + 0.06) / x) * 0.62 * fades * (1 - smooth(across, 0.35, 1.25))) / (1 + (x / 4.5) ** 2);
      }
      // The glass itself.
      const far = Math.hypot(x * 1.5, up - high);
      const glass = Math.min(0.95 * Math.exp(-((far / 0.085) ** 2)) + 0.3 * Math.exp(-((far / 0.2) ** 2)), 1);
      image.data.set([255, 236 + glass * 12, 192 + glass * 40, 255 * (1 - (1 - air) * (1 - road) * (1 - glass))], (j * cols + i) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

const picture = (url: string, name = '') => {
  const image = new Image();
  image.className = name;
  image.alt = '';
  image.draggable = false;
  image.src = url;
  return image;
};

const plain = (name: string) => {
  const made = document.createElement('div');
  made.className = name;
  return made;
};

export class Travel {
  readonly #root = document.querySelector<HTMLElement>('#travel')!;
  readonly #view = document.createElement('div');
  readonly #where = document.createElement('p');
  readonly #clock = document.createElement('p');
  readonly #strips: readonly { readonly strip: Strip; readonly canvas: HTMLCanvasElement; readonly image: HTMLImageElement }[];
  readonly #vans: Readonly<Record<'out' | 'home', HTMLImageElement>>;

  /** Fetches the pictures, so they're there when they're wanted. */
  constructor() {
    this.#view.className = 'view';
    this.#strips = STRIPS.map((strip) => {
      const canvas = document.createElement('canvas');
      canvas.className = 'strip';
      canvas.style.setProperty('--wide', String(strip.wide));
      canvas.style.setProperty('--tall', String(strip.tall));
      canvas.style.setProperty('--below', String(strip.below));
      canvas.style.animationDuration = `${strip.wide / strip.speed}s`;
      return { strip, canvas, image: picture(strip.url) };
    });
    this.#vans = { out: picture(rightUrl, 'out'), home: picture(leftUrl, 'home') };
    const van = plain('van');
    const body = document.createElement('div');
    const wheels = WHEEL.at.map((along) => {
      const wheel = plain('wheel');
      const { x, y } = hubAt(along);
      wheel.style.setProperty('--size', String(WHEEL.radius * 2));
      wheel.style.setProperty('--out', String(x));
      wheel.style.setProperty('--home', String(SIDE_ON.wide - x));
      wheel.style.setProperty('--up', String(y));
      wheel.append(picture(wheelUrl));
      return wheel;
    });
    body.append(this.#vans.out, this.#vans.home, ...wheels);
    van.append(body);
    const [far, trees, road, hedge, near] = this.#strips.map(({ canvas }) => canvas) as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
    const dusk = plain('dusk');
    // In front of the dark, or it couldn't be any brighter than it.
    const lamps = plain('van lamps');
    lamps.append(paintBeam());
    // What's all one colour, below the road and below the near hedge, stays where it is.
    this.#view.append(far, trees, plain('verge'), road, hedge, van, plain('bank'), near, dusk, lamps);
    const words = document.createElement('div');
    words.className = 'words';
    words.append(this.#where, this.#clock);
    this.#root.replaceChildren(this.#view, words);
  }

  /** Sets off. Resolves once there's something to see. */
  async show(home: boolean, when: When): Promise<void> {
    const { innerWidth: wide, innerHeight: tall } = window;
    const metre = Math.min(wide, tall) / 8;
    this.#root.classList.toggle('homeward', home);
    this.#paint(when.hour);
    this.#where.textContent = home ? 'Heading home' : 'Heading out';
    this.at(when);
    // Never kept waiting for a picture that isn't coming.
    const all = [
      ...[...this.#root.querySelectorAll('img')].map((image) => image.decode()),
      ...this.#strips.map(async ({ strip, canvas, image }) => {
        await image.decode();
        // Enough of them, end to end, that there's always one coming.
        const count = Math.ceil(wide / (strip.wide * metre)) + 1;
        const width = image.naturalWidth * count;
        if (canvas.width === width && canvas.height === image.naturalHeight) return;
        Object.assign(canvas, { width, height: image.naturalHeight });
        canvas.style.setProperty('--count', String(count));
        const ctx = canvas.getContext('2d')!;
        for (let i = 0; i < count; i++) ctx.drawImage(image, i * image.naturalWidth, 0);
      }),
    ];
    await Promise.race([Promise.allSettled(all), new Promise((done) => setTimeout(done, 1500))]);
    this.#root.hidden = false;
  }

  at({ day, hour }: When): void {
    this.#clock.textContent = clockWords(day, hour);
  }

  hide(): void {
    this.#root.hidden = true;
  }

  #paint(hour: number): void {
    const { tint } = new Sky(hour);
    const { r, g, b } = tint.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
    const light = r * 0.35 + g * 0.5 + b * 0.15;
    const { style } = this.#root;
    // One wash over everything, sky and all, so the haze between the trees goes dark with the rest of it.
    style.setProperty('--dusk', `rgba(${[r, g, b].map((v) => Math.round(v * 62)).join()}, ${Math.min((1 - light) * 1.05, 0.9).toFixed(2)})`);
    style.setProperty('--lamps', Math.max(0, 1 - light * 1.5).toFixed(2));
  }
}
