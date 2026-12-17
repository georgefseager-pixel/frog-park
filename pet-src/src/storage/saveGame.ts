import { NEED_NAMES, type Needs } from '../brain/needs';

/**
 * Saving and loading the pet on this device. The data carries a version number,
 * so a later release can change its shape and still read older saves.
 */
export const SAVE_VERSION = 2;
const KEY = 'ar-pet-save';

export interface SaveData {
  version: typeof SAVE_VERSION;
  /** When the pet was born (milliseconds since 1970). Its age is counted from here. */
  bornAt: number;
  /** When the game last had the pet on screen. Time since then counts as "away". */
  lastSeenAt: number;
  needs: Needs;
  carePoints: number;
  /** The id of the growth stage reached, or null for the first stage. Added in version 2. */
  stageId: string | null;
}

/** The part of localStorage this module uses, so tests can pass a stand-in. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Returns the saved pet, or null if there is none or it cannot be read. */
export function loadGame(storage: StorageLike): SaveData | null {
  let data: (Partial<Omit<SaveData, 'version'>> & { version?: number }) | null;
  try {
    data = JSON.parse(storage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  // Bring older saves up to the newest shape, one version at a time.
  if (data.version === 1) data = { ...data, version: 2, stageId: null };
  if (data.version !== SAVE_VERSION) return null;
  if (data.stageId !== null && typeof data.stageId !== 'string') return null;
  if (!isNumber(data.bornAt) || !isNumber(data.lastSeenAt) || !isNumber(data.carePoints)) return null;
  if (!data.needs || !NEED_NAMES.every((n) => isNumber(data.needs![n]))) return null;
  const needs = {} as Needs;
  for (const n of NEED_NAMES) needs[n] = Math.max(0, Math.min(100, data.needs[n]));
  return { version: SAVE_VERSION, bornAt: data.bornAt, lastSeenAt: data.lastSeenAt, needs, carePoints: data.carePoints, stageId: data.stageId };
}

/** Returns false if the device refused to store it (for example in private browsing). */
export function saveGame(storage: StorageLike, data: SaveData): boolean {
  try {
    storage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearGame(storage: StorageLike): void {
  try {
    storage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
