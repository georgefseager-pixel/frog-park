// Loads a chapter's pictures (tools/art/<chapter>.mjs) as plain level art:
// [{ name, picture: rows of letters, palette: the colours it uses }].

import { PALETTE } from './draw.mjs';

export async function chapterArt(id) {
  const mod = await import(`./${id}.mjs`);
  const seen = new Set();
  return mod.pictures.map(([name, draw]) => {
    if (seen.has(name)) throw new Error(`${id}: two pictures are called "${name}"`);
    seen.add(name);
    let picture;
    try { picture = draw().toRows(); } catch (e) { throw new Error(`${id}/${name}: ${e.message}`); }
    const palette = {};
    for (const k of Object.keys(PALETTE)) if (picture.some((r) => r.includes(k))) palette[k] = PALETTE[k];
    return { name, picture, palette };
  });
}

export function counts(picture) {
  const n = {};
  for (const row of picture) for (const c of row) n[c] = (n[c] || 0) + 1;
  return n;
}
