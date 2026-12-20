// Settings: how the thumb sticks feel, and music and sounds. Kept on the phone (not in a save slot).
//
// Moving speed (how far the left thumb has to move before Rae runs flat out):
//   gentle: a wide stick, and a curve, so small thumb moves are a slow walk (easier to place her exactly)
//   normal: as it always was
//   quick:  a short stick: a flick is full speed
// Thumb sticks: 'float' appear wherever a thumb lands (as always), 'fixed' always sit in the bottom corners.
// Screen: 'auto' turns with the phone, 'upright' or 'sideways' stay that way (js/screen.js).
import { sound } from './audio.js';

const KEY = 'hoppingOfRae.controls';
export const SENS = {
  gentle: { R: 80, curve: 1.5 },
  normal: { R: 52, curve: 1 },
  quick: { R: 40, curve: 0.85 },
};
export const prefs = (() => {
  let p = {}; try { p = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* private mode */ }
  return { sens: SENS[p.sens] ? p.sens : 'normal', sticks: p.sticks === 'fixed' ? 'fixed' : 'float',
    screen: ['upright', 'sideways'].includes(p.screen) ? p.screen : 'auto' };
})();
const listeners = [];
export const onPrefs = f => { listeners.push(f); f(prefs); };
function set(k, v) {
  prefs[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* private mode */ }
  listeners.forEach(f => f(prefs));
}

// The Settings card (index.html #settings). opened(true/false) tells the game to pause.
export function settingsScreen(opened) {
  const $ = id => document.getElementById(id), card = $('settings');
  const draw = () => {
    card.querySelectorAll('.seg[data-k] button').forEach(b => b.classList.toggle('on', prefs[b.parentElement.dataset.k] === b.dataset.v));
    $('setmusic').classList.toggle('on', sound.music); $('setsfx').classList.toggle('on', sound.sfx);
    $('setmusic').textContent = sound.music ? '♪ Music on' : '♪ Music off'; $('setsfx').textContent = sound.sfx ? 'Sounds on' : 'Sounds off';
  };
  card.querySelectorAll('.seg[data-k] button').forEach(b => b.addEventListener('click', () => { set(b.parentElement.dataset.k, b.dataset.v); draw(); }));
  $('setmusic').addEventListener('click', () => { sound.setMusic(!sound.music); draw(); });
  $('setsfx').addEventListener('click', () => { sound.setSfx(!sound.sfx); draw(); });
  $('closesettings').addEventListener('click', () => { card.style.display = 'none'; opened(false); });
  return () => { draw(); card.style.display = 'flex'; opened(true); };
}
