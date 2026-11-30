// Turn Teacup inline markup into typed-out glyphs.
export interface Glyph { ch: string; cls: string; delay: number }
export function glyphs(text: string, base = 28): Glyph[] {
  const out: Glyph[] = []; const stack: string[] = [];
  const thought = /^\(.*\)$/.test(text.trim());
  let i = 0;
  while (i < text.length) {
    if (text[i] === '{') {
      const j = text.indexOf('}', i); const tag = text.slice(i + 1, j); i = j + 1;
      if (tag === '/') stack.pop(); else if (tag === 'pause') { if (out.length) out[out.length - 1].delay += 380; } else stack.push(tag);
      continue;
    }
    const ch = text[i++];
    const cls = [...stack, thought ? 'thought' : ''].filter(Boolean).join(' ');
    const fast = stack.includes('fast'), slow = stack.includes('slow');
    let delay = fast ? base / 3 : slow ? base * 2.5 : base;
    if ('.!?'.includes(ch) && text[i] === ' ') delay += 120; else if (',;:—'.includes(ch)) delay += 60;
    out.push({ ch, cls, delay });
  }
  return out;
}
export const plain = (t: string) => t.replace(/\{[^}]*\}/g, '');
