/**
 * What shops, pubs and cafes are fitted out with, and what's left on the shelves. It goes in after everything else, by dice of
 * its own. Whoever lived upstairs is somebody else's business.
 */
import { frontOfShop, type Trade } from '../house/plan';
import { typeOf, type TypeKey } from '../items/catalogue';
import { RACKS } from '../items/racks';
import { makeRng } from '../rng';
import { oneOf, whole, type ContentKind } from '../rummage/fill';
import { STOCK } from '../tuning';
import { FACES, frontOf, outlineOf } from './floor';
import type { House, Thing } from './furnish';
import type { Odds, Owner } from './owners';

const turned = (face: number) => [Math.sin((face * Math.PI) / 180), Math.cos((face * Math.PI) / 180)] as const;
/** Standing up with its spine out, where a thing can. */
const SPINE = 2;
const SPINES: readonly TypeKey[] = ['book', 'film', 'gameCase', 'record', 'lessonBook'];

class Shop {
  readonly room: number;
  /** How much of it's still there. */
  readonly left: number;
  readonly #had = new Map<TypeKey, number>();

  constructor(
    readonly house: House,
    readonly trade: Trade,
    owner: Owner,
  ) {
    this.room = house.of('shop');
    this.left = STOCK.left[owner.since];
  }

