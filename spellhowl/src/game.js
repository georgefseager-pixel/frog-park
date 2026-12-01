/* Game flow: title -> camp -> battle -> results -> camp. Wires the pure battle module (battle.js)
 * to the scene (scene.js), HUD (ui.js) and audio (audio.js), and keeps progress in localStorage. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const scene = SH.scene, UI = SH.ui, audio = SH.audio;
  const q = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const overlay = () => $('overlay');

  /* ------------------------------ save ------------------------------ */
  const SAVE_KEY = 'spellhowl.save.v1';
  const fresh = () => ({ level: 1, exp: 0, maxHp: 100, palPower: 0, parry: 0, defeated: [], best: null, muted: false, wins: 0, losses: 0, loot: [], bound: {}, hp: 100, pos: null, flags: {}, player: null, names: {}, nameless: {}, follower: null, party: [], kin: {} });
  const Save = {
    data: fresh(),
    exists: false,
    load() {
      try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { Save.data = Object.assign(fresh(), JSON.parse(raw)); Save.exists = true; } } catch (e) { /* storage unavailable */ }
      // older saves: the party is the follower first, then the other named critters (up to three)
      const d = Save.data;
      if (!Array.isArray(d.party) || (!d.party.length && Object.keys(d.bound || {}).length)) {
        const ids = Object.keys(d.bound || {});
        d.party = [...new Set([d.follower, ...ids].filter((id) => id && d.bound[id]))].slice(0, 3);
      }
      d.kin = d.kin || {};
    },
    write() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(Save.data)); Save.exists = true; } catch (e) { /* private mode etc. */ } },
    reset() { const m = Save.data.muted; Save.data = fresh(); Save.data.muted = m; Save.write(); },
  };
  // levels come slowly: 80 EXP for the first (a fight or two), 50 more for each one after
  const expToNext = (lv) => 80 + 50 * (lv - 1);
  const LEVEL_HP = 5;   // max HP per level (and healed on the spot)
  /* a species is ??? until first bound; the word that bound it becomes its name */
  const nameOf = (def) => (Save.data.bound && Save.data.bound[def.id] ? Save.data.bound[def.id].name : '???');
  // in a trainer's fight, their spellkin go by the names they gave them
  const foeName = (def) => { const t = Game.fromWorld; return t && t.trainer && t.names && t.names[t.slot] ? t.names[t.slot] : nameOf(def); };

  /* ------------------------------ the party ------------------------------ */
  /* Up to three named spellkin fight for you, in order; the first follows you about. Each has a
   * theme (a word in that field powers it up), its own level (starting at its species' level, so a
   * later catch is a stronger one) and its own HP, kept between fights until a nap at the inn.
   * Spellkin still standing after a win share its EXP, plus a little for every theme word they said.
   * When all three have fainted, Wren fights alone. */
  const KIN = (id) => (SH.enemyById(id) || {}).kin || { theme: null, hp: 0.5 };
  const party = () => (Save.data.party || []).filter((id) => Save.data.bound[id]);
  const reserves = () => SH.ENEMIES.map((e) => e.id).filter((id) => Save.data.bound[id] && !party().includes(id));
  const kinName = (id) => Save.data.bound[id].name;
  const kinRec = (id) => Save.data.kin[id] || (Save.data.kin[id] = {});
  const kinLevel = (id) => kinRec(id).level || (SH.enemyById(id) || {}).level || 1;
  // HP: 15 + 4 per level, times the species' build (kin.hp: the jelly 0.5 -> x1, the queen 0.7 -> x1.4)
  const kinMax = (id) => Math.max(10, Math.round((15 + 4 * kinLevel(id)) * KIN(id).hp * 2));
  const kinHp = (id) => { const k = kinRec(id); return k.hp != null ? Math.min(k.hp, kinMax(id)) : kinMax(id); };
  const setKinHp = (id, hp) => { kinRec(id).hp = Math.max(0, Math.round(hp)); };
  const kinNext = (lv) => 40 + 20 * lv;   // EXP to its next level
  const themeLabel = (f) => (f ? (SH.rules.FIELD_LABEL && SH.rules.FIELD_LABEL[f]) || f.toUpperCase() : '');
  // theme power: x1.4 + 0.03 per spellkin level, plus a little from Wren's even levels
  const themeMult = (id) => Math.round((1.4 + 0.03 * (id ? kinLevel(id) : 3) + 0.5 * (Save.data.palPower || 0)) * 100) / 100;
  function healAll() { const d = Save.data; d.hp = d.maxHp; for (const id in d.kin) d.kin[id].hp = null; }   // (levels stay)
  function joinParty(id) {
    const d = Save.data;
    d.party = party();
    if (d.party.includes(id)) return true;
    if (d.party.length < 3) { d.party.push(id); syncFollower(); return true; }
    return false;   // in reserve: swap it in from the party bar
  }
  function syncFollower() { const d = Save.data; d.follower = party()[0] || null; if (World.setFollower && World.map) World.setFollower(d.follower); }

  /* ------------------------------ state ------------------------------ */
  const Game = { mode: 'title', battle: null, def: null, typed: '', paused: false, pendingHits: 0, endT: 0, lastResult: null, speed: 1 };

  function setMode(m) {
    Game.mode = m;
    document.body.dataset.mode = m;
    scene.mode = m;
    overlay().innerHTML = '';
    UI.bubble(null); toast(null);
    requestAnimationFrame(() => scene.resize());
  }

  let toastTimer = 0;
  function toast(msg, kind = '', ms = 1200) {
    const t = $('toast');
    clearTimeout(toastTimer);
    if (!msg) { t.hidden = true; return; }
    t.textContent = msg; t.className = 'toast ' + kind; t.hidden = false;
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function button(cls, html, fn) {
    const b = document.createElement('button'); b.className = cls; b.innerHTML = html;
    b.addEventListener('click', () => { audio.unlock(); audio.sfx('select'); fn(); });
    return b;
  }

  /* ------------------------------ title ------------------------------ */
  function showTitle() {
    setMode('title');
    scene.bg.theme = 'meadow'; scene.setEnemy(null); scene.setHero(null);
    const o = overlay();
    o.appendChild(el(`<div class="logo"><h1>SPELLKIN</h1><div class="sub">WORDS · CRITTERS · FRIENDS</div></div>`));
    const box = el(`<div class="opts"></div>`);
    if (Save.exists && (Save.data.pos || Save.data.level > 1 || Save.data.defeated.length)) {
      box.appendChild(button('opt gold', `CONTINUE <small>Lv ${Save.data.level}</small>`, continueGame));
      box.appendChild(button('opt', `NEW ADVENTURE`, newGame));
    } else {
      box.appendChild(button('opt gold', `BEGIN`, newGame));
    }
    box.appendChild(button('opt', `HOW TO PLAY`, showHowTo));
    o.appendChild(box);
    o.appendChild(button('debug-btn', 'DEBUG >', showDebug));
  }

  /* ------------------------------ debug: start at points in the story ------------------------------ */
  // each start: flags, who is bound (species -> level), the party order, Wren's level, where to stand
  const DEBUG_KIN = { jelly: 'bubble', moss: 'mossy', moth: 'glow', frog: 'puddle', snail: 'teacup' };
  const DEBUG_STARTS = [
    { label: 'The lab ambush', sub: 'everyone named · no spellkin yet', flags: {}, kin: {}, lv: 1, at: ['lab', 6, 7, 'up'] },
    { label: 'Mossy Glade', sub: '1 spellkin · BUBBLE Lv3', flags: { ambushDone: true }, kin: { jelly: 3 }, lv: 1, at: ['town', 21, 9, 'right'] },
    { label: 'Honey Hill', sub: '2 spellkin · the path is open', flags: { ambushDone: true }, kin: { jelly: 4, moss: 7 }, lv: 2, defeated: ['jelly', 'moss'], at: ['town', 11, 3, 'up'] },
    { label: 'After the bee queen', sub: '3 spellkin · RAZZ is next, on the south road', flags: { ambushDone: true, kingDown: true }, kin: { jelly: 5, moss: 8, moth: 5 }, lv: 3, defeated: ['jelly', 'moss', 'moth', 'king'], town: 'PETALBROOK', at: ['town', 12, 14, 'down'] },
    { label: 'Drizzle Dell', sub: '3 spellkin + 1 in storage · RAZZ beaten', flags: { ambushDone: true, kingDown: true, rivalMet: true, rivalBeaten: true }, kin: { jelly: 6, moth: 6, frog: 5, moss: 8 }, party: ['jelly', 'moth', 'frog'], lv: 4, defeated: ['jelly', 'moss', 'moth', 'king', 'frog'], town: 'PETALBROOK', at: ['meadow', 12, 1, 'down'] },
    { label: 'The fisherman', sub: 'the end of Drizzle Dell, by the causeway', flags: { ambushDone: true, kingDown: true, rivalMet: true, rivalBeaten: true }, kin: { jelly: 6, moth: 6, frog: 6, moss: 8 }, party: ['jelly', 'moth', 'frog'], lv: 4, defeated: ['jelly', 'moss', 'moth', 'king', 'frog'], town: 'PETALBROOK', at: ['meadow', 13, 41, 'down'] },
    { label: 'The city gate', sub: '3 spellkin + 2 in storage · the fisherman named', flags: { ambushDone: true, kingDown: true, rivalMet: true, rivalBeaten: true }, kin: { jelly: 7, moth: 7, frog: 7, moss: 8, snail: 6 }, party: ['jelly', 'moth', 'frog'], lv: 5, defeated: ['jelly', 'moss', 'moth', 'king', 'frog', 'snail'], town: 'PETALBROOK', nameless: { fisher: 'RIVER' }, at: ['crossing', 2, 1, 'down'] },
  ];
  function showDebug() {
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"><h2>DEBUG · START AT…</h2><p class="dim">Starts a fresh save at that point in the story (this replaces your current save).</p></div>`);
    const opts = el(`<div class="opts stacked"></div>`);
    for (const st of DEBUG_STARTS) opts.appendChild(button('opt', `${st.label} <small>${st.sub}</small>`, () => debugStart(st)));
    opts.appendChild(button('opt gold', 'BACK', showTitle));
    p.appendChild(opts);
    overlay().appendChild(p);
  }
  function debugStart(st) {
    Save.reset();
    const d = Save.data;
    Object.assign(d, { player: 'WREN', names: { elder: 'FENNEL', gran: 'COCOA', guard: 'HONEY', gardener: 'DAISY', child: 'MARBLES', mother: 'MUFFIN', aide: 'COMET' } });
    Object.assign(d.flags, { intro: true, townNamed: true }, st.flags);
    for (let lv = 2; lv <= st.lv; lv++) { d.level = lv; d.maxHp += LEVEL_HP; SH.ceremony.applyLevel(d, lv); }
    d.hp = d.maxHp;
    for (const [id, lv] of Object.entries(st.kin)) { d.bound[id] = { name: DEBUG_KIN[id].toUpperCase(), word: DEBUG_KIN[id] }; d.kin[id] = { level: lv, exp: 0 }; }
    d.party = (st.party || Object.keys(st.kin)).slice(0, 3);
    d.follower = d.party[0] || null;
    d.defeated = (st.defeated || []).slice(); d.loot = d.defeated.map((id) => SH.enemyById(id).loot);
    d.townName = st.town || null;
    d.nameless = Object.assign({}, st.nameless || {});
    Save.write();
    overlay().innerHTML = '';
    enterWorld(...st.at);
    playAreaMusic(World.map);
    toast('DEBUG · ' + st.label.toUpperCase(), 'info', 1600);
  }

  function showHowTo() {
    const back = Game.mode;
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"><h2>HOW TO PLAY</h2><ul class="howto">
      <li><b>WEAK POINTS</b> are word rules. Type a word that obeys <i>all</i> of them and CAST.</li>
      <li>Each hit stacks a new rule (up to 3 for the critters around the village) and raises your multiplier. A word that obeys a full stack is an <b>OVERLOAD</b>: ×2.5 damage, a little healing, and the stack resets.</li>
      <li>Every word you land pushes the foe's <b>BITE</b> bar back. Longer, rarer words and deeper stacks push it further.</li>
      <li>Words of 8+ letters <b>STUN</b> the foe: its bite charge freezes for a moment.</li>
      <li>The foe charges (<b>BITE</b> bar), then winds up and shows the word it will <b>gobble</b>. That word is gone for good.</li>
      <li>Cast during the windup to <b>PARRY</b>: ×1.5 damage and the bite is cancelled.</li>
      <li>Long words, rare words and J Q X Z hit harder. Every word works once per battle.</li>
      <li>The <b>BIND</b> bar fills as you hit: every word helps, and overloads (a word that obeys a full stack of rules), parries, 8+ letter words and rare words help most. Longer words hit harder, but when the rules keep words short (LENGTH 5, VOWELS 1) a word as long as they allow counts as LONG, so short-word rules never cost you damage or binding. If it is full when the foe falls, you get one word that obeys a full stack of rules to <b>BIND</b> it. The word you first bind a kind of foe with becomes its name.</li>
      <li><b>YOUR SPELLKIN</b> fight for you: up to three, in party order (change it on the bar under the map; the first one follows you). The one in front takes the bites. Each has a <b>★THEME</b>: words in it hit harder. If one faints, the next steps in; if all three faint, you fight alone. Naps at the inn heal everyone.</li>
      <li><b>KIN</b> (bottom left) tags in another spellkin, but the foe grows restless. A spellkin tagged in says its own name if that fits the rules and has not been said yet.</li>
      <li>Fights give EXP. Levels come slowly. Each adds 5 max HP and brings a small perk: your spellkin's themes hit harder, or you get a little longer to <b>PARRY</b>.</li>
      <li><b>REROLL</b> changes the newest rule but rouses the foe.</li>
    </ul></div>`);
    p.appendChild(button('opt gold', 'BACK', () => (back === 'world' ? showMenu() : showTitle())));
    overlay().appendChild(p);
  }

  /* ------------------------------ overworld ------------------------------ */
  const World = SH.world;
  const WorldState = {
    gateOpen: () => Save.data.defeated.includes('moss'),
    // the south road to Drizzle Dell opens once the bee queen is beaten
    southOpen: () => !!Save.data.flags.kingDown,
    southLines: () => [`Whoa there, ${PN()}! Not down that way. It has rained on Drizzle Dell for days and days.`, 'The critters down there are a wild, soggy lot. You want a bit more practice first.', `Calm that bee queen up on the hill, and then I will lend you my brolly. Promise!`],
    flag: (f) => !!Save.data.flags[f],
    boundCount: () => Object.keys(Save.data.bound).length,
    boundNames: () => Object.values(Save.data.bound).map((b) => b.name),
    player: () => PN(),
    town: () => Save.data.townName,
    name: (id) => npcName(id),
    npcName: (n) => (n.nameless ? (Save.data.nameless || {})[n.id] || 'NAMELESS' : n.id in TOWNSFOLK || n.id === 'elder' ? npcName(n.id) : n.name),
    // the Nameless: people who gave their names up. Beat their spellkin and name them to bring them back
    namelessName: (id) => (Save.data.nameless || {})[id] || null,
    follower: () => party()[0] || null,
    // the bee queen, beaten on the hill but never bound, roams the Mossy Glade until you bind her
    extraRoamers: (id) => (id === 'glade' && Save.data.flags.kingDown && !Save.data.bound.king ? [{ enemy: 'king', n: 1 }] : []),
    // the wild is off limits until the lab scene is over
    canLeave: () => !!Save.data.flags.ambushDone,
    leaveLine: () => (Save.data.flags.townNamed ? ['The professor is waiting at the lab.'] : [`Not yet. Professor ${titleCase(Save.data.names.elder || '')} asked me to name everyone in the village first.`]),
    elderLines: () => {
      const d = Save.data, P = PN(), gk = npcName('guard');
      if (!d.flags.townNamed) return [`Go on, ${P}! Everyone in the village needs a name.`, `${townNamedCount()} of ${Object.keys(TOWNSFOLK).length} named so far. Come back when they all have one.`];
      if (d.flags.kingDown) return ['You did it! Honey Hill is quiet, and the bees are back to work.', 'Listen: the children are making up words again. Silly ones.', d.townName ? `That is how you know the names are safe in ${titleCase(d.townName)}. Well done, ${P}.` : `That is how you know the names are safe. Well done, ${P}.`, `Oh, and ${npcName('gardener')} has opened the south road. Drizzle Dell is a soggy place, but you are ready for it now.`];
      if (d.defeated.includes('moss')) return [`${gk} says she has opened the hill path for you.`, 'At the top waits the big one: a queen bee who has been gobbling up names instead of honey. She is ever so hungry.', 'Have a cup of tea at the inn first. And remember: a word that obeys three rules can bind even her.'];
      return ['The Mossy Glade is east of the village. Practise on the critters there.', 'Fill the BIND bar as you fight (every word helps; parries, long words and three-rule words help most), and when one falls you get one word to bind it.', 'Your named spellkin fight for you now. Each loves a theme: use words from it and they hit harder!', `Then, Honey Hill. ${gk} guards the road north.`];
    },
  };

  /* the party bar under the map: tap one spellkin, then another to swap their places (anywhere). The
   * first one follows you about. Spellkin in storage (more than three bound) can only be swapped in
   * somewhere safe: the village and indoors. */
  let partyPick = null;
  const safeHere = () => !!(World.map && (World.map.interior || World.map.safe));
  function renderParty() {
    const d = Save.data, ids = party(), stored = reserves(), safe = safeHere();
    const note = partyPick != null ? 'TAP ANOTHER SLOT TO SWAP PLACES' : '';
    UI.party(
      [0, 1, 2].map((i) => { const id = ids[i]; return id ? { id, name: kinName(id), theme: themeLabel(KIN(id).theme), hp: kinHp(id), max: kinMax(id), lv: kinLevel(id) } : null; }),
      partyPick, [],
      (i) => {   // a party slot
        if (!ids[i] && partyPick == null) return;
        if (partyPick == null) { partyPick = i; audio.sfx('select'); }
        else if (partyPick === i) partyPick = null;
        else if (ids[i] && ids[partyPick]) { [ids[i], ids[partyPick]] = [ids[partyPick], ids[i]]; d.party = ids; partyPick = null; audio.sfx('swap'); syncFollower(); Save.write(); }
        else partyPick = null;
        renderParty();
      },
      (id) => {   // from storage into the picked slot (somewhere safe only)
        if (partyPick == null || !safeHere()) return;
        if (ids[partyPick]) ids[partyPick] = id; else ids.push(id);
        d.party = ids.slice(0, 3); partyPick = null; audio.sfx('swap'); syncFollower(); Save.write(); renderParty();
      }, note, safe && stored.length ? { label: `SPELLKIN BOX (${stored.length}) >`, fn: () => showKinMenu('bar') } : null);
  }

  /* ------------------------------ the SPELLKIN menu: party and box ------------------------------ */
  /* Your party of three across the top, everyone else in the box below (a scrolling grid, sortable).
   * Tap one, then another, to swap them; or use the buttons for the one picked. Reordering the party
   * works anywhere; anything that moves a spellkin in or out of the box only somewhere safe. At least
   * one spellkin always stays in the party. */
  const KIN_SORTS = ['CAUGHT', 'LEVEL', 'NAME', 'THEME'];
  let kinSel = null, kinSort = 0, kinFrom = 'menu';
  function kinInfo(id) {
    const def = SH.enemyById(id), r = kinRec(id);
    return { id, name: kinName(id), species: titleCase(def.name), theme: themeLabel(KIN(id).theme), mult: themeMult(id), lv: kinLevel(id), hp: kinHp(id), max: kinMax(id), exp: r.exp || 0, next: kinNext(kinLevel(id)) };
  }
  function boxIds() {
    const caught = Object.keys(Save.data.bound);
    const ids = reserves().slice().sort((a, b) => caught.indexOf(a) - caught.indexOf(b));
    const by = KIN_SORTS[kinSort];
    if (by === 'LEVEL') ids.sort((a, b) => kinLevel(b) - kinLevel(a));
    if (by === 'NAME') ids.sort((a, b) => kinName(a).localeCompare(kinName(b)));
    if (by === 'THEME') ids.sort((a, b) => themeLabel(KIN(a).theme).localeCompare(themeLabel(KIN(b).theme)));
    return ids;
  }
  function kinMove(a, b) {   // a, b: { where: 'party' | 'box', i?, id? }
    const d = Save.data, ids = party(), safe = safeHere();
    const inParty = (x) => x.where === 'party';
    if (inParty(a) && inParty(b)) {
      if (ids[a.i] && ids[b.i]) [ids[a.i], ids[b.i]] = [ids[b.i], ids[a.i]];
      else return false;
    } else {
      if (!safe) { audio.sfx('invalid'); toast('THE BOX ONLY OPENS IN TOWN', '', 1400); return false; }
      const p = inParty(a) ? a : b, x = inParty(a) ? b : a;
      if (x.where !== 'box') return false;
      if (ids[p.i]) ids[p.i] = x.id; else ids.push(x.id);
    }
    d.party = ids.filter(Boolean).slice(0, 3);
    audio.sfx('swap'); syncFollower(); Save.write();
    return true;
  }
  function showKinMenu(from) {
    const again = !from && !!overlay().querySelector('.kinmenu');   // a redraw after a tap: no entrance animation
    if (from) kinFrom = from;
    Game.menuOpen = true;
    const d = Save.data, ids = party(), box = boxIds(), safe = safeHere();
    const scroll = again ? overlay().querySelector('.km-box').scrollTop : 0;
    overlay().innerHTML = '';
    const p = el(`<div class="win panel kinmenu${again ? ' still' : ''}"></div>`);
    p.appendChild(el(`<h2>SPELLKIN <small>${Object.keys(d.bound).length} named</small></h2>`));
    const tap = (it) => {
      if (!kinSel) kinSel = it;
      else if (kinSel.where === it.where && (kinSel.i === it.i && kinSel.id === it.id)) kinSel = null;
      else if (kinSel.where === 'box' && it.where === 'box') kinSel = it;
      else { kinMove(kinSel, it); kinSel = null; }
      showKinMenu();
    };
    const isSel = (it) => kinSel && kinSel.where === it.where && kinSel.i === it.i && kinSel.id === it.id;
    // the party
    p.appendChild(el(`<div class="km-head">PARTY <small>the first one leads and follows you</small></div>`));
    const row = el(`<div class="km-party"></div>`);
    [0, 1, 2].forEach((i) => {
      const id = ids[i], it = { where: 'party', i, id: undefined };
      const b = document.createElement('button');
      b.className = 'km-card' + (id ? '' : ' empty') + (isSel(it) ? ' picked' : '') + (id && kinHp(id) <= 0 ? ' fainted' : '');
      if (id) {
        const k = kinInfo(id);
        b.appendChild(UI.kinPic(id, k.lv));
        b.appendChild(el(`<span class="km-txt">${UI.kinLines(k)}</span>`));
        if (i === 0) b.appendChild(el(`<em class="pb-lead">LEAD</em>`));
        b.setAttribute('aria-label', `${k.name}, level ${k.lv}, ${k.theme}` + (i === 0 ? ', leads' : ''));
      } else { b.textContent = '—'; b.setAttribute('aria-label', 'empty party slot'); }
      b.addEventListener('click', () => (id || kinSel ? tap(it) : null));
      row.appendChild(b);
    });
    p.appendChild(row);
    // the picked one, and what can be done with it
    const selId = kinSel && (kinSel.where === 'party' ? ids[kinSel.i] : kinSel.id);
    const detail = el(`<div class="km-detail"></div>`);
    if (selId) {
      const k = kinInfo(selId);
      detail.appendChild(UI.kinPic(selId, k.lv));
      detail.appendChild(el(`<div class="km-dtxt"><b>${k.name}</b><span>${k.species} · Lv ${k.lv}</span><span>★${k.theme} words ×${k.mult}</span><span>HP ${k.hp} / ${k.max} · EXP ${k.exp} / ${k.next}</span></div>`));
      const acts = el(`<div class="km-acts"></div>`);
      if (kinSel.where === 'party') {
        if (kinSel.i > 0) acts.appendChild(button('opt small', 'MAKE LEAD', () => { kinMove({ where: 'party', i: 0 }, kinSel); kinSel = null; showKinMenu(); }));
        if (ids.length > 1) acts.appendChild(button('opt small', safe ? 'SEND TO BOX' : 'SEND TO BOX <small>in town</small>', () => {
          if (!safe) { audio.sfx('invalid'); toast('THE BOX ONLY OPENS IN TOWN', '', 1400); return; }
          d.party = ids.filter((_, j) => j !== kinSel.i); kinSel = null; audio.sfx('swap'); syncFollower(); Save.write(); showKinMenu();
        }));
      } else if (ids.length < 3) acts.appendChild(button('opt small', safe ? 'ADD TO PARTY' : 'ADD TO PARTY <small>in town</small>', () => kinMove({ where: 'party', i: ids.length }, kinSel) && ((kinSel = null), showKinMenu())));
      detail.appendChild(acts);
    } else detail.appendChild(el(`<p class="dim">Tap a spellkin to see it. Tap one, then another, to swap them.${safe ? '' : ' (The box only opens in town: out here you can reorder your party.)'}</p>`));
    p.appendChild(detail);
    // the box
    const head = el(`<div class="km-head">BOX <small>${box.length} stored${safe ? '' : ' · opens in town'}</small></div>`);
    const sortB = button('km-sort', `SORT: ${KIN_SORTS[kinSort]}`, () => { kinSort = (kinSort + 1) % KIN_SORTS.length; showKinMenu(); });
    head.appendChild(sortB);
    p.appendChild(head);
    const grid = el(`<div class="km-box${safe ? '' : ' shut'}"></div>`);
    if (!box.length) grid.appendChild(el(`<p class="dim">Nobody in the box yet. Spellkin you bind with a full party wait here.</p>`));
    for (const id of box) {
      const k = kinInfo(id), it = { where: 'box', id };
      const b = document.createElement('button');
      b.className = 'km-tile' + (isSel(it) ? ' picked' : '');
      b.appendChild(UI.kinPic(id, k.lv));
      b.appendChild(el(UI.lvName(k.name, k.lv)));
      b.setAttribute('aria-label', `${k.name}, level ${k.lv}, ${k.theme}, in the box`);
      b.addEventListener('click', () => tap(it));
      grid.appendChild(b);
    }
    p.appendChild(grid);
    const opts = el(`<div class="opts"></div>`);
    opts.appendChild(button('opt gold', 'DONE', () => { kinSel = null; if (kinFrom === 'bar') { closeMenu(); renderParty(); } else showMenu(); }));
    p.appendChild(opts);
    overlay().appendChild(p);
    if (scroll) grid.scrollTop = scroll;   // (the box keeps its scroll position as you tap)
  }

  function setWorldMode() {
    Game.mode = 'world'; document.body.dataset.mode = 'world'; scene.mode = 'world';
    partyPick = null; renderParty();
    overlay().innerHTML = ''; UI.bubble(null); toast(null);
    requestAnimationFrame(() => World.resize($('scene'), $('stage')));
  }
  function playAreaMusic(m) { audio.unlock(); audio.enraged = false; audio.play(m.music === 'battle' ? 'wild' : 'camp'); }

  function newGame() {
    Save.reset();
    if (q.has('skipintro')) {
      // tests and debugging: the intro done, everyone named, the lab scene over
      const d = Save.data;
      Object.assign(d, { player: 'WREN', names: { elder: 'FENNEL', gran: 'COCOA', guard: 'HONEY', gardener: 'DAISY', child: 'MARBLES', mother: 'MUFFIN', aide: 'COMET' } });
      Object.assign(d.flags, { intro: true, townNamed: true, ambushDone: true });
      // ?party=jelly:bubble,frog:river binds those species with those names, in that order
      for (const pair of (q.get('party') || '').split(',').filter(Boolean)) {
        const [id, word] = pair.split(':');
        if (SH.enemyById(id) && word) { d.bound[id] = { name: word.toUpperCase(), word }; d.kin[id] = { level: SH.enemyById(id).level, exp: 0 }; joinParty(id); }
      }
      Save.write();
      enterWorld('town', 3, 7, 'down');
      return;
    }
    playIntro();
  }
  function continueGame() {
    const p = Save.data.pos || { map: 'town', x: 3, y: 7, dir: 'down' };
    enterWorld(p.map, p.x, p.y, p.dir);
  }
  function enterWorld(map, x, y, dir) {
    setWorldMode();
    World.enter(map, x, y, dir);
    savePos();
  }
  function savePos() { if (World.map) { Save.data.pos = { map: World.map.id, x: World.x, y: World.y, dir: World.dir }; Save.write(); } }

  /* dialogue: typewriter text in a window over the scene; A / tap advances */
  const Dlg = { lines: null, i: 0, shown: 0, opts: null };
  function say(lines, opts = {}) {
    Dlg.lines = lines; Dlg.i = 0; Dlg.opts = opts; Dlg.shown = 0;
    $('dlg-name').textContent = opts.name || ''; $('dlg-name').hidden = !opts.name;
    $('dialog').hidden = false; $('dlg-choices').innerHTML = '';
    renderDlg();
  }
  function renderDlg() {
    const full = Dlg.lines[Dlg.i];
    $('dlg-text').textContent = full.slice(0, Math.floor(Dlg.shown));
    const last = Dlg.i === Dlg.lines.length - 1, done = Dlg.shown >= full.length;
    $('dialog').classList.toggle('more', done && !(last && Dlg.opts.choices));
    if (done && last && Dlg.opts.choices && !$('dlg-choices').children.length) {
      for (const c of Dlg.opts.choices) $('dlg-choices').appendChild(button('opt', c.label, () => { closeDlg(); c.fn(); }));
    }
  }
  function advanceDlg() {
    if (!Dlg.lines) return;
    const full = Dlg.lines[Dlg.i];
    if (Dlg.shown < full.length) { Dlg.shown = full.length; renderDlg(); return; }
    if (Dlg.i === Dlg.lines.length - 1 && Dlg.opts.choices) return;
    audio.sfx('select');
    if (Dlg.i < Dlg.lines.length - 1) { Dlg.i++; Dlg.shown = 0; renderDlg(); return; }
    const then = Dlg.opts.then; closeDlg(); if (then) then();
  }
  function closeDlg() { Dlg.lines = null; $('dialog').hidden = true; $('dlg-choices').innerHTML = ''; }
  const talking = () => !!Dlg.lines || Game.menuOpen;

  function innRest(npc) {
    const d = Save.data;
    if (npcTalk(npc)) return;
    say(['Hello, sweet pea!', d.hp < d.maxHp ? 'You look all bumped about. A cup of tea and a little nap?' : 'A cup of tea and a little nap? I will write down your adventure in my diary.'], {
      name: npcName('gran'),
      choices: [
        { label: 'NAP <small>restores HP · saves</small>', fn: () => {
          healAll(); savePos();
          World.fade = { t: 0, dur: 0.5, out: true, done: () => { audio.sfx('heal'); World.fade = { t: 0, dur: 0.6, out: false, done: null };
            say([`You nap in the sunshine. Everyone's HP is fully restored.`, 'Gran writes your adventure in her diary.'], { name: npcName('gran') }); } };
        } },
        { label: 'NOT NOW', fn: () => say(['Off you go then! The kettle is always on.'], { name: npcName('gran') }) },
      ],
    });
  }

  function worldBattle(enemyId, info) {
    let def = SH.enemyById(enemyId);
    if (info.tutorial) def = Object.assign({}, def, TUTORIAL_JELLY);
    Game.fromWorld = info; savePos();
    audio.sfx('notice');
    setTimeout(() => startBattle(def, info.theme), 250);
  }

  function backToWorld(won) {
    const info = Game.fromWorld || {};
    Game.fromWorld = null;
    const d = Save.data;
    if (!won) {
      healAll();
      enterWorld('home', 5, 4, 'down');
      World.busy = false; World.cooldown = 1;
      playAreaMusic(World.map);
      const razz = info.trainer === 'rival';
      setTimeout(() => say(razz
        ? ['...the smell of toast. The kettle, singing.', 'Gran found you having a lie-down and brought you home to the inn.', 'That noisy boy from the sleepy house went tearing off south, whooping his head off. Something about naming everything first.', 'Never you mind him, sweet pea. Your words are still yours.']
        : ['...the smell of toast. The kettle, singing.', 'Gran found you having a lie-down and brought you home to the inn.', 'Your words are still yours, sweet pea. Try again when you are ready.'], { name: npcName('gran') }), 400);
      return;
    }
    if (info.boss) d.flags[info.boss] = true;
    const p = d.pos || { map: 'town', x: 3, y: 7, dir: 'down' };
    if (info.trainer) {
      setWorldMode();
      if (!World.map || World.map.id !== p.map) World.enter(p.map, p.x, p.y, p.dir);
      playAreaMusic(World.map);
      World.busy = true;
      const n = World.npcs.find((q) => q.id === info.trainer);
      setTimeout(() => (info.after ? info.after(n) : namelessBeaten(n)), 400);
      return;
    }
    setWorldMode();
    if (!World.map || World.map.id !== p.map) World.enter(p.map, p.x, p.y, p.dir);
    syncFollower();
    World.resolveEncounter(info.roamer, true);
    if (info.boss && World.boss) World.boss.gone = true;
    playAreaMusic(World.map);
    savePos();
    if (info.boss) {
      const q = d.bound.king;
      // bound, she stays with you; beaten but unnamed, she buzzes off to bumble about the Mossy Glade
      setTimeout(() => say(q
        ? ['The queen hiccups out every name she ever swallowed.', 'They flutter down the hill like butterflies, home to the village.', `And ${q.name}? She settles on the brim of your hat, humming. She seems very pleased with her new name.`, 'The village will want to hear about this!']
        : ['The queen hiccups out every name she ever swallowed.', 'They flutter down the hill like butterflies, home to the village.', 'The queen herself shakes off the dizziness, gives a cross little buzz, and zooms away east over the trees.', 'Something tells you she will be bumbling about the Mossy Glade from now on. Still without a name.', 'The village will want to hear about this!'], { name: PN() }), 600);
    }
    if (info.tutorial) afterAmbush();
  }

  /* the menu: HP, the creatures you have named, help, sound */
  function showMenu() {
    Game.menuOpen = true;
    const d = Save.data, need = expToNext(d.level);
    overlay().innerHTML = '';
    const p = el(`<div class="win panel"></div>`);
    p.innerHTML = `<h2>${PN()} · Lv ${d.level}</h2>
      <div class="row"><span class="k">HP</span><span class="v">${d.hp} / ${d.maxHp}</span></div>
      <div class="row"><span class="k">EXP to next level</span><span class="v">${d.exp} / ${need}</span></div>
      <div class="bar expbar"><i style="transform:scaleX(${Math.min(1, d.exp / need)})"></i></div>
      <p class="dim" style="margin-top:8px">Named critters: ${SH.ENEMIES.map((e) => d.bound[e.id] ? '<b style="color:var(--gold)">' + d.bound[e.id].name + '</b>' : '???').join(' · ')}</p>
      ${d.loot.length ? `<p class="dim">Pack: ${d.loot.join(' · ')}</p>` : ''}`;
    const opts = el(`<div class="opts"></div>`);
    opts.appendChild(button('opt gold', 'BACK TO ADVENTURE', closeMenu));
    if (Object.keys(d.bound).length) opts.appendChild(button('opt', `SPELLKIN <small>party &amp; box · ${Object.keys(d.bound).length}</small>`, () => showKinMenu('menu')));
    opts.appendChild(button('opt', 'HOW TO PLAY', () => { showHowTo(); }));
    opts.appendChild(button('opt', d.muted ? 'SOUND: OFF' : 'SOUND: ON', () => { d.muted = !d.muted; audio.setMuted(d.muted); UI.setMuted(d.muted); Save.write(); showMenu(); }));
    opts.appendChild(button('opt', 'SAVE & QUIT TO TITLE', () => { closeMenu(); savePos(); showTitle(); }));
    p.appendChild(opts);
    overlay().appendChild(p);
  }
  function closeMenu() { Game.menuOpen = false; overlay().innerHTML = ''; }

  /* ------------------------------ battle ------------------------------ */
  function mulberry(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function startBattle(def, theme, chained) {
    Game.def = def;
    Game.menuOpen = false; closeDlg();
    setMode('battle');
    audio.unlock(); audio.enraged = false;
    if (!chained) { audio.stop(); audio.sfx('transition'); }
    const tr = Game.fromWorld && Game.fromWorld.trainer ? Game.fromWorld : null;
    scene.setEnemy(tr ? tr.portrait : def.sprite, theme || def.theme);
    if (tr) scene.enemy.sketch = tr.sketch === false ? 0 : 1;
    // who fights: the first spellkin in the party with HP left (a chained fight keeps whoever is out)
    if (!chained) { Game.active = party().find((id) => kinHp(id) > 0) || null; Game.fought = new Set(); Game.themeBy = {}; }
    const act = Game.active;
    scene.setHero(act);
    const d = Save.data;
    const seed = q.has('seed') ? +q.get('seed') : ((Date.now() ^ 0x5bd1e995) >>> 0);
    Game.typed = ''; Game.pendingHits = 0; Game.endT = 0;
    Game.battle = SH.battle.create(def, { maxHp: act ? kinMax(act) : d.maxHp, hp: act ? kinHp(act) : Math.max(1, Math.min(d.maxHp, d.hp || d.maxHp)), parryBonus: d.parry }, { rng: mulberry(seed), on: onEvent, onFaint });
    const b = Game.battle;
    UI.setFoe(tr ? tr.title || 'NAMELESS' : nameOf(def), 1, tr ? 'TEAM ' + '●'.repeat(tr.team.length - tr.slot) + '○'.repeat(tr.slot) : 'Lv ' + def.level, false);
    fighterUI();
    document.querySelector('.k-cast span').textContent = 'CAST';
    UI.setBind(0);
    const owned = Game.fromWorld && Game.fromWorld.trainer;
    document.querySelector('.bind-row').style.visibility = owned ? 'hidden' : '';
    Game.binding = null; Game.bindOutcome = null; Game.bindBonus = false; Game.flareTold = false;
    // REROLL is SKIP on the binding screen; back to REROLL for the fight
    document.querySelector('.k-swap span').textContent = 'REROLL'; document.querySelector('.k-swap').style.visibility = '';
    UI.setHero(b.hp, b.maxHp); UI.setCharge(b.charge, false);
    refreshKin();
    document.querySelector('.rules-head .hdr').textContent = 'WEAK POINTS';
    UI.setRules(b.stack.rules, b.stack.mult(), 0, b.stack.max);
    refreshWord();
    Game.paused = true;
    if (!chained) scene.transition(false, 0.7);
    const fast = q.has('fast');
    const fight = () => {
      if (Game.battle !== b) return;
      scene.showBanner('FIGHT!', 'combo', 0.8); if (!chained) audio.play('battle'); Game.paused = false;
    };
    if (tr) return trainerIntro(tr, def, theme || def.theme, b, fight, chained);
    setTimeout(() => toast(nameOf(def) + ' APPEARS!' + (act ? ` · GO, ${kinName(act)}!` : ''), 'info', 1300), fast ? 0 : 350);
    setTimeout(fight, fast ? 50 : 1500);
  }

  /* a Nameless one stands in the fight first (still an uncoloured sketch), calls out, then pulls
   * back out of the scene and their spellkin bounds in. Between spellkin they step back in. */
  function trainerIntro(tr, def, theme, b, fight, chained) {
    const e = scene.enemy, ok = () => Game.battle === b;
    const say = () => { const [cx] = e.center(); return scene.toCss(cx - 8, e.y + e.dy + e.box.y0 - 6); };
    if (chained) { e.dx = 80; scene.tween(e, 'dx', 0, 0.35, (k) => 1 - (1 - k) * (1 - k)); }
    setTimeout(() => { if (ok()) { UI.bubble(tr.shout[tr.slot] || '...', ...say(), 'say'); audio.sfx('notice'); } }, chained ? 450 : 1000);
    setTimeout(() => {
      if (!ok()) return;
      UI.bubble(null);
      scene.tween(e, 'dx', 100, 0.4, (k) => k * k, () => setTimeout(() => {
        if (!ok()) return;
        scene.setEnemy(def.sprite, theme);
        const f = scene.enemy; f.dx = 70;
        scene.tween(f, 'dx', 0, 0.35, (k) => 1 - (1 - k) * (1 - k));
        setTimeout(() => { if (ok()) scene.burst(...f.center(), ['white', 'ice', 'sky', 'pink'], 18, 70); }, 300);
        audio.sfx('select');
        UI.setFoe(foeName(def), 1, 'Lv ' + def.level, false);
        toast(`${tr.title || 'THE NAMELESS'} SENDS OUT ${foeName(def)}! (${tr.slot + 1} OF ${tr.team.length})`, 'info', 1600);
        setTimeout(fight, 1000);
      }, 0));
    }, chained ? 1700 : 2600);
  }

  /* the fights in a Nameless one's challenge run as one: what each earned is added up for one results screen */
  function mergeStats(a, s) {
    if (!a) return Object.assign({}, s, { burned: [...s.burned], words: [...s.words] });
    return Object.assign({}, a, {
      damage: a.damage + s.damage, longest: s.longest.length > a.longest.length ? s.longest : a.longest, maxDepth: Math.max(a.maxDepth, s.maxDepth),
      parries: a.parries + s.parries, overloads: a.overloads + s.overloads, best: !a.best || (s.best && s.best.dmg > a.best.dmg) ? s.best : a.best,
      casts: a.casts + s.casts, misses: a.misses + s.misses, bites: a.bites + s.bites, stuns: a.stuns + s.stuns,
      burned: [...a.burned, ...s.burned], words: [...a.words, ...s.words], time: a.time + s.time, swaps: a.swaps + s.swaps,
      themed: (a.themed || 0) + (s.themed || 0), tags: (a.tags || 0) + (s.tags || 0),
    });
  }
  function chainNext() {
    const b = Game.battle, info = Game.fromWorld, d = Save.data, def = Game.def;
    const C = Game.chain || (Game.chain = { exp: 0, stats: null, defs: [] });
    C.exp += def.exp + 5 * b.stats.parries + 5 * b.stats.overloads;
    C.stats = mergeStats(C.stats, b.stats);
    C.defs.push(def);
    storeFighterHp(b.hp);
    info.slot++;
    startBattle(SH.enemyById(info.team[info.slot]), info.theme, true);
  }

  /* ------------------------------ the party in battle ------------------------------ */
  // the fighter's name, HP and theme in the status window, and its theme on the battle maths
  function fighterUI() {
    const b = Game.battle, act = Game.active;
    $('hero-name').textContent = act ? kinName(act) : PN();
    UI.setTheme(act ? themeLabel(KIN(act).theme) : null, act ? themeMult(act) : 0, act ? kinLevel(act) : null);
    if (b) { b.setTheme(act ? KIN(act).theme : null, themeMult(act)); UI.setHero(b.hp, b.maxHp); }
    if (act && Game.fought) Game.fought.add(act);
  }
  function storeFighterHp(hp) { if (Game.active) setKinHp(Game.active, hp); else Save.data.hp = Math.max(1, Math.round(hp)); }
  // the others who could step in now (none once Wren is fighting alone)
  const bench = () => (Game.active ? party().filter((id) => id !== Game.active && kinHp(id) > 0) : []);
  function refreshKin() {
    UI.setKin(Game.mode === 'battle' && Game.battle ? bench().map((id) => ({ id, name: kinName(id), theme: themeLabel(KIN(id).theme), hp: kinHp(id), max: kinMax(id), lv: kinLevel(id) })) : [], party().length > 0);
  }
  // a bite drops the fighter: the next in the party steps in, then Wren, then the fight is lost
  function onFaint() {
    const d = Save.data, cur = Game.active;
    if (!cur) return null;
    setKinHp(cur, 0);
    const next = party().find((id) => id !== cur && kinHp(id) > 0) || null;
    Game.fainted = cur; Game.active = next;
    return next ? { hp: kinHp(next), maxHp: kinMax(next) } : { hp: Math.max(1, Math.min(d.maxHp, d.hp)), maxHp: d.maxHp };
  }
  // someone new steps in: a hop in from the left, a banner, the new theme; a spellkin tagged in says
  // its own name if it fits the rules and has not been said yet
  function sendIn(id) {
    const b = Game.battle;
    scene.setHero(id);
    const h = scene.hero; h.dx = -36;
    scene.tween(h, 'dx', 0, 0.35, (k) => 1 - (1 - k) * (1 - k));
    setTimeout(() => { const [hx, hy] = h.center(); scene.burst(hx, hy, ['white', 'pink', 'blush', 'pale'], 14, 60); }, 300);
    scene.showBanner(id ? `GO, ${kinName(id)}!` : `${PN()} STEPS UP!`, 'combo', 1.0);
    audio.sfx('select');
    fighterUI(); refreshKin(); refreshWord();
    if (id && b) setTimeout(() => tagInSay(id), 800);
  }
  function tagInSay(id) {
    const b = Game.battle;
    if (!b || Game.active !== id || b.state === 'won' || b.state === 'lost') return;
    const w = Save.data.bound[id].word;
    if (!b.stack.check(w).ok) return;
    const [hx, hy] = scene.hero.center();
    scene.text(hx + 6, hy - 30, kinName(id) + '!', 'combo', { vy: -14, g: 0, life: 1.1 });
    const keep = Game.typed;
    Game.autoSay = true;
    b.cast(w);
    Game.autoSay = false;
    Game.typed = keep; refreshWord();
  }
  // the swap key: tag in someone from the bench (picked from a little menu when there are two)
  function openSwap() {
    const b = Game.battle, ids = bench();
    if (!ids.length) { audio.sfx('invalid'); toast(Game.active ? 'NO ONE ELSE CAN FIGHT' : party().length ? 'EVERYONE ELSE HAS FAINTED' : 'BIND A SPELLKIN TO FIGHT FOR YOU', '', 1300); return; }
    if (ids.length === 1) return tagIn(ids[0]);
    UI.swapMenu(ids.map((id) => ({ id, name: kinName(id), theme: themeLabel(KIN(id).theme), hp: kinHp(id), max: kinMax(id), lv: kinLevel(id) })), tagIn);
  }
  function tagIn(id) {
    const b = Game.battle;
    if (!b || !Game.active || b.state === 'won' || b.state === 'lost' || Game.mode !== 'battle') return;
    setKinHp(Game.active, b.hp);
    Game.active = id;
    b.tagIn(kinHp(id), kinMax(id), true);
    sendIn(id);
  }

  function refreshWord() {
    if (Game.naming) {
      const N = Game.naming, w = Game.typed, i = SH.lexicon.idx(w);
      const st = N.rules.map((r) => (w ? r.test(w, i >= 0 ? i : undefined) : null));
      UI.setWord(w, w && st.every(Boolean) && (N.free || i >= 0) ? 'ok' : '');
      UI.liveChips(st);
      return;
    }
    const b = Game.battle; if (!b) return;
    const stack = Game.binding ? Game.binding.stack : b.stack;
    const w = Game.typed;
    const c = w ? stack.check(w) : null;
    UI.setWord(w, c && c.ok ? 'ok' : '');
    // while typing: does this word fit the fighter's theme? (it would power it up)
    const th = !Game.binding && Game.active && KIN(Game.active).theme, i = w ? SH.lexicon.idx(w) : -1;
    UI.wordTheme(th && i >= 0 && SH.lexicon.fields[th] && SH.lexicon.fields[th].mask[i] > 0 ? `${themeLabel(th)} ×${themeMult(Game.active)}` : null);
    UI.liveChips(stack.rules.map((r, i) => (w ? !c.fails[i] : null)));
  }

  function bubblePos() {
    const [mx, my] = scene.enemy.anchor('mouth');
    return scene.toCss(mx + 4, my - 14);
  }

  const INVALID = { unknown: 'NOT A WORD I KNOW', used: 'ALREADY SPOKEN', burned: 'THAT WORD WAS GOBBLED', rules: 'MISSES A WEAK POINT', short: 'TOO SHORT' };
  let bubbleWord = '';

  function onEvent(type, data) {
    const b = Game.battle, e = scene.enemy, h = scene.hero;
    if (!b) return;
    switch (type) {
      case 'windup':
        e.play('windup', { fps: 8 }); e.jitter = 1;
        audio.sfx('windup');
        // the lanternmoth's FLARE: its lantern blazes as it winds up; a parry now fills BIND twice as fast
        if (Game.def.parryBind) {
          scene.flashScreen('butter', data.dur, 0.28);
          if (!Game.flareTold) { Game.flareTold = true; toast('IT FLARES! PARRY NOW FOR DOUBLE BIND', 'good', 1800); }
        }
        bubbleWord = data.word || 'GRRRH…';
        UI.bubble(bubbleWord, ...bubblePos());
        break;
      case 'lunge': {
        e.jitter = 0;
        UI.bubble(bubbleWord, ...bubblePos(), 'eat');
        e.play('lunge', { fps: 14, loop: false, hold: 0.3 });
        const [mx] = e.anchor('mouth');
        const hx = h.x + h.box.x1;
        scene.tween(e, 'dx', hx - (mx - e.dx) + 6, 0.14, (k) => k * k);
        break;
      }
      case 'bite': {
        audio.sfx('bite');
        scene.stop(4); scene.shake(4, 0.3); scene.flashScreen('crim1', 0.1, 0.16);
        h.flashT = 0.2;
        if (data.hp <= 0) h.play('down', { loop: true }); else h.play('hurt', { fps: 6, hold: 0.25 });
        const [hx, hy] = h.center();
        scene.text(hx, hy - 16, String(data.dmg), 'hurt');
        scene.burst(hx + 4, hy, ['white', 'blush', 'pink', 'rose'], 10, 60);
        UI.setHero(data.hp, b.maxHp);
        if (data.word && Game.typed === data.word) toast('GOBBLED!', '', 900);
        setTimeout(() => UI.bubble(null), 200);
        scene.tween(e, 'dx', 0, 0.4, (k) => 1 - (1 - k) * (1 - k), () => { if (b.state !== 'won') e.play('idle'); });
        refreshWord();
        break;
      }
      case 'hit': {
        if (!Game.autoSay) { Game.typed = ''; refreshWord(); }
        audio.sfx('cast');
        h.play('cast', { fps: 12, hold: 0.18 });
        if (data.parry) {
          e.jitter = 0; e.play('stagger');
          UI.bubble(bubbleWord, ...bubblePos(), 'parried');
          setTimeout(() => UI.bubble(null), 420);
          audio.sfx('parry');
          scene.showBanner('PARRY!', 'parry');
          scene.flashScreen('ice1', 0.12, 0.35);
        }
        Game.pendingHits++;
        scene.castLetters(data.word, () => {
          Game.pendingHits--;
          const [cx, cy] = e.center();
          const big = data.parry || data.overload || data.dmg >= 70;
          scene.stop(data.overload ? 5 : 3); scene.shake(data.overload ? 5 : data.parry ? 3 : 2, 0.22);
          e.flashT = 0.16;
          audio.sfx('impact', data.combo);
          scene.burst(cx, cy, data.overload ? ['white', 'vio3', 'vio2', 'vio1'] : ['white', 'pale', 'gold', 'amber'], data.overload ? 22 : 14, data.overload ? 95 : 70);
          scene.text(cx, cy - 18, String(data.dmg), data.overload ? 'over' : data.parry ? 'crit' : 'dmg', { size: big ? 16 : 8 });
          if (data.combo > 1) scene.text(cx + 20, cy - 36, `${data.combo} COMBO`, 'combo', { vy: -14, g: 0, life: 0.9 });
          if (data.parry && Game.def.parryBind) scene.text(cx + 16, cy + 6, 'BIND ×' + Game.def.parryBind, 'over', { vy: -10, g: 0, life: 0.9 });
          if (data.rare) scene.text(cx - 18, cy + 4, 'RARE!', 'heal', { vy: -10, g: 0, life: 0.7 });
          else if (data.long && !data.overload && !data.parry) scene.text(cx - 18, cy + 4, 'LONG!', 'heal', { vy: -10, g: 0, life: 0.7 });
          if (data.push >= 0.08) UI.pushCharge();
          if (data.stun && b.state === 'stunned') showStun(b.stunDur - b.stateT);
          else if (!data.parry && e.anim === 'idle') e.play('recoil', { fps: 8, hold: 0.15 });
          UI.setFoe(foeName(Game.def), b.foeHp / b.foeMax, b.enraged ? 'GRUMPY' : 'Lv ' + Game.def.level, b.enraged);
          if (data.themed && Game.active) Game.themeBy[Game.active] = (Game.themeBy[Game.active] || 0) + 1;
          if (data.themed) {   // a word in the fighter's theme: it powers up
            const [hx, hy] = h.center();
            scene.text(hx + 4, hy - 26, `${themeLabel(data.themed)} ×${data.themeMult}`, 'heal', { vy: -12, g: 0, life: 1.0 });
            scene.burst(hx, hy, ['white', 'butter', 'gold', 'pink'], 10, 50);
          }
          if (data.overload) {
            scene.showBanner('OVERLOAD!', 'over', 1.0);
            scene.flashScreen('vio3', 0.18, 0.35);
            audio.sfx('overload');
            if (data.heal) { const [hx, hy] = h.center(); scene.text(hx, hy - 20, '+' + data.heal, 'heal'); audio.sfx('heal'); }
            UI.setHero(b.hp, b.maxHp);
          }
          if (b.state === 'won' && Game.pendingHits === 0) victory();
        });
        break;
      }
      case 'rules': {
        if (Game.battle === b) { UI.setRules(b.stack.rules, b.stack.mult(), data.newIdx, b.stack.max); refreshWord(); refreshKin(); }
        break;
      }
      case 'bindfill':
        UI.setBind(b.bind);
        if (data.full) {
          audio.sfx('bindfull');
          toast(Save.data.bound[Game.def.id] ? 'BIND BAR FULL · BONUS EXP!' : 'BINDING INK FULL · FINISH IT TO BIND', 'good', 1600);
        }
        break;
      case 'stun':
        if (!data.fromCast) showStun(data.dur);   // cast stuns show when the letters land
        break;
      case 'unstun':
        scene.dizzy = 0;
        if (e.anim === 'stagger') e.play('idle');
        break;
      case 'invalid':
        audio.sfx('invalid');
        UI.shakeWord(); scene.shake(1, 0.12);
        UI.liveChips(b.stack.rules.map((r, i) => !data.fails[i]), true);
        toast(INVALID[data.reason] || 'NO EFFECT', '', 1100);
        break;
      case 'swap':
        audio.sfx('swap');
        scene.showBanner('REROLL', 'over', 0.6);
        toast('THE FOE GROWS RESTLESS', 'info', 1000);
        break;
      case 'faint': {
        // the fighter is out: it slumps and fades, and the next one steps in
        const who = Game.fainted, old = h;
        Game.paused = true; UI.bubble(null);
        const [hx, hy] = old.center();
        scene.text(hx, hy - 30, `${kinName(who)} FAINTED`, 'hurt', { vy: -10, g: 0, life: 1.2 });
        setTimeout(() => { old.dissolve = 0; audio.sfx('dissolve'); }, 450);
        setTimeout(() => { if (Game.battle !== b) return; sendIn(Game.active); Game.paused = false; }, 1500);
        break;
      }
      case 'tagin':
        if (data.cost) toast('THE FOE GROWS RESTLESS', 'info', 1000);
        break;
      case 'lost':
        Game.endT = 0.01;
        e.play('idle');
        setTimeout(() => { audio.jingle('defeat'); scene.showBanner('WREN FALLS', 'hurt', 2.0); }, 400);
        setTimeout(() => showResults(false), 2600);
        break;
    }
  }

  /* a long word dazes the foe: dizzy stars, stagger loop, frozen bite bar */
  function showStun(dur) {
    const e = scene.enemy;
    if (!e || !Game.battle || Game.battle.state !== 'stunned') return;
    e.jitter = 0; e.play('stagger');
    scene.dizzy = Math.max(0.2, dur);
    const [hx, hy] = e.anchor('head');
    scene.text(hx - 6, hy - 30, 'DIZZY!', 'parry', { vy: -8, g: 0, life: 1.1 });
    audio.sfx('stun');
  }

  function victory() {
    if (Game.endT) return;
    const tutorial = Game.fromWorld && Game.fromWorld.tutorial, owned = Game.fromWorld && Game.fromWorld.trainer;
    const full = !owned && Game.battle && Game.battle.bind >= 1;   // someone else's spellkin can't be bound
    if (owned && Game.fromWorld.slot + 1 < Game.fromWorld.team.length) {
      // no break: this one fades, the Nameless one steps back in and sends out the next
      Game.endT = 0.01; UI.bubble(null);
      const e = scene.enemy;
      setTimeout(() => { e.dissolve = 0; audio.sfx('dissolve'); }, 250);
      setTimeout(() => { if (Game.mode === 'battle') chainNext(); }, 1500);
      return;
    }
    // a species is bound once: a full bar against a kind you have already named is bonus EXP instead
    if (Game.battle && ((full && !Save.data.bound[Game.def.id]) || tutorial)) { startBinding(); return; }
    if (full) { Game.bindBonus = true; setTimeout(() => scene.showBanner('BIND BONUS!', 'over', 1.2), 1500); }
    Game.endT = 0.01;
    const e = scene.enemy;
    UI.bubble(null);
    setTimeout(() => { e.dissolve = 0; audio.sfx('dissolve'); }, 250);
    setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); scene.showBanner('VICTORY!', 'combo', 1.8); }, 700);
    setTimeout(() => showResults(true), 3000);
  }

  /* ------------------------------ binding ------------------------------ */
  /* The ink was full when the foe fell: it is held in a rune circle and Wren gets ONE word that
   * must obey a fresh full stack of rules (three for the early foes). Typos and spent words do not use up the chance; a real word that
   * misses a rule does. */
  function startBinding() {
    const b = Game.battle, def = Game.def, e = scene.enemy;
    Game.endT = 0.01;
    UI.bubble(null);
    const profile = Object.assign({}, def, { menus: [['easy'], ['easy'], ['easy', 'medium'], ['medium']], semChance: [0.25, 0.2, 0.2, 0.2], reserve: 10 });
    const st = SH.rules.createStack(profile, b.rng);
    for (const w of b.stats.words) { const i = SH.lexicon.idx(w); if (i >= 0) st.used.add(i); }
    st.growTo(st.max);
    Game.binding = { stack: st, done: false };
    Game.typed = '';
    Game.mode = 'bind'; document.body.dataset.mode = 'bind';
    e.jitter = 0; e.play('stagger');
    scene.binding = 1; scene.enrage = 0;
    audio.stop(); audio.sfx('bindstart');
    scene.showBanner('BIND IT!', 'over', 1.4);
    UI.setRules(st.rules, st.mult(), -1, st.max);
    document.querySelector('.rules-head .hdr').textContent = 'BINDING · ONE WORD';
    UI.setCharge(1, false, true); $('charge-label').textContent = 'ONE TRY';
    // SKIP: can't think of one? It is simply beaten (not in the lab, where the binding is the point)
    document.querySelector('.k-swap span').textContent = 'SKIP';
    document.querySelector('.k-swap').style.visibility = Game.fromWorld && Game.fromWorld.tutorial ? 'hidden' : 'visible';
    refreshWord();
    setTimeout(() => toast(`ONE WORD THAT OBEYS ALL ${['', '', 'TWO', 'THREE', 'FOUR'][st.max]} RULES`, 'info', 2200), 900);
  }

  function bindCast() {
    const B = Game.binding;
    if (!B || B.done || !Game.typed) return;
    const w = Game.typed;
    const c = B.stack.check(w);
    if (!c.ok && c.reason !== 'rules') {   // typo, too short or spent: shake, the chance is kept
      audio.sfx('invalid'); UI.shakeWord();
      toast(INVALID[c.reason] + ' · TRY AGAIN', '', 1300);
      return;
    }
    B.done = true;
    const def = Game.def, d = Save.data, e = scene.enemy;
    Game.typed = ''; refreshWord();
    if (c.ok) {
      const first = !d.bound[def.id];
      if (first) { d.bound[def.id] = { name: w.toUpperCase(), word: w }; d.kin[def.id] = { level: def.level, exp: 0 }; Game.joined = joinParty(def.id); }
      Game.bindOutcome = { bound: true, word: w, name: d.bound[def.id].name, named: first };
      Save.write();
      audio.sfx('cast'); scene.hero.play('cast', { fps: 12, hold: 0.25 });
      scene.castLetters(w, () => {
        audio.sfx('bindfull'); scene.flashScreen('pale', 0.25, 0.5); scene.stop(6); scene.shake(3, 0.3);
        scene.binding = 2;
        scene.showBanner('BOUND!', 'over', 1.2);
        UI.setFoe(nameOf(def), 0, 'BOUND', false);
        scene.hero.play('victory', { loop: true });
        // the naming ceremony: its own scene, then the results
        setTimeout(() => {
          const name = d.bound[def.id].name;
          SH.ceremony.naming({
            actor: e, name, word: w, reunion: !first, by: titleCase(PN()),
            species: def.name.replace(/\b\w+/g, (x) => x[0] + x.slice(1).toLowerCase()),
            lines: first ? SH.ceremony.namingLines(def, w) : [`${name} remembers you, and wiggles happily.`, `It keeps its name, but it liked "${w.toUpperCase()}" too.`],
            book: SH.ENEMIES.map((x) => ({ name: d.bound[x.id] && d.bound[x.id].name, isNew: first && x.id === def.id })),
          }).then(() => { scene.binding = 0; e.dissolve = 0; showResults(true); });
        }, 1300);
      });
    } else if (Game.fromWorld && Game.fromWorld.tutorial) {
      // the first binding always works out: a miss just tries again
      B.done = false;
      audio.sfx('invalid'); UI.shakeWord();
      UI.liveChips(B.stack.rules.map((r, i) => !c.fails[i]), true);
      toast('NOT QUITE · IT HAS TO FIT EVERY RULE · TRY AGAIN', '', 2000);
    } else {
      Game.bindOutcome = { bound: false, word: w };
      audio.sfx('crumble');
      UI.liveChips(B.stack.rules.map((r, i) => !c.fails[i]), true);
      toast('THE BINDING FAILS · IT SLIPS AWAY', '', 1800);
      setTimeout(() => { scene.binding = 0; e.dissolve = 0; audio.sfx('dissolve'); }, 700);
      setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); scene.showBanner('VICTORY', 'combo', 1.4); }, 1300);
      setTimeout(() => showResults(true), 3400);
    }
  }

  function bindSkip() {
    const B = Game.binding, e = scene.enemy;
    if (!B || B.done || (Game.fromWorld && Game.fromWorld.tutorial)) return;
    B.done = true;
    Game.bindOutcome = { bound: false, skipped: true };
    Game.typed = ''; refreshWord();
    audio.sfx('select');
    setTimeout(() => { scene.binding = 0; e.dissolve = 0; audio.sfx('dissolve'); }, 200);
    setTimeout(() => { audio.jingle('victory'); scene.hero.play('victory', { loop: true }); scene.showBanner('VICTORY', 'combo', 1.4); }, 800);
    setTimeout(() => showResults(true), 2600);
  }

  /* ------------------------------ results ------------------------------ */
  function showResults(won) {
    UI.swapMenu(null);
    const b = Game.battle, def = Game.def, d = Save.data, C = Game.chain;
    const s = C ? mergeStats(C.stats, b.stats) : b.stats;
    Game.battle = null; Game.binding = null; Game.chain = null;
    const bonus = won && Game.bindBonus ? Math.round(def.exp * 0.5) : 0;   // a full BIND bar against a species already named
    const exp = (won ? def.exp + 5 * b.stats.parries + 5 * b.stats.overloads : Math.round(def.exp * 0.25)) + bonus + (C ? C.exp : 0);
    // spellkin already beaten earlier in a Nameless one's challenge count as beaten
    if (C) for (const x of C.defs) if (!d.defeated.includes(x.id)) { d.defeated.push(x.id); d.loot.push(x.loot); }
    d.exp += exp;
    let ups = 0;
    const lv0 = d.level, hp0 = d.maxHp, perks = [];
    // each level makes Wren a little sturdier (+5 max HP, and that HP now) and brings a small perk
    while (d.exp >= expToNext(d.level)) { d.exp -= expToNext(d.level); d.level++; d.maxHp += LEVEL_HP; ups++; perks.push(...SH.ceremony.applyLevel(d, d.level)); }
    Game.levelUp = ups ? { from: lv0, to: d.level, maxHpFrom: hp0, maxHpTo: d.maxHp, heal: won ? LEVEL_HP * ups : 0, perks, quote: SH.ceremony.quoteFor(d.level) } : null;
    const firstWin = won && !d.defeated.includes(def.id);
    if (won) { if (firstWin) { d.defeated.push(def.id); d.loot.push(def.loot); } d.wins++; } else d.losses++;
    if (s.best && (!d.best || s.best.dmg > d.best.dmg)) d.best = s.best;
    Save.write();
    if (won) { storeFighterHp(b.hp); d.hp = Math.min(d.maxHp, d.hp + LEVEL_HP * ups); } else healAll();
    // spellkin still standing share the EXP, plus 5 for every theme word each said; levels heal the HP they add
    const kinRows = [];
    if (won && Game.fought) {
      const standing = [...Game.fought].filter((id) => d.bound[id] && kinHp(id) > 0);
      for (const id of standing) {
        const r = kinRec(id), gain = Math.round(exp / standing.length) + 5 * ((Game.themeBy || {})[id] || 0);
        const lv0 = kinLevel(id), max0 = kinMax(id);
        r.level = lv0; r.exp = (r.exp || 0) + gain;
        while (r.exp >= kinNext(r.level)) { r.exp -= kinNext(r.level); r.level++; }
        if (r.level > lv0) setKinHp(id, kinHp(id) + (kinMax(id) - max0));
        kinRows.push(`<div class="row"><span class="k">${kinName(id)}</span><span class="v ${r.level > lv0 ? 'gold' : ''}">+${gain} EXP · ${r.level > lv0 ? `Lv ${r.level}!` : `Lv ${r.level}`}</span></div>`);
      }
    }
    Save.write();
    setMode('results');
    const mins = Math.floor(s.time / 60), secs = Math.round(s.time % 60);
    const p = el(`<div class="win panel"></div>`);
    const bo = Game.bindOutcome;
    const foe = Game.fromWorld && Game.fromWorld.trainer ? Game.fromWorld.title || 'THE NAMELESS' : nameOf(def);
    p.innerHTML = `<h2 class="${won ? '' : 'bad'}">${won ? (bo && bo.bound ? 'BOUND · ' : 'VICTORY · ') + foe : 'DEFEAT · ' + foe}</h2>
      <div class="row"><span class="k">Damage dealt</span><span class="v">${s.damage}</span></div>
      <div class="row"><span class="k">Best word</span><span class="v gold">${s.best ? s.best.word.toUpperCase() + ' · ' + s.best.dmg : '—'}</span></div>
      <div class="row"><span class="k">Longest word</span><span class="v">${s.longest ? s.longest.toUpperCase() : '—'}</span></div>
      <div class="row"><span class="k">Max stack depth</span><span class="v">${s.maxDepth}</span></div>
      <div class="row"><span class="k">Parries · Overloads</span><span class="v">${s.parries} · ${s.overloads}</span></div>
      ${s.themed ? `<div class="row"><span class="k">Theme words</span><span class="v gold">${s.themed}</span></div>` : ''}
      ${kinRows.join('')}
      <div class="row"><span class="k">Words spoken · gobbled</span><span class="v">${s.casts} · ${s.burned.length}</span></div>
      <div class="row"><span class="k">Time</span><span class="v">${mins}:${String(secs).padStart(2, '0')}</span></div>
      <div class="row"><span class="k">EXP</span><span class="v gold">+${exp}${ups ? ' · LEVEL UP!' : ''}</span></div>
      ${firstWin ? `<div class="row"><span class="k">Loot</span><span class="v gold">★ ${def.loot.toUpperCase()}</span></div>` : ''}
      <div class="row"><span class="k">Binding</span><span class="v ${(bo && bo.bound) || bonus ? 'gold' : ''}">${Game.fromWorld && Game.fromWorld.trainer ? 'they belong to ' + (Game.fromWorld.title || 'the Nameless') : bonus ? `BIND BONUS +${bonus} EXP` : !bo ? (won ? (d.bound[def.id] ? 'already named' : 'bar not full') : '—') : bo.bound ? (bo.named ? 'BOUND · named ' + bo.name + (Game.joined ? ' · joins your party' : ' · sent to storage') : 'BOUND with ' + bo.word.toUpperCase()) : bo.skipped ? 'skipped' : 'slipped away'}</span></div>`;
    const opts = el(`<div class="opts"></div>`);
    Save.write();
    // a level up gets its own scene before Wren heads back out
    opts.appendChild(button('opt gold', won ? 'CONTINUE' : 'WAKE UP', () => {
      const lu = Game.levelUp; Game.levelUp = null;
      if (!lu) return backToWorld(won);
      overlay().innerHTML = '';
      scene.setHero(null);   // levelling up is Wren's
      SH.ceremony.levelUp(Object.assign({ actor: scene.hero, who: PN() }, lu)).then(() => backToWorld(won));
    }));
    p.appendChild(opts);
    overlay().appendChild(p);
    Game.lastResult = { won, stats: s, exp };
  }

  /* ------------------------------ names: you, the professor, the townsfolk ------------------------------ */
  /* The Erasure has taken everyone's name. You give names back with words: each person has naming
   * rules (their weak points, in a peaceful way) and the word you choose is theirs for good. */
  const PN = () => Save.data.player || 'WREN';
  function npcName(id) {
    const n = Save.data.names && Save.data.names[id];
    if (!n) return '???';
    return id === 'elder' ? 'PROF. ' + n : n;
  }
  const mkRule = (kind, param) => { const A = SH.rules.ATOMS[kind]; return Object.assign(A.make(param), { kind, param, family: A.family, icon: A.icon }); };
  const NATURE = ['plant', 'tree', 'flower', 'bird', 'creature', 'bug', 'land', 'weather', 'water', 'fruit', 'vegetable', 'sealife', 'gem', 'space'];
  const natureRule = () => ({ kind: 'nature', family: 'field', icon: 'field', sem: true, text: 'NATURE', sub: 'plants, animals, land, sky',
    test: (w, i) => { const k = i ?? SH.lexicon.idx(w); return k >= 0 && NATURE.some((f) => SH.lexicon.fields[f] && SH.lexicon.fields[f].mask[k] > 0); } });
  // what a name typed freely (your own) must never be
  const NAME_BLOCK = new Set('fuck shit cunt twat wank piss slut whore nazi'.split(' '));
  const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

  /* the townsfolk and how they want to be named (the professor is named in the intro) */
  const TOWNSFOLK = {
    gran: { sprite: 'por_gran', role: 'the innkeeper', rules: () => [mkRule('field', 'drink')], theme: 'meadow',
      hello: ['Oh! There you are, sweet pea.', 'I was making the tea and I thought: who is making this tea? And I could not for the life of me say.', 'Would you... would you give your old gran a name? Something warm.'],
      after: (n) => [`${n}! Oh, ${n}. That feels like a cup of something warm.`, 'Off you go, then. And come home when you are tired.'] },
    guard: { sprite: 'por_bea', role: 'the beekeeper', rules: () => [mkRule('field', 'sweet')], theme: 'hill',
      hello: ['Bzz... sorry, I keep going to say my name and getting a mouthful of nothing.', 'The bees have forgotten me too. They just hum at me, politely.', 'Something sweet, perhaps? I do love sweet things.'],
      after: (n) => [`${n}! Bzzz! The bees are buzzing it already.`, 'I will mind the hill road. Something up there is not right.'] },
    gardener: { sprite: 'por_daisy', role: 'the gardener', rules: () => [mkRule('field', 'flower')], theme: 'meadow',
      hello: ['The flowers still know what they are. Most of them. Some have started to look a bit... blank.', 'And me? I have no idea what I am called.', 'A flower name would suit me, I think.'],
      after: (n) => [`${n}! Like something blooming.`, 'I will go and tell every flower in the village what they are called, just in case.'] },
    child: { sprite: 'por_pip', role: 'a little boy', rules: () => [mkRule('field', 'game')], theme: 'meadow',
      hello: ['I forgot my name. Mum forgot it too. Nobody can shout me in for tea!', 'Can I be named after a game? Or a toy? Please please please.'],
      after: (n) => [`${n}! I am ${n}! ${n} ${n} ${n}!`, 'Wait till everyone hears. I am going to shout it at the pond.'] },
    mother: { sprite: 'por_maple', role: 'the baker', rules: () => [mkRule('field', 'food')], theme: 'meadow',
      hello: ['I baked my bread this morning same as always, and when I went to write the label... nothing.', 'Not even my own name. My boy has forgotten his as well.', 'Something tasty would be nice. I am a baker, after all.'],
      after: (n) => [`${n}. Oh, I like that. It smells like the oven on a cold day.`, 'Have you named my boy yet? He is the one by the pond, shouting.'] },
    aide: { sprite: 'por_aide', role: 'the lab assistant', rules: () => [mkRule('field', 'space')], theme: 'meadow',
      hello: ['I was writing up the Erasure notes and my own name fell off the page!', 'Scientifically speaking, that is very annoying.', 'Name me after something up in the sky? I love the stars.'],
      after: (n) => [`${n}! That is a proper name. A shiny one.`, 'I will add it to the notes before it can wander off.'] },
  };
  const townNamedCount = () => Object.keys(TOWNSFOLK).filter((id) => Save.data.names[id]).length;

  /* the naming screen: the battle layout without the fighting. The person stands where a foe would,
   * their naming rules are on the chips, and NAME gives them the word. free = any letters (your own name). */
  function startNaming(o) {
    return new Promise((resolve) => {
      Game.naming = { rules: o.rules, free: !!o.free, resolve, done: false, o };
      Game.typed = '';
      setMode('name');
      scene.bg.theme = o.theme || 'meadow';
      scene.setHero(null);   // Wren does the naming
      scene.setEnemy(o.sprite || null, o.theme);
      if (scene.enemy) scene.enemy.sketch = o.sketch ? 1 : 0;
      scene.hero.play('idle');
      UI.setRules(o.rules, 1, -1, o.rules.length);
      document.querySelector('.rules-head .hdr').textContent = o.title;
      document.querySelector('.k-cast span').textContent = 'NAME';
      refreshWord();
      setTimeout(() => toast(o.prompt || 'TYPE A NAME THAT FITS · THEN NAME', 'info', 2400), 500);
    });
  }
  function nameCast() {
    const N = Game.naming;
    if (!N || N.done || !Game.typed) return;
    const w = Game.typed, i = SH.lexicon.idx(w);
    const fails = N.rules.map((r) => !r.test(w, i >= 0 ? i : undefined));
    const taken = [Save.data.player, ...Object.values(Save.data.names || {}), ...Object.values(Save.data.nameless || {})].filter(Boolean).map((s) => s.toLowerCase());
    let why = null;
    if (N.free && (NAME_BLOCK.has(w) || w.length < 2)) why = 'NOT THAT ONE · TRY ANOTHER';
    else if (!N.free && i < 0) why = 'NOT A WORD I KNOW · TRY ANOTHER';
    else if (fails.some(Boolean)) why = 'IT HAS TO FIT EVERY RULE';
    else if (N.o.unique !== false && taken.includes(w)) why = 'SOMEONE ALREADY HAS THAT NAME';
    if (why) { audio.sfx('invalid'); UI.shakeWord(); UI.liveChips(fails.map((f) => !f), true); toast(why, '', 1500); return; }
    N.done = true;
    const name = w.toUpperCase();
    Game.typed = ''; refreshWord();
    audio.sfx('cast'); scene.hero.play('cast', { fps: 12, hold: 0.25 });
    const land = () => {
      audio.sfx('bindfull'); scene.flashScreen('pale', 0.2, 0.4);
      const t = scene.enemy || scene.hero, [cx, cy] = t.center();
      if (scene.enemy) scene.enemy.flashT = 0.2;
      scene.burst(cx, cy, ['white', 'pink', 'blush', 'pale', 'gold'], 22, 70);
      scene.showBanner(name, 'combo', 1.6);
      setTimeout(() => { scene.hero.play('victory', { loop: true }); }, 300);
      const e = scene.enemy, restore = N.o.sketch && e;
      if (restore) {   // the colour comes back: it floods up through them from the feet
        const t0 = performance.now();
        const tick = () => { const k = Math.min(1, (performance.now() - t0) / 1600); e.sketch = 1 - k * k * (3 - 2 * k); if (k < 1) requestAnimationFrame(tick); else { scene.burst(...e.center(), ['white', 'butter', 'gold', 'sky'], 30, 90); audio.sfx('levelup'); } };
        setTimeout(tick, 400);
      }
      setTimeout(() => { document.querySelector('.k-cast span').textContent = 'CAST'; Game.naming = null; N.resolve(name); }, restore ? 3200 : 1700);
    };
    if (scene.enemy) scene.castLetters(w, land); else setTimeout(land, 250);
  }

  /* ------------------------------ the intro ------------------------------ */
  function plateSpot() {
    const L = SH.story.look('blanket'), f = L.spr.build()[L.spr.anim.idle[0]];
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
      const v = f.px[y * f.w + x]; if (!v) continue;
      const c = SH.pal.RGB[v]; if (c[0] > 225 && c[1] > 225 && c[2] > 225) { sx += x; sy += y; n++; }
    }
    if (!n) return [0, -6];
    return [Math.round(sx / n - L.cx), Math.round(sy / n - L.foot) + 4];
  }
  async function playIntro() {
    setMode('story');
    audio.unlock(); audio.play('camp');
    const d = Save.data;
    await SH.story.play(async (D) => {
      D.bg('meadow');
      const prof = D.add('por_prof', { x: 0.5, face: 'left' });
      await D.fadeIn(1.2);
      await D.say([
        'Once, this was a wonderful world. Every flower, every pebble, every person had a name, and every name was loved.',
        'But then, one day, something strange happened.',
        'I sat down to sign a letter and realised... I did not know my own blasted name!',
        'I looked through my notes. But my signature, once my pride and joy, now seemed nothing but a struggle.',
        'Soon after, I realised it was not just me. Names were going missing. All over.',
        'I began to study what we have taken to calling the Erasure. We called it other things, too, but I have forgotten those names as well.',
        'It soon became clear that this was no mere linguistic phenomenon.',
        'Without a name, things start to forget what they are.',
      ], { name: '???' });
      // a little rabbit, a picnic with a pink jelly on a plate... and the Erasure
      await D.fadeTo(prof, 0, 0.5);
      const PIC = 0.68;
      const blanket = D.add('blanket', { x: PIC, face: 'right', alpha: 0, bob: false, shadow: false, z: 0 });
      // the pudding sits on the blanket's plate (found from the blanket art: its lightest pixels)
      const plate = plateSpot();
      const dessert = D.add('dessert', { x: PIC, dx: plate[0], dy: plate[1], face: 'right', alpha: 0, bob: false, shadow: false, z: 1 });
      const rabbit = D.add('rabbit', { x: 0.1, face: 'right', alpha: 0, z: 2, scale: 0.62 });
      await Promise.all([D.fadeTo(rabbit, 1, 0.5), D.fadeTo(blanket, 1, 0.5), D.fadeTo(dessert, 1, 0.5)]);
      await D.wait(0.5);
      await D.walk(rabbit, 0.24, 0.9, 3);
      await D.wait(0.4);
      await D.hop(rabbit, 5, 0.3);
      rabbit.bubble = '?'; audio.sfx('notice');
      await D.wait(1.5);
      rabbit.bubble = null;
      await D.walk(rabbit, 0.34, 0.6, 2);
      // one more hop... right into the pudding
      const rx0 = rabbit.x;
      await D.tween(0.45, (e) => { rabbit.x = rx0 + (PIC - rx0) * e; rabbit.lift = Math.sin(e * Math.PI) * 18 + e * (-plate[1]); });
      D.puff(PIC, plate[1] - 14, 18); D.flash(0.6);
      await D.wait(0.25);
      D.remove(rabbit); D.remove(dessert);
      const jelly = D.add('jelly', { x: PIC, dy: Math.min(-2, plate[1] + 4), face: 'left', alpha: 1, fps: 8, z: 3, scale: 0.8 });
      await D.wait(0.9);
      await D.hop(jelly, 12, 0.45);
      await D.wait(0.4);
      await D.say(['That is what becomes of a thing that forgets what it is.', 'Those creatures are all over the fields now. And every day, more of us forget.'], { name: '???' });
      await Promise.all([D.fadeTo(jelly, 0, 0.5), D.fadeTo(blanket, 0, 0.5)]); D.remove(jelly); D.remove(blanket);
      await D.fadeTo(prof, 1, 0.5);
      // a moment's worry: what if it happens to people? (a hint of the unnamed folk who will not want names)
      await D.wait(0.6);
      await D.say(['Rabbits. Puddings. Small things, so far.', 'But I keep wondering... what becomes of a person who forgets?', 'I have heard of folk out past the hills who no longer answer to anything at all. And who do not care to be asked.'], { name: '???' });
      prof.bubble = '...'; await D.wait(1.3); prof.bubble = null;
      await D.hop(prof, 5, 0.25);
      await D.say(['Ahem. Well. One worry at a time.', 'We need a hero. Someone who can...', '...', 'Someone who can remember their name, for a start. Or a name. Any name will do.', 'Just so long as you can make it your own.'], { name: '???' });
      // the hero walks in from the left
      await D.move(prof, 0.77, 0.6);
      const hero = D.add('hero', { x: -0.2, face: 'right', fps: 8 });
      await D.walk(hero, 0.24, 1.3, 5);
      await D.hop(prof, 8, 0.35);
      await D.say(['Oh! Hello there.', 'What do you say? Can you give it a go?'], { name: '???', choices: ['I CAN TRY!'] });
      // name yourself: any four letters
      D.hide();
      d.player = await startNaming({ sprite: null, free: true, title: 'NAME YOURSELF', rules: [mkRule('lenExact', 4)], theme: 'meadow', prompt: 'ANY NAME · FOUR LETTERS' });
      setMode('story'); D.show();
      await D.hop(prof, 12, 0.4); D.sparkle(0.24, -40);
      await D.say([
        `${d.player}...? ${d.player}!`,
        'Well, I never. It worked! I never thought that would work. I have been asking people all day!',
        `You are the innkeeper's girl, are you not? From the inn by the green?`,
        'Maybe you are the one who can save us from becoming like those monsters outside town.',
        'Could you... could you name me?',
      ], { name: '???' });
      D.hide();
      const prName = await startNaming({ sprite: 'por_prof', title: 'NAME THE PROFESSOR', rules: [natureRule()], theme: 'meadow', prompt: 'A NATURE WORD' });
      d.names.elder = prName;
      setMode('story'); D.show();
      await D.hop(prof, 14, 0.4); D.sparkle(0.77, -50, 24);
      await D.say([
        `${prName}. ${prName}! Professor ${titleCase(prName)}!`,
        'Oh, that has a ring to it. I feel more like myself already. Whoever that is.',
        `Listen, ${d.player}. Everyone in the village has lost their name. Your gran, the beekeeper, the gardener, the baker and her boy, my assistant...`,
        'Even the village itself. The sign on the green is as blank as a fresh page.',
        'Go and name them all. Every one of them.',
        'Then come back to the lab, and we will work out what to do next.',
      ], { name: npcName('elder') });
      await D.fadeOut(1.4);
    });
    d.flags.intro = true;
    Save.write();
    enterWorld('town', 18, 7, 'down');
    setTimeout(() => say([`Right. Everyone in the village needs a name.`, 'Gran will be at the inn. The others must be about the village somewhere.'], { name: PN() }), 500);
  }

  /* talking to someone who has lost their name: the naming screen, then their thanks */
  function npcTalk(n) {
    const d = Save.data, T = TOWNSFOLK[n.id];
    if (!T || !d.flags.intro || d.names[n.id]) return false;
    say(T.hello, { name: '???', choices: [
      { label: 'GIVE A NAME', fn: () => nameNpc(n) },
      { label: 'NOT YET', fn: () => {} },
    ] });
    return true;
  }
  function nameNpc(n) {
    const d = Save.data, T = TOWNSFOLK[n.id];
    savePos();
    startNaming({ sprite: T.sprite, title: 'NAMING · ' + T.role.toUpperCase(), rules: T.rules(), theme: T.theme }).then((name) => {
      d.names[n.id] = name; Save.write();
      setWorldMode(); playAreaMusic(World.map);
      const left = Object.keys(TOWNSFOLK).length - townNamedCount();
      say(T.after(name), { name, then: () => {
        if (left === 0 && !d.flags.townNamed) {
          d.flags.townNamed = true; Save.write();
          audio.sfx('levelup'); toast('EVERYONE IN THE VILLAGE HAS A NAME!', 'good', 2200);
          setTimeout(() => say(['That is everyone!', `Time to go back to the lab and tell Professor ${titleCase(d.names.elder)}.`], { name: PN() }), 600);
        } else if (left > 0) toast(`${left} MORE TO NAME`, 'info', 1400);
      } });
    });
  }

  /* ------------------------------ the Nameless ------------------------------ */
  /* People who gave their names up, so there was nothing left to lose. They look rubbed out. One
   * spots you, walks up, and sends out the spellkin they keep (unnamed, and not yours to bind), one
   * after another with no rest between. Beat them all and you name the Nameless one: the smudge
   * lifts and they come back into focus. Lose, and they are waiting to try again. */
  function namelessChallenge(n) {
    World.busy = true;
    say(n.nameless.hello(PN()), { name: 'NAMELESS', then: () => namelessBattle(n, 0) });
  }
  function namelessBattle(n, slot) {
    const N = n.nameless;
    Game.chain = null;
    worldBattle(N.team[slot], { trainer: n.id, slot, team: N.team, theme: World.map.theme, portrait: N.portrait, shout: N.shout });
  }
  function namelessBeaten(n) {
    const d = Save.data, N = n.nameless;
    say(N.beaten(PN()), { name: 'NAMELESS', then: () => {
      savePos();
      startNaming({ sprite: N.portrait, sketch: true, title: 'NAMING · THE NAMELESS', rules: N.rules.map(([k, p]) => mkRule(k, p)), theme: World.map.theme, prompt: N.prompt }).then((name) => {
        (d.nameless = d.nameless || {})[n.id] = name; Save.write();
        setWorldMode(); playAreaMusic(World.map);
        say(N.after(name, PN()), { name, then: () => { World.busy = false; World.cooldown = 2; } });
      });
    } });
  }

  /* ------------------------------ RAZZ, the rival ------------------------------ */
  /* A loud, rude, cheerful troublemaker who sleeps in the house with the NAPPING sign. The first time
   * Wren heads down the south road after the bee queen, he bursts out and slams into Wren. He named
   * himself (RAZZ) and bound his own spellkin, and he wants a battle. Win or lose, he runs off south
   * to name everything first, and is not seen again for now. */
  const RIVAL = { team: ['moss', 'moth'], names: ['BONK', 'KABOOM'], shout: ['Get stompin\', BONK!', 'Light \'em up, KABOOM!'] };
  function rivalCheck(x, y) {
    const d = Save.data;
    if (World.map.id !== 'town' || !d.flags.kingDown || d.flags.rivalMet || (x !== 11 && x !== 12) || y < 17) return;
    d.flags.rivalMet = true; Save.write();
    World.busy = true; World.input.dir = null; World.move = null;
    audio.sfx('door');
    const n = World.addNpc({ id: 'rival', look: 'rival', x: 16, y: 17, dir: 'left', name: '???', speed: 0.13, onReach: rivalBump });
    World.alert = 0.8;   // Wren: !
    setTimeout(() => { World.approach = n; n.alert = 0; }, 450);
  }
  function rivalBump(n) {
    const W = World, dx = Math.sign(W.x - n.x), dy = dx ? 0 : Math.sign(W.y - n.y);
    W.jolt(0.35); audio.sfx('bite');
    // Wren is knocked back a step (if there is room, and not out of the village)
    const tx = W.x + dx, ty = W.y + dy, row = W.map.rows[ty];
    if (row && ty < W.map.rows.length - 1 && '.*=\"'.includes(row[tx])) { W.x = tx; W.y = ty; }
    W.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir];
    const P = PN();
    setTimeout(() => say(['OOF! Watch it, slowpoke!', 'Some of us have places to BE.', '...Huh. Hang on. I know you. You\'re the one going round naming everybody. The professor\'s little helper.'], { name: '???', then: () =>
      say(['(Wait... someone in the village you never met? You must have missed one!)'], { name: P, choices: [
        { label: 'GIVE A NAME', fn: () => rivalNamed(n) },
        { label: 'WHO ARE YOU?', fn: () => rivalNamed(n) },
      ] }) }), 450);
  }
  function rivalNamed(n) {
    say(['Pfft! HA! Name ME? Nice try.', 'Did it myself, didn\'t I. Wrote it on my own forehead so it couldn\'t wander off.', 'RAZZ. R-A-Z-Z. Means to tease. Fits like a glove.'], { name: '???', then: () => {
      n.name = 'RAZZ';
      say(['And while you were off fussing with bees, I was busy.', 'Bound my own spellkin. Named \'em myself, too. Proper names. Not soppy ones.', 'So. Wanna find out who\'s better? Course you do. BATTLE!'], { name: 'RAZZ', then: () => {
        Game.chain = null;
        worldBattle(RIVAL.team[0], { trainer: 'rival', slot: 0, team: RIVAL.team, names: RIVAL.names, shout: RIVAL.shout, title: 'RAZZ', portrait: 'por_rival', sketch: false, theme: World.map.theme, after: rivalAfter });
      } });
    } });
  }
  function rivalAfter(n) {
    const d = Save.data;
    d.flags.rivalBeaten = true; Save.write();
    say(['WHAT? No way. NO WAY.', 'You got lucky, that\'s all. BONK had a cold. KABOOM was... thinking.', 'Whatever! I\'m off south. Gonna name every single thing down there before you even get a look in!', 'Later, slowpoke!'], { name: 'RAZZ', then: () => {
      // he tears off down the south road (round Wren) and out of the village
      const W = World, col = W.x === 12 ? 11 : 12;
      const path = n.x === W.x ? [[col, n.y], [col, 21]] : [[n.x, Math.min(20, W.y + 1)], [col, Math.min(20, W.y + 1)], [col, 21]];
      audio.sfx('select');
      W.npcWalk(n, path, 0.11, () => { W.removeNpc('rival'); W.busy = false; W.cooldown = 1; });
    } });
  }

  /* home from Honey Hill: the village gathers and asks you to name it, two words joined into one */
  const placeRule = () => ({ kind: 'place', family: 'field', icon: 'field', sem: true, text: 'PLACE', sub: 'land or water: hill, brook...',
    test: (w, i) => { const k = i ?? SH.lexicon.idx(w); return k >= 0 && ['land', 'water'].some((f) => SH.lexicon.fields[f].mask[k] > 0); } });
  async function nameTheVillage() {
    const d = Save.data;
    if (d.townName || Game.villageScene) return;
    Game.villageScene = true;
    World.busy = true;
    setMode('story');
    let first = '', name = '';
    await SH.story.play(async (D) => {
      D.bg('meadow');
      // everyone gathers on the green: the townsfolk at the back, the professor in front
      const back = ['por_gran', 'por_bea', 'por_daisy', 'por_maple', 'por_pip', 'por_aide'].map((k, i) => D.add(k, { x: 0.36 + i * 0.115, dy: -7, scale: 0.62, face: 'left', z: i }));
      const prof = D.add('por_prof', { x: 0.74, face: 'left', z: 10 });
      const hero = D.add('hero', { x: 0.2, face: 'right', fps: 8, z: 11 });
      await D.fadeIn(1.2);
      for (const a of back) D.hop(a, 6, 0.3);
      await D.say([
        `${d.player}! You are back! And listen... the bees are humming again.`,
        'Every name the queen swallowed came fluttering home over the hill. Every single one.',
        'Well. Nearly every one.',
        'The village never got its name back. The sign on the green is still as blank as the day it all began.',
        'We have all talked it over, and we would like you to name it.',
        'Two words, joined into one. That is how the old names were made. Something from the world around us, and the kind of place we are.',
      ], { name: npcName('elder') });
      D.hide();
      first = await startNaming({ sprite: 'signpost', title: 'NAME THE VILLAGE · WORD 1 OF 2', rules: [natureRule()], theme: 'meadow', unique: false, prompt: 'FIRST: A NATURE WORD' });
      setMode('story'); D.show(); D.hide();
      const second = await startNaming({ sprite: 'signpost', title: `NAME THE VILLAGE · ${first} + ?`, rules: [placeRule()], theme: 'meadow', unique: false, prompt: 'THEN: A PLACE · LAND OR WATER' });
      name = first + second;
      d.townName = name; Save.write();
      setMode('story'); D.show();
      D.flash(0.8); audio.sfx('levelup');
      for (const a of [...back, prof, hero]) D.hop(a, 12, 0.45);
      D.sparkle(0.5, -60, 30); D.sparkle(0.25, -50, 20); D.sparkle(0.75, -50, 20);
      await D.wait(0.6);
      setTimeout(() => SH.audio && SH.audio.jingle('named'), 200);
      await D.say([`${name}!`, `${titleCase(name)}. Oh, that is a proper village name. I can feel the place remembering itself.`, `Welcome home to ${titleCase(name)}, ${d.player}.`], { name: npcName('elder') });
      await D.fadeOut(1.4);
    });
    Game.villageScene = false;
    setWorldMode(); World.busy = false; playAreaMusic(World.map);
    toast(name, 'info', 1800);
  }

  /* the lab, once everyone is named: the professor is under attack. The fight always ends in a
   * binding (a missed binding word just tries again), and the critter becomes your follower. */
  const TUTORIAL_JELLY = { hp: 240, interval: 11, enrageInterval: 9, bite: [7, 10] };
  function labAmbush(m) {
    const d = Save.data;
    if (m.id !== 'lab' || !d.flags.townNamed || d.flags.ambushDone) return;
    World.busy = true;
    // the jelly, right by the professor
    if (!World.roamers.find((r) => r.id === 'lab:ambush')) World.roamers.push({ enemy: 'jelly', x: 7, y: 3, hx: 7, hy: 3, dir: 'left', move: null, t: 99, state: 'still', notice: 0, gone: false, id: 'lab:ambush' });
    setTimeout(() => say([
      'HELP! Oh, help! One of those creatures got in!',
      'It knocked over my tea and now it is eating my notes!',
      `${PN()}! Quick! Hit it with words that fit its weak points. The rules, down at the bottom!`,
    ], { name: npcName('elder'), then: () => worldBattle('jelly', { roamer: 'lab:ambush', theme: 'meadow', tutorial: true }) }), 700);
  }
  function afterAmbush() {
    const d = Save.data, pet = d.bound.jelly ? d.bound.jelly.name : 'it';
    d.flags.ambushDone = true; joinParty('jelly'); syncFollower(); Save.write();
    setTimeout(() => say([
      'Is it... is it gone?',
      'No! It is still here! And it is... tame?',
      `You named it. ${pet}. And now it is following you about like a puppy.`,
      'Fascinating. A name does not just stop the forgetting. It makes a friend.',
      'Right. This changes everything.',
      'East of the village is the Mossy Glade. The critters there have forgotten what they are, too. Go and practise naming on them.',
      'And then... Honey Hill, to the north. The beekeeper says something enormous up there is gobbling names faster than we can give them.',
      `Save us, ${d.player}. You and ${pet}.`,
    ], { name: npcName('elder') }), 600);
  }

  /* ------------------------------ input ------------------------------ */
  function onKey(k) {
    audio.unlock();
    const b = Game.battle;
    if (Game.mode === 'name' && Game.naming && !Game.naming.done) {
      if (k === '<') { Game.typed = Game.typed.slice(0, -1); audio.sfx('del'); }
      else if (k === '!') return nameCast();
      else if (k === '?' || k === '~') return;
      else if (/^[a-z]$/.test(k) && Game.typed.length < 12) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
      refreshWord();
      return;
    }
    if (Game.mode === 'bind' && Game.binding && !Game.binding.done) {
      if (k === '<') { Game.typed = Game.typed.slice(0, -1); audio.sfx('del'); }
      else if (k === '!') return bindCast();
      else if (k === '~') return bindSkip();
      else if (k === '?') return;
      else if (/^[a-z]$/.test(k) && Game.typed.length < 15) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
      refreshWord();
      return;
    }
    if (Game.mode !== 'battle' || !b || Game.paused || b.state === 'won' || b.state === 'lost') return;
    if (k === '<') { Game.typed = Game.typed.slice(0, -1); audio.sfx('del'); }
    else if (k === '!') { if (Game.typed) b.cast(Game.typed); return; }
    else if (k === '?') { openSwap(); return; }
    else if (k === '~') { b.swap(); return; }
    else if (/^[a-z]$/.test(k) && Game.typed.length < 15) { Game.typed += k; audio.sfx('key', k.charCodeAt(0)); }
    refreshWord();
  }

  let lastArea = null;
  const townName = () => Save.data.townName || 'A VILLAGE WITH NO NAME';
  function toastArea(m) { if (m.id !== lastArea && !m.interior) toast(m.id === 'town' ? townName() : m.name, 'info', 1400); lastArea = m.id; }

  function initPad() {
    const held = new Set();
    const order = [];
    const setDir = () => { World.input.dir = order.length ? order[order.length - 1] : null; };
    const press = (d) => { if (!held.has(d)) { held.add(d); order.push(d); } setDir(); };
    const release = (d) => { held.delete(d); const i = order.indexOf(d); if (i >= 0) order.splice(i, 1); setDir(); };
    const A = () => { audio.unlock(); if (Game.mode !== 'world') return; if (Dlg.lines) advanceDlg(); else if (!Game.menuOpen) World.input.a = true; };
    const B = () => { audio.unlock(); if (Game.mode !== 'world' || Dlg.lines) return; if (Game.menuOpen) closeMenu(); else { savePos(); showMenu(); } };
    document.querySelectorAll('.dpad [data-d]').forEach((btn) => {
      const d = btn.dataset.d;
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); btn.setPointerCapture(e.pointerId); press(d); btn.classList.add('held'); });
      const up = () => { release(d); btn.classList.remove('held'); };
      btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
    });
    $('btn-a').addEventListener('pointerdown', (e) => { e.preventDefault(); A(); });
    $('btn-b').addEventListener('pointerdown', (e) => { e.preventDefault(); B(); });
    $('dialog').addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { e.preventDefault(); advanceDlg(); } });
    // iPhone: holding a finger on the controls must not bring up the text magnifier. Cancelling the
    // pointer event is not enough in Safari; the touch itself has to be cancelled (the controls run on
    // pointer events, which still fire). The dialogue's choice buttons keep their normal taps.
    const holdNoLoupe = (el) => el && el.addEventListener('touchstart', (e) => { if (!e.target.closest('.dlg-choices button')) e.preventDefault(); }, { passive: false });
    holdNoLoupe($('pad')); holdNoLoupe($('kb')); holdNoLoupe($('dialog'));
    const KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    window.addEventListener('keydown', (e) => {
      if (Game.mode !== 'world') return;
      if (KEYDIR[e.key]) { e.preventDefault(); press(KEYDIR[e.key]); }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); if (!e.repeat) A(); }
      else if (e.key === 'Escape' || e.key === 'x' || e.key === 'X' || e.key === 'm' || e.key === 'M') { e.preventDefault(); if (!e.repeat) B(); }
    });
    window.addEventListener('keyup', (e) => { if (KEYDIR[e.key]) release(KEYDIR[e.key]); });
    window.addEventListener('blur', () => { held.clear(); order.length = 0; setDir(); });
  }

  /* ------------------------------ boot + loop ------------------------------ */
  async function boot() {
    try { await Promise.all([document.fonts.load('8px "Press Start 2P"'), document.fonts.load('20px VT323')]); } catch (e) { /* fonts optional */ }
    await SH.lexicon.load(SH.LEXICON_B64);
    await SH.art.load(SH.ART_B64);   // generated critter art replaces the procedural sprites
    Save.load();
    audio.setMuted(!!Save.data.muted);
    scene.init($('scene'), $('stage'));
    UI.init({
      key: onKey,
      mute: () => { audio.unlock(); Save.data.muted = !Save.data.muted; audio.setMuted(Save.data.muted); UI.setMuted(Save.data.muted); Save.write(); },
    });
    UI.setMuted(!!Save.data.muted);
    window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
    window.addEventListener('keydown', () => audio.unlock(), { once: true });
    document.addEventListener('visibilitychange', () => { Game.hiddenPause = document.hidden; });
    World.init($('scene'), $('stage'), {
      state: WorldState, say, talking, inn: innRest, battle: worldBattle, npcTalk, nameless: namelessChallenge, onStep: rivalCheck,
      sfx: (n) => audio.sfx(n), entered: (m) => { playAreaMusic(m); toastArea(m); partyPick = null; renderParty(); labAmbush(m); if (m.id === 'town' && Save.data.flags.kingDown && !Save.data.townName) setTimeout(nameTheVillage, 400); },
    });
    const resize = () => (Game.mode === 'world' ? World.resize($('scene'), $('stage')) : scene.resize());
    new ResizeObserver(resize).observe($('stage'));
    scene.resize();
    initPad();
    const start = q.get('enemy') && SH.enemyById(q.get('enemy'));
    if (start) startBattle(start); else showTitle();
    let last = performance.now();
    function frame(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const b = Game.battle;
      if (b && Game.mode === 'battle' && !Game.paused && !Game.hiddenPause) {
        b.update(dt * Game.speed);
        UI.setCharge(b.charge, b.state === 'windup' || b.state === 'lunge', b.state === 'stunned');
        if ((b.state === 'windup' || b.state === 'lunge') && bubbleWord) UI.bubble(bubbleWord, ...bubblePos(), b.state === 'lunge' ? 'eat' : '');
      }
      if (Game.mode === 'world') {
        if (Dlg.lines) { const full = Dlg.lines[Dlg.i]; if (Dlg.shown < full.length) { Dlg.shown = Math.min(full.length, Dlg.shown + dt * 48); renderDlg(); } }
        World.update(dt); World.draw();
      } else { scene.update(dt); scene.draw(); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    SH.game = { Game, Save, scene, UI, World, onKey, showKinMenu, closeMenu, dlg: () => ({ lines: Dlg.lines, i: Dlg.i, name: Dlg.opts && Dlg.opts.name }), refreshKin, startBattle, party, kinHp, kinMax, kinLevel, kinNext, themeMult, tagIn, renderParty, showMenu, showTitle, showResults, newGame, continueGame, enterWorld, say, advanceDlg, ready: true };
  }
  boot().catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff;position:fixed;inset:0;z-index:99">${e.stack || e}</pre>`); });
})(typeof window !== 'undefined' ? window : globalThis);
