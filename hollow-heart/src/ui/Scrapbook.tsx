import { useState } from 'preact/hooks';
import { game } from './store.ts';
import { EVIDENCE, DOCS } from '../../content/evidence.ts';
import { MYSTERIES, OBJECTIVES } from '../../content/mysteries.ts';
import { asset } from './assets.ts';
import { PICTURES } from './pictures.tsx';
import { parseCond } from '../../tools/content/teacup.ts';
import { sfx } from '../audio/audio.ts';

export function Icon({ id, size = 48 }: { id: string; size?: number }) {
  const e = EVIDENCE[id]; const src = asset(`items/${e?.icon || id}.png`);
  if (src) return <img class="icon" src={src} width={size} height={size} />;
  if (e?.kind === 'profile') {
    const face = asset(`chars/${id.replace(/^p_/, '')}/neutral.png`);
    if (face) return <div class="icon prof-face" style={{ width: `${size}px`, height: `${size}px`, backgroundImage: `url(${face})` }} />;
  }
  const initials = (e?.name || id).replace(/^The /, '').split(/\s+/).map(w => w[0]).join('').slice(0, 2);
  return <div class={`icon ph-icon ${e?.kind === 'profile' ? 'prof' : ''}`} style={{ width: `${size}px`, height: `${size}px` }}>{initials}</div>;
}

export function Scrapbook({ mode, prompt, onPresent, onClose, profilesAllowed = true }: { mode: 'view' | 'present'; prompt?: string; onPresent?: (id: string) => void; onClose: () => void; profilesAllowed?: boolean }) {
  const [tab, setTab] = useState<'evidence' | 'profile'>('evidence');
  const items = game.s.evidence.filter(id => (EVIDENCE[id]?.kind ?? 'evidence') === tab);
  const [sel, setSel] = useState<string | null>(items[0] ?? null);
  const [doc, setDoc] = useState(false);
  const e = sel ? EVIDENCE[sel] : null;
  const d = e?.doc ? DOCS[e.doc] : null;
  return <div class="overlay scrapbook" onClick={(ev) => ev.stopPropagation()}>
    <div class="sb-head">
      <button class="x" onClick={() => { sfx('back'); onClose(); }}>←</button>
      <h2>Tiggle's Scrapbook</h2>
    </div>
    {prompt && <div class="sb-prompt">{prompt}</div>}
    <div class="tabs">
      <button class={tab === 'evidence' ? 'on' : ''} onClick={() => { setTab('evidence'); setSel(game.s.evidence.find(i => (EVIDENCE[i]?.kind ?? 'evidence') === 'evidence') ?? null); sfx('page'); }}>Evidence</button>
      <button class={tab === 'profile' ? 'on' : ''} onClick={() => { setTab('profile'); setSel(game.s.evidence.find(i => EVIDENCE[i]?.kind === 'profile') ?? null); sfx('page'); }}>Profiles</button>
    </div>
    <div class="sb-grid">
      {items.length === 0 && <p class="empty-note">Nothing here yet!</p>}
      {items.map(id => <button class={`sb-cell ${sel === id ? 'sel' : ''} ${game.s.newItems.includes(id) ? 'new' : ''}`} onClick={() => { setSel(id); setDoc(false); sfx('select'); }}>
        <Icon id={id} size={40} /></button>)}
    </div>
    {e && <div class="sb-detail">
      <div class="sb-detail-head"><Icon id={sel!} size={56} /><div><h3>{e.name}</h3><p class="short">{e.short}</p></div></div>
      {!doc && <p class="desc">{e.desc}</p>}
      {doc && d && <div class="docpage">
        <h4>{d.title}</h4>
        {d.picture && PICTURES[d.picture] && <div class="doc-picture">{PICTURES[d.picture]()}</div>}
        <pre>{d.body}</pre>
      </div>}
      <div class="sb-actions">
        {d && <button onClick={() => { setDoc(!doc); sfx('page'); }}>{doc ? 'Close' : 'Examine'}</button>}
        {mode === 'present' && (profilesAllowed || e.kind !== 'profile') && <button class="present" onClick={() => onPresent?.(sel!)}>{game.s.caseNo === 4 ? 'Look!' : 'Observe!'}</button>}
      </div>
    </div>}
  </div>;
}

export function objective(): string {
  for (const o of OBJECTIVES) { if (!o.when.startsWith(`c${game.s.caseNo}_`)) continue; try { if (game.check(parseCond(o.when))) return o.text; } catch { /* ignore */ } }
  return '';
}

export function Ledger({ onClose }: { onClose: () => void }) {
  const ms = Object.entries(game.s.mysteries).map(([n, st]) => ({ n: Number(n), st }));
  const obj = objective();
  return <div class="overlay ledger" onClick={(ev) => ev.stopPropagation()}>
    <div class="sb-head"><button class="x" onClick={onClose}>←</button><h2>The Mysteries Ledger</h2></div>
    {obj && <div class="thoughts"><b>Tiggle's Thoughts</b><p>{obj}</p></div>}
    <ol class="mysteries">
      {ms.length === 0 && <p class="empty-note">No mysteries yet. Something is bound to turn up.</p>}
      {ms.map(m => <li class={m.st}><span class="no">No. {m.n}</span> {MYSTERIES[m.n]?.title}{m.st === 'solved' && <span class="stamp">SOLVED</span>}</li>)}
    </ol>
  </div>;
}
