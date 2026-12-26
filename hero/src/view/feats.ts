import type { Thing } from '../sim/wreck';
/** What the reworked ones will do, if you let go now. */
export type FeatView =
  | { k: 'jolt'; x: number; y: number; lamps: Thing[]; q: { q: Thing; men: { id: number; x: number; y: number }[] } | null; sea: number[] }
  | { k: 'fin'; x: number; y: number; q: { x: number; y: number; x0: number; x1: number } | null }
  | { k: 'strand'; x: number; y: number; ids: number[]; q: { x: number; y0: number; y1: number } | null; men?: number[] }
  | { k: 'trail'; id: number; x: number; y: number; pts: [number, number][]; what: 'bees' | 'wolf'; men?: number[] };
