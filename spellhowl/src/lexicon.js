/* Lexicon runtime: decodes the inlined payload (gzip + base64 JSON built by data/build_lexicon.py).
 *
 *   await SH.lexicon.load(SH.LEXICON_B64)
 *   SH.lexicon.has('wolf')            -> true
 *   SH.lexicon.idx('wolf')            -> index into words[]
 *   SH.lexicon.tier(i)                -> 0 very common .. 5 obscure
 *   SH.lexicon.inField(i, 'creature') -> 0 no, 1 extra, 2 core
 */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const L = {
    ready: false,
    words: [],
    tiers: null,
    fields: {},      // name -> { hint, mask: Uint8Array (0/1 extra/2 core), core: [], extra: [] }
    index: new Map(),
  };

  async function gunzip(bytes) {
    if (typeof DecompressionStream !== 'undefined') {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).text();
    }
    if (typeof require === 'function') return require('zlib').gunzipSync(Buffer.from(bytes)).toString('utf8'); // node (tests)
    throw new Error('DecompressionStream unsupported');
  }

  function b64bytes(b64) {
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return Uint8Array.from(Buffer.from(b64, 'base64'));
  }

  function decodeFront(s, n) {
    const words = new Array(n);
    let prev = '', i = 0, k = 0;
    while (i < s.length) {
      const shared = s.charCodeAt(i) - 48;
      i++;
      let j = i;
      while (j < s.length && s.charCodeAt(j) >= 97) j++;
      const w = prev.slice(0, shared) + s.slice(i, j);
      words[k++] = w;
      prev = w;
      i = j;
    }
    return words;
  }

  function decodeDelta(s) {
    if (!s) return [];
    const out = [];
    let acc = 0;
    for (const part of s.split(',')) { acc += parseInt(part, 36); out.push(acc); }
    return out;
  }

  L.load = async function (b64) {
    const t0 = Date.now();
    const json = JSON.parse(await gunzip(b64bytes(b64)));
    L.words = decodeFront(json.words, json.n);
    L.tiers = new Uint8Array(json.n);
    for (let i = 0; i < json.n; i++) L.tiers[i] = json.tier.charCodeAt(i) - 48;
    L.index = new Map();
    L.words.forEach((w, i) => L.index.set(w, i));
    for (const [name, f] of Object.entries(json.fields)) {
      const mask = new Uint8Array(json.n);
      const core = decodeDelta(f.core), extra = decodeDelta(f.extra);
      for (const i of extra) mask[i] = 1;
      for (const i of core) mask[i] = 2;
      L.fields[name] = { name, hint: f.hint, mask, core, extra };
    }
    L.ready = true;
    L.loadMs = Date.now() - t0;
    return L;
  };

  L.has = (w) => L.index.has(w);
  L.idx = (w) => (L.index.has(w) ? L.index.get(w) : -1);
  L.tier = (i) => L.tiers[i];
  L.inField = (i, name) => (L.fields[name] ? L.fields[name].mask[i] : 0);

  SH.lexicon = L;
})(typeof window !== 'undefined' ? window : globalThis);
