// Upgrades: what has been bought and what that does. Bought levels change tuning values (the
// originals are kept, so everything can be worked out afresh at any time). Also here: which district
// tonight is in, how much tougher the nights have become, and which dishes are on the menu.
const Upgrades = (() => {
  let D, T, P, base;
  const read = (obj, path) => path.split('.').reduce((o, k) => o[k], obj);
  function write(path, value) { const keys = path.split('.'), last = keys.pop(); keys.reduce((o, k) => o[k], T)[last] = value; }

  function create(data) { D = data; T = data.tuning; P = T.progression; base = JSON.parse(JSON.stringify(T)); apply(); }
  const level = id => Save.level(id);
  const find = id => D.upgrades.find(u => u.id === id);
  // the next level you could buy, or null when it's maxed out
  const next = id => find(id).levels[level(id)] || null;
  function buy(id) { const n = next(id); if (!n || !Save.buy(id, n.cost)) return false; apply(); return true; }

  // Work every changed tuning value out again from the originals.
  function apply() {
    for (const u of D.upgrades) for (const l of u.levels) for (const e of l.effects || []) write(e.path, read(base, e.path));
    for (const u of D.upgrades) { const l = u.levels[level(u.id) - 1]; if (l) for (const e of l.effects || []) write(e.path, e.set !== undefined ? e.set : read(base, e.path) * e.mul); }
    // as the nights go by, people keep a sharper eye out
    T.civilian.visionRange = base.civilian.visionRange * (1 + Math.min(P.maxExtraSight, Save.nights * P.sightPerNight));
  }

  const open = d => Save.goodNights >= d.unlockNights;
  const district = () => { const d = D.districts.find(x => x.id === Save.district); return d && open(d) ? d : D.districts[0]; };
  // tonight: how many animals, and which patrols
  function nightPlan() {
    const d = district(), patrols = d.patrols.slice();
    const extra = Math.min(P.maxExtraPatrols, Math.floor(Save.nights / P.patrolEveryNights));
    for (let i = 0; i < extra; i++) patrols.push(d.extraPatrolKinds[i % d.extraPatrolKinds.length]);
    return { district: d, civilians: d.civilians + Math.min(P.maxExtraCivilians, Math.floor(Save.nights / P.civilianEveryNights)), patrols };
  }
  // species you could have met by now, and so the dishes that can be on the menu
  const knownSpecies = () => new Set(D.districts.filter(open).flatMap(d => d.species));
  function dishOpen(dish) { const known = knownSpecies(); return (!dish.equipment || level(dish.equipment) > 0) && dish.needs.every(n => known.has(n)); }

  return { create, apply, level, find, next, buy, open, district, nightPlan, dishOpen, knownSpecies, get base() { return base; } };
})();
