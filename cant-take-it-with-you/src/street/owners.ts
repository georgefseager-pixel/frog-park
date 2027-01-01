/** Who used to live there. Nobody's ever told: it's only in what they left behind. */
import type { TypeKey } from '../items/catalogue';
import type { ContentKind } from '../rummage/fill';
import type { Rng } from '../rng';
import { HOME_SHARES, LEFT } from '../tuning';

export type Trait = 'clocks' | 'taxidermy' | 'prepper' | 'toys' | 'garden' | 'music' | 'diver' | 'birds' | 'stars' | 'magic' | 'railway' | 'signs';

/** Things, and how likely each is next to the others. */
export type Odds = Readonly<Partial<Record<TypeKey, number>>>;

export type Interest = {
  /** Out on shelves and tops. */
  readonly shown: Odds;
  /** Up on the walls. */
  readonly hung?: Odds;
  /** On the floor, where there's room. The first is the big one, and there's only ever one of those. */
  readonly stood?: readonly TypeKey[];
  /** What's in a box of it. */
  readonly box: ContentKind;
  /** Any sort of person might have been this, or you'd have to wonder. */
  readonly odd: boolean;
};

export const INTERESTS: Readonly<Record<Trait, Interest>> = {
  clocks: { shown: { mantelClock: 5, alarmClock: 6, wallClock: 1 }, hung: { wallClock: 1 }, stood: ['longcase'], box: 'clockwork', odd: false },
  taxidermy: { shown: { stuffedFox: 3, stuffedOwl: 5 }, hung: { stagHead: 1 }, box: 'specimens', odd: true },
  prepper: { shown: { tin: 5, bottle: 5, batteries: 4, jar: 2, longLife: 2 }, stood: ['jerrycan'], box: 'stash', odd: false },
  toys: { shown: { toyRobot: 4, toyCar: 5, rabbit: 3, bear: 3, figure: 4 }, box: 'playroom', odd: false },
  garden: { shown: { gnome: 3, seeds: 5, plant: 3, wateringCan: 2 }, stood: ['wateringCan', 'gnome'], box: 'potting', odd: false },
  music: { shown: { record: 5, recordPlayer: 1.5, radio: 2 }, stood: ['guitar'], box: 'songs', odd: false },
  diver: { shown: { divingHelmet: 3, flippers: 2, globe: 1 }, stood: ['divingHelmet'], box: 'depths', odd: true },
  birds: { shown: { birdcage: 3, binoculars: 3, stuffedOwl: 0.5 }, stood: ['birdcage'], box: 'hide', odd: false },
  stars: { shown: { globe: 3, binoculars: 2, alarmClock: 0.6 }, stood: ['telescope'], box: 'night', odd: false },
  magic: { shown: { topHat: 4, cards: 5, rabbit: 3 }, box: 'tricks', odd: true },
  railway: { shown: { locomotive: 6, track: 3, toyCar: 1 }, stood: ['railway'], box: 'sidings', odd: false },
  signs: { shown: { cone: 2, toyCar: 2 }, hung: { roadSign: 1 }, stood: ['cone'], box: 'verge', odd: true },
};
export const TRAITS = Object.keys(INTERESTS) as Trait[];

/** How much of it there is: a whole room, a few things about the place, or one box somebody put away. */
export type Keenness = 'room' | 'about' | 'box';
/** What else happened there. */
export type Since = 'nothing' | 'rummaged' | 'looted' | 'hideout';
export type Owner = { readonly traits: readonly { readonly trait: Trait; readonly keenness: Keenness }[]; readonly since: Since };

export function someone(rng: Rng): Owner {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;
  const keenness = (): Keenness => {
    const roll = rng();
    return roll < 0.4 ? 'room' : roll < 0.75 ? 'about' : 'box';
  };
  const roll = rng();
  const after = rng();
  const since: Since = after < LEFT.looted ? 'looted' : after < LEFT.looted + LEFT.rummaged ? 'rummaged' : after < LEFT.looted + LEFT.rummaged + LEFT.hideout ? 'hideout' : 'nothing';
  if (roll < HOME_SHARES.ordinary) return { traits: [], since };
  const plain = pick(TRAITS.filter((trait) => !INTERESTS[trait].odd));
  if (roll < HOME_SHARES.ordinary + HOME_SHARES.oneTrait) return { traits: [{ trait: pick(TRAITS), keenness: keenness() }], since };
  const odd = pick(TRAITS.filter((trait) => INTERESTS[trait].odd));
  // They can't both have the spare room.
  const first = keenness();
  return { traits: [{ trait: plain, keenness: first }, { trait: odd, keenness: first === 'room' ? (rng() < 0.5 ? 'about' : 'box') : keenness() }], since };
}
