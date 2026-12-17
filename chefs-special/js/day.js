// Day: one day at the restaurant, on foot. Customers sit and call you over; you take the order,
// chop at the board, stir at the stove, plate up at the pass, carry the plate out to the right
// table, and clear the coins once they've gone. Use does whichever of those is nearest.
// The day ends when the doors have closed and the last customer has gone.
const Day = (() => {
  let T, D, Y, R, onNight, clock = 0, state = 'off', carried = null, working = null, shown = '', toastLeft = 0, workT = 0;
  const marks = new Map();
  const $ = id => document.getElementById(id);
  const flavour = id => D.species.find(s => s.id === id);
  const chip = (id, n) => '<i style="background:' + flavour(id).colour + '">' + flavour(id).flavour + (n === undefined ? '' : ' × ' + n) + '</i>';
  const TOFU = '<i class="tofu">Tofu ∞</i>';
  const stars = q => { const n = Y.starAt.filter(a => q >= a).length; return '★'.repeat(n) + '☆'.repeat(3 - n); };
  const STEP = { chop: { verb: 'Chop', none: 'Nothing to chop yet' }, stir: { verb: 'Stir', none: 'Nothing for the pot yet' }, plate: { verb: 'Plate up', none: 'Nothing to plate yet' } };
  const STAGE = { chop: 'To chop', stir: 'To stir', plate: 'To plate', ready: 'On the pass', carried: 'In your paws' };

  function create(data, onNight_) {
    D = data; T = data.tuning; Y = T.day; R = data.restaurant; onNight = onNight_;
    $('day-close').addEventListener('pointerdown', () => { if (state === 'open') clock = 0; });
    $('day-next').addEventListener('pointerdown', () => { if (state === 'summary') shop(); });
  }

  // after the summary: the shop, then out into the night
  function shop() { if (Shop.isOpen) return; $('day-summary').hidden = true; Shop.open(onNight); }

  function start() {
    Save.nextDay();
    Orders.start();
    clock = Y.openSeconds; carried = null; working = null; shown = ''; toastLeft = 0;
    state = 'open';
    $('bottom').hidden = false;   // the night's results screen hides the prompt bar
    $('day').hidden = false; $('day-summary').hidden = true; $('day-toast').hidden = true;
    pantry();
  }
  function stop() {
    state = 'off'; Minigames.cancel(); Orders.clear(); $('shop').hidden = true; $('day').hidden = true; Player.doing = null; carried = null; working = null;
    for (const m of marks.values()) m.el.remove();
    marks.clear();
  }

  function pantry() {
    const have = D.species.filter(s => Save.stockOf(s.id) > 0);
    $('day-pantry').innerHTML = '<b>Pantry</b> ' + TOFU + ' ' + have.map(s => chip(s.id, Save.stockOf(s.id))).join(' ');
  }
  function toast(html, seconds) { $('day-toast').innerHTML = html; $('day-toast').hidden = false; toastLeft = seconds || 2.6; }

  // one cooking step at a station: the minigame takes over until it's done
  function cook(c, stage) {
    const s = R.stations[stage];
    working = stage; workT = 0;
    Input.paused = true; Player.busy = true;
    Player.faceToward(s.x, s.z);
    Minigames.play(c.dish, Orders.colours(c), scores => {
      working = null; Input.paused = false; Player.busy = false; Player.doing = null;
      if (!Orders.stepDone(c, stage, scores[0])) return toast('Table ' + c.table.n + ' has gone. Into the bin.');
      if (stage === 'chop') pantry();
      toast(stars(scores[0]) + ' &nbsp; ' + (c.stage === 'ready' ? 'Table ' + c.table.n + ' is ready on the pass' : 'Next: ' + STEP[c.stage].verb.toLowerCase()), 2);
    }, [stage]);
  }
  function serve() {
    const c = carried, paid = Orders.serve(c);
    carried = null;
    toast(stars(paid.quality) + ' &nbsp; ' + paid.price + ' coins' + (paid.tip ? ' <span>+' + paid.tip + ' tip</span>' : '') + ' on the way');
  }

  // The one thing Use would do now: { text, button, run } (no run = just a hint), or null.
  function choose() {
    const pos = Player.position, near = (x, z) => Math.hypot(x - pos.x, z - pos.z);
    if (carried) {
      const t = carried.table;
      if (near(t.x, t.z) <= Y.tableRange) return { text: 'Serve table ' + t.n, button: 'Serve', run: serve };
      const wrong = Orders.tables.some(o => o !== t && near(o.x, o.z) <= Y.tableRange);
      return { text: wrong ? 'Not this one: the plate is for table ' + t.n : 'Carry the plate to table ' + t.n, button: 'Use' };
    }
    const found = [];
    const add = (d, range, o) => { if (d <= range) found.push(Object.assign({ d: d + (o.run ? 0 : 100) }, o)); };   // things you can do come before hints
    for (const t of Orders.tables) {
      const d = near(t.x, t.z), c = t.customer;
      if (c && c.state === 'ordering') add(d, Y.tableRange, { text: 'Take table ' + t.n + "'s order", button: 'Order', run: () => Orders.takeOrder(c) });
      else if (t.mess) add(d, Y.tableRange, { text: 'Clear table ' + t.n + ' (+' + t.mess.coins + ' coins)', button: 'Clear', run: () => toast('+' + Orders.collect(t) + ' coins', 1.6) });
    }
    for (const id of ['chop', 'stir', 'plate']) {
      const s = Restaurant.stand(id), c = Orders.ticketAt(id), full = id === 'plate' && !Orders.freeSlot();
      if (c && full) add(near(s.x, s.z), Y.stationRange, { text: 'The pass is full: take a plate out first', button: 'Use' });
      else if (c) add(near(s.x, s.z), Y.stationRange, { text: STEP[id].verb + ' for table ' + c.table.n + ': ' + c.dish.name, button: STEP[id].verb.split(' ')[0], run: () => cook(c, id) });
      else add(near(s.x, s.z), Y.stationRange, { text: STEP[id].none, button: 'Use' });
    }
    for (const sl of Orders.slots) if (sl.ticket) add(near(sl.x, sl.z), Y.plateRange, { text: 'Pick up the plate for table ' + sl.ticket.table.n, button: 'Pick up', run: () => { carried = sl.ticket; Orders.pickUp(carried); } });
    found.sort((a, b) => a.d - b.d);
    return found[0] || null;
  }

  function finish() {
    state = 'summary';
    Input.paused = true;
    Hud.prompt('', 'Use', false); $('bottom').hidden = true;
    const swept = Orders.collectAll(), t = Orders.totals;
    const left = D.species.filter(s => Save.stockOf(s.id) > 0);
    $('day-summary-title').textContent = 'Day ' + Save.day + ' done';
    $('day-summary-body').innerHTML = '<p class="big">' + t.served + ' served' + (t.lost ? ', ' + t.lost + ' walked out' : '') + '</p>' +
        "<p>" + t.specials + " Chef's Special" + (t.specials === 1 ? '' : 's') + ', ' + (t.served - t.specials) + ' with tofu standing in</p>' +
        '<p>Earned ' + t.coins + ' coins' + (t.tips ? ' + ' + t.tips + ' in tips' : '') + '</p>' +
        (swept ? '<p class="small">' + swept + ' coins swept up from the tables at closing</p>' : '') +
        (t.served ? '<p>Average dish: ' + stars(t.quality / t.served) + '</p>' : '') +
        '<p class="small">Left in the pantry: ' + TOFU + ' ' + left.map(s => chip(s.id, Save.stockOf(s.id))).join(' ') + '</p>' +
        '<p class="small">Money: ' + Save.money + ' coins</p>';
    $('day-summary').hidden = false;
    Effects.sound('end');
  }

  // a little label floating over something in the room; pushed to the edge of the screen if it's out of view
  function mark(id, x, y, z, html, cls) {
    let m = marks.get(id);
    if (!m) { m = { el: document.createElement('div'), html: null, cls: null }; $('day-marks').appendChild(m.el); marks.set(id, m); }
    m.seen = true;
    const s = GameCamera.toScreen(x, y, z), W = window.innerWidth, H = window.innerHeight, pad = 26;
    const cx = Math.max(pad, Math.min(W - pad, s.x)), cy = Math.max(Y.markTopPixels, Math.min(H - Y.markBottomPixels, s.y));
    const full = 'mark ' + cls + (cx !== s.x || cy !== s.y ? ' off' : '');
    if (m.html !== html) { m.el.innerHTML = html; m.html = html; }
    if (m.cls !== full) { m.el.className = full; m.cls = full; }
    m.el.style.transform = 'translate(' + cx.toFixed(0) + 'px,' + cy.toFixed(0) + 'px) translate(-50%,-50%)';
  }
  const bar = c => { const f = Math.max(0, c.patience / c.patienceMax); return '<u><s class="' + (f < 0.3 ? 'low' : '') + '" style="width:' + (f * 100).toFixed(0) + '%"></s></u>'; };
  function drawMarks() {
    for (const m of marks.values()) m.seen = false;
    if (state === 'open' && !Minigames.busy) {
      for (const t of Orders.tables) {
        const c = t.customer, y = 2.3;
        if (c && c.state === 'ordering') mark('t' + t.n, t.x, y, t.z, '<b>' + t.n + '</b> Order!' + bar(c), 'want');
        else if (c && c.state === 'waiting') mark('t' + t.n, t.x, y, t.z, '<b>' + t.n + '</b>' + bar(c), carried === c ? 'here' : 'wait');
        else if (t.mess) mark('t' + t.n, t.x, y, t.z, '<b>' + t.n + '</b> +' + t.mess.coins, 'coins');
        else mark('t' + t.n, t.x, y, t.z, '<b>' + t.n + '</b>', 'quiet');
      }
      if (!carried) {
        for (const id of ['chop', 'stir', 'plate']) { const c = Orders.ticketAt(id), s = R.stations[id]; if (c) mark('s' + id, s.x, 2.2, s.z, STEP[id].verb + ' <b>' + c.table.n + '</b>', 'todo'); }
        Orders.slots.forEach((sl, i) => { if (sl.ticket) mark('p' + i, sl.x, 1.9, sl.z, 'Take to <b>' + sl.ticket.table.n + '</b>', 'todo'); });
      }
    }
    for (const m of marks.values()) m.el.hidden = !m.seen;
  }

  function update(dt) {
    if (state === 'off') return;
    Minigames.update(dt);
    if (state === 'open') {
      clock = Math.max(0, clock - dt);
      Orders.update(dt, clock > 0);
      if (carried && carried.state !== 'waiting') { carried = null; toast('They left before it got there. Into the bin.'); }
      if (!Minigames.busy) {
        const act = choose();
        Hud.prompt(act ? act.text : '', act ? act.button : 'Use', false);
        $('use-button').classList.toggle('idle', !(act && act.run));
        if (act && act.run && Input.interactPressed()) act.run();
      } else Hud.prompt('', 'Use', false);
      if (carried) { const p = Player.position, f = Player.facing; Orders.carry(carried, p.x + Math.sin(f) * 0.45, Y.carryHeight, p.z + Math.cos(f) * 0.45); }
      if (!Minigames.busy && Orders.present === 0 && clock <= 0) finish();
    } else Orders.update(dt, false);
    if (state === 'summary' && Input.wasPressed('Enter')) return Shop.isOpen ? Shop.close() : shop();

    workT += dt;
    Player.doing = working && working !== 'plate' ? { clip: 'grab', done: 0.5 - 0.5 * Math.cos(workT * 7), seconds: workT } : null;

    // heads-up display
    const mins = Math.floor(clock / 60), secs = Math.floor(clock % 60);
    $('day-name').textContent = 'Tofu House · Day ' + Save.day;
    $('day-clock').textContent = clock > 0 ? 'Open ' + mins + ':' + String(secs).padStart(2, '0') : 'Closing';
    $('day-money').textContent = Save.money + ' coins';
    $('day-close').hidden = state !== 'open' || clock <= 0;
    const tickets = state === 'open' ? Orders.tickets : [];
    const key = tickets.map(c => c.id + c.stage).join() + '|' + state + (Orders.present > 0) + (clock > 0);
    if (key !== shown) {
      shown = key;
      $('day-orders').innerHTML = tickets.map(c => '<div class="ticket" data-id="' + c.id + '">' +
        '<em>' + c.table.n + '</em><b>' + (Orders.special(c) >= 1 ? '★ ' : '') + c.dish.name + '</b><span>' + c.dish.needs.map(n => c.meat.includes(n) ? chip(n) : '<i class="tofu">tofu</i>').join('') + '</span>' +
        '<u><s></s></u><small>' + STAGE[c.stage] + ' · up to ' + Orders.fullPrice(c) + ' coins</small></div>').join('') ||
        (state === 'open' ? '<p>' + (clock > 0 || Orders.present ? 'No orders yet. Walk up to a table that calls you over.' : '') + '</p>' : '');
    }
    for (const c of tickets) { const b = $('day-orders').querySelector('[data-id="' + c.id + '"] s'); if (b) { const f = c.patience / c.patienceMax; b.style.width = (f * 100).toFixed(0) + '%'; b.className = f < 0.3 ? 'low' : ''; } }
    if (toastLeft > 0) { toastLeft -= dt; if (toastLeft <= 0) $('day-toast').hidden = true; }
    drawMarks();
  }

  return { create, start, stop, update, drawMarks, get state() { return state; }, get clock() { return clock; }, get carried() { return carried; }, endNow: () => { clock = 0; } };
})();
