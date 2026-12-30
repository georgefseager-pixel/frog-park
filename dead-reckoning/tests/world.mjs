// Lets the game's own code run without a browser: map files from disk, and buildings read straight out of the tiles.
import fs from 'fs'; import { fileURLToPath } from 'url';
const web = new URL('../web/', import.meta.url), nativeFetch = globalThis.fetch;
globalThis.fetch = async u => { const s = String(u); if (!s.startsWith('file:')) return nativeFetch(u); const p = fileURLToPath(s); return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('', { status: 404 }); };
export const { read, site } = await import(new URL('js/building.js', web)); export const { toM, idToM } = await import(new URL('js/geo.js', web));
export const streets = await import(new URL('js/streets.js', web)); export const crowds = await import(new URL('js/crowd.js', web)); export const sim = await import(new URL('js/game/sim.js', web)); export const stock = await import(new URL('js/game/stock.js', web));
export const ground = await import(new URL('js/ground.js', web)); export const holding = await import(new URL('js/game/hold.js', web)); export const dead = await import(new URL('js/game/dead.js', web));
await crowds.ready(); sim.setup(crowds.crowd);

const tiles = await import(new URL('js/tiles.js', web));
export const around = (lng, lat, reach = 1300) => tiles.around(...toM(lng, lat), reach);
