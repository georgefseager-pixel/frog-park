// ============================================================
// suspicion.js — what the neighbours have noticed
// ============================================================
// The meter (top right) fills up when customers see something they
// shouldn't:
//   • you leading a "tour guest" into the kitchen (only people sitting
//     near the pass can see in)
//   • blood on your apron (scrub it off at the sink!)
//   • a victim limping about, or being dragged back (very fast!)
//   • chained staff shouting for help (see staff.js); anyone can hear that
//   • someone giving up on their "tour" (a small jump)
// It drains slowly while nobody's looking. If it fills up, or a victim
// makes it out of the front door, the police shut the restaurant down.
//
// Witnesses raise an eyebrow (🤨) over their heads while they're watching.

const Suspicion = {
  value: 0,
  rising: false,

  init() {
    this.el = document.getElementById("suspicion");
    this.fillEl = document.getElementById("suspicion-fill");
    this.faceEl = document.getElementById("suspicion-face");
    this.reset();
  },

  reset() {
    this.value = 0;
    this.caught = false;
    this.render();
  },

  add(n) {
    this.value = Math.min(100, this.value + n);
    Sound.suspicious();
    this.el.classList.remove("jolt");
    void this.el.offsetWidth;
    this.el.classList.add("jolt");
    this.render();
  },

  // Customers who could see what you're up to: in the dining room or the
  // queue, and not busy being lured themselves
  witnesses(x, z, range) {
    const out = [];
    for (const party of Customers.parties) {
      if (party.lured || party.state === "leaving" || party.state === "arriving" || party.state === "seating") continue;
      for (const c of party.members) {
        if (Math.hypot(c.pos.x - x, c.pos.z - z) < range) { out.push(party); break; }
      }
    }
    return out;
  },

  update(dt, player) {
    let rate = 0;
    const seen = new Set();
    const zone = World.zoneAt(player.pos.x, player.pos.z);
    const out = zone === "dining" || zone === "outside";
    // the kitchen's open to the dining room through the pass, but only
    // people sitting near it can see in
    const nearPass = zone === "kitchen" && player.pos.z > -5.5;

    const lure = Customers.leading && Customers.leading.lured ? Customers.leading.members[0] : null;
    if (lure) {
      const w = out ? this.witnesses(lure.pos.x, lure.pos.z, 9) : nearPass ? this.witnesses(lure.pos.x, lure.pos.z, 5).filter((p) => p.members[0].pos.z < 2) : [];
      rate += (out ? 2.5 : 1.5) * Math.min(2, w.length);
      w.forEach((p) => seen.add(p));
    }
    if (player.bloody) {
      const w = out ? this.witnesses(player.pos.x, player.pos.z, 7) : nearPass ? this.witnesses(player.pos.x, player.pos.z, 4.5) : [];
      rate += (out ? 4 : 1.5) * Math.min(2, w.length);
      w.forEach((p) => seen.add(p));
    }
    // a bleeding customer hobbling past, or being dragged off: that's noticed
    for (const party of Customers.parties) {
      if (party.state !== "escaping" && party.state !== "dragged") continue;
      const c = party.members[0], vz = World.zoneAt(c.pos.x, c.pos.z);
      const vOut = vz === "dining" || vz === "outside";
      const vNearPass = vz === "kitchen" && c.pos.z > -5.5;
      const w = vOut ? this.witnesses(c.pos.x, c.pos.z, 9) : vNearPass ? this.witnesses(c.pos.x, c.pos.z, 5).filter((p) => p.members[0].pos.z < 2) : [];
      rate += (party.wounded || party.state === "dragged" ? 22 : 12) * Math.min(2, w.length);
      w.forEach((p) => seen.add(p));
    }
    // staff left slumped too long start shouting for help: anyone could hear
    for (const party of Customers.parties) {
      if (party.state === "chained" && party.shouting) rate += 1.5;
    }
    for (const p of seen) {
      if (!(p.alarm > 0)) Sound.suspicious();
      p.alarm = 0.5;
    }

    this.rising = rate > 0;
    if (rate > 0) this.value += rate * dt;
    else this.value -= 1.2 * dt;
    this.value = Math.max(0, Math.min(100, this.value));
    this.render();
    if ((this.value >= 100 || Customers.escapedName) && !this.caught) {
      this.caught = true;
      return true;   // busted!
    }
    return false;
  },

  render() {
    const v = this.value;
    this.fillEl.style.width = v + "%";
    this.fillEl.style.background = v < 40 ? "#7ad36b" : v < 70 ? "#f2c14e" : "#e0372e";
    this.faceEl.textContent = v < 25 ? "😊" : v < 50 ? "🤔" : v < 75 ? "🤨" : "🚨";
    this.el.classList.toggle("rising", this.rising);
    this.el.classList.toggle("danger", v >= 75);
  },
};
