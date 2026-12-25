// The buttons, counters and cards drawn over the game. This reads the simulation
// and asks `act` (in main.js) to change things; it holds no game rules of its own.
import { KINDS, BUILDABLE, capacity, bedCount, dayFrac, NIGHT_AT, buildingById, bedsOf, jobsOf, wardOf, broodOf, hpOf, nameOf, tierOf, SIZES, UPGRADES, GOODS, MADE, costOf, costWords, canPay, upgradeCost, refundOf, levelUnlock, mealsIn, nextSize, unlocked, comesWith, sizeFor, sizeCost, rect, holds, storeFull } from './town.js';
import { enlargeBlock, waitingFor, feastBlock, feastPies, keeps } from './goods.js';
import { murkOf, murkWord, pondName, MURKY } from './water.js';
import { checkup } from './checkup.js';
import { MILESTONES, growBlock, bookCount, BOOK_SIZE, coatName, living as livingFrogs } from './progress.js';
import { COATS, MARSH_COATS, PATTERNS } from './coats.js';
import { mapPage, mapDots } from './map.js';
import { AREAS } from './world.js';
import { trails, openBlock, priceOf, raidFrom, neighbourhoods, sprawls } from './valley.js';
import { moodWord, skillLevel, asleep } from './life.js';
import { TRAITS, friendsOf, socialWords } from './social.js';
import { named, faceIcon } from './faces.js';
import {
  ageOf, grown, STAGE_WORDS, kidsOf, siblingsOf, epitaph, broodCount, isTadpole, plotCount, freePlot, townSize, RARE,
} from './lives.js';
import { ILLS, isIll, needsCare, patientsOf, THIRSTY } from './health.js';
import { RABBITS, active, hasBell } from './rabbits.js';
import { SEASON, SEASONS, WEATHER, seasonOf, weatherNow, daysToWinter, inDrought, dayOfSeason, SEASON_DAYS, yearOf } from './seasons.js';
import { levelOf } from './levels.js';
import { picture } from './pictures.js';
import { deedsFor, stagesOf, isWaiting, stageBlock } from './works.js';
import { pupilsOf, seatsOf, teacherOf } from './outings.js';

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

