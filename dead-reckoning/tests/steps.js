// One sensible move inside a building, by tapping what's on the screen. Says what it did, or "over" once they're out.
exports.indoors = async pg => {
  const did = await pg.evaluate(() => {
    const I = DR.game.inside, q = s => document.querySelector('#inside ' + s), tap = (n, what) => { n.dispatchEvent(new MouseEvent('click', { bubbles: true })); return what; }; if (!I.on) return 'over'; if (q('[data-ask]')) return tap(q('[data-ask]'), 'answer'); if (I.busy) return 'wait'; const z = I.z; if (!z) return 'wait'; if (z.at < 0) return tap(q('[data-act^=in]'), 'in');
    if (q('[data-act=hit]')) return tap(q('[data-act=hit]'), 'fight'); const it = [...document.querySelectorAll('#things .it:not(.who)')].find(n => !z.claim); if (it && !q('#bag.crammed')) return tap(it, 'take'); const dark = q('.rm.near:not(.seen)'); if (dark) return tap(dark, 'go');
    if (z.claim) { const seen = new Set([z.at]), todo = [[z.at, -1]]; while (todo.length) { const [i, first] = todo.shift(); if (i !== z.at && (!z.rooms[i].seen || z.dead.some(d => d.room === i))) return tap(q(`[data-go="${first}"]`), 'back'); for (const l of z.links) for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) if (a === i && !seen.has(b)) { seen.add(b); todo.push([b, first < 0 ? b : first]); } } }
    return tap(q('[data-act^=out]') || q('[data-act=back]') || q('[data-act]'), 'leave');
  });
  if (did !== 'over') { await pg.waitForTimeout(40); await pg.waitForFunction(() => !DR.game.inside.on || !DR.game.inside.busy || document.querySelector('#inside [data-ask]')); } return did;
};
// The four of them talking, at the start
exports.meet = async pg => { const said = []; await pg.waitForSelector('#note .tell'); for (let i = 0; i < 9 && await pg.isVisible('#note'); i++) { said.push(await pg.innerText('#note .bub')); await pg.click('#note .go'); await pg.waitForTimeout(60); } return said; };
