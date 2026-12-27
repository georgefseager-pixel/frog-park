// Plays the raid with a pretend thumb. Usage: node tests/phone_test.js <exported build> <folder for pictures>
const { open } = require('../tools/phone.js');
const [folder, pictures] = process.argv.slice(2);
const must = (ok, what) => { if (!ok) throw new Error('phone test: ' + what); console.log('ok    phone / ' + what); };
const near = (s, n) => s.at_door.filter(d => !d.cracked).sort((a, b) => Math.hypot(a.x - s.heroes[n].x, a.y - s.heroes[n].y) - Math.hypot(b.x - s.heroes[n].x, b.y - s.heroes[n].y))[0];
const shows = (s, x, y, edge = 0) => x >= s.free[0] + edge && y >= s.free[1] + edge && x <= s.free[0] + s.free[2] - edge && y <= s.free[1] + s.free[3] - edge;
const count = s => Object.keys(s.buttons).length;
// The map glides about. Waits until it has stopped.
async function still(p) {
  let was = await p.state();
  // Slow frames can look like standing still, so count frames as well.
  for (let k = 0; k < 80; k++) { await p.wait(60); const s = await p.state(); if (s.frame < was.frame + 2) continue; if (Math.abs(s.origin[0] - was.origin[0]) + Math.abs(s.origin[1] - was.origin[1]) + Math.abs(s.ppm - was.ppm) < 0.3) return s; was = s; }
  throw new Error('the map never stops moving');
}
// A new raid shows the whole building first, then the team.
async function opening(p) { await p.until(s => s.ppm > 30, 9000); return still(p); }

// What a new player does: draw two people through one door, send two through the other, go, breach.
async function first(p, tag) {
  let touches = 0;
  const tap = async (...a) => { touches++; await p.tap(...a); await p.wait(60); };
  const press = async b => { touches++; await p.press(b); await p.wait(60); };
  const drag = async pts => { touches++; await p.drag(pts); await p.wait(60); };
  let s = await opening(p);
  must(count(s) <= 7, `${tag}: ${count(s)} buttons to begin with`);
  must(s.ppm >= (tag === 'sideways' ? 40 : 42), `${tag}: close enough to touch things (${s.ppm.toFixed(0)} points a metre)`);
  must(s.heroes.every(h => shows(s, h.x, h.y, 10)), `${tag}: the whole team is on the screen`);
  must(s.heroes.every(h => h.path.length === 1), `${tag}: nothing has been drawn for them`);
  for (let a = 0; a < 4; a++) for (let b = 0; b < a; b++) must(Math.hypot(s.heroes[a].x - s.heroes[b].x, s.heroes[a].y - s.heroes[b].y) >= 30, `${tag}: ${a} and ${b} don't stand on each other`);
  await p.shot(`${pictures}/${tag}-1-start.png`);
  // Go before anybody has a way in says what's missing, and time doesn't run.
  await p.press('main'); await p.wait(700);
  s = await p.state();
  must(s.state === 4 && s.tick === 0 && /Nobody has a way in/.test(s.text), `${tag}: Go says what's missing`);
  await p.shot(`${pictures}/${tag}-1-how.png`);
  const g = near(s, 0), d = near(s, 1), m = s.ppm / 26;
  must(g.x !== d.x, `${tag}: two doors to choose from`);
  await drag([[s.heroes[0].x, s.heroes[0].y], [g.x - 5 * m, g.y + 14 * m], [g.x, g.y - 20 * m], [g.x - 4 * m, g.y - 50 * m]]);
  s = await p.state();
  must(s.heroes[0].path.some(n => n[2] >= 0), `${tag}: a line through a door gets a place to wait`);
  must(count(s) <= 9, `${tag}: ${count(s)} buttons with somebody picked`);
  await drag([[s.heroes[3].x, s.heroes[3].y], [g.x + 5 * m, g.y + 14 * m], [g.x, g.y - 20 * m], [g.x + 8 * m, g.y - 40 * m]]);
  await press('chip1'); s = await still(p); let q = near(s, 1); await tap(q.x, q.y);
  s = await p.state();
  must(s.buttons.kick && s.buttons.quiet && s.buttons.blast && !s.buttons.in && !s.buttons.peek, `${tag}: a door says how it can be opened`);
  must(count(s) <= 12, `${tag}: ${count(s)} buttons with a door picked`);
  await press('chip2'); s = await still(p); q = near(s, 2); await tap(q.x, q.y);
  await p.shot(`${pictures}/${tag}-2-planned.png`);
  await press('main');
  must((await p.state()).state === 1, `${tag}: Go sets time running`);
  must(await p.until(q => q.state !== 1), `${tag}: they stop at the doors`);
  s = await p.state();
  must(s.state === 2 && s.heroes.every(h => h.waiting) && !s.at_door.some(q => q.open), `${tag}: all four wait and nothing is open`);
  await p.shot(`${pictures}/${tag}-3-ready.png`);
  await press('main');
  must(touches <= 10, `${tag}: two doors at once in ${touches} touches`);
  must(await p.until(q => q.at_door.filter(x => x.open).length >= 2, 8000), `${tag}: both doors open`);
  s = await p.state();
  must(s.heroes.every(h => h.health <= 0 || shows(s, h.x, h.y)), `${tag}: and all of it is on the screen`);
  await p.shot(`${pictures}/${tag}-4-breach.png`);
  must(await p.until(q => q.state !== 1), `${tag}: it stops when it's over`);
  await p.wait(300); await p.shot(`${pictures}/${tag}-5-after.png`);
}

