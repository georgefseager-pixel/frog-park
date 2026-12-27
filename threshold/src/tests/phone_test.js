// Plays the game with a pretend thumb. Usage: node tests/phone_test.js <exported build> <folder for pictures>
const { open } = require('../tools/phone.js');
const [folder, pictures] = process.argv.slice(2);
const must = (ok, what) => { if (!ok) throw new Error('phone test: ' + what); console.log('ok    phone / ' + what); };

async function twoPairs(p, tag) {
  const mm = (...pts) => Promise.all(pts.map(([x, y]) => p.at(x, y)));
  const hero = async n => { const h = (await p.state()).heroes[n]; return [h.x, h.y]; };
  const plan = async (n, stack, into, name) => {
    await p.drag([await hero(n), ...await mm(...stack)]);
    let s = await p.state();
    must(s.picked[0] === n && s.heroes[n].path.length > 1, `${tag}: ${name} drawn to the door`);
    await p.press('wait0');
    s = await p.state();
    const tip = s.heroes[n].path.at(-1);
    must(tip[3] === 2, `${tag}: ${name} waits for Sun`);
    await p.drag([[tip[0], tip[1]], ...await mm(...into)]);
    s = await p.state();
    must(s.heroes[n].path.some(q => q[2] && q[3] === 2) && s.heroes[n].path.length > 3, `${tag}: ${name} drawn on into the hall`);
  };
  await p.shot(`${pictures}/${tag}-1-start.png`);
  await plan(0, [[8800, 22500], [9000, 21000], [7700, 19850]], [[7000, 19800], [7000, 18400], [8700, 17600]], 'blue');
  await p.shot(`${pictures}/${tag}-2-one-plan.png`);
  await plan(1, [[9000, 22400], [9000, 21000], [6300, 19850]], [[7000, 19800], [7000, 18400], [5500, 17400]], 'orange');
  await p.tap(...await p.at(9000, 25000));
  // The other pair go round by the corridor, so look at the whole floor to draw it.
  await p.press('map'); await p.wait(700);
  await plan(2, [[8800, 22500], [9000, 20600], [2000, 20400], [1500, 17000], [2150, 16350]], [[2200, 15500], [3400, 15500], [4200, 16500]], 'purple');
  await plan(3, [[9000, 22500], [9000, 21000], [1800, 20800], [1200, 16500], [1900, 14700]], [[2200, 15500], [3400, 15500], [4200, 14000]], 'green');
  await p.shot(`${pictures}/${tag}-3-planned.png`);
  await p.tap(...await p.at(9000, 25600 - 300));
  let s = await p.state();
  if (!s.buttons.slider) { await p.tap(...await p.at(16000, 12000)); s = await p.state(); }
  const times = s.plan.filter(e => e.kind === 'door').map(e => e.tick);
  must(times.length === 3, `${tag}: three doors get opened`);
  must(Math.abs(times[1] - times[2]) <= 8, `${tag}: both hall doors open at the same moment (${times.slice(1).map(t => t / 20 + ' s')})`);
  const b = s.buttons.slider;
  await p.drag([[b[0] + 25, b[1] + 23], [b[0] + b[2] * 0.62, b[1] + 23]], { hold: () => p.shot(`${pictures}/${tag}-4-preview.png`) });
  await p.press('go');
  must((await p.state()).state === 1, `${tag}: Go sets time running`);
  must(await p.until(q => q.state === 2, 60000), `${tag}: stops when all four are waiting`);
  await p.shot(`${pictures}/${tag}-5-stacked.png`);
  await p.press('signal0');
  must(await p.until(q => q.state === 3, 60000), `${tag}: the plan finishes`);
  must((await p.state()).doors.reduce((a, d) => a + d, 0) === 3, `${tag}: all three doors are open`);
  await p.shot(`${pictures}/${tag}-6-done.png`);
}

