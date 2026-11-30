// Interactive puzzle templates. Each renders the interaction area and reports its current answer.
// "Live" templates (stack, toggle) report solved themselves; answer templates wait for Submit.
import { useEffect, useState } from 'preact/hooks';
import type { PuzzleDef } from '../../content/puzzles.ts';
import { SEGS, OPS, sticksOf, eqFromSticks, stackState, toggleState } from './check.ts';
import { sfx } from '../audio/audio.ts';

export interface TplProps { def: PuzzleDef; setAnswer: (a: any) => void; onLiveSolve: (a: any) => void; resetKey: number }
export const LIVE = new Set(['stack', 'toggle']);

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

export const TEMPLATES: Record<string, (p: TplProps) => any> = {
  number: NumberPad, text: TextEntry, choice: Choice, select: Select, stack: Stack, toggle: Toggle, matchstick: Matchstick, arrange: Arrange,
};
