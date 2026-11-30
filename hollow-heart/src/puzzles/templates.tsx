// Interactive puzzle templates. Each renders the interaction area and reports its current answer.
// "Live" templates (stack, toggle) report solved themselves; answer templates wait for Submit.
import { useEffect, useState } from 'preact/hooks';
import type { PuzzleDef } from '../../content/puzzles.ts';
import { SEGS, OPS, sticksOf, eqFromSticks, stackState, toggleState, slideApply, slideSolved, pathOk, type Piece, type SlideMove } from './check.ts';
import { sfx } from '../audio/audio.ts';

export interface TplProps { def: PuzzleDef; setAnswer: (a: any) => void; onLiveSolve: (a: any) => void; resetKey: number }
export const LIVE = new Set(['stack', 'toggle', 'sliding', 'spotdiff']);

function NumberPad({ setAnswer, resetKey, def }: TplProps) {
  const [v, setV] = useState('');
  useEffect(() => { setV(''); setAnswer(''); }, [resetKey]);
  const press = (k: string) => {
    sfx('select');
    let n = v;
    if (k === '⌫') n = v.slice(0, -1); else if (k === 'C') n = ''; else if (v.length < 8) n = v + k;
    setV(n); setAnswer(n);
  };
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫'];
  if (def.params.time || def.params.decimal) keys.splice(9, 1, def.params.time ? ':' : '.');
  return <div class="tpl-number">
    <div class="readout">{v || ' '}{def.params.unit ? <small> {def.params.unit}</small> : null}</div>
    <div class="keypad">{keys.map(k => <button onClick={() => press(k)}>{k}</button>)}</div>
  </div>;
}

function TextEntry({ setAnswer, resetKey }: TplProps) {
  const [v, setV] = useState('');
  useEffect(() => { setV(''); setAnswer(''); }, [resetKey]);
  return <div class="tpl-text"><input value={v} maxLength={60} placeholder="Write your answer…" onInput={(e) => { const t = (e.target as HTMLInputElement).value; setV(t); setAnswer(t); }} /></div>;
}

function Choice({ def, setAnswer, resetKey }: TplProps) {
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { setSel(null); setAnswer(null); }, [resetKey]);
  return <div class="tpl-choice">{(def.params.options as string[]).map((o, i) =>
    <button class={sel === i ? 'sel' : ''} onClick={() => { setSel(i); setAnswer(i); sfx('select'); }}>{String.fromCharCode(65 + i)}. {o}</button>)}</div>;
}

function Select({ def, setAnswer, resetKey }: TplProps) {
  const [sel, setSel] = useState<string[]>([]);
  useEffect(() => { setSel([]); setAnswer([]); }, [resetKey]);
  const toggle = (id: string) => { const n = sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id]; setSel(n); setAnswer(n); sfx('select'); };
  return <div class="tpl-select">{(def.params.items as { id: string; label: string }[]).map(it =>
    <button class={`card ${sel.includes(it.id) ? 'sel' : ''}`} onClick={() => toggle(it.id)}>{it.label}</button>)}</div>;
}

const CUP_COLORS = ['', '#e9a3b0', '#9fc4d8', '#e2b84b', '#b5d19b', '#c8a2e0'];
function Stack({ def, onLiveSolve, resetKey }: TplProps) {
  const { cups, from, to } = def.params;
  const [moves, setMoves] = useState<[number, number][]>([]);
  const [held, setHeld] = useState<number | null>(null);
  useEffect(() => { setMoves([]); setHeld(null); }, [resetKey]);
  const pegs = stackState(cups, from, moves) || [[], [], []];
  const tapPeg = (i: number) => {
    if (held === null) { if (pegs[i].length) { setHeld(i); sfx('select'); } return; }
    if (held === i) { setHeld(null); return; }
    const cup = pegs[held][pegs[held].length - 1]; const top = pegs[i][pegs[i].length - 1];
    if (top !== undefined && top < cup) { sfx('wrong'); setHeld(null); return; }
    const nm = [...moves, [held, i] as [number, number]]; setMoves(nm); setHeld(null); sfx('select');
    const s = stackState(cups, from, nm); if (s && s[to].length === cups) setTimeout(() => onLiveSolve(nm), 400);
  };
  return <div class="tpl-stack">
    <div class="moves">Moves: {moves.length}</div>
    <div class="pegs">{pegs.map((p, i) => <button class={`peg ${held === i ? 'held' : ''} ${i === to ? 'goal' : ''}`} onClick={() => tapPeg(i)}>
      <div class="cupstack">{p.map((c, j) => <div class={`cup ${held === i && j === p.length - 1 ? 'lift' : ''}`} style={{ width: `${30 + c * 16}px`, background: CUP_COLORS[c] }} />)}</div>
      <div class="saucer" />
    </button>)}</div>
    <button class="small" onClick={() => { setMoves(moves.slice(0, -1)); setHeld(null); }}>Undo</button>
  </div>;
}

