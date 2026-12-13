// ============================================================
// cast.js — the forty first-years, dealt from the year's seed
// ============================================================
// Eight great houses each send five candidates. Only one from each house
// goes home as its heir, so your sharpest rivals share your name.
// You are the fifth of whichever house you were born to (Halloran, unless
// you chose otherwise at the gate: GW.cast.setPlayerHouse).
//
// GW.cast.generate(seed) fills:
//   GW.cast.students   39 people: { id, first, house, gender, traits, look, pace, ... }
//   GW.cast.groups     cliques of friends who keep together (arrays of ids)
// Each student also has relations to others: friend, rival, sweetheart.

GW.cast = (function () {
  const api = { students: [], groups: [], byId: {} };

  const METALS = {
    gold: [0xc9a35a, 0x8d6c34], silver: [0xb8bcc4, 0x7a7e88], bronze: [0xa8783f, 0x6e4c24],
    copper: [0xb87150, 0x7a4129], iron: [0x6d6f75, 0x404248],
  };
  // skin tones, palest to deepest; hair colours; eye colours (iris centre to rim)
  const SKIN = ["#e8ddd2", "#e2d6c8", "#e4cbbb", "#d8bba2", "#c6a88a", "#ad8a68", "#8c6a50", "#674a38"];
  const HAIR = {
    black: "#1d1819", darkBrown: "#2e2320", brown: "#46352c", chestnut: "#5a3524", auburn: "#6e3220",
    ginger: "#9a5230", darkBlond: "#8a7048", blond: "#b89d68", platinum: "#cfc6b4", ash: "#7d776f",
    raven: "#13161f", mahogany: "#4a1f1c", copper: "#a4492a", strawberry: "#b8714c", honey: "#a07836", sandy: "#a48c62",
    steel: "#5c6068", white: "#dcdad4",
    // the uncanny colours: god-touched, the year says, or dyed to look it
    snow: "#eceae4", silver: "#b9c0cc", ice: "#9fd0ea", sky: "#4f9fe0", midnight: "#2d3d8e", violet: "#6c3fb0",
    lavender: "#ae94dc", rose: "#e889b4", magenta: "#c02d86", crimson: "#a81f30",
    forest: "#1d4a32", moss: "#4f6e2a", emerald: "#1f8a4c", jade: "#3fae7a", teal: "#21958f", mint: "#7fd3b2", seafoam: "#9ee0c8", lime: "#9fd04a",
    gold: "#d9b13c", orange: "#de7524", coral: "#e8705e", scarlet: "#cc2c2a", wine: "#6a1a32", plum: "#5c2452",
    lilac: "#c9aee8", blush: "#f2c2cf", peach: "#f0b48c", cobalt: "#2b58cc", indigo: "#3b2b7c", cyan: "#5ed6e0",
  };
  // more of both, dealt from a stream of their own (so the colours already dealt in old saves mostly stay)
  const UNCANNY2 = ["gold", "orange", "coral", "scarlet", "wine", "plum", "lilac", "blush", "peach", "cobalt", "indigo", "cyan"];
  const SHADES = { black: ["raven"], darkBrown: ["mahogany"], brown: ["mahogany"], chestnut: ["copper", "mahogany"], auburn: ["copper"],
    ginger: ["strawberry", "copper"], darkBlond: ["honey", "sandy"], blond: ["honey", "sandy"], platinum: ["white"], ash: ["steel"] };
  const UNCANNY = ["snow", "silver", "ice", "sky", "midnight", "violet", "lavender", "rose", "magenta", "crimson", "teal", "mint", "emerald", "jade", "lime", "moss", "forest", "seafoam"];
  const PALE = { white: 1, sandy: 1, honey: 1, gold: 1, lilac: 1, blush: 1, peach: 1, cyan: 1, coral: 1, platinum: 1, blond: 1, snow: 1, silver: 1, ice: 1, sky: 1, lavender: 1, rose: 1, mint: 1, lime: 1, seafoam: 1, jade: 1 };
  // brows take the hair colour, darker (pale and bright colours rather less so)
  function browFor(hairName) {
    const b = new THREE.Color(HAIR[hairName] || HAIR.brown).multiplyScalar(PALE[hairName] ? 0.72 : 0.63);
    return "#" + b.getHexString();
  }
  const EYES = {
    grey: ["#8d989d", "#59646a", "#2e3438", "#1e2225"], blue: ["#9ab3cc", "#4f6f93", "#2a3c55", "#1a2230"],
    green: ["#9fb08a", "#5c7150", "#33402c", "#1d241a"], hazel: ["#b39a6a", "#7a6540", "#45381f", "#241d10"],
    brown: ["#8a6a50", "#5a4030", "#33241a", "#1c140e"], amber: ["#d8aa55", "#a1702a", "#5a3c14", "#2a1c0a"],
    dark: ["#4c3c34", "#30241e", "#1c1512", "#100c0a"], violet: ["#a495b8", "#6c5a86", "#3c3050", "#211a2c"],
  };

  // weights: skin index weights, hair weights, eye weights
  api.HOUSES = [
    { id: "halloran", name: "Halloran", motto: "Steady hands.", lining: 0x3c4868, dark: 0x2c3550, metal: "gold", gem: 0x3a2140, cord: 0x7d2a2a, sash: 0x232a3d,
      css: "#6f82b4", about: "Steady, honest, and lately rather poor, which the others have noticed.",
      skin: [2, 3, 2, 2, 1, 1, 1, 0], hair: { brown: 3, darkBrown: 3, chestnut: 2, black: 1, auburn: 1 }, eye: { grey: 3, blue: 2, brown: 2, hazel: 1 } },
    { id: "ashgrave", name: "Ashgrave", motto: "We endure.", lining: 0x4a4d55, dark: 0x33353b, metal: "silver", gem: 0x20242a, cord: 0x2c2c30, sash: 0x1c1c20,
      css: "#9aa0ab", about: "Old, cold and patient. They held the northern passes while the others were still herding goats, and have never let anyone forget it.",
      skin: [4, 3, 1, 0, 0, 0, 0, 0], hair: { black: 4, ash: 2, platinum: 2, darkBrown: 1 }, eye: { grey: 4, blue: 2, violet: 1 } },
    { id: "morrow", name: "Morrow", motto: "Blood remembers.", lining: 0x6e2430, dark: 0x4c1820, metal: "gold", gem: 0x3a0f14, cord: 0x2a1414, sash: 0x3a1418,
      css: "#c4525f", about: "Soldiers and duellists. A Morrow never forgets a slight, and never lets one go unanswered.",
      skin: [1, 2, 3, 2, 1, 1, 0, 0], hair: { auburn: 3, chestnut: 2, darkBrown: 2, ginger: 2, black: 1 }, eye: { brown: 2, hazel: 2, green: 2, grey: 1 } },
    { id: "thornwick", name: "Thornwick", motto: "Patience has teeth.", lining: 0x3a5a3a, dark: 0x284028, metal: "bronze", gem: 0x1c2e1a, cord: 0x5a5a24, sash: 0x24301e,
      css: "#78a66e", about: "Poisoners, physicians and gardeners, which they insist are the same trade.",
      skin: [1, 1, 2, 2, 2, 1, 1, 0], hair: { darkBrown: 3, brown: 2, chestnut: 2, darkBlond: 1, black: 1 }, eye: { green: 4, hazel: 2, brown: 1 } },
    { id: "corvane", name: "Corvane", motto: "Seen, not heard.", lining: 0x4f3866, dark: 0x37264a, metal: "silver", gem: 0x2a1838, cord: 0x3a2850, sash: 0x241a30,
      css: "#a283c9", about: "Spymasters to three dead kings. Nobody has ever caught a Corvane lying, which is exactly what worries people.",
      skin: [3, 2, 1, 1, 1, 0, 0, 0], hair: { black: 5, darkBrown: 2, ash: 1 }, eye: { dark: 2, violet: 2, grey: 2, brown: 1 } },
    { id: "aurel", name: "Aurel", motto: "Let them look.", lining: 0x8a6a2a, dark: 0x604818, metal: "gold", gem: 0x5a1a1a, cord: 0x7a3a1a, sash: 0x4a3410,
      css: "#d4aa52", about: "The richest of the eight, and the most beautiful, if you ask them. Everyone does.",
      skin: [0, 1, 1, 2, 3, 2, 1, 1], hair: { blond: 4, darkBlond: 2, platinum: 1, chestnut: 1, brown: 1 }, eye: { amber: 3, hazel: 2, brown: 2, blue: 1 } },
    { id: "pell", name: "Pell", motto: "By tide and toll.", lining: 0x2f5f63, dark: 0x1f4245, metal: "copper", gem: 0x13302f, cord: 0xb46a45, sash: 0x183236,
      css: "#5fa8ad", about: "Merchant blood that bought its way into the peerage two generations ago. The others haven't forgiven them for it, or for being right about money.",
      skin: [0, 0, 1, 1, 2, 3, 3, 3], hair: { black: 4, darkBrown: 3, brown: 1 }, eye: { brown: 3, dark: 3, hazel: 1, amber: 1 } },
    { id: "rook", name: "Rook", motto: "Nothing given.", lining: 0x7a3f24, dark: 0x552a16, metal: "iron", gem: 0x1a1a1a, cord: 0x2a1a12, sash: 0x2e1a10,
      css: "#cc7a52", about: "Bandits made lords by a desperate queen. They still keep the manners of the road.",
      skin: [1, 1, 2, 2, 2, 2, 1, 1], hair: { ginger: 2, auburn: 2, darkBrown: 2, black: 2, darkBlond: 1, ash: 1 }, eye: { hazel: 2, green: 2, brown: 2, grey: 1 } },
  ];
  // what each house is good at (a head start in one skill)
  const HOUSE_SKILL = { halloran: "nerve", ashgrave: "nerve", morrow: "blade", thornwick: "lore", corvane: "guile", aurel: "grace", pell: "guile", rook: "blade" };
  for (const h of api.HOUSES) h.skill = HOUSE_SKILL[h.id];
  api.SKILLS = ["blade", "lore", "grace", "guile", "nerve"];
  const TRAIT_SKILL = {
    proud: { grace: 3 }, cruel: { blade: 3, nerve: 2 }, kind: { grace: 2 }, cunning: { guile: 5 }, cheerful: { grace: 2 },
    timid: { nerve: -4, lore: 3 }, ambitious: { blade: 2, lore: 2 }, pious: { nerve: 3 }, reckless: { blade: 4, nerve: 2, lore: -2 },
    bookish: { lore: 6, blade: -2 }, charming: { grace: 5 }, brooding: { nerve: 3 }, honest: { guile: -3, nerve: 2 }, watchful: { guile: 3, lore: 1 },
  };
  // the year is taught in two sections of four houses; you are in the first
  const SECTION_A = ["halloran", "ashgrave", "morrow", "thornwick"];
  api.SECTION_A = SECTION_A.slice();
  api.HOUSE = {};
  for (const h of api.HOUSES) api.HOUSE[h.id] = h;
  api.PLAYER_HOUSE = "halloran";
  // your house, for this year: it takes Halloran's place in the first section
  api.setPlayerHouse = function (id) {
    if (!api.HOUSE[id]) id = "halloran";
    api.PLAYER_HOUSE = id;
    api.SECTION_A = SECTION_A.indexOf(id) >= 0 ? SECTION_A.slice() : SECTION_A.map(h => h === "halloran" ? id : h);
  };
  // how the houses get on, before anyone has said a word (-1 cool, +1 warm)
  const FEELING = { "halloran:morrow": -1, "halloran:aurel": -1, "halloran:pell": 1, "ashgrave:corvane": 1, "ashgrave:pell": -1,
    "morrow:rook": -1, "thornwick:corvane": 1, "thornwick:aurel": -1, "aurel:pell": -1, "pell:rook": 1, "morrow:ashgrave": 1, "corvane:aurel": -1 };
  api.feeling = (a, b) => a === b ? 0 : FEELING[a + ":" + b] || FEELING[b + ":" + a] || 0;
  // the palettes, for choosing your own look
  api.SKIN = SKIN; api.HAIR = HAIR; api.EYES = EYES; api.METALS = METALS; api.UNCANNY = UNCANNY.concat(UNCANNY2); api.browFor = browFor;

  // personalities: each student has two, the first louder than the second
  api.TRAITS = ["proud", "cruel", "kind", "cunning", "cheerful", "timid", "ambitious", "pious",
    "reckless", "bookish", "charming", "brooding", "honest", "watchful"];

  const NAMES = {
    f: ["Isolde", "Maren", "Odile", "Seraphine", "Vesna", "Liesel", "Corisande", "Amarante", "Catrin", "Delphine", "Elowen",
      "Fenna", "Ginevra", "Hester", "Ilse", "Jessamy", "Katell", "Lisbet", "Mireille", "Nerys", "Ottilie", "Rosalind",
      "Sabine", "Tamsin", "Valeska", "Yvaine", "Zelie", "Aveline", "Briony", "Cressida", "Dagny", "Emmeline", "Imogen", "Ondine"],
    m: ["Aldric", "Bastian", "Cassian", "Dorian", "Edric", "Florian", "Gideon", "Ivo", "Jareth", "Kester", "Lucan",
      "Matthias", "Osric", "Percival", "Rafe", "Severin", "Tobias", "Ulric", "Valentin", "Wystan", "Alaric", "Benedikt",
      "Corin", "Emeric", "Gareth", "Hadrian", "Leopold", "Magnus", "Roderick", "Silas", "Thaddeus", "Viktor", "Anselm"],
    n: ["Ash", "Ellery", "Hollis", "Linden", "Perrin", "Quinn", "Rowan", "Sorrel", "Wren", "Ira", "Arden", "Sable"],
  };
  api.NAMES = NAMES;
  api.PRONOUNS = {
    f: { they: "she", them: "her", their: "her" },
    m: { they: "he", them: "him", their: "his" },
    n: { they: "they", them: "them", their: "their" },
  };

  const pickW = (r, weights) => {           // weights: { key: weight } or [w0, w1, ...]
    const keys = Object.keys(weights);
    let total = 0;
    for (const k of keys) total += weights[k];
    let x = r() * total;
    for (const k of keys) { x -= weights[k]; if (x <= 0) return Array.isArray(weights) ? +k : k; }
    return Array.isArray(weights) ? keys.length - 1 : keys[keys.length - 1];
  };
  const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // (fix: a design from the roster. Its skin, hair, eyes, cut and so on are used instead of the deal's.)
  function makeLook(r, house, gender, traits, fix) {
    const has = (t) => traits.indexOf(t) >= 0;
    const fem = gender === "f", masc = gender === "m";
    const hairDealt = pickW(r, house.hair), hairName = fix && fix.hair || hairDealt;
    const styleDealt = pickW(r, fem ? { long: 3, tail: 2, tousled: 1.5, swept: 1, crop: 1, bob: 2.5, braid: 2 }
      : masc ? { tousled: 3, swept: 2.5, crop: 3, tail: 1, long: 0.5, bob: 0.6, braid: 0.4 }
        : { tousled: 2, swept: 2, crop: 2, tail: 2, long: 2, bob: 2, braid: 1.2 });
    const style = fix && fix.style || styleDealt;
    let corner = [r.range(-0.004, 0.01), 0];
    corner[1] = corner[0] + r.range(-0.004, 0.004);
    if (has("cheerful") || has("charming") || has("kind")) corner = [0.024 + r() * 0.012, 0.024 + r() * 0.012];
    if (has("cruel") || has("cunning")) corner = r() < 0.5 ? [0.034, 0.002] : [0.002, 0.034];      // a smirk
    if (has("brooding") || has("proud")) corner = [-0.006, -0.006];
    const look = {
      skin: SKIN[pickW(r, house.skin)],
      hair: HAIR[hairName], hairStyle: style, hairFlip: r() < 0.5, peaks: r.range(0.55, 1.05),
      eye: EYES[pickW(r, house.eye)],
      open: GW.clamp(r.range(0.2, 0.9) + (has("timid") || has("cheerful") ? 0.25 : 0) - (has("brooding") || has("cruel") ? 0.25 : 0), 0, 1),
      smoke: r.range(0.2, 0.75) + (has("brooding") ? 0.25 : 0), tired: r.range(0.2, 0.7) + (has("bookish") || has("watchful") ? 0.25 : 0),
      wing: fem ? r.range(0.4, 1) : r.range(0, 0.35),
      browLift: r.range(-0.01, 0.03), browInner: (has("kind") || has("timid") ? 0.05 : 0) - (has("cruel") || has("brooding") || has("proud") ? 0.0 : -0.02),
      browThick: fem ? r.range(0.6, 0.85) : r.range(0.95, 1.3),
      mouth: corner, full: fem ? r.range(1.1, 1.35) : r.range(0.85, 1.05), jaw: fem ? r.range(0.9, 0.99) : r.range(1.0, 1.12),
      freckles: (hairName === "ginger" || hairName === "auburn" ? 0.45 : 0.08) > r() ? r.range(0.5, 1) : 0,
      mole: r() < 0.15 ? [(r() < 0.5 ? -1 : 1) * r.range(0.25, 0.55), r.range(-0.75, -0.3)] : null,
      scar: r() < (has("reckless") || has("cruel") || house.id === "morrow" || house.id === "rook" ? 0.28 : 0.06) ? (r() < 0.5 ? "brow" : "cheek") : null,
      flush: r() < 0.3 ? r.range(0.4, 1) : 0,
      fringeShade: style === "tousled" || style === "long" ? r.range(0.6, 1) : 0.25,
      lining: house.lining, liningDark: house.dark, metal: METALS[house.metal], gem: house.gem, cord: house.cord, sash: house.sash,
      lower: r() < (fem ? 0.55 : masc ? 0.12 : 0.35) ? "skirt" : "trousers",
      height: fem ? r.range(0.93, 1.0) : masc ? r.range(0.98, 1.06) : r.range(0.94, 1.03),
      width: fem ? r.range(0.9, 0.98) : masc ? r.range(1.0, 1.1) : r.range(0.93, 1.03),
      faceSize: 512, seed: Math.floor(r() * 100000),
    };
    look.brow = browFor(hairName);
    // the shape of the face, so no two look alike. (Its own stream of chance, seeded from this
    // student's: so everything already dealt, names and natures, stays as it was in old saves.)
    { const r = GW.rng((look.seed * 7919 + 101) >>> 0);
    const tri = () => (r() + r() + r()) / 1.5 - 1;           // -1..1, mostly near the middle
    Object.assign(look, {
      cheek: 1 + tri() * 0.13, chin: (fem ? 0.9 : 1.1) + tri() * 0.35, chinLen: 1 + tri() * 0.15, browW: 1 + tri() * 0.07,
      nose: (fem ? 0.92 : 1.06) + tri() * 0.25, noseLen: 1 + tri() * 0.18,
      eyeSize: 1 + tri() * 0.15, eyeSet: tri() * 0.04, eyeTilt: tri() * 0.05 + (has("cunning") ? 0.02 : 0) - (has("timid") ? 0.015 : 0),
      arch: 1 + tri() * 0.5 + (has("proud") || has("cruel") ? 0.25 : 0), mouthW: 1 + tri() * 0.17,
      specs: has("bookish") && r() < 0.45 ? (r() < 0.6 ? "round" : "half") : r() < 0.05 ? "round" : null,
      earring: r() < (fem ? 0.35 : 0.1) ? (r() < 0.6 ? "stud" : "hoop") : null,
    });
    // and what they've made of the uniform
    const KIMONO = [0x9da1a6, 0xb8b2a6, 0x7c8088, 0xa89c8c, 0x8a9490, 0xc4bfb4, 0x6c6a70];
    Object.assign(look, {
      robeLen: r() < 0.25 ? r.range(0.62, 0.8) : r.range(0.9, 1.06),
      mantle: pickW(r, { hood: 5, none: 2, cape: has("proud") || has("ambitious") ? 3 : 1.2 }),
      clasp: pickW(r, { chain: 4, brooch: 2.5, cord: has("pious") || has("honest") ? 3 : 1.2 }),
      kimono: KIMONO[Math.floor(r() * KIMONO.length)],
      sleeve: r() < (has("reckless") || has("ambitious") ? 0.5 : 0.25) ? "narrow" : "bell",
      scarf: r() < 0.22 ? (r() < 0.6 ? house.lining : [0x6a2020, 0x2a3a5a, 0x3a4a2a, 0x5a4a3a, 0xa08a6a][Math.floor(r() * 5)]) : null,
      vest: r() < 0.25 ? [0x2a2420, 0x3a2a20, house.dark, 0x2a2a34][Math.floor(r() * 4)] : null,
      gloves: (has("cruel") || has("proud") || has("watchful")) && r() < 0.35,
      satchel: has("bookish") && r() < 0.6 || r() < 0.08 ? [0x5a3a22, 0x3a2a1e, 0x6a4a2a][Math.floor(r() * 3)] : null,
      boots: [0x3a2a20, 0x241c18, 0x4a3424, 0x2a2420][Math.floor(r() * 4)],
    });
    }
    // and how they wear it: a cut, a way of carrying the house's colour, and odds and ends
    // (a stream of its own again, so nothing dealt before it changes)
    if (fix) {
      if (fix.skin != null) look.skin = SKIN[fix.skin];
      if (fix.eye) look.eye = EYES[fix.eye];
      if (fix.lower) look.lower = fix.lower;
      // the painted face carries its own marks
      look.specs = fix.specs || null; look.scar = null; look.mole = null; look.freckles = 0;
      dress(look, GW.rng((look.seed * 104729 + 3571) >>> 0), house, traits, fem, fix.cut || "robe");
      api.wear(look, fix, house);
      if (fix.specs) look.specs = fix.specs;
      if (fix.face) { look.face = fix.face; look.faceFixed = true; }
      return look;
    }
    dress(look, GW.rng((look.seed * 104729 + 3571) >>> 0), house, traits, fem);
    // and the things they put on over it: a hat, something over the face (a stream of its own)
    accessorise(look, GW.rng((look.seed * 15485863 + 7919) >>> 0), house, traits, fem);
    return look;
  }

  // ---------- Dress ----------
  // Everyone wears the house's colour, but no two wear it the same way. A cut sets the outline
  // (long robe, short coat, gown, tunic, tabard, cloak, half-cape...) and where the colour goes
  // (the mantle, the whole robe, the trimmings); then the cloth's shade, and the odds and ends.
  const CLOTH = {
    dark: [0x2b2522, 0x1e1e22, 0x343230, 0x3a2e26],
    mid: [0x5a554e, 0x66584a, 0x504d4b, 0x6a6258],
    pale: [0xb2aa9a, 0xc6c0b2, 0x9c968a, 0xa8a094],
  };
  const LEATHER = [0x5a3a22, 0x3a2a1e, 0x6a4a2a, 0x2a2420];
  const FUR = [0x8a8072, 0xc8c2b6, 0x4a4038, 0x6e4a30, 0x2a2624];
  const LEGS = [0x232a3d, 0x2a2622, 0x1e1e22, 0x3c3a36, 0x4a3a2c];
  const BREECHES = [0xa89c84, 0x8c8676, 0xb8b0a0, 0x7a7468];
  api.CUTS = ["robe", "houserobe", "coat", "gown", "tunic", "tabard", "cloak", "halfcape", "sleeveless", "pale"];
  // which cuts a nature leans to
  const LEAN = {
    proud: ["houserobe", "gown", "cloak", "pale"], reckless: ["sleeveless", "coat", "tunic"], bookish: ["robe", "gown", "pale"],
    pious: ["gown", "tabard", "pale"], ambitious: ["cloak", "halfcape", "coat"], cunning: ["halfcape", "cloak", "coat"],
    watchful: ["halfcape", "robe", "tunic"], cheerful: ["houserobe", "tabard", "tunic"], charming: ["houserobe", "halfcape", "pale"],
    timid: ["robe", "gown"], brooding: ["cloak", "robe", "sleeveless"], cruel: ["coat", "halfcape", "houserobe"],
    kind: ["tunic", "pale", "tabard"], honest: ["tunic", "tabard", "sleeveless"],
  };
  let dealt = { all: {}, house: {}, acc: {} };          // what has been dealt this year, so the year is a mixture
  function dress(look, r, house, traits, fem, cut) {
    const has = (t) => traits.indexOf(t) >= 0, any = (...ts) => ts.some(has);
    const pick = (a) => a[Math.floor(r() * a.length)];
    if (!cut) {
      const w = {};
      for (const k of api.CUTS) w[k] = 1;
      for (const t of traits) for (const k of LEAN[t] || []) w[k] *= 2.2;
      // no two of a house in the same cut, and no cut on half the year
      const mine = dealt.house[house.id] || (dealt.house[house.id] = {});
      for (const k of api.CUTS) w[k] *= (mine[k] ? 0.02 : 1) / (1 + 1.5 * (dealt.all[k] || 0));
      cut = pickW(r, w);
      mine[cut] = 1; dealt.all[cut] = (dealt.all[cut] || 0) + 1;
    }
    const H = house.lining, D = house.dark, gold = METALS[house.metal][0];
    const dark = pick(CLOTH.dark), mid = pick(CLOTH.mid), pale = pick(CLOTH.pale), leather = pick(LEATHER);
    const neutral = (wd, wm, wp) => [dark, mid, pale][pickW(r, [wd, wm, wp])];
    const style = look.hairStyle, scruffy = any("reckless"), fine = any("proud", "ambitious", "charming");
    const o = { cut, front: "open" };
    switch (cut) {
      case "houserobe":                 // the whole robe in the house's colour
        o.robe = H; o.robeEdge = D; o.robeLen = r.range(0.9, 1.06);
        o.mantle = pickW(r, { none: 2, hood: 2, cape: 1 }); o.mantleCol = r() < 0.5 ? pale : dark;
        if (r() < 0.6) o.facing = o.mantleCol;
        if (r() < 0.5) o.cuff = o.mantleCol;
        if (r() < 0.4) o.hemBand = r() < 0.5 ? gold : o.mantleCol;
        break;
      case "coat":                      // a short coat over breeches and boots
        o.robeLen = r.range(0.52, 0.64); o.robe = r() < 0.35 ? D : neutral(3, 2, 0.5); o.mantle = "none"; o.sleeve = "fitted";
        o.facing = H; o.cuff = H; o.tunicLen = 0.5; o.tallBoots = r() < 0.7;
        if (o.robe !== D) o.armband = H;
        if (r() < 0.45) { o.collar = "high"; o.collarCol = H; }
        break;
      case "gown":                      // closed down the front and belted, the colour in its trimmings
        o.front = "closed"; o.robeLen = r.range(0.94, 1.05); o.robe = neutral(3, 2, 1.5);
        o.belt = r() < 0.6 ? H : leather; o.hemBand = H; o.cuff = H; if (r() < 0.5) o.facing = D;
        o.mantle = pickW(r, { hood: 1.2, none: 2, cape: 1 }); o.clasp = pickW(r, { buttons: 2, brooch: 1, none: scruffy ? 2 : 0.6 });
        break;
      case "tunic": {                   // a belted tunic to the thigh
        const ours = r() < 0.55;
        o.front = "closed"; o.robeLen = r.range(0.64, 0.74); o.robe = ours ? H : neutral(2, 2, 1.5); if (ours) o.robeEdge = D;
        o.belt = leather; o.sleeve = pickW(r, { fitted: 2, rolled: scruffy ? 3 : 0.8, narrow: 1 });
        if (ours) { o.mantle = "none"; if (r() < 0.5) o.hemBand = r() < 0.5 ? gold : pale; }
        else { o.hemBand = H; o.cuff = H; o.mantle = r() < 0.4 ? "hood" : "none"; if (o.mantle === "none") o.armband = H; }
        o.tallBoots = r() < 0.7; o.tunicLen = 0.6; o.clasp = pickW(r, { buttons: 1, none: 1 });
        break;
      }
      case "tabard":                    // the house's colour before and behind, over shirtsleeves
        o.front = "tabard"; o.robeLen = r.range(0.78, 0.94); o.robe = H; o.robeEdge = D; o.belt = leather;
        o.hemBand = r() < 0.6 ? gold : pale; o.mark = pick(["stripe", "chevron", "diamond", null]); o.markCol = o.hemBand;
        o.kimono = r() < 0.6 ? look.kimono : r() < 0.5 ? dark : mid; o.sleeveCol = o.kimono;
        o.sleeve = pickW(r, { fitted: 2, rolled: scruffy ? 3 : 1, narrow: 1 });
        o.mantle = "none"; o.clasp = "none"; o.tallBoots = r() < 0.5;
        break;
      case "cloak":                     // a long cloak in the colour, over plain clothes
        o.mantle = "cloak"; o.robe = neutral(2, 2.5, 2);
        o.robeLen = r() < 0.5 ? r.range(0.56, 0.7) : r.range(0.9, 1.04);
        if (r() < 0.4) { o.front = "closed"; o.belt = leather; o.clasp = pickW(r, { buttons: 1, none: 1 }); }
        if (o.robeLen < 0.8) { o.tunicLen = 0.6; o.tallBoots = r() < 0.6; }
        if (r() < (house.id === "ashgrave" || house.id === "rook" || fine ? 0.6 : 0.3)) o.collar = "fur";
        break;
      case "halfcape":                  // a half-cape over one shoulder
        o.mantle = "half"; o.mantleSide = r() < 0.5 ? -1 : 1; o.robe = neutral(3, 2, 0.6);
        o.robeLen = r() < 0.6 ? r.range(0.55, 0.72) : r.range(0.9, 1.02);
        if (r() < 0.35) { o.front = "closed"; o.belt = leather; o.clasp = pickW(r, { buttons: 1, none: 1 }); }
        o.sleeve = r() < 0.6 ? "fitted" : "narrow";
        if (o.robeLen < 0.8) { o.tunicLen = 0.6; o.tallBoots = r() < 0.7; }
        break;
      case "sleeveless":                // the robe without its sleeves, over shirtsleeves
        o.sleeveCol = look.kimono; o.sleeve = pickW(r, { rolled: scruffy ? 4 : 1.5, fitted: 1.5, narrow: 1 });
        o.robe = r() < 0.4 ? D : dark; o.robeLen = r.range(0.8, 1.04); o.facing = H; if (o.robe !== D) o.hemBand = H;
        o.mantle = pickW(r, { none: 2, hood: 0.8 }); if (r() < 0.6) o.armband = H;
        break;
      case "pale":                      // undyed cloth, the colour at mantle, hem and cuff
        o.robe = pale; o.robeEdge = mid; o.robeLen = r.range(0.9, 1.06); o.mantle = r() < 0.5 ? "hood" : "cape";
        o.hemBand = H; o.cuff = H; if (r() < 0.6) o.facing = H;
        break;
      default:                          // the robe as issued: dark, the house's mantle over it
        o.robe = r() < 0.6 ? dark : mid; o.robeLen = r.range(0.92, 1.06); o.mantle = r() < 0.55 ? "hood" : "cape";
        if (r() < 0.4) o.hemBand = H;
    }
    const mantle = o.mantle, caped = mantle === "cape" || mantle === "cloak" || mantle === "half";
    const ours = o.robe === H || o.robe === D;                    // the robe itself is the colour
    // legs and feet
    if (look.lower === "skirt") {
      o.trousers = r() < 0.3 && !ours ? D : pick(LEGS.concat(CLOTH.mid));
      if (r() < 0.45) o.skirtBand = o.trousers === D ? gold : H;
      o.tallBoots = false;
    } else o.trousers = o.tallBoots && r() < 0.6 ? pick(BREECHES) : pick(LEGS);
    // odds and ends
    let scarf = look.scarf;
    if (!o.collar && mantle === "none" && !scarf && style !== "long" && style !== "bob" && r() < (any("cunning", "proud") ? 0.4 : 0.2)) {
      o.collar = "high"; if (!ours && r() < 0.6) o.collarCol = H;
    }
    if (!o.collar && (mantle === "hood" || mantle === "cape") && r() < (house.id === "ashgrave" || house.id === "rook" ? 0.3 : 0.1)) o.collar = "fur";
    if (o.collar === "fur") o.collarCol = pick(FUR);
    if (o.collar) scarf = null;
    if (mantle === "hood" && r() < 0.4) o.mantleTail = r.range(0.6, 1);        // the hood's point hanging down the back
    if (!o.mark && cut !== "tabard" && !caped && r() < 0.4) { o.mark = pick(["stripe", "chevron", "diamond"]); o.markCol = ours ? (r() < 0.5 ? gold : pale) : H; }
    if (!caped && style !== "long" && style !== "braid" && r() < (any("bookish", "watchful") ? 0.4 : 0.07)) { o.pack = leather; o.mark = null; }
    if (o.armband == null && !ours && o.sleeveCol == null && r() < 0.18) o.armband = H;
    if ((o.sleeve || look.sleeve) === "fitted" && r() < (any("reckless", "cruel") || house.skill === "blade" ? 0.5 : 0.2)) o.bracer = leather;
    if ((mantle === "none" || mantle === "half") && r() < (any("reckless", "cruel") || house.skill === "blade" ? 0.3 : 0.06)) o.pauldron = r() < 0.6 ? leather : METALS[house.metal][1];
    if (look.satchel && o.front !== "open" && o.belt == null) o.belt = leather;
    // whatever else, the colour must show: if it is only in the lining, a scarf and a band of it
    if (!ours && (mantle === "none" || o.mantleCol != null) && o.facing !== H && o.hemBand !== H) {
      o.armband = H; if (!o.collar) scarf = H;
    }
    o.scarf = scarf;
    return Object.assign(look, o);
  }
  // ---------- Hats and face pieces ----------
  // Most wear nothing on their heads or faces; perhaps two in five wear one thing that marks
  // them out (and a few two), each the sort of thing their nature runs to. What's been dealt
  // is counted across the year, so it stays a mixture: not five eye patches.
  api.HATS = ["cap", "biretta", "felt", "tricorn", "hood", "coif", "veil", "circlet", "bow"];
  api.FACEWEAR = ["patch", "halfmask", "domino", "monocle", "pincenez"];
  const HAT_LEAN = {
    cap: { cheerful: 2, ambitious: 1.5, cunning: 1.5, honest: 1.5, kind: 1.5 },
    biretta: { bookish: 3, pious: 2, watchful: 1.5, honest: 1.2 },
    felt: { brooding: 2.5, cunning: 2, watchful: 2, honest: 1.5, reckless: 1.5 },
    tricorn: { proud: 2.5, ambitious: 2.5, reckless: 2, cunning: 1.2 },
    hood: { brooding: 3, watchful: 2.5, timid: 2.5, cunning: 2 },
    coif: { pious: 3, kind: 2, timid: 1.5, honest: 1.5 },
    veil: { pious: 2.5, brooding: 2.5, proud: 1.2 },
    circlet: { proud: 2.5, charming: 2.5, ambitious: 1.5 },
    bow: { charming: 2.5, cheerful: 3, kind: 1.5 },
  };
  const FACE_LEAN = {
    patch: { reckless: 3, cruel: 3, brooding: 1.5 },
    halfmask: { proud: 3, charming: 2.5, cunning: 2, ambitious: 1.5 },
    domino: { charming: 2.5, cunning: 3, cheerful: 1.2 },
    monocle: { proud: 2.5, ambitious: 2, bookish: 1.5, watchful: 1.2 },
    pincenez: { bookish: 3, watchful: 1.5, pious: 1.5, timid: 1.2 },
  };
  // a weighted pick, leaning by nature and away from what the year already has plenty of
  function lean(r, table, traits, tally, allow) {
    const w = {};
    for (const k in table) {
      if (allow && !allow(k)) continue;
      w[k] = 1;
      for (const t of traits) w[k] *= table[k][t] || 1;
      w[k] /= 1 + 2.5 * (tally[k] || 0);
    }
    const k = Object.keys(w).length ? pickW(r, w) : null;
    if (k) tally[k] = (tally[k] || 0) + 1;
    return k;
  }
  function accessorise(look, r, house, traits, fem) {
    const has = (t) => traits.indexOf(t) >= 0, any = (...ts) => ts.some(has);
    const tally = dealt.acc || (dealt.acc = {});
    const H = house.lining, D = house.dark, style = look.hairStyle;
    const DARK = [0x1e1c20, 0x2a2420, 0x25262c, 0x3a3230];
    const pickR = (a) => a[Math.floor(r() * a.length)];
    // a hat
    const hatChance = 0.18 + (any("pious", "proud", "brooding", "charming", "bookish") ? 0.1 : 0);
    if (r() < hatChance) {
      const hat = lean(r, HAT_LEAN, traits, tally, (k) =>
        (k !== "bow" || fem && style !== "crop" && style !== "swept") && (k !== "veil" || fem) && (k !== "circlet" || fem || any("proud", "charming")));
      look.hat = hat; look.hatTrim = null;
      if (hat === "cap") look.hatCol = r() < 0.6 ? H : pickR(DARK);
      else if (hat === "biretta") look.hatCol = r() < 0.6 ? 0x1c1a1e : D;
      else if (hat === "felt") { look.hatCol = r() < 0.7 ? pickR(DARK) : D; if (r() < 0.5) look.hatTrim = H; }
      else if (hat === "tricorn") look.hatCol = r() < 0.75 ? pickR(DARK) : D;
      else if (hat === "hood") look.hatCol = look.mantle !== "none" && look.mantle !== "half" ? null : r() < 0.6 ? H : pickR(DARK);
      else if (hat === "coif") look.hatCol = pickR([0xd8d2c4, 0xcac4b6, 0xe0dcd2]);
      else if (hat === "veil") look.hatCol = r() < 0.6 ? 0x18161a : D;
      else if (hat === "bow") look.hatCol = r() < 0.7 ? H : pickR([0x18161a, 0xd8d2c4]);
      else look.hatCol = null;
    }
    // something over the face (not over spectacles; seldom with a hat as well)
    if (!look.specs && r() < (0.11 + (any("proud", "charming", "reckless", "cruel", "cunning") ? 0.08 : 0)) * (look.hat ? 0.4 : 1)) {
      const fw = lean(r, FACE_LEAN, traits, tally);
      look.facewear = fw; look.faceSide = r() < 0.5 ? 1 : -1;
      if (fw === "domino") look.faceCol = r() < 0.6 ? 0x1d1820 : D;
    }
  }
  // the hat, face piece and earrings chosen at the gate (the colours your house would have them in)
  api.wear = function (look, choice, house) {
    const H = house.lining;
    const hat = api.HATS.indexOf(choice.hat) >= 0 ? choice.hat : null;
    look.hat = hat; look.hatTrim = null;
    look.hatCol = { cap: H, biretta: 0x1c1a1e, felt: 0x2a2420, tricorn: 0x1e1c20, coif: 0xd8d2c4, veil: 0x18161a, bow: H }[hat];
    if (hat === "felt") look.hatTrim = H;
    if (hat === "hood" && (look.mantle === "none" || look.mantle === "half")) look.hatCol = H;
    if (look.hatCol === undefined) look.hatCol = null;
    look.facewear = api.FACEWEAR.indexOf(choice.facewear) >= 0 ? choice.facewear : null;
    look.faceSide = choice.faceSide < 0 ? -1 : 1;
    look.faceCol = look.facewear === "domino" ? 0x1d1820 : null;
    if (look.facewear) look.specs = null;
    look.earring = ["stud", "hoop", "drop"].indexOf(choice.earring) >= 0 ? choice.earring : null;
    return look;
  };

  // a look dressed in a cut of your choosing (the same every time, for the one who chooses)
  api.dressAs = (look, cut, house, traits) => dress(look, GW.rng(9173 + api.CUTS.indexOf(cut) * 131), house, traits || [], false, cut);

  // a patron god: most pray to the one who looks after what they're good at
  api.GODS = ["vael", "ismene", "sarth", "aune", "bellwarden"];
  const GOD_SKILL = { blade: "vael", lore: "ismene", guile: "sarth", grace: "aune", nerve: "bellwarden" };
  function godFor(r, sk) {
    if (r() < 0.4) return r.pick(api.GODS);
    let best = "blade"; for (const k of api.SKILLS) if (sk[k] > sk[best]) best = k;
    return GOD_SKILL[best];
  }

  api.generate = function (seed) {
    const r = GW.rng((seed ^ 0x5bd1e995) >>> 0);
    const students = [], used = new Set();
    dealt = { all: {}, house: {}, acc: {} };
    if (GW.state.me && GW.state.me.first) used.add(GW.state.me.first);     // nobody else in the year has your name
    let id = 0;
    // the forty designed by hand (roster.js), five to a house; whoever's place in your house you
    // have taken is not here this year (a different one each year)
    const fixed = GW.state.cast === "roster" && GW.roster && GW.roster.PEOPLE.length >= 40;
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
    for (const house of api.HOUSES) {
      let people = fixed ? GW.roster.PEOPLE.filter((P) => P.house === house.id) : null;
      if (people && house.id === api.PLAYER_HOUSE) { const out = Math.floor(GW.rng((seed ^ 0x9e3779b9) >>> 0)() * people.length); people = people.filter((P, i) => i !== out); }
      const n = people ? people.length : house.id === api.PLAYER_HOUSE ? 4 : 5;
      for (let k = 0; k < n; k++) {
        const P = people && people[k];
        const gender = P ? (r(), P.g) : r() < 0.06 ? "n" : r() < 0.5 ? "f" : "m";
        let first;
        do { first = r.pick(NAMES[gender]); } while (used.has(first));
        if (P) first = P.first;
        used.add(first);
        const t1 = r.pick(api.TRAITS);
        let t2;
        do { t2 = r.pick(api.TRAITS); } while (t2 === t1 || (t1 === "kind" && t2 === "cruel") || (t1 === "cruel" && t2 === "kind")
          || (t1 === "timid" && t2 === "reckless") || (t1 === "reckless" && t2 === "timid"));
        const traits = P ? P.traits.slice() : [t1, t2];
        const st = {
          id: id++, first, house: house.id, gender, traits, relations: [],
          pace: r.range(1.15, 1.45) * (traits.indexOf("reckless") >= 0 ? 1.12 : 1) * (traits.indexOf("timid") >= 0 ? 0.92 : 1),
          idle: r.pick(traits.indexOf("watchful") >= 0 || traits.indexOf("proud") >= 0 ? ["behind", "cross"] : traits.indexOf("brooding") >= 0 ? ["cross", "cross", "stand"] : ["stand", "stand", "behind", "cross"]),
          selfLine: Math.floor(r() * 2), rumour: Math.floor(r() * 1000),
        };
        st.look = makeLook(r, house, gender, traits);
        if (P) {
          st.look = P.fixed ? Object.assign({}, P.fixed, { faceSize: 512 }) : makeLook(GW.rng(hash(P.key)), house, P.g, traits, P.look);
          st.roster = P.key; st.about = P.about; st.portrait = P.portrait || "art/portraits/" + P.key + ".webp";
        }
        // everyone is a young man or a young woman (the few dealt as neither keep their names and faces,
        // and are settled one way or the other from a stream of their own)
        if (gender === "n") st.gender = GW.rng((seed ^ (st.id * 2654435 + 99)) >>> 0)() < 0.5 ? "f" : "m";
        // about one in four wears an uncanny colour (its own stream, so the deal above is unchanged)
        const ur = GW.rng((seed ^ (st.id * 40503 + 7717)) >>> 0);
        let hn = null;
        if (!P && ur() < 0.27) { hn = ur.pick(UNCANNY); st.look.hair = HAIR[hn]; st.look.brow = browFor(hn); }
        const hr = GW.rng((seed ^ (st.id * 69069 + 4241)) >>> 0), was = hn || Object.keys(HAIR).find(k => HAIR[k] === st.look.hair);
        const swap = P ? null : hn ? (hr() < 0.45 ? hr.pick(UNCANNY2) : null) : SHADES[was] && hr() < 0.3 ? hr.pick(SHADES[was]) : null;
        if (swap) { st.look.hair = HAIR[swap]; st.look.brow = browFor(swap); }
        // skills, out of 100: a house's habits, a personality's, and luck
        const sk = {};
        for (const k of api.SKILLS) sk[k] = 8 + Math.floor(r() * 8) + (house.skill === k ? 6 : 0);
        for (const t of traits) for (const k in (TRAIT_SKILL[t] || {})) sk[k] += TRAIT_SKILL[t][k];
        st.skills = sk;
        st.section = api.SECTION_A.indexOf(house.id) >= 0 ? "A" : "B";
        st.god = godFor(GW.rng((seed ^ (st.id * 2654435 + 911)) >>> 0), sk);     // its own stream: the deal above is unchanged
        st.full = first + " " + house.name;
        students.push(st);
      }
    }
    // relations: a few friendships (they form cliques), rivalries, and secret sweethearts
    const relate = (a, b, kind) => {
      if (a === b || a.relations.some(x => x.id === b.id)) return false;
      a.relations.push({ id: b.id, kind }); b.relations.push({ id: a.id, kind });
      return true;
    };
    const order = shuffle(r, students.slice());
    const groups = [];
    const inGroup = new Set();
    for (const st of order) {
      if (inGroup.has(st.id)) continue;
      const size = pickW(r, [0, 3, 4, 3]);                 // a lone wolf, a pair, or three
      const g = [st.id]; inGroup.add(st.id);
      for (const other of order) {
        if (g.length >= size) break;
        if (inGroup.has(other.id)) continue;
        // friends tend to be from the same house, or from houses that get on
        if (other.house !== st.house && r() < 0.45) continue;
        g.push(other.id); inGroup.add(other.id);
      }
      for (let i = 1; i < g.length; i++) relate(students[g[0]], students[g[i]], "friend");
      if (g.length === 3) relate(students[g[1]], students[g[2]], "friend");
      groups.push(g);
    }
    for (let k = 0; k < 14; k++) {
      const a = r.pick(students), b = r.pick(students);
      if (a.house === b.house || r() < 0.5) relate(a, b, "rival");        // house-mates make the bitterest rivals
    }
    for (let k = 0; k < 5; k++) {
      const a = r.pick(students), b = r.pick(students);
      if (a.house !== b.house && a.relations.every(x => x.kind !== "sweetheart") && b.relations.every(x => x.kind !== "sweetheart")) relate(a, b, "sweetheart");
    }
    if (GW.faces) { GW.faces.assign(students); GW.faces.loadAll(students.map((s) => s.look)); }     // painted faces (faces.js)
    api.students = students;
    api.groups = groups;
    api.groupOf = {};
    groups.forEach((g, i) => { for (const id of g) api.groupOf[id] = i; });
    api.byId = {};
    for (const st of students) api.byId[st.id] = st;
    api.seed = seed;
  };

  api.house = (st) => api.HOUSE[st.house];
  api.pronoun = (st) => api.PRONOUNS[st.gender];
  // the mark shown beside a name
  api.mark = (g) => g === "f" ? "♀" : g === "m" ? "♂" : "";
  api.markEl = (g) => { const e = document.createElement("span"); e.className = "gmark " + (g === "f" ? "f" : "m"); e.textContent = api.mark(g); return e; };
  return api;
})();
