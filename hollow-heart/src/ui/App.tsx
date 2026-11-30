import { useEffect, useRef, useState } from 'preact/hooks';
import { game, bump, useVersion, writeSave, newGame, continueGame, readSave, settings, saveSettings, totalRibbits, exportSave, importSave } from './store.ts';
import { Stage } from './Stage.tsx';
import { Dialogue, type Line } from './Dialogue.tsx';
import { Scrapbook, Ledger, objective } from './Scrapbook.tsx';
import { PuzzleScreen } from './PuzzleScreen.tsx';
import { CHARACTERS } from '../../content/characters.ts';
import { EVIDENCE } from '../../content/evidence.ts';
import { MYSTERIES } from '../../content/mysteries.ts';
import { PUZZLES } from '../../content/puzzles.ts';
import { unlock, sfx, playMusic } from '../audio/audio.ts';
import { MAX_TEACUPS } from '../engine/game.ts';
import { asset } from './assets.ts';

type Overlay = null | 'scrapbook' | 'present' | 'ledger' | 'menu' | 'settings' | 'puzzlebook';
type InvMode = 'menu' | 'examine' | 'talk' | 'move';

export function App() {
  useVersion();
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [typing, setTyping] = useState(false);
  const [fx, setFx] = useState<string[]>([]);
  const [bubble, setBubble] = useState<{ who: string; kind: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inv, setInv] = useState<InvMode>('menu');
  const [cross, setCross] = useState<{ x: number; y: number } | null>(null);
  const [replay, setReplay] = useState<string | null>(null);
  const finishRef = useRef<(() => boolean) | null>(null);
  const busy = useRef(false);
  const p = game.pending;
  const s = game.s;

  // ---- engine events → effects ----
  useEffect(() => {
    const evs = game.drainEvents();
    for (const e of evs) {
      if (e.t === 'save') writeSave();
      if (e.t === 'sfx') sfx(e.id);
      if (e.t === 'fx') { if (!settings.reduceMotion || e.kind === 'flash') flashFx(e.kind); sfx(e.kind === 'shake' ? 'shake' : 'flash'); }
      if (e.t === 'bubble') { setBubble({ who: e.who, kind: e.kind }); busy.current = true; sfx(e.kind === 'pardon' ? 'pardon' : 'isay'); flashFx('shake'); setTimeout(() => { setBubble(null); busy.current = false; }, e.kind === 'pardon' ? 600 : 1000); }
      if (e.t === 'evidence') sfx('item');
      if (e.t === 'mystery') { sfx('mystery'); showToast(`${e.action === 'open' ? 'New mystery' : 'Mystery solved'}: No. ${e.n} ${MYSTERIES[e.n]?.title ?? ''}`); }
      if (e.t === 'button') { sfx('button'); showToast('✦ You found a Spare Button!'); }
      if (e.t === 'teacup') { sfx('teacup'); flashFx('shake'); }
    }
    playMusic(s.stage.music);
  });
  const flashFx = (k: string) => { setFx(f => [...f, k]); setTimeout(() => setFx(f => f.filter(x => x !== k)), k === 'flash' ? 350 : 450); };
  const showToast = (t: string) => { setToast(t); setTimeout(() => setToast(x => (x === t ? null : x)), 2600); };
  useEffect(() => { if (p?.kind !== 'investigate') setInv('menu'); if (p?.kind !== 'point') setCross(null); }, [p?.kind]);
  useEffect(() => {
    if (p?.kind === 'wait') { const t = setTimeout(() => game.advance(), p.data.ms); return () => clearTimeout(t); }
    if (p?.kind === 'title') { const t = setTimeout(() => game.advanceTitle(), 2600); return () => clearTimeout(t); }
  }, [p]);

  // ---- current dialogue line ----
  let line: Line | null = null;
  if (p?.kind === 'say') line = p.data.gotItem ? { who: null, text: '', gotItem: p.data.gotItem, key: 'got' + p.data.gotItem } : { who: p.data.who, text: p.data.text, statement: !!p.data.statement, key: `${p.data.id ?? ''}|${p.data.text}|${s.trial?.idx ?? ''}` };
  if (p?.kind === 'cross' && p.data.statement) line = { who: game.d.content.testimonies[s.trial!.testimony].witness, text: p.data.statement.text, statement: true, key: 'cross' + s.trial!.idx + p.data.statement.n };

  // auto mode
  useEffect(() => {
    if (!settings.auto || typing || p?.kind !== 'say') return;
    const t = setTimeout(() => tapAdvance(), 1400); return () => clearTimeout(t);
  }, [typing, p]);

  const tapAdvance = () => {
    unlock();
    if (busy.current) return;
    if (finishRef.current?.()) return;
    if (p?.kind === 'say' || p?.kind === 'wait') { game.advance(); }
    else if (p?.kind === 'title') game.advanceTitle();
  };

  const onStageTap = (x: number, y: number) => {
    unlock();
    if (p?.kind === 'investigate' && inv === 'examine') { game.examine(x, y); return; }
    if (p?.kind === 'point') { setCross({ x, y }); sfx('select'); return; }
    tapAdvance();
  };

  if (s.mode === 'title') return <Title onStart={(cont) => { unlock(); sfx('select'); cont ? continueGame() : newGame(); }} />;

  const caseNo = s.caseNo;
  const marks = p?.kind === 'investigate' && inv === 'examine'
    ? game.hotspots().filter(h => game.isExamined(h.id)).map(h => ({ x: h.rect[0] + h.rect[2] / 2, y: h.rect[1] + h.rect[3] / 2 })) : [];

  const presentPrompt = p?.kind === 'present' ? p.data.prompt : null;
  const inTrial = s.mode === 'trial' || !!s.stage.bg?.startsWith('court_') && s.stage.bg !== 'court_lobby';

  return <div class={`app case-${caseNo}`}>
    <div class="topbar">
      <button class="menu-btn" onClick={() => setOverlay('menu')}>☰</button>
      {inTrial ? <div class="teacups">{Array.from({ length: MAX_TEACUPS }, (_, i) => <span class={i < s.teacups ? 'cup' : 'cup broken'}>{i < s.teacups ? '☕' : '✕'}</span>)}</div>
        : <div class="loc">{p?.kind === 'investigate' ? game.location()?.name : ''}</div>}
      <div class="counters"><span title="Spare Buttons">✦ {s.buttons}</span><span title="Ribbits">◎ {totalRibbits()}</span></div>
    </div>

    <Stage speaker={line?.who ?? null} typing={typing} onTap={onStageTap} mode={p?.kind ?? 'none'} fx={fx} marks={marks} crosshair={cross}>
      {p?.kind === 'title' && <div class={`title-card ${p.data.cross ? 'cross' : ''}`}><div class="sub">{p.data.sub}</div><div class="main">{p.data.text}</div></div>}
      {bubble && <Bubble who={bubble.who} kind={bubble.kind} />}
      {p?.kind === 'investigate' && inv === 'examine' && <div class="examine-hint">Tap anything to examine it</div>}
      {s.mode === 'gameover' && <div class="gameover"><h2>Court is adjourned…</h2><p>…for a nice lie down.</p></div>}
    </Stage>

    <div class="dialogue-wrap" onClick={tapAdvance}>
      <Dialogue line={line} onTyping={setTyping} finishRef={finishRef} idle={p?.kind === 'investigate' && inv !== 'examine' ? objective() : undefined} />
    </div>

    <div class="panel">
      {s.mode === 'gameover' && <div class="choices"><button class="big" onClick={() => { game.retry(); }}>Try again</button><button onClick={() => { writeSave(); game.s.mode = 'title'; game.pending = null; game.s.stack = []; bump(); }}>Back to title</button></div>}
      {p?.kind === 'choice' && <div class="choices">{p.data.options.map((o: any) => <button onClick={() => { sfx('select'); game.choose(o.i); }}>{o.text}</button>)}</div>}
      {p?.kind === 'investigate' && <InvestigatePanel mode={inv} setMode={setInv} openScrapbook={() => setOverlay('scrapbook')} />}
      {p?.kind === 'cross' && <CrossPanel openPresent={() => setOverlay('present')} />}
      {p?.kind === 'present' && <div class="prompt-panel"><p>{presentPrompt}</p><button class="big" onClick={() => setOverlay('present')}>Open the Scrapbook</button></div>}
      {p?.kind === 'point' && <div class="prompt-panel"><p>{p.data.prompt}</p><p class="small-note">Tap the picture, then confirm.</p><button class="big" disabled={!cross} onClick={() => { game.point(cross!.x, cross!.y); }}>{caseNo === 4 ? 'Right there!' : 'Observe!'}</button></div>}
      {p?.kind === 'end' && s.mode !== 'gameover' && <div class="choices"><button class="big" onClick={() => { writeSave(); game.s.mode = 'title'; game.pending = null; bump(); }}>Back to the title screen</button></div>}
      {(p?.kind === 'say' || p?.kind === 'title') && <div class="tap-hint" onClick={tapAdvance}>{p.kind === 'say' && !typing ? 'Tap to continue' : ''}</div>}
    </div>

    {p?.kind === 'puzzle' && <PuzzleScreen key={p.data.id} id={p.data.id} onDone={(ok) => game.puzzleDone(ok)} />}
    {replay && <PuzzleScreen key={'r' + replay} id={replay} replay onDone={() => setReplay(null)} />}
    {overlay === 'scrapbook' && <Scrapbook mode={game.talking && p?.kind === 'investigate' ? 'present' : 'view'} prompt={game.talking ? `Show something to ${CHARACTERS[game.talking]?.name}?` : undefined} onPresent={(id) => { setOverlay(null); game.presentTo(game.talking!, id); }} onClose={() => setOverlay(null)} />}
    {overlay === 'present' && <Scrapbook mode="present" prompt={presentPrompt ?? 'Which evidence contradicts this statement?'} profilesAllowed={p?.kind !== 'present' || !!p.data.profiles || true} onPresent={(id) => { setOverlay(null); game.present(id); }} onClose={() => setOverlay(null)} />}
    {overlay === 'ledger' && <Ledger onClose={() => setOverlay(null)} />}
    {overlay === 'menu' && <Menu go={setOverlay} close={() => setOverlay(null)} />}
    {overlay === 'settings' && <SettingsScreen onClose={() => setOverlay(null)} />}
    {overlay === 'puzzlebook' && <PuzzleBook onClose={() => setOverlay(null)} play={(id) => { setOverlay(null); setReplay(id); }} />}
    {toast && <div class="toast">{toast}</div>}
  </div>;
}

