// The buttons, counters and cards drawn over the game. This reads the simulation
// and asks `act` (in main.js) to change things; it holds no game rules of its own.
import { KINDS, BUILDABLE, capacity, bedCount, dayFrac, NIGHT_AT, buildingById, bedsOf, jobsOf, wardOf, broodOf, hpOf, nameOf, tierOf, SIZES, UPGRADES, GOODS, MADE, costOf, costWords, canPay, upgradeCost, refundOf, levelUnlock, mealsIn, nextSize, unlocked, comesWith, sizeFor, sizeCost, rect, holds, storeFull } from './town.js';
import { enlargeBlock, waitingFor, feastBlock, feastPies, keeps } from './goods.js';
import { murkOf, murkWord, pondName, MURKY } from './water.js';
import { checkup } from './checkup.js';
import { MILESTONES, growBlock, bookCount, BOOK_SIZE, living as livingFrogs } from './progress.js';
import { COATS, MARSH_COATS, PATTERNS } from './coats.js';
import { mapPage, mapDots } from './map.js';
import { AREAS } from './world.js';
import { trails, openBlock, priceOf, raidFrom, neighbourhoods, sprawls } from './valley.js';
import { moodWord, skillLevel, asleep } from './life.js';
import { TRAITS, friendsOf, socialWords } from './social.js';
import { named, faceIcon } from './faces.js';
import {
  ageOf, grown, STAGE_WORDS, kidsOf, siblingsOf, epitaph, broodCount, isTadpole, plotCount, freePlot, RARE,
} from './lives.js';
import { ILLS, isIll, needsCare, patientsOf, THIRSTY } from './health.js';
import { RABBITS, active, hasBell } from './rabbits.js';
import { SEASONS, WEATHER, seasonOf, weatherNow, daysToWinter, inDrought, dayOfSeason, SEASON_DAYS, yearOf } from './seasons.js';
import { levelOf } from './levels.js';
import { picture } from './pictures.js';
import { deedsFor, stagesOf, isWaiting, stageBlock } from './works.js';
import { pupilsOf, seatsOf } from './outings.js';

const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
// How each ending reads on a card.
const HOW = {
  old: 'Died of old age', hunger: 'Starved', cold: 'Froze in the night', dry: 'Dried out', sniffles: 'Died of the sniffles',
  tummy: 'Died of a bad tummy', rot: 'Died of pond rot', cough: 'Died of the hopping cough', lightning: 'Struck by lightning',
  toss: 'Did not survive being thrown', rabbit: 'Stomped by a rabbit', trip: 'Never got over its wounds from exploring',
};

const $ = (id) => document.getElementById(id);

// Each milestone's medal: its picture and the colour of its kind.
const BADGE = {
  home: ['b-house', 'town'], farm: ['b-farm', 'town'], couple: ['i-heart', 'life'], eggs: ['i-egg', 'life'],
  hatch: ['i-tadpole', 'life'], hamlet: ['b-stump', 'town'], grownup: ['i-sprout', 'life'], rabbit: ['i-rabbit', 'raid'],
  raid: ['b-guard', 'raid'], winter: ['i-snow', 'season'], village: ['b-lantern', 'town'], gens: ['i-gens', 'life'],
  rare: ['i-gem', 'book'], colours: ['i-rainbow', 'book'], old: ['i-cake', 'life'], town: ['i-crown', 'town'],
  golden: ['gold', 'book'], fifty: ['50', 'life'], pretty: ['b-flowers', 'town'],
  explorer: ['i-leave', 'season'], marsh: ['b-reeds', 'town'], hill: ['i-pebble', 'town'], crowd: ['75', 'life'],
  made: ['i-rope', 'town'], feast: ['i-pie', 'season'], finest: ['i-up', 'book'], 'market town': ['=band', 'town'], taught: ['=school', 'life'],
  borough: ['=cafe', 'town'], windmill: ['=windmill', 'town'], city: ['i-crown', 'book'], dive: ['=board', 'season'],
  lighthouse: ['=lighthouse', 'raid'], capital: ['i-crown', 'town'], fountain: ['=fountain', 'book'],
};
const FAMILIES = [['green', 'Greens'], ['warm', 'Yellows and oranges'], ['red', 'Reds and pinks'], ['purple', 'Purples'], ['blue', 'Blues'], ['plain', 'Browns, greys and white']];
const SEASON_ICON = { spring: 'i-sprout', summer: 'i-sun', autumn: 'i-leaf', winter: 'i-snow' };
// How each kind of chronicle entry looks: its picture and its colour.
const KIND_LOOK = {
  found: ['i-flag', 'town'], arrive: ['i-door', 'town'], grow: ['b-stump', 'town'], milestone: ['i-star', 'gold'], quiet: ['i-moon', 'sad'],
  love: ['i-heart', 'life'], eggs: ['i-egg', 'life'], birth: ['i-tadpole', 'life'], grown: ['i-sprout', 'life'],
  death: ['i-grave', 'sad'], grave: ['i-grave', 'sad'], lost: ['i-grave', 'sad'], left: ['i-leave', 'sad'], raid: ['i-rabbit', 'raid'],
  trip: ['i-boot', 'gold'], feast: ['i-pie', 'gold'], area: ['i-map', 'gold'], work: ['i-hammer', 'gold'],
};
const CHRON_FILTERS = {
  all: ['All', null],
  favs: ['Favourites', null],
  family: ['Family', ['love', 'eggs', 'birth', 'grown']],
  town: ['Town', ['found', 'arrive', 'grow', 'milestone', 'quiet', 'feast', 'work']],
  sad: ['Farewells', ['death', 'grave', 'lost', 'left']],
  valley: ['Exploring', ['trip', 'area']],
  raids: ['Raids', ['raid']],
};
// The pages of the build menu, and the building whose picture stands for each.
export const PAGES = {
  gather: { name: 'Gather', face: 'farm', kinds: ['farm', 'reeds', 'herbs', 'bigreeds', 'quarry'] },
  make: { name: 'Make', face: 'store', kinds: ['larder', 'store', 'ropewalk', 'kitchen', 'still', 'kiln'] },
  live: { name: 'Homes', face: 'house', kinds: ['house', 'cottage', 'nursery', 'well', 'hut', 'clinic', 'graveyard'] },
  town: { name: 'Town', face: 'windmill', kinds: ['school', 'band', 'cafe', 'board', 'windmill', 'lighthouse', 'fountain'] },
  guard: { name: 'Guard', face: 'guard', kinds: ['hedge', 'snare', 'guard', 'bell', 'tower', 'wall'] },
  pretty: { name: 'Pretty', face: 'arch', kinds: ['stones', ...BUILDABLE.filter((k) => KINDS[k].deco && !KINDS[k].great)] },
};
// Added after many towns had begun: those towns see them marked as new.
const LATER = ['picket', 'pinwheels', 'lilytub', 'arch', 'topiary', 'hammock', 'fairylights', 'gnome'];
// A building's picture, taken from its model.
const pic = (kind) => `<img class="pic" src="${picture(kind)}" alt="">`;
const icon = (name, cls = '') => `<svg class="${cls}"><use href="#${name}"/></svg>`;
const BACK = `<button class="round" type="button" data-do="back" aria-label="Back">${icon('i-back')}</button>`;
const BOOK_FACE = { hue: 104, sat: 60, light: 47, pattern: 'freckles' }; // on the frog book's button
// A price as little pictures and numbers. What the town is short of shows in red.
const price = (town, cost) => Object.entries(cost).map(([g, n]) => `<i class="${(town[g] || 0) < n ? 'short' : ''}">${icon(GOODS[g].icon)}${n}</i>`).join('');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function meter(v, plain = false) {
  const pct = Math.round(Math.max(0, Math.min(1, v)) * 100);
  return `<i class="meter ${plain ? '' : v < 0.25 ? 'low' : v < 0.5 ? 'mid' : ''}"><b style="width:${pct}%"></b></i>`;
}
// A round gauge with a picture in the middle, and a word under it.
function gauge(name, v, word) {
  const pct = Math.round(Math.max(0, Math.min(1, v)) * 100);
  return `<li class="gauge ${v < 0.25 ? 'low' : v < 0.5 ? 'mid' : ''}"><i style="--p:${pct}">${icon(name)}</i><b>${word}</b></li>`;
}
const chip = (text, name = '', cls = '') => `<span class="${cls}">${name ? icon(name) : ''}${text}</span>`;
const count = (now, all) => `<em>${now}/${all}</em>`;
// One line of help, only when there is something to do about it.
const nudge = (text, name = 'i-chat', cls = '') => `<p class="nudge ${cls}">${icon(name)}<span>${text}</span></p>`;

// Going somewhere for the fun of it: on the way, and there.
const OUT = {
  lesson: ['Off to school', 'At a lesson'], play: ['Off to play in the band', 'Playing in the band'],
  listen: ['Off to hear the band', 'Listening to the band'], dive: ['Off to the diving board', 'On the diving board'],
};
// What a frog is up to, in a few words.
export function doing(sim, f) {
  const at = (id) => { const b = buildingById(sim.town, id); return b ? KINDS[b.kind] : null; };
  if (f.dead && f.dead.cause === 'left') return 'Gone to find somewhere better';
  if (f.dead && f.dead.cause === 'lost') return 'Lost, somewhere out in the valley';
  if (f.dead) return f.state === 'gone' ? 'Resting in the graveyard' : f.carrier !== null ? 'Being carried to the graveyard' : 'Lying where it fell';
  if (f.state === 'trip') return `Away exploring ${AREAS[sim.valley.trips.find((t) => t.f === f.id)?.to]?.name || 'the valley'}`;
  if (f.carrying !== null) return 'Carrying the departed to the graveyard';
  if (f.away) return 'Leaving town with its bundle';
  switch (f.state) {
    case 'inside': return f.ward !== null ? 'In bed at the clinic' : f.ill && dayFrac(sim.town) > 0.05 && dayFrac(sim.town) < 0.7 ? 'Poorly, in bed at home' : 'Asleep at home';
    case 'held': return 'In your hand';
    case 'air': return 'Flying!';
    case 'dizzy': return 'Dizzy';
    case 'swim': return f.bedPad >= 0 ? 'Swimming out to sleep on a lily pad' : 'Swimming';
    case 'pad': return f.padNap ? 'Asleep on a lily pad' : 'Sitting on a lily pad';
    case 'hop': if (f.bedPad >= 0) return 'Off to sleep on a lily pad'; break;
    case 'act':
      if (f.act.type === 'social') return socialWords(sim, f);
      if (f.act.type === 'sleep') return f.act.doze !== undefined ? 'Dozing in the sun' : f.act.nap ? 'Having a nap' : 'Asleep on the grass';
      if (f.act.type === 'eat') return 'Eating';
      if (f.act.type === 'forage') return 'Rummaging in the grass for something to eat';
      if (f.act.type === 'build') return 'Building';
      if (f.act.type === 'clear') return 'Clearing the way into the valley';
      if (f.act.type === 'lay') return 'Laying eggs';
      if (f.act.type === 'mourn') return 'Standing by a grave';
      if (f.act.type === 'drink') return 'Splashing itself at the well';
      if (OUT[f.act.type]) return OUT[f.act.type][1];
      if (at(f.act.b)?.job === 'Nurse') return 'Looking after the patients';
      if (at(f.act.b)?.job === 'Herbalist') return 'Tending the herbs';
      if (at(f.act.b)?.job === 'Nursery minder') return 'Feeding the tadpoles';
      if (at(f.act.b)?.job === 'Undertaker') return 'Tending the graves';
      return { flies: 'Catching bugs', pebbles: 'Digging up pebbles', rope: 'Twisting rope', pies: 'Baking pies', bricks: 'Firing bricks', tonic: 'Brewing tonic' }[at(f.act.b)?.makes] || { Teacher: 'Teaching a lesson', Cook: 'Cooking at the café' }[at(f.act.b)?.job] || 'Cutting reeds';
    default:
  }
  if (f.errand) {
    if (f.errand.type === 'social') return socialWords(sim, f);
    if (OUT[f.errand.type]) return OUT[f.errand.type][0];
    return {
      eat: 'Off to eat', work: 'Off to work', build: 'Off to help build', bed: 'Off to bed', rough: 'Looking for somewhere to sleep',
      lay: 'Off to the nursery pond to lay eggs', mourn: 'Off to visit a grave', fetch: 'Off to fetch the departed',
      drink: 'Off to the well for a splash', ward: 'Off to the clinic', sickbed: 'Poorly. Off home to bed', explore: 'Off to explore', clear: 'Off to clear the way', leave: 'Leaving town with its bundle',
    }[f.errand.type] || 'On the move';
  }
  return f.sit ? 'Sitting down' : 'Pottering about';
}

