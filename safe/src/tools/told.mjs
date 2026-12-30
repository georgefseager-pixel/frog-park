// Somebody who has been through the first day already, so that the checks start at the title with New run on it.
export const told = () => { if (!localStorage.getItem('safe/story')) localStorage.setItem('safe/story', '{"v":1,"who":"rosie","told":true,"at":0,"loops":0,"xp":0}'); };
// Past the four of them saying good morning at the start of a run, to the list of who's on shift
export const through = async p => { for (const q of ['.talk .skip', '.talk .skip.sure']) await p.locator(q).click({ timeout: 25000 }); await p.waitForSelector('.shift', { timeout: 15000 }); };
// Through the S.A.F.E. House without stopping: the siren goes at once
// whoever's owed a choice of two abilities takes the first one
const picked = async (p, then) => { for (;;) { await p.waitForSelector(`${then}, .fork.here`, { timeout: 20000 }); if (!await p.evaluate(() => !!document.querySelector('.fork'))) return; await p.locator('.fk').first().click({ timeout: 15000 }); await p.locator('.fork .big').click({ timeout: 15000 }); await p.waitForTimeout(900); } };
export const siren = async p => { await picked(p, '.hs'); await p.waitForFunction(() => window.home()?.el); await p.evaluate(() => { const b = window.home(); b.h.news = []; b.shut(); b.h.siren = b.h.t + 0.05; b.start(); }); await p.locator('[data-go=answer]').click({ timeout: 15000 }); await picked(p, '.night, .talk'); };
