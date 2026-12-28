import { expect, it } from 'vitest';
import { headline, tally, type Tally } from '../src/headline';
import { ALL_FOES } from '../src/sim/foes';
import { generate, SORTS } from '../src/sim/gen';
import { newRun, renown } from '../src/sim/run';
import { newWorld } from '../src/sim/sim';
import { obituary, sunday, survivedBy, type Cause } from '../src/sim/week';
import type { TitleId } from '../src/sim/titles';
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, R = (n: number) => Math.floor(rnd() * n), some = <X>(a: X[]) => a[R(a.length)];
/** Things nobody would write: one of several, none of something, a number that doesn't fit. */
const ODD = /undefined|NaN|\bnull\b| {2}|\bno (he|she|they)\b|(saved|lost|killed|answered) (no|zero)\b|nobody he|\b(One|one|1) (?!was|has|is|less|says|wants|in|call before)[a-z]+(?<!s)s\b|\b(Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|two|three|four|five|six|seven|eight|nine|ten) (hostage|gunman|robber|body|window|call|wall|officer|other)\b|\b(No|no|0) (gunmen|robbers|hostages|others)\b|\.\./;
const seen = new Map<string, string>(), check = (w: string, l: string[]) => l.forEach((q) => { const shape = q.replace(/\d+/g, '#'); if (!seen.has(shape)) seen.set(shape, w); expect(q, w).not.toMatch(ODD); });
it('every notice for the dead, however the week went', () => {
  for (let i = 0; i < 6000; i++) { const r = newRun(); r.foe = some(ALL_FOES); r.rep = R(201) - 100; r.kit = R(3) ? [] : ['fly']; r.done = Array.from({ length: R(6) }, () => ({ id: 'x', a: '', b: '', dead: some([0, 0, 0, 1, 2, 6]), saved: some([0, 0, 1, 3]), lost: some([0, 0, 0, 1, 2]), left: !R(4) })); r.names.worn = some([[], ['home'], ['untouched'], ['ghost']] as TitleId[][]); r.names.bad = some([[], ['quitter'], ['butcher'], ['copkiller']] as TitleId[][]);
    const had: string[] = []; for (let k = 0; k < 6; k++) { const o = obituary(r, some(['shot', 'police', 'bomb', 'fall', 'foe', 'taker', 'crash'] as Cause[]), had); had.push(o[0]); check('obit', o); } check('survived', [survivedBy(r)]); check('renown', renown(r)); r.done.push({ id: 'x', a: '', b: '', dead: R(3), saved: 0, lost: 0, left: false, boss: some(['ko', 'dead', '']) }); check('sunday', sunday(r)); }
});
it('every front page, whatever happened', () => {
  const base: Tally[] = [...SORTS.slice(0, 8), 'mech' as const, 'mech' as const, 'blimp' as const, 'blimp' as const, ...ALL_FOES].flatMap((q) => [1, 2, 3, 4].map((k) => tally(newWorld(generate(`${q}-w${k}-${isLair(q) ? 5 : k}`)), 0, 0, 0)));
  for (let i = 0; i < 30000; i++) {
    const t = { ...some(base) }, n = t.men, lair = t.goal === 'lord', rare = (v: number) => (R(6) ? 0 : 1 + R(v)); t.dead = some([0, 0, 1, 2, n, R(n)]); t.left = !R(4); t.up = t.left || t.goal !== 'clear' ? Math.min(n - t.dead, some([0, 1, 2, 5])) : 0; t.ko = R(n - t.dead - t.up + 1); t.tied = n - t.dead - t.up - t.ko; t.lost = Math.min(t.hostages, rare(3)); t.saved = t.left ? R(t.hostages - t.lost + 1) : t.hostages - t.lost; t.held = t.hostages - t.lost - t.saved;
    for (const k of ['copLost', 'copDown', 'copKill', 'arrests', 'returned', 'shattered', 'burnt', 'rammed', 'walls', 'thrown', 'disarmed', 'friendly', 'fired', 'falls', 'volts', 'police'] as const) t[k] = rare(4); if (t.falls) t.dead = Math.max(1, t.dead); t.police = Math.min(t.police, t.dead); t.windows = R(6); t.spotted = R(3); t.shots = R(12); t.wounded = !R(3); t.time = 30 + R(200); t.oops = t.lost && !R(3) ? R(t.lost) + 1 : 0; if (lair && !t.left) t.boss = some(t.dead ? ['dead', 'ko'] : ['ko']); t.proof = lair && t.boss === 'ko' && !R(3); t.boom = (t.goal === 'bomb' || (t.goal === 'stop' && t.left)) && !R(8); if (t.goal === 'stop') Object.assign(t, t.left ? { fled: true, boom: true } : { halted: true, spare: 1 + R(90) }); t.nicked = !R(20);
    check(`${t.id} ${t.goal}`, headline(t)); check(t.id, headline(t, [headline(t)]));
  }
  if (import.meta.env.VITE_SAY) console.log([...seen].map(([a, b]) => `${b} | ${a}`).join('\n'));
}, 60000);
function isLair(q: string) { return (ALL_FOES as string[]).includes(q); }
it('no two sounds share a name: the second would never be heard', async () => { const s = (await import('../src/audio.ts?raw')).default as string, l = [...s.slice(s.indexOf('play(k: string')).matchAll(/case '([a-z0-9]+)':/g)].map((m) => m[1]); expect(l.length).toBeGreaterThan(100); expect(l.filter((k, i) => l.indexOf(k) !== i)).toEqual([]); });
