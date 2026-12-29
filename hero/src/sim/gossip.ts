import { clear, down, fair, has, say, sees, type Guard, type World } from './sim';
/** What they make of it all. Whoever's nearest and can see says one thing, and never the same thing twice in a night. Nothing here changes what anybody does. */

/** `him`: whoever can see you. `it`: somebody else who can see where it happened. `self`: the one it happened to. */
type By = 'him' | 'it' | 'self';
const LINES: Record<string, [By, number, ...string[]]> = {
  hexed: ['it', 0.6, 'Don\u2019t tread on him!', 'He owes me twenty quid.'],
  abduct: ['it', 1.1, 'I knew it!', 'They took him!'],
  grow: ['him', 0.7, 'What\u2019s he been eating?', 'That\u2019s not fair.'],
  shrink: ['him', 0.5, 'He\u2019s tiny!'],
  wolf: ['it', 0.35, 'Is that a wolf?', 'Sit! SIT!'], haul: ['it', 0.5, 'Drop him! DROP!', 'It\u2019s got Kevin!'], yanked: ['it', 0.7, 'They were always close.'], hung: ['it', 0.8, 'How are we getting him down?'], twinkle: ['it', 0.7, 'He owed me a tenner.'],
  peace: ['him', 0.3, 'He\u2019s not even armed.', 'I can\u2019t shoot him. Look at him.'],
  bees: ['it', 0.7, 'Don\u2019t bring them over here!', 'I\u2019m allergic!'],
  blink: ['him', 0.7, 'He was just there!'], shadow: ['him', 0.7, 'He was just there!'],
  swapped: ['it', 0.7, 'How did you get over there?'],
  pan: ['him', 0.6, 'Is that non-stick?', 'Is that a frying pan?'],
  phase: ['him', 0.5, 'I can see right through him.'],
  laser: ['him', 0.7, 'Out of his EYES?!'],
  frozen: ['it', 0.8, 'Somebody get a hairdryer.'],
  lift: ['self', 1.5, 'I feel sick.', 'I left my stomach down there.'],
  decoy: ['him', 0.6, 'There\u2019s two of them!'],
  unstop: ['it', 0.8, 'What just happened?'],
  rocket: ['it', 0.9, 'That can\u2019t be legal.'],
  melt: ['it', 0.9, 'My eyebrows!'],
  drain: ['it', 0.8, 'Did he just bite him?'],
  huff: ['self', 0.6, 'My hat!'],
  sink: ['it', 0.7, 'Who\u2019s downstairs?', 'He went through the floor!'],
  skid: ['it', 0.7, 'There was a sign.'], spill: ['it', 0.7, 'Somebody could slip on that.', 'Who left that there?'],
  goo: ['him', 0.7, 'He\u2019s got something down his back!', 'What is THAT?'], gobble: ['it', 0.7, 'It ate him!', 'Is it still hungry?'], spatout: ['it', 0.8, 'It didn\u2019t like him.', 'He\u2019s all sticky.'],
  haunt: ['it', 1, 'I\u2019m not going in there.', 'Not this again.'], hurled: ['it', 0.8, 'The furniture\u2019s on his side!'],
  sniped: ['it', 0.5, 'Sniper!', 'Get away from the windows!'], warp: ['it', 0.8, 'Where\u2019s he gone?', 'I\u2019m not going in after him.'], warped: ['him', 0.5, 'He went in over there!'], hard: ['him', 0.7, 'What\u2019s that made of?'], boing: ['it', 0.8, 'Is that a trampoline?', 'My turn next.'],
  slammed: ['self', 1.6, 'My fingers!', 'By dose!'], inched: ['it', 0.7, 'He came through the wall!', 'Nobody lean on anything.'], flurried: ['it', 0.7, 'Did you see that?', 'See what?'],
  livewire: ['it', 0.8, 'They said they\u2019d fixed the wiring.', 'Is that supposed to do that?'], stuck: ['self', 1.3, 'Don\u2019t just stand there!', 'My arm\u2019s asleep.'], torn: ['self', 0.4, 'It\u2019s in my hair.', 'Who strings a web in a doorway?'],
  gripped: ['self', 1.1, 'Don\u2019t let go. Don\u2019t let go.', 'I had three good reasons not to come in today.'], shoved: ['it', 0.8, 'Where\u2019s he going?', 'Somebody grab his foot!'], splat: ['it', 0.8, 'He didn\u2019t slow down.'],
  skylight: ['it', 0.8, 'That was the roof!', 'It\u2019s going to rain in here.'], lugged: ['it', 0.7, 'That was bolted down!', 'Mind the filing!'], evening: ['it', 0.9, 'Who was that?'],
  chomp: ['it', 0.9, 'How is there a shark?', 'We need a bigger office.'], stuffed: ['it', 0.8, 'There\u2019s somebody in there!'], swung: ['it', 0.9, 'Have they got permission for that?', 'I think that was holding the roof up.'],
  sharked: ['it', 0.9, 'It was in the air!', 'How did it get up there?'], slapshot: ['it', 0.8, 'That\u2019s a penalty.'], sonic: ['it', 1.6, 'What? WHAT?'], steamed: ['it', 0.8, 'Who\u2019s having a bath?'], skated: ['it', 0.7, 'He\u2019s not slowing down.'],
  yoyoed: ['it', 0.7, 'Make your mind up.'], hatched: ['it', 0.9, 'Since when is there a hatch there?', 'What else is under there?'], herd: ['it', 0.8, 'Is that a goat?', 'Who let that in?'], grabbed: ['it', 0.9, 'Something\u2019s got him!'], boots: ['it', 1, 'Those are his boots.', 'Is that all that\u2019s left?'],
  // the furniture
  'w.piano': ['it', 0.8, 'I was learning that.'], 'w.tank': ['it', 0.6, 'The fish! Get the fish!'], 'w.tv': ['it', 0.6, 'I was watching that.'], 'w.wine': ['it', 0.7, 'Not the red!'], 'w.bar': ['it', 0.7, 'Not the good stuff!'], 'w.vase': ['it', 0.7, 'That was Ming.'], 'w.art': ['it', 0.8, 'My kid could\u2019ve done that.'],
  'w.dino': ['it', 1, 'That was sixty-five million years old!'], 'w.mummy': ['it', 0.8, 'We\u2019re cursed. That\u2019s us cursed.'], 'w.servers': ['it', 0.7, 'There goes the wifi.'], 'w.dj': ['it', 0.8, 'I\u2019d requested that one.'], 'w.fridge': ['it', 0.7, 'My lunch was in that.'], 'w.washer': ['it', 0.7, 'My whites!'], 'w.bed': ['it', 0.7, 'I was about to have a lie-down.'],
  'w.teddy': ['it', 0.7, 'Leave the bears out of this!'], 'w.barrels': ['it', 0.7, 'Who keeps those indoors?'], 'w.van': ['it', 0.8, 'That\u2019s on finance!'], 'w.wail': ['it', 0.9, 'Is that mine?'], 'w.cooler': ['it', 0.7, 'That was all the water.'], 'w.desk': ['it', 0.7, 'I\u2019d just filed those.'], 'w.statue': ['it', 0.7, 'That had a head.'], 'w.disco': ['it', 0.8, 'Seven years\u2019 bad luck, that. Per tile.'], 'w.cockpit': ['it', 1.6, 'Who\u2019s driving?', 'Was that the brakes?'], 'w.cogs': ['it', 0.8, 'That looked important.'], 'w.cistern': ['it', 0.7, 'That was the tea water.'], 'w.gauges': ['it', 0.7, 'It\u2019s always read zero.'],
  volt: ['self', 0.7, 'My fillings!'],
  hole: ['it', 0.5, 'Hold on to something!'],
  rang: ['it', 0.7, 'It came back!'],
  fly: ['him', 0.7, 'He can FLY?'],
  bubble: ['self', 0.35, 'Oh, come on.'],
  tough: ['self', 0.35, 'I definitely hit him.'],
  punt: ['it', 0.6, 'He kicked a frog!', 'That was Dave!'],
  tripped: ['it', 0.8, 'Slip-ons, mate.', 'He\u2019s never learnt to tie them.'],
  tunnelhit: ['it', 1.4, 'I said \u2018tunnel\u2019.', 'Did he not hear the horn?'], bridgehit: ['it', 1.2, 'I said \u2018bridge\u2019.', 'That\u2019s the third one this year.'],
  gust: ['self', 0.6, 'Did you feel a draught?'],
  sniff: ['self', 0.2, 'What\u2019s that smell?'],
};
/** Something worth remarking on: when, where, what, who it happened to, and who was watching. */
export interface Gab { at: number; k: string; x: number; y: number; id: number; by: number[] }
/** In a fit state to say so. */
const able = (w: World, g: Guard) => fair(w, g) && !down(g) && g.ice <= 0 && g.web <= 0 && g.frog <= 0 && g.bees <= 0 && g.ape <= 0 && g.gone <= 0 && g.mind <= 0 && !g.risen && !g.fake && !g.tail, idle = (w: World, g: Guard) => able(w, g) && g.float <= 0 && !['stun', 'yield', 'pinned', 'held'].includes(g.st);
/** Who saw it, not counting whoever it happened to. */
const saw = (w: World, x: number, y: number, id: number) => w.guards.filter((g) => g.id !== id && idle(w, g) && Math.hypot(g.x - x, (g.y - y) * 1.6) < 11 && (Math.hypot(g.x - x, g.y - y) < 3 || (x - g.x) * g.f > 0) && clear(w, g.x, g.y - 1.5, x, y)).map((g) => g.id);
function who(w: World, q: Gab): Guard | null {
  const by = LINES[q.k][0], one = w.guards[q.id]; if (by === 'self') return one && able(w, one) && (q.k !== 'sniff' || one.st === 'calm') ? one : null;
  let best: Guard | null = null, bd = 11; for (const g of w.guards) { if (g.id === q.id || !idle(w, g) || !(by === 'him' ? sees(w, g) > 0 : q.by.includes(g.id))) continue; const d = Math.hypot(g.x - q.x, (g.y - q.y) * 1.6); if (d < bd) { bd = d; best = g; } } return best;
}
/** What's happened just now that's worth a remark? */
function news(w: World): Gab | null {
  const h = w.hero, by = (x: number, y: number) => { let b = -1, d = 1.6; for (const g of w.guards) { const m = Math.hypot(g.x - x, g.y - 1 - y); if (m < d) { d = m; b = g.id; } } return b; }, on = (k: string, x: number, y: number, id: number): Gab | null => { if (w.told.includes(k)) return null; const it = LINES[k][0] === 'it', by = it ? saw(w, x, y, id) : []; return it && !by.length ? null : { at: w.tick + Math.round(LINES[k][1] * 60), k, x, y, id, by }; };
  let shot = -1; for (const e of w.ev) {
    if (e.k === 'shot') shot = e.g; if (e.k === 'beam') { const k = e.what === 'rocket' || e.what === 'rang' || e.what === 'drain' ? e.what : '', q = k && on(k, e.x2, e.y2, k === 'drain' ? by(e.x, e.y) : by(e.x2, e.y2)); if (q) return q; continue; } if (e.k === 'wreck') { const o = w.lv.props[e.i], n = o && (e.done ? 'w.' + o.k : w.wail.some((p) => p.t > 6.9 && Math.abs(p.x - o.x) < 0.1) ? 'w.wail' : ''), q = n && LINES[n] && on(n, e.x, e.y, -1); if (q) return q; continue; } if (e.k !== 'fx') continue;
    let k: string = e.name, id = e.g ?? -1; if (k === 'tunnelhit' && id < 0) continue; if (k === 'skid' && w.wet.some((q) => q.spill && Math.abs(q.x - e.x) < 1.2 && Math.abs(q.y - e.y) < 0.6)) k = 'spill'; if (k === 'blocked' && shot >= 0 && Math.abs(e.x - h.x) < 1.6) { k = h.field > 0 ? (has(w, 'field.back') ? '' : 'bubble') : h.kit.includes('skin') ? 'tough' : ''; id = shot; } else if (k === 'ice') { const g = w.guards.find((o) => o.ice > 0 && !down(o) && Math.hypot(o.x - h.x, o.y - h.y) < 9); if (!g) continue; k = 'frozen'; id = g.id; } else if (k === 'lift') id = w.guards.find((o) => o.float > 0 && !down(o))?.id ?? -1; else if (k === 'huff') id = w.guards.find((o) => o.st === 'stun' && !down(o) && Math.abs(o.x - h.x) < 9 && Math.abs(o.y - h.y) < 1)?.id ?? -1; else if (id < 0) id = by(e.x, e.y + (k === 'skid' ? -1 : 0));
    if (k === 'zapped' && h.kit.includes('volt')) k = 'volt'; else if (k === 'volt' || (k === 'swapped' && Math.hypot(e.x - h.x, e.y + 1 - h.y) < 0.6)) continue; if (!LINES[k] || (LINES[k][0] === 'self' && id < 0)) continue; const q = on(k, e.x, e.y, id); if (q) return q;
  }
  if (w.titles.includes('pacifist')) for (const g of w.guards) if (g.st === 'fight' && !g.cop && g.kind !== 'thug' && g.aimT > 0.05) { const q = on('peace', g.x, g.y, g.id); if (q) return q; }
  if (h.haste > 0 || h.hid > 0) for (const g of w.guards) if ((g.st === 'calm' || (h.haste > 0 && (g.st === 'curious' || g.st === 'search'))) && Math.abs(g.x - h.x) < 0.6 && Math.abs(g.y - h.y) < 0.5) { const q = on(h.haste > 0 ? 'gust' : 'sniff', g.x, g.y, g.id); if (q) return q; } return null;
}
export function gossip(w: World) {
  if (w.ghost || w.over) return; const q = w.gab; if (q) { if (w.tick < q.at) return; w.gab = null; const g = who(w, q), l = LINES[q.k].slice(2) as string[]; if (g) { say(w, g, l[(w.tick + g.id) % l.length]); w.told = [...w.told, q.k]; w.mum = w.tick + 170; } return; }
  if (w.tick >= w.mum) w.gab = news(w);
}
