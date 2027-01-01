/**
 * The drive between places, seen from the side of the road. Putting up a whole street takes a few seconds, when
 * nothing else can be done, so all of this is pictures sliding past in CSS: a phone goes on moving those by itself.
 */
import { SRGBColorSpace } from 'three';
import { clockWords } from '../life/gauges';
import { Sky } from './sky';
import farUrl from './travel/far.webp?url';
import hedgeUrl from './travel/hedge.webp?url';
import leftUrl from './travel/left.webp?url';
import nearUrl from './travel/near.webp?url';
import rightUrl from './travel/right.webp?url';
import roadUrl from './travel/road.webp?url';
import treesUrl from './travel/trees.webp?url';
import wheelUrl from './travel/wheel.webp?url';

/** Each strip: how many metres it is from end to end, how tall, how far below the ground it starts, and how fast it goes by. */
const STRIPS = [
  { name: 'far', url: farUrl, wide: 60, tall: 9, below: -0.75, speed: 0.5 },
  { name: 'trees', url: treesUrl, wide: 30, tall: 8.4, below: -0.75, speed: 2.2 },
  { name: 'road', url: roadUrl, wide: 16, tall: 1.9, below: 0.55, speed: 7.5 },
  { name: 'hedge', url: hedgeUrl, wide: 24, tall: 7.4, below: -0.72, speed: 6.6 },
  { name: 'near', url: nearUrl, wide: 20, tall: 2.3, below: 2.02, speed: 13 },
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

export class Travel {
  readonly #root = document.querySelector<HTMLElement>('#travel')!;
  readonly #view = document.createElement('div');
  readonly #where = document.createElement('p');
  readonly #clock = document.createElement('p');
  readonly #strips: readonly { readonly strip: Strip; readonly root: HTMLElement }[];
  readonly #vans: Readonly<Record<'out' | 'home', HTMLImageElement>>;

  /** Fetches the pictures, so they're there when they're wanted. */
  constructor() {
    this.#view.className = 'view';
    this.#strips = STRIPS.map((strip) => {
      const root = document.createElement('div');
      root.className = `strip ${strip.name}`;
      const { style } = root;
      style.setProperty('--wide', String(strip.wide));
      style.setProperty('--tall', String(strip.tall));
      style.setProperty('--below', String(strip.below));
      style.animationDuration = `${strip.wide / strip.speed}s`;
      root.append(picture(strip.url));
      return { strip, root };
    });
    this.#vans = { out: picture(rightUrl, 'out'), home: picture(leftUrl, 'home') };
    const van = document.createElement('div');
    van.className = 'van';
    const body = document.createElement('div');
    body.append(this.#vans.out, this.#vans.home, picture(wheelUrl, 'wheel back'), picture(wheelUrl, 'wheel front'));
    van.append(body);
    const roots = this.#strips.map(({ root }) => root);
    const near = roots.pop()!;
    const dusk = document.createElement('div');
    dusk.className = 'dusk';
    // In front of the dark, or it couldn't be any brighter than it.
    const lamps = document.createElement('div');
    lamps.className = 'van lamps';
    lamps.append(paintBeam());
    this.#view.append(...roots, van, near, dusk, lamps);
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
    for (const { strip, root } of this.#strips) {
      // Enough of them, end to end, that there's always one coming.
      const count = Math.ceil(wide / (strip.wide * metre)) + 1;
      while (root.childElementCount < count) root.append(root.firstElementChild!.cloneNode());
    }
    this.#paint(when.hour);
    this.#where.textContent = home ? 'Heading home' : 'Heading out';
    this.at(when);
    // Never kept waiting for a picture that isn't coming.
    await Promise.race([Promise.all([...this.#root.querySelectorAll('img')].map((image) => image.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 1500))]);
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