function meter(v) {
  const pct = Math.round(Math.max(0, Math.min(1, v)) * 100);
  return `<i class="meter ${v < 0.25 ? 'low' : v < 0.5 ? 'mid' : ''}"><b style="width:${pct}%"></b></i>`;
}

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
    if (html !== this.html) { this.sheet.innerHTML = html; this.html = html; }
    if (o.type === 'map') $('map-frogs').innerHTML = mapDots(this.sim);
  }

  head(title, extra = '', face = null) {
    const pic = face ? `<img class="face big" src="${faceIcon(face)}" alt="">` : '';
    return `<header><h2>${pic}${esc(title)}</h2>${extra}<button class="round" type="button" data-do="close" aria-label="Close">${icon('i-close')}</button></header>`;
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
      <p class="sky">${icon(`i-${this.skyIcon()}`)}${this.almanac()}</p>
      <nav class="doors">
        ${door('milestones', icon('i-star'), 'Milestones', `${got} of ${MILESTONES.length}`)}
        ${door('book', `<img src="${faceIcon(BOOK_FACE)}" alt="">`, 'Frog book', `${n.coats + n.patterns + n.rare} of ${BOOK_SIZE.coats + BOOK_SIZE.patterns + BOOK_SIZE.rare} found`)}
        ${door('chronicle', icon('i-leaf'), 'Chronicle', 'Town history')}
        ${door('help', icon('i-chat'), 'How to play', 'The rules')}
      </nav>
      <h3>Settings</h3>
      <div class="toggles">${on(!muted, 'Sounds', 'sound')}${on(this.act.musicOn(), 'Music', 'music')}${this.act.canBuzz() ? on(this.act.buzzOn(), 'Buzz', 'buzz') : ''}${on(this.act.hintsOn(), 'Hints', 'hints')}</div>
      <h3>Towns</h3>
      <p class="note">Town ${this.act.slot()}, ${levelOf(this.sim).name.toLowerCase()}. Saved on this phone as you play. Nothing happens while the game is closed.</p>
      <button class="btn wide" type="button" data-do="towns">Your towns</button>
      <div class="pair">
        <button class="btn" type="button" data-do="export">Save to a file</button>
        <button class="btn ${this.confirm === 'import' ? 'warn' : ''}" type="button" data-do="import">${this.confirm === 'import' ? 'Replace this town?' : 'Load a file'}</button>
      </div>
      <button class="btn wide ${this.confirm === 'new' ? 'warn' : ''}" type="button" data-do="new">${this.confirm === 'new' ? 'Really start again? This town will be lost' : 'Start a new town here'}</button>
      <details class="debug"><summary>Debug</summary>
        <button class="btn small" type="button" data-do="raid" ${this.sim.raid?.stage === 'on' ? 'disabled' : ''}>Start a rabbit raid now</button>
        <button class="btn small" type="button" data-do="speedo">${this.act.speedOn() ? 'Hide' : 'Show'} speed</button>
      </details>`;
  }

  // The rules in a nutshell, for a friend picking up the game.
  help() {
    const row = (what, how) => `<dt>${what}</dt><dd class="wide">${how}</dd>`;
    return `${this.head('How to play', BACK)}
      <h3>Your finger</h3>
      <dl class="rows help">
        ${row('Press a frog', 'Picks it up. Carry it about and let go to drop it.')}
        ${row('Flick and let go', 'Tosses it. Frogs love a splash in the pond, but old and sick ones can get hurt.')}
        ${row('Drop on a building', 'Gives the frog a job there, a home, or a bed at the clinic.')}
        ${row('Drag the grass', 'Moves the view. Pinch to zoom.')}
        ${row('Tap a frog or building', 'Shows its card: who it is, how it feels, what it does.')}
        ${row('Swipe a rabbit', 'Flicks it away. A tap stuns it.')}
      </dl>
      <h3>Your town</h3>
      <dl class="rows help">
        ${row('Flies', 'Food. Bug catchers on a bug farm bring them in. Larders stop them spoiling.')}
        ${row('Reeds', 'For building. Reed cutters grow them on a reed bed.')}
        ${row('Houses', 'Every frog needs a bed. Frogs sleeping out get cold.')}
        ${row('Love', 'Frogs make friends and fall in love by themselves. Set one down beside another to introduce them. Couples lay eggs in the nursery pond.')}
        ${row('Workshops', 'Turn what you gather into rope, pies, bricks and tonic. Tap the stores at the top of the screen to see everything, and to hold a feast.')}
        ${row('Levels', 'Tap a building to improve it. Each has three levels: faster work, more room, stronger walls.')}
        ${row('Water', 'Frogs dirty the ponds. In a bigger town a pond keeper keeps them clean; murky water gives frogs pond rot. Tap a pond to see how it is.')}
        ${row('Seasons', 'Five days each. Nothing grows in winter and the ponds freeze, so stock up in autumn.')}
        ${row('Rabbits', 'They raid for flies, from the first winter. Guards, hedges, snares and a bell help.')}
        ${row('The valley', 'Drop a frog at a signpost at the edge of the meadow to send it exploring. Tap the map to see what it found, and to clear the way into a new area.')}
        ${row('Growing', 'Tap the stump to see what the town is short of, and to grow it for new buildings. The first sizes need more frogs. From a market town on, each size asks for deeds instead.')}
        ${row('Great works', 'A windmill, a lighthouse and a giant frog fountain. The whole town builds them in stages. Tap one to hand over the goods for its next stage.')}
        ${row('Days out', 'Froglets learn at the school, and frogs with a free evening hear the band, eat at the café or leap off the diving board.')}
      </dl>
      <p class="note">The line at the bottom of the screen always says what the town needs next.</p>`;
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
    const dry = inDrought(town) ? ` The drought ends ${town.dry <= 1 ? 'tomorrow' : `in ${town.dry} days`}. Till then the ponds are mud that barely wets a frog and can give it pond rot, and skin dries fast. A well is clean water.` : '';
    const about = { spring: 'Everything grows.', summer: 'Bugs are plentiful, and the sun is drying.', autumn: 'The harvest is thinning. Stock up for winter.', winter: 'Nothing grows and the ponds are frozen.' }[s] + dry;
    return `<span>${cap1(s)}, day ${dayOfSeason(town.day)} of ${SEASON_DAYS}. ${sky === 'clear' ? '' : `${WEATHER[sky].name}. `}${about} ${cap1(next)} comes in ${left === 1 ? 'a day' : `${left} days`}.</span>`;
  }

  // A frog's name and face that opens its card when tapped.
  link(f) {
    return `<button class="who-btn" type="button" data-do="frog" data-arg="${Number(f.id)}">${named(f, esc)}</button>`;
  }

  links(frogs, most = 4) {
    return frogs.slice(0, most).map((o) => this.link(o)).join(' ') + (frogs.length > most ? ` and ${frogs.length - most} more` : '');
  }

  frogCard(f) {
    const sim = this.sim, town = sim.town;
    if (f.dead) return this.deadCard(f);
    const job = f.job !== null ? buildingById(town, f.job) : null;
    const home = f.home !== null ? buildingById(town, f.home) : f.nest !== null ? buildingById(town, f.nest) : null;
    const age = Math.max(0, Math.floor(ageOf(sim, f)));
    const freeBed = town.buildings.some((b) => b.built && KINDS[b.kind].beds && b.residents.length < bedsOf(b));
    const { friends, foes } = friendsOf(sim, f);
    const fam = (f.parents || []).map((id) => sim.frogs[id]).filter(Boolean);
    // Whoever it is spending time with, to show that frog's face too.
    const withId = f.act && f.act.type === 'social' ? f.act.with : f.errand && f.errand.type === 'social' ? f.errand.with : null;
    const other = withId !== null ? sim.frogs[withId] : null;
    const withFace = (text, o) => (o ? text.replace(esc(o.name), named(o, esc)) : text);
    const partner = f.partner !== null ? sim.frogs[f.partner] : null;
    const widowed = f.widowed !== null && f.partner === null ? sim.frogs[f.widowed] : null;
    const kids = kidsOf(sim, f), sibs = siblingsOf(sim, f);
    const young = !grown(f);
    const jobText = job ? `${KINDS[job.kind].job}, level ${skillLevel(f, job.kind)}` : young ? 'Too young to work' : 'No job. Helps with building';
    const homeText = home ? (f.home === null ? `${KINDS[home.kind].name}, with family` : KINDS[home.kind].name)
      : young ? 'Sleeps out until a parent has a home' : freeBed ? 'None yet. It will take a free bed tonight' : 'None. Sleeps out on the grass or a lily pad';
    const rare = f.rare ? ` ${RARE[f.rare].name} frog.` : '';
    const grief = f.grief > 0 && f.mourning !== null && sim.frogs[f.mourning] ? `
        <dt>Grieving</dt><dd class="wide">Misses ${this.link(sim.frogs[f.mourning])}</dd>` : '';
    const ill = isIll(f) ? `
        <dt>Poorly</dt><dd class="wide ill">${ILLS[f.ill.kind].title}${f.ward !== null ? ', being treated' : ''}<small>${ILLS[f.ill.kind].tip}</small></dd>`
      : f.cold ? `
        <dt>Poorly</dt><dd class="wide ill">Freezing<small>It has no warm bed. A night out in winter does real harm.</small></dd>`
      : f.wet < THIRSTY * 0.5 ? `
        <dt>Poorly</dt><dd class="wide ill">Drying out<small>It needs a dip in a pond, or a well.</small></dd>` : '';
    return `${this.head(f.name, `<button class="round star ${f.fav ? 'on' : ''}" type="button" data-do="fav" aria-pressed="${!!f.fav}" aria-label="Favourite">${icon('i-star')}</button><button class="round" type="button" data-do="rename" aria-label="Rename">${icon('i-pencil')}</button>`, f)}
      <p class="sub">${STAGE_WORDS[f.stage] || 'Adult'}, ${age} ${age === 1 ? 'day' : 'days'} old.${rare} ${withFace(esc(doing(sim, f)), other)}.</p>
      <dl class="rows">
        <dt>Job</dt><dd ${job ? '' : 'class="wide"'}>${jobText}</dd>${job ? '<dd><button class="btn" type="button" data-do="quit">Leave job</button></dd>' : ''}
        <dt>Home</dt><dd class="wide">${homeText}</dd>
        <dt>Food</dt><dd class="wide">${meter(f.food)}</dd>
        <dt>Rest</dt><dd class="wide">${meter(f.rest)}</dd>
        <dt>Skin</dt><dd>${meter(f.wet)}</dd><dd>${f.wet < 0.15 ? 'Parched' : f.wet < THIRSTY ? 'Dry' : 'Damp'}</dd>
        <dt>Health</dt><dd class="wide">${meter(f.health)}</dd>${ill}
        <dt>Mood</dt><dd>${meter(f.mood)}</dd><dd>${moodWord(f)}</dd>
        <dt>Nature</dt><dd class="wide">${(f.traits || []).map((t) => TRAITS[t]).join(', ') || 'Easy-going'}${f.marsh ? '. At home in the mud' : ''}</dd>${f.trips ? `
        <dt>Explorer</dt><dd class="wide">Has been out in the valley ${f.trips === 1 ? 'once' : f.trips === 2 ? 'twice' : `${f.trips} times`}</dd>` : ''}
        <dt>Partner</dt><dd class="wide">${partner ? this.link(partner) : widowed ? `Widowed. Misses ${this.link(widowed)}` : young ? 'Too young' : 'Single'}</dd>${grief}
        <dt>Parents</dt><dd class="wide">${fam.length ? this.links(fam) : 'One of the first settlers'}</dd>${kids.length ? `
        <dt>Children</dt><dd class="wide">${this.links(kids)}</dd>` : ''}${sibs.length ? `
        <dt>Family</dt><dd class="wide">${this.links(sibs)}</dd>` : ''}
        <dt>Friends</dt><dd class="wide">${this.links(friends, 3) || 'None yet'}</dd>${foes.length ? `
        <dt>Not keen on</dt><dd class="wide">${this.links(foes, 3)}</dd>` : ''}
      </dl>`;
  }

  // A frog that has died: its dates, how it went, and its grave.
  deadCard(f) {
    const sim = this.sim;
    const yard = f.grave ? buildingById(sim.town, f.grave.b) : null;
    const fam = (f.parents || []).map((id) => sim.frogs[id]).filter(Boolean);
    const kids = kidsOf(sim, f);
    const partner = f.partner !== null ? sim.frogs[f.partner] : null;
    const how = HOW[f.dead.cause] || HOW.old;
    if (f.dead.cause === 'left' || f.dead.cause === 'lost') {
      return `${this.head(f.name, '', f)}
      <p class="sub">${f.dead.cause === 'lost' ? `Went exploring, and was given up for lost on day ${f.dead.day}, aged ${f.dead.age}` : `Left town on day ${f.dead.day}, ${f.dead.age} days old. It was too unhappy to stay`}.</p>
      <dl class="rows">
        <dt>Nature</dt><dd class="wide">${(f.traits || []).map((t) => TRAITS[t]).join(', ')}</dd>${partner ? `
        <dt>Partner</dt><dd class="wide">${this.link(partner)}</dd>` : ''}
        <dt>Parents</dt><dd class="wide">${fam.length ? this.links(fam) : 'One of the first settlers'}</dd>${kids.length ? `
        <dt>Children</dt><dd class="wide">${this.links(kids, 6)}</dd>` : ''}
      </dl>`;
    }
    return `${this.head(f.name, '', f)}
      <p class="sub">${how} on day ${f.dead.day}, ${f.dead.age} days old.</p>
      <p class="epitaph">${esc(epitaph(f))}</p>
      <dl class="rows">
        <dt>Rests</dt><dd class="wide">${f.state === 'gone' ? (yard ? 'In the graveyard' : 'Somewhere in the meadow') : 'Not yet buried. Drop the body on a graveyard'}</dd>
        <dt>Nature</dt><dd class="wide">${(f.traits || []).map((t) => TRAITS[t]).join(', ')}</dd>${partner ? `
        <dt>Partner</dt><dd class="wide">${this.link(partner)}</dd>` : ''}
        <dt>Parents</dt><dd class="wide">${fam.length ? this.links(fam) : 'One of the first settlers'}</dd>${kids.length ? `
        <dt>Children</dt><dd class="wide">${this.links(kids, 6)}</dd>` : ''}
      </dl>`;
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
          : f >= 0.25 ? 'The town is finding its feet. All four of them.'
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
      <p class="tip kp" style="--i:1">New colours come from matchmaking, from newcomers, and now and then a happy surprise.</p>${pages}`;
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
    const find = o.find ? `<span class="chips"><span>${icon({ reeds: 'i-reed', flies: 'i-fly', herbs: 'i-herb', pebbles: 'i-pebble' }[o.find.what])}+${o.find.n} ${o.find.what}</span></span>` : '';
    return `${this.head(`A tale of ${AREAS[o.area].name}`)}
      <div class="tale a-${o.area}"><img src="${faceIcon(f)}" alt="">${friend ? `<img src="${faceIcon(friend)}" alt="">` : ''}<p>${esc(o.tale)}</p></div>${find}
      ${o.first ? `<p>Now you know what is out there. The map shows how to open ${AREAS[o.area].name} for the town.</p>` : ''}
      <button class="btn wide go" type="button" data-do="map">Look at the map</button>
      <button class="btn wide" type="button" data-do="frog" data-arg="${Number(o.id)}">See ${esc(f.name)}</button>`;
  }

  // Everything in store: how much, how much there is room for, and what it is for.
  storesPage() {
    const sim = this.sim, town = sim.town;
    const known = (g) => ['flies', 'reeds'].includes(g) || (town[g] || 0) > 0 || town.buildings.some((b) => b.kind === GOODS[g].from);
    const line = (g) => {
      const G = GOODS[g], n = town[g] || 0, room = capacity(town, g);
      if (!known(g)) return `<li class="good shut"><span class="pic">${icon(G.icon)}</span><div><b>${G.name}</b><small>${KINDS[G.from].name}: ${unlocked(town, G.from) ? 'ready to build' : `comes with ${KINDS[G.from].from && !town.open.includes(KINDS[G.from].from) ? AREAS[KINDS[G.from].from].name : `a ${SIZES[sizeFor(G.from)].name.toLowerCase()}`}`}</small></div></li>`;
      return `<li class="good ${n >= room ? 'full' : ''}"><span class="pic">${icon(G.icon)}</span><div><b>${G.name}</b><span class="n">${n}<small>/${room}</small></span><i class="fill"><b style="width:${Math.round(100 * Math.min(1, n / Math.max(1, room)))}%"></b></i><small>${n >= room ? 'No room for more. A storehouse or a better one holds more.' : G.use}</small></div></li>`;
    };
    const raw = Object.keys(GOODS).filter((g) => GOODS[g].raw), why = feastBlock(sim);
    const party = town.pies > 0 || town.buildings.some((b) => b.kind === 'kitchen')
      ? `<button class="btn wide ${why ? '' : 'go'}" type="button" data-do="feast" ${why ? 'disabled' : ''}>Hold a feast (${feastPies(sim)} pies)</button><p class="sub">${why ? `${why}.` : 'Everyone eats their fill and cheers right up.'}</p>` : '';
    return `${this.head('Stores')}<h3>Gathered</h3><ul class="goods">${raw.map(line).join('')}</ul><h3>Made in town</h3><ul class="goods">${MADE.map(line).join('')}</ul>${party}`;
  }

  buildingCard(b) {
    const sim = this.sim, town = sim.town, k = KINDS[b.kind], jobs = jobsOf(b);
    const names = (ids) => (ids.length ? ids.map((id) => named(sim.frogs[id], esc)).join(', ') : 'nobody yet');
    const rows = [];
    if (!b.built) {
      rows.push(`<dt>${b.ruin ? 'Rebuilding' : 'Building'}</dt><dd class="wide">${meter(Math.max(0.02, b.progress)).replace('low', '').replace('mid', '')}</dd>`);
    } else {
      if (k.jobs) {
        rows.push(`<dt>${jobs === 1 ? k.job : 'Workers'}</dt><dd class="wide">${b.workers.length ? `${b.workers.length} of ${jobs}` : `Nobody yet (room for ${jobs})`}</dd>`);
        // Each worker, with a button to take it off the job.
        for (const id of b.workers) {
          const w = sim.frogs[id];
          rows.push(`<dd class="hand">${this.link(w)} <small class="lvl">level ${skillLevel(w, b.kind)}</small></dd><dd><button class="btn small" type="button" data-do="fire" data-arg="${Number(id)}">Take off job</button></dd>`);
        }
      }
      if (b.wear > 0) rows.push(`<dt>Damage</dt><dd class="wide">${meter(1 - b.wear / hpOf(b))}</dd>`);
      if (k.trap) rows.push(`<dt>Snare</dt><dd class="wide">${b.holding !== null && b.holding !== undefined ? 'Holding a rabbit!' : b.armed ? 'Set' : 'Sprung. It is set again at dawn'}</dd>`);
      if (b.kind === 'stump') {
        const next = nextSize(town);
        rows.push(`<dt>Town</dt><dd class="wide">${SIZES[town.size].name}, ${livingFrogs(this.sim).length} frogs</dd>`);
        if (next) rows.push(`<dt>Next</dt><dd class="wide">${next.name}. Brings ${next.unlocks.map((u) => (u === 'bighouse' ? 'better buildings' : u === 'finest' ? 'the finest buildings' : KINDS[u].name.toLowerCase())).join(', ')}, and room for more</dd>`);
      }
      if (k.beds) rows.push(`<dt>Lives here</dt><dd class="wide">${names(b.residents)} (${b.residents.length} of ${bedsOf(b)})</dd>`);
      if (k.flies && b.kind !== 'stump') rows.push(`<dt>Flies</dt><dd class="wide">Holds ${holds(b, 'flies')}. The town has ${town.flies} of ${capacity(town, 'flies')}</dd>`);
      if (k.uses) {
        rows.push(`<dt>Makes</dt><dd class="wide recipe">${price(town, k.uses)}<em>&rarr;</em><i>${icon(GOODS[k.makes].icon)}${k.yields || 1}</i></dd>`);
        rows.push(`<dt>This batch</dt><dd class="wide">${meter(b.batch ? Math.max(0.03, Math.min(1, b.make)) : 0).replace('low', '').replace('mid', '')}</dd>`);
      }
      if (b.kind !== 'stump') for (const g of Object.keys(GOODS)) {
        const n = g === 'flies' ? 0 : holds(b, g);
        if (n) rows.push(`<dt>${GOODS[g].name}</dt><dd class="wide">Holds ${n}. The town has ${town[g] || 0} of ${capacity(town, g)}</dd>`);
      }
      if (k.ward) {
        const inn = patientsOf(b).map((id) => sim.frogs[id]);
        rows.push(`<dt>Patients</dt><dd class="wide">${inn.length ? inn.map((f) => `${this.link(f)} (${f.ill ? ILLS[f.ill.kind].title.toLowerCase() : 'resting'})`).join(', ') : 'nobody'} (${inn.length} of ${wardOf(b)} beds)</dd>`);
      }
      if (k.brood) {
        const brood = b.brood || [];
        const eggs = brood.filter((e) => !isTadpole(sim, e)).length;
        rows.push(`<dt>In the pond</dt><dd class="wide">${eggs} ${eggs === 1 ? 'egg' : 'eggs'}, ${brood.length - eggs} ${brood.length - eggs === 1 ? 'tadpole' : 'tadpoles'} (room for ${broodOf(b)})</dd>`);
        for (const e of brood.filter((x) => isTadpole(sim, x))) {
          const ps = e.parents.map((id) => sim.frogs[id]).filter(Boolean);
          rows.push(`<dt class="small">${ps.map((p) => `<img class="face" src="${faceIcon(p)}" alt="">`).join('')}</dt><dd class="wide">${meter(e.fed)}</dd>`);
        }
      }
      if (k.plots) {
        const graves = (b.graves || []).map((id) => sim.frogs[id]).filter(Boolean);
        rows.push(`<dt>Graves</dt><dd class="wide">${graves.length} of ${plotCount(b)}${b.past ? `, and ${b.past} from long ago remembered` : ''}</dd>`);
        for (const g of graves) rows.push(`<dd class="whole epitaph">${this.link(g)} Day ${g.dead.day}, aged ${g.dead.age}. ${esc(epitaph(g))}</dd>`);
      }
    }
    const S = stagesOf(b.kind);
    if (S && !b.built) {
      rows.length = 0;
      const n = S.length, now = b.stage || 1;
      rows.push(`<dt>Stages</dt><dd class="wide"><ol class="stages">${S.map((s, i) => {
        const got = b.progress * n >= i + 1 - 1e-6;
        return `<li class="${got ? 'ok' : i < now ? 'on' : ''}">${got ? icon('i-check') : `<i>${i + 1}</i>`}${cap1(s.name)}${i < now && !got ? meter(Math.max(0.03, b.progress * n - i)).replace('low', '').replace('mid', '') : ''}</li>`;
      }).join('')}</ol></dd>`);
      const crew = sim.here.filter((f) => f.site === b.id).length;
      if (!isWaiting(b)) rows.push(`<dt>Builders</dt><dd class="wide">${crew || 'nobody just now'}</dd>`);
    }
    if (b.built && b.kind === 'school') {
      const list = pupilsOf(sim, b);
      rows.push(`<dt>Pupils</dt><dd class="wide">${list.length ? this.links(list, 5) : 'nobody just now'} (room for ${seatsOf(b)})</dd>`);
    }
    let tip = '';
    const winter = seasonOf(town.day) === 'winter';
    if (!b.built && b.ruin) tip = `Wrecked by rabbits. Frogs with no job${k.jobs ? ', and its own workers,' : ''} will rebuild it. Drop a frog here to send it to help.`;
    else if (S && isWaiting(b)) tip = 'The work has stopped until the town hands over the goods for the next stage.';
    else if (S && !b.built) tip = 'Every frog with no job lends a hand, up to twelve at once. Drop a frog here to send it to help.';
    else if (b.kind === 'school' && !teacherOf(sim, b)) tip = 'Drop a grown frog here to be the teacher.';
    else if (b.kind === 'school') tip = 'Froglets come in the daytime. One that finishes school starts every job a level higher.';
    else if (b.kind === 'cafe' && !b.workers.length) tip = 'Drop a frog here to be the cook.';
    else if (!b.built) tip = 'Frogs with no job build it. Drop a frog here to send it to help.';
    else if (k.keeps) tip = !b.workers.length ? 'Drop a frog here to be the pond keeper.' : winter ? 'The ponds are frozen, so the keeper has nothing to skim until spring.' : 'The keeper goes to whichever pond is dirtiest. Tap a pond to see how clean it is.';
    else if (b.kind === 'guard' && b.workers.length < jobs) tip = 'Drop a frog here to make it a guard. Brave frogs fight best.';
    else if (b.kind === 'guard') tip = 'When rabbits come, the guards go for any rabbit near the post. Carry a guard to where it is needed.';
    else if (b.kind === 'tower' && !b.workers.length) tip = 'Drop a frog here to be the lookout.';
    else if (b.kind === 'tower') tip = 'The lookout watches the woods and throws pebbles at rabbits in reach.';
    else if (k.alarm) tip = 'When rabbits come, tap the bell button at the top of the screen.';
    else if (b.kind === 'wall') tip = 'Rabbits take three times as long to gnaw through a wall as a hedge. Diggers still tunnel under it.';
    else if (k.fence) tip = 'Rabbits have to chew through hedges, which slows them down. Diggers tunnel under them, and bruisers barge through.';
    else if (k.ward && !b.workers.length) tip = 'There is no nurse. Drop a healthy frog here to be the nurse; drop a sick one to be treated.';
    else if (k.ward && town.herbs === 0 && patientsOf(b).map((id) => sim.frogs[id]).some((f) => f.ill && ILLS[f.ill.kind].herb)) tip = 'The clinic is out of herbs, so the cure is very slow. A herb garden grows them.';
    else if (k.ward) tip = 'Drop a sick or weak frog here to be treated.';
    else if (k.deco) {
      // Who it is cheering up, and who is enjoying its own touch right now.
      const c = rect(b);
      const here = sim.here.filter((f) => !f.dead && f.state !== 'gone' && f.state !== 'inside' && Math.hypot(f.x - c.mx, f.y - c.my) < (k.reach || 160));
      const n = here.length;
      const busy = b.kind === 'ring' ? here.filter((f) => f.near?.ring === b.id).length : b.kind === 'bench' ? here.filter((f) => f.near?.bench === b.id && f.sit).length : 0;
      const doing = busy ? ` ${busy === 1 ? 'One is' : `${busy} are`} ${b.kind === 'ring' ? 'dancing' : 'sitting by it'}.` : '';
      tip = n ? `Cheering up ${n === 1 ? 'one frog' : `${n} frogs`} nearby.${doing}` : 'No frogs nearby to enjoy it just now.';
    } else if (b.kind === 'well') tip = winter ? 'The ponds are frozen, so the frogs come here to keep their skin damp.' : inDrought(town) ? 'The ponds are low and muddy, so the frogs come here instead.' : 'Frogs come here for a splash when it is closer than the pond.';
    else if (winter && (k.makes === 'flies' || k.makes === 'herbs')) tip = k.makes === 'flies' ? 'No bugs fly in winter. The town lives on what it has stored.' : 'Nothing grows in winter.';
    else if (k.uses && b.workers.length && storeFull(town, b)) tip = `There is no room for more ${GOODS[k.makes].many}. A storehouse holds plenty.`;
    else if (k.uses && b.workers.length && !b.batch && waitingFor(sim, b)) {
      const g = waitingFor(sim, b);
      tip = `Waiting for ${GOODS[g].many}. It always leaves the town ${keeps(sim, g) ? `${keeps(sim, g)} ${GOODS[g].many}` : 'enough'}, so there must be ${k.uses[g] + keeps(sim, g)} in store to start.`;
    } else if (k.jobs && storeFull(town, b)) tip = `The town cannot hold any more ${k.makes}. ${k.makes === 'flies' ? 'Build or improve a larder' : unlocked(town, 'store') ? 'A storehouse holds plenty' : 'Growing the town makes more room'}.`;
    else if (k.jobs && b.workers.length < jobs) tip = 'Drop a frog here to give it a job.';
    else if (k.beds && b.residents.length < bedsOf(b)) tip = 'Frogs with no bed move in at night, or drop one here.';
    else if (k.brood && !b.workers.length && broodCount(b)) tip = 'Nobody is feeding the tadpoles! Drop a frog here to be the minder.';
    else if (k.plots && freePlot(b, sim) < 0) tip = 'The graveyard is full. Build another, or wait: after a season, an old grave makes way for a new one.';
    let extra = '';
    if (b.kind === 'stump' && nextSize(town)) {
      const why = growBlock(this.sim), next = nextSize(town);
      const n = livingFrogs(sim).length, goals = deedsFor(sim, next);
      if (next.frogs) goals.unshift({ name: `Have ${next.frogs} frogs`, now: Math.min(n, next.frogs), want: next.frogs, done: n >= next.frogs });
      extra = `<div class="better"><b>${icon('i-up')}To become a ${next.name.toLowerCase()}</b>
        <ul class="deeds">${goals.map((d) => `<li class="${d.done ? 'ok' : ''}"><i>${d.done ? icon('i-check') : ''}</i><span>${d.name}</span>${d.done || d.want === 1 ? '' : `<em>${d.now}/${d.want}</em>`}</li>`).join('')}</ul>
        <button class="btn wide ${why ? '' : 'go'}" type="button" data-do="grow" ${why ? 'disabled' : ''}>Grow the town<span class="cost">${price(town, sizeCost(next))}</span></button>${why ? `<small>${why}.</small>` : ''}</div>`;
    }
    if (S && isWaiting(b)) {
      const why = stageBlock(sim, b), s = S[b.stage || 1];
      extra = `<div class="better"><b>${icon('i-hammer')}Next: the ${s.name}</b><button class="btn wide ${why ? '' : 'go'}" type="button" data-do="stage" ${why ? 'disabled' : ''}>Hand over the goods<span class="cost">${price(town, s.cost)}</span></button>${why ? `<small>${why}.</small>` : ''}</div>`;
    }
    // Three levels: what the next one brings, and what it costs.
    const U = UPGRADES[b.kind], tier = tierOf(b);
    if (U && b.built) {
      const cost = upgradeCost(b), open = cost && unlocked(town, levelUnlock(tier + 1));
      const why = cost && enlargeBlock(sim, b);
      if (cost) {
        extra = `<div class="better"><b>${icon('i-up')}Level ${tier + 1}</b><span>${U.gains[tier - 1]}, and it is harder to knock down.</span>`
          + (open ? `<button class="btn wide ${why ? '' : 'go'}" type="button" data-do="enlarge" ${why ? 'disabled' : ''}>Improve<span class="cost">${price(town, cost)}</span></button>${why ? `<small>${why}.</small>` : ''}` : `<small>${why}.</small>`) + '</div>';
      }
    }
    if (b.kind === 'stump' && !tip) tip = nextSize(town) ? '' : 'The capital of the whole valley. No town has ever been bigger.';
    const back = costWords(refundOf(b)) || 'nothing';
    const remove = b.kind === 'stump' ? '' : `<button class="btn wide ${this.confirm === 'remove' ? 'warn' : ''}" type="button" data-do="remove">${this.confirm === 'remove' ? 'Really remove it?' : `Remove (gives back ${back})`}</button>`;
    const title = nameOf(b), stars = U && b.built ? `<span class="tier" title="Level ${tier}">${[1, 2, 3].map((n) => icon('i-star', n <= tier ? '' : 'off')).join('')}</span>` : '';
    const list = b.kind === 'stump' ? `<h3>How the town is doing</h3><ul class="checkup">${checkup(sim).sort((a, b) => a.ok - b.ok).map((c) => `<li class="${c.ok ? 'ok' : 'short'}"><i>${c.ok ? icon('i-check') : '!'}</i><div><b>${c.name}</b> ${c.text}</div></li>`).join('')}</ul>` : '';
    const about = tier > 1 && U.gains[tier - 2] && (b.kind === 'house' || b.kind === 'cottage' || b.kind === 'larder') ? `${U.gains[tier - 2]}.` : k.about;
    return `${this.head(title, stars)}<p class="sub">${about}</p><dl class="rows">${rows.join('')}</dl>${tip ? `<p>${tip}</p>` : ''}${extra}${list}${remove}`;
  }

  // A pond: how clean its water is, who is in it, and who keeps it.
  pondCard(id) {
    const sim = this.sim, town = sim.town, m = murkOf(town, id), frozen = sim.world.frozen;
    const inIt = sim.here.filter((f) => !f.dead && f.state === 'swim' && f.pond && f.pond.id === id);
    const keepers = town.buildings.filter((b) => b.kind === 'hut').flatMap((b) => b.workers).map((k) => sim.frogs[k]);
    const tip = frozen ? 'Frozen over until spring. Frogs can walk on it.'
      : m >= MURKY ? `Frogs that swim here can catch pond rot. ${keepers.length ? 'More pond keepers will clear it sooner, and so will rain.' : unlocked(town, 'hut') ? 'Build a pond hut and drop a frog on it to clean the water.' : 'Rain and time will clear it.'}`
        : m >= 0.12 ? 'Frogs dirty the water as they swim. It clears by itself if there are not too many of them.' : 'Lovely clean water. Toss a frog in!';
    return `${this.head(pondName(id))}<dl class="rows">
      <dt>Water</dt><dd class="wide"><b class="murk ${m >= MURKY ? 'bad' : ''}">${murkWord(m)}</b></dd>
      <dt></dt><dd class="wide">${meter(1 - m)}</dd>
      <dt>Swimming</dt><dd class="wide">${inIt.length ? this.links(inIt, 5) : 'nobody just now'}</dd>${unlocked(town, 'hut') ? `
      <dt>Keepers</dt><dd class="wide">${keepers.length ? this.links(keepers, 4) : 'nobody yet'}</dd>` : ''}
    </dl><p>${tip}</p>`;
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
    set('raid', this.raidLine(), (v) => {
      const el = $('raid');
      el.hidden = !v;
      if (v) el.querySelector('span').textContent = v;
    });
    const raid = this.sim.raid;
    const bell = raid && hasBell(this.sim) && (raid.warned || raid.stage === 'on') ? (raid.bell ? 'Stop the bell' : 'Ring the bell') : '';
    set('bell', bell, (v) => {
      const b = $('bell-btn');
      b.hidden = !v;
      b.querySelector('b').textContent = v;
      b.classList.toggle('on', v === 'Stop the bell');
    });
    // Messages start below the banner, however many lines it has.
    set('raidH', `${this.raidLine()}|${bell}`, () => $('toasts').style.setProperty('--raid', `${$('raid').offsetHeight || 40}px`));
    set('speed', speed, (v) => { for (const b of document.querySelectorAll('#speed button')) b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v)); });
  }

  // The banner while a raid is coming or under way.
  raidLine() {
    const sim = this.sim, raid = sim.raid, town = sim.town;
    if (!raid || (!raid.warned && raid.stage !== 'on')) return '';
    if (raid.stage === 'on') {
      const n = sim.rabbits.filter((r) => active(r) && !r.leaving).length;
      return n ? `Rabbit raid! ${n} ${n === 1 ? 'rabbit' : 'rabbits'} in town` : 'The rabbits are running off';
    }
    const when = town.day === raid.day ? 'this evening' : 'tomorrow evening';
    if (raid.told) {
      const kinds = {};
      for (const k of raid.kinds) kinds[k] = (kinds[k] || 0) + 1;
      const list = Object.entries(kinds).map(([k, n]) => `${n} ${RABBITS[k].name.toLowerCase()}${n > 1 ? 's' : ''}`).join(', ');
      return `Lookout: ${list} from ${raidFrom(sim, raid)}, ${when}`;
    }
    return `Thumping in the woods. Rabbits will raid ${when}`;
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
    $('place-name').textContent = `${k.name} · ${costWords(costOf(plan.kind))}`;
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
    const comes = (kind) => SIZES[sizeFor(kind)].name.toLowerCase();
    if (!has('farm', false)) return 'Tap the hammer and build a bug farm';
    if (!has('farm')) return 'Frogs with no job are building it';
    if (!staffed('farm')) return 'Drop a frog on the bug farm to give it a job';
    if (!has('reeds', false)) return 'Now build a reed bed, for more reeds';
    if (has('reeds') && !staffed('reeds')) return 'Drop a frog on the reed bed';
    const beds = bedCount(town) + town.buildings.filter((b) => b.kind === 'house' && !b.built).length * 2;
    const need = sim.here.filter((f) => !f.dead && grown(f)).length - beds;
    // A plan that nobody is building, because every frog has a job.
    const stalled = town.buildings.find((b) => !b.built && !isWaiting(b) && b.kind !== 'stump' && !sim.here.some((f) => f.site === b.id || (!f.dead && grown(f) && f.job === null && !f.ill)));
    if (stalled) return `Nobody is building the ${KINDS[stalled.kind].name.toLowerCase()}: drop a frog on it to help`;
    const reedRoom = town.buildings.some((b) => b.kind === 'reeds' && b.built && b.workers.length < KINDS.reeds.jobs);
    if (need > 0 && town.reeds < KINDS.house.cost) return `${need === 1 ? 'One frog has' : `${need} frogs have`} no bed, and a house needs ${KINDS.house.cost} reeds. ${reedRoom ? 'Put more frogs on the reed bed' : 'Wait for the reed cutters'}`;
    if (need > 0) return need === 1 ? 'One frog has no bed: build a house' : `${need} frogs have no bed: build houses`;
    const living = sim.here.filter((f) => !f.dead);
    const winter = seasonOf(town.day) === 'winter';
    const raid = sim.raid;
    if (raid && raid.stage === 'on') {
      if (hasBell(sim) && !raid.bell) return 'Rabbits! Ring the bell to hide the frogs';
      if (sim.rabbits.some((r) => active(r) && !r.leaving)) return 'Swipe across a rabbit to flick it away. Tap one to stun it';
    }
    if (raid && raid.warned && raid.stage === 'coming') {
      const guards = town.buildings.some((b) => b.kind === 'guard');
      if (!can('guard')) return 'Rabbits are coming! Swipe across them to flick them away';
      if (!guards) return 'Rabbits are coming! Build a guard post, hedges or snares';
      if (has('guard') && !staffed('guard')) return 'Rabbits are coming! Drop frogs on the guard post';
      if (!has('bell', false)) return 'Rabbits are coming. An alarm bell lets you hide the frogs';
    }
    const ruin = town.buildings.find((b) => b.ruin && !b.built);
    if (ruin && !raid) return `Rabbits wrecked the ${KINDS[ruin.kind].name.toLowerCase()}. Drop frogs on it to rebuild`;
    if (sim.rabbits.some((r) => r.state === 'dead') && !raid && !staffed('graveyard')) return 'Flick dead rabbits out of town, or an undertaker will drag them off';
    if (mealsIn(town) === 0 && sim.here.some((f) => f.food < 0.3 && !asleep(f))) {
      if (winter) return 'The stores are empty, and nothing flies until spring. Frogs are living on scraps';
      const room = town.buildings.some((b) => b.kind === 'farm' && b.built && b.workers.length < KINDS.farm.jobs);
      if (room) return 'The frogs are hungry: put more of them on the bug farm';
      if (!town.buildings.some((b) => b.kind === 'farm' && !b.built)) return 'The frogs are hungry, and the farms are full: build another bug farm';
    }
    const leaving = living.find((f) => f.away);
    if (leaving) return `${leaving.name} is leaving! Cheer it up, quick: food, a bed, a friend`;
    const poorly = living.filter((f) => needsCare(f) && f.ward === null);
    if (poorly.length) {
      if (!has('clinic', false) && !can('clinic')) return `${poorly[0].name} is poorly. Food, rest and a damp skin help. A ${comes('clinic')} can build a clinic`;
      if (!has('clinic', false)) return `${poorly[0].name} is poorly. Build a clinic`;
      if (has('clinic') && !staffed('clinic')) return 'Drop a healthy frog on the clinic to be the nurse';
      if (has('clinic') && poorly.some((f) => f.ill && f.ill.kind !== 'sniffles')) return `Drop ${poorly.find((f) => f.ill && f.ill.kind !== 'sniffles').name} on the clinic to be treated`;
    }
    if (has('clinic') && town.herbs === 0 && !has('herbs', false)) return 'The clinic needs herbs: build a herb garden';
    if (has('herbs') && !staffed('herbs') && !winter) return 'Drop a frog on the herb garden';
    // What a growing town is short of, the most pressing first: the stump's card has the whole list.
    if (!winter && can('hut')) {
      const water = checkup(sim).find((c) => c.id === 'water');
      if (water && !water.ok) return water.text;
    }
    if ((inDrought(town) || winter) && !has('well', false) && can('well')) return winter ? 'The ponds are frozen: build a well for water' : 'The ponds are drying up: build a well';
    if (!has('larder', false)) return 'Build a larder so flies stop spoiling';
    const toWinter = daysToWinter(town.day);
    if (!winter && toWinter <= 7 && mealsIn(town) < living.length * 5) {
      if (capacity(town, 'flies') < living.length * 5) return `Winter in ${toWinter} ${toWinter === 1 ? 'day' : 'days'}, and no bugs fly then. Build more larders`;
      const room = town.buildings.some((b) => b.kind === 'farm' && b.built && b.workers.length < KINDS.farm.jobs);
      return `Winter in ${toWinter} ${toWinter === 1 ? 'day' : 'days'}. Fill the larders: ${room ? 'put more frogs on the bug farms' : 'build another bug farm'}`;
    }
    if (winter && living.some((f) => grown(f) && f.home === null && f.nest === null)) return 'Frogs sleeping out will freeze: build houses';
    const bodies = sim.here.filter((f) => f.state === 'dead').length;
    if (bodies && !has('graveyard', false)) return 'Someone has died. Build a graveyard to lay them to rest';
    if (bodies && has('graveyard') && !staffed('graveyard')) return 'Drop a frog on the graveyard to be the undertaker, or carry the body there';
    if (town.buildings.some((b) => b.kind === 'nursery' && b.built && broodCount(b) && !b.workers.length)) return 'Drop a frog on the nursery pond to feed the tadpoles';
    if (sim.here.some((f) => !f.dead && f.partner !== null) && !has('nursery', false)) return 'A couple wants a family: build a nursery pond';
    // Frogs with nothing to do: food first, then reeds.
    const idle = living.find((f) => grown(f) && f.job === null && !f.ill && f.ward === null && f.state !== 'inside');
    if (idle) {
      const open = ['farm', 'reeds'].find((k) => town.buildings.some((b) => b.kind === k && b.built && b.workers.length < jobsOf(b)));
      if (open) return `${idle.name} has nothing to do: drop it on the ${KINDS[open].name.toLowerCase()}`;
    }
    const short = town.day > 12 && checkup(sim).find((c) => !c.ok);
    if (short) return short.text;
    // Growing the town.
    const P = sim.progress;
    if (P.collapsed) return 'The town has fallen quiet. Wait, and new frogs will wander in';
    const next = nextSize(town);
    if (next && !growBlock(sim)) return `The town can grow! Tap the stump to make it a ${next.name.toLowerCase()}`;
    // The first goals, taught by doing.
    if (!P.milestones.couple && sim.time > 150) return 'Set one frog down beside another to introduce them. Happy frogs fall in love';
    if (!P.milestones.eggs && has('nursery') && sim.here.some((f) => !f.dead && f.partner !== null)) return 'Happy, well-fed couples lay eggs in the nursery pond';
    const wait = town.buildings.find((b) => isWaiting(b) && !stageBlock(sim, b));
    if (wait) return `The ${KINDS[wait.kind].name.toLowerCase()} is ready for its next stage: tap it`;
    const n = livingFrogs(sim).length;
    if (next && n < next.frogs && next.frogs - n <= 3) return `${next.frogs - n} more ${next.frogs - n === 1 ? 'frog' : 'frogs'} and the ${SIZES[town.size].name.toLowerCase()} can grow into a ${next.name.toLowerCase()}`;
    if (next && n >= next.frogs && !deedsFor(sim, next).some((d) => !d.done)) return `Save up ${costWords(sizeCost(next))} to grow into a ${next.name.toLowerCase()}`;
    // Goods made from goods, and better buildings.
    if (can('ropewalk') && !has('ropewalk', false) && town.reeds >= costOf('ropewalk').reeds) return 'Build a rope walk: with rope, buildings can be improved';
    const bench = town.buildings.find((b) => KINDS[b.kind].uses && b.built && !b.workers.length);
    if (bench && living.length > 18) return `Nobody is working at the ${KINDS[bench.kind].name.toLowerCase()}: drop a frog on it`;
    if (!town.buildings.some((b) => tierOf(b) > 1)) {
      const b = town.buildings.find((x) => x.built && UPGRADES[x.kind] && !enlargeBlock(sim, x));
      if (b) return `The ${KINDS[b.kind].name.toLowerCase()} can be improved: tap it`;
    }
    if (can('store') && !has('store', false) && town.reeds >= capacity(town, 'reeds') && canPay(town, costOf('store'))) return 'There is no room for more reeds: build a storehouse';
    if (!winter && toWinter <= 8 && can('kitchen') && !has('kitchen', false) && canPay(town, costOf('kitchen'))) return 'Pies never go off: build a pie kitchen before winter';
    // The rest of the valley.
    const V = sim.valley, ways = trails(sim);
    if (V.opening && !sim.here.some((f) => (f.act || f.errand)?.type === 'clear') && dayFrac(town) > 0.1 && dayFrac(town) < 0.6) return `Drop frogs at the ${AREAS[V.opening].side} signpost to clear the way`;
    const ready = ways.find((id) => !openBlock(sim, id));
    if (ready) return `The way into ${AREAS[ready].name} can be opened. Tap the map`;
    if (!winter && n >= 9 && !V.trips.length && ways.length && !V.opening && ways.some((id) => !V.seen[id])) {
      const to = ways.find((id) => !V.seen[id]);
      return `What lies ${AREAS[to].side}? Drop a grown frog at the signpost to explore`;
    }
    const seen = ways.find((id) => V.seen[id]);
    if (seen && !V.opening && !V.open.length && capacity(town, 'reeds') >= priceOf(sim).reeds) return `Save up ${priceOf(sim).reeds} reeds and ${priceOf(sim).flies} flies to open ${AREAS[seen].name}`;
    if (sprawls(sim)) {
      const short = neighbourhoods(sim).find((q) => q.needs);
      if (short) return `${short.name}: ${short.needs[0].toLowerCase()}${short.needs.slice(1)}`;
    }
    // Reeds to spare and nothing pretty yet: decorations cheer the frogs up.
    if (town.size >= 1 && town.reeds >= 25 && !town.buildings.some((b) => KINDS[b.kind].deco)) return 'Reeds to spare? Decorations in the build menu cheer the frogs up';
    // Then whatever comes next in the town's own story.
    const free = ['school', 'windmill', 'lighthouse', 'fountain', 'band', 'cafe', 'board'].find((k) => can(k) && !has(k, false) && canPay(town, costOf(k)));
    if (free) return `Build a ${KINDS[free].name.toLowerCase()}`;
    const deed = next?.deeds && deedsFor(sim, next).find((d) => !d.done);
    if (deed) return `To become a ${next.name.toLowerCase()}: ${deed.name[0].toLowerCase()}${deed.name.slice(1)}`;
    return null;
  }
}