export class UI {
  constructor(sim, act) {
    this.sim = sim;
    this.act = act;
    this.sheet = $('sheet');
    this.open = null; // { type: 'build' | 'frog' | 'building' | 'menu', id }
    this.html = '';
    this.confirm = null;
    this.last = {};

    $('stores').addEventListener('click', () => (this.open?.type === 'stores' ? this.close() : this.show({ type: 'stores' })));
    $('build-btn').addEventListener('click', () => (this.open?.type === 'build' ? this.close() : this.show({ type: 'build' })));
    $('map-btn').addEventListener('click', () => (this.open?.type === 'map' ? this.close() : this.show({ type: 'map' })));
    $('menu-btn').addEventListener('click', () => (this.open?.type === 'menu' ? this.close() : this.show({ type: 'menu' })));
    for (const b of document.querySelectorAll('#speed button')) b.addEventListener('click', () => act.speed(Number(b.dataset.speed)));
    $('place-ok').addEventListener('click', () => act.placeOk());
    $('place-no').addEventListener('click', () => act.placeCancel());
    $('bell-btn').addEventListener('click', () => act.ringBell());
    $('raid-info').addEventListener('click', () => (this.open?.type === 'raid' ? this.close() : this.show({ type: 'raid' })));
    this.sheet.addEventListener('click', (e) => {
      const el = e.target.closest('[data-do]');
      if (el?.dataset.do === 'jump') {
        // A tap on the map: go to that spot in the valley.
        const r = el.getBoundingClientRect(), v = el.viewBox.baseVal, k = Math.max(v.width / r.width, v.height / r.height);
        const x = v.x + v.width / 2 + (e.clientX - r.left - r.width / 2) * k, y = v.y + v.height / 2 + (e.clientY - r.top - r.height / 2) * k;
        this.act.goTo(x * 10, y * 10);
        this.close();
      } else if (el) this.press(el.dataset.do, el.dataset.arg);
    });
  }

  press(what, arg) {
    const o = this.open;
    // Things that cannot be undone ask twice: the button changes to "Sure?" first.
    const sure = (key) => { if (this.confirm === key) { this.confirm = null; return true; } this.confirm = key; this.refresh(); return false; };
    switch (what) {
      case 'close': this.close(); break;
      case 'pick': this.act.pick(arg); break;
      case 'rename': this.act.rename(o.id); break;
      case 'renameTown': this.act.renameTown(); break;
      case 'quit': this.act.quitJob(o.id); break;
      case 'fire': this.act.quitJob(Number(arg)); break;
      case 'find': this.act.find(o.id); break;
      case 'remove': if (sure('remove')) { this.act.remove(o.id); this.close(); } break;
      case 'sound': this.act.sound(); break;
      case 'music': this.act.music(); break;
      case 'buzz': this.act.buzz(); break;
      case 'hints': this.act.hints(); break;
      case 'export': this.act.exportTown(); break;
      case 'import': if (sure('import')) { this.pickFile(); } break;
      case 'new': if (sure('new')) this.act.newTown(); break;
      case 'towns': this.act.towns(); return;
      case 'raid': this.act.raidNow(); this.close(); return;
      case 'speedo': this.act.speedo(); break;
      case 'frog': this.show({ type: 'frog', id: Number(arg) }); this.act.choose?.(Number(arg)); return;
      case 'building': this.show({ type: 'building', id: Number(arg) }); return;
      case 'map': this.show({ type: 'map' }); return;
      case 'fav': this.act.favourite(o.id); break;
      case 'renameArea': this.act.renameArea(arg); break;
      case 'goArea': this.act.goTo((AREAS[arg].col + 0.5) * 1000, 800); this.close(); return;
      case 'goTrail': this.act.goTo(AREAS[arg].gap.x, AREAS[arg].gap.y); this.close(); return;
      case 'openArea': if (this.sim.valley.open.length || sure(`open-${arg}`)) this.act.openArea(arg); break;
      case 'chronicle': this.show({ type: 'chronicle' }); return;
      case 'milestones': this.show({ type: 'milestones' }); return;
      case 'book': this.show({ type: 'book' }); return;
      case 'help': this.show({ type: 'help' }); return;
      case 'page': this.look(); this.page = arg; this.sheet.scrollTop = 0; break;
      case 'stage': this.act.payStage(o.id); break;
      case 'chron': this.chronFilter = arg; this.fresh(); break;
      case 'grow': this.act.growTown(); break;
      case 'enlarge': this.act.enlarge(o.id); break;
      case 'feast': this.act.feast(); break;
      case 'stores': this.show({ type: 'stores' }); return;
      case 'back': this.show({ type: 'menu' }); return;
      default:
    }
    this.refresh();
  }

  // Remembers which buildings have been looked at, so that only new ones are marked.
  look() {
    const town = this.sim.town, kinds = PAGES[this.page]?.kinds || [];
    for (const k of kinds) if (unlocked(town, k)) this.seen.add(k);
    this.sim.progress.seen = [...this.seen];
  }

  show(what) {
    if (what.type === 'build') {
      this.seen ||= new Set(this.sim.progress.seen || BUILDABLE.filter((k) => unlocked(this.sim.town, k) && !LATER.includes(k)));
      const need = [...this.wanted()][0];
      this.page = need ? Object.keys(PAGES).find((id) => PAGES[id].kinds.includes(need)) : this.page || 'gather';
    }
    this.open = what;
    this.confirm = null;
    this.html = '';
    this.sheet.hidden = false;
    // Restart the slide-up.
    this.sheet.style.animation = 'none';
    void this.sheet.offsetWidth;
    this.sheet.style.animation = '';
    this.sheet.classList.toggle('tall', ['milestones', 'book', 'chronicle', 'map'].includes(what.type));
    this.sheet.classList.toggle('build', what.type === 'build');
    this.sheet.scrollTop = 0;
    this.fresh();
    document.body.classList.add('sheet');
    this.refresh();
    this.act.opened?.(what);
  }

  // The keepsake pages pop in, one piece after another, when they open; not every time they redraw.
  fresh() {
    this.sheet.classList.add('fresh');
    clearTimeout(this.freshTimer);
    this.freshTimer = setTimeout(() => this.sheet.classList.remove('fresh'), 1100);
  }

  close() {
    if (!this.open) return;
    if (this.open.type === 'build') this.look();
    this.open = null;
    this.sheet.hidden = true;
    document.body.classList.remove('sheet');
    this.act.opened?.(null);
  }

  // Redraws the open card if anything on it has changed.
  refresh() {
    const o = this.open;
    if (!o) return;
    let html = '';
    if (o.type === 'build') html = this.buildMenu();
    else if (o.type === 'stores') html = this.storesPage();
    else if (o.type === 'raid') {
      if (!this.raidPill()) { this.close(); return; }
      html = this.raidPage();
    }
    else if (o.type === 'menu') html = this.menu();
    else if (o.type === 'chronicle') html = this.chronicle();
    else if (o.type === 'milestones') html = this.milestones();
    else if (o.type === 'help') html = this.help();
    else if (o.type === 'book') html = this.book();
    else if (o.type === 'map') html = `${this.head('The valley')}${mapPage(this, this.act.cam(), icon, esc)}`;
    else if (o.type === 'tale') html = this.taleCard(o);
    else if (o.type === 'pond') html = this.pondCard(o.id);
    else if (o.type === 'frog') html = this.frogCard(this.sim.frogs[o.id]);
    else if (o.type === 'building') {
      const b = buildingById(this.sim.town, o.id);
      if (!b) { this.close(); return; }
      html = this.buildingCard(b);
    }
    if (html !== this.html) {
      // A fold that was open stays open.
      const was = [...this.sheet.querySelectorAll('details')].map((d) => d.open);
      this.sheet.innerHTML = html;
      this.sheet.querySelectorAll('details').forEach((d, i) => { d.open = !!was[i]; });
      this.html = html;
    }
    if (o.type === 'map') $('map-frogs').innerHTML = mapDots(this.sim);
  }

  head(title, extra = '', face = null, art = '') {
    const front = face ? `<img class="face big" src="${faceIcon(face)}" alt="">` : art;
    return `<header>${front}<h2>${esc(title)}</h2>${extra}<button class="round" type="button" data-do="close" aria-label="Close">${icon('i-close')}</button></header>`;
  }

