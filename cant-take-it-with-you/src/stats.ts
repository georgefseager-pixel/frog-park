/** Frame rate readout, shown only when the address ends in ?stats. */
export function makeStats(describe: () => string): (now: number) => void {
  if (!new URLSearchParams(location.search).has('stats')) return () => {};
  const box = document.createElement('div');
  box.id = 'stats';
  document.body.append(box);

  let last = 0;
  let since = 0;
  let frames = 0;
  let slowest = 0;
  return (now) => {
    const gap = now - last;
    last = now;
    // Coming back from another app isn't a slow frame.
    if (gap > 1000) {
      since = now;
      frames = slowest = 0;
      return;
    }
    frames++;
    slowest = Math.max(slowest, gap);
    if (now - since < 1000) return;
    const fps = (frames * 1000) / (now - since);
    box.textContent = `${fps.toFixed(0)} fps, slowest frame ${slowest.toFixed(0)} ms\n${describe()}\nbuild ${__BUILD_ID__}`;
    since = now;
    frames = slowest = 0;
  };
}
