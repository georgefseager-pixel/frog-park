// Orders: the customers and their tickets. A customer walks in, sits, and calls for the waiter. Once
// their order is taken the ticket goes through chop, stir, plate, ready (on the pass), carried, served.
// They eat, leave their coins on the table and go; the table is free again once it has been cleared.
// Tofu never runs out. If the pantry has the flavour a dish calls for, it is set aside when the order
// is taken and used up at the chopping board: that makes the dish a Chef's Special, which is what
// customers really pay and tip for.
const Orders = (() => {
  let scene, T, Y, D, R, list = [], tables = [], slots = [], staff = [], nextIn = 0, reserved = {}, counter = 0, totals;
  const rand = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const NEXT = { chop: 'stir', stir: 'plate', plate: 'ready' };

  function create(scene_, data) { scene = scene_; D = data; T = data.tuning; Y = T.day; R = data.restaurant; }
  const bin = group => { if (!group) return; group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(group); };
  function clear() {
    for (const c of list) { bin(c.group); bin(c.plate); }
    for (const t of tables) if (t.mess) bin(t.mess.group);
    for (const g of staff) bin(g);
    staff = [];
    list = []; tables = []; slots = []; reserved = {};
  }
  function start() {
    clear();
    tables = Restaurant.tables().map((t, i) => Object.assign(t, { n: i + 1, customer: null, mess: null }));
    slots = R.passSlots.map(s => ({ x: s.x, z: s.z, ticket: null }));
    // staff you've hired stand by the door (they do their work without leaving it: greybox)
    R.staffSpots.slice(0, Upgrades.level('staff')).forEach(sp => { const m = Civilians.model(D.species.find(s => s.id === sp.species), 'cream'); m.group.position.set(sp.x, 0, sp.z); m.group.rotation.y = Math.PI; scene.add(m.group); staff.push(m.group); });
    nextIn = Y.firstCustomerSeconds;
    totals = { served: 0, specials: 0, lost: 0, coins: 0, tips: 0, quality: 0 };
  }

  const available = id => Save.stockOf(id) - (reserved[id] || 0);
  // how much of a dish's flavour is the real thing: 0 = plain tofu, 1 = every slot filled
  const special = c => c.meat.length / c.dish.needs.length;
  const fullPrice = c => Math.round(c.dish.tofuPrice + (c.dish.price - c.dish.tofuPrice) * special(c));
  const colours = c => c.dish.needs.map(n => c.meat.includes(n) ? D.species.find(s => s.id === n).colour : Y.tofuColour);

  const solid = (geometry, colour) => { const m = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: colour })); m.castShadow = true; return m; };
  function plateModel(c) {
    const g = new THREE.Group(), cols = colours(c);
    g.add(solid(new THREE.CylinderGeometry(0.3, 0.24, 0.05, 16), '#FFF4E0'));
    cols.forEach((col, i) => { const b = solid(new THREE.SphereGeometry(0.11, 10, 8), col); b.position.set((i - (cols.length - 1) / 2) * 0.2, 0.1, 0); g.add(b); });
    scene.add(g);
    return g;
  }

  function arrive() {
    const free = tables.filter(t => !t.customer && !t.mess);
    if (!free.length) return false;
    const table = pick(free), species = pick(D.species);
    const model = Civilians.model(species, pick(T.civilian.clothingColours));
    const s = R.customerStart, d = R.door, side = table.x + 1.3, pz = R.patio.customerZ;
    const c = { id: ++counter, n: counter, species, table, group: model.group, state: 'arriving', facing: 0, dish: null, meat: [], used: false,
      stage: null, scores: [], plate: null, paid: 0, patience: 0, patienceMax: 1, eat: 0,
      route: table.patio ? [{ x: side, z: s.z }, { x: side, z: pz }, { x: side, z: table.seat.z }, { x: table.seat.x, z: table.seat.z }]
        : [{ x: d.x, z: s.z }, { x: d.x, z: d.z - 0.6 }, { x: d.x, z: 1.7 }, { x: side, z: 1.7 }, { x: side, z: table.seat.z }, { x: table.seat.x, z: table.seat.z }] };
    table.customer = c;
    c.group.position.set(s.x, 0, s.z);
    scene.add(c.group);
    list.push(c);
    return true;
  }
  const say = (c, text, kind) => Speech.say(c, () => ({ x: c.group.position.x, y: c.group.position.y + T.civilian.height + 0.6, z: c.group.position.z }), text, c.species.voicePitch, kind, c.species.colour);
  function leave(c) {
    const s = R.customerStart, d = R.door, side = c.table.x + 1.3;
    c.state = 'leaving'; c.stage = null;
    c.table.customer = null;
    c.group.position.y = 0;
    c.route = c.table.patio ? [{ x: side, z: c.table.seat.z }, { x: side, z: s.z }, { x: s.x, z: s.z }]
      : [{ x: side, z: c.table.seat.z }, { x: side, z: 1.7 }, { x: d.x, z: 1.7 }, { x: d.x, z: s.z }, { x: -s.x, z: s.z }];
  }
  // gave up waiting: for the waiter, or for the food
  function walkOut(c, lines) {
    if (!c.used) for (const n of c.meat) reserved[n]--;
    for (const sl of slots) if (sl.ticket === c) sl.ticket = null;
    bin(c.plate); c.plate = null;
    totals.lost++;
    say(c, pick(lines), 'wary'); Effects.sound('blip', 0.2, 180);
    leave(c);
  }
  function walk(c, dt) {
    const pos = c.group.position;
    let left = Y.customerWalkSpeed * dt;
    while (c.route.length && left > 0) {
      const t = c.route[0], dx = t.x - pos.x, dz = t.z - pos.z, d = Math.hypot(dx, dz);
      if (d > 0.01) c.facing = Math.atan2(dx, dz);
      if (d <= left) { pos.x = t.x; pos.z = t.z; left -= d; c.route.shift(); } else { pos.x += dx / d * left; pos.z += dz / d * left; left = 0; }
    }
    pos.y = Math.abs(Math.sin(performance.now() / 130 + c.n)) * 0.04;
    return !c.route.length;
  }

  // open: are new customers still being let in?
  function update(dt, open) {
    if (open) { nextIn -= dt; if (nextIn <= 0) nextIn = arrive() ? rand(Y.arrivalSeconds[0], Y.arrivalSeconds[1]) * Y.arrivalTablesBase / Math.max(Y.arrivalTablesBase, tables.length) : 1; }   // more tables, more custom
    for (const c of list) {
      const pos = c.group.position;
      if (c.state === 'arriving') {
        if (walk(c, dt)) { c.state = 'ordering'; c.facing = 0; pos.y = c.table.seat.y; c.patience = c.patienceMax = Y.orderPatienceSeconds; say(c, pick(Y.callLines), 'coming'); }
      } else if (c.state === 'ordering' || c.state === 'waiting') {
        c.facing = Math.sin(performance.now() / 900 + c.n) * 0.35;
        if (c.state === 'ordering') pos.y = c.table.seat.y + Math.max(0, Math.sin(performance.now() / 160 + c.n)) * 0.06;   // bobbing to catch your eye
        c.patience -= dt;
        if (c.state === 'ordering' && Y.autoOrderSeconds > 0 && c.patienceMax - c.patience >= Y.autoOrderSeconds) takeOrder(c);   // the waiter got there first
        else if (c.patience <= 0) walkOut(c, c.state === 'ordering' ? Y.ignoredLines : Y.leaveLines);
      } else if (c.state === 'eating') {
        c.eat -= dt;
        pos.y = c.table.seat.y + Math.abs(Math.sin(c.eat * 9)) * 0.05;   // happy munching
        if (c.eat <= 0) {
          // coins left beside the empty plate: the table is taken until it's cleared
          const coin = solid(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12), '#FFD34D');
          coin.position.set(0.28, 0.06, 0.2);
          while (c.plate.children.length > 1) { const b = c.plate.children[1]; b.geometry.dispose(); b.material.dispose(); c.plate.remove(b); }
          c.plate.add(coin);
          c.table.mess = { coins: c.paid, group: c.plate };
          c.plate = null;
          leave(c);
        }
      } else if (c.state === 'leaving') {
        if (walk(c, dt)) { c.state = 'gone'; bin(c.group); }
      }
      c.group.rotation.y = c.facing;
    }
    list = list.filter(c => c.state !== 'gone');
    // the busser clears finished tables after a moment
    for (const t of tables) if (t.mess) { t.mess.age = (t.mess.age || 0) + dt; if (Y.autoClearSeconds > 0 && t.mess.age >= Y.autoClearSeconds) collect(t); }
  }

  // The waiter has come over: the customer picks a dish, and the pantry's flavours are set aside for it.
  function takeOrder(c) {
    // people mostly order what smells good: dishes the pantry can make special are more likely
    const pool = [];
    for (const d of D.dishes.filter(Upgrades.dishOpen)) { const w = 1 + Y.specialOrderBias * d.needs.filter(n => available(n) >= 1).length; for (let i = 0; i < w; i++) pool.push(d); }
    c.dish = pick(pool);
    for (const n of c.dish.needs) if (available(n) >= 1) { reserved[n] = (reserved[n] || 0) + 1; c.meat.push(n); }
    c.state = 'waiting'; c.stage = 'chop'; c.taken = performance.now();
    c.group.position.y = c.table.seat.y;
    c.patience = c.patienceMax = Y.patienceSeconds;
    say(c, pick(Y.orderLines).replace('{dish}', c.dish.name), 'coming');
    Effects.sound('blip', 0.2, 520);
  }
  // the oldest ticket waiting for this step
  const ticketAt = stage => list.filter(c => c.state === 'waiting' && c.stage === stage).sort((a, b) => a.taken - b.taken)[0] || null;
  const freeSlot = () => slots.find(s => !s.ticket) || null;
  // one cooking step is finished (score 0-1). Returns false if the customer has gone in the meantime.
  function stepDone(c, stage, score) {
    if (c.state !== 'waiting' || c.stage !== stage) return false;
    c.scores.push(score);
    if (stage === 'chop') { c.used = true; for (const n of c.meat) { reserved[n]--; Save.addStock(n, -1); } }   // the flavour is on the board now
    c.stage = NEXT[stage];
    if (c.stage === 'ready') {
      const P = Player.position, sl = slots.filter(s => !s.ticket).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0] || slots[0];   // the nearest free mat
      sl.ticket = c;
      c.plate = plateModel(c);
      c.plate.position.set(sl.x, R.passCounter.height + 0.03, sl.z);
    }
    return true;
  }
  function pickUp(c) { for (const sl of slots) if (sl.ticket === c) sl.ticket = null; c.stage = 'carried'; Effects.sound('pickup'); }
  function carry(c, x, y, z) { if (c.plate) c.plate.position.set(x, y, z); }

  // On the table. The three steps' average sets the price; a good special served quickly earns a tip.
  function serve(c) {
    const quality = c.scores.reduce((a, b) => a + b, 0) / c.scores.length, sp = special(c);
    const price = Math.max(1, Math.round(fullPrice(c) * (Y.priceFloor + (1 - Y.priceFloor) * quality)));
    // only a dish with the real thing in it earns a tip
    const tip = sp > 0 && quality >= Y.tipFromQuality ? Math.round(price * Y.tipRate * quality * Math.max(0, c.patience / Y.patienceSeconds)) : 0;
    c.paid = price + tip;
    totals.served++; totals.coins += price; totals.tips += tip; totals.quality += quality; if (sp >= 1) totals.specials++;
    c.state = 'eating'; c.stage = 'served'; c.eat = Y.eatSeconds;
    c.plate.position.set(c.table.x, R.table.height + 0.07, c.table.z);
    const happy = sp > 0 && quality >= Y.starAt[1];
    say(c, pick(sp === 0 ? Y.tofuLines : happy ? Y.thanksLines : Y.mehLines), happy ? 'coming' : 'no');
    Effects.sound('clink');
    return { price, tip, quality };
  }
  // clear a finished table: the coins go in the till and the table can be sat at again
  function collect(table) {
    const coins = table.mess.coins;
    Save.earn(coins);
    bin(table.mess.group); table.mess = null;
    Effects.sound('clink');
    return coins;
  }
  const collectAll = () => tables.reduce((sum, t) => sum + (t.mess ? collect(t) : 0), 0);

  return {
    create, start, clear, update, takeOrder, ticketAt, freeSlot, stepDone, pickUp, carry, serve, collect, collectAll, special, fullPrice, colours,
    get tables() { return tables; },
    get slots() { return slots; },
    get tickets() { return list.filter(c => c.state === 'waiting').sort((a, b) => a.taken - b.taken); },
    get present() { return list.length; },
    get totals() { return totals; },
    get all() { return list; }
  };
})();