  // The build menu: one page for each sort of building. What the town needs now is marked, and
  // so is anything that has not been looked at since it was unlocked.
  buildMenu() {
    const sim = this.sim, town = sim.town, need = this.wanted();
    const page = PAGES[this.page] ? this.page : 'gather', kinds = PAGES[page].kinds;
    const fresh = (kind) => unlocked(town, kind) && this.seen && !this.seen.has(kind);
    const tabs = Object.entries(PAGES).map(([id, p]) => {
      const dot = p.kinds.some((k) => need.has(k)) ? '<i class="dot need">!</i>' : p.kinds.some(fresh) ? '<i class="dot"></i>' : '';
      return `<button type="button" role="tab" data-do="page" data-arg="${id}" aria-selected="${id === page}">${pic(p.face)}<span>${p.name}</span>${dot}</button>`;
    }).join('');
    const mine = (kind) => (KINDS[kind].paving ? Object.keys(town.stones || {}).length : town.buildings.filter((b) => b.kind === kind).length);
    const open = kinds.filter((k) => unlocked(town, k)), shut = kinds.filter((k) => !open.includes(k));
    // Needed first, then new, then the rest in their usual order.
    const rank = (k) => (need.has(k) ? 0 : fresh(k) ? 1 : 2);
    const tiles = open.map((k, i) => [k, i]).sort(([a, i], [b, j]) => rank(a) - rank(b) || i - j).map(([kind]) => {
      const k = KINDS[kind], cost = costOf(kind), n = mine(kind), one = k.great && n > 0;
      const mark = one ? '' : need.has(kind) ? '<em class="need">Needed</em>' : fresh(kind) ? '<em>New</em>' : '';
      return `<button class="tile ${one ? 'have' : canPay(town, cost) ? '' : 'poor'}" type="button" data-do="pick" data-arg="${kind}" ${one ? 'disabled' : ''}>
        ${mark}${n ? `<i class="n">${n}</i>` : ''}${pic(kind)}<b>${k.name}</b><span class="cost">${one ? 'Built' : price(town, cost)}</span></button>`;
    }).join('');
    // What is still to come: the next few in shadow, and how to get them.
    const when = (k) => (KINDS[k].from && !town.open.includes(KINDS[k].from) ? 50 + sizeFor(k) : sizeFor(k));
    const later = shut.sort((a, b) => when(a) - when(b)).map((kind) => `<button class="tile shut" type="button" data-do="pick" data-arg="${kind}">${pic(kind)}<b>${KINDS[kind].name}</b><span class="cost lock">${comesWith(town, kind)}</span></button>`).join('');
    return `${this.head('Build')}<div class="tabs" role="tablist">${tabs}</div>
      ${tiles ? `<div class="tiles">${tiles}</div>` : ''}${later ? `<h3>Still to come</h3><div class="tiles">${later}</div>` : ''}`;
  }

  // Every kind the build menu shows a picture of, the faces of its pages first.
  get pictured() { return [...Object.values(PAGES).map((p) => p.face), ...Object.values(PAGES).flatMap((p) => p.kinds)]; }

  // The buildings that the line at the bottom of the screen is asking for.
  wanted() {
    const line = this.advice() || '', at = line.search(/\bbuild\b/i);
    if (at < 0) return new Set();
    const ask = line.slice(at).toLowerCase();
    return new Set(BUILDABLE.filter((k) => unlocked(this.sim.town, k) && !KINDS[k].deco && (k === 'house' ? /\bhouses?\b/.test(ask) : ask.includes(KINDS[k].name.toLowerCase()))));
  }

  menu() {
    const muted = this.act.isMuted();
    const on = (b, label, what) => `<button class="btn toggle ${b ? 'on' : ''}" type="button" data-do="${what}" aria-pressed="${b}">${label}</button>`;
    const got = Object.keys(this.sim.progress.milestones).filter((id) => MILESTONES.some((m) => m.id === id)).length, n = bookCount(this.sim);
    const door = (what, pic, name, note) => `<button class="door d-${what}" type="button" data-do="${what}"><i>${pic}</i><b>${name}</b><small>${note}</small></button>`;
    return `${this.head(this.sim.name || 'Froggy Village', `<button class="round" type="button" data-do="renameTown" aria-label="Rename the town">${icon('i-pencil')}</button>`)}
      ${this.almanac()}
      <nav class="doors">
        ${door('milestones', icon('i-star'), 'Milestones', `${got} of ${MILESTONES.length}`)}
        ${door('book', `<img src="${faceIcon(BOOK_FACE)}" alt="">`, 'Frog book', `${n.coats + n.patterns + n.rare} of ${BOOK_SIZE.coats + BOOK_SIZE.patterns + BOOK_SIZE.rare} found`)}
        ${door('chronicle', icon('i-leaf'), 'Chronicle', 'The story so far')}
        ${door('help', icon('i-chat'), 'How to play', 'In pictures')}
      </nav>
      <h3>Settings</h3>
      <div class="toggles">${on(!muted, 'Sounds', 'sound')}${on(this.act.musicOn(), 'Music', 'music')}${this.act.canBuzz() ? on(this.act.buzzOn(), 'Buzz', 'buzz') : ''}${on(this.act.hintsOn(), 'Hints', 'hints')}</div>
      <button class="btn wide" type="button" data-do="towns">Switch town</button>
      <p class="note mid">Town ${this.act.slot()}, ${levelOf(this.sim).name.toLowerCase()}. Saves as you play.</p>
      <details class="fold"><summary>Backup and restart</summary>
        <div class="pair">
          <button class="btn" type="button" data-do="export">Save to a file</button>
          <button class="btn ${this.confirm === 'import' ? 'warn' : ''}" type="button" data-do="import">${this.confirm === 'import' ? 'Replace this town?' : 'Load a file'}</button>
        </div>
        <button class="btn wide ${this.confirm === 'new' ? 'warn' : ''}" type="button" data-do="new">${this.confirm === 'new' ? 'Lose this town for good?' : 'Start this town again'}</button>
      </details>
      <details class="fold"><summary>Debug</summary>
        <button class="btn small" type="button" data-do="raid" ${this.sim.raid?.stage === 'on' ? 'disabled' : ''}>Start a rabbit raid now</button>
        <button class="btn small" type="button" data-do="speedo">${this.act.speedOn() ? 'Hide' : 'Show'} speed</button>
      </details>`;
  }

  // The rules, in pictures and a few words each.
  help() {
    const face = `<img src="${faceIcon(BOOK_FACE)}" alt="">`;
    const move = (art, name, what) => `<li class="move"><i>${art}</i><b>${name}</b><small>${what}</small></li>`;
    const tip = (art, name, what) => `<li class="tipline"><i>${art}</i><div><b>${name}</b><small>${what}</small></div></li>`;
    const arrow = (d) => `<svg class="way" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
    return `${this.head('How to play', BACK)}
      <ul class="moves">
        ${move(face + arrow('M12 21V6M6.500 11L12 5.500L17.500 11'), 'Hold a frog', 'Pick it up')}
        ${move(face + arrow('M3 19C6 7 14 5 20 11M20.500 4.500V11.500H13.500'), 'Flick', 'Toss it')}
        ${move(face + arrow('M12 3V18M6.500 13L12 18.500L17.500 13') + pic('farm'), 'Drop on a building', 'Job, home or cure')}
        ${move(face + icon('i-heart', 'way') + `<img src="${faceIcon({ hue: 335, sat: 70, light: 72, pattern: 'plain' })}" alt="">`, 'Put two together', 'Make a match')}
        ${move(icon('i-map'), 'Drag or pinch', 'Look around, zoom')}
        ${move(icon('i-raider') + arrow('M3 12H19M13.500 6.500L19 12L13.500 17.500'), 'Swipe a rabbit', 'Flick it away')}
      </ul>
      <h3>Keep them happy</h3>
      <ul class="tips">
        ${tip(icon('i-fly'), 'Food', 'Bug farms bring flies. Larders keep them fresh.')}
        ${tip(icon('b-house'), 'Beds', 'One each. Winter nights are cold.')}
        ${tip(icon('i-water'), 'Water', 'Skin dries out. Ponds and wells fix it.')}
        ${tip(icon('i-herb'), 'Care', 'Drop sick frogs on the clinic.')}
        ${tip(icon('i-egg'), 'Families', 'Happy couples lay eggs in a nursery pond.')}
      </ul>
      <h3>Watch out for</h3>
      <ul class="tips">
        ${tip(icon('i-snow'), 'Winter', 'Nothing grows. Stock up in autumn.')}
        ${tip(icon('i-raider'), 'Rabbits', 'They come for your flies. Post guards.')}
      </ul>
      <h3>Think big</h3>
      <ul class="tips">
        ${tip(icon('b-stump'), 'Grow', 'Tap the stump to see how.')}
        ${tip(icon('i-up'), 'Improve', 'Tap a building to make it better.')}
        ${tip(icon('i-boot'), 'Explore', 'Drop a frog at a signpost.')}
      </ul>`;
  }

  pickFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => { if (input.files[0]) this.act.importTown(input.files[0]); };
    input.click();
  }

  skyIcon() {
    const sky = weatherNow(this.sim.town);
    return sky !== 'clear' ? sky : dayFrac(this.sim.town) >= NIGHT_AT ? 'moon' : 'sun';
  }

  // Where the year has got to, and what the sky is doing.
  almanac() {
    const town = this.sim.town, s = seasonOf(town.day), sky = weatherNow(town);
    const next = SEASONS[(SEASONS.indexOf(s) + 1) % 4];
    const left = SEASON_DAYS - dayOfSeason(town.day) + 1;
    const about = inDrought(town) ? `Drought, for ${town.dry <= 1 ? '1 more day' : `${town.dry} more days`}` : sky !== 'clear' ? WEATHER[sky].name
      : { spring: 'Everything grows', summer: 'Plenty of bugs', autumn: 'Stock up for winter', winter: 'Nothing grows' }[s];
    const days = Array.from({ length: SEASON_DAYS }, (_, i) => `<i class="${i < SEASON_DAYS - left ? 'past' : i === SEASON_DAYS - left ? 'now' : ''}"></i>`).join('');
    return `<div class="sky s-${s}"><span class="orb">${icon(`i-${this.skyIcon()}`)}</span><div><b>${cap1(s)}</b><small>${about}</small></div><div class="ahead-of"><span class="days">${days}</span><small>${cap1(next)} ${left === 1 ? 'tomorrow' : `in ${left} days`}</small></div></div>`;
  }

  // A frog's name and face that opens its card when tapped.
  link(f) {
    return `<button class="who-btn" type="button" data-do="frog" data-arg="${Number(f.id)}">${named(f, esc)}</button>`;
  }

  frogCard(f) {
    const sim = this.sim, town = sim.town;
    if (f.dead) return this.deadCard(f);
    const job = f.job !== null ? buildingById(town, f.job) : null;
    const home = f.home !== null ? buildingById(town, f.home) : f.nest !== null ? buildingById(town, f.nest) : null;
    const freeBed = town.buildings.some((b) => b.built && KINDS[b.kind].beds && b.residents.length < bedsOf(b));
    const { friends, foes } = friendsOf(sim, f);
    // Whoever it is spending time with, to show that frog's face too.
    const withId = f.act && f.act.type === 'social' ? f.act.with : f.errand && f.errand.type === 'social' ? f.errand.with : null;
    const other = withId !== null ? sim.frogs[withId] : null;
    const withFace = (text, o) => (o ? text.replace(esc(o.name), named(o, esc)) : text);
    const young = !grown(f);
    // What needs doing about it, the worst first.
    const alerts = [];
    if (isIll(f)) alerts.push(nudge(`<b>${ILLS[f.ill.kind].title}</b> ${f.ward !== null ? 'Being treated.' : ILLS[f.ill.kind].tip}`, 'i-sick', 'bad'));
    else if (f.cold) alerts.push(nudge('<b>Freezing</b> Needs a warm bed.', 'i-cold', 'bad'));
    else if (f.wet < THIRSTY * 0.5) alerts.push(nudge('<b>Drying out</b> Toss it in a pond.', 'i-dry', 'bad'));
    if (f.food < 0.15 && !isIll(f)) alerts.push(nudge('<b>Starving</b> Needs flies.', 'i-hungry', 'bad'));
    if (f.grief > 0 && f.mourning !== null && sim.frogs[f.mourning]) alerts.push(nudge(`Misses ${this.link(sim.frogs[f.mourning])}`, 'i-sad'));
    const place = (b, art, title, sub, off = '') => `<div class="place">${b ? `<button type="button" data-do="building" data-arg="${b.id}">` : '<div>'}${art}<b>${title}</b><small>${sub}</small>${b ? '</button>' : '</div>'}${off}</div>`;
    const level = job ? skillLevel(f, job.kind) : 0;
    const pips = `<i class="pips" aria-label="Level ${level}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= level ? 'on' : ''}"></i>`).join('')}</i>`;
    const work = job ? place(job, pic(job.kind), KINDS[job.kind].job, pips, `<button class="x" type="button" data-do="quit" aria-label="Leave this job">${icon('i-close')}</button>`)
      : place(null, icon(young ? 'i-sprout' : 'i-hammer', 'pic'), young ? 'Too young' : 'No job', young ? 'Growing up' : 'Helps to build');
    const bed = home ? place(home, pic(home.kind), nameOf(home), f.home === null ? 'With family' : 'Home')
      : place(null, icon('i-moon', 'pic'), 'No bed', freeBed ? 'Moves in tonight' : 'Sleeps outside');
    const traits = [f.rare ? chip(RARE[f.rare].name, 'i-gem', 'rare') : '', ...(f.traits || []).map((t) => chip(TRAITS[t])), f.marsh ? chip('Marsh frog') : '', f.trips ? chip(f.trips === 1 ? '1 trip' : `${f.trips} trips`, 'i-boot') : ''].join('');
    const age = Math.max(0, Math.floor(ageOf(sim, f)));
    return `${this.head(f.name, `<button class="round star ${f.fav ? 'on' : ''}" type="button" data-do="fav" aria-pressed="${!!f.fav}" aria-label="Favourite">${icon('i-star')}</button><button class="round" type="button" data-do="rename" aria-label="Rename">${icon('i-pencil')}</button>`, f)}
      <p class="sub">${withFace(esc(doing(sim, f)), other)}</p>
      <ul class="gauges">${gauge('i-fly', f.food, 'Food')}${gauge('i-tired', f.rest, 'Rest')}${gauge('i-water', f.wet, 'Skin')}${gauge('i-heart', f.health, 'Health')}${gauge(f.mood > 0.45 ? 'i-laugh' : 'i-sad', f.mood, moodWord(f))}</ul>
      ${alerts.join('')}
      <div class="places">${work}${bed}</div>
      <p class="chips plain">${chip(`${STAGE_WORDS[f.stage] || 'Adult'}, ${age} ${age === 1 ? 'day' : 'days'}`, 'i-cake')}${traits}</p>
      ${this.family(f)}${friends.length ? this.folk('Friends', friends.map((o) => [o])) : ''}${foes.length ? this.folk('Not keen on', foes.map((o) => [o])) : ''}`;
  }

