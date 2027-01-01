import './canvas';
import { BoxGeometry, type BufferAttribute, Group, Mesh, MeshStandardMaterial, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import { pictureOf, preparePictures } from '../src/art/paint';
import { sendOff, slim } from '../src/art/slim';
import { LEANEST, MARK, Strain } from '../src/lean';
import { forget } from '../src/save';

const shelf = (from: Record<string, string> = {}) => {
  const kept = new Map(Object.entries(from));
  return {
    kept,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
    key: (i: number) => [...kept.keys()][i] ?? null,
    get length() {
      return kept.size;
    },
  };
};

describe('a phone that runs out of room', () => {
  it('is drawn with less after being shut down, and with less again if that isn’t enough', () => {
    const phone = shelf();
    for (const expected of [0, 1, 2, LEANEST]) {
      const strain = new Strain(phone, 'a');
      expect(strain.lean).toBe(expected);
      expect(strain.fell).toBe(expected > 0);
      // And it's shut down again, with the mark still there.
      strain.mark('a');
    }
  });

  it('isn’t taken to have been shut down when it was only closed', () => {
    const phone = shelf();
    const strain = new Strain(phone, 'a');
    strain.mark('a');
    strain.mark(null);
    const again = new Strain(phone, 'a');
    expect([again.fell, again.lean]).toEqual([false, 0]);
  });

  it('stays drawn with less until there’s a new version, which starts afresh', () => {
    const phone = shelf({ [MARK]: 'a' });
    new Strain(phone, 'a').mark(null);
    expect(new Strain(phone, 'a').lean).toBe(1);
    expect(new Strain(phone, 'a').fell).toBe(false);
    expect(new Strain(phone, 'b').lean).toBe(0);
  });

  it('doesn’t mind there being nowhere to write it down', () => {
    const full = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); }, removeItem: () => { throw new Error('no'); } };
    const strain = new Strain(full, 'a');
    strain.mark('a');
    expect(strain.lean).toBe(0);
    expect(new Strain(null, 'a').lean).toBe(0);
  });

  it('keeps its marks under this game’s own name, so that they go when the save does', () => {
    const phone = shelf({ [MARK]: 'a', 'another-game/save': '1' });
    new Strain(phone, 'a').mark('a');
    forget(phone);
    expect([...phone.kept.keys()]).toEqual(['another-game/save']);
  });
});

describe('not holding on to things', () => {
  const canvas = (size = 64) => Object.assign(document.createElement('canvas'), { width: size, height: size });

  it('never has more than a few painted canvases at once, and empties each when it’s been sent', () => {
    const sent: Texture[] = [];
    preparePictures((texture) => {
      sent.push(texture);
      texture.onUpdate?.(texture);
    }, 0);
    const canvases = Array.from({ length: 12 }, () => canvas());
    const made = canvases.map((each) => pictureOf(each));
    const full = canvases.filter(({ width }) => width > 0);
    expect(full.length).toBeLessThanOrEqual(3);
    // The newest are the ones left, as whoever painted them may not have finished with them.
    expect(full).toEqual(canvases.slice(-full.length));
    expect(sent).toEqual(made.slice(0, sent.length));
  });

  it('lets go of the shape of a place once it’s been sent, but can still tell whether it’s in view', () => {
    const root = new Group();
    const mesh = new Mesh(new BoxGeometry(2, 2, 2), new MeshStandardMaterial());
    root.add(mesh);
    sendOff(root);
    for (const attribute of [...Object.values(mesh.geometry.attributes), mesh.geometry.index!]) {
      (attribute as BufferAttribute).onUploadCallback();
      expect((attribute as BufferAttribute).array).toBeNull();
    }
    expect(mesh.geometry.boundingSphere!.radius).toBeCloseTo(Math.sqrt(3));
    expect(mesh.geometry.getAttribute('position').count).toBe(24);
  });

  it.each([false, true])('makes smaller normals that still point the same way (fine: %s)', (fine) => {
    const plain = new BoxGeometry(1, 1, 1);
    plain.rotateY(0.7).rotateX(0.3);
    const before = plain.getAttribute('normal').clone();
    const after = slim(plain, fine).getAttribute('normal');
    expect((after as BufferAttribute).array.byteLength).toBeLessThan(before.array.byteLength);
    for (let i = 0; i < before.count; i++) {
      const dot = before.getX(i) * after.getX(i) + before.getY(i) * after.getY(i) + before.getZ(i) * after.getZ(i);
      expect(dot / Math.hypot(after.getX(i), after.getY(i), after.getZ(i))).toBeGreaterThan(fine ? 0.999999 : 0.9999);
    }
  });
});
