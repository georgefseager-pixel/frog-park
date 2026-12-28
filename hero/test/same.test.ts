import { afterEach, expect, it, vi } from 'vitest';
import { ALL_FOES } from '../src/sim/foes';
import { PLACES } from '../src/sim/gen';

// A code is a promise: whoever types it in gets the same building. Browsers don't agree on how to sort, so nothing may lean on it.
const slowly = function <X>(this: X[], f: (a: X, b: X) => number = (a, b) => (String(a) < String(b) ? -1 : 1)) { for (let i = 1; i < this.length; i++) for (let k = i; k > 0 && f(this[k - 1], this[k]) > 0; k--) [this[k - 1], this[k]] = [this[k], this[k - 1]]; return this; };
afterEach(() => { vi.restoreAllMocks(); vi.resetModules(); });

it.each([...PLACES, ...ALL_FOES, 'cells', 'den', 'mech'])('%s: the same code is the same building, however the browser sorts', async (sort) => {
  const codes = ['b15c', '2gqe', 'zz9k', '0a1d'].map((c, i) => `${sort}-${c}-${i}`), a = await import('../src/sim/gen'), first = codes.map((c) => JSON.stringify(a.generate(c)));
  vi.resetModules(); const b = await import('../src/sim/gen'); expect(b.generate).not.toBe(a.generate);
  vi.spyOn(Array.prototype, 'sort').mockImplementation(slowly as never); const again = codes.map((c) => JSON.stringify(b.generate(c))); vi.restoreAllMocks();
  codes.forEach((c, i) => expect(again[i] === first[i], c).toBe(true));
});