  get middle(): { x: number; z: number } {
    const { x0, x1, z0, z1 } = this.house.plan.rooms[this.room]!;
    return { x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
  }

  /** Somewhere to pay, with room behind it to stand. More than one go end to end. */
  counter(variation: number, many = 1, wall?: 'back' | 'left' | 'right'): Thing[] {
    const { house, room } = this;
    const floor = house.floor(room);
    const { x0, x1, z0, z1 } = floor.room;
    const [wide, high, deep] = typeOf('counter').size;
    const behind = 0.72;
    const spots: { score: number; list: { x: number; z: number; face: number }[] }[] = [];
    for (const side of wall ? [wall] : (['left', 'right', 'back'] as const)) {
      const face = FACES[side];
      const along = side !== 'back';
      const [from, to] = along ? [z0, z1] : [x0, x1];
      const run = wide * many;
      const line = side === 'left' ? x0 + behind + deep / 2 : side === 'right' ? x1 - behind - deep / 2 : z1 - behind - deep / 2;
      for (let at = from + run / 2 + 0.04; at <= to - run / 2 - 0.04; at += 0.1) {
        const list = Array.from({ length: many }, (_, i) => {
          const off = at + (i - (many - 1) / 2) * wide;
          return along ? { x: line, z: off, face } : { x: off, z: line, face };
        });
        // At the back of the shop, and up against a wall at one end.
        const deepIn = along ? (at - from) / (to - from) : 0.8;
        spots.push({ score: deepIn * 1.4 + house.rng() * 0.5 - Math.min(at - from, to - at) * 0.1, list });
      }
    }
    for (const { list } of spots.sort((a, b) => b.score - a.score)) {
      if (!list.every((spot) => floor.free(outlineOf({ ...spot, wide, deep, high }), high) && floor.open(frontOf({ ...spot, face: spot.face + 180, wide, deep, high }, 0.62, -0.5)))) continue;
      const made: Thing[] = [];
      for (const spot of list) {
        // It's whoever's behind it that has to be able to get there.
        if (!floor.put({ ...spot, face: spot.face + 180, wide, deep, high }, 0)) break;
        floor.keep(frontOf({ ...spot, face: spot.face + 180, wide, deep, high }, 0.6, -0.6));
        const thing = house.add('counter', room, { how: 'stand', ...spot }, variation);
        house.top(thing, room, wide - 0.1, 0.5);
        made.push(thing);
      }
      if (made.length) return made;
    }
    return [];
  }

  /** Shelves round the walls until there's no more room, and then back to back down the middle. */
  shelves(variation: number, many: number, type: TypeKey = 'shopShelves'): Thing[] {
    const { house, room } = this;
    const units: Thing[] = [];
    while (units.length < many) {
      // Next to another, rather than dotted about.
      const unit = house.against(type, room, (_, along, x, z) => {
        const near = Math.min(...units.map(({ at }) => (at.how === 'stand' ? Math.hypot(at.x - x, at.z - z) : 9)), 9);
        return (near < 1.06 ? 0.7 : 0) + along * 0.02;
      }, { variation });
      if (!unit) break;
      units.push(unit);
    }
    if (units.length < many && type === 'shopShelves') {
      const { x, z } = this.middle;
      const deep = typeOf(type).size[2];
      for (const [dx, dz] of [[0, 0], [0.4, 0.2], [-0.4, 0.2], [0, 0.5], [0.6, -0.2]] as const) {
        const one = house.stand(type, room, x + dx, z + dz + deep / 2 + 0.01, 0, variation);
        if (!one) continue;
        units.push(one);
        const other = house.stand(type, room, x + dx, z + dz - deep / 2 - 0.01, 180, variation);
        if (other) units.push(other);
        break;
      }
    }
    return units;
  }

  /** Fills one shelf with a sort of thing. What's gone has left gaps. */
  row(unit: Thing, level: number, of: Odds, left = this.left): void {
    const { house } = this;
    for (let misses = 0; misses < 3; ) {
      const type = oneOf(house.rng, of);
      const spine = SPINES.includes(type) && house.chance(0.9);
      for (let n = spine ? whole(house.rng, [3, 7]) : 1; n > 0; n--) {
        const [wide] = typeOf(type).size;
        const had = this.#had.get(type) ?? 0;
        if (had >= (STOCK.most[type] ?? 99)) misses++;
        if (!house.chance(left) || had >= (STOCK.most[type] ?? 99)) {
          house.skip(unit, level, spine ? 0.03 : Math.max(wide * 0.8, 0.07));
          if (house.chance(0.25)) misses++;
          continue;
        }
        if (!house.line(unit, level, type, { rest: spine ? SPINE : 0, gap: spine ? (n === 1 ? 0.05 : 0.002) : house.between(0.02, 0.07) })) misses++;
        else this.#had.set(type, had + 1);
      }
    }
  }

  /** Each shelf of each unit has one sort of thing on it, working through the list. */
  stock(units: readonly Thing[], sorts: readonly Odds[], left = this.left): void {
    let n = Math.floor(this.house.rng() * sorts.length);
    for (const unit of units) for (const level of RACKS[unit.type]!.levels.keys()) {
      if (this.house.chance(STOCK.bare)) continue;
      this.row(unit, level, sorts[n++ % sorts.length]!, left);
    }
  }

  /** Along the shelf inside the front window, for anyone going past. */
  window(of: Odds, many: readonly [number, number]): void {
    const { house, room } = this;
    const glass = frontOfShop(house.plan, room);
    if (!glass) return;
    const { at, width, bottom } = glass;
    const z = house.plan.rooms[room]!.z0;
    const from = at - width / 2 + 0.08;
    const count = whole(house.rng, [Math.max(Math.round(many[0] * this.left), 1), Math.max(Math.round(many[1] * this.left), 1)]);
    const each = (width - 0.16) / count;
    for (let i = 0; i < count; i++) {
      const type = oneOf(house.rng, of);
      const [wide, high, deep] = typeOf(type).size;
      if (wide > each - 0.02 || deep > 0.29 || high > 0.5) continue;
      house.add(type, room, { how: 'set', x: from + (i + 0.5) * each + house.between(-0.5, 0.5) * (each - wide) * 0.6, z: z + 0.035, from: bottom + 0.5, face: 180 + Math.round(house.between(-14, 14)), rest: 0 });
    }
  }

  /** So many of them, wherever there's a top to put them on. */
  about(of: Odds, many: readonly [number, number]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) if (this.house.chance(this.left)) this.house.about(this.room, oneOf(this.house.rng, of));
  }

  onCounter(type: TypeKey, variation?: number): Thing | null {
    const tops = (this.house.tops.get(this.room) ?? []).filter(({ under }) => under?.type === 'counter');
    for (const top of tops) {
      const thing = this.house.onto(top, type, variation);
      if (thing) return thing;
    }
    return null;
  }

  hung(of: Odds, many: readonly [number, number], likes?: Parameters<House['hang']>[2]): void {
    for (let i = whole(this.house.rng, many); i > 0; i--) {
      const type = oneOf(this.house.rng, of);
      // Nobody needs telling the time twice.
      if (type !== 'wallClock' || !this.house.things.some((thing) => thing.type === type && thing.room === this.room)) this.house.hang(type, this.room, likes);
    }
  }

