// HUD: the dash stamina bar and the "what will Use do" prompt.
const Hud = (() => {
  const bar = document.getElementById('stamina-fill'), wrap = document.getElementById('stamina');
  const promptEl = document.getElementById('prompt'), useBtn = document.getElementById('use-button');
  const hiddenEl = document.getElementById('hidden-tag');

  function stamina(fraction, tired) {
    bar.style.width = (fraction * 100).toFixed(1) + '%';
    wrap.classList.toggle('tired', tired);
    wrap.classList.toggle('full', fraction > 0.999);
  }
  function prompt(text, buttonLabel) {
    promptEl.textContent = text;
    promptEl.hidden = !text;
    useBtn.textContent = buttonLabel;
    useBtn.classList.toggle('idle', !text);
  }
  function hidden(isHidden) { hiddenEl.hidden = !isHidden; }

  return { stamina, prompt, hidden };
})();
