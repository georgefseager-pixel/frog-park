import './ui/touch.js'; import { welcome } from './data/back.js'; import { Stage } from './view/stage.js'; import { buildCity } from './view/city.js'; import { STREET } from './data/street.js'; import { Fight } from './sim/fight.js'; import { Hud } from './ui/hud.js'; import { burn } from './view/after.js'; import { Game } from './ui/game.js'; import { Screens } from './ui/screens.js'; import { Run } from './sim/run.js'; import { makeLevel } from './sim/mapgen.js'; import { DISTRICTS } from './data/districts.js'; import { KIT } from './data/kit.js'; import { MANY } from './data/house.js'; import { Sound } from './ui/sound.js'; import { looks } from './view/heads.js'; import { models, offDuty } from './view/models.js'; import { HEADS, REST } from './ui/portraits.js'; import { SIGNS, ahead, load as fetchNow } from './ui/pics.js'; import { Tale } from './ui/tale.js'; import { Guide } from './ui/guide.js'; import { CALLS } from './data/lessons.js'; import { SCENES, FALL, STOP, DAY, MORNING, HERE } from './data/story.js'; import { scene, BOSSES } from './data/bosses.js'; import { TIE, DAWN, which, after } from './data/tie.js'; import { PHASES } from './data/phases.js'; import { SQUAD } from './data/units.js'; import { worth, helps, total, together, bigger, stock, buy, purse, cheapest, formOf, FORMS } from './data/grub.js'; import { GRUB } from './ui/orb.js'; import { Base } from './ui/house.js'; import { CLOSER, LOVED } from './data/closer.js'; import { love } from './sim/house.js'; import { WORDS } from './data/chatter.js'; import { wear } from './view/wear.js';

const BUILD = window.BUILD || 'dev', $ = id => document.getElementById(id), canvas = $('c'), snd = new Sound(), hud = new Hud($('hud'), snd), screens = new Screens($('screens'), snd), tale = new Tale(screens, snd); let stage, city, game = null, base = null, R = null, attract = true, paused = false;
const dock = document.querySelector('.dock'), topBar = document.querySelector('.top');
// keep the middle of the action in the part of the screen that isn't covered
const clearView = () => { const c = game?.guide?.box, top = c?.classList.contains('on') && !stage.wide ? c.offsetTop + c.offsetHeight : topBar.offsetHeight; stage.wantLift = game && !attract ? (dock.offsetHeight * (stage.wide ? 0.8 : 1) - top) / 2 : 0; if (!c) stage.wantLift = Math.max(0, stage.wantLift); stage.wantSide = !attract && stage.wide && innerHeight < 561 && c?.classList.contains('on') ? (c.offsetLeft + c.offsetWidth) / 2 : 0; };
const sizeUp = () => { if (!stage) return; stage.resize(); base?.size(); clearView(); };
const seed = () => +(new URLSearchParams(location.search).get('seed')) || (Math.random() * 4e9) >>> 0;

