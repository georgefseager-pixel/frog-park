// Plays the raid with a pretend thumb. Usage: node tests/phone_test.js <exported build> <folder for pictures>
const { open } = require('../tools/phone.js');
const [folder, pictures] = process.argv.slice(2);
const must = (ok, what) => { if (!ok) throw new Error('phone test: ' + what); console.log('ok    phone / ' + what); };
const gate = s => s.at_door.filter(d => !d.cracked).sort((a, b) => b.y - a.y)[0];
const side = s => s.at_door.filter(d => !d.cracked).sort((a, b) => b.x - a.x)[0];

// What a new player does: draw two people through the front, send two through the side, go, breach.
async function first(p, tag) {
  let touches = 0;
  const tap = async (...a) => { touches++; await p.tap(...a); await p.wait(60); };
  const press = async b => { touches++; await p.press(b); await p.wait(60); };
  const drag = async pts => { touches++; await p.drag(pts); await p.wait(60); };
  let s = await p.state();
  const count = o => Object.keys(o.buttons).length;
  must(count(s) <= 7, `${tag}: ${count(s)} buttons to begin with`);
  const right = s.origin[0] + (s.size[0] - 500) * s.ppm / 1000, low = s.origin[1] + (s.size[1] - 500) * s.ppm / 1000;
  must(s.origin[0] + 0.5 * s.ppm >= s.free[0] - 1 && s.origin[1] + 0.5 * s.ppm >= s.free[1] - 1 && right <= s.free[0] + s.free[2] + 1 && low <= s.free[1] + s.free[3] + 1, `${tag}: the whole building is on the screen`);
  for (let a = 0; a < 4; a++) for (let b = 0; b < a; b++) must(Math.hypot(s.heroes[a].x - s.heroes[b].x, s.heroes[a].y - s.heroes[b].y) >= (tag === 'sideways' ? 14 : 22), `${tag}: ${a} and ${b} don't stand on each other`);
  await p.shot(`${pictures}/${tag}-1-start.png`);
  const was = [...s.origin, s.ppm], g = gate(s), d = side(s), m = s.ppm / 26;
  await drag([[s.heroes[0].x, s.heroes[0].y], [g.x - 5 * m, g.y + 18 * m], [g.x, g.y - 20 * m], [g.x - 30 * m, g.y - 50 * m]]);
  s = await p.state();
  must(s.heroes[0].path.some(n => n[2] >= 0), `${tag}: a line through a door gets a place to wait`);
  must(count(s) <= 9, `${tag}: ${count(s)} buttons with somebody picked`);
  await drag([[s.heroes[3].x, s.heroes[3].y], [g.x + 5 * m, g.y + 18 * m], [g.x, g.y - 20 * m], [g.x + 25 * m, g.y - 45 * m]]);
  await press('chip1'); await tap(d.x, d.y);
  s = await p.state();
  must(s.buttons.kick && s.buttons.quiet && s.buttons.blast && !s.buttons.in && !s.buttons.peek, `${tag}: a door says how it can be opened`);
  must(count(s) <= 12, `${tag}: ${count(s)} buttons with a door picked`);
  await press('chip2'); await tap(d.x, d.y);
  await p.shot(`${pictures}/${tag}-2-planned.png`);
  await press('main');
  must((await p.state()).state === 1, `${tag}: Go sets time running`);
  must(await p.until(q => q.state !== 1), `${tag}: they stop at the doors`);
  s = await p.state();
  must(s.state === 2 && s.heroes.every(h => h.waiting) && !s.at_door.some(q => q.open), `${tag}: all four wait and nothing is open`);
  await p.shot(`${pictures}/${tag}-3-ready.png`);
  await press('main');
  must(touches <= 10, `${tag}: two doors at once in ${touches} touches`);
  must(await p.until(q => q.at_door.filter(x => x.open).length === 2, 8000), `${tag}: both doors open`);
  await p.shot(`${pictures}/${tag}-4-breach.png`);
  must(await p.until(q => q.state !== 1), `${tag}: it stops when it's over`);
  await p.wait(300); await p.shot(`${pictures}/${tag}-5-after.png`);
  s = await p.state();
  must(Math.abs(s.origin[0] - was[0]) + Math.abs(s.origin[1] - was[1]) + Math.abs(s.ppm - was[2]) < 0.5, `${tag}: the map never moved by itself`);
}

