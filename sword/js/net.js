// Phones drop downloads now and then (a blip in the signal, the app sent to the background a moment).
// Safari calls that "TypeError: Load failed", and a model that failed to download stopped the game
// loading. So every download (the models are fetched with fetch, through three.js's loaders) is tried
// again a few times, a little later each time, before it's given up on.
const plain = window.fetch.bind(window);
window.fetch = async (input, init) => {
  for (let i = 0; ; i++) {
    try { return await plain(input, init); }
    catch (e) {
      if (i >= 4 || (init && init.signal && init.signal.aborted)) throw e;
      await new Promise(ok => setTimeout(ok, [400, 1200, 2500, 5000][i]));
    }
  }
};