// ---- saving: the run after every step, and the fight after every order ----
const read = k => { try { return JSON.parse(localStorage.getItem(k)?.replaceAll('"five"', '"wasp"').replaceAll('"six"', '"shark"').replaceAll('"seven"', '"alien"').replaceAll('"eight"', '"ghost"').replaceAll('"three"', '"lizard"').replaceAll('"four"', '"doctor"') ?? null); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, saveRun = () => write('safe/run', R.s), past = () => read('safe/ledger') || [];
const oldRun = () => { const s = read('safe/run'); return s?.v === 1 && !(s.over && s.stage !== 'after') ? new Run(s) : null; };
// the story: who you are, how far through the first day you've got, how many times it's happened, and how big Grub is
const B = { v: 1, who: null, at: 0, told: false, loops: 0, xp: 0, owed: null, said: {}, ...read('safe/story') }, saveStory = () => write('safe/story', B); if (!B.grown) { bigger(B); saveStory(); } if (!B.bought) { stock(B); saveStory(); }
// xp: everything Grub's ever been given. spent, bought: what's gone over the counter in her shop, and for what. form: the shape she's in, which is the last one you've watched her turn into. noticed: the last one you've talked about
GRUB.show(B.form);
// the talks in your office you've already had, in any run. They still have to be earned again, but not sat through again
B.seen ||= Object.fromEntries((B.known || []).map(k => [k, [1]])); const seen = (k, n) => !!B.seen[k]?.includes(n), saw = (k, n) => { if (!seen(k, n)) (B.seen[k] ||= []).push(n); saveStory(); };
// how often each boss has been faced, beaten, and beaten you, in any run. how(): which of its scenes that makes it time for
B.boss ||= {}; for (const p of PHASES) B.boss[p.id] ||= { seen: 0, won: 0, lost: 0 }; const how = id => B.boss[id].won ? 'won' : B.boss[id].lost ? 'lost' : 'first';
// how a run ended, written down for Grub. owed: what hasn't been added up in front of you yet. shown: it has, and you'd got as far as her shop
function count() { const L = R.ledger(), before = past(); write('safe/ledger', [{ ...L, at: Date.now() }, ...before].slice(0, 30)); if (!B.told) return; B.studied = L.known; const rows = worth(L), n = total(L); if (B.owed?.shown) B.owed = null; B.owed = { from: B.owed?.from ?? B.xp, to: B.xp + n, won: L.won, rows: B.owed ? together(B.owed.rows, rows) : rows, how: L.won ? 'The Moth is dead' : L.at === 'nest' ? 'Lost at the nest' : L.at === 'moth' ? 'Lost to the Moth' : `${L.quit ? 'Gave up' : 'Lost'} on night ${L.night}`, best: before.length > 0 && n > Math.max(...before.map(total)) }; const L2 = love(R), last = R.s.result; B.owed.quit = !!L.quit; if (L2) B.owed.love = [L2.kind, L2.state === 'ok' && L.won]; if (last?.boss) { B.owed.boss = last.boss; B.owed.some = last.people.some(p => !p.dead); B.owed.tie = last.tie; } B.xp += n; B.loops++; saveStory(); }
// the starts of the last two turns, in case Grub is asked to take one back
const turns = () => read('safe/turns') || [], canUndo = () => !!R && R.s.undos > 0 && turns().length > 0;
function keep(F) {
  if (!R) return; if (!F.s.over) { if (R.s.undos && F.s.side === 'squad') { const t = turns(); if (t.at(-1)?.turn !== F.s.turn) write('safe/turns', [...t, F.s].slice(-2)); } return write('safe/fight', F.s); }
  if (F.s.over === 'lose' && canUndo()) return write('safe/fight', F.s);   // not finished with yet: she might take it back
  settle(F);
}
// the Moth's dead, and there's something on it. Which scene that is, and how Freddie comes into it. If he's never been found this run, the first time ever he turns up by himself
function whose(r) {
  const s = R.s, f = R.who('frog'), went = r.people.find(p => p.kind === 'frog'); r.tie = which(B.tie, f?.state); r.frog = f?.state === 'dead' ? (went ? 'tonight' : 'gone') : f ? (went ? 'went' : 'stayed') : null;
  if (r.tie === 'frog' && !f) { s.waiting = s.waiting.filter(k => k !== 'frog'); R.join('frog').found = true; r.frog = 'joins'; }
}
function settle(F) {
  localStorage.removeItem('safe/fight'); localStorage.removeItem('safe/turns');
  if (R.s.stage === 'fight') { const r = R.finish(F); if (r.boss) { r.past = how(r.boss); B.boss[r.boss][r.how === 'win' ? 'won' : 'lost']++; saveStory(); if (r.boss === 'moth' && r.how === 'win') whose(r); } if (R.s.over) count(); saveRun(); }   // written down before it is acted out, so closing the page changes nothing
}

// ---- where you are ----
function clear(cls, stay) { game?.dispose(); game = null; if (base) { if (stay) base.leave(); else { knew(); base.dispose(); base = null; } } attract = true; paused = false; document.body.className = cls; clearView(); wear(B.told && !B.was ? B.off : []); }   // on the first day everybody's in uniform
// somebody for the front of it: whoever's still going, somebody else every time
const front = run => { const l = (run?.alive.length ? run.alive : run?.s.roster)?.map(p => p.kind) || (B.told ? Object.keys(SQUAD) : ['rabbit']); return l.length > 1 ? pickOne(l, 'front') : l[0]; };
function toTitle() {
  telling++; tale.out = null; if (B.told && B.was) { B.who = B.was; B.at = 0; delete B.was; saveStory(); }   // out of the first day part way through a second look at it: whoever was in command still is
  GRUB.show(B.form); clear('attract'); snd.tune('title'); stage.want.fill(1); stage.stale = true; Object.assign(stage.goal, { x: 9.5, z: 15, dist: innerWidth > innerHeight ? 34 : 40, tilt: 0.62 }); const run = oldRun(), old = past(); R = null;
  screens.title({ run: run?.s, coins: B.told && cheapest(B) <= purse(B) ? purse(B) : 0, past: old.length > 0, told: B.told, at: B.at, who: front(run) }, go => { if (go === 'resume') { R = run; onward(); } else if (go === 'story') { if (B.told) B.at = 0; tell(); } else if (go === 'skip') screens.sure('Skip the story?', "You won't be shown how to play, or why you're here. It can be watched later.", 'Skip it', async go => { if (go !== 'yes') return toTitle(); clear('done'); B.who = await tale.choose(); B.told = true; saveStory(); fresh({}, 'first'); }); else if (go === 'grub') lookAtGrub(); else if (go === 'squad') screens.squad(toTitle); else if (go === 'past') screens.past(old, toTitle); else if (run && !run.s.over) screens.sure('Start again?', `The run you have going, on night ${run.s.night}, will be gone.`, 'New run', go => { if (go !== 'yes') return toTitle(); B.loops++; saveStory(); goBack(); }); else goBack(); }, BUILD);
}
// ---- the first day: scenes and lessons, one after another, saved after each ----
const DAYS = ['war', 'choose', 'arrive', 'call1', 'back1', 'call2', 'back2', 'call3', 'back3', 'stand', 'alone', 'rewind', 'again'], me = () => B.who || 'rosie';
// every picture that's coming up, in the order they'll be seen. In the background, so nobody ever talks before their face has arrived
function pictures() {
  const all = ['neutral', 'happy'].flatMap(m => ['rosie-', 'george-'].map(k => `${k}${m}.webp`)), out = B.told ? HEADS(undefined, me()) : B.at < 2 ? all : []; if (!B.told) for (const k of DAYS.slice(Math.max(2, B.at))) { const C = CALLS[k]; if (C) out.push(...HEADS(C.who, me()), ...C.who.map(w => w + '-armour.webp'), ...(C.doomed ? C.who.map(w => w + '-pain.webp') : [])); else if (SCENES[k]) out.push(...tale.needs(SCENES[k], me())); }
  return out.concat(SIGNS, REST(me()), Object.keys(KIT).map(k => `kit-${k}.webp`));
}
// which telling of the first day this is, so one that's been walked out of knows to stop. Watching it again, there's a way out of every part of it
let telling = 0, asking = null;
async function leaveDay() {
  if (asking) return; asking = screens.over('Leave the first day?', "You've been through it before, so nothing is lost.", 'Leave'); const yes = await asking; asking = null; if (!yes) return; telling++; tale.out = null; await tale.sheet(); tale.quit = true; tale.poke?.(); toTitle(); tale.lift?.();
}
async function tell() {
  const mine = ++telling, left = async () => { if (asking) await asking; return mine !== telling; }; if (B.told) { B.was ||= me(); tale.out = leaveDay; }
  GRUB.show(0); clear('done');   // it's how it was, so she's as small as she was
  R = null; while (DAYS[B.at]) { const k = DAYS[B.at]; saveStory(); if (k === 'war') await tale.war(); else if (k === 'choose') { const who = await tale.choose(); if (await left()) return; B.who = who; ahead(pictures(), true); } else if (k === 'rewind') await tale.rewind(me()); else if (CALLS[k]) { const F = await lesson(k); if (await left()) return; if (F?.s.over === 'win') { B.at++; saveStory(); await tale.won(CALLS[k], F, SCENES[DAYS[B.at]], me()); if (await left()) return; continue; } } else await tale.play(SCENES[k], me()); if (await left()) return; B.at++; }
  const again = B.told; B.told = true; B.at = 0; delete B.was; tale.out = null; saveStory(); if (again && oldRun()) toTitle(); else fresh(again ? {} : { first: ['rabbit', 'lizard', 'frog', 'doctor'] });
}
async function lesson(k) {
  const C = CALLS[k], L = { ...C.level(), won: C.won, lesson: true }, t = performance.now(); snd.siren(); await show(L.name, C.name); screens.close(); clear('done'); build(L); await Promise.all([soon(15), fetchNow(HEADS(C.who, me()), 6)]); return new Promise(done => { const F = Fight.begin(L, seed(), C.who); begin(F, new Guide(C, me()), async f => { if (game) game.busy = true; await tale.sheet(C.doomed ? 'slow' : ''); clear('done'); done(f); }); setTimeout(() => cover.classList.add('off'), Math.max(0, 1300 - (performance.now() - t))); });
}
// ---- after a run: Grub takes you back ----
const pickOne = (list, key) => { let n; do { n = Math.floor(Math.random() * list.length); } while (list.length > 1 && n === B.said[key]); B.said[key] = n; saveStory(); return list[n]; };
// somebody who meant a lot to you, and won't remember it
const missed = (k, lived) => { const n = SQUAD[k].name, [he, him] = WORDS[n]; return pickOne(LOVED.slice(0, lived ? 3 : 2), 'love').map(([who, t, m]) => [who, t.replace('{name}', n).replace('{he}', he).replace('{He}', he[0].toUpperCase() + he.slice(1)).replace('{him}', him), m]); };
async function goBack() {
  GRUB.show(B.form); const o = B.owed; clear('done'); if (o) { if (!o.shown) { const said = o.won ? pickOne(DAWN[o.tie] || DAWN.none, 'dawn') : o.boss ? pickOne(BOSSES[o.boss].fall[o.some ? 'some' : o.boss === 'moth' && B.tie ? 'known' : 'all'], 'fall_' + o.boss + (o.some ? 2 : '')) : o.love ? [] : o.quit ? pickOne(STOP, 'stop') : pickOne(FALL, 'fall'); await tale.play({ room: o.won ? 'bay' : 'dark', tune: 'grub', grub: true, lines: [...said, ...(o.love ? missed(...o.love) : [])] }, me()); }
    const to = { leave: 'Back to day one' }; await shop(B, saveStory, o.shown ? to : { ...o, ...to, gain: o.to - o.from }); B.owed = null; saveStory(); } fresh({}, 'again');
}
// Grub's shop, for as long as they want to be in it. S: the story, or a pretend one. If something they buy is enough to make her grow, that happens there and then, the two of you talk about it, and it's back to the shop
async function shop(S, save, o) {
  for (;;) {
    for (let f = (S.noticed || 0) + 1; f <= formOf(S.spent || 0); f++) { if (GRUB.form < f) await tale.moult(f, () => { S.form = f; save(); }); await tale.play({ room: 'dark', tune: 'grub', bare: true, lines: FORMS[f].lines }, me()); S.noticed = f; save(); o = { ...o, hello: 'grown' }; }
    if (!S.met) { S.met = true; save(); o = { hello: 'first', ...o }; }
    if (await tale.stall(S, { ...o, buy: id => { const ok = buy(S, id); if (ok) save(); return ok; }, counted: () => { S.owed.shown = true; save(); } }) !== 'grow') return; const { rows, gain, ...rest } = o; o = rest;
  }
}
async function lookAtGrub() { const run = oldRun(); clear('done'); await shop(B, saveStory, { leave: 'Back', going: !!run && !run.s.over }); toTitle(); }
// a new run. day: 'again' if Grub is winding everything back for it, 'first' if they've skipped the story and don't know about her
async function fresh(o = {}, day) {
  GRUB.show(B.form); for (const k of ['fight', 'turns', 'run']) localStorage.removeItem('safe/' + k); const h = B.told ? helps(B.bought) : {}; clear('done'); if (h.want && !o.first) o = { ...o, first: await new Promise(r => screens.want(r, h.want)) };
  const found = (B.studied || []).filter(k => MANY[k]); if (h.keep && found.length) o = { ...o, known: found.length > h.keep ? await new Promise(r => screens.keep(r, h.keep, found)) : found };
  R = Run.begin(seed(), { ...o, fights: h.fights, craft: h.craft, undos: h.undos, gifts: h.gifts, rare: h.rare, more: h.more, close: h.close ? B.known : null }); saveRun(); figures.then(() => offDuty(R?.alive.map(p => p.kind) || [])); if (day) { if (day === 'again') await tale.rewind(me()); await tale.play(morning(day === 'again'), me()); } snd.tune('title'); screens.shift(R, () => { R.home(); onward(); });
}
// the four who are here this time, all in the middle of something
function morning(again) {
  const four = R.s.roster.map(p => p.kind), any = l => l[Math.floor(Math.random() * l.length)], nm = k => SQUAD[k].name.split(' ')[0], names = four.map(nm), out = Object.keys(SQUAD).filter(k => !four.includes(k)), d = pickOne(DAY, 'day'), said = { four: `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`, out: nm(any(out)) };
  return { room: 'echo', grub: again, lines: [{ place: ['Day one', again && B.loops ? `Time number ${B.loops + 1}` : 'Special Assault Force Echo, the last squad'] }, { all: four.map(k => [k, ...any(MORNING[k])]), names: true }, ...(again ? pickOne(HERE, 'here').map(([who, t, m]) => [who, t.replace('{four}', said.four).replace('{out}', said.out), m]) : []), [any(four), ...d.a], ['you', ...d.you]] };
}
// the S.A.F.E. House, between one siren and the next. It stays standing while somebody's file is open or somebody is talking
function home() {
  offDuty(R.alive.map(p => p.kind));   // (they've usually arrived long before this)
  if (base?.R === R) { clear('done', true); return base.show(); } clear('done'); base = new Base({ stage, screens, snd, R, me: me(), save: saveRun, fresh: (k, lv) => lv > 3 || !seen(k, lv), scene: closer, go: to => { if (to === 'map') { R.siren(); onward(); } else if (to === 'people') { clear('done', true); screens.squad(onward, R); } else toTitle(); } });
}
// a talk in your office. The fourth ends with you saying what the two of you are, and that has to be said every run
async function closer(k, lv) {
  knew(); const S = CLOSER[k][lv]; if (lv < 4) { await tale.play(S, me()); return saw(k, lv); } const L = love(R), nm = q => SQUAD[q.kind].name; let how;
  await tale.play({ room: S.room, here: k, rest: [...S.friend, ...S.more], lines: [...(seen(k, 4) ? [] : S.lines), { ask: S.ask, who: k, title: `You and ${SQUAD[k].name}`, no: L && L.kind !== k && (L.state === 'ok' ? `You're with ${nm(L)}.` : `Not so soon after ${nm(L)}.`), then: h => { how = h; saw(k, 4); return seen(k, h) ? [] : [['you', S.ask[h], 'happy'], ...S[h]]; } }] }, me()); saw(k, how); return how;
}
// Grub remembers who you've got to know, in case she can bring some of it back with you
function knew() { if (!R) return; const n = R.s.roster.filter(p => p.bond?.lv > 0 && !(B.known ||= []).includes(p.kind)).map(p => p.kind); if (n.length) { B.known.push(...n); saveStory(); } }
// somebody's earned a choice of two (data/skills.js). It waits for the next time the clock's stopped anyway: before the day starts, or before the calls come in
function choosing(c) { clear('done'); saveRun(); snd.tune('title'); screens.fork(c, id => { R.learn(c.kind, id); saveRun(); onward(); }); }
function onward() {   // pick up the run wherever it is
  const s = R.s; if (['house', 'map'].includes(s.stage) && !s.gifts && !s.over && R.choices.length) return choosing(R.choices[0]); s.knows = PHASES.filter(p => B.boss[p.id].seen).map(p => p.id); if (s.stage === 'house') { if (!s.gifts) { saveRun(); return home(); } } if (s.stage === 'fight') { const f = read('safe/fight'); return f?.over ? lost(f) : deploy(f); } if (s.stage === 'map' && R.boss && s.faced !== s.night) return facing(); if (s.stage === 'after' && s.result.boss && s.result.how === 'win' && !s.result.told) return beaten(); clear('done'); snd.tune(s.over && s.over !== 'win' ? 'talk' : R.boss && s.stage !== 'after' ? 'dread' : 'title'); saveRun(); if (s.gifts) return screens.gift(R, (go, id) => { R.gift(id); onward(); });
  if (s.stage === 'map') screens.map(R, (go, n) => { if (go === 'pick') { R.choose(n); onward(); } else if (go === 'people') screens.squad(onward, R); else toTitle(); });
  else if (s.stage === 'ready') screens.ready(R, (go, d) => { if (go === 'back') { R.back(); onward(); } else if (go === 'wear') outfits(); else if (go === 'toggle') { R.toggle(d.kind) ? onward() : snd.no(); } else if (go === 'slot') carry(d.kind, +d.k); else deploy(); }, (B.clothes || []).filter(k => R.who(k)?.state === 'ok'));
  else screens.tally(R, go => { if (go === 'finds') finds(); else if (go === 'end') ending(); else if (go === 'stop') giveUp(); else if (R.s.result?.joined && !R.s.result.met) backAgain(); else { dayOver(); } });
}
// ---- the two that end a phase. The words are in data/bosses.js ----
const first = k => SQUAD[k].name.split(' ')[0], acts = async list => { for (const [n, S] of list.entries()) { if (n) await tale.sheet(); if (await tale.play(S, me()) === 'skip') return; } };
// every siren in the city goes, and it's this one
async function facing() {
  const s = R.s, id = R.boss.id, M = B.boss[id]; clear('done'); saveRun(); await acts(scene(id, 'before', id === 'moth' && B.tie ? 'known' : how(id), { who: R.alive.map(p => p.kind), alive: R.alive.length, night: s.night, lost: M.lost, moth: B.boss.moth.seen > 0, frog: R.who('frog')?.state === 'ok' ? 'stayed' : null, pick: pickOne }));
  M.seen++; saveStory(); s.faced = s.night; R.choose(0); onward();
}
// you've beaten it. Whoever went is there, and nobody else
async function beaten() {
  const s = R.s, r = s.result, here = r.people.filter(p => !p.dead).map(p => p.kind); if (r.boss === 'moth' && !r.tie) whose(r); clear('done'); saveRun(); await acts(scene(r.boss, 'after', r.tie || (r.past === 'won' ? 'won' : 'first'), { who: here, home: R.alive.map(p => p.kind), frog: r.frog, alive: R.alive.length, dead: r.people.filter(p => p.dead).map(p => first(p.kind)), night: s.night, moth: B.boss.moth.seen > 0, pick: pickOne }));
  if (r.boss === 'nest' && r.past !== 'won') await arrival(); if (r.tie) { B.tie = after(B.tie, r.tie); saveStory(); } r.told = true; saveRun(); onward(); tale.lift?.();
}
// for George: ?see=frog, father, told or again after the address plays what happens once the Moth's dead, without having to kill it. ?see=grub is her shop with plenty to spend, so everything in it can be tried, and her growing, both times. Nothing is saved
function peek() {
  const how = new URLSearchParams(location.search).get('see'), end = () => { history.replaceState(null, '', location.pathname); toTitle(); tale.lift?.(); };
  if (how === 'grub') { clear('done'); GRUB.show(0); shop({ xp: 8000, bought: {} }, () => {}, { leave: 'Back' }).then(end); return true; }
  if (!Object.hasOwn(TIE, how || '')) return false; const gone = how === 'father', all = Object.keys(SQUAD).filter(k => !gone || k !== 'frog');
  clear('done'); acts(scene('moth', 'after', how, { who: ['rabbit', gone ? 'wasp' : 'frog', 'shark', 'doctor'], home: all, frog: gone ? 'gone' : 'went', alive: all.length, dead: [], night: 9, pick: l => l[0] })).then(end); return true;
}
// the first time you've ever beaten the nest: what turns up to look at it once everybody has gone
async function arrival() {
  await tale.sheet('slow'); const L = burn(R.level()); clear('done'); build(L); await soon(15); const F = Fight.begin(L, 5, [R.s.roster[0].kind]); attract = false; game = new Game({ stage, city, fight: F, hud, snd, me: me() }); game.busy = true; const G = game; G.play.deserted(); screens.close();
  const bars = document.createElement('div'); bars.className = 'letter'; bars.innerHTML = `<i></i><i></i><p>${L.name}<small>When everybody had gone home</small></p>`; document.body.append(bars); const rush = () => { G.play.hurry = true; }; addEventListener('pointerdown', rush); await new Promise(r => setTimeout(r, 80)); tale.lift?.(); await G.play.arrive(on => bars.querySelector('p').classList.toggle('on', on)); removeEventListener('pointerdown', rush); await tale.sheet('slow'); bars.remove(); stage.speed = 7;
}
// a job went wrong, and what's left of you isn't worth going on with
const giveUp = () => screens.sure('Give up the run?', `It ends here, on night ${R.s.night}, and you go back to the first day. Grub keeps the EXP.`, 'Give up', go => { if (go === 'yes' && R.stop()) { count(); saveRun(); ending(); } else onward(); });
// somewhere's last light went out tonight: that gets a moment of its own, once
const dayOver = () => { const r = R.s.result, gone = r && !r.boss && !r.mourned ? r.lights.filter(([, a, b]) => a && !b).map(([d]) => d) : []; if (gone.length) { clear('done'); return screens.blackout(R, gone, () => { r.mourned = true; dayOver(); }); } R.next(); if (!R.s.over && R.s.stage === 'map') R.home(); onward(); };
// somebody's been found: they come in and say hello before the next night
async function backAgain() {
  const s = R.s, k = s.result.joined, first = B.told && !B.met; clear('done'); await tale.play(welcome(k, { mates: R.alive.map(p => p.kind), gone: s.roster.filter(p => p.state === 'dead').sort((a, b) => a.died.night - b.died.night).map(p => ({ kind: p.kind, street: p.died.street })), night: s.night, first }), me());
  if (first) { B.met = 1; saveStory(); } s.result.met = true; saveRun(); dayOver();
}
// who's fighting in their own clothes. Only the ones Grub's found them for
const outfits = () => screens.outfits(R, B.clothes, (go, k) => { if (go !== 'swap') return onward(); if (!B.clothes.includes(k)) return snd.no(); const l = B.off || []; B.off = l.includes(k) ? l.filter(q => q !== k) : [...l, k]; saveStory(); wear(B.off); ahead(HEADS([k]), true); snd.swipe(); return true; });
const carry = (kind, k) => screens.kit(R, kind, k, (go, slot, id) => { if (go === 'give') R.equip(kind, slot, id); onward(); });
const finds = () => screens.finds(R, (go, id) => { R.take(id); saveRun(); if (R.s.finds) finds(); else dayOver(); });
const ending = () => screens.end(R, Object.assign(go => { localStorage.removeItem('safe/run'); if (go !== 'new') toTitle(); else if (B.told) goBack(); else tell(); }, { told: B.told }));
// everybody is down, but Grub has a turn left in her
async function lost(state) { clear('done'); const yes = canUndo() && await tale.offer(R.s.undos, 'Everybody is gone. She can put you back to the start of your last turn, before any of this happened.'); if (yes) return undo(); settle(new Fight(R.level(), state)); onward(); }
async function undo() { const t = turns()[0]; R.s.undos--; saveRun(); t.rng = (t.rng ^ (Math.random() * 4e9)) >>> 0 || 1; write('safe/turns', [t]); write('safe/fight', t); game?.dispose(); game = null; await tale.undo(); deploy(t, true); }

// ---- into the street ----
let figures; const soon = secs => Promise.race([figures, new Promise(r => setTimeout(r, secs * 1000))]);   // the people. Nobody goes out until they've arrived, unless it's taking too long, and then they're made of blocks
const cover = $('cover'), show = (a, b) => { cover.querySelector('b').textContent = a; $('note').textContent = b; cover.classList.remove('off'); return new Promise(r => setTimeout(r, 60)); };
function build(L) { if (stage.level === L) return; city = buildCity(L); stage.setLevel(L, city); snd.weather(L.weather); }
async function deploy(state, quick) {
  const L = R.level(), t = performance.now() - (quick ? 900 : 0); if (state?.v !== 3 || state.job?.seed !== R.s.job.seed) state = null; if (!state) { snd.siren(); localStorage.removeItem('safe/turns'); } await show(L.name, `${DISTRICTS[R.s.job.district].name}, night ${R.s.night}`); screens.close(); clear('done'); build(L); await Promise.all([soon(15), Promise.race([offDuty(B.off || []), new Promise(r => setTimeout(r, 6000))]), fetchNow(HEADS(undefined, me()), 6)]);
  const F = state ? new Fight(L, state) : R.start(); saveRun(); begin(F); await new Promise(r => setTimeout(r, Math.max(0, 1100 - (performance.now() - t)))); cover.classList.add('off');
}
function begin(F, guide, done) { snd.tune(F.kind === 'beast' ? 'beast' : 'fight'); snd.mood(0); game?.dispose(); screens.close(); attract = false; paused = false; document.body.className = 'fight'; Object.assign(stage.goal, { tilt: 0.92, yaw: 0.42 }); game = new Game({ stage, city, fight: F, hud, snd, keep, guide, me: me(), heard: read('safe/heard') || [], hear: h => write('safe/heard', h), info: R ? { ...R.news(), known: !!B.tie } : {}, over: f => { if (f.s.over !== 'win') snd.lose(); else if (!f.level.won) snd.win(); if (done) return done(f); if (!R) return toTitle(); onward(); } }); game.undo = canUndo; game.pass = done && (() => done()); window.game = game; sizeUp(); game.start(); }
// for the checking tools: straight into a fight, with nothing saved. job: a street to build, or none for the hand-made one
window.deploy = (n, who, job) => { R = null; const L = job ? makeLevel(job) : STREET; build(job?.burnt ? burn(L) : L); begin(Fight.begin(stage.level, n, who)); }; window.run = () => R; window.home = () => base; window.tale = tale; window.GRUB = GRUB; window.story = B;

// ---- fingers ----
const pts = new Map(); let moved = 0, start = null, two = null;
const grab = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x) });
function pan(x0, y0, x1, y1) { const a = stage.pick(x0, y0), b = stage.pick(x1, y1); if (!a || !b) return; const g = stage.goal; stage.look(g.x + a.x - b.x, g.z + a.z - b.z); stage.view.x = g.x; stage.view.z = g.z; }
canvas.addEventListener('pointerdown', e => { snd.wake(); if (attract) return; try { canvas.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); if (pts.size === 1) { moved = 0; start = { x: e.clientX, y: e.clientY }; } else { moved = 99; two = grab(...pts.values()); } });
canvas.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const x = p.x, y = p.y; p.x = e.clientX; p.y = e.clientY; if (pts.size === 1) { moved = Math.max(moved, Math.hypot(p.x - start.x, p.y - start.y)); if (moved < 9) return; if (p.b === 2) { stage.goal.yaw = stage.view.yaw -= (p.x - x) * 0.008; return; } pan(x, y, p.x, p.y); } else if (pts.size === 2) { const n = grab(...pts.values()), g = stage.goal; g.dist = stage.view.dist = Math.max(9, Math.min(38, g.dist * two.d / Math.max(20, n.d))); let t = n.a - two.a; if (t > Math.PI) t -= Math.PI * 2; if (t < -Math.PI) t += Math.PI * 2; g.yaw = stage.view.yaw += t; pan(two.x, two.y, n.x, n.y); two = n; } });
const lift = e => { const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); if (pts.size === 1) { two = null; } if (e.type === 'pointerup' && pts.size === 0 && moved < 9 && game && !paused) game.tap(e.clientX, e.clientY); }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', e => { if (!game) return; e.preventDefault(); stage.goal.dist = Math.max(9, Math.min(38, stage.goal.dist * Math.exp(e.deltaY * 0.001))); }, { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); for (const n of ['touchend', 'pointerup', 'keydown']) addEventListener(n, () => snd.wake(), { capture: true, passive: true });
const orders = { menu: pause, turnL() { stage.goal.yaw += Math.PI / 4; snd.tap(); }, centre() { const u = game.sel; if (u) stage.look(u.x + 0.5, u.z + 0.5, { yaw: 0.42, dist: stage.wide ? 19 : 22 }); snd.tap(); }, end() { game.end(); }, undo() { askUndo(); }, leave() { driveOff(); }, cancel() { game.cancel(); }, go() { game.go(); }, next() { game.nextTarget(); } };
$('hud').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !game || paused) return; if (b.dataset.do) return orders[b.dataset.do]?.(); if (game.busy) return; if (b.dataset.act) return game.setMode(b.dataset.act); if (b.dataset.unit) { const u = game.F.unit(+b.dataset.unit); if (game.mode !== 'move' && game.mode !== 'fire' && game.list?.includes(u)) return game.choose(u); snd.tap(); if (u.state === 'ok') game.pick(u); else stage.look(u.x + 0.5, u.z + 0.5); } });
// Never without asking, if somebody's still out there
function driveOff() {
  const l = game.F.strays; if (game.busy) return; if (!l.length) return game.leave(); const [he, him] = WORDS[SQUAD[l[0].kind].name], many = l.length > 1, them = many ? 'them' : him, who = l.map(u => SQUAD[u.kind].name); paused = true; snd.no();
  screens.sure(`Leave ${many ? `${l.length} people` : who[0]} behind?`, many ? `${who.slice(0, -1).join(', ')} and ${who.at(-1)} are still alive. If you drive off now, they're dead.` : `${he[0].toUpperCase() + he.slice(1)}'s still alive. If you drive off now, ${he}'s dead.`, `Leave ${them}`, go => { screens.close(); paused = false; if (go === 'yes') game.leave(); else if (go === 'no') stage.look(l[0].x + 0.5, l[0].z + 0.5); }, `Go back for ${them}`);
}
function askUndo() { if (game.busy || !canUndo()) return; paused = true; snd.tap(); screens.sure('Take back the turn?', `Grub puts you back to the start of your last turn. ${R.s.undos === 1 ? 'She can only do this once more this run.' : `She can do this ${R.s.undos} times this run.`}`, 'Take it back', go => { screens.close(); paused = false; if (go === 'yes') undo(); }); }
function pause() { if (paused || !game) return; paused = true; snd.tap(); screens.menu(go => { if (go === 'back') { screens.close(); paused = false; } else if (go === 'fast') game.play.rate = localStorage.getItem('safe/fast') === 'on' ? 1.7 : 1; else if (go === 'hints') { hud.done.clear(); localStorage.removeItem('safe/hints'); } else if (go === 'leave') { screens.close(); paused = false; driveOff(); } else if (go === 'pass') { screens.close(); paused = false; game.pass(); } else if (go === 'quit') { if (game.pass && B.told) return leaveDay(); screens.close(); toTitle(); } }, { away: game.F.canLeave() && !game.busy && !game.pass, lesson: !!game.pass, again: !!game.pass && B.told, who: game.sel?.kind || game.F.squad[0].kind }); }
addEventListener('keydown', e => { if (!game || paused) { if (e.key === 'Escape' && paused) { screens.close(); paused = false; } return; } const k = e.key; if (k === 'Escape') game.mode !== 'move' || game.spot ? game.cancel() : pause(); else if (k === 'Enter' || k === ' ') game.go(); else if (k === 'Tab') { e.preventDefault(); if (!game.busy) game.next(); } else if (k === 'q' || k === 'e') stage.goal.yaw += (k === 'q' ? 1 : -1) * Math.PI / 4; else if (/^[1-9]$/.test(k)) document.querySelectorAll('.act')[k - 1]?.click(); });
addEventListener('resize', () => { sizeUp(); setTimeout(sizeUp, 250); }); document.addEventListener('visibilitychange', () => { last = performance.now(); pts.clear(); if (document.hidden) snd.c?.suspend?.(); else if (snd.c) snd.wake(); });

