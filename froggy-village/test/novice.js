// A stand-in for a brand-new player, for the balance pass: it knows nothing about the game
// and only does what the hint line at the bottom of the screen tells it to, a few seconds
// after reading it, like someone who has never played before.
import { UI } from '../js/ui.js';
import { KINDS, COLS, ROWS, canPlace, unlocked } from '../js/town.js';
import { grown } from '../js/lives.js';
import { active } from '../js/rabbits.js';

const hint = (sim) => UI.prototype.advice.call({ sim }) || '';

// Words in a hint, and the building they mean.
const NAMES = [
  [/bug farm/, 'farm'], [/reed bed/, 'reeds'], [/house/, 'house'], [/larder/, 'larder'], [/nursery/, 'nursery'],
  [/graveyard/, 'graveyard'], [/well/, 'well'], [/herb garden/, 'herbs'], [/clinic/, 'clinic'], [/guard post/, 'guard'],
  [/bell/, 'bell'], [/watchtower/, 'tower'], [/snare/, 'snare'], [/hedge/, 'hedge'],
];
const kindIn = (text) => (NAMES.find(([re]) => re.test(text)) || [])[1] || null;

// Somewhere free, as near the stump as it can, the way a new player builds.
function spot(sim, kind) {
  const stump = sim.town.buildings.find((b) => b.kind === 'stump');
  let best = null, bestD = Infinity;
  for (let cy = 1; cy < ROWS - 2; cy++) {
    for (let cx = 1; cx < COLS - 2; cx++) {
      if (!canPlace(sim.town, sim.world, kind, cx, cy).ok) continue;
      const k = KINDS[kind];
      const clash = sim.town.buildings.some((b) => {
        const o = KINDS[b.kind];
        return cx < b.cx + o.w + 1 && cx + k.w + 1 > b.cx && cy < b.cy + o.h + 1 && cy + k.h + 1 > b.cy;
      });
      if (clash) continue;
      const d = Math.hypot(cx - stump.cx, cy - stump.cy);
      if (d < bestD) { best = { cx, cy }; bestD = d; }
    }
  }
  return best;
}

function build(sim, kind) {
  if (!kind || !unlocked(sim.town, kind) || sim.town.reeds < KINDS[kind].cost) return false;
  const at = spot(sim, kind);
  return !!(at && sim.place(kind, at.cx, at.cy));
}

const free = (f) => !f.dead && grown(f) && !f.ill && f.ward === null && !['inside', 'held', 'air', 'dead', 'gone'].includes(f.state);

// A frog to pick up: one with nothing to do if there is one.
function anyFrog(sim, b) {
  const fs = sim.frogs.filter(free).filter((f) => f.job !== b.id);
  return fs.find((f) => f.job === null) || fs.find((f) => !['guard', 'farm'].includes(sim.town.buildings.find((x) => x.id === f.job)?.kind)) || null;
}

function drop(sim, kind) {
  const b = sim.town.buildings.find((x) => x.kind === kind && x.built && x.workers.length < (KINDS[kind].jobs || 0))
    || sim.town.buildings.find((x) => x.kind === kind && x.built);
  const f = b && anyFrog(sim, b);
  if (f) sim.useBuilding(f, b);
  return !!f;
}

export function makeNovice() {
  let read = '', wait = 0, tries = 0;
  const log = [];
  return {
    log,
    // Called every second of game time.
    step(sim) {
      const text = hint(sim);
      // Rabbits are the one thing it reacts to straight away.
      if (/Swipe across a rabbit/.test(text)) {
        const r = sim.rabbits.find((x) => active(x) && !x.leaving);
        if (r && (tries++ % 2 === 0)) sim.flickRabbit(r.id, 600, 0);
      }
      if (text !== read) { read = text; wait = 4; return; }
      if ((wait -= 1) > 0 || !text) return;
      wait = 6;
      let did = false;
      if (/Ring the bell/.test(text)) did = sim.ringBell(true);
      else if (/Tap the stump/.test(text)) did = sim.growTown();
      else if (/Nobody is building/.test(text)) {
        const site = sim.town.buildings.find((b) => !b.built && b.kind === kindIn(text));
        const f = site && anyFrog(sim, site);
        if (f) did = sim.useBuilding(f, site, true) !== false;
      }
      else if (/Drop (a|a healthy) frog on|put more (of them|frogs) on|Drop frogs on the|drop it on the/i.test(text)) did = drop(sim, kindIn(text));
      else if (/Drop (\w+) on the clinic to be treated/.test(text)) {
        const name = text.match(/Drop (\w+) on/)[1];
        const f = sim.frogs.find((x) => !x.dead && x.name === name);
        const c = sim.town.buildings.find((b) => b.kind === 'clinic' && b.built);
        if (f && c) did = sim.useBuilding(f, c) !== false;
      } else if (/wrecked the (.*)\. Drop frogs/.test(text)) {
        const ruin = sim.town.buildings.find((b) => !b.built && b.kind === kindIn(text.replace(/^Rabbits /, '')));
        const f = ruin && anyFrog(sim, ruin);
        if (f) did = sim.useBuilding(f, ruin, true) !== false;
      }
      else if (/Build|build/.test(text)) did = build(sim, kindIn(text));
      if (did) log.push(`day ${sim.town.day}: ${text}`);
    },
  };
}
