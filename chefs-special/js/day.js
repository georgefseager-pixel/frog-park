// Day: one day at the restaurant. Customers order, you pick an order to cook, the three minigames
// set its quality, the customer pays. The day ends when the doors have closed (or the pantry can't
// make anything more) and the last customer has gone.
const Day = (() => {
  let T, D, Y, onNight, clock = 0, state = 'off', cooking = null, shown = '', toastLeft = 0, workT = 0, startMoney = 0;
  const $ = id => document.getElementById(id);
  const flavour = id => D.species.find(s => s.id === id);
  const chip = (id, n) => '<i style="background:' + flavour(id).colour + '">' + flavour(id).flavour + (n === undefined ? '' : ' × ' + n) + '</i>';
  const TOFU = '<i class="tofu">Tofu ∞</i>';
  const stars = q => { const n = Y.starAt.filter(a => q >= a).length; return '★'.repeat(n) + '☆'.repeat(3 - n); };

  function create(data, onNight_) {
    D = data; T = data.tuning; Y = T.day; onNight = onNight_;
    $('day-orders').addEventListener('pointerdown', e => { const b = e.target.closest('.ticket'); if (b) cook(Number(b.dataset.id)); });
    $('day-close').addEventListener('pointerdown', () => { if (state === 'open') clock = 0; });
    $('day-next').addEventListener('pointerdown', () => { if (state === 'summary') onNight(); });
  }

  function start() {
    Save.nextDay();
    Orders.start();
    clock = Y.openSeconds; cooking = null; shown = ''; toastLeft = 0; startMoney = Save.money;
    state = 'open';
    $('day').hidden = false; $('day-summary').hidden = true; $('day-toast').hidden = true;
    pantry();
  }
  function stop() { state = 'off'; Minigames.cancel(); Orders.clear(); $('day').hidden = true; Player.doing = null; }

  function pantry() {
    const have = D.species.filter(s => Save.stockOf(s.id) > 0);
    const menu = Orders.menu(), on = menu.filter(m => m.on), off = menu.filter(m => !m.on);
    const missing = [...new Set(off.flatMap(m => m.missing))];
    $('day-pantry').innerHTML = '<b>Pantry</b> ' + TOFU + ' ' + have.map(s => chip(s.id, Save.stockOf(s.id))).join(' ') +
      "<br><b>Chef's Specials today</b> " + (on.length ? on.slice(0, 3).map(m => m.dish.name).join(', ') + (on.length > 3 ? ' and ' + (on.length - 3) + ' more' : '') : '<span>none: it is plain tofu all round</span>') +
      (off.length ? '<br><span>' + missing.map(id => flavour(id).flavour).join(', ') + ' would make ' + off.length + ' more</span>' : '');
  }

  function cook(id) {
    const c = Orders.waiting.find(w => w.id === id);
    if (!c || Minigames.busy || state !== 'open') return;
    cooking = c; c.cooking = true; workT = 0;
    Minigames.play(c.dish, c.dish.needs.map(n => c.meat.includes(n) ? flavour(n).colour : Y.tofuColour), scores => {
      const q = scores.reduce((a, b) => a + b, 0) / scores.length, paid = Orders.serve(c, q);
      cooking = null; Player.doing = null;
      $('day-toast').innerHTML = stars(q) + ' &nbsp; +' + paid.price + ' coins' + (paid.tip ? ' <span>+' + paid.tip + ' tip</span>' : '');
      $('day-toast').hidden = false; toastLeft = 2.6;
      pantry();
    });
  }

  function finish() {
    state = 'summary';
    const t = Orders.totals;
    const left = D.species.filter(s => Save.stockOf(s.id) > 0);
    $('day-summary-title').textContent = 'Day ' + Save.day + ' done';
    $('day-summary-body').innerHTML = '<p class="big">' + t.served + ' served' + (t.lost ? ', ' + t.lost + ' walked out' : '') + '</p>' +
        "<p>" + t.specials + " Chef's Special" + (t.specials === 1 ? '' : 's') + ', ' + (t.served - t.specials) + ' with tofu standing in</p>' +
        '<p>Earned ' + t.coins + ' coins' + (t.tips ? ' + ' + t.tips + ' in tips' : '') + '</p>' +
        (t.served ? '<p>Average dish: ' + stars(t.quality / t.served) + '</p>' : '') +
        '<p class="small">Left in the pantry: ' + TOFU + ' ' + left.map(s => chip(s.id, Save.stockOf(s.id))).join(' ') + '</p>';
    $('day-summary-body').innerHTML += '<p class="small">Money: ' + Save.money + ' coins</p>';
    $('day-summary').hidden = false;
    Effects.sound('end');
  }

  function update(dt) {
    if (state === 'off') return;
    if (state === 'open') {
      clock = Math.max(0, clock - dt);
      Orders.update(dt, clock > 0);
      Minigames.update(dt);
      if (!Minigames.busy && Orders.present === 0 && clock <= 0) finish();
    } else Orders.update(dt, false);
    if (state === 'summary' && Input.wasPressed('Enter')) return onNight();

    // the otter trots to whichever bit of kitchen the job needs, and waits at the pass otherwise
    const step = Minigames.step, at = Restaurant.stand(step || 'plate'), pos = Player.position;
    const dx = at.x - pos.x, dz = at.z - pos.z, d = Math.hypot(dx, dz), move = Y.otterMoveSpeed * dt;
    if (d > 0.02) { pos.x += dx / d * Math.min(d, move); pos.z += dz / d * Math.min(d, move); }
    if (d > 0.3) Player.faceToward(at.x, at.z); else Player.faceToward(pos.x, step && step !== 'plate' ? at.faceZ : pos.z + 10);
    workT += dt;
    Player.doing = step && step !== 'plate' && d < 0.3 ? { clip: 'grab', done: 0.5 - 0.5 * Math.cos(workT * 7), seconds: workT } : null;

    // heads-up display
    const mins = Math.floor(clock / 60), secs = Math.floor(clock % 60);
    $('day-name').textContent = 'Tofu House · Day ' + Save.day;
    $('day-clock').textContent = clock > 0 ? 'Open ' + mins + ':' + String(secs).padStart(2, '0') : 'Closing';
    $('day-money').textContent = Save.money + ' coins';
    $('day-close').hidden = state !== 'open' || clock <= 0;
    const waiting = state === 'open' ? Orders.waiting : [];
    const key = waiting.map(c => c.id + (c.cooking ? 'c' : '')).join() + '|' + Minigames.busy;
    if (key !== shown) {
      shown = key;
      $('day-orders').innerHTML = waiting.map(c => '<button class="ticket' + (c.cooking ? ' cooking' : '') + '" data-id="' + c.id + '"' + (Minigames.busy ? ' disabled' : '') + '>' +
        '<em style="background:' + c.species.colour + '"></em><b>' + (Orders.special(c) >= 1 ? '★ ' : '') + c.dish.name + '</b><span>' + c.dish.needs.map(n => c.meat.includes(n) ? chip(n) : '<i class="tofu">tofu</i>').join('') + '</span>' +
        '<u><s></s></u><small>' + (c.cooking ? 'Cooking…' : (Orders.special(c) >= 1 ? "Chef's Special" : Orders.special(c) > 0 ? 'Half special' : 'Plain tofu') + ' · up to ' + Orders.fullPrice(c) + ' coins') + '</small></button>').join('') ||
        (state === 'open' ? '<p>' + (Orders.present ? 'Customers on their way…' : clock > 0 ? 'Waiting for customers…' : '') + '</p>' : '');
    }
    for (const c of waiting) { const bar = $('day-orders').querySelector('[data-id="' + c.id + '"] s'); if (bar) { const f = c.patience / Y.patienceSeconds; bar.style.width = (f * 100).toFixed(0) + '%'; bar.className = f < 0.3 ? 'low' : ''; } }
    if (toastLeft > 0) { toastLeft -= dt; if (toastLeft <= 0) $('day-toast').hidden = true; }
  }

  return { create, start, stop, update, get state() { return state; }, get clock() { return clock; }, cook, endNow: () => { clock = 0; } };
})();