  /** Something big, if there's floor left for it. */
  big(type: TypeKey, variation?: number): Thing | null {
    return this.house.against(type, this.room, undefined, variation === undefined ? {} : { variation });
  }

  /** In front of the shop, where you'd have to walk round it. */
  board(variation: number): void {
    const { house } = this;
    const { outer, gate } = house.plan.houses[house.index]!;
    const side = house.chance(0.5) ? 1 : -1;
    const x = Math.min(Math.max(gate + side * house.between(1.15, 1.6), outer.x0 + 0.4), outer.x1 - 0.4);
    if (Math.abs(x - gate) < 0.9) return;
    house.add('aBoard', this.room, { how: 'set', x, z: outer.z0 - 0.5, from: 0.5, face: 180 + Math.round(house.between(-12, 12)), rest: 0 }, variation);
  }

  /** Boxes, either in the room behind or on the floor of the shop. */
  boxes(kinds: readonly ContentKind[], many: readonly [number, number]): void {
    const { house } = this;
    const back = house.of('stock');
    for (let i = whole(house.rng, many); i > 0; i--) {
      const box = house.against('cardboardBox', back >= 0 && house.chance(0.85) ? back : this.room);
      if (box) house.put(box, 0, house.pick(kinds));
    }
  }

  /** The room at the back, for shops that have one. */
  behind(sorts: readonly Odds[], left: number): void {
    const { house } = this;
    const room = house.of('stock');
    if (room < 0) return;
    const units: Thing[] = [];
    for (let i = whole(house.rng, [1, 2]); i > 0; i--) {
      const unit = house.against('shopShelves', room, undefined, { variation: 0 });
      if (unit) units.push(unit);
    }
    this.stock(units, sorts, left);
    if (house.chance(0.5)) house.loose('bucket', room);
    if (house.chance(0.4)) house.hang('wallClock', room);
  }
}

const ORNAMENTS: Odds = { knickKnack: 4, vase: 2, teapot: 2.4, mug: 2.4, photo: 1.2, mantelClock: 0.6, shipInBottle: 0.5, globe: 0.5, plate: 1, alarmClock: 0.6, glass: 0.8 };
const SOFT: Odds = { pudge: 3, folk: 2.4, bear: 2, rabbit: 1.6, fieldToy: 2.4, doll: 1.4 };
const ACTION: Odds = { hero: 3, dinosaur: 2.4, cityMonster: 1.2, mecha: 1.4, saucer: 1.2, toyRobot: 1, figure: 2.2 };
const SMALL: Odds = { fenling: 5, figure: 3, toyCar: 4, duck: 3 };
const PLAY: Odds = { plaything: 3, toyCar: 2, locomotive: 2, track: 1, toyGun: 1, toySword: 0.6, cards: 1 };

