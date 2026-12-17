// Debug tools. F1 shows / hides the panel, F2 freezes AI, R resets.
// Later phases add their own lines with Debug.line() and draw cones / noise circles when Debug.visible is true.
const Debug = (() => {
  const el = document.getElementById('debug');
  // starts hidden on phones, where the panel would cover the view
  const state = { visible: !(window.matchMedia && matchMedia('(pointer: coarse)').matches), freezeAI: false };
  let lines = [];
  let fps = 60;

  function line(label, value) { lines.push(label.padEnd(12) + value); }

  function update(dt, onReset) {
    if (Input.wasPressed('F1')) state.visible = !state.visible;
    if (Input.wasPressed('F2')) state.freezeAI = !state.freezeAI;
    if (Input.wasPressed('KeyR')) onReset();
    if (dt > 0) fps += (1 / dt - fps) * 0.05;
  }

  function render() {
    el.hidden = !state.visible;
    if (state.visible) {
      el.textContent = ['DEBUG (F1)', 'fps'.padEnd(12) + fps.toFixed(0), ...lines,
        'freeze AI'.padEnd(12) + (state.freezeAI ? 'ON' : 'off') + ' (F2)'].join('\n');
    }
    lines = [];
  }

  return {
    line, update, render,
    get visible() { return state.visible; },
    get freezeAI() { return state.freezeAI; }
  };
})();