// ---- the clock, and a softer picture if the phone is struggling ----
let last = performance.now(), slow = 0, ready = false;
function frame(now) { requestAnimationFrame(frame); snd.still(paused); if (!ready) return; if (screens.now?.classList.contains('solid')) { last = now; return; } const raw = (now - last) / 1000; last = now; const dt = Math.min(0.05, raw); if (raw < 0.2) { slow = slow * 0.97 + raw * 0.03; if (slow > 0.036 && stage.t > 6 && (stage.sharp || 2) > 1.1) { stage.sharp = Math.max(1, (stage.sharp || Math.min(2, devicePixelRatio)) - 0.35); slow = 0.02; stage.resize(); } } if (attract) stage.goal.yaw = 0.42 + Math.sin(stage.t * 0.09) * 0.3; if (stage.frame % 6 === 0) clearView(); if (base) return base.tick(dt); if (!paused) game?.tick(dt); stage.tick(dt); }
async function load() {
  const note = $('note'); try {
    await Promise.all(['700 20px "Barlow Condensed"', '600 20px "Barlow Condensed"', '500 20px "Barlow Condensed"', '20px "Saira Stencil One"'].map(f => document.fonts.load(f).catch(() => {}))); note.textContent = 'Building the street'; await new Promise(r => setTimeout(r, 30));
    stage = new Stage(canvas); stage.thunder = () => { if (game) snd.thunder(); }; build(STREET); Object.assign(stage.view, { x: 9.5, z: 15, dist: 46, tilt: 0.55 }); figures = Promise.all([looks(), models()]); figures.then(() => offDuty((oldRun()?.alive || []).map(p => p.kind))); await soon(3); ready = true; last = performance.now(); requestAnimationFrame(frame); if (!peek()) toTitle(); cover.classList.add('off'); const more = () => ahead(pictures()); if (document.readyState === 'complete') more(); else addEventListener('load', more, { once: true });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  } catch (e) { console.error(e); note.textContent = "This phone's browser couldn't start the 3D view. Reload the page to try again. (" + (e.message || e) + ')'; }
}
load();