const FITTED: Readonly<Record<Trade, (shop: Shop) => void>> = {
  charity: (shop) => {
    const { house, room } = shop;
    shop.counter(house.pick([0, 1]));
    shop.onCounter('till', 0);
    // Whatever's been handed in.
    for (const type of ['armchair', 'floorLamp', 'dummy'] as const) if (house.chance(0.6)) shop.big(type);
    if (house.chance(0.3)) shop.big(house.pick(['dollsHouse', 'telescope', 'longcase', 'chest', 'blanketBox']));
    const cases = shop.shelves(0, house.pick([1, 1, 2]), 'bookcase');
    for (const unit of cases) for (const level of [0, 1, 2, 3, 4]) shop.row(unit, level, house.chance(0.25) ? { comic: 1 } : { book: 5, film: 2, lessonBook: 0.5, gameCase: 0.3 });
    shop.stock(shop.shelves(0, 4), [ORNAMENTS, SOFT, { ...ORNAMENTS, lampshade: 1.5, tableLamp: 1.5 }, { record: 3, film: 2, boxSet: 0.3, gameCase: 0.5, cartridge: 0.3 }, { ...ACTION, ...SMALL, ...PLAY }, { glass: 2, mug: 3, plate: 2, teapot: 1, tankard: 0.6 }], shop.left * 0.85);
    shop.window({ ...ORNAMENTS, ...SOFT, radio: 1, lampshade: 1, tableLamp: 1, stuffedOwl: 0.3, stuffedFox: 0.2, binoculars: 0.5, topHat: 0.4 }, [5, 8]);
    shop.hung({ picture: 4, poster: 1.5, mirror: 1, wallClock: 1, guitar: 0.3, coat: 1.6 }, [3, 5]);
    shop.boxes(['clothes', 'packed', 'shoes', 'toys', 'songs', 'crockery', 'tricks'], [2, 4]);
    shop.behind([ORNAMENTS, { book: 3, film: 1 }, { ...PLAY, ...SMALL }], shop.left * 0.5);
    for (let i = whole(house.rng, [0, 2]); i > 0; i--) house.loose(oneOf(house.rng, { suitcase: 1, holdall: 0.5, schoolBag: 1, shoes: 2, umbrella: 1, coat: 1 }), room);
    if (house.chance(0.4)) shop.onCounter('knickKnack');
  },
  toys: (shop) => {
    const { house } = shop;
    shop.counter(1);
    shop.onCounter('till', 0);
    if (house.chance(STOCK.giantToy)) shop.big('giantToy');
    if (house.chance(0.7)) shop.big('dollsHouse');
    shop.stock(shop.shelves(0, 7), [SOFT, ACTION, SMALL, PLAY, SOFT, { comic: 2, gameCase: 1, cards: 1 }, { fenling: 1 }, { figure: 3, toyCar: 1 }]);
    shop.window({ ...SOFT, ...ACTION, locomotive: 1, duck: 1 }, [6, 9]);
    shop.hung({ poster: 1 }, [2, 3]);
    shop.about({ fenling: 2, duck: 2, figure: 1, comic: 1 }, [1, 2]);
    // They gave these away at the till.
    if (house.chance(STOCK.guide)) shop.onCounter('setGuide') ?? house.about(shop.room, 'setGuide');
    if (house.chance(0.35)) house.loose('toySword', shop.room);
    shop.boxes(['toys', 'playroom', 'sidings'], [1, 3]);
    shop.behind([SOFT, { toyCar: 1, figure: 1 }, { ...PLAY }], shop.left * 0.6);
  },
  books: (shop) => {
    const { house } = shop;
    shop.counter(0);
    shop.onCounter('till', 1);
    if (house.chance(0.75)) house.amid('armchair', shop.room, (x, z) => -Math.hypot(x - shop.middle.x, z - shop.middle.z) * 0.2, [0, 90, 180, 270]);
    const cases = shop.shelves(0, 8, 'bookcase');
    cases.forEach((unit, i) => {
      for (const level of [0, 1, 2, 3, 4]) if (!house.chance(STOCK.bare * 0.6)) shop.row(unit, level, i === 0 ? { comic: 4, book: 1 } : { book: 30, lessonBook: 0.6, globe: 0.2, knickKnack: 0.3 }, shop.left * 0.72);
    });
    if (house.chance(0.6)) shop.big('floorLamp');
    shop.window({ book: 4, globe: 1.4, mantelClock: 0.5, shipInBottle: 0.8, knickKnack: 1, lessonBook: 1 }, [5, 8]);
    shop.hung({ picture: 3, poster: 1.5, wallClock: 0.6 }, [1, 3]);
    shop.about({ mug: 2, book: 3, glasses: 2, newspaper: 1 }, [2, 4]);
    shop.boxes(['papers', 'night', 'hide'], [1, 2]);
    shop.behind([{ book: 1 }, { book: 2, comic: 1 }], shop.left * 0.5);
  },
  music: (shop) => {
    const { house, room } = shop;
    shop.counter(1);
    shop.onCounter('till', 0);
    if (house.chance(STOCK.jukebox)) shop.big('jukebox');
    for (let i = whole(house.rng, [0, 2]); i > 0; i--) house.hang('guitar', room);
    for (const type of ['keyboard', 'violin'] as const) if (house.chance(0.35)) house.about(room, type) ?? house.loose(type, room);
    shop.stock(shop.shelves(0, 6), [{ record: 1 }, { record: 5, lessonBook: 1 }, { film: 1, boxSet: 0.12 }, { gameCase: 3, cartridge: 1, film: 1, boxSet: 0.2 }, { radio: 1, recordPlayer: 0.5, controller: 0.5, console: 0.15, handheld: 0.15, filmPlayer: 0.4 }]);
    shop.window({ record: 4, radio: 1, recordPlayer: 0.6, film: 1, gameCase: 1 }, [4, 7]);
    shop.hung({ poster: 1 }, [2, 4]);
    shop.about({ record: 2, cartridge: 1, batteries: 1, mug: 1 }, [1, 3]);
    shop.boxes(['songs'], [1, 2]);
    shop.behind([{ record: 1 }, { film: 2, record: 1 }], shop.left * 0.5);
  },
  corner: (shop) => {
    const { house } = shop;
    shop.counter(0);
    shop.onCounter('till', 0);
    // Everybody thought of it, and the good things went first.
    const food: Odds = { tin: 4, packet: 1.4, jar: 1.6, longLife: 1, bread: 1.6, bottle: 1.6 };
    const gone = shop.left * STOCK.food;
    const units = shop.shelves(0, 7);
    shop.stock(units, [food, { toiletRoll: 2, soap: 2, toothpaste: 1.4, toothbrush: 1, washingUpBowl: 0.3, bucket: 0.2 }, food, { newspaper: 2, comic: 3, cards: 1, batteries: 0.8 }, { milk: 2, cheese: 1, eggs: 1, fruit: 2, potatoes: 1, onions: 1 }, { mug: 1, glass: 1, seeds: 2, knickKnack: 0.6, duck: 1, matches: 1.4, lighter: 1 }], gone);
    shop.window({ newspaper: 1, tin: 0.6, duck: 1, milkBottle: 2, plant: 1 }, [2, 5]);
    for (const type of ['cigarettes', 'lighter', 'batteries', 'newspaper'] as const) if (house.chance(0.6 * shop.left)) shop.onCounter(type);
    shop.hung({ wallClock: 1, poster: 1 }, [1, 2]);
    shop.boxes(['stash', 'bottles', 'dry', 'tins'], [1, 2]);
    shop.behind([food, { toiletRoll: 1 }], gone * 0.8);
    if (house.chance(0.5)) shop.board(1);
  },
  cafe: (shop) => {
    const { house, room } = shop;
    shop.counter(house.pick([0, 1]));
    if (house.chance(0.35)) {
      const machine = shop.onCounter('espresso');
      if (machine) {
        machine.level = { beans: house.chance(0.4) ? whole(house.rng, [1, 6]) : 0, water: 0 };
        shop.about({ beans: 1 }, [1, 1]);
      }
    }
    shop.onCounter('till', house.pick([0, 1]));
    tables(shop, [4, 5], { mug: 4, plate: 3, newspaper: 1.4, cutlery: 2, jar: 0.3, glasses: 0.5 });
    const [unit] = shop.shelves(1, 1);
    if (unit) shop.stock([unit], [{ mug: 3, glass: 1 }, { plate: 2, mug: 1 }, { teapot: 2, jar: 1, packet: 0.5, knickKnack: 0.6 }, { beans: 2, jar: 0.5, tin: 0.5, longLife: 0.4, glass: 2 }]);
    shop.window({ plant: 2, knickKnack: 1, teapot: 1.4, mug: 1 }, [2, 5]);
    shop.hung({ picture: 4, poster: 1.4, wallClock: 1, mirror: 0.6 }, [3, 5]);
    shop.boxes(['dry', 'crockery', 'crockery', 'stash', 'table'], [1, 2]);
    shop.behind([{ tin: 1, glass: 2, longLife: 0.5, teaTowel: 1 }, { mug: 1, plate: 1 }], shop.left * 0.4);
    if (house.chance(0.25)) house.loose('radio', room);
    shop.board(house.pick([0, 2]));
  },
  pub: (shop) => {
    const { house, room, left } = shop;
    const bars = shop.counter(2, 2, 'back');
    const wide = bars.length;
    for (const bar of bars) {
      // Two pumps on each, and somebody's last drink.
      if (bar.at.how !== 'stand') continue;
      for (const across of [-0.3, 0.02]) house.add('beerPump', room, { how: 'on', under: bar, across, out: -0.08, turn: 180, rest: 0 });
      const { x, z, face } = bar.at;
      const [fx, fz] = turned(face);
      const [sx, sz] = [fz, -fx];
      const tint = house.pick([0, 1]);
      for (const along of [-0.42, 0.24]) if (house.chance(0.85)) house.stand('barStool', room, x + fx * 0.56 + sx * along, z + fz * 0.56 + sz * along, house.pick([0, 90]), tint, 0);
    }
    if (wide) shop.onCounter('till', 1);
    // Behind it, where you'd keep the good stuff.
    const units = shop.shelves(1, 1);
    shop.stock(units, [{ tankard: 3, glass: 3 }, { bottle: 2, glass: 2, shipInBottle: 0.4, knickKnack: 0.6 }], left * 0.8);
    const machine = house.rng();
    if (machine < STOCK.pinball) shop.big('pinball');
    else if (machine < STOCK.pinball + STOCK.arcade) shop.big('arcade');
    if (house.chance(STOCK.jukebox)) shop.big('jukebox');
    for (const { type, at } of house.things) if ((type === 'pinball' || type === 'jukebox') && at.how === 'stand' && house.chance(0.5)) house.about(room, 'fuse');
    for (const thing of house.things) if (['pinball', 'jukebox', 'arcade'].includes(thing.type) && thing.room === room && house.chance(0.55)) house.add('fuse', room, { how: 'in', unit: thing, drawer: 0 });
    house.hang('dartboard', room);
    tables(shop, [5, 7], { glass: 4, tankard: 2, ashtray: 1, cards: 1, glasses: 0.5, newspaper: 1, cigarettes: 0.4, lighter: 0.4 });
    shop.hung({ picture: 5, pubSign: 1, stagHead: 1, mirror: 1, wallClock: 0.6, poster: 0.6 }, [4, 6]);
    shop.about({ shipInBottle: 2, tankard: 2, knickKnack: 1, stuffedFox: 0.5, stuffedOwl: 0.5, mantelClock: 0.8, photo: 1, glass: 2, teaTowel: 1 }, [3, 6]);
    shop.boxes(['bottles', 'stash', 'crockery', 'tricks'], [1, 3]);
    shop.behind([{ bottle: 2, glass: 2 }, { tankard: 2, glass: 2, packet: 0.5 }, { tankard: 1, toiletRoll: 1, teaTowel: 1 }], left * 0.55);
    if (house.chance(0.6)) shop.board(house.pick([0, 1, 2]));
  },
};