function Toggle({ def, onLiveSolve, resetKey }: TplProps) {
  const [presses, setPresses] = useState<number[]>([]);
  useEffect(() => setPresses([]), [resetKey]);
  const s = toggleState(def.params, presses);
  const tap = (i: number) => {
    const np = [...presses, i]; setPresses(np); sfx('select');
    if (toggleState(def.params, np).every(v => v === 1)) setTimeout(() => onLiveSolve(np), 500);
  };
  return <div class="tpl-toggle" style={{ gridTemplateColumns: `repeat(${def.params.w}, 1fr)` }}>
    {s.map((on, i) => <button class={`lamp ${on ? 'on' : ''}`} onClick={() => tap(i)}><span class="flame" /><span class="post" /><span class="lever">{i + 1}</span></button>)}
  </div>;
}

// Matchsticks: digits as seven-segment slots; operators as two-stick slots.
const SEG_GEOM: Record<string, [number, number, number, number]> = { a: [4, 0, 22, 4], b: [26, 4, 4, 22], c: [26, 30, 4, 22], d: [4, 52, 22, 4], e: [0, 30, 4, 22], f: [0, 4, 4, 22], g: [4, 26, 22, 4] };
const OP_GEOM: Record<string, [number, number, number, number]> = { h: [2, 26, 24, 4], v: [12, 16, 4, 24], H: [2, 20, 24, 4], L: [2, 32, 24, 4] };
function Matchstick({ def, setAnswer, resetKey }: TplProps) {
  const eq: string = def.params.equation;
  const [sticks, setSticks] = useState<Set<string>>(sticksOf(eq));
  const [held, setHeld] = useState<string | null>(null);
  useEffect(() => { setSticks(sticksOf(eq)); setHeld(null); setAnswer(eq); }, [resetKey]);
  const moved = [...sticksOf(eq)].filter(k => !sticks.has(k)).length;
  const tap = (k: string) => {
    if (k.endsWith(':H') || k.endsWith(':L')) return; // = is fixed
    if (sticks.has(k)) { if (held === k) { setHeld(null); return; } setHeld(k); sfx('select'); return; }
    if (held) {
      const n = new Set(sticks); n.delete(held); n.add(k);
      const mv = [...sticksOf(eq)].filter(x => !n.has(x)).length;
      if (mv > def.params.moves) { sfx('wrong'); setHeld(null); return; }
      setSticks(n); setHeld(null); setAnswer(eqFromSticks(eq, n)); sfx('select');
    }
  };
  return <div class="tpl-match">
    <div class="eq">{[...eq].map((ch, i) => {
      const isDigit = ch in SEGS; const geom = isDigit ? SEG_GEOM : OP_GEOM;
      const slots = isDigit ? Object.keys(SEG_GEOM) : ch === '=' ? ['H', 'L'] : ['h', 'v'];
      return <div class={`slot ${isDigit ? 'digit' : 'op'}`}>{slots.map(s => {
        const k = `${i}:${s}`; const [x, y, w, h] = geom[s]; const on = sticks.has(k);
        return <div class={`stick ${on ? 'on' : 'off'} ${held === k ? 'held' : ''} ${w > h ? 'hz' : 'vt'}`} style={{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }} onClick={() => tap(k)} />;
      })}</div>;
    })}</div>
    <p class="hint-line">{held ? 'Now tap an empty spot to place it.' : `Moves used: ${moved} / ${def.params.moves}`}</p>
    <button class="small" onClick={() => { setSticks(sticksOf(eq)); setHeld(null); setAnswer(eq); }}>Reset</button>
  </div>;
}

