/** Furniture with open shelves, for putting things along. */
import type { TypeKey } from './catalogue';

/** How far along each shelf goes, from the middle, how high they are, and how far out from the middle things stand. Metres. */
export type Rack = { readonly from: number; readonly to: number; readonly levels: readonly number[]; readonly out: number; readonly deep: number };
export const RACKS: Readonly<Partial<Record<TypeKey, Rack>>> = {
  bookcase: { from: -0.37, to: 0.38, levels: [0.085, 0.45, 0.78, 1.1, 1.41], out: 0.02, deep: 0.26 },
  palletRack: { from: -0.87, to: 0.87, levels: [0.16, 0.76, 1.36, 1.94], out: 0, deep: 0.6 },
  shopShelves: { from: -0.465, to: 0.465, levels: [0.14, 0.5, 0.86, 1.2], out: 0.015, deep: 0.33 },
};
