// The buttons, counters and cards drawn over the game. This reads the simulation
// and asks `act` (in main.js) to change things; it holds no game rules of its own.
import { KINDS, BUILDABLE, capacity, bedCount, dayFrac, NIGHT_AT, buildingById } from './town.js';
import { moodWord, skillLevel, asleep } from './life.js';
import { TRAITS, friendsOf, socialWords } from './social.js';
import { named, faceIcon } from './faces.js';
import {
  ageOf, grown, STAGE_WORDS, kidsOf, siblingsOf, epitaph, broodCount, isTadpole, plotCount, townSize, RARE,
} from './lives.js';

const $ = (id) => document.getElementById(id);
const icon = (name, cls = '') => `<svg class="${cls}"><use href="#${name}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function meter(v) {
  const pct = Math.round(Math.max(0, Math.min(1, v)) * 100);
  return `<i class="meter ${v < 0.25 ? 'low' : v < 0.5 ? 'mid' : ''}"><b style="width:${pct}%"></b></i>`;
}

// What a frog is up to, in a few words.
export function doing(sim, f) {
  const at = (id) => { const b = buildingById(sim.town, id); return b ? KINDS[b.kind] : null; };
  if (f.dead) return f.state === 'gone' ? 'Resting in the graveyard' : f.carrier !== null ? 'Being carried to the graveyard' : 'Lying where it fell';
  if (f.carrying !== null) return 'Carrying the departed to the graveyard';
  switch (f.state) {
    case 'inside': return 'Asleep at home';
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
      if (f.act.type === 'build') return 'Building';
      if (f.act.type === 'lay') return 'Laying eggs';
      if (f.act.type === 'mourn') return 'Standing by a grave';
      if (at(f.act.b)?.job === 'Nursery minder') return 'Feeding the tadpoles';
      if (at(f.act.b)?.job === 'Undertaker') return 'Tending the graves';
      return at(f.act.b)?.makes === 'flies' ? 'Catching bugs' : 'Cutting reeds';
    default:
  }
  if (f.errand) {
    if (f.errand.type === 'social') return socialWords(sim, f);
    return {
      eat: 'Off to eat', work: 'Off to work', build: 'Off to help build', bed: 'Off to bed', rough: 'Looking for somewhere to sleep',
      lay: 'Off to the nursery pond to lay eggs', mourn: 'Off to visit a grave', fetch: 'Off to fetch the departed',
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

    $('build-btn').addEventListener('click', () => (this.open?.type === 'build' ? this.close() : this.show({ type: 'build' })));
    $('menu-btn').addEventListener('click', () => (this.open?.type === 'menu' ? this.close() : this.show({ type: 'menu' })));
    for (const b of document.querySelectorAll('#speed button')) b.addEventListener('click', () => act.speed(Number(b.dataset.speed)));
    $('place-ok').addEventListener('click', () => act.placeOk());
    $('place-no').addEventListener('click', () => act.placeCancel());
    this.sheet.addEventListener('click', (e) => {
      const el = e.target.closest('[data-do]');
      if (el) this.press(el.dataset.do, el.dataset.arg);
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
      case 'quit': this.act.quitJob(o.id); break;
      case 'find': this.act.find(o.id); break;
      case 'remove': if (sure('remove')) { this.act.remove(o.id); this.close(); } break;
      case 'sound': this.act.sound(); break;
      case 'new': if (sure('new')) this.act.newTown(); break;
      case 'frog': this.show({ type: 'frog', id: Number(arg) }); this.act.choose?.(Number(arg)); return;
      case 'building': this.show({ type: 'building', id: Number(arg) }); return;
      case 'chronicle': this.show({ type: 'chronicle' }); return;
      case 'back': this.show({ type: 'menu' }); return;
      default:
    }
    this.refresh();
  }

  show(what) {
    this.open = what;
    this.confirm = null;
    this.html = '';
    this.sheet.hidden = false;
    // Restart the slide-up.
    this.sheet.style.animation = 'none';
    void this.sheet.offsetWidth;
    this.sheet.style.animation = '';
    document.body.classList.add('sheet');
    this.refresh();
    this.act.opened?.(what);
  }

  close() {
    if (!this.open) return;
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
    else if (o.type === 'menu') html = this.menu();
    else if (o.type === 'chronicle') html = this.chronicle();
    else if (o.type === 'frog') html = this.frogCard(this.sim.frogs[o.id]);
    else if (o.type === 'building') {
      const b = buildingById(this.sim.town, o.id);
      if (!b) { this.close(); return; }
      html = this.buildingCard(b);
    }
    if (html !== this.html) { this.sheet.innerHTML = html; this.html = html; }
  }

  head(title, extra = '', face = null) {
    const pic = face ? `<img class="face big" src="${faceIcon(face)}" alt="">` : '';
    return `<header><h2>${pic}${esc(title)}</h2>${extra}<button class="round" type="button" data-do="close" aria-label="Close">${icon('i-close')}</button></header>`;
  }

  buildMenu() {
    const town = this.sim.town;
    const cards = BUILDABLE.map((kind) => {
      const k = KINDS[kind];
      const poor = town.reeds < k.cost;
      return `<button class="card ${poor ? 'poor' : ''}" type="button" data-do="pick" data-arg="${kind}">
        ${icon(`b-${kind}`, 'pic')}<b>${k.name}</b><span class="cost">${icon('i-reed')}${k.cost}</span><small>${k.about}</small></button>`;
    }).join('');
    return `${this.head('Build')}<div class="cards">${cards}</div>`;
  }

  menu() {
    const muted = this.act.isMuted();
    return `${this.head('Froggy Village')}
      <p>Your town is saved on this phone as you play. Nothing happens while the game is closed.</p>
      <button class="btn wide" type="button" data-do="chronicle">The town chronicle</button>
      <button class="btn wide" type="button" data-do="sound">Sound: ${muted ? 'off' : 'on'}</button>
      <button class="btn wide ${this.confirm === 'new' ? 'warn' : ''}" type="button" data-do="new">${this.confirm === 'new' ? 'Really start again? This town will be lost' : 'Start a new town'}</button>`;
  }

  // A frog's name and face that opens its card when tapped.
  link(f) {
    return `<button class="who-btn" type="button" data-do="frog" data-arg="${f.id}">${named(f, esc)}</button>`;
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
    const freeBed = town.buildings.some((b) => b.built && KINDS[b.kind].beds && b.residents.length < KINDS[b.kind].beds);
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
    return `${this.head(f.name, `<button class="round" type="button" data-do="rename" aria-label="Rename">${icon('i-pencil')}</button>`, f)}
      <p class="sub">${STAGE_WORDS[f.stage] || 'Adult'}, ${age} ${age === 1 ? 'day' : 'days'} old.${rare} ${withFace(esc(doing(sim, f)), other)}.</p>
      <dl class="rows">
        <dt>Job</dt><dd ${job ? '' : 'class="wide"'}>${jobText}</dd>${job ? '<dd><button class="btn" type="button" data-do="quit">Leave job</button></dd>' : ''}
        <dt>Home</dt><dd class="wide">${homeText}</dd>
        <dt>Food</dt><dd class="wide">${meter(f.food)}</dd>
        <dt>Rest</dt><dd class="wide">${meter(f.rest)}</dd>
        <dt>Mood</dt><dd>${meter(f.mood)}</dd><dd>${moodWord(f)}</dd>
        <dt>Nature</dt><dd class="wide">${(f.traits || []).map((t) => TRAITS[t]).join(', ') || 'Easy-going'}</dd>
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
    const how = f.dead.cause === 'hunger' ? 'Starved' : 'Died of old age';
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

  // Everything that has happened to the town, newest first.
  chronicle() {
    const sim = this.sim;
    let day = null, html = '';
    for (const c of [...sim.chronicle].reverse().slice(0, 150)) {
      if (c.day !== day) { day = c.day; html += `<h3>Day ${day}</h3>`; }
      const text = esc(c.text).replace(/\{(\d+)\}/g, (_, i) => { const f = sim.frogs[c.ids[i]]; return f ? this.link(f) : '?'; });
      html += `<p class="event ${c.kind}">${text}</p>`;
    }
    const living = sim.frogs.filter((f) => !f.dead);
    const gens = living.length ? Math.max(...living.map((f) => f.gen || 1)) : 0;
    return `${this.head('Town chronicle', '<button class="round" type="button" data-do="back" aria-label="Back">&lsaquo;</button>')}
      <p class="sub">${living.length} frogs living, ${sim.frogs.length - living.length} departed. Generation ${gens} is the youngest.</p>
      <div class="chron">${html || '<p>Nothing has happened yet.</p>'}</div>`;
  }

  buildingCard(b) {
    const sim = this.sim, town = sim.town, k = KINDS[b.kind];
    const names = (ids) => (ids.length ? ids.map((id) => named(sim.frogs[id], esc)).join(', ') : 'nobody yet');
    const rows = [];
    if (!b.built) {
      rows.push(`<dt>Building</dt><dd class="wide">${meter(Math.max(0.02, b.progress)).replace('low', '').replace('mid', '')}</dd>`);
    } else {
      if (k.jobs) rows.push(`<dt>Workers</dt><dd class="wide">${names(b.workers)} (${b.workers.length} of ${k.jobs})</dd>`);
      if (k.beds) rows.push(`<dt>Lives here</dt><dd class="wide">${names(b.residents)} (${b.residents.length} of ${k.beds})</dd>`);
      if (k.flies) rows.push(`<dt>Flies</dt><dd class="wide">Holds ${k.flies}. The town has ${town.flies} of ${capacity(town, 'flies')}</dd>`);
      if (k.reeds) rows.push(`<dt>Reeds</dt><dd class="wide">Holds ${k.reeds}. The town has ${town.reeds} of ${capacity(town, 'reeds')}</dd>`);
      if (k.brood) {
        const brood = b.brood || [];
        const eggs = brood.filter((e) => !isTadpole(sim, e)).length;
        rows.push(`<dt>In the pond</dt><dd class="wide">${eggs} ${eggs === 1 ? 'egg' : 'eggs'}, ${brood.length - eggs} ${brood.length - eggs === 1 ? 'tadpole' : 'tadpoles'} (room for ${k.brood})</dd>`);
        for (const e of brood.filter((x) => isTadpole(sim, x))) {
          const ps = e.parents.map((id) => sim.frogs[id]).filter(Boolean);
          rows.push(`<dt class="small">${ps.map((p) => `<img class="face" src="${faceIcon(p)}" alt="">`).join('')}</dt><dd class="wide">${meter(e.fed)}</dd>`);
        }
      }
      if (k.plots) {
        const graves = (b.graves || []).map((id) => sim.frogs[id]).filter(Boolean);
        rows.push(`<dt>Graves</dt><dd class="wide">${graves.length} of ${plotCount(b)}</dd>`);
        for (const g of graves) rows.push(`<dt class="small">${this.link(g)}</dt><dd class="wide epitaph">Day ${g.dead.day}, aged ${g.dead.age}. ${esc(epitaph(g))}</dd>`);
      }
    }
    let tip = '';
    if (!b.built) tip = 'Frogs with no job build it. Drop a frog here to send it to help.';
    else if (k.jobs && b.stalled) tip = `The town cannot hold any more ${k.makes}.`;
    else if (k.jobs && b.workers.length < k.jobs) tip = 'Drop a frog here to give it a job.';
    else if (k.beds && b.residents.length < k.beds) tip = 'Frogs with no bed move in at night, or drop one here.';
    else if (k.brood && !b.workers.length && broodCount(b)) tip = 'Nobody is feeding the tadpoles! Drop a frog here to be the minder.';
    else if (k.plots && (b.graves || []).length >= plotCount(b)) tip = 'The graveyard is full. Build another.';
    const remove = b.kind === 'stump' ? '' : `<button class="btn wide ${this.confirm === 'remove' ? 'warn' : ''}" type="button" data-do="remove">${this.confirm === 'remove' ? 'Really remove it?' : `Remove (gives back ${b.built ? Math.floor(k.cost / 2) : k.cost} reeds)`}</button>`;
    return `${this.head(k.name)}<p class="sub">${k.about}</p><dl class="rows">${rows.join('')}</dl>${tip ? `<p>${tip}</p>` : ''}${remove}`;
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
    set('day', town.day, (v) => { $('day').textContent = `Day ${v}`; });
    const frac = dayFrac(town);
    set('night', frac >= NIGHT_AT, (v) => { $('dial').innerHTML = `<use href="#${v ? 'i-moon' : 'i-sun'}"/>`; });
    set('frac', Math.round(frac * 100), (v) => { $('daybar').firstElementChild.style.left = `${v}%`; });
    set('speed', speed, (v) => { for (const b of document.querySelectorAll('#speed button')) b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v)); });
  }

  // `frogs` are frogs named in the text, in order: each name gets its face in front.
  toast(text, frogs = []) {
    const box = $('toasts');
    // The same news twice in a row is only shown once.
    if (box.lastElementChild && box.lastElementChild.dataset.text === text) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.dataset.text = text;
    let html = '', from = 0;
    for (const f of frogs) {
      const at = text.indexOf(f.name, from);
      if (at < 0) continue;
      html += esc(text.slice(from, at)) + named(f, esc);
      from = at + f.name.length;
    }
    el.innerHTML = html + esc(text.slice(from));
    box.append(el);
    while (box.children.length > 2) box.firstElementChild.remove();
    setTimeout(() => el.remove(), 3100);
  }

  // The bar at the bottom while a building is being placed.
  placing(plan) {
    const bar = $('placebar');
    document.body.classList.toggle('placing', !!plan);
    bar.hidden = !plan;
    if (!plan) return;
    const k = KINDS[plan.kind];
    const key = `${plan.kind}|${plan.ok}|${plan.why}`;
    if (this.last.place === key) return;
    this.last.place = key;
    $('place-name').textContent = `${k.name} · ${k.cost} reeds`;
    const why = $('place-why');
    why.textContent = plan.ok ? 'Drag it into place, then tap the tick' : plan.why;
    why.classList.toggle('bad', !plan.ok);
    $('place-ok').disabled = !plan.ok;
  }

  // What the player should try next, as one line. Null when the camp is doing fine.
  advice() {
    const sim = this.sim, town = sim.town;
    const has = (kind, built = true) => town.buildings.some((b) => b.kind === kind && (!built || b.built));
    const staffed = (kind) => town.buildings.some((b) => b.kind === kind && b.built && b.workers.length > 0);
    if (!has('farm', false)) return 'Tap the hammer and build a bug farm';
    if (!has('farm')) return 'Frogs with no job are building it';
    if (!staffed('farm')) return 'Drop a frog on the bug farm to give it a job';
    if (!has('reeds', false)) return 'Now build a reed bed, for more reeds';
    if (has('reeds') && !staffed('reeds')) return 'Drop a frog on the reed bed';
    const beds = bedCount(town) + town.buildings.filter((b) => b.kind === 'house' && !b.built).length * 2;
    const need = sim.frogs.filter((f) => !f.dead && grown(f)).length - beds;
    if (need > 0) return need === 1 ? 'One frog has no bed: build a house' : `${need} frogs have no bed: build houses`;
    if (!has('larder', false)) return 'Build a larder so flies stop spoiling';
    if (town.flies === 0 && sim.frogs.some((f) => f.food < 0.3 && !asleep(f))) return 'The frogs are hungry: put more of them on the bug farm';
    const bodies = sim.frogs.filter((f) => f.state === 'dead').length;
    if (bodies && !has('graveyard', false)) return 'Someone has died. Build a graveyard to lay them to rest';
    if (bodies && has('graveyard') && !staffed('graveyard')) return 'Drop a frog on the graveyard to be the undertaker, or carry the body there';
    if (town.buildings.some((b) => b.kind === 'nursery' && b.built && broodCount(b) && !b.workers.length)) return 'Drop a frog on the nursery pond to feed the tadpoles';
    if (sim.frogs.some((f) => !f.dead && f.partner !== null) && !has('nursery', false)) return 'A couple wants a family: build a nursery pond';
    return null;
  }
}
