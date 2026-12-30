// Fetching map files. They're stored compressed, and mobile signal drops, so each gets three goes.
const wait = ms => new Promise(r => setTimeout(r, ms));
export const MAP = new URL('../map/', import.meta.url).href;
const place = p => p.startsWith('streets-') ? p : '1/' + p;          // tiles and lists sit in map/1, streets beside it

export async function get(path, signal) {
  for (let go = 0; ; go++) {
    try {
      const r = await fetch(MAP + place(path), { signal });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const raw = new Uint8Array(await r.arrayBuffer());
      if (raw[0] !== 0x1f || raw[1] !== 0x8b) return raw.buffer;          // already unpacked on the way
      return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    } catch (e) {
      if (signal?.aborted || go >= 2) throw e;
      await wait(400 * (go + 1));
    }
  }
}

const kept = {};
export const json = name => kept[name] ||= get(name + '.json.gz').then(b => {
  if (!b) throw new Error(name + ' is missing');
  return JSON.parse(new TextDecoder().decode(b));
}).catch(e => { delete kept[name]; throw e; });