async function smallThings(p, tag) {
  let s = await opening(p);
  const h = s.heroes[0], g = near(s, 0);
  // Moving about: with a flick, off to one side, and out to see it all.
  let was, went = 0;
  // A busy computer can hold the finger still for a moment first. Then it isn't a flick, so try again.
  for (let k = 0; k < 3 && went <= 150; k++) { was = s.origin; await p.drag([[200, 160], [200, 300]], { step: 24 }); s = await still(p); went = s.origin[1] - was[1]; }
  must(went > 150, `${tag}: a flick moves the map and it slides on (${went.toFixed(0)} points for 140)`);
  must(s.heroes.every(x => x.path.length === 1), `${tag}: and draws nothing`);
  await p.shot(`${pictures}/${tag}-away.png`);
  await p.press('chip0'); s = await still(p);
  must(shows(s, s.heroes[0].x, s.heroes[0].y, 20), `${tag}: pressing somebody finds them again`);
  must(s.rings.length === 4, `${tag}: rings show where else they could start`);
  await p.press('chip0');
  s = await still(p);
  // A finger that rests before it moves, which is how people pick things up.
  const G = near(s, 0), H = s.heroes[0];
  await p.drag([[H.x, H.y], [G.x, G.y + 18], [G.x, G.y - 100]], { rest: 700 });
  s = await p.state();
  must(s.heroes[0].path.length > 1, `${tag}: press, wait, and drag still draws`);
  // Turn them round by dragging the eye.
  const [ex, ey] = s.eye, end = s.heroes[0].path.at(-1);
  await p.shot(`${pictures}/${tag}-eye.png`);
  await p.drag([[ex, ey], [end[0] + 60, end[1]]]);
  s = await p.state();
  must(s.eye[0] > end[0] + 20 && Math.abs(s.eye[1] - end[1]) < 12, `${tag}: the eye turns them`);
  must(s.blind > 0, `${tag}: red shows where nobody will look (${s.blind} squares)`);
  // Tap the line just inside the gate, and drag that eye along the corridor.
  await p.tap(G.x, G.y - 48); await p.wait(120);
  s = await p.state();
  must(s.eyes.length === 2, `${tag}: tapping a line adds an eye there`);
  await p.drag([s.eyes[0], [G.x + 20, G.y - 220]]); await p.wait(120);
  s = await p.state();
  must(Math.hypot(s.eyes[0][0] - G.x - 20, s.eyes[0][1] - G.y + 220) < 14, `${tag}: and it goes where it's dragged`);
  await p.shot(`${pictures}/${tag}-look.png`);
  await p.tap(G.x, G.y - 48); await p.wait(120);
  must((await p.state()).eyes.length === 1, `${tag}: tapping it again takes it away`);
  const kept = (await p.state()).heroes[0].path.length;
  await p.tap(320, 200); await p.wait(80);
  s = await p.state();
  must(s.heroes[0].path.length === kept && s.picked === -1, `${tag}: a tap on the floor leaves their line alone`);
  for (let k = 0; k < 5; k++) if ((await p.state()).buttons.undo) await p.press('undo');
  must((await p.state()).heroes[0].path.length === 1, `${tag}: undo takes it all away`);
  // A line longer than the screen: hold the finger at the top and the map moves under it.
  s = await still(p); was = s.origin;
  await p.drag([[s.heroes[0].x, s.heroes[0].y], [G.x, G.y + 18], [G.x, G.y - 100], [G.x + 6, 24]], { hold: () => p.wait(900) });
  s = await p.state();
  must(s.origin[1] - was[1] > 60, `${tag}: the map follows a line off the top (${(s.origin[1] - was[1]).toFixed(0)} points)`);
  await p.press('undo');
  // Somewhere else to start.
  for (let k = 0; k < 3; k++) { s = await still(p); if (s.picked === 0 && shows(s, s.heroes[0].x, s.heroes[0].y, 20)) break; await p.press('chip0'); }
  const ring = s.rings.find(r => shows(s, r[0], r[1], 6)), away = [s.heroes[0].x, s.heroes[0].y];
  await p.tap(...ring); s = await p.state();
  must(Math.hypot(s.heroes[0].x - ring[0], s.heroes[0].y - ring[1]) < 30 && Math.hypot(s.heroes[0].x - away[0], s.heroes[0].y - away[1]) > 60, `${tag}: a ring moves them there`);
  // Two at the yard door, one door sent by itself.
  await p.press('chip1'); s = await still(p); let d = near(s, 1); await p.tap(d.x, d.y); await p.press('quiet');
  s = await p.state();
  must(s.at_door.some(q => q.way === 3), `${tag}: that door will be opened quietly`);
  await p.press('main'); await p.wait(200);
  await p.tap(200, 200);
  must((await p.state()).state === 4, `${tag}: tapping the map stops time`);
  await p.press('main');
  must(await p.until(q => q.state === 2), `${tag}: ready at the yard door`);
  s = await still(p); d = near(s, 1);
  await p.tap(d.x, d.y); await p.wait(100);
  await p.shot(`${pictures}/${tag}-one-door.png`);
  await p.press('peek');
  must(await p.until(q => q.state !== 1 && q.buttons.peek, 6000), `${tag}: a peek, and back to the door`);
  s = await p.state();
  must(!s.at_door.some(q => q.open), `${tag}: with the door still shut`);
  await p.shot(`${pictures}/${tag}-peeked.png`);
  await p.press('main');
  must(await p.until(q => q.at_door.filter(x => x.open).length === 1, 9000), `${tag}: one door goes by itself`);
  await p.until(q => q.state !== 1);
  s = await still(p);
  await p.pinch(195, 220, 40, 90);
  must((await p.state()).ppm > s.ppm * 1.5, `${tag}: pinch zooms in`);
  await p.pinch(195, 220, 150, 14); await p.pinch(195, 220, 150, 14);
  s = await still(p);
  // The walls start 2 m in from the edge of the garden.
  must(shows(s, s.origin[0] + 1.8 * s.ppm, s.origin[1] + 1.8 * s.ppm) && shows(s, s.origin[0] + (s.size[0] / 1000 - 1.8) * s.ppm, s.origin[1] + (s.size[1] / 1000 - 1.8) * s.ppm), `${tag}: and out until the whole building shows`);
  await p.shot(`${pictures}/${tag}-all.png`);
}

