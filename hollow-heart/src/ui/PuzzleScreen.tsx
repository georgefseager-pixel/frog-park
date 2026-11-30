import { useEffect, useRef, useState } from 'preact/hooks';
import { game, bump } from './store.ts';
import { PUZZLES } from '../../content/puzzles.ts';
import { TEMPLATES, LIVE } from '../puzzles/templates.tsx';
import { checkPuzzle } from '../puzzles/check.ts';
import { CHARACTERS } from '../../content/characters.ts';
import { asset, charImg } from './assets.ts';
import { sfx, playMusic } from '../audio/audio.ts';
import { PICTURES } from './pictures.tsx';

const HINT_COST = [1, 1, 1, 2];

export function PuzzleScreen({ id, onDone, replay }: { id: string; onDone: (solved: boolean) => void; replay?: boolean }) {
  const def = PUZZLES[id];
  const [phase, setPhase] = useState<'intro' | 'play' | 'right' | 'wrong'>('intro');
  const [answer, setAnswer] = useState<any>(null);
  const [resetKey, setResetKey] = useState(0);
  const [hints, setHints] = useState(false);
  const [memo, setMemo] = useState(false);
  const prevMusic = useRef(game.s.stage.music);
  const ps = game.s.puzzles[id] || { hints: 0, wrong: 0, solved: false, found: true, ribbits: 0 };
  const value = Math.round(def.ribbits * Math.max(0.4, 1 - 0.1 * ps.wrong));
  useEffect(() => { playMusic('puzzle'); return () => playMusic(prevMusic.current); }, []);

  const submit = (a = answer) => {
    if (checkPuzzle(def, a)) { sfx('correct'); setPhase('right'); }
    else { sfx('wrong'); if (!replay) game.puzzleWrong(id); setPhase('wrong'); }
  };
  const Tpl = TEMPLATES[def.template];
  const giver = CHARACTERS[def.giver];
  const pic = def.picture ? asset(`puzzles/${def.picture}.png`) : null;

  if (phase === 'intro') return <div class="overlay puzzle intro" onClick={() => { sfx('select'); setPhase('play'); }}>
    <div class="pz-card">
      <div class="pz-no">PUZZLE No. {def.id}</div>
      <h2>{def.title}</h2>
      <div class="pz-giver">{charImg(def.giver, 'neutral') ? <img src={charImg(def.giver, 'neutral')!} /> : <div class="ph-mini" style={{ background: giver?.color }} />}<span>from {giver?.name}</span></div>
      <div class="pz-value">◎ {value} Ribbits</div>
      <p class="tap">Tap to begin</p>
    </div>
  </div>;

  if (phase === 'right') return <div class="overlay puzzle result right">
    <div class="pz-card">
      <div class="stamp-big">Splendid!</div>
      <h2>{def.title}</h2>
      <p class="explain">{def.explain}</p>
      {!replay && <div class="pz-value">+ ◎ {value} Ribbits</div>}
      <button class="big" onClick={() => onDone(true)}>Continue</button>
    </div>
  </div>;

  if (phase === 'wrong') return <div class="overlay puzzle result wrong">
    <div class="pz-card">
      <div class="stamp-big no">Not quite…</div>
      <p>That isn't the answer. {def.required ? "Shall we have another go?" : 'Try again, or come back to it later.'}</p>
      <button class="big" onClick={() => { setPhase('play'); setResetKey(k => k + 1); setAnswer(null); }}>Try again</button>
      {!def.required && <button onClick={() => onDone(false)}>Quit for now</button>}
    </div>
  </div>;

  return <div class="overlay puzzle play" onClick={e => e.stopPropagation()}>
    <div class="pz-head"><span>No. {def.id}</span><b>{def.title}</b><span>◎ {value}</span></div>
    {pic && <img class="pz-pic" src={pic} />}
    {!pic && def.picture && PICTURES[def.picture] && <div class="pz-pic code">{PICTURES[def.picture]()}</div>}
    <div class="pz-text">{def.text.split('\n').map(l => l ? <p>{l}</p> : null)}</div>
    <div class="pz-area">
      <Tpl def={def} setAnswer={setAnswer} resetKey={resetKey} onLiveSolve={(a) => submit(a)} />
      {memo && <Memo />}
    </div>
    <div class="pz-bar">
      <button onClick={() => setHints(true)}>Hints</button>
      <button class={memo ? 'on' : ''} onClick={() => setMemo(!memo)}>Memo</button>
      {!def.required && <button onClick={() => onDone(false)}>Quit</button>}
      {!LIVE.has(def.template) && <button class="submit" disabled={answer === null || answer === '' || (Array.isArray(answer) && !answer.length)} onClick={() => submit()}>Submit</button>}
    </div>
    {hints && <Hints id={id} onClose={() => setHints(false)} replay={replay} />}
  </div>;
}

function Hints({ id, onClose, replay }: { id: string; onClose: () => void; replay?: boolean }) {
  const def = PUZZLES[id];
  const ps = game.s.puzzles[id];
  const unlocked = replay ? 4 : ps?.hints ?? 0;
  const [, force] = useState(0);
  const buy = () => { if (game.buyHint(id, HINT_COST[unlocked])) { sfx('hint'); force(x => x + 1); bump(); } else sfx('wrong'); };
  return <div class="hints" onClick={e => e.stopPropagation()}>
    <h3>Hints <small>✦ {game.s.buttons} Spare Buttons</small></h3>
    {def.hints.map((h, i) => i < unlocked
      ? <div class="hint open"><b>{i === 3 ? 'Super Hint' : `Hint ${i + 1}`}</b><p>{h}</p></div>
      : i === unlocked ? <button class="hint buy" onClick={buy}>Unlock {i === 3 ? 'the Super Hint' : `Hint ${i + 1}`} for ✦ {HINT_COST[i]}</button>
        : <div class="hint locked">{i === 3 ? 'Super Hint' : `Hint ${i + 1}`} 🔒</div>)}
    <button onClick={onClose}>Back to the puzzle</button>
  </div>;
}

function Memo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  useEffect(() => { const c = ref.current!; const r = c.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2; }, []);
  const pos = (e: PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; };
  return <div class="memo">
    <canvas ref={ref}
      onPointerDown={(e) => { drawing.current = true; const ctx = ref.current!.getContext('2d')!; const [x, y] = pos(e as any); ctx.beginPath(); ctx.moveTo(x, y); }}
      onPointerMove={(e) => { if (!drawing.current) return; const ctx = ref.current!.getContext('2d')!; const [x, y] = pos(e as any); ctx.lineTo(x, y); ctx.strokeStyle = '#c0283a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(); }}
      onPointerUp={() => { drawing.current = false; }} />
    <button class="small clear" onClick={() => { const c = ref.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); }}>Clear memo</button>
  </div>;
}
