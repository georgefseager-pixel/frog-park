/** What the light is like at any hour. Pictures of the sky are painted for daytime, and tinted for the rest. */
import { Color, MathUtils } from 'three';
import { SKY_HOURS } from '../tuning';

/** Colours are multiplied in, and strengths are shares of what there is at noon. */
type Look = {
  readonly sun: string;
  readonly sunShare: number;
  /** What comes in at the windows. */
  readonly sky: string;
  readonly skyShare: number;
  /** The general glow, from above and from below. */
  readonly above: string;
  readonly below: string;
  readonly glow: number;
  /** What the sky, the mist and the view from the windows are multiplied by. */
  readonly tint: string;
  readonly dust: number;
};

const DAY: Look = { sun: '#ffd9a0', sunShare: 1, sky: '#cfd9de', skyShare: 1, above: '#c9ced0', below: '#978774', glow: 1, tint: '#ffffff', dust: 1 };
/** The sun's place is the moon's at night, so shadows fall the same way. Dark, but never too dark to see a shape. */
const NIGHT: Look = { sun: '#93aee0', sunShare: 0.12, sky: '#8ea8d8', skyShare: 0.2, above: '#7d8fb8', below: '#566078', glow: 0.88, tint: '#303d5c', dust: 0 };

const STOPS: readonly (readonly [hour: number, look: Look])[] = [
  [0, NIGHT],
  [SKY_HOURS.dawn, NIGHT],
  [6.3, { sun: '#ffb98a', sunShare: 0.36, sky: '#bcc0d4', skyShare: 0.55, above: '#a9aabb', below: '#7c7068', glow: 0.72, tint: '#a89aa0', dust: 0.4 }],
  [SKY_HOURS.day, DAY],
  [SKY_HOURS.evening, DAY],
  [18.5, { sun: '#ffae62', sunShare: 0.92, sky: '#dccbbb', skyShare: 0.8, above: '#c8b8a8', below: '#94775a', glow: 0.9, tint: '#f0c49a', dust: 1 }],
  [SKY_HOURS.dusk, { sun: '#ef7c55', sunShare: 0.34, sky: '#a5a3c0', skyShare: 0.48, above: '#9a94a8', below: '#6c5b58', glow: 0.74, tint: '#96757f', dust: 0.4 }],
  [SKY_HOURS.night, NIGHT],
  [24, NIGHT],
];

export class Sky {
  readonly sun = new Color();
  readonly sky = new Color();
  readonly above = new Color();
  readonly below = new Color();
  readonly tint = new Color();
  sunShare = 1;
  skyShare = 1;
  glow = 1;
  dust = 1;
  readonly #other = new Color();

  constructor(hour: number, cloud = 0, fog = 0) {
    this.at(hour, cloud, fog);
  }

  /** Sets it to an hour of the day, with so much cloud, fog and lightning, each from 0 to 1. */
  at(hour: number, cloud = 0, fog = 0, flash = 0): this {
    const next = Math.max(STOPS.findIndex(([when]) => when > hour), 1);
    const [[from, a], [to, b]] = [STOPS[next - 1]!, STOPS[next]!];
    const t = MathUtils.smoothstep(hour, from, to);
    for (const name of ['sun', 'sky', 'above', 'below', 'tint'] as const) this[name].set(a[name]).lerp(this.#other.set(b[name]), t);
    for (const name of ['sunShare', 'skyShare', 'glow', 'dust'] as const) this[name] = MathUtils.lerp(a[name], b[name], t);
    if (cloud) this.#dull(cloud);
    if (fog) this.#whiten(fog);
    if (flash) this.#light(flash);
    return this;
  }

  #dull(cloud: number): void {
    // Flat and grey, with hardly a shadow.
    this.sunShare *= 1 - cloud * 0.86;
    this.skyShare *= 1 - cloud * 0.22;
    this.glow *= 1 - cloud * 0.08;
    this.dust *= 1 - cloud;
    for (const name of ['sky', 'above', 'tint'] as const) {
      const colour = this[name];
      const grey = (colour.r + colour.g + colour.b) / 3;
      colour.lerp(this.#other.setRGB(grey * 0.94, grey, grey * 1.05), cloud * 0.8);
    }
    // The picture's a warm one, so it takes some blue to make it look like rain.
    this.tint.multiply(this.#other.setRGB(1 - cloud * 0.42, 1 - cloud * 0.33, 1 - cloud * 0.2));
  }

  /** The sun hardly gets through it, and what light there is comes from all round. */
  #whiten(fog: number): void {
    this.sunShare *= 1 - fog * 0.84;
    this.skyShare *= 1 - fog * 0.1;
    this.dust *= 1 - fog;
    for (const name of ['sky', 'above'] as const) {
      const colour = this[name];
      const grey = (colour.r + colour.g + colour.b) / 3;
      colour.lerp(this.#other.setRGB(grey, grey, grey), fog * 0.6);
    }
    this.tint.multiply(this.#other.setRGB(1 - fog * 0.13, 1 - fog * 0.03, 1 + fog * 0.16));
  }

  /** Lightning, which is as good as day for a moment. */
  #light(flash: number): void {
    this.skyShare += flash * 1.5;
    this.glow += flash * 0.9;
    // Blue enough to stand up to how warm the picture is.
    this.tint.lerp(this.#other.setRGB(1.02, 1.12, 1.4), flash * 0.8);
    for (const name of ['sky', 'above'] as const) this[name].lerp(this.#other.set('#dfe8ff'), flash);
  }
}
