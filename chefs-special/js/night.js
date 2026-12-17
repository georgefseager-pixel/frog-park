// Night: the timer, what's in the van, and the end-of-night screen.
const Night = (() => {
  let T, D, district, timeLeft = 0, haul = [], total = 0, over = false, onRestart = null;
  const panel = document.getElementById('results'), titleEl = document.getElementById('results-title'), bodyEl = document.getElementById('results-body');

  function create(data, onRestart_) {
    D = data; T = data.tuning; district = data.districts[0]; onRestart = onRestart_;
    document.getElementById('next-night').addEventListener('click', () => onRestart());
  }

  function start() {
    timeLeft = T.night.lengthSeconds;
    haul = []; over = false;
    total = district.civilians;
    panel.hidden = true;
    document.getElementById('bottom').hidden = false;
    Civilians.spawn(total, district.species);
  }

  function update(dt) {
    if (over) return;
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; end('timer'); }
  }

  function addToVan(species) { haul.push(species); }

  // why: 'timer' (ran out) or 'van' (drove home). Being caught arrives with the police in Phase 3.
  function end(why) {
    if (over) return;
    over = true;
    Effects.sound('end');
    const sweep = haul.length === total;
    titleEl.textContent = sweep ? 'Clean sweep!' : haul.length ? 'Night over' : 'Night over: empty van';
    const counts = {};
    for (const s of haul) counts[s.id] = (counts[s.id] || 0) + 1;
    const lines = Object.keys(counts).map(id => { const s = D.species.find(x => x.id === id); return counts[id] + ' × ' + s.name + ' <span>' + s.flavour + '</span>'; });
    const mins = Math.floor(timeLeft / 60), secs = Math.floor(timeLeft % 60);
    bodyEl.innerHTML =
      '<p>' + (why === 'timer' ? 'Time ran out.' : 'You drove home with ' + mins + ':' + String(secs).padStart(2, '0') + ' left.') + '</p>' +
      '<p class="big">' + haul.length + ' of ' + total + ' in the van</p>' +
      (lines.length ? '<ul><li>' + lines.join('</li><li>') + '</li></ul>' : '') +
      (haul.length < total && Civilians.count('body') + (Actions.carried ? 1 : 0) > 0 ? '<p class="small">Bodies left outside the van were lost.</p>' : '');
    panel.hidden = false;
    document.getElementById('bottom').hidden = true;
  }

  function hud() {
    const mins = Math.floor(timeLeft / 60), secs = Math.floor(timeLeft % 60);
    Hud.night(mins + ':' + String(secs).padStart(2, '0'), timeLeft < 30, haul.length, total);
  }

  return {
    create, start, update, addToVan, end, hud,
    get over() { return over; },
    get vanFull() { return haul.length >= T.van.capacity; },
    get timeLeft() { return timeLeft; }
  };
})();
