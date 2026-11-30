import { useEffect, useRef, useState } from 'preact/hooks';
import { game } from './store.ts';
import { asset, charImg } from './assets.ts';
import { CHARACTERS } from '../../content/characters.ts';
import { EVIDENCE } from '../../content/evidence.ts';
import { PICTURES } from './pictures.tsx';
import type { StageChar } from '../engine/types.ts';

export const STAGE_W = 320, STAGE_H = 240;
const POSX: Record<string, number> = { farleft: 52, left: 86, center: 160, right: 234, farright: 268 };

/** Background placeholder: a soft gradient with the location name, until the art exists. */
function Placeholder({ id }: { id: string }) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return <div class="ph-bg" style={{ background: `linear-gradient(180deg, hsl(${h} 30% 34%), hsl(${(h + 30) % 360} 25% 18%))` }}>
    <span>{id.replace(/_/g, ' ')}</span></div>;
}

/** How far to lift characters above the bottom edge so they stand behind each court counter. */
const RAISE: Record<string, number> = { court_witness_fg: 58, court_defence_fg: 30, court_prosecution_fg: 30, court_judge_fg: 36 };

function Char({ c, speaking, talking, raise }: { c: StageChar; speaking: boolean; talking: boolean; raise: number }) {
  const def = CHARACTERS[c.who];
  const [w, h] = def?.canvas ?? [160, 192];
  const [talkFrame, setTalkFrame] = useState(false);
  useEffect(() => {
    if (!talking) { setTalkFrame(false); return; }
    const t = setInterval(() => setTalkFrame(f => !f), 140); return () => clearInterval(t);
  }, [talking]);
  const src = charImg(c.who, c.expr, talkFrame) || charImg(c.who, 'neutral');
  const style = { left: `${POSX[c.pos] - w / 2}px`, width: `${w}px`, height: `${h}px`, bottom: `${raise}px` };
  return <div key={c.key} class={`char ${speaking ? 'speaking' : ''} ${talking ? 'talking' : ''} ${c.anim || ''}`} style={style} data-who={c.who} data-expr={c.expr}>
    {src ? <img src={src} alt={def?.name} draggable={false} />
      : <div class="ph-char" style={{ background: def?.color || '#999' }}><b>{def?.name || c.who}</b><i>{c.expr}</i></div>}
  </div>;
}

export function Stage(props: { speaker: string | null; typing: boolean; onTap: (x: number, y: number) => void; mode: string; children?: any; fx: string[]; marks?: { x: number; y: number }[]; crosshair?: { x: number; y: number } | null }) {
  const st = game.s.stage;
  const ref = useRef<HTMLDivElement>(null);
  const tap = (e: MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    props.onTap(((e.clientX - r.left) / r.width) * STAGE_W, ((e.clientY - r.top) / r.height) * STAGE_H);
  };
  const p = game.pending;
  const picture = p?.kind === 'point' ? p.data.picture : null;
  const bg = st.bg ? asset(`bg/${st.bg}.png`) : null;
  const fg = st.fg ? asset(`fg/${st.fg}.png`) : null;
  const cg = st.cg ? asset(`cg/${st.cg}.png`) : null;
  const item = st.item ? (asset(`items/${st.item}.png`)) : null;
  return <div class={`stage-wrap`} >
    <div ref={ref} class={`stage ${props.fx.join(' ')} mode-${props.mode}`} onClick={tap}>
      <div class={`bg-layer variant-${st.variant || 'none'}`}>
        {st.bg ? (bg ? <img src={bg} draggable={false} /> : <Placeholder id={st.bg} />) : <div class="black" />}
      </div>
      <div class="chars">{st.chars.map(c => <Char key={c.key} c={c} speaking={props.speaker === c.who} talking={props.speaker === c.who && props.typing} raise={st.fg ? RAISE[st.fg] ?? 0 : 0} />)}</div>
      {st.fg && (fg ? <img class="fg-layer" src={fg} draggable={false} /> : <div class="ph-fg" />)}
      {st.cg && <div class="cg-layer">{cg ? <img src={cg} draggable={false} /> : <Placeholder id={'CG: ' + st.cg} />}</div>}
      {st.item && <div class="item-show">{item ? <img src={item} /> : <div class="ph-item">{st.item}</div>}</div>}
      {picture && <div class="picture-layer">{PICTURES[picture] ? PICTURES[picture]() : <Placeholder id={picture} />}</div>}
      {props.marks?.map(m => <div class="mark" style={{ left: `${m.x}px`, top: `${m.y}px` }}>✓</div>)}
      {props.crosshair && <div class="crosshair" style={{ left: `${props.crosshair.x}px`, top: `${props.crosshair.y}px` }} />}
      {props.children}
    </div>
  </div>;
}

export function itemName(id: string) { return EVIDENCE[id]?.name ?? id; }
