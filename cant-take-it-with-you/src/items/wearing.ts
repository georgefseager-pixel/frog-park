/** Changing what you've got on: what goes where, and when you can't. */
import { POCKETS } from '../tuning';
import { footprintOf, nameOf, packable, typeOf, type WornOn } from './catalogue';
import { inside, nearestFree, refit, squaresIn, type Packed } from './packing';
import { drawerOf, gridFor, type Item, type ItemStore, type Location } from './store';

/** Everything that has to move at once, and what you're taking off, or else why you can't. */
export type Change = { readonly moves: Readonly<Record<string, Location>>; readonly off: string | null } | { readonly no: string };

/** What you can take off without putting something else on. Nobody goes out there with nothing on their feet. */
const COMES_OFF: readonly WornOn[] = ['head', 'waist'];
export const comesOff = ({ type }: Pick<Item, 'type'>): boolean => COMES_OFF.includes(typeOf(type).wear?.on ?? 'bag');

/** What it is, in the middle of a sentence. */
export const called = ({ type, variation }: Item) => nameOf(type, variation).name.toLowerCase();

/** What wearing it would do, in as few words as there are. Nothing, for most things. */
export function saysOf(store: ItemStore, { id, type, torn }: Item): string {
  const { wear } = typeOf(type);
  if (!wear) return '';
  const says: string[] = wear.says ? [wear.says] : [];
  const now = store.wearing('bag');
  if (wear.holds && now && now.id !== id) {
    const more = squaresIn(wear.holds) - squaresIn(typeOf(now.type).wear!.holds!);
    says.push(more > 0 ? 'Holds more' : more < 0 ? 'Holds less' : 'Holds the same');
  }
  if (torn) says.push('Easier to hurt you in');
  return says.join('. ');
}

/** What putting something on would do. What you had on there goes `to` where it says, or else where this came from. */
export function putOn(store: ItemStore, id: string, to?: Location): Change {
  const item = store.get(id);
  const wear = typeOf(item.type).wear!;
  const old = store.wearing(wear.on);
  const moves: Record<string, Location> = { [id]: { place: 'worn' } };
  const grid = gridFor([...store.worn().filter((worn) => worn.id !== old?.id), item].map(({ type }) => type));
  let packed = store.packedIn('backpack').filter((other) => other.id !== id);

  if (wear.holds) {
    // Everything comes across, laid out as it was if it can be, along with whatever's in there already.
    const waiting = store.inContainer(drawerOf(id, 0)).map((each): Packed => ({ id: each.id, footprint: footprintOf(each.type, true), col: -1, row: 0, turned: false }));
    const own = packed.filter(({ col }) => col < POCKETS.waist);
    for (const [each, spot] of refit(wear.holds, [...own, ...waiting])) {
      if (!spot) return { no: 'It won’t all go in. Take something out first' };
      moves[each] = { place: 'grid', space: 'backpack', ...spot };
    }
  } else if (old && packed.some((other) => !inside(grid, other.footprint, other))) return { no: `Empty your ${called(old)} first` };

  if (!old) return { moves, off: null };
  const from = item.location;
  const hands: Location = { place: 'hands', rest: typeOf(old.type).cloth ? 1 : 0 };
  if (to) moves[old.id] = to;
  else if (from.place === 'hands') moves[old.id] = hands;
  else if (from.place === 'container') moves[old.id] = from;
  else if (from.place === 'grid') {
    const spot = nearestFree(grid, packed, { footprint: footprintOf(old.type, true), turned: from.turned }, from);
    if (!spot && store.inHands()) return { no: `There’s nowhere for your ${called(old)} to go` };
    moves[old.id] = spot ? { place: 'grid', space: 'backpack', ...spot } : hands;
  }
  return { moves, off: old.id };
}

/** Where a weapon goes that you've got hold of straight away, without looking in your bag: its squares, and what's in them. */
export function beltOf(store: ItemStore): { readonly has: string | null; readonly spotFor: (item: Item) => Location | null } | null {
  const pocket = store.gridOf('backpack').more?.find(({ only }) => only);
  if (!pocket) return null;
  const from = POCKETS[pocket.key];
  const packed = store.packedIn('backpack');
  const has = packed.find(({ col }) => col >= from && col < from + pocket.cols)?.id ?? null;
  return {
    has,
    spotFor: ({ type }) => {
      const spot = has === null ? nearestFree(store.gridOf('backpack'), packed, { footprint: footprintOf(type, true), turned: true }, { col: from, row: 0, turned: true }) : null;
      return spot && spot.col >= from && spot.col < from + pocket.cols ? { place: 'grid', space: 'backpack', ...spot } : null;
    },
  };
}

/** Taking something off: into your bag, or your hands if it won't go. */
export function takeOff(store: ItemStore, id: string): Change {
  const item = store.get(id);
  const grid = gridFor(store.worn().filter((worn) => worn.id !== id).map(({ type }) => type));
  const packed = store.packedIn('backpack');
  if (packed.some((other) => !inside(grid, other.footprint, other))) return { no: `Empty your ${called(item)} first` };
  const spot = packable(item.type) ? nearestFree(grid, packed, { footprint: footprintOf(item.type, true), turned: false }, { col: 0, row: 0, turned: false }) : null;
  if (spot) return { moves: { [id]: { place: 'grid', space: 'backpack', ...spot } }, off: id };
  if (store.inHands()) return { no: 'There’s nowhere to put it' };
  return { moves: { [id]: { place: 'hands', rest: typeOf(item.type).cloth ? 1 : 0 } }, off: id };
}
