// Actions: works out what the Use button does right now (take, pick up, drop, load the van,
// drive home, hide, leave) and runs it. Some need a press, some need holding while a ring fills.
const Actions = (() => {
  let T, B, carried = null, current = null, progress = 0, needRelease = false;
  const ring = document.getElementById('ring'), ringFill = document.getElementById('ring-fill');
  const CIRC = 2 * Math.PI * 22;

  function create(block, tuning) { B = block; T = tuning; }

  function nearVan(pos) {
    const v = B.van, dx = Math.max(Math.abs(pos.x - v.x) - v.length / 2, 0), dz = Math.max(Math.abs(pos.z - v.z) - v.width / 2, 0);
    return Math.hypot(dx, dz) <= T.van.loadRange;
  }

  // The one thing Use would do now: { id, text, button, hold (seconds, 0 = just press), at (where to draw the ring), ... }
  function choose() {
    const pos = Player.position;
    if (Player.hidden) return { id: 'leave', text: 'Leave the ' + Hiding.current.type, button: 'Leave', hold: 0, run: () => Hiding.leave() };

    if (carried) {
      if (nearVan(pos)) {
        if (Night.vanFull) return { id: 'full', text: 'The van is full', button: 'Full', hold: 0, run: () => {} };
        return { id: 'load', text: 'Load the ' + carried.species.name.toLowerCase() + ' into the van', button: 'Load', hold: 0, run: load };
      }
      const bin = Hiding.nearest(pos);
      if (bin && bin.data.type !== 'doorway' && !bin.stashed) return { id: 'stash', target: bin, text: 'Stash the ' + carried.species.name.toLowerCase() + ' in the ' + bin.data.type, button: 'Stash', hold: 0, run: () => stash(bin) };
      return { id: 'drop', text: 'Drop the ' + carried.species.name.toLowerCase(), button: 'Drop', hold: 0, run: drop };
    }

    const civ = Civilians.nearest(pos, T.take.range, Civilians.takeable);
    if (civ) {
      const behind = Civilians.isBehind(civ, pos);
      return {
        id: 'take', target: civ, text: 'Take the ' + civ.species.name.toLowerCase() + (behind ? ' (from behind: quicker)' : ''), button: 'Take',
        hold: T.take.durationSeconds * (behind ? T.take.fromBehindMultiplier : 1), at: civ.group.position,
        begin: () => Civilians.grab(civ), cancel: () => Civilians.release(civ), run: () => take(civ)
      };
    }
    const body = Civilians.nearest(pos, T.carry.pickUpRange, ['body']);
    if (body) return { id: 'pickup', target: body, text: 'Pick up the ' + body.species.name.toLowerCase(), button: 'Pick up', hold: T.carry.pickUpSeconds, at: body.group.position, run: () => pickUp(body) };

    if (nearVan(pos) && Police.chasing) return { id: 'escape', text: 'Escape in the van!', button: 'Escape', hold: T.van.escapeHoldSeconds, at: B.van, run: () => Night.end('escape') };
    if (nearVan(pos)) return { id: 'drive', text: 'Drive home (ends the night)', button: 'Drive', hold: T.van.driveHomeHoldSeconds, at: B.van, run: () => Night.end('van') };

    const stain = Effects.nearestStain(pos, T.clean.range);
    const spotNear = Hiding.nearest(pos);
    const stainNearer = stain && (!spotNear || Math.hypot(stain.x - pos.x, stain.z - pos.z) <= Math.hypot(spotNear.data.x - pos.x, spotNear.data.z - pos.z));
    // a stain and a hiding spot both in reach: Use goes to whichever is nearer
    if (stainNearer && !Police.chasing) return { id: 'clean', target: stain, text: 'Clean up the mess', button: 'Clean', hold: T.clean.durationSeconds, at: stain,
      tick: done => { Effects.scrub(stain, done); if (Math.random() < 0.25) Effects.sound('scrub'); }, cancel: () => Effects.scrub(stain, 0), run: () => Effects.wipe(stain) };

    const spot = Hiding.nearest(pos);
    if (spot && spot.stashed) return { id: 'unstash', target: spot, text: 'Take the ' + spot.stashed.species.name.toLowerCase() + ' out of the ' + spot.data.type, button: 'Take out', hold: T.carry.pickUpSeconds, at: spot.data, run: () => unstash(spot) };
    if (spot) return { id: 'hide', target: spot, text: 'Hide in the ' + spot.data.type, button: 'Hide', hold: 0, run: () => Hiding.enter(spot) };
    return null;
  }

  function take(civ) {
    Civilians.knockOut(civ);
    Effects.take(civ.group.position.x, civ.group.position.z);
    Perception.noteTake();
    Perception.noise(civ.group.position.x, civ.group.position.z, T.perception.takeNoiseRadius);
    Player.hop();
  }
  function pickUp(body) { Civilians.pickUp(body); carried = body; Player.carrying = true; Effects.sound('pickup'); }
  function drop() {
    const d = T.carry.dropDistance;
    Civilians.dropAt(carried, Player.position.x + Math.sin(Player.facing) * d, Player.position.z + Math.cos(Player.facing) * d);
    carried = null; Player.carrying = false; Effects.sound('drop');
  }
  function stash(spot) {
    Civilians.stash(carried);
    Hiding.stash(spot, carried);
    carried = null; Player.carrying = false; Effects.sound('drop');
  }
  function unstash(spot) {
    carried = Hiding.unstash(spot);
    Civilians.unstash(carried);
    Player.carrying = true; Effects.sound('pickup');
  }
  function load() {
    Civilians.store(carried);
    Night.addToVan(carried.species);
    carried = null; Player.carrying = false; Effects.sound('load');
  }

  function stopHold() {
    if (current && progress > 0 && current.cancel) current.cancel();
    progress = 0;
    Player.busy = false;
  }

  function update(dt) {
    const held = Input.interactHeld(), pressed = Input.interactPressed();
    if (!held) needRelease = false;

    const next = choose();
    // a different action (or a different target) than last frame: abandon any half-done hold
    if (!next || !current || next.id !== current.id || next.target !== current.target) stopHold();
    else { next.begun = current.begun; }
    current = next;

    if (!current) { Hud.prompt('', 'Use', false); ring.hidden = true; Player.doing = null; return; }
    Hud.prompt(current.text, current.button, current.hold > 0);

    if (current.hold > 0) {
      if (held && !needRelease) {
        if (progress === 0 && current.begin) current.begin();
        progress += dt;
        if (current.tick) current.tick(Math.min(1, progress / current.hold));
        Player.busy = true;
        if (current.target && current.at) Player.faceToward(current.at.x, current.at.z);
        if (progress >= current.hold) { const done = current; progress = 0; Player.busy = false; needRelease = true; current = null; done.run(); }
      } else stopHold();
    } else if (pressed && !needRelease) { needRelease = true; current.run(); current = null; }

    // tell the otter what it's doing, so it can act it out
    const CLIP = { take: 'grab', pickup: 'pickup', unstash: 'pickup', clean: 'scrub' };
    Player.doing = current && progress > 0 && CLIP[current.id] ? { clip: CLIP[current.id], done: progress / current.hold, seconds: progress } : null;

    // the progress ring, drawn over whatever is being taken or picked up
    const showing = current && current.hold > 0 && progress > 0;
    ring.hidden = !showing;
    if (showing) {
      const s = GameCamera.toScreen(current.at.x, 1.7, current.at.z);
      ring.style.left = s.x + 'px'; ring.style.top = s.y + 'px';
      ringFill.style.strokeDashoffset = (CIRC * (1 - progress / current.hold)).toFixed(1);
    }
  }

  function reset() { carried = null; current = null; progress = 0; needRelease = false; Player.carrying = false; Player.busy = false; ring.hidden = true; }

  return { create, update, reset, get carried() { return carried; },
    get takeProgress() { return current && current.id === 'take' && current.hold > 0 ? Math.min(1, progress / current.hold) : 0; },
    get cleaning() { return !!current && current.id === 'clean' && progress > 0; },
    get taking() { return !!current && current.id === 'take' && progress > 0; }, get progress() { return progress; } };
})();
