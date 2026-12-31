// One sensible move inside a building, by tapping what's on the screen. Says what it did, or "over" once they're out.
exports.indoors = async pg => {
  if (await pg.$('#ask:not([hidden]) [data-ask]')) await pg.waitForTimeout(360);                                 // a card ignores a tap that lands the moment it appears
  const did = await pg.evaluate(() => {
    const I = DR.game.inside, q = s => document.querySelector('#inside ' + s), tap = (n, what) => {                 // somewhere on it a finger could really land
      const r = n.getBoundingClientRect(); for (const v of [.5, .3, .7, .15, .85]) for (const u of [.5, .3, .7, .15, .85]) { const x = r.x + r.width * u, y = r.y + r.height * v, at = document.elementFromPoint(x, y); if (at && n.contains(at)) return { what, x, y }; }
      return { what, lost: (n.getAttribute('aria-label') || n.textContent || n.id).trim().slice(0, 40) };
    }; if (!I.on) return 'over'; if (document.querySelector('#inside.in,#inside.leaving')) return 'wait'; if (q('[data-ask]')) return tap(q('[data-ask]'), 'answer'); if (I.busy) return 'wait'; { const n = [...document.querySelectorAll('#inside #do .go')], a = n.filter(b => !b.matches('.plain')).length; if (n.length && a !== 1 && !n.some(b => b.disabled)) (window.ambers ||= []).push(n.map(b => (b.matches('.plain') ? '' : '*') + b.innerText.split('\n')[0]).join(', ')); } const z = I.z; if (!z) return 'wait'; if (z.at < 0) return tap(q('[data-act^=in]'), 'in');
    if (z.claim && q('[data-act=mine]')) return tap(q('[data-act=mine]'), 'ours'); if (q('[data-act=hit]')) return tap(q('[data-act=hit]'), 'fight'); if (q('[data-act=all]') && !z.claim) return tap(q('[data-act=all]'), 'take'); const it = q('#here [data-it]'); if (it && !z.claim && !q('#bag.crammed')) return tap(it, 'take'); const dark = q('.rm.near:not(.seen)'); if (dark) return tap(dark, 'go');
    if (z.claim) { const seen = new Set([z.at]), todo = [[z.at, -1]]; while (todo.length) { const [i, first] = todo.shift(); if (i !== z.at && (!z.rooms[i].seen || z.dead.some(d => d.room === i))) return tap(q(`[data-go="${first}"]`), 'back'); for (const l of z.links) for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) if (a === i && !seen.has(b)) { seen.add(b); todo.push([b, first < 0 ? b : first]); } } }
    return tap(q('[data-act^=out]') || q('[data-act=back]') || q('[data-act]'), 'leave');
  });
  if (did.lost !== undefined) throw new Error(`Nothing to tap: “${did.lost}” is covered or off the screen`); if (did.what) await (pg.context()._options.hasTouch ? pg.touchscreen.tap(did.x, did.y) : pg.mouse.click(did.x, did.y));
  if (did !== 'over') { await pg.waitForTimeout(40); await pg.waitForFunction(() => !DR.game.inside.on || !DR.game.inside.busy || document.querySelector('#inside [data-ask]')); } return did.what || did;
};
// The four of them talking, at the start
exports.meet = async pg => { const said = []; await pg.waitForSelector('#note .tell'); for (let i = 0; i < 9 && await pg.isVisible('#note'); i++) { said.push(await (await pg.innerText('#note .by')) + ': ' + (await pg.innerText('#note .line'))); await pg.click('#note .go'); await pg.waitForTimeout(60); } return said; };
// A page of the house, from the bar along the bottom
exports.page = async (pg, tab = 'jobs') => { for (let i = 0; i < 4; i++) { await pg.waitForTimeout(90); if (!await pg.evaluate(t => document.querySelector('#home').hidden || document.querySelector('#home').dataset.tab !== t, tab)) return; await pg.click(`#bar [data-tab=${tab}]`); } await pg.waitForSelector('#home:not([hidden])'); };      // the tab you're on already closes it, so look first
// See what they're doing through to the end, tapping to hurry them on. Nothing's told until it's happened
exports.through = async pg => { let quiet = 0; for (let i = 0; i < 160; i++) {
  const now = await pg.evaluate(() => { const n = document.querySelector('#note:not([hidden]) .cut .go,#note:not([hidden]) .tell .go'), d = document.querySelector('#voice:not([hidden]) .deed'), g = DR.game.g; return { tap: n ? '#note .go' : d ? '#voice .deed' : '', on: !!n || !!g?.deed || g?.event?.kind === 'done' }; });
  if (!now.on) { if (++quiet > 1) return true; } else quiet = 0; if (now.tap) await pg.evaluate(q => document.querySelector(q)?.click(), now.tap); await pg.waitForTimeout(280); } return false; };

// Every picture the page asks for and doesn't get. Call it before anything loads, and check it's empty at the end
exports.pictures = (pg, lost = new Set()) => { pg.on('response', r => { const u = new URL(r.url()).pathname; if (r.status() >= 400 && /\.(webp|png)$/.test(u)) lost.add(u.split('/').slice(-3).join('/')); }); return lost; };
