// faces.js — painted faces: a library of forty, each a face painted once and shared out among the
// cast by gender and skin tone, so that hardly any two students in a year look alike.
//
// Each face is two files: the face itself (brows painted out, irises a plain grey) and a mask
// whose red is the brow strokes and whose green the irises. The brows are filled with the
// character's own brow colour and the irises with their own eye colour, so a face suits any hair
// and any eyes. The painting is matched to the character's exact skin as it is drawn.
//
// Faces load in the background; until a face is here its owner wears the drawn face (character.js),
// and when it comes, everyone wearing it is repainted.
GW.faces = (function () {
  const api = {};
  // band 0 very pale .. 6 deep brown; the colour each band's faces were matched to
  const TONE = ["#e2d6c8", "#e4cbbb", "#d8bba2", "#c6a88a", "#ad8a68", "#8c6a50", "#674a38"];
  const BAND = { f01: 0, f02: 0, f03: 0, f04: 0, f05: 0, f06: 1, f07: 1, f08: 1, f09: 2, f10: 2, f11: 2, f12: 3, f13: 3, f14: 3, f15: 4, f16: 4, f17: 5, f18: 5, f19: 6, f20: 6, m01: 0, m02: 0, m03: 0, m04: 0, m05: 0, m06: 1, m07: 1, m08: 1, m09: 2, m10: 2, m11: 2, m12: 3, m13: 3, m14: 3, m15: 4, m16: 4, m17: 5, m18: 5, m19: 6, m20: 6 };
  const KEYS = "f01 f02 f03 f04 f05 f06 f07 f08 f09 f10 f11 f12 f13 f14 f15 f16 f17 f18 f19 f20 m01 m02 m03 m04 m05 m06 m07 m08 m09 m10 m11 m12 m13 m14 m15 m16 m17 m18 m19 m20".split(" ");
  const LIB = KEYS.map((k) => ({ k, g: k[0], t: BAND[k] }));
  function rgb(hex) { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }
  function bandOf(skin) {
    const s = rgb(skin); let best = 0, bd = 9;
    TONE.forEach((t, i) => { const c = rgb(t), d = Math.hypot(s[0] - c[0], s[1] - c[1], s[2] - c[2]); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  api.has = (k) => KEYS.indexOf(k) >= 0;
  // a face for this look: the gender's faces in its band, one nobody else has if possible, then the bands either side
  api.pick = function (look, gender, used, seed) {
    const t = bandOf(look.skin || "#e2d6c8"), g = gender === "m" ? "m" : "f";
    for (const spread of [0, 1, 2, 6]) {
      const pool = LIB.filter((f) => f.g === g && Math.abs(f.t - t) <= spread);
      const fresh = pool.filter((f) => !used || !used.has(f.k));
      const from = fresh.length ? fresh : spread >= 2 ? pool : [];
      if (from.length) { const f = from[Math.abs(Math.floor(seed)) % from.length]; if (used) used.add(f.k); return f.k; }
    }
    return null;
  };
  // how many faces suit this look (the mirror's "another face" steps through them)
  api.count = function (look, gender) {
    const t = bandOf(look.skin || "#e2d6c8"), g = gender === "m" ? "m" : "f";
    return LIB.filter((f) => f.g === g && f.t === t).length;
  };
  // the cast: every student a face, as few repeats as the library allows (same seed, same faces)
  api.assign = function (students) {
    const used = new Set();
    for (const st of students) {
      if (!st.look || st.look.faceFixed) continue;
      st.look.face = api.pick(st.look, st.gender, used, st.look.seed || st.id * 7919);
    }
  };
  // a face that still suits this look (the player can change their skin in the mirror)
  api.ensure = function (look, gender) {
    if (!look || !gender) return look;
    const f = look.face && LIB.find((x) => x.k === look.face);
    if (!f || f.g !== (gender === "m" ? "m" : "f") || f.t !== bandOf(look.skin || "#e2d6c8")) look.face = api.pick(look, gender, null, look.seed || 101);
    return look;
  };

  // ---------- Loading ----------
  const ready = {}, loading = {}, tinted = {};
  const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function split(mask) {
    const w = mask.naturalWidth, h = mask.naturalHeight;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"); x.drawImage(mask, 0, 0);
    const d = x.getImageData(0, 0, w, h).data;
    const out = [0, 1].map(() => { const k = document.createElement("canvas"); k.width = w; k.height = h; return k; });
    out.forEach((k, ch) => {
      const kx = k.getContext("2d"), o = kx.createImageData(w, h), od = o.data;
      for (let i = 0; i < d.length; i += 4) { od[i] = od[i + 1] = od[i + 2] = 255; od[i + 3] = d[i + ch]; }
      kx.putImageData(o, 0, 0);
    });
    return { brow: out[0], iris: out[1] };
  }
  api.load = function (k) {
    if (!api.has(k)) return Promise.resolve(null);
    if (!loading[k]) loading[k] = Promise.all([img("art/faces/" + k + ".webp"), img("art/faces/" + k + "_m.webp")]).then(([base, mask]) => {
      ready[k] = Object.assign({ base, t: LIB.find((f) => f.k === k).t }, split(mask));
      refresh(k);
      return ready[k];
    }).catch(() => null);
    return loading[k];
  };
  api.loadAll = function (looks) { const ks = [...new Set(looks.map((l) => l && l.face).filter(Boolean))]; ks.forEach(api.load); };
  // the parts of a face, its skin matched to this look's (null until it has loaded)
  api.get = function (k, look) {
    const F = ready[k];
    if (!F) { api.load(k); return null; }
    const skin = look && look.skin ? "#" + new THREE.Color(look.skin).getHexString() : TONE[F.t];
    const key = k + skin;
    if (!tinted[key]) {
      const a = rgb(skin), b = rgb(TONE[F.t]), gain = a.map((v, i) => v / Math.max(0.02, b[i]));
      const w = F.base.naturalWidth, c = document.createElement("canvas"); c.width = c.height = w;
      const x = c.getContext("2d"); x.drawImage(F.base, 0, 0);
      if (gain.some((v) => Math.abs(v - 1) > 0.01)) {
        const im = x.getImageData(0, 0, w, w), d = im.data;
        for (let i = 0; i < d.length; i += 4) { d[i] = Math.min(255, d[i] * gain[0]); d[i + 1] = Math.min(255, d[i + 1] * gain[1]); d[i + 2] = Math.min(255, d[i + 2] * gain[2]); }
        x.putImageData(im, 0, 0);
      }
      tinted[key] = c;
    }
    return { base: tinted[key], brow: F.brow, iris: F.iris };
  };
  // everyone wearing this face, repainted now it's here
  function refresh(k) {
    if (!GW.scene) return;
    const done = new Set();
    GW.scene.traverse((o) => {
      for (const m of [].concat(o.material || [])) {
        const L = m.userData && m.userData.faceLook;
        if (!L || L.face !== k || m.userData.facePainted || done.has(m)) continue;
        done.add(m);
        const old = m.map, tex = makeCharacterFaceTexture(L, old && old.image ? old.image.width : 512);
        m.map = tex; m.emissiveMap = tex; m.needsUpdate = true;
        m.userData.facePainted = true;
        if (old) old.dispose();
      }
    });
  }
  return api;
})();
