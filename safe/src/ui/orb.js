// Grub in her bubble. She changes shape as she grows: the shapes are FORMS in data/grub.js, and GRUB.form is the one she's in now.
// --g is how much bigger that makes the bubble, for the whole style sheet.
import { FORMS } from '../data/grub.js'; import { file } from './pics.js';
export const MOODS = ['neutral', 'happy', 'upset'];
export const GRUB = { form: 0, show(f = 0) { this.form = Math.min(f, FORMS.length - 1); document.documentElement.style.setProperty('--g', FORMS[this.form].size); } };
export const grub = (mood, f = GRUB.form) => `grub-${mood}${f ? '-' + (f + 1) : ''}.webp`;
// and at the size she was painted, with no bubble, for when it's only the two of you
export const large = (mood, f = GRUB.form) => `grub-${mood}-big${f ? '-' + (f + 1) : ''}.webp`;
const img = n => `<img src="${file(n)}" alt="" decoding="sync" draggable="false">`;
export const orb = (mood, f) => `<div class="orb">${img(grub(mood, f))}${img('bubble.svg')}</div>`;