function Arrange({ def, setAnswer, resetKey }: TplProps) {
  const p = def.params; const tokens: { id: string; label: string }[] = p.tokens;
  const nSlots = p.kind === 'table4' ? 4 : p.kind === 'magic3' ? 9 : tokens.length;
  const [slots, setSlots] = useState<(string | null)[]>(Array(nSlots).fill(null));
  const [held, setHeld] = useState<string | null>(null);
  useEffect(() => { setSlots(Array(nSlots).fill(null)); setHeld(null); setAnswer([]); }, [resetKey]);
  const place = (i: number) => {
    const n = [...slots];
    if (held) { const prev = n.indexOf(held); if (prev >= 0) n[prev] = null; n[i] = held; setHeld(null); }
    else if (n[i]) { setHeld(n[i]); n[i] = null; }
    setSlots(n); setAnswer(n); sfx('select');
  };
  const free = tokens.filter(t => !slots.includes(t.id));
  const lbl = (id: string | null) => tokens.find(t => t.id === id)?.label ?? '';
  return <div class={`tpl-arrange kind-${p.kind}`}>
    {p.kind === 'table4' ? <div class="table4">
      <div class="tabletop">☕</div>
      {[0, 1, 2, 3].map(i => <button class={`seat seat${i} ${slots[i] ? 'full' : ''}`} onClick={() => place(i)}>{lbl(slots[i]) || 'empty'}</button>)}
    </div> : <div class="slots">{slots.map((s, i) => <button class={`slotbtn ${s ? 'full' : ''}`} onClick={() => place(i)}>{lbl(s) || i + 1}</button>)}</div>}
    <div class="tray">{free.map(t => <button class={`token ${held === t.id ? 'held' : ''}`} onClick={() => setHeld(held === t.id ? null : t.id)}>{t.label}</button>)}</div>
  </div>;
}