async function smallThings(p) {
  const h = (await p.state()).heroes[3];
  await p.drag([[h.x, h.y], [h.x + 60, h.y - 25]]);
  must((await p.state()).heroes[3].path.length > 1, 'draw a short path');
  await p.press('undo');
  must((await p.state()).heroes[3].path.length === 1, 'undo takes it away');
  await p.drag([[h.x, h.y], [h.x + 60, h.y - 25]]);
  await p.press('go'); await p.wait(250);
  await p.tap(200, 200);
  must((await p.state()).state === 4, 'tapping the map pauses');
  const before = (await p.state()).ppm;
  await p.pinch(195, 220, 40, 90);
  must((await p.state()).ppm > before * 1.5, 'pinch zooms in');
  const at = (await p.state()).origin;
  await p.drag([[300, 120], [240, 180]]);
  const now = (await p.state()).origin;
  must(Math.abs(now[0] - at[0] + 60) < 12 && Math.abs(now[1] - at[1] - 60) < 12, 'dragging the floor moves the map');
}

// Taps the door, picks how to open it and a sweep, and fights it out with the real buttons.
async function breach(p, tag) {
  let s = await p.state();
  await p.tap(...await p.at(...s.at_door[0]));
  s = await p.state();
  must(s.door === 0 && s.buttons.act4 && s.buttons.sweep4, `${tag}: tapping a door shows what to do with it`);
  await p.press('act4');
  must((await p.state()).heroes.some(h => h.path.length > 1), `${tag}: Kick sends someone to the door`);
  await p.shot(`${pictures}/${tag}-1-kick.png`);
  await p.press('sweep1');
  must((await p.state()).heroes.every(h => h.path.length > 3), `${tag}: Split gives everyone a path`);
  await p.shot(`${pictures}/${tag}-2-split.png`);
  let pauses = 0, seen = false;
  await p.press('go');
  for (let k = 0; k < 30; k++) {
    must(await p.until(q => q.state !== 1, 20000), `${tag}: stops by itself`);
    s = await p.state();
    if (s.monsters.some(m => m[1]) && !seen) { seen = true; await p.wait(120); await p.shot(`${pictures}/${tag}-3-seen.png`); }
    if (s.state >= 5) break;
    if (s.state === 4) pauses++;
    await p.press(s.state === 2 ? 'signal0' : 'go');
  }
  await p.wait(150); await p.shot(`${pictures}/${tag}-4-over.png`);
  must(seen && pauses > 1, `${tag}: paused for new monsters and hits (${pauses})`);
  must(s.state >= 5, `${tag}: the fight is decided (${s.state === 6 ? 'won' : 'lost'})`);
  await p.press('again');
  must(await p.until(q => q.tick === 0 && q.monsters.every(m => m[0]), 5000), `${tag}: Again starts the room afresh`);
  await p.press('room'); await p.wait(200); await p.shot(`${pictures}/${tag}-5-rooms.png`);
}

// Holds the door, then drops a fireball on the goblins standing in oil.
async function magic(p, tag) {
  let s = await p.state();
  await p.tap(...await p.at(...s.at_door[0]));
  await p.press('act4'); await p.press('sweep3');
  await p.press('go');
  for (let k = 0; k < 8; k++) {
    must(await p.until(q => q.state !== 1, 20000), `${tag}: stops by itself`);
    s = await p.state();
    if (s.monsters.some(m => m[1])) break;
    await p.press(s.state === 2 ? 'signal0' : 'go');
  }
  await p.press('chip2'); await p.wait(300);
  must((await p.state()).buttons.power0, `${tag}: the wizard's abilities show`);
  await p.press('power0');
  await p.tap(...await p.at(5500, 4000)); await p.wait(150);
  await p.shot(`${pictures}/${tag}-1-aim.png`);
  const before = s.monsters.filter(m => m[0]).length;
  await p.press('go');
  for (let k = 0; k < 6; k++) { await p.wait(300); s = await p.state(); if (s.state !== 1 && s.state < 5) await p.press(s.state === 2 ? 'signal0' : 'go'); }
  await p.shot(`${pictures}/${tag}-2-fire.png`);
  must((await p.state()).monsters.filter(m => m[0]).length <= before - 3, `${tag}: one fireball, three goblins`);
}

