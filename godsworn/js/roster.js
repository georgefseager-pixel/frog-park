// roster.js: the year's people, designed by hand (a first one, for now). Each entry takes the
// place of a dealt student of its house: their name, nature, face and dress are the entry's, and
// they have a painted portrait, shown when you talk to them and in the journal. Whatever is
// one-of-a-kind about them (a gold half-mask) is taken off anyone else the deal gave it to.
//
// The deal still settles everything else: friendships, rivalries, secrets, sweethearts, fates.
GW.roster = (function () {
  const api = {};
  api.PEOPLE = [
    {
      key: "sabine", first: "Sabine", house: "aurel", gender: "f", traits: ["proud", "cunning"],
      about: "Wears a gold half-mask over the left of her face and has never once been seen without it. "
        + "Aurel to the bone: she would rather be stared at than overlooked, and she makes sure of it.",
      portrait: "art/portraits/sabine.webp",
      // the whole look, fixed (the portrait was drawn from it): face, hair, dress and all
      look: {"skin": "#d8bba2", "hair": "#6a1a32", "hairStyle": "long", "hairFlip": true, "peaks": 0.996, "eye": ["#d8aa55", "#a1702a", "#5a3c14", "#2a1c0a"], "open": 0.3337, "smoke": 0.7427, "tired": 0.3782, "wing": 0.5778, "browLift": 0.0001, "browInner": 0, "browThick": 0.6142, "mouth": [0.03, 0.004], "full": 1.1921, "jaw": 0.9768, "freckles": 0, "mole": null, "scar": null, "flush": 0, "fringeShade": 0.7047, "lining": 9071146, "liningDark": 6309912, "metal": [13214554, 9268276], "gem": 5904922, "cord": 8010266, "sash": 4862992, "lower": "skirt", "height": 0.9613, "width": 0.927, "seed": 20148, "brow": "#42101f", "cheek": 1.0046, "chin": 0.8449, "chinLen": 1.0354, "browW": 0.9724, "nose": 0.9278, "noseLen": 0.8319, "eyeSize": 0.9553, "eyeSet": 0.0021, "eyeTilt": -0.0083, "arch": 0.8744, "mouthW": 1.0216, "specs": null, "earring": "drop", "robeLen": 0.959, "mantle": "hood", "clasp": "brooch", "kimono": 11050124, "sleeve": "narrow", "scarf": null, "vest": null, "gloves": false, "satchel": 3811870, "boots": 4863012, "cut": "pale", "front": "open", "robe": 11051156, "robeEdge": 6707274, "hemBand": 9071146, "cuff": 9071146, "facing": 9071146, "trousers": 3947062, "tallBoots": false, "mark": "stripe", "markCol": 9071146, "facewear": "halfmask", "faceSide": 1, "hat": null, "face": "f11", "faceFixed": true},
      unique: ["facewear"],
    },
  ];
  // a portrait in its frame: the figure over their house's colour, the house crest faint behind them
  api.frame = function (el, st) {
    const H = GW.cast.house(st);
    el.style.background = "url(" + st.portrait + ") center top / cover no-repeat, "
      + "linear-gradient(180deg, rgba(18, 14, 18, 0.5), rgba(18, 14, 18, 0.78)), "
      + "url(art/crests/" + H.id + ".webp) center 30% / 92% no-repeat, " + H.css;
    el.style.borderColor = H.css;
    el.classList.add("drawn", "framed");
  };
  // after the deal: the first dealt student of each entry's house and gender becomes them
  api.apply = function (students) {
    const C = GW.cast, taken = new Set();
    for (const P of api.PEOPLE) {
      const st = students.find((s) => s.house === P.house && !taken.has(s.id) && s.gender === P.gender)
        || students.find((s) => s.house === P.house && !taken.has(s.id));
      if (!st) continue;
      taken.add(st.id);
      Object.assign(st, { first: P.first, gender: P.gender, traits: P.traits.slice(), full: P.first + " " + C.HOUSE[P.house].name,
        about: P.about, portrait: P.portrait, roster: P.key });
      st.look = Object.assign({}, P.look, { faceSize: st.look.faceSize || 512 });
      const look = st.look;
      // one of a kind: nobody else wears it
      for (const k of P.unique || []) for (const o of students) if (o !== st && o.look[k] === look[k]) delete o.look[k];
    }
    // a name used once only
    const mine = new Set(api.PEOPLE.map((P) => P.first));
    for (const o of students) if (!o.roster && mine.has(o.first)) {
      const pool = C.NAMES[o.gender].filter((n) => !students.some((s) => s.first === n));
      o.first = pool[o.id % pool.length]; o.full = o.first + " " + C.HOUSE[o.house].name;
    }
  };
  return api;
})();