function Bubble({ who, kind }: { who: string; kind: string }) {
  const text = kind === 'pardon' ? (who === 'tiggle' ? 'Wait!' : 'Pardon me—') : kind === 'fib' ? "That's a fib!" : kind === 'observe' ? (who === 'tiggle' ? 'Look!' : 'Observe!') : (who === 'tiggle' ? 'I say!' : 'I SAY!');
  return <div class={`bubble ${kind}`}>
    <svg viewBox="0 0 300 160" width="300" height="160"><path d="M20 70 L5 40 L45 45 L40 10 L85 30 L105 2 L130 28 L165 4 L180 32 L225 8 L230 40 L280 25 L262 62 L298 80 L262 98 L285 130 L232 120 L228 155 L180 128 L150 158 L125 128 L80 150 L78 118 L30 135 L42 102 L2 96 Z" fill="#fff8e6" stroke="#2a1f33" stroke-width="5" stroke-linejoin="round" /></svg>
    <span>{text}</span>
  </div>;
}

function InvestigatePanel({ mode, setMode, openScrapbook }: { mode: InvMode; setMode: (m: InvMode) => void; openScrapbook: () => void }) {
  const [who, setWho] = useState<string | null>(null);
  useEffect(() => { if (mode !== 'talk') { setWho(null); if (game.talking) game.talkTo(null); } }, [mode]);
  const loc = game.location()!;
  const thought = objective();
  if (mode === 'examine') return <div class="inv"><p class="inv-note">Tap anything on the picture above.</p><button class="back" onClick={() => setMode('menu')}>← Done examining</button></div>;
  if (mode === 'move') return <div class="inv"><div class="list">
    {game.exits().map(e => <button class="exit" onClick={() => { sfx('move'); game.takeExit(e.i); }}>➜ {e.label}</button>)}
    {game.moves().map(m => <button onClick={() => { sfx('move'); setMode('menu'); game.moveTo(m.to); }}>➜ {game.d.content.locations[m.to].name}</button>)}
    {!game.moves().length && !game.exits().length && <p class="inv-note">There's nowhere else to go yet.</p>}
  </div><button class="back" onClick={() => setMode('menu')}>← Back</button></div>;
  if (mode === 'talk') {
    if (!who) return <div class="inv"><div class="list">{game.persons().map(pp => <button onClick={() => { setWho(pp.who); game.talkTo(pp.who); sfx('select'); }}>{CHARACTERS[pp.who]?.name}</button>)}
      {!game.persons().length && <p class="inv-note">There's nobody here to talk to.</p>}</div><button class="back" onClick={() => setMode('menu')}>← Back</button></div>;
    return <div class="inv"><div class="list topics">{game.topicsFor(who).map(t => <button class={t.seen ? 'seen' : 'new'} onClick={() => { sfx('select'); game.topic(who, t.i); }}>{t.seen ? '' : '✦ '}{t.text}</button>)}
      <button class="present-btn" onClick={openScrapbook}>Show the Scrapbook…</button></div>
      <button class="back" onClick={() => { setWho(null); game.talkTo(null); }}>← Back</button></div>;
  }
  return <div class="inv">
    {thought && <p class="thought-line">💭 {thought}</p>}
    <div class="actions">
      <button onClick={() => { setMode('examine'); sfx('select'); }}><span>🔍</span>Examine</button>
      <button disabled={!game.persons().length} onClick={() => { setMode('talk'); sfx('select'); }}><span>💬</span>Talk</button>
      <button onClick={() => { setMode('move'); sfx('select'); }} class={game.exits().length ? 'pulse' : ''}><span>🧭</span>Move</button>
      <button onClick={() => { openScrapbook(); sfx('page'); }}><span>📖</span>Scrapbook</button>
    </div>
    <p class="loc-sub">{loc.name}</p>
  </div>;
}

function CrossPanel({ openPresent }: { openPresent: () => void }) {
  const tr = game.s.trial!; const t = game.d.content.testimonies[tr.testimony];
  const n = game.visibleStatements(t).length;
  const tiggle = game.s.caseNo === 4;
  return <div class="cross">
    <div class="cross-title">— {t.title} —</div>
    <div class="nav"><button onClick={() => { sfx('select'); game.crossStep(-1); }}>◀</button><span>Statement {tr.idx + 1} of {n}</span><button onClick={() => { sfx('select'); game.crossStep(1); }}>▶</button></div>
    <div class="cross-actions">
      <button class="press" onClick={() => game.press()}>{tiggle ? 'Wait!' : 'Pardon me—'}<small>press</small></button>
      <button class="presentbig" onClick={() => { sfx('page'); openPresent(); }}>{tiggle ? 'Look!' : 'Observe!'}<small>present</small></button>
    </div>
    {t.hunch && <button class="hunch" disabled={game.s.buttons < 1} onClick={() => game.hunch()}>{tiggle ? "Pip's Hunch" : "Tiggle's Hunch"} (✦1)</button>}
  </div>;
}

function Menu({ go, close }: { go: (o: Overlay) => void; close: () => void }) {
  return <div class="overlay menu" onClick={close}>
    <div class="menu-card" onClick={e => e.stopPropagation()}>
      <h2>Menu</h2>
      <button onClick={() => go('scrapbook')}>📖 Scrapbook</button>
      <button onClick={() => go('ledger')}>🗝 Mysteries Ledger</button>
      <button onClick={() => go('puzzlebook')}>🧩 Puzzle Book</button>
      <button onClick={() => go('settings')}>⚙ Settings</button>
      <button onClick={() => { writeSave(); game.s.mode = 'title'; game.pending = null; close(); bump(); }}>🏠 Save & return to title</button>
      <button onClick={close}>Back to the game</button>
    </div>
  </div>;
}

function PuzzleBook({ onClose, play }: { onClose: () => void; play: (id: string) => void }) {
  const found = Object.entries(game.s.puzzles).filter(([, v]) => v.found).sort();
  return <div class="overlay puzzlebook">
    <div class="sb-head"><button class="x" onClick={onClose}>←</button><h2>Tiggle's Puzzle Book</h2></div>
    <p class="pb-total">Ribbits: ◎ {totalRibbits()}</p>
    <div class="pb-list">{found.length === 0 && <p class="empty-note">No puzzles yet!</p>}
      {found.map(([id, v]) => <button class={v.solved ? 'solved' : ''} onClick={() => v.solved && play(id)}><span>No. {id}</span> {PUZZLES[id]?.title} {v.solved ? `◎ ${v.ribbits}` : '(unsolved)'}</button>)}</div>
  </div>;
}

function SettingsScreen({ onClose }: { onClose: () => void }) {
  const [, f] = useState(0);
  const set = (k: keyof typeof settings, v: any) => { (settings as any)[k] = v; saveSettings(); f(x => x + 1); };
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  return <div class="overlay settings">
    <div class="sb-head"><button class="x" onClick={onClose}>←</button><h2>Settings</h2></div>
    <label>Text speed <input type="range" min="0.5" max="3" step="0.25" value={settings.textSpeed} onInput={e => set('textSpeed', Number((e.target as HTMLInputElement).value))} /></label>
    <label>Text size <select value={settings.textSize} onChange={e => set('textSize', (e.target as HTMLSelectElement).value)}><option value="normal">Normal</option><option value="large">Large</option><option value="xl">Extra large</option></select></label>
    <label><input type="checkbox" checked={settings.auto} onChange={e => set('auto', (e.target as HTMLInputElement).checked)} /> Auto-advance text</label>
    <label><input type="checkbox" checked={settings.reduceMotion} onChange={e => set('reduceMotion', (e.target as HTMLInputElement).checked)} /> Reduce motion</label>
    <label><input type="checkbox" checked={settings.contrast} onChange={e => set('contrast', (e.target as HTMLInputElement).checked)} /> High-contrast text</label>
    <label>Music <input type="range" min="0" max="1" step="0.05" value={settings.music} onInput={e => set('music', Number((e.target as HTMLInputElement).value))} /></label>
    <label>Sound effects <input type="range" min="0" max="1" step="0.05" value={settings.sfx} onInput={e => set('sfx', Number((e.target as HTMLInputElement).value))} /></label>
    <label>Text blips <input type="range" min="0" max="1" step="0.05" value={settings.blips} onInput={e => set('blips', Number((e.target as HTMLInputElement).value))} /></label>
    <div class="savecode">
      <button onClick={() => { setErr(''); setCode(exportSave()); }}>Show my save code</button>
      {err && <p class="form-error">{err}</p>}
      <textarea value={code} placeholder="Paste a save code here to load it" onInput={e => setCode((e.target as HTMLTextAreaElement).value)} />
      <button onClick={() => { try { importSave(code); continueGame(); onClose(); } catch (e2) { setErr((e2 as Error).message || 'That save code didn\'t work.'); } }}>Load this save code</button>
    </div>
  </div>;
}

function Title({ onStart }: { onStart: (cont: boolean) => void }) {
  const has = !!readSave();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return <div class="title-screen" onClick={() => unlock()}>
    <div class="title-art" style={{ backgroundImage: asset('cg/title.png') ? `url(${asset('cg/title.png')})` : undefined }} />
    <div class="logo"><div class="l1">Friggle Fraggle</div><div class="l2">and the Hollow Heart</div><div class="l3">A Londown Mystery</div></div>
    <div class="title-buttons">
      {has && <button class="big" onClick={() => onStart(true)}>Continue</button>}
      <button class={has ? '' : 'big'} onClick={() => { if (has) setConfirming(true); else onStart(false); }}>New Game</button>
      <button onClick={() => setSettingsOpen(true)}>Settings</button>
    </div>
    {settingsOpen && <SettingsScreen onClose={() => setSettingsOpen(false)} />}
    {confirming && <div class="confirm-card"><div>
      <p>Start a new game? Your saved progress will be replaced.</p>
      <button class="big" onClick={() => { setConfirming(false); onStart(false); }}>Yes, start again</button>
      <button onClick={() => setConfirming(false)}>No, keep my save</button>
    </div></div>}
  </div>;
}