/** Round tables out on the floor, and a few chairs at each. */
function tables(shop: Shop, many: readonly [number, number], of: Odds): void {
  const { house, room } = shop;
  const placed: { x: number; z: number }[] = [];
  const { z0 } = house.plan.rooms[room]!;
  // Always a way through the middle of it all.
  const middle = shop.middle;
  house.floor(room).keep({ x0: middle.x - 0.3, x1: middle.x + 0.3, z0: middle.z - 0.3, z1: middle.z + 0.3 });
  for (let i = whole(house.rng, many); i > 0; i--) {
    const table = house.amid('pubTable', room, (x, z) => {
      const near = Math.min(...placed.map((each) => Math.hypot(each.x - x, each.z - z)), 9);
      return near < 1.5 ? -9 : 1 - Math.abs(z - z0 - 1.9) * 0.18;
    }, [0]);
    if (!table || table.at.how !== 'stand') continue;
    const { x, z } = table.at;
    placed.push({ x, z });
    const first = house.pick([0, 90]);
    const style = house.pick([0, 1]);
    for (const turn of [0, 180, 90]) {
      if (!house.chance(turn === 90 ? 0.35 : 0.9)) continue;
      const face = first + turn + Math.round(house.between(-7, 7));
      const [fx, fz] = turned(face);
      const away = house.between(0.52, 0.66);
      house.tucked(table, x - fx * away, z - fz * away, face, style);
    }
    const top = (house.tops.get(room) ?? []).find(({ under }) => under === table);
    if (top) for (let n = whole(house.rng, [0, 3]); n > 0; n--) house.onto(top, oneOf(house.rng, of));
  }
}

/** Fits out every shop in the street. */
export function trade(houses: readonly House[], owners: readonly Owner[], seed: number): void {
  const rng = makeRng(seed ^ 0x3b9aca07);
  houses.forEach((house, i) => {
    const { shop } = house.plan.houses[house.index]!;
    if (!shop) return;
    house.rng = rng;
    FITTED[shop.trade](new Shop(house, shop.trade, owners[i]!));
  });
}
