/**
 * The drive between places, seen from the side of the road. Putting up a whole street takes a few seconds, when
 * nothing else can be done, so all of this is pictures sliding past in CSS: a phone goes on moving those by itself.
 *
 * iPhones keep anything wider than `WIDEST` in `pieces.ts` as tiles, and only paint the ones that are about to be seen. With the game busy
 * they never get painted, so a hedge comes along with holes in it. So each strip is a row of small pieces, none of them big
 * enough for that, which are all painted before you set off and ride along together.
 */
import { SRGBColorSpace } from 'three';
import { clockWords } from '../life/gauges';
import { makeRng } from '../rng';
import { WHEEL } from './bodywork';
import { piecesOf } from './pieces';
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

/** Pieces are laid out this much smaller and then blown up, which is all the detail there is in the pictures, and a ninth of the memory. */
const SHRINK = 3;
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

/** How far the rain goes before it's the same again, in pixels: back past the van, and down. */
const RAIN_GOES = [-150, 420] as const;

export class Travel {
  readonly #root = document.querySelector<HTMLElement>('#travel')!;
  readonly #view = document.createElement('div');
  readonly #where = document.createElement('p');
  readonly #clock = document.createElement('p');
  readonly #strips: readonly { readonly strip: Strip; readonly run: HTMLElement; readonly image: HTMLImageElement }[];
  /** What they were last painted for. */
  #size = '';
  #painted: Promise<unknown> = Promise.resolve();
  readonly #rain: HTMLCanvasElement;
  readonly #vans: Readonly<Record<'out' | 'home', HTMLImageElement>>;

  /** Fetches the pictures, so they're there when they're wanted. */
  constructor() {
    this.#view.className = 'view';
    this.#root.style.setProperty('--shrink', String(SHRINK));
    this.#strips = STRIPS.map((strip) => ({ strip, run: plain('run'), image: picture(strip.url) }));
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
    const [far, trees, road, hedge, near] = this.#strips.map(({ strip, run }) => {
      const holder = plain('strip');
      holder.style.setProperty('--tall', String(strip.tall));
      holder.style.setProperty('--below', String(strip.below));
      holder.append(run);
      return holder;
    }) as HTMLElement[] as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const dusk = plain('dusk');
    this.#rain = document.createElement('canvas');
    const rain = plain('rain');
    rain.append(this.#rain);
    // In front of the dark, or it couldn't be any brighter than it.
    const lamps = plain('van lamps');
    lamps.append(paintBeam());
    // What's all one colour, below the road and below the near hedge, stays where it is.
    // The fog's thicker between you and what's further off.
    this.#view.append(far, plain('fog far'), trees, plain('fog mid'), plain('verge'), road, hedge, van, plain('bank'), near, plain('fog'), rain, dusk, lamps);
    const words = document.createElement('div');
    words.className = 'words';
    words.append(this.#where, this.#clock);
    this.#root.replaceChildren(this.#view, words);
    this.#lay();
  }

  /** Sheets of it, slanting back past the van. It's painted so that moving it one length along is the same picture again. */
  #pour(much: number): void {
    const canvas = this.#rain;
    const { innerWidth, innerHeight } = window;
    const long = Math.max(innerWidth, innerHeight);
    const [across, down] = RAIN_GOES;
    const wide = long - across;
    Object.assign(canvas, { width: wide, height: long + down });
    const ctx = canvas.getContext('2d')!;
    const rng = makeRng(77);
    const count = Math.round((wide * down * much) / 2100);
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const near = rng() ** 2;
      const [x, y, length] = [rng() * (wide - across * 4), rng() * down, 14 + near * 46];
      ctx.strokeStyle = `rgba(214,224,230,${(0.1 + near * 0.2).toFixed(3)})`;
      ctx.lineWidth = 0.8 + near * 1.1;
      for (let on = -1; (on - 1) * down < long + down; on++) {
        const [px, py] = [x + on * across, y + on * down];
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (length * across) / down, py + length);
        ctx.stroke();
      }
    }
  }

  /** Paints every piece of every strip, for a phone held either way up. Nothing, if they're already done. */
  #lay(): Promise<unknown> {
    const { innerWidth, innerHeight } = window;
    const [short, long] = [Math.min(innerWidth, innerHeight), Math.max(innerWidth, innerHeight)];
    const size = `${short} ${long}`;
    if (!short || size === this.#size) return this.#painted;
    this.#size = size;
    return (this.#painted = Promise.allSettled(
      this.#strips.map(async ({ strip, run, image }) => {
        await image.decode();
        const { naturalWidth: pixels, naturalHeight: height } = image;
        const { goes, pieces } = piecesOf(strip, pixels, long, short / 8);
        const metres = (v: number) => String((v / pixels) * strip.wide);
        run.style.setProperty('--goes', String(goes));
        run.style.animationDuration = `${goes / strip.speed}s`;
        run.replaceChildren(
          ...pieces.map(({ from, pixels: width }) => {
            const canvas = document.createElement('canvas');
            Object.assign(canvas, { width, height });
            canvas.style.setProperty('--from', metres(from));
            canvas.style.setProperty('--long', metres(width));
            const ctx = canvas.getContext('2d')!;
            for (let x = -(from % pixels); x < width; x += pixels) ctx.drawImage(image, x, 0);
            return canvas;
          }),
        );
      }),
    ));
  }

  /** Sets off. Resolves once there's something to see. */
  async show(home: boolean, when: When, { rain = 0, cloud = 0, fog = 0 } = {}): Promise<void> {
    this.#root.classList.toggle('homeward', home);
    this.#paint(when.hour, cloud, fog);
    const { style } = this.#root;
    style.setProperty('--fog', Math.max(fog, rain * 0.35).toFixed(2));
    style.setProperty('--goes-x', `${RAIN_GOES[0]}px`);
    style.setProperty('--goes-y', `${RAIN_GOES[1]}px`);
    this.#root.classList.toggle('raining', rain > 0.05);
    if (rain > 0.05) this.#pour(rain);
    this.#where.textContent = home ? 'Heading home' : 'Heading out';
    this.at(when);
    // Never kept waiting for a picture that isn't coming.
    const all = [this.#lay(), ...[...this.#root.querySelectorAll('img')].map((image) => image.decode())];
    await Promise.race([Promise.allSettled(all), new Promise((done) => setTimeout(done, 3000))]);
    this.#root.hidden = false;
  }

  at({ day, hour }: When): void {
    this.#clock.textContent = clockWords(day, hour);
  }

  hide(): void {
    this.#root.hidden = true;
    Object.assign(this.#rain, { width: 0, height: 0 });
  }

  #paint(hour: number, cloud: number, fog: number): void {
    const { tint } = new Sky(hour, cloud, fog);
    const { r, g, b } = tint.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
    const light = r * 0.35 + g * 0.5 + b * 0.15;
    const { style } = this.#root;
    // One wash over everything, sky and all, so the haze between the trees goes dark with the rest of it.
    style.setProperty('--dusk', `rgba(${[r, g, b].map((v) => Math.round(v * 62)).join()}, ${Math.min((1 - light) * 1.05, 0.9).toFixed(2)})`);
    style.setProperty('--lamps', Math.max(0, 1 - light * 1.5).toFixed(2));
  }
}
