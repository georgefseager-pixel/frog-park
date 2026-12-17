// Night: the timer, what's in the van, heat (alarms raised), and the end-of-night screen.
const Night = (() => {
  let T, D, district, plan, timeLeft = 0, haul = [], total = 0, over = false, onRestart = null;
  let heat = 0, everAlerted = false, extraSent = false, log = [], message = '', messageLeft = 0;
  const panel = document.getElementById('results'), titleEl = document.getElementById('results-title'), bodyEl = document.getElementById('results-body');

  function create(data, onRestart_) {
    D = data; T = data.tuning; district = data.districts[0]; onRestart = onRestart_;
    document.getElementById('next-night').addEventListener('pointerup', () => { if (over) onRestart(); });   // pointerup, not click: the touch controls swallow clicks
  }

  function start() {
    timeLeft = T.night.lengthSeconds;
    haul = []; over = false; heat = 0; everAlerted = false; extraSent = false; log = []; message = ''; messageLeft = 0;
    Upgrades.apply();
    plan = Upgrades.nightPlan(); district = plan.district;
    total = plan.civilians;
    panel.hidden = true;
    document.getElementById('bottom').hidden = false;
    Police.spawn(plan.patrols);
    Civilians.spawn(total, district.species);
  }

  function update(dt) {
    if (over) return;
    messageLeft = Math.max(0, messageLeft - dt);
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; end('timer'); }
  }

  function addToVan(species) { haul.push(species); }
  function say(text) { message = text; messageLeft = 3.5; log.push(text); }

  // someone has been alerted: the clean sweep is gone
  function noteAlerted(c) { everAlerted = true; say('A ' + c.species.name.toLowerCase() + ' saw ' + ({ take: 'you take someone', carry: 'you carrying a body', dash: 'you rushing about', clean: 'you scrubbing the street', body: 'a body', stain: 'a stain' }[c.why] || 'something') + '!'); }

  // An alarm: heat goes up, the nearest free officer comes to look, and enough heat brings another patrol.
  function alarm(pos, text, except) {
    heat++; everAlerted = true;
    say(text + '. Police are on their way.');
    Effects.sound('alarm');
    Police.dispatch(pos.x, pos.z, except);
    if (heat >= T.heat.extraPatrolAt && !extraSent) { extraSent = true; Police.addExtra(); say(text + '. Another patrol has arrived!'); }
  }
  function chaseStarted() {
    heat++; everAlerted = true;
    say('The police have seen you! Run, hide, or get to the van.');
    Effects.sound('alarm');
    if (heat >= T.heat.extraPatrolAt && !extraSent) { extraSent = true; Police.addExtra(); }
  }
  function chaseEnded() { if (!Police.chasing) say('You lost them.'); }

  // why: 'timer' (ran out), 'van' (drove home), 'escape' (reached the van while chased) or 'caught'.
  function end(why) {
    if (over) return;
    over = true;
    if (why !== 'caught') for (const s of haul) Save.addStock(s.id, 1);   // the haul becomes tomorrow's ingredients
    Effects.sound(why === 'caught' ? 'caught' : 'end');
    // stars: a good haul, never noticed, and home with time to spare. A full van with nobody alerted is a clean sweep.
    const G = T.progression, home = why !== 'caught', want = Math.ceil(T.van.capacity * G.haulShare);
    const got = [home && haul.length >= want, home && !everAlerted && haul.length > 0, home && why === 'van' && haul.length > 0 && timeLeft >= G.timeLeftSeconds];
    const stars = got.filter(Boolean).length, sweep = home && why !== 'escape' && haul.length >= T.van.capacity && !everAlerted;
    const coins = stars * G.coinsPerStar + (sweep ? G.cleanSweepCoins : 0);
    const wasOpen = D.districts.filter(Upgrades.open);
    Save.noteNight(stars, home, sweep); Save.bonus(coins);
    const opened = D.districts.filter(d => Upgrades.open(d) && !wasOpen.includes(d));
    titleEl.textContent = why === 'caught' ? 'Caught!' : why === 'escape' ? 'Escaped!' : sweep ? 'Clean sweep!' : haul.length ? 'Night over' : 'Night over: empty van';
    const counts = {};
    for (const s of haul) counts[s.id] = (counts[s.id] || 0) + 1;
    const lines = Object.keys(counts).map(id => { const s = D.species.find(x => x.id === id); return counts[id] + ' × ' + s.name + ' <span>' + s.flavour + '</span>'; });
    const mins = Math.floor(timeLeft / 60), secs = Math.floor(timeLeft % 60), clock = mins + ':' + String(secs).padStart(2, '0');
    const lead = why === 'caught' ? 'The police got you. Tonight\'s haul is lost.' : why === 'escape' ? 'You got away in the van with ' + clock + ' left.' : why === 'timer' ? 'Time ran out.' : 'You drove home with ' + clock + ' left.';
    bodyEl.innerHTML = '<p>' + lead + '</p>' +
      (why === 'caught' ? '<p class="big lost">' + haul.length + ' lost</p>' : '<p class="big">' + haul.length + ' in the van (it holds ' + T.van.capacity + ')</p>' + (lines.length ? '<ul><li>' + lines.join('</li><li>') + '</li></ul>' : '')) +
      (home ? '<p class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p><p class="small">' + (got[0] ? '★' : '☆') + ' ' + want + ' or more in the van &nbsp; ' + (got[1] ? '★' : '☆') + ' never noticed &nbsp; ' + (got[2] ? '★' : '☆') + ' drove home with 0:' + G.timeLeftSeconds + ' to spare</p>' : '') +
      (coins ? '<p class="small">' + (sweep ? 'Clean sweep bonus and stars' : 'Stars') + ': +' + coins + ' coins</p>' : '') +
      opened.map(d => '<p class="big unlock">' + d.name + ' is open! Pick it in the shop after tomorrow\'s service.</p>').join('') +
      '<p class="small">' + (everAlerted ? 'Alarms raised: ' + heat + (haul.length >= T.van.capacity && why !== 'caught' ? ' (no clean sweep once anyone is alerted)' : '') : 'Nobody noticed a thing.') + '</p>' +
      (why !== 'caught' && Civilians.count('stashed') ? '<p class="small">' + Civilians.count('stashed') + ' stashed and left behind.</p>' : '') +
      (why !== 'caught' && haul.length ? '<p class="small">Into the pantry for tomorrow.</p>' : '<p class="small">Nothing new for the pantry.</p>') +
      (log.length ? '<p class="small log">' + log.slice(-4).join('<br>') + '</p>' : '');
    panel.hidden = false;
    document.getElementById('bottom').hidden = true;
  }

  function hud() {
    const mins = Math.floor(timeLeft / 60), secs = Math.floor(timeLeft % 60);
    Hud.night(mins + ':' + String(secs).padStart(2, '0'), timeLeft < 30, haul.length, T.van.capacity, district.name + ' · night ' + (Save.nights + 1));
    Hud.danger(heat, Police.chasing, messageLeft > 0 ? message : '');
  }

  return {
    create, start, update, addToVan, end, hud, alarm, noteAlerted, chaseStarted, chaseEnded,
    get over() { return over; },
    get haul() { return haul; },
    get heat() { return heat; },
    get district() { return district; },
    get everAlerted() { return everAlerted; },
    get vanFull() { return haul.length >= T.van.capacity; },
    get timeLeft() { return timeLeft; }
  };
})();
