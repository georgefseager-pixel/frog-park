// Somebody who has been through the first day already, so that the checks start at the title with New run on it.
export const told = () => { if (!localStorage.getItem('safe/story')) localStorage.setItem('safe/story', '{"v":1,"who":"rosie","told":true,"at":0,"loops":0,"xp":0}'); };
// Past the four of them saying good morning at the start of a run, to the list of who's on shift
export const through = async p => { for (const q of ['.talk .skip', '.talk .skip.sure']) await p.locator(q).click({ timeout: 25000 }); await p.waitForSelector('.shift', { timeout: 15000 }); };
