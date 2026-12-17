import { describe, expect, it } from 'vitest';
import { clearGame, loadGame, type SaveData, saveGame, type StorageLike } from './saveGame';

function fakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const sample: SaveData = {
  version: 2,
  bornAt: 1000,
  lastSeenAt: 2000,
  needs: { hunger: 40, energy: 80, fun: 55.5, affection: 70 },
  carePoints: 12,
  stageId: 'stage2',
};

describe('saveGame', () => {
  it('loads back exactly what was saved', () => {
    const s = fakeStorage();
    expect(saveGame(s, sample)).toBe(true);
    expect(loadGame(s)).toEqual(sample);
  });

  it('returns null when nothing is saved, or after clearing', () => {
    const s = fakeStorage();
    expect(loadGame(s)).toBeNull();
    saveGame(s, sample);
    clearGame(s);
    expect(loadGame(s)).toBeNull();
  });

  it('ignores damaged or unknown-version saves instead of crashing', () => {
    const s = fakeStorage();
    for (const bad of ['not json', '{}', JSON.stringify({ ...sample, version: 99 }), JSON.stringify({ ...sample, needs: { hunger: 'lots' } })]) {
      s.data.set('ar-pet-save', bad);
      expect(loadGame(s)).toBeNull();
    }
  });

  it('reads a version 1 save, which had no growth stage', () => {
    const s = fakeStorage();
    const { stageId: _unused, ...old } = sample;
    s.data.set('ar-pet-save', JSON.stringify({ ...old, version: 1 }));
    expect(loadGame(s)).toEqual({ ...sample, stageId: null });
  });

  it('pulls out-of-range needs back between 0 and 100', () => {
    const s = fakeStorage();
    saveGame(s, { ...sample, needs: { hunger: 400, energy: -3, fun: 50, affection: 50 } });
    expect(loadGame(s)!.needs).toEqual({ hunger: 100, energy: 0, fun: 50, affection: 50 });
  });

  it('reports failure when the device refuses to store', () => {
    const s = fakeStorage();
    s.setItem = () => {
      throw new Error('full');
    };
    expect(saveGame(s, sample)).toBe(false);
  });
});