async function smallThings(p, tag) {
  let s = await p.state();
  const h = s.heroes[0], g = gate(s), d = side(s);
  await p.drag([[h.x, h.y], [g.x, g.y + 18], [g.x, g.y - 60]]);
  s = await p.state();
  must(s.heroes[0].path.length > 1, `${tag}: draw a way in`);
  // Turn them round by dragging the eye.
  const [ex, ey] = s.eye, end = s.heroes[0].path.at(-1);
  await p.shot(`${pictures}/${tag}-eye.png`);
  await p.drag([[ex, ey], [end[0] + 60, end[1]]]);
  s = await p.state();
  must(s.eye[0] > end[0] + 20 && Math.abs(s.eye[1] - end[1]) < 12, `${tag}: the eye turns them`);
  must(s.blind > 0, `${tag}: red shows where nobody will look (${s.blind} squares)`);
  // Tap the line just inside the gate, and drag that eye to a corner.
  await p.tap(g.x, g.y - 34); await p.wait(120);
  s = await p.state();
  must(s.eyes.length === 2, `${tag}: tapping a line adds an eye there`);
  await p.drag([s.eyes[0], [g.x + 90, g.y - 120]]); await p.wait(120);
  s = await p.state();
  must(Math.hypot(s.eyes[0][0] - g.x - 90, s.eyes[0][1] - g.y + 120) < 14, `${tag}: and it goes where it's dragged`);
  await p.shot(`${pictures}/${tag}-look.png`);
  await p.tap(g.x, g.y - 34); await p.wait(120);
  must((await p.state()).eyes.length === 1, `${tag}: tapping it again takes it away`);
  for (let k = 0; k < 5; k++) await p.press('undo');
  must((await p.state()).heroes[0].path.length === 1, `${tag}: undo takes both away`);
  // Somewhere else to start.
  if ((await p.state()).picked !== 0) await p.press('chip0');
  await p.tap(...(await p.state()).flags[2]);
  s = await p.state();
  must(Math.hypot(s.heroes[0].x - s.flags[2][0], s.heroes[0].y - s.flags[2][1]) < 90, `${tag}: a flag moves them to the back door`);
  // Two at the side, one door sent by itself.
  await p.press('chip1'); await p.tap(d.x, d.y); await p.press('quiet');
  s = await p.state();
  must(s.at_door.some(q => q.way === 3), `${tag}: that door will be opened quietly`);
  await p.press('main'); await p.wait(200);
  await p.tap(200, 200);
  must((await p.state()).state === 4, `${tag}: tapping the map stops time`);
  await p.press('main');
  must(await p.until(q => q.state === 2), `${tag}: ready at the side door`);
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
  // Oil, thrown where it's pointed.
  s = await p.state();
  if (s.state === 4 || s.state === 3) {
    await p.press('chip3'); await p.wait(80); await p.press('power0'); await p.wait(80);
    await p.tap(g.x, g.y - 70); await p.wait(80);
    must((await p.state()).heroes[3].ready === 'fireball', `${tag}: the fireball is ready to throw`);
    await p.press('power0'); await p.wait(80);
    must((await p.state()).heroes[3].ready === '', `${tag}: and can be put away again`);
  }
  const before = (await p.state()).ppm;
  await p.pinch(195, 220, 40, 90);
  must((await p.state()).ppm > before * 1.5, `${tag}: pinch zooms in`);
}

// Plays the whole building the plain way: everybody picked goes to the nearest shut door. Closing the
// page half way has to come back to the same moment.
async function whole(p, tag) {
  let stops = 0, breaches = 0, s, reloaded = false;
  for (let turn = 0; turn < 45; turn++) {
    s = await p.state();
    if (s.state >= 5) break;
    if (s.rooms >= 2 && !reloaded) {
      reloaded = true;
      await p.page.reload();
      await p.page.waitForFunction(() => window.threshold, null, { timeout: 30000 }); await p.wait(400);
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
    [{ ...upright, query: 'debug&seed=5' }, 'small', smallThings], [{ ...upright, query: 'debug&seed=3' }, 'whole', whole],
    [{ ...upright, query: 'debug&won&seed=4' }, 'chest', chest]];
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