const PIECE_COLORS = ['#c9a27a', '#9fc4d8', '#b5d19b', '#e9a3b0', '#d6b25a', '#c8a2e0', '#e8b964', '#a8c4a0'];
function Sliding({ def, onLiveSolve, resetKey }: TplProps) {
  const p = def.params; const CELL = Math.floor(Math.min(300 / p.w, 320 / p.h));
  const [pieces, setPieces] = useState<Piece[]>(p.pieces);
  const [moves, setMoves] = useState<SlideMove[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => { setPieces(p.pieces); setMoves([]); setSel(null); }, [resetKey]);
  const tryMove = (id: string, dx: number, dy: number) => {
    const n = slideApply(p, pieces, [id, dx, dy]); if (!n) { sfx('wrong'); return; }
    const nm = [...moves, [id, dx, dy] as SlideMove]; setPieces(n); setMoves(nm); sfx('select');
    if (slideSolved(p, n)) setTimeout(() => onLiveSolve(nm), 450);
  };
  // swipe/drag support
  const drag = { id: '', x: 0, y: 0 };
  const down = (id: string) => (e: PointerEvent) => { drag.id = id; drag.x = e.clientX; drag.y = e.clientY; setSel(id); (e.target as Element).setPointerCapture?.(e.pointerId); };
  const up = (e: PointerEvent) => {
    if (!drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; const id = drag.id; drag.id = '';
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
    if (Math.abs(dx) > Math.abs(dy)) tryMove(id, Math.sign(dx), 0); else tryMove(id, 0, Math.sign(dy));
  };
  const g = p.goal === 'home' ? null : p.goal;
  return <div class="tpl-sliding">
    <div class="moves">Moves: {moves.length}</div>
    <div class="slide-board" style={{ width: `${p.w * CELL}px`, height: `${p.h * CELL}px` }}>
      {g && <div class="slide-exit" style={{ left: `${g.x * CELL}px`, top: `${p.h * CELL}px`, width: `${(pieces.find(q => q.id === g.id)!.w) * CELL}px` }}>EXIT</div>}
      {pieces.map((q, i) => <div class={`piece ${q.target ? 'target' : ''} ${sel === q.id ? 'sel' : ''}`}
        style={{ left: `${q.x * CELL + 2}px`, top: `${q.y * CELL + 2}px`, width: `${q.w * CELL - 4}px`, height: `${q.h * CELL - 4}px`, background: q.target ? '#d8473f' : PIECE_COLORS[i % PIECE_COLORS.length], backgroundImage: q.label?.startsWith('img:') ? `url(${q.label.slice(4)})` : undefined }}
        onPointerDown={down(q.id) as any} onPointerUp={up as any}>{q.label && !q.label.startsWith('img:') ? q.label : q.target ? '♥' : ''}</div>)}
    </div>
    {sel && <div class="dpad"><button onClick={() => tryMove(sel, 0, -1)}>▲</button><div><button onClick={() => tryMove(sel, -1, 0)}>◀</button><button onClick={() => tryMove(sel, 1, 0)}>▶</button></div><button onClick={() => tryMove(sel, 0, 1)}>▼</button></div>}
    <p class="hint-line">{sel ? 'Swipe the block, or use the arrows.' : 'Tap a block, then swipe or use the arrows.'}</p>
  </div>;
}

function Path({ def, setAnswer, resetKey }: TplProps) {
  const p = def.params; const [route, setRoute] = useState<string[]>([]);
  useEffect(() => { setRoute(p.start ? [p.start] : []); setAnswer(p.start ? [p.start] : []); }, [resetKey]);
  const S = p.kind === 'knight' ? Math.floor(300 / Math.max(p.w, p.h)) : 1;
  const pos = (id: string) => { const n = p.nodes.find((n: any) => n.id === id); return p.kind === 'knight' ? [n.x * S + S / 2, n.y * S + S / 2] : [n.x, n.y]; };
  const tap = (id: string) => {
    const n = [...route, id]; setRoute(n); setAnswer(n); sfx('select');
  };
  const W = p.kind === 'knight' ? p.w * S : 300, H = p.kind === 'knight' ? p.h * S : 260;
  return <div class="tpl-path">
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {p.kind === 'knight' && p.nodes.map((n: any) => <rect x={n.x * S + 1} y={n.y * S + 1} width={S - 2} height={S - 2} rx="4" fill={n.blocked ? '#5a4a44' : (n.x + n.y) % 2 ? '#d9c8a8' : '#e8dcc0'} />)}
      {p.kind === 'euler' && p.edges.map(([a, b]: string[], i: number) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); const dup = p.edges.slice(0, i).filter((e: string[]) => e.slice().sort().join() === [a, b].sort().join()).length; return <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + dup * 18} ${(y1 + y2) / 2 + dup * 18} ${x2} ${y2}`} stroke="#8a7a60" stroke-width="5" fill="none" stroke-dasharray="2 6" />; })}
      {route.map((id, i) => { if (!i) return null; const [x1, y1] = pos(route[i - 1]), [x2, y2] = pos(id); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c0283a" stroke-width="4" stroke-linecap="round" />; })}
      {p.nodes.filter((n: any) => !n.blocked).map((n: any) => { const [x, y] = pos(n.id); const isEnd = n.id === p.end, isStart = n.id === p.start;
        return <g onClick={() => tap(n.id)} style={{ cursor: 'pointer' }}>
          <circle cx={x} cy={y} r={p.kind === 'knight' ? S / 2 - 4 : 22} fill={route[route.length - 1] === n.id ? '#f8dcd6' : isEnd ? '#e8f3d8' : 'rgba(255,250,240,0.9)'} stroke="#2a1f33" stroke-width="2" />
          <text x={x} y={y + 4} text-anchor="middle" font-size={p.kind === 'knight' ? 11 : 11} font-family="Pixelify Sans">{n.label ?? (isStart ? 'start' : isEnd ? 'goal' : '')}</text></g>; })}
    </svg>
    <div class="row"><button class="small" onClick={() => { const n = route.slice(0, Math.max(p.start ? 1 : 0, route.length - 1)); setRoute(n); setAnswer(n); }}>Undo</button>
      <button class="small" onClick={() => { const n = p.start ? [p.start] : []; setRoute(n); setAnswer(n); }}>Start again</button><span class="hint-line"> {p.kind === 'knight' ? `Leaps: ${Math.max(0, route.length - 1)}` : `Doorways: ${Math.max(0, route.length - 1)} / ${p.edges.length}`}</span></div>
  </div>;
}

function SpotDiff({ def, onLiveSolve, resetKey }: TplProps) {
  const p = def.params; const [found, setFound] = useState<number[]>([]);
  useEffect(() => setFound([]), [resetKey]);
  const tap = (e: MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * p.w, y = (e.clientY - r.top) / r.height * p.h;
    const i = p.diffs.findIndex(([dx, dy, dw, dh]: number[]) => x >= dx - 4 && x <= dx + dw + 4 && y >= dy - 4 && y <= dy + dh + 4);
    if (i >= 0 && !found.includes(i)) { const n = [...found, i]; setFound(n); sfx('correct'); if (n.length === p.diffs.length) setTimeout(() => onLiveSolve(n), 600); } else if (i < 0) sfx('wrong');
  };
  return <div class="tpl-spot">
    <img src={p.a} class="spot-img" />
    <div class="spot-b" onClick={tap as any}><img src={p.b} class="spot-img" />{found.map(i => { const [x, y, w, h] = p.diffs[i]; return <div class="spot-ring" style={{ left: `${x / p.w * 100}%`, top: `${y / p.h * 100}%`, width: `${w / p.w * 100}%`, height: `${h / p.h * 100}%` }} />; })}</div>
    <p class="hint-line">Found {found.length} of {p.diffs.length}. Tap the differences in the lower picture.</p>
  </div>;
}

export const TEMPLATES: Record<string, (p: TplProps) => any> = {
  sliding: Sliding, path: Path, spotdiff: SpotDiff,
  number: NumberPad, text: TextEntry, choice: Choice, select: Select, stack: Stack, toggle: Toggle, matchstick: Matchstick, arrange: Arrange,
};
