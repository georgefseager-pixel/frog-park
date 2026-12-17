// Orders: customers walk in, sit at a free table, order a tofu dish, wait (patience runs down), eat,
// pay and leave. Tofu never runs out. If the pantry has the flavour a dish calls for, it is set aside
// when the order is made and used up when the dish is served: that makes the dish a Chef's Special,
// which is what customers really pay and tip for.
const Orders = (() => {
  let scene, T, D, R, list = [], nextIn = 0, reserved = {}, counter = 0, totals;
  const rand = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];

  function create(scene_, data) { scene = scene_; D = data; T = data.tuning; R = data.restaurant; }
  const bin = c => { c.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(c.group); };
  function clear() { for (const c of list) bin(c); list = []; reserved = {}; }
  function start() {
    clear();
    nextIn = T.day.firstCustomerSeconds;
    totals = { served: 0, specials: 0, lost: 0, coins: 0, tips: 0, quality: 0 };
  }

  const available = id => Save.stockOf(id) - (reserved[id] || 0);
  // which dishes could be made as a full Chef's Special from what's in the pantry
  const menu = () => D.dishes.map(d => ({ dish: d, on: d.needs.every(n => Save.stockOf(n) >= 1), missing: d.needs.filter(n => Save.stockOf(n) < 1) }));
  // how much of a dish's flavour is the real thing: 0 = plain tofu, 1 = every slot filled
  const special = c => c.meat.length / c.dish.needs.length;
  const fullPrice = c => Math.round(c.dish.tofuPrice + (c.dish.price - c.dish.tofuPrice) * special(c));

  function arrive() {
    const tables = Restaurant.tables().filter(t => !list.some(c => c.table.x === t.x && c.table.z === t.z));
    if (!tables.length) return false;
    // people mostly order what smells good: dishes the pantry can make special are more likely
    const pool = [];
    for (const d of D.dishes) { const w = 1 + T.day.specialOrderBias * d.needs.filter(n => available(n) >= 1).length; for (let i = 0; i < w; i++) pool.push(d); }
    const table = pick(tables), dish = pick(pool), species = pick(D.species), meat = [];
    for (const n of dish.needs) if (available(n) >= 1) { reserved[n] = (reserved[n] || 0) + 1; meat.push(n); }
    const model = Civilians.model(species, pick(T.civilian.clothingColours));
    const s = R.customerStart, d = R.door, side = table.x + 1.3;
    const c = { id: ++counter, species, dish, meat, table, group: model.group, state: 'arriving', facing: 0, cooking: false,
      patience: T.day.patienceSeconds, eat: 0, n: counter,
      route: [{ x: d.x, z: s.z }, { x: d.x, z: d.z - 0.6 }, { x: d.x, z: 1.7 }, { x: side, z: 1.7 }, { x: side, z: table.seat.z }, { x: table.seat.x, z: table.seat.z }] };
    c.group.position.set(s.x, 0, s.z);
    scene.add(c.group);
    list.push(c);
    return true;
  }
  const say = (c, text, kind) => Speech.say(c, () => ({ x: c.group.position.x, y: c.group.position.y + T.civilian.height + 0.6, z: c.group.position.z }), text, c.species.voicePitch, kind, c.species.colour);
  function leave(c) {
    const s = R.customerStart, d = R.door, side = c.table.x + 1.3;
    c.state = 'leaving';
    c.group.position.y = 0;
    c.route = [{ x: side, z: c.table.seat.z }, { x: side, z: 1.7 }, { x: d.x, z: 1.7 }, { x: d.x, z: s.z }, { x: -s.x, z: s.z }];
  }
  function walk(c, dt) {
    const pos = c.group.position;
    let left = T.day.customerWalkSpeed * dt;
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
    if (open) { nextIn -= dt; if (nextIn <= 0) nextIn = arrive() ? rand(T.day.arrivalSeconds[0], T.day.arrivalSeconds[1]) : 1; }
    for (const c of list) {
      const pos = c.group.position;
      if (c.state === 'arriving') {
        if (walk(c, dt)) { c.state = 'waiting'; c.facing = 0; pos.y = c.table.seat.y; say(c, pick(T.day.orderLines).replace('{dish}', c.dish.name), 'coming'); }
      } else if (c.state === 'waiting') {
        c.facing = Math.sin(performance.now() / 900 + c.n) * 0.35;
        if (!c.cooking) c.patience -= dt;
        if (c.patience <= 0) {
          for (const n of c.meat) reserved[n]--;
          totals.lost++;
          say(c, pick(T.day.leaveLines), 'wary'); Effects.sound('blip', 0.2, 180);
          leave(c);
        }
      } else if (c.state === 'eating') {
        c.eat -= dt;
        pos.y = c.table.seat.y + Math.abs(Math.sin(c.eat * 9)) * 0.05;   // happy munching
        if (c.eat <= 0) leave(c);
      } else if (c.state === 'leaving') {
        if (walk(c, dt)) { c.state = 'gone'; bin(c); }
      }
      c.group.rotation.y = c.facing;
    }
    list = list.filter(c => c.state !== 'gone');
  }

  // The dish is done. quality 0-1 sets the price; a good dish served quickly earns a tip.
  function serve(c, quality) {
    const Y = T.day;
    for (const n of c.meat) { reserved[n]--; Save.addStock(n, -1); }
    const sp = special(c);
    const price = Math.max(1, Math.round(fullPrice(c) * (Y.priceFloor + (1 - Y.priceFloor) * quality)));
    // only a dish with the real thing in it earns a tip
    const tip = sp > 0 && quality >= Y.tipFromQuality ? Math.round(price * Y.tipRate * quality * Math.max(0, c.patience / Y.patienceSeconds)) : 0;
    Save.earn(price + tip);
    totals.served++; totals.coins += price; totals.tips += tip; totals.quality += quality; if (sp >= 1) totals.specials++;
    c.cooking = false; c.state = 'eating'; c.eat = Y.eatSeconds;
    const happy = sp > 0 && quality >= Y.starAt[1];
    say(c, pick(sp === 0 ? Y.tofuLines : happy ? Y.thanksLines : Y.mehLines), happy ? 'coming' : 'no');
    Effects.sound('clink');
    return { price, tip };
  }

  return {
    create, start, clear, update, serve, menu, special, fullPrice,
    get waiting() { return list.filter(c => c.state === 'waiting'); },
    get present() { return list.length; },
    get totals() { return totals; },
    get all() { return list; }
  };
})();
