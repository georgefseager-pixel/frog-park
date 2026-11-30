// Click through any ceremony (naming / level up) on screen: tap to skip the animation, finish the
// typed lines, then press the card's button. Resolves with the kinds of ceremony passed.
module.exports = async function passCeremonies(p, { timeout = 20000, until = null } = {}) {
  const seen = [];
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const state = await p.evaluate(() => {
      const c = document.querySelector('.ceremony:not(.out)');
      if (!c) return null;
      const go = c.querySelector('.cer-go');
      return { kind: c.classList.contains('naming') ? 'naming' : 'levelup', ready: !!go && !go.disabled, card: !!go };
    });
    if (!state) {
      if (!until || (await p.evaluate(until))) return seen;
      await p.waitForTimeout(150);
      continue;
    }
    if (!seen.includes(state.kind)) seen.push(state.kind);
    if (state.ready) { await p.click('.ceremony:not(.out) .cer-go'); await p.waitForTimeout(400); }
    else if (state.card) { await p.click('.ceremony:not(.out) .cer-card'); await p.waitForTimeout(150); }
    else { await p.click('.ceremony:not(.out) canvas', { position: { x: 20, y: 20 } }); await p.waitForTimeout(150); }
  }
  throw new Error('ceremony did not finish');
};
