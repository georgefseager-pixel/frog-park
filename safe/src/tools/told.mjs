// Somebody who has been through the first day already, so that the checks start at the title with New run on it.
export const told = () => { if (!localStorage.getItem('safe/story')) localStorage.setItem('safe/story', '{"v":1,"who":"rosie","told":true,"at":0,"loops":0,"xp":0}'); };
