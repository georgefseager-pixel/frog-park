import manifest from '../content/assets.json';
const have = new Set<string>(manifest as string[]);
const BASE = 'assets/';
export function asset(path: string): string | null { return have.has(path) ? BASE + path : null; }
export function charImg(who: string, expr: string, talk = false): string | null {
  if (talk) { const t = asset(`chars/${who}/${expr}_talk.png`); if (t) return t; }
  return asset(`chars/${who}/${expr}.png`);
}
export function hasAny(prefix: string) { for (const f of have) if (f.startsWith(prefix)) return true; return false; }