  // A row of faces, each a button to that frog's card, with a word under the name.
  folk(title, list, most = 10) {
    const face = ([f, what]) => `<button class="face-btn ${f.dead ? 'gone' : ''}" type="button" data-do="frog" data-arg="${Number(f.id)}"><img src="${faceIcon(f)}" alt=""><b>${esc(f.name)}</b>${what ? `<small>${what}</small>` : ''}</button>`;
    return `<h3>${title}</h3><div class="folk">${list.slice(0, most).map(face).join('')}${list.length > most ? `<span class="more">+${list.length - most}</span>` : ''}</div>`;
  }

  family(f) {
    const sim = this.sim, partner = sim.frogs[f.partner ?? f.widowed];
    const list = [
      ...(partner ? [[partner, 'Partner']] : []),
      ...(f.parents || []).map((id) => sim.frogs[id]).filter(Boolean).map((o) => [o, 'Parent']),
      ...kidsOf(sim, f).map((o) => [o, 'Child']), ...siblingsOf(sim, f).map((o) => [o, 'Sibling']),
    ];
    return list.length ? this.folk('Family', list) : '';
  }

  // A frog that has died: its dates, how it went, and its grave.
  deadCard(f) {
    const cause = f.dead.cause, gone = cause === 'left' || cause === 'lost';
    const how = cause === 'lost' ? 'Lost exploring' : cause === 'left' ? 'Moved away' : HOW[cause] || HOW.old;
    return `${this.head(f.name, '', f)}
      <p class="chips plain">${chip(`Day ${f.dead.day}`, gone ? 'i-leave' : 'i-grave')}${chip(`${f.dead.age} days old`, 'i-cake')}${(f.traits || []).map((t) => chip(TRAITS[t])).join('')}</p>
      <div class="stone-card"><b>${how}</b>${gone ? '' : `<p class="epitaph">${esc(epitaph(f))}</p>`}</div>
      ${gone || f.state === 'gone' ? '' : nudge('Not buried yet. Carry it to a graveyard.', 'i-grave')}
      ${this.family(f)}`;
  }

  // ---- the keepsake pages: milestones, the frog book and the chronicle ----

  // A page's banner: a big picture, a title, a cheery line and how far along the town is.
  hero(pic, title, line, extra = '') {
    return `<div class="hero kp" style="--i:0">${pic}<div class="hero-text"><b>${title}</b><small>${line}</small>${extra}</div></div>`;
  }

  milestones() {
    const done = this.sim.progress.milestones;
    const met = MILESTONES.filter((m) => done[m.id]).length, all = MILESTONES.length;
    const f = met / all;
    const line = met === all ? 'Every last one. A legendary frog town!'
      : f >= 0.75 ? 'Nearly there. Just a few to go!'
        : f >= 0.5 ? 'Look how far the town has come!'
          : f >= 0.25 ? 'The town is finding its feet!'
            : met ? 'A good start. The frogs are proud of you.' : 'Every great town starts with one little frog.';
    const ring = `<div class="ring" style="--p:${Math.round(f * 100)}">${icon('i-star')}<span><b>${met}</b>/${all}</span></div>`;
    const next = MILESTONES.find((m) => !done[m.id]);
    const up = next ? `<div class="next kp cat-${BADGE[next.id][1]}" style="--i:1">${this.medal(next, false)}<div><span class="up">Up next</span><b>${next.name}</b><small>${next.about}</small></div></div>` : '';
    const cards = MILESTONES.map((m, k) => {
      const got = !!done[m.id];
      return `<li class="badge kp cat-${BADGE[m.id][1]} ${got ? 'got' : 'todo'}" style="--i:${Math.min(k + 2, 18)}">${this.medal(m, got)}
        <b>${m.name}</b><small>${m.about}</small>${got ? `<span class="ribbon">Day ${done[m.id]}</span>` : ''}</li>`;
    }).join('');
    return `${this.head('Milestones', BACK)}
      ${this.hero(ring, `${met} of ${all} milestones`, line)}${up}
      <ul class="badges">${cards}</ul>`;
  }

  // A round medal with a little picture of what the milestone is about.
  medal(m, got) {
    const art = BADGE[m.id][0];
    let inner;
    if (art[0] === '=') inner = `<img src="${picture(art.slice(1))}" alt="">`;
    else if (art === 'gold') inner = `<img src="${faceIcon({ ...RARE.golden, pattern: 'plain' })}" alt="">`;
    else if (/^\d+$/.test(art)) inner = `<em>${art}</em>`;
    else inner = icon(art);
    return `<span class="medal">${inner}${got ? icon('i-check', 'won') : '<i class="lock">?</i>'}</span>`;
  }

  book() {
    const B = this.sim.progress.book, n = bookCount(this.sim);
    const have = n.coats + n.patterns + n.rare, total = BOOK_SIZE.coats + BOOK_SIZE.patterns + BOOK_SIZE.rare;
    const tilt = (k) => [-4, 3, -2, 4, -3, 2, -1][k % 7];
    let k = 0;
    const sticker = (got, face, name, day, extra = '') => {
      const i = Math.min(++k, 24);
      return got
        ? `<li class="sticker kp ${extra}" style="--r:${tilt(k)}deg;--i:${i}"><img src="${faceIcon(face)}" alt=""><b>${esc(name)}</b><small>Day ${day}</small></li>`
        : `<li class="sticker kp unseen ${extra}" style="--r:${tilt(k)}deg;--i:${i}"><img src="${faceIcon(face)}" alt=""><i>?</i><b>${extra ? esc(name) : '???'}</b></li>`;
    };
    const page = (cls, title, got, of, stickers) => `<section class="page ${cls}">
      <h3><span>${title}</span><em>${got}/${of}</em></h3><ul class="stickers">${stickers}</ul></section>`;
    let pages = '';
    for (const [fam, title] of FAMILIES) {
      const coats = COATS.filter((c) => c.fam === fam);
      const got = coats.filter((c) => B.coats[c.name]).length;
      pages += page(`fam-${fam}`, title, got, coats.length,
        coats.map((c) => sticker(B.coats[c.name], { hue: c.h, sat: c.s, light: c.l, pattern: 'plain' }, c.name, B.coats[c.name])).join(''));
    }
    // Marsh frogs have a page of their own, once anyone has been to the marsh.
    if (n.marsh || this.sim.valley.seen.marsh) pages += page('fam-marsh', 'Marsh frogs', n.marsh, MARSH_COATS.length,
      MARSH_COATS.map((c) => sticker(B.coats[c.name], { hue: c.h, sat: c.s, light: c.l, pattern: 'plain' }, c.name, B.coats[c.name])).join(''));
    pages += page('fam-pattern', 'Patterns', n.patterns, BOOK_SIZE.patterns,
      PATTERNS.map((p) => sticker(B.patterns[p], { hue: 104, sat: 60, light: 47, pattern: p }, cap1(p), B.patterns[p])).join(''));
    pages += page('fam-rare', 'Rare frogs', n.rare, BOOK_SIZE.rare,
      Object.entries(RARE).map(([id, r]) => sticker(B.rare[id], { ...r, pattern: 'plain' }, r.name, B.rare[id], 'shiny')).join(''));
    const line = have === total ? 'Every frog there is. The book is full!'
      : have >= total * 0.66 ? 'A splendid collection. Only the rarest are missing.'
        : have >= total * 0.33 ? 'Pages are filling up nicely.' : 'Lots of pages still to fill.';
    const bar = `<i class="bar"><b style="width:${Math.round((have / total) * 100)}%"></b></i>
      <span class="chips"><span>${n.coats}/${BOOK_SIZE.coats} colours</span><span>${n.patterns}/${BOOK_SIZE.patterns} patterns</span><span>${n.rare}/${BOOK_SIZE.rare} rare</span></span>`;
    const cover = `<img class="cover" src="${faceIcon({ hue: 104, sat: 60, light: 47, pattern: 'spots' })}" alt="">`;
    return `${this.head('The frog book', BACK)}
      ${this.hero(cover, `${have} of ${total} frogs found`, line, bar)}
      <p class="tip kp" style="--i:1">Match frogs up to find new colours.</p>${pages}`;
  }