// Something thrown at a chosen spot in a room nobody can see, whichever comes first: the door or the spot.
async function powers(p, tag) {
  let s = await opening(p);
  await p.press('chip2'); s = await still(p);
  let d = near(s, 2);
  await p.tap(d.x, d.y); await p.wait(120); s = await p.state();
  must(s.buttons.power0 && s.buttons.kick, `${tag}: picking a door doesn't hide what they can do`);
  await p.press('power0'); await p.wait(100); s = await p.state();
  must(/you can't see/.test(s.text), `${tag}: it asks for a spot, and says it can be in the dark`);
  const before = s.origin;
  await p.drag([[200, 300], [200, 330]], { step: 5 }); s = await still(p);
  must(s.origin[1] - before[1] > 15 && s.heroes[2].ready === '', `${tag}: the map can still be moved while choosing`);
  d = near(s, 2);
  await p.tap(d.x + 60, d.y - 190); await p.wait(100); s = await p.state();
  must(s.heroes[2].ready === 'frost_arrow' && /small mark/.test(s.text), `${tag}: the spot is taken`);
  await p.shot(`${pictures}/${tag}-aimed.png`);
  await p.press('power0'); await p.wait(80);
  must((await p.state()).heroes[2].ready === '', `${tag}: pressing it again puts it away`);
  await p.press('undo'); await p.wait(80);
  must((await p.state()).heroes[2].ready === 'frost_arrow', `${tag}: and undo brings it back`);
  // The Wizard is told where first, with no way drawn. A way gets made.
  await p.press('chip3'); s = await still(p); await p.press('power0'); await p.wait(80);
  const g = near(s, 3); await p.tap(g.x + 2, g.y - 200); await p.wait(120); s = await p.state();
  must(s.heroes[3].ready === 'fireball' && s.heroes[3].path.length > 1, `${tag}: with no way in, one is made`);
  await p.shot(`${pictures}/${tag}-both.png`);
  for (let k = 0; k < 6 && s.heroes.some(h => h.health > 0 && h.ready !== ''); k++) { await p.press('main'); await p.until(q => q.state !== 1, 30000); s = await p.state(); if (s.state >= 5) break; }
  must(s.heroes[2].ready === '' || s.heroes[2].health <= 0, `${tag}: the frost gets used`);
  must(s.heroes[3].ready === '' || s.heroes[3].health <= 0, `${tag}: so does the fire`);
  must(s.used >= 2, `${tag}: both of them went off (${s.used})`);
  await p.shot(`${pictures}/${tag}-used.png`);
}

// Plays the whole building the plain way: everybody picked goes to the nearest shut door. Closing the
// page half way has to come back to the same moment.
async function whole(p, tag) {
  let stops = 0, breaches = 0, s, reloaded = false;
  // From far enough out to see every door.
  const out = async () => { await opening(p); await p.pinch(195, 220, 150, 14); await p.pinch(195, 220, 150, 14); await p.wait(150); };
  await out();
  for (let turn = 0; turn < 45; turn++) {
    s = await p.state();
    if (s.state >= 5) break;
    if (s.rooms >= 2 && !reloaded) {
      reloaded = true;
      await p.page.reload();
      await p.page.waitForFunction(() => window.threshold, null, { timeout: 30000 }); await out();
      const now = await p.state();
      must(now.tick === s.tick && now.rooms === s.rooms && now.guards === s.guards, `${tag}: comes back to the same place after closing (${s.tick}, ${s.rooms} rooms)`);
      await p.shot(`${pictures}/${tag}-1-half.png`);
      s = now;
    }
    if (s.state !== 2) {
      const live = s.heroes.map((h, n) => ({ ...h, n })).filter(h => h.health > 0);
      const mid = [live.reduce((a, h) => a + h.x, 0) / live.length, live.reduce((a, h) => a + h.y, 0) / live.length];
      // The unsafe room nearest to them, and the two shut doors nearest to that.
      const room = s.todo.sort((a, b) => Math.hypot(a[0] - mid[0], a[1] - mid[1]) - Math.hypot(b[0] - mid[0], b[1] - mid[1]))[0];
      const doors = room ? s.at_door.filter(d => !d.open && !d.cracked && !d.locked && Math.hypot(d.x - room[0], d.y - room[1]) < 5.2 * s.ppm).sort((a, b) => Math.hypot(a.x - mid[0], a.y - mid[1]) - Math.hypot(b.x - mid[0], b.y - mid[1])).slice(0, 2) : [];
      for (const [k, h] of live.entries()) {
        if ((await p.state()).picked !== h.n) await p.press('chip' + h.n);
        await p.wait(50);
        const d = doors[Math.floor(k * doors.length / live.length)];
        if (d) await p.tap(d.x, d.y); else if (room) await p.tap(room[0] + (k % 2 ? 12 : -12), room[1] + (k > 1 ? 12 : -12));
        await p.wait(50);
      }
    } else breaches++;
    if (!(await p.state()).buttons.main) break;
    await p.press('main'); stops++;
    must(await p.until(q => q.state !== 1, 60000), `${tag}: stops by itself (${stops})`);
  }
  await p.wait(1600); s = await p.state();
  await p.shot(`${pictures}/${tag}-2-end.png`);
  console.log(`ok    phone / ${tag}: ended with state ${s.state}, ${s.rooms} rooms safe, ${s.guards} guards left, ${stops} stops, ${breaches} breaches, ${(s.tick / 20).toFixed(0)} s`);
  must(s.state >= 5, `${tag}: the raid gets decided`);
  await p.press(s.state === 6 ? 'again' : 'onward'); await p.wait(900);
  must((await p.state()).tick === 0, `${tag}: and can be had again`);
}

// One chest, who gets what, and the next raid with more guards.
async function chest(p, tag) {
  await p.shot(`${pictures}/${tag}-0-won.png`);
  await p.press('main'); await p.wait(400);
  must(await p.until(q => q.buttons.person2, 8000), `${tag}: the chest opens`);
  await p.shot(`${pictures}/${tag}-1-card.png`);
  let given = 0;
  while ((await p.state()).buttons.person2 && given < 6) {
    await p.press('person2'); await p.wait(120); await p.press('give'); given++;
    await p.until(q => q.buttons.person2 || q.buttons.main, 6000); await p.wait(200);
  }
  let s = await p.state();
  must(given === 3 && s.heroes[2].cards.length > 3, `${tag}: three cards for the Ranger`);
  const cards = s.heroes[2].cards.join();
  await p.press('main'); await p.wait(900);
  s = await p.state();
  must(s.wins === 1 && s.tick === 0 && s.guards > 10 && s.heroes[2].cards.join() === cards, `${tag}: the next raid has more guards and the cards are kept`);
  await p.press('chip2'); await p.wait(120); await p.shot(`${pictures}/${tag}-2-next.png`);
  await p.press('menu'); await p.wait(200); await p.shot(`${pictures}/${tag}-3-menu.png`);
  await p.press('fresh'); await p.press('fresh'); await p.wait(900);
  must((await p.state()).wins === 0, `${tag}: a new team starts again`);
}

(async () => {
  const upright = { width: 390, height: 664 }, sideways = { width: 750, height: 342 };
  const runs = [[{ ...upright, query: 'debug&seed=8' }, 'upright', first], [{ ...sideways, query: 'debug&seed=8' }, 'sideways', first],
    [{ ...upright, query: 'debug&seed=5' }, 'small', smallThings], [{ ...upright, query: 'debug&seed=8' }, 'powers', powers], [{ ...upright, query: 'debug&hurry&seed=3' }, 'whole', whole],
    [{ ...upright, query: 'debug&won&seed=4' }, 'chest', chest]];
  // ONLY=small,powers runs just those.
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  if (only.length) runs.splice(0, runs.length, ...runs.filter(r => only.includes(r[1])));
  const one = async ([size, tag, play]) => {
    const p = await open(folder, { ...size, scale: +(process.env.SCALE || 1) });
    try {
      await play(p, tag);
      must(p.errors.length === 0, `${tag}: no errors ${p.errors.join(' | ')}`);
    } catch (e) { await p.shot(`${pictures}/${tag}-failed.png`); throw new Error(`${e.message} ${p.errors.join(' | ')}`); }
    finally { await p.close(); }
  };
  // Three phones at a time, so they don't slow each other down.
  const done = [];
  await Promise.all([0, 1, 2].map(async () => { while (runs.length) done.push(...await Promise.allSettled([one(runs.shift())])); }));
  for (const d of done) if (d.status === 'rejected') { console.log('FAIL  ' + d.reason.message); process.exitCode = 1; }
})();
