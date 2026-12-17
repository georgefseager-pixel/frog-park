// HUD: the dash stamina bar, the "what will Use do" prompt, the night timer and the van count.
const Hud = (() => {
  const bar = document.getElementById('stamina-fill'), wrap = document.getElementById('stamina');
  const promptEl = document.getElementById('prompt'), useBtn = document.getElementById('use-button');
  const hiddenEl = document.getElementById('hidden-tag');

  function stamina(fraction, tired) {
    bar.style.width = (fraction * 100).toFixed(1) + '%';
    wrap.classList.toggle('tired', tired);
    wrap.classList.toggle('full', fraction > 0.999);
  }
  const timerEl = document.getElementById('timer'), haulEl = document.getElementById('haul');
  function night(clock, hurry, inVan, total) {
    timerEl.textContent = clock;
    timerEl.classList.toggle('hurry', hurry);
    haulEl.textContent = 'In the van: ' + inVan + ' / ' + total;
  }
  const heatEl = document.getElementById('heat'), chasedEl = document.getElementById('chased'), msgEl = document.getElementById('message');
  function danger(heat, chased, message) {
    heatEl.textContent = heat ? 'Alarms: ' + heat : '';
    chasedEl.hidden = !chased;
    msgEl.textContent = message;
    msgEl.hidden = !message;
  }
  function prompt(text, buttonLabel, hold) {
    promptEl.textContent = text;
    promptEl.classList.toggle('hold', !!hold);
    promptEl.hidden = !text;
    useBtn.textContent = buttonLabel;
    useBtn.classList.toggle('idle', !text);
  }
  function hidden(isHidden) { hiddenEl.hidden = !isHidden; }

  return { stamina, prompt, hidden, night, danger };
})();