  chronicle() {
    const sim = this.sim, day0 = sim.town.day;
    const filter = CHRON_FILTERS[this.chronFilter] ? this.chronFilter : 'all';
    const keep = CHRON_FILTERS[filter][1];
    const list = [...sim.chronicle].reverse().filter((c) => (filter === 'favs' ? c.ids.some((id) => sim.frogs[id]?.fav) : !keep || keep.includes(c.kind))).slice(0, 150);
    let day = null, season = null, html = '', i = 1;
    for (let k = 0; k < list.length; k++) {
      const c = list[k];
      const s = `${seasonOf(c.day)} ${yearOf(c.day)}`;
      if (s !== season) {
        season = s;
        const sn = seasonOf(c.day);
        html += `<div class="season kp s-${sn}" style="--i:${Math.min(i++, 16)}">${icon(SEASON_ICON[sn])}<b>${cap1(sn)}</b><small>Year ${yearOf(c.day)}</small></div>`;
      }
      if (c.day !== day) { day = c.day; html += `<h3 class="day s-${seasonOf(c.day)}"><span>Day ${day}</span>${day === day0 ? '<em>Today</em>' : ''}</h3>`; }
      let text;
      // Frogs growing up on the same day share a line.
      if (c.kind === 'grown') {
        const ids = [c.ids[0]];
        while (list[k + 1]?.kind === 'grown' && list[k + 1].day === c.day) ids.push(list[++k].ids[0]);
        const who = ids.map((id) => sim.frogs[id]).filter(Boolean).map((f) => this.link(f));
        text = `${who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who.at(-1)}` : who[0] || '?'} grew up.`;
      } else {
        text = esc(c.text).replace(/\{(\d+)\}/g, (_, n) => { const f = sim.frogs[c.ids[n]]; return f ? this.link(f) : '?'; });
      }
      const [pic, tone] = KIND_LOOK[c.kind] || ['i-note', 'town'];
      html += `<div class="ev kp t-${tone} k-${c.kind}" style="--i:${Math.min(i++, 16)}"><i class="bub">${icon(pic)}</i><p>${text}</p></div>`;
    }
    const living = sim.here.filter((f) => !f.dead);
    const gens = living.length ? Math.max(...living.map((f) => f.gen || 1)) : 0;
    const left = sim.frogs.filter((f) => f.dead && f.dead.cause === 'left').length;
    const died = sim.frogs.length - living.length - left;
    const sn = seasonOf(day0);
    const stats = `<span class="chips">
      <span>${icon('i-heart')}${living.length} living</span>
      ${died ? `<span>${icon('i-grave')}${died} remembered</span>` : ''}${left ? `
      <span>${icon('i-leave')}${left} moved on</span>` : ''}
      <span>${icon('i-gens')}Generation ${gens}</span></span>`;
    const chips = Object.entries(CHRON_FILTERS).map(([id, [label]]) => `<button class="chip ${id === filter ? 'on' : ''}" type="button" data-do="chron" data-arg="${id}" aria-pressed="${id === filter}">${label}</button>`).join('');
    return `${this.head('Town chronicle', BACK)}
      ${this.hero(`<span class="medal s-${sn}">${icon(SEASON_ICON[sn])}</span>`, `${esc(sim.name || 'The town')}: day ${day0}`, `${cap1(sn)} of year ${yearOf(day0)}.`, stats)}
      <div class="filters">${chips}</div>
      <div class="chron">${html || `<p class="empty">${filter === 'all' ? 'Nothing has happened yet.' : 'Nothing like that has happened yet.'}</p>`}</div>`;
  }

  // An explorer is home: what it saw, and what it brought back.
  taleCard(o) {
    const f = this.sim.frogs[o.id], friend = o.friend !== null ? this.sim.frogs[o.friend] : null;
    const find = o.find ? `<p class="chips plain">${chip(`+${o.find.n} ${o.find.what}`, GOODS[o.find.what].icon)}</p>` : '';
    return `${this.head(`A tale of ${AREAS[o.area].name}`)}
      <div class="tale a-${o.area}"><img src="${faceIcon(f)}" alt="">${friend ? `<img src="${faceIcon(friend)}" alt="">` : ''}<p>${esc(o.tale)}</p></div>${find}
      <div class="pair">
        <button class="btn" type="button" data-do="frog" data-arg="${Number(o.id)}">See ${esc(f.name)}</button>
        <button class="btn go" type="button" data-do="map">See the map</button>
      </div>`;
  }

  // Everything in store: how much, how much there is room for, and what it is for.
  storesPage() {
    const sim = this.sim, town = sim.town;
    const known = (g) => ['flies', 'reeds'].includes(g) || (town[g] || 0) > 0 || town.buildings.some((b) => b.kind === GOODS[g].from);
    const tile = (g) => {
      const G = GOODS[g], n = town[g] || 0, room = capacity(town, g);
      return `<li class="good ${n >= room ? 'full' : ''}"><span class="pic">${icon(G.icon)}</span><b>${G.name}</b><span class="n">${n}<small>/${room}</small></span><i class="fill"><b style="width:${Math.round(100 * Math.min(1, n / Math.max(1, room)))}%"></b></i><small>${n >= room ? 'Full' : G.use}</small></li>`;
    };
    const all = [...Object.keys(GOODS).filter((g) => GOODS[g].raw), ...MADE], why = feastBlock(sim);
    const party = town.pies > 0 || town.buildings.some((b) => b.kind === 'kitchen')
      ? `<div class="better feast"><div><b>${icon('i-pie')}Hold a feast</b><small>${why || 'Everyone cheers up'}</small></div><button class="btn ${why ? '' : 'go'}" type="button" data-do="feast" ${why ? 'disabled' : ''}><span class="cost"><i>${icon('i-pie')}${feastPies(sim)}</i></span></button></div>` : '';
    // What the town cannot make yet, and the building or place it will come from.
    const later = all.filter((g) => !known(g)).map((g) => `<li>${icon(GOODS[g].icon, 'pic')}<b>${GOODS[g].name}</b><small>${unlocked(town, GOODS[g].from) ? KINDS[GOODS[g].from].name : comesWith(town, GOODS[g].from)}</small></li>`).join('');
    const full = all.filter((g) => known(g) && (town[g] || 0) >= capacity(town, g));
    const more = full.length ? nudge(full.every((g) => g === 'flies') ? 'Larders hold more flies.' : unlocked(town, 'store') ? 'A storehouse holds more.' : 'Grow the town for more room.', 'b-store') : '';
    return `${this.head('Stores')}<ul class="goods">${all.filter(known).map(tile).join('')}</ul>${more}${party}${later ? `<h3>Still to come</h3><ul class="brings later">${later}</ul>` : ''}`;
  }

  // The rabbits on their way, or here: who, when, from where, and what stands ready.
  raidPage() {
    const sim = this.sim, town = sim.town, raid = sim.raid;
    const on = raid.stage === 'on', here = sim.rabbits.filter((r) => active(r) && !r.leaving);
    const kinds = {};
    for (const k of on ? here.map((r) => r.kind) : raid.told ? raid.kinds : []) kinds[k] = (kinds[k] || 0) + 1;
    const rows = Object.entries(kinds).map(([k, n]) => `<li class="tipline"><i>${icon(`i-${k}`)}</i><div><b>${n} ${RABBITS[k].name.toLowerCase()}${n > 1 ? 's' : ''}</b><small>${RABBITS[k].about}</small></div></li>`).join('');
    const built = (kind) => town.buildings.filter((b) => b.kind === kind && b.built);
    const staff = (kind) => built(kind).reduce((n, b) => n + b.workers.length, 0);
    const ready = [['guard', staff('guard'), 'guard'], ['tower', staff('tower'), 'lookout'], ['snare', built('snare').filter((b) => b.armed).length, 'snare'], ['hedge', built('hedge').length + built('wall').length, 'hedge']];
    const title = on ? (here.length ? 'Rabbit raid!' : 'They are running off!') : `Rabbits ${this.raidWhen()}`;
    return `${this.head(title)}
      ${on || raid.told ? `<p class="sub">${raidFrom(sim, raid).replace(/^the /, 'From the ')}</p>` : ''}
      ${rows ? `<ul class="tips">${rows}</ul>` : on ? '' : nudge(built('tower').length ? 'No lookout on that side, so nobody knows how many.' : 'A lookout in a watchtower can tell you how many.', 'b-tower')}
      <h3>Your defences</h3>
      <p class="chips plain">${ready.map(([k, n, name]) => chip(`${n} ${name}${n === 1 ? '' : 's'}`, `b-${k}`, n ? '' : 'none')).join('')}${chip(hasBell(sim) ? 'Bell' : 'No bell', 'b-bell', hasBell(sim) ? '' : 'none')}</p>
      ${on ? nudge('Swipe a rabbit to flick it. Tap to stun it.', 'i-raider') : !built('guard').length ? nudge('Build a guard post.', 'b-guard') : built('guard').some((b) => b.workers.length < jobsOf(b)) ? nudge('Drop more frogs on the guard post.', 'b-guard') : nudge('Your guards are ready!', 'b-guard', 'good')}`;
  }

  // Whoever works or lives in a building, each in its own slot, then the room that is left.
  slots(title, ids, room, { note = () => '', fire = false, free = '' } = {}) {
    const sim = this.sim, left = room - ids.length;
    const one = (id) => { const f = sim.frogs[id], n = note(f); return `<li class="slot-f"><button type="button" data-do="frog" data-arg="${Number(id)}"><img src="${faceIcon(f)}" alt=""><span><b>${esc(f.name)}</b>${n ? `<small>${n}</small>` : ''}</span></button>${fire ? `<button class="x" type="button" data-do="fire" data-arg="${Number(id)}" aria-label="Take ${esc(f.name)} off this job">${icon('i-close')}</button>` : ''}</li>`; };
    return `<h3>${title}${count(ids.length, room)}</h3><ul class="slot-list">${ids.map(one).join('')}${left > 0 && free ? `<li class="slot-f free"><i>+</i><span>${free}</span></li>` : ''}</ul>`;
  }

  buildingCard(b) {
    const sim = this.sim, town = sim.town, k = KINDS[b.kind], jobs = jobsOf(b);
    if (b.kind === 'stump') return this.stumpCard(b);
    const winter = seasonOf(town.day) === 'winter', S = stagesOf(b.kind), U = UPGRADES[b.kind], tier = tierOf(b);
    const parts = [], tips = [];
    const tip = (text, name, cls) => tips.push(nudge(text, name, cls));
    if (S && !b.built) {
      const n = S.length, now = b.stage || 1, crew = sim.here.filter((f) => f.site === b.id).length;
      parts.push(`<ol class="stages">${S.map((s, i) => {
        const got = b.progress * n >= i + 1 - 1e-6;
        return `<li class="${got ? 'ok' : i < now ? 'on' : ''}">${got ? icon('i-check') : `<i>${i + 1}</i>`}${cap1(s.name)}${i < now && !got ? meter(Math.max(0.03, b.progress * n - i), true) : ''}</li>`;
      }).join('')}</ol>`);
      if (!isWaiting(b)) tip(crew ? `${crew} ${crew === 1 ? 'frog' : 'frogs'} building. Drop more to help.` : 'Drop frogs here to build it.', 'i-hammer');
    } else if (!b.built) {
      parts.push(`<div class="works">${icon('i-hammer')}${meter(Math.max(0.02, b.progress), true)}</div>`);
      tip(b.ruin ? 'Wrecked by rabbits. Drop a frog here to rebuild.' : 'Drop a frog here to help build.', b.ruin ? 'i-raider' : 'i-hammer', b.ruin ? 'bad' : '');
    } else {
      if (k.jobs) parts.push(this.slots(jobs > 1 ? `${k.job}s` : k.job, b.workers, jobs, { note: (f) => `Level ${skillLevel(f, b.kind)}`, fire: true, free: 'Drop a frog here' }));
      if (k.beds) parts.push(this.slots('Beds', b.residents, bedsOf(b), { note: (f) => (f.stage === 'elder' ? 'Elder' : ''), free: 'Free bed' }));
      if (k.ward) parts.push(this.slots('Sickbeds', patientsOf(b), wardOf(b), { note: (f) => (f.ill ? ILLS[f.ill.kind].title : 'Resting'), free: 'Drop a sick frog' }));
      if (b.kind === 'school') parts.push(this.slots('Pupils', pupilsOf(sim, b).map((f) => f.id), seatsOf(b)));
      if (k.uses) parts.push(`<div class="recipe"><span>${price(town, k.uses)}</span>${icon('i-back', 'to')}<span><i>${icon(GOODS[k.makes].icon)}${k.yields || 1}</i></span>${meter(b.batch ? Math.max(0.03, Math.min(1, b.make)) : 0, true)}</div>`);
      // What it helps to hold, against all there is room for.
      const held = k.flies || b.kind === 'store' ? Object.keys(GOODS).filter((g) => holds(b, g)) : [];
      if (held.length) parts.push(`<h3>Town stores</h3><p class="chips plain">${held.map((g) => chip(`${town[g] || 0}/${capacity(town, g)}`, GOODS[g].icon, (town[g] || 0) >= capacity(town, g) ? 'warn' : '')).join('')}</p>`);
      if (k.brood) parts.push(this.brood(b));
      if (k.plots) parts.push(this.graves(b));
      if (b.wear > 0) parts.push(`<div class="works">${icon('i-raider')}${meter(1 - b.wear / hpOf(b))}</div>`);
      // The one thing worth saying about it now, if there is one.
      if (k.trap) tip(b.holding !== null && b.holding !== undefined ? 'Holding a rabbit!' : b.armed ? 'Set and ready.' : 'Sprung. Set again at dawn.', 'b-snare');
      else if (k.alarm) tip('Tap the bell at the top when rabbits come.', 'i-bell');
      else if (k.keeps && winter && b.workers.length) tip('Ponds are frozen. Back in spring.', 'i-snow');
      else if (k.ward && !b.workers.length) tip('Needs a nurse.', 'b-clinic', 'bad');
      else if (k.ward && town.herbs === 0 && patientsOf(b).some((id) => sim.frogs[id].ill && ILLS[sim.frogs[id].ill.kind].herb)) tip('Out of herbs, so cures are slow.', 'i-herb', 'bad');
      else if (k.deco) {
        const c = rect(b);
        const here = sim.here.filter((f) => !f.dead && f.state !== 'gone' && f.state !== 'inside' && Math.hypot(f.x - c.mx, f.y - c.my) < (k.reach || 160));
        const busy = b.kind === 'ring' ? here.filter((f) => f.near?.ring === b.id).length : b.kind === 'bench' ? here.filter((f) => f.near?.bench === b.id && f.sit).length : 0;
        if (here.length) tip(busy ? `${busy} ${b.kind === 'ring' ? 'dancing' : 'sitting'} right now.` : `Cheering up ${here.length} ${here.length === 1 ? 'frog' : 'frogs'}.`, 'i-heart', 'good');
      } else if (winter && (k.makes === 'flies' || k.makes === 'herbs')) tip(k.makes === 'flies' ? 'No bugs until spring.' : 'Nothing grows until spring.', 'i-snow');
      else if (k.jobs && k.makes && storeFull(town, b)) tip(`No room for more ${GOODS[k.makes].many}. ${k.makes === 'flies' ? 'Build a larder.' : unlocked(town, 'store') ? 'Build a storehouse.' : 'Grow the town.'}`, GOODS[k.makes].icon, 'bad');
      else if (k.uses && b.workers.length && !b.batch && waitingFor(sim, b)) {
        const g = waitingFor(sim, b);
        tip(`Waiting for ${k.uses[g] + keeps(sim, g)} ${GOODS[g].many} in store.`, GOODS[g].icon, 'bad');
      } else if (k.brood && !b.workers.length && broodCount(b)) tip('Nobody is feeding the tadpoles!', 'i-tadpole', 'bad');
      else if (k.plots && freePlot(b, sim) < 0) tip('Full. Build another.', 'i-grave', 'bad');
    }
    let extra = '';
    if (S && isWaiting(b)) {
      const why = stageBlock(sim, b), s = S[b.stage || 1];
      extra = this.offer('i-hammer', cap1(s.name), 'Next stage', s.cost, 'stage', why);
    } else if (U && b.built && tier < 3) {
      const open = unlocked(town, levelUnlock(tier + 1));
      extra = open ? this.offer('i-up', `Level ${tier + 1}`, U.gains[tier - 1], upgradeCost(b), 'enlarge', enlargeBlock(sim, b))
        : `<div class="better shut"><div><b>${icon('i-up')}Level ${tier + 1}</b><small>${enlargeBlock(sim, b)}</small></div></div>`;
    }
    const back = refundOf(b), sure = this.confirm === 'remove';
    const remove = `<button class="btn small remove ${sure ? 'warn' : ''}" type="button" data-do="remove">${sure ? 'Really remove it?' : 'Remove'}${Object.keys(back).length && !sure ? `<span class="cost">${Object.entries(back).map(([g, n]) => `<i>${icon(GOODS[g].icon)}+${n}</i>`).join('')}</span>` : ''}</button>`;
    const stars = U && b.built ? `<span class="tier" aria-label="Level ${tier}">${[1, 2, 3].map((n) => icon('i-star', n <= tier ? '' : 'off')).join('')}</span>` : '';
    return `${this.head(nameOf(b), '', null, pic(b.kind))}<p class="sub">${k.about}${stars}</p>${parts.join('')}${tips.join('')}${extra}${remove}`;
  }

  // Something to pay for: what it is, what it brings, and a button with the price on it.
  offer(art, title, gain, cost, what, why) {
    const town = this.sim.town;
    // Where to get what is missing, when nothing in town makes it yet.
    const lack = Object.keys(cost).find((g) => (town[g] || 0) < cost[g] && !GOODS[g].raw && !town.buildings.some((b) => b.kind === GOODS[g].from));
    return `<div class="better"><div><b>${icon(art)}${title}</b><small>${gain}</small></div><button class="btn ${why ? '' : 'go'}" type="button" data-do="${what}" ${why ? 'disabled' : ''}><span class="cost">${price(town, cost)}</span></button>${lack ? `<small class="lack">${GOODS[lack].name} ${/s$/.test(GOODS[lack].name) ? 'come' : 'comes'} from a ${KINDS[GOODS[lack].from].name.toLowerCase()}</small>` : ''}</div>`;
  }

  // The nursery: a little bubble for each egg and tadpole, ringed by how well fed it is.
  brood(b) {
    const sim = this.sim, list = b.brood || [], room = broodOf(b);
    const one = (e) => {
      const tad = isTadpole(sim, e), ps = e.parents.map((id) => sim.frogs[id]).filter(Boolean), v = tad ? e.fed : 1;
      return `<li class="gauge ${v < 0.25 ? 'low' : v < 0.5 ? 'mid' : ''}"><i style="--p:${tad ? Math.round(v * 100) : 0}">${icon(tad ? 'i-tadpole' : 'i-egg')}</i><span>${ps.map((p) => `<img src="${faceIcon(p)}" alt="${esc(p.name)}">`).join('')}</span></li>`;
    };
    return `<h3>Eggs and tadpoles${count(list.length, room)}</h3>${list.length ? `<ul class="gauges brood">${list.map(one).join('')}</ul>` : ''}`;
  }

  graves(b) {
    const list = (b.graves || []).map((id) => this.sim.frogs[id]).filter(Boolean).reverse();
    const row = (f) => `<li><button type="button" data-do="frog" data-arg="${Number(f.id)}"><img src="${faceIcon(f)}" alt=""><span><b>${esc(f.name)}</b><small>${esc(epitaph(f).replace(`Here lies ${f.name}. `, ''))}</small></span><em>Day ${f.dead.day}</em></button></li>`;
    return `<h3>Graves${count(list.length, plotCount(b))}</h3><ul class="graves">${list.map(row).join('')}</ul>${b.past ? `<p class="note">And ${b.past} from long ago.</p>` : ''}`;
  }

  // The stump: how big the town is, what it takes to grow, and how it is doing.
  stumpCard() {
    const sim = this.sim, town = sim.town, next = nextSize(town), n = livingFrogs(sim).length;
    let grow = nudge('The capital of the valley!', 'i-crown', 'good');
    if (next) {
      const why = growBlock(sim), goals = deedsFor(sim, next), cost = sizeCost(next);
      if (next.frogs) goals.unshift({ name: `${next.frogs} frogs`, now: Math.min(n, next.frogs), want: next.frogs, done: n >= next.frogs });
      // What it brings, the useful things first.
      const news = [...next.unlocks].sort((a, b) => !!KINDS[a]?.deco - !!KINDS[b]?.deco), show = news.length > 5 ? 4 : 5;
      const brings = news.slice(0, show).map((u) => (u === 'bighouse' || u === 'finest' ? `<li>${icon('i-up', 'pic')}<small>Level ${u === 'finest' ? 3 : 2}</small></li>` : `<li>${pic(u)}<small>${KINDS[u].name}</small></li>`)).join('')
        + (news.length > show ? `<li><i>+${news.length - show}</i><small>more</small></li>` : '');
      grow = `<div class="grow"><b>${icon('i-up')}Next: ${next.name.toLowerCase()}</b>
        <ul class="deeds">${goals.map((d) => `<li class="${d.done ? 'ok' : ''}"><i>${d.done ? icon('i-check') : ''}</i><span>${d.name}</span>${d.done || d.want === 1 ? '' : `<em>${d.now}/${d.want}</em>`}</li>`).join('')}</ul>
        <ul class="brings">${brings}</ul>
        <button class="btn wide ${why ? '' : 'go'}" type="button" data-do="grow" ${why ? 'disabled' : ''}>Grow the town<span class="cost">${price(town, cost)}</span></button></div>`;
    }
    const list = checkup(sim), bad = list.filter((c) => !c.ok), good = list.filter((c) => c.ok);
    return `${this.head(SIZES[town.size].name, '', null, pic('stump'))}<p class="sub">${n} ${n === 1 ? 'frog' : 'frogs'}</p>${grow}
      <h3>How it is going</h3>${bad.length ? `<ul class="checkup">${bad.map((c) => `<li><i>!</i><span>${c.text}</span></li>`).join('')}</ul>` : ''}
      <p class="chips plain ok">${good.map((c) => chip(c.name, 'i-check')).join('')}</p>`;
  }

  // A pond: how clean its water is, who is in it, and who keeps it.
  pondCard(id) {
    const sim = this.sim, town = sim.town, m = murkOf(town, id), frozen = sim.world.frozen;
    const inIt = sim.here.filter((f) => !f.dead && f.state === 'swim' && f.pond && f.pond.id === id);
    const keepers = town.buildings.filter((b) => b.kind === 'hut').flatMap((b) => b.workers).map((k) => sim.frogs[k]);
    const tip = frozen ? ['Frozen until spring.', 'i-snow']
      : m >= MURKY ? [`Can give frogs pond rot. ${keepers.length ? 'Add more pond keepers.' : !unlocked(town, 'hut') ? 'Rain will clear it.' : town.buildings.some((b) => b.kind === 'hut') ? 'Drop a frog on the pond hut.' : 'Build a pond hut.'}`, 'i-sick', 'bad']
        : m >= 0.12 ? null : ['Lovely and clean. Toss a frog in!', 'i-water', 'good'];
    return `${this.head(pondName(id))}
      <div class="works">${icon('i-water')}${meter(1 - m)}<b class="murk ${m >= MURKY ? 'bad' : ''}">${murkWord(m)}</b></div>
      ${tip ? nudge(...tip) : ''}${inIt.length ? this.folk('Swimming', inIt.map((f) => [f])) : ''}${keepers.length ? this.folk('Pond keepers', keepers.map((f) => [f])) : ''}`;
  }

  // The counters along the top.
  hud(speed) {
    const town = this.sim.town, L = this.last;
    const set = (key, value, apply) => { if (L[key] !== value) { apply(value, L[key]); L[key] = value; } };
    for (const what of ['flies', 'reeds']) {
      const el = $(`s-${what}`);
      const cap = capacity(town, what);
      set(what, town[what], (v, was) => {
        el.querySelector('b').textContent = v;
        el.classList.toggle('low', what === 'flies' && v === 0);
        if (was !== undefined && v > was) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      });
      set(`${what}Cap`, cap, (v) => { el.querySelector('small').textContent = `/${v}`; });
    }
    {
      const el = $('s-herbs'), cap = capacity(town, 'herbs');
      const show = town.herbs > 0 || town.buildings.some((b) => b.kind === 'herbs' || b.kind === 'clinic');
      set('herbsShown', show, (v) => { el.hidden = !v; });
      set('herbs', town.herbs, (v) => { el.querySelector('b').textContent = v; });
      set('herbsCap', cap, (v) => { el.querySelector('small').textContent = `/${v}`; });
    }
    {
      const el = $('s-pebbles'), show = town.pebbles > 0 || !!town.open?.includes('hill');
      set('pebblesShown', show, (v) => { el.hidden = !v; });
      set('pebbles', town.pebbles, (v) => { el.querySelector('b').textContent = v; });
      set('pebblesCap', capacity(town, 'pebbles'), (v) => { el.querySelector('small').textContent = `/${v}`; });
      set('storeN', 2 + !!L.herbsShown + show, (v) => { $('stores').classList.toggle('three', v >= 3); $('stores').classList.toggle('four', v >= 4); });
    }
    // A dot on the map button when there is an area ready to be opened.
    set('mapNews', trails(this.sim).some((id) => !openBlock(this.sim, id)), (v) => { $('map-btn').classList.toggle('news', v); });
    set('day', town.day, (v) => { $('day').textContent = `Day ${v}`; });
    set('season', seasonOf(town.day), (v) => { const el = $('season'); el.textContent = cap1(v); el.className = v; });
    const frac = dayFrac(town);
    // The dial shows the weather when there is any, else the sun or the moon.
    const sky = weatherNow(town);
    set('dial', sky !== 'clear' ? sky : frac >= NIGHT_AT ? 'moon' : 'sun', (v) => {
      $('dial').innerHTML = `<use href="#i-${v}"/>`;
      $('clock').title = WEATHER[v] ? WEATHER[v].name : '';
    });
    set('frac', Math.round(frac * 100), (v) => { $('daybar').firstElementChild.style.left = `${v}%`; });
    set('raid', this.raidPill(), (v) => {
      $('raid').hidden = !v;
      $('raid').classList.toggle('on', this.sim.raid?.stage === 'on');
      if (v) $('raid-info').innerHTML = v;
    });
    const raid = this.sim.raid;
    const bell = raid && hasBell(this.sim) && (raid.warned || raid.stage === 'on') ? (raid.bell ? 'All clear' : raid.stage === 'on' ? 'Hide!' : 'Bell') : '';
    set('bell', bell, (v) => {
      const b = $('bell-btn');
      b.hidden = !v;
      b.querySelector('b').textContent = v;
      b.setAttribute('aria-label', v === 'All clear' ? 'Stop the bell' : 'Ring the bell');
      b.classList.toggle('on', v === 'All clear');
      b.classList.toggle('small', v === 'Bell');
    });
    set('speed', speed, (v) => { for (const b of document.querySelectorAll('#speed button')) b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v)); });
  }

  raidWhen() { return this.sim.town.day === this.sim.raid.day ? 'tonight' : 'tomorrow'; }

  // The banner while a raid is coming or under way: when, which side, and how many of each
  // kind if a lookout has counted them. A tap on it tells the rest.
  raidPill() {
    const sim = this.sim, raid = sim.raid;
    if (!raid || (!raid.warned && raid.stage !== 'on')) return '';
    if (raid.stage === 'on') {
      const n = sim.rabbits.filter((r) => active(r) && !r.leaving).length;
      return `${icon('i-raider')}<b>${n ? `Rabbit raid! ${n} left` : 'They are running off!'}</b>`;
    }
    const kinds = {};
    if (raid.told) for (const k of raid.kinds) kinds[k] = (kinds[k] || 0) + 1;
    const faces = Object.entries(kinds).map(([k, n]) => `<i>${icon(`i-${k}`)}${n}</i>`).join('');
    const way = raid.told && { west: 'left', east: 'right', north: 'up' }[raid.side];
    // The arrow is on the side they will come from.
    const arrow = way ? icon('i-way', `way ${way}`) : '';
    return `${way === 'right' ? '' : arrow}${faces ? '' : icon('i-raider')}<b>${faces ? cap1(this.raidWhen()) : `Rabbits ${this.raidWhen()}`}</b>${faces}${way === 'right' ? arrow : ''}`;
  }

  // `frogs` are frogs named in the text, in order: each name gets its face in front.
  // `minor` news is only for a small town, or for a favourite: in a big one it would never stop.
  toast(text, frogs = [], minor = false) {
    const box = $('toasts'), fav = frogs.some((f) => f.fav);
    if (minor && !fav && this.sim.here.length > 36) return;
    // The same news twice in a row is only shown once.
    if ([...box.children].some((o) => o.dataset.text === text)) return;
    const el = document.createElement('div');
    el.className = fav ? 'toast fav' : 'toast';
    el.dataset.text = text;
    let html = '', from = 0;
    for (const f of frogs) {
      const at = text.indexOf(f.name, from);
      if (at < 0) continue;
      html += esc(text.slice(from, at)) + named(f, esc);
      from = at + f.name.length;
    }
    el.innerHTML = (fav ? icon('i-star') : '') + html + esc(text.slice(from));
    // A favourite's news goes on top and stays longer; other news makes way for it.
    if (fav) box.prepend(el); else box.append(el);
    while (box.children.length > 2) ([...box.children].find((o) => o !== el && !o.classList.contains('fav')) || [...box.children].find((o) => o !== el)).remove();
    setTimeout(() => el.remove(), fav ? 5100 : 3100);
  }

  // The bar at the bottom while a building is being placed.
  placing(plan) {
    const bar = $('placebar');
    document.body.classList.toggle('placing', !!plan);
    bar.hidden = !plan;
    if (!plan) return;
    const k = KINDS[plan.kind];
    const key = `${plan.kind}|${plan.ok}|${plan.why}|${this.sim.town.pebbles}`;
    if (this.last.place === key) return;
    this.last.place = key;
    $('place-name').textContent = k.name;
    $('place-cost').innerHTML = price(this.sim.town, costOf(plan.kind));
    const why = $('place-why');
    why.textContent = plan.ok ? plan.why || k.about : plan.why;
    why.classList.toggle('bad', !plan.ok);
    $('place-ok').disabled = !plan.ok;
  }

  // What the player should try next, as one line. Null when the camp is doing fine.
  advice() {
    const sim = this.sim, town = sim.town;
    const has = (kind, built = true) => town.buildings.some((b) => b.kind === kind && (!built || b.built));
    const staffed = (kind) => town.buildings.some((b) => b.kind === kind && b.built && b.workers.length > 0);
    const can = (kind) => unlocked(town, kind);
    if (!has('farm', false)) return 'Tap the hammer and build a bug farm';
    if (!has('farm')) return 'Good! The frogs are building it';
    if (!staffed('farm')) return 'Drop a frog on the bug farm';
    if (!has('reeds', false)) return 'Now build a reed bed';
    if (has('reeds') && !staffed('reeds')) return 'Drop a frog on the reed bed';
    const beds = bedCount(town) + town.buildings.filter((b) => b.kind === 'house' && !b.built).length * 2;
    const need = sim.here.filter((f) => !f.dead && grown(f)).length - beds;
    // A plan that nobody is building, because every frog has a job.
    const stalled = town.buildings.find((b) => !b.built && !isWaiting(b) && b.kind !== 'stump' && !sim.here.some((f) => f.site === b.id || (!f.dead && grown(f) && f.job === null && !f.ill)));
    if (stalled) return `Nobody is building the ${KINDS[stalled.kind].name.toLowerCase()}: drop a frog on it`;
    const reedRoom = town.buildings.some((b) => b.kind === 'reeds' && b.built && b.workers.length < KINDS.reeds.jobs);
    if (need > 0 && town.reeds < KINDS.house.cost) return `${reedRoom ? 'Put more frogs on the reed bed: a' : 'A'} house needs ${KINDS.house.cost} reeds`;
    if (need > 0) return need === 1 ? '1 frog has no bed: build a house' : `${need} frogs have no bed: build houses`;
    const living = sim.here.filter((f) => !f.dead);
    const winter = seasonOf(town.day) === 'winter';
    const raid = sim.raid;
    if (raid && raid.stage === 'on') {
      if (hasBell(sim) && !raid.bell) return 'Rabbits! Ring the bell to hide the frogs';
      if (sim.rabbits.some((r) => active(r) && !r.leaving)) return 'Swipe across a rabbit to flick it away';
    }
    if (raid && raid.warned && raid.stage === 'coming') {
      const guards = town.buildings.some((b) => b.kind === 'guard');
      if (!can('guard')) return 'Rabbits are coming! Swipe to flick them';
      if (!guards) return 'Rabbits are coming! Build a guard post or hedge';
      if (has('guard') && !staffed('guard')) return 'Rabbits are coming! Drop frogs on the guard post';
      if (!has('bell', false)) return 'Rabbits are coming! Build an alarm bell';
    }
    const ruin = town.buildings.find((b) => b.ruin && !b.built);
    if (ruin && !raid) return `Rabbits wrecked the ${KINDS[ruin.kind].name.toLowerCase()}. Drop frogs on it`;
    if (sim.rabbits.some((r) => r.state === 'dead') && !raid && !staffed('graveyard')) return 'Flick dead rabbits out of town';
    if (mealsIn(town) === 0 && sim.here.some((f) => f.food < 0.3 && !asleep(f))) {
      if (winter) return 'No food left until spring! Frogs are on scraps';
      const room = town.buildings.some((b) => b.kind === 'farm' && b.built && b.workers.length < KINDS.farm.jobs);
      if (room) return 'Hungry frogs! Put more of them on the bug farm';
      if (!town.buildings.some((b) => b.kind === 'farm' && !b.built)) return 'Hungry frogs! Build another bug farm';
    }
    const leaving = living.find((f) => f.away);
    if (leaving) return `${leaving.name} is leaving! Quick: food, a bed, a friend`;
    const poorly = living.filter((f) => needsCare(f) && f.ward === null);
    if (poorly.length) {
      if (!has('clinic', false) && !can('clinic')) return `${poorly[0].name} is poorly. Food, rest and water help`;
      if (!has('clinic', false)) return `${poorly[0].name} is poorly. Build a clinic`;
      if (has('clinic') && !staffed('clinic')) return 'Drop a healthy frog on the clinic as nurse';
      if (has('clinic') && poorly.some((f) => f.ill && f.ill.kind !== 'sniffles')) return `Drop ${poorly.find((f) => f.ill && f.ill.kind !== 'sniffles').name} on the clinic to be treated`;
    }
    if (has('clinic') && town.herbs === 0 && !has('herbs', false)) return 'The clinic needs herbs: build a herb garden';
    if (has('herbs') && !staffed('herbs') && !winter) return 'Drop a frog on the herb garden';
    // What a growing town is short of, the most pressing first: the stump's card has the whole list.
    if (!winter && can('hut')) {
      const water = checkup(sim).find((c) => c.id === 'water');
      if (water && !water.ok) return water.text;
    }
    if ((inDrought(town) || winter) && !has('well', false) && can('well')) return winter ? 'Frozen ponds: build a well' : 'The ponds are drying up: build a well';
    if (!has('larder', false)) return 'Build a larder to keep flies fresh';
    const toWinter = daysToWinter(town.day);
    if (!winter && toWinter <= 7 && mealsIn(town) < living.length * 5) {
      if (capacity(town, 'flies') < living.length * 5) return `Winter in ${toWinter} ${toWinter === 1 ? 'day' : 'days'}! Build another larder`;
      const room = town.buildings.some((b) => b.kind === 'farm' && b.built && b.workers.length < KINDS.farm.jobs);
      return `Winter in ${toWinter} ${toWinter === 1 ? 'day' : 'days'}! ${room ? 'Put more frogs on the bug farms' : 'Build another bug farm'}`;
    }
    if (winter && living.some((f) => grown(f) && f.home === null && f.nest === null)) return 'Frogs outside will freeze: build houses';
    const bodies = sim.here.filter((f) => f.state === 'dead').length;
    if (bodies && !has('graveyard', false)) return 'Someone has died. Build a graveyard';
    if (bodies && has('graveyard') && !staffed('graveyard')) return 'Drop a frog on the graveyard';
    if (town.buildings.some((b) => b.kind === 'nursery' && b.built && broodCount(b) && !b.workers.length)) return 'Hungry tadpoles! Drop a frog on the nursery pond';
    if (sim.here.some((f) => !f.dead && f.partner !== null) && !has('nursery', false)) return 'A couple wants eggs: build a nursery pond';
    // Frogs with nothing to do: food first, then reeds.
    const idle = living.find((f) => grown(f) && f.job === null && !f.ill && f.ward === null && f.state !== 'inside');
    if (idle) {
      const open = ['farm', 'reeds'].find((k) => town.buildings.some((b) => b.kind === k && b.built && b.workers.length < jobsOf(b)));
      if (open) return `${idle.name} is bored: drop it on the ${KINDS[open].name.toLowerCase()}`;
    }
    const short = town.day > 12 && checkup(sim).find((c) => !c.ok);
    if (short) return short.text;
    // Growing the town.
    const P = sim.progress;
    if (P.collapsed) return 'So quiet. New frogs will come soon';
    const next = nextSize(town);
    if (next && !growBlock(sim)) return 'The town can grow! Tap the stump';
    // The first goals, taught by doing.
    if (!P.milestones.couple && sim.time > 150) return 'Set two frogs side by side to make a match';
    if (!P.milestones.eggs && has('nursery') && sim.here.some((f) => !f.dead && f.partner !== null)) return 'Keep couples happy and fed, and they lay eggs';
    const wait = town.buildings.find((b) => isWaiting(b) && !stageBlock(sim, b));
    if (wait) return `Tap the ${KINDS[wait.kind].name.toLowerCase()} to start its next stage`;
    const n = livingFrogs(sim).length;
    if (next && n < next.frogs && next.frogs - n <= 3) return `${next.frogs - n} more ${next.frogs - n === 1 ? 'frog' : 'frogs'} to become a ${next.name.toLowerCase()}`;
    if (next && n >= next.frogs && !deedsFor(sim, next).some((d) => !d.done)) return `Save ${costWords(sizeCost(next))} to become a ${next.name.toLowerCase()}`;
    // Goods made from goods, and better buildings.
    if (can('ropewalk') && !has('ropewalk', false) && town.reeds >= costOf('ropewalk').reeds) return 'Build a rope walk: rope improves buildings';
    const bench = town.buildings.find((b) => KINDS[b.kind].uses && b.built && !b.workers.length);
    if (bench && living.length > 18) return `Nobody is at the ${KINDS[bench.kind].name.toLowerCase()}: drop a frog on it`;
    if (!town.buildings.some((b) => tierOf(b) > 1)) {
      const b = town.buildings.find((x) => x.built && UPGRADES[x.kind] && !enlargeBlock(sim, x));
      if (b) return `Tap the ${KINDS[b.kind].name.toLowerCase()} to improve it`;
    }
    if (can('store') && !has('store', false) && town.reeds >= capacity(town, 'reeds') && canPay(town, costOf('store'))) return 'No room for reeds: build a storehouse';
    if (!winter && toWinter <= 8 && can('kitchen') && !has('kitchen', false) && canPay(town, costOf('kitchen'))) return 'Pies last all winter: build a pie kitchen';
    // The rest of the valley.
    const V = sim.valley, ways = trails(sim);
    if (V.opening && !sim.here.some((f) => (f.act || f.errand)?.type === 'clear') && dayFrac(town) > 0.1 && dayFrac(town) < 0.6) return `Drop frogs at the ${AREAS[V.opening].side} signpost to clear the way`;
    const ready = ways.find((id) => !openBlock(sim, id));
    if (ready) return `${AREAS[ready].name} can be opened! Tap the map`;
    if (!winter && n >= 9 && !V.trips.length && ways.length && !V.opening && ways.some((id) => !V.seen[id])) {
      const to = ways.find((id) => !V.seen[id]);
      return `What lies ${AREAS[to].side}? Drop a frog at the signpost`;
    }
    const seen = ways.find((id) => V.seen[id]);
    if (seen && !V.opening && !V.open.length && capacity(town, 'reeds') >= priceOf(sim).reeds) return `Save ${priceOf(sim).reeds} reeds and ${priceOf(sim).flies} flies to open ${AREAS[seen].name}`;
    if (sprawls(sim)) {
      const short = neighbourhoods(sim).find((q) => q.needs);
      if (short) return `${short.name}: ${short.needs[0].toLowerCase()}${short.needs.slice(1)}`;
    }
    // Reeds to spare and nothing pretty yet: decorations cheer the frogs up.
    if (town.size >= 1 && town.reeds >= 25 && !town.buildings.some((b) => KINDS[b.kind].deco)) return 'Reeds to spare? Decorations cheer frogs up';
    // Then whatever comes next in the town's own story.
    const free = ['school', 'windmill', 'lighthouse', 'fountain', 'band', 'cafe', 'board'].find((k) => can(k) && !has(k, false) && canPay(town, costOf(k)));
    if (free) return `Build a ${KINDS[free].name.toLowerCase()}`;
    const deed = next?.deeds && deedsFor(sim, next).find((d) => !d.done);
    if (deed) return `Next: ${deed.name[0].toLowerCase()}${deed.name.slice(1)}`;
    return null;
  }
}
