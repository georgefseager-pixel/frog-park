// What everybody's wearing at the moment. At the S.A.F.E. House they're all in their own clothes. In a fight, and on the screens round it, it's armour, unless they've been dressed down
// (Grub's shop, then the shirt on the line-up). Every picture and every model of somebody asks here first, so they always match. main.js says who (clear()), and the House does while it's open.
import { FACE, GLUM, ARMED, PAIN } from '../data/faces.js';
let own = new Set();
export const wear = kinds => { own = new Set(kinds || []); }, casual = k => own.has(k);
export const look = (k, hurt) => own.has(k) ? hurt ? 'upset' : 'casual' : hurt ? 'pain' : 'armour';
// where the eyes are in it
export const eyes = (k, hurt) => (own.has(k) ? hurt ? GLUM : FACE : hurt ? PAIN : ARMED)[k];
