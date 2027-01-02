import type { Plan } from '../house/plan';
import type { House } from './furnish';
import type { Owner } from './owners';
type Left = { readonly locked: number[]; readonly angles: number[]; readonly hurt: number[]; readonly glass: number[] };
export function shutUp(_plan: Plan, _house: House, _owner: Owner, _open: boolean, _left: Left): void {}
export function works(_houses: readonly House[], _owners: readonly Owner[], _seed: number): void {}
