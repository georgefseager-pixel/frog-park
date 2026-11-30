import { useEffect, useRef, useState } from 'preact/hooks';
import { glyphs } from './markup.ts';
import { blip } from '../audio/audio.ts';
import { settings } from './store.ts';
import { CHARACTERS } from '../../content/characters.ts';
import { EVIDENCE } from '../../content/evidence.ts';
import { asset } from './assets.ts';

export interface Line { who: string | null; text: string; statement?: boolean; gotItem?: string; key: string }

/** Typewriter dialogue box. Calls onTyping(true/false) so the stage can animate the speaker. */
export function Dialogue({ line, onTyping, finishRef, idle }: { line: Line | null; onTyping: (b: boolean) => void; finishRef: { current: (() => boolean) | null }; idle?: string }) {
  const [n, setN] = useState(0);
  const gs = useRef(glyphs(''));
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!line || line.gotItem) { setN(0); onTyping(false); return; }
    gs.current = glyphs(line.text, 28 / settings.textSpeed);
    setN(0); onTyping(true);
    let i = 0;
    const tick = () => {
      i++; setN(i);
      const g = gs.current[i - 1];
      if (g && /\S/.test(g.ch) && i % 2 === 1) blip(line.who);
      if (i >= gs.current.length) { onTyping(false); return; }
      timer.current = window.setTimeout(tick, g?.delay ?? 28);
    };
    timer.current = window.setTimeout(tick, 60);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [line?.key]);

  finishRef.current = () => {
    if (line && !line.gotItem && n < gs.current.length) { if (timer.current) clearTimeout(timer.current); setN(gs.current.length); onTyping(false); return true; }
    return false;
  };

  if (!line && idle) return <div class="dialogue thought"><div class="nameplate">Tiggle's Thoughts</div><div class="text">{idle}</div></div>;
  if (!line) return <div class="dialogue empty" />;
  if (line.gotItem) {
    const e = EVIDENCE[line.gotItem]; const icon = asset(`items/${e?.icon || line.gotItem}.png`);
    return <div class="dialogue got-item">
      <div class="got-icon">{icon ? <img src={icon} /> : <span>✎</span>}</div>
      <div><div class="got-title">Added to the Scrapbook</div><div class="got-name">{e?.name}</div><div class="got-short">{e?.short}</div></div>
    </div>;
  }
  const who = line.who ? CHARACTERS[line.who] : null;
  const shown = gs.current.slice(0, n);
  // group runs with the same class for fewer spans
  const runs: { cls: string; t: string }[] = [];
  for (const g of shown) { const last = runs[runs.length - 1]; if (last && last.cls === g.cls) last.t += g.ch; else runs.push({ cls: g.cls, t: g.ch }); }
  const done = n >= gs.current.length;
  return <div class={`dialogue ${line.statement ? 'statement' : ''} ${!line.who ? 'narration' : ''}`}>
    {who && <div class="nameplate" style={{ borderColor: who.color }}>{who.name}</div>}
    <div class="text">{runs.map(r => <span class={r.cls}>{r.t}</span>)}</div>
    {done && <div class="advance">▼</div>}
  </div>;
}