// A real floor. Closing the page half way through a plan has to come back to the same moment.
async function floor(p, tag) {
  await p.press('onward'); await p.wait(300);
  let s = await p.state();
  must(s.depth === 1 && s.monsters.length > 5, `${tag}: starts on floor 1`);
  await p.shot(`${pictures}/${tag}-1-start.png`);
  await p.press('map'); await p.wait(500); await p.shot(`${pictures}/${tag}-2-map.png`);
  await p.press('map'); await p.wait(500);
  s = await p.state();
  const [x, y] = s.heroes[0].mm;
  const near = s.at_door.map(d => [Math.hypot(d[0] - x, d[1] - y), d]).sort((a, b) => a[0] - b[0])[0][1];
  await p.tap(...await p.at(...near)); await p.press('sweep1');
  await p.press('go'); await p.wait(500);
  const before = await p.state();
  must(before.state === 1, `${tag}: still running when it's closed`);
  await p.page.reload();
  await p.page.waitForFunction(() => window.threshold, null, { timeout: 30000 }); await p.wait(300);
  const after = await p.state();
  const gap = Math.max(...after.heroes.map((h, n) => Math.hypot(h.mm[0] - before.heroes[n].mm[0], h.mm[1] - before.heroes[n].mm[1])));
  must(after.tick >= before.tick && after.tick - before.tick < 20 && gap < 2500 && after.state !== 1, `${tag}: comes back to the same place (${before.tick} then ${after.tick}, ${gap} mm)`);
  must(JSON.stringify(after.at_door) === JSON.stringify(before.at_door), `${tag}: on the same floor`);
  await p.press('room'); await p.wait(300);
  await p.shot(`${pictures}/${tag}-3-menu.png`);
}

// A box, who gets it, what it says about them, and that it's still theirs after closing the page.
async function box(p, tag) {
  await p.shot(`${pictures}/${tag}-0-meet.png`);
  await p.press('onward'); await p.wait(300);
  const before = (await p.state()).heroes[2].cards;
  await p.press('box'); await p.wait(250);
  must(await p.until(q => q.buttons.person2, 5000), `${tag}: the box opens`);
  await p.shot(`${pictures}/${tag}-1-card.png`);
  await p.press('person2'); await p.wait(150); await p.press('give'); await p.wait(300);
  let s = await p.state();
  must(s.heroes[2].cards.length === before.length + 1 && !s.buttons.box, `${tag}: the wizard has it`);
  await p.press('chip2'); await p.wait(250); await p.press('sheet'); await p.wait(300);
  await p.shot(`${pictures}/${tag}-2-sheet.png`);
  await p.press('done'); await p.wait(300);
  const has = s.heroes[2].cards.join();
  await p.page.reload();
  await p.page.waitForFunction(() => window.threshold, null, { timeout: 30000 }); await p.wait(300);
  s = await p.state();
  must(s.heroes[2].cards.join() === has && !s.buttons.box, `${tag}: still has it after closing the page`);
}

(async () => {
  const upright = { width: 390, height: 664 }, sideways = { width: 750, height: 342 };
  const hall = { query: 'debug&room=0', room: 'Training floor' };
  const first = { query: 'debug&room=1', room: 'Front door' };
  const runs = [[{ ...upright, ...hall }, 'small', smallThings], [{ ...upright, ...hall }, 'portrait', twoPairs], [{ ...sideways, ...hall }, 'landscape', twoPairs],
    [{ ...upright, ...first }, 'breach-portrait', breach], [{ ...sideways, ...first }, 'breach-landscape', breach],
    [{ ...upright, query: 'debug&room=9', room: 'Oil spill' }, 'magic', magic],
    [{ ...upright, query: 'debug&seed=8', room: 'Floor 1' }, 'floor', floor], [{ ...sideways, query: 'debug&box&seed=8', room: 'Floor 1' }, 'box', box]];
  const one = async ([size, tag, play]) => {
    const p = await open(folder, size);
    try {
      await play(p, tag);
      must(p.errors.length === 0, `${tag}: no errors ${p.errors.join(' | ')}`);
    } catch (e) { await p.shot(`${pictures}/${tag}-failed.png`); throw new Error(`${e.message} ${p.errors.join(' | ')}`); }
    finally { await p.close(); }
  };
  // Four phones at a time, so they don't slow each other down.
  const done = [];
  await Promise.all([0, 1, 2, 3].map(async () => { while (runs.length) done.push(...await Promise.allSettled([one(runs.shift())])); }));
  for (const d of done) if (d.status === 'rejected') { console.log('FAIL  ' + d.reason.message); process.exitCode = 1; }
})();
