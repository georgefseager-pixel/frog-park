// Power-ups that change how Rae plays for a while: an espresso, a sneaky pint, a balloon, a McFlurry...
// Each one scales some of the feel knobs in TUNE (recomputed from the originals every frame, so they stack and wear off cleanly)
// and may add its own look: size, colour, a balloon on a string, wobbly steering.
import * as THREE from 'three';
import { TUNE } from './player.js';
import { Builder, C } from './geo.js';
import { sfx } from './sfx.js';

export const BUFFS = {
  wired:   { icon: '☕', name: 'WIRED',       secs: 25, tune: { walkSpeed: 1.75, accel: 1.6, chargeTime: 0.45, turnRate: 1.6 }, say: 'Triple-shot oat flat white. Rae is VIBRATING.' },
  tipsy:   { icon: '🍺', name: 'TIPSY',       secs: 30, tune: { walkSpeed: 0.9, maxFling: 1.15 }, say: 'Just the one. Steering may be affected.' },
  floaty:  { icon: '🎈', name: 'FLOATY',      secs: 25, tune: { tapHop: 1.2 }, gravity: 0.32, say: 'Helium balloon! Up, up and away' },
  sugar:   { icon: '🍦', name: 'SUGAR RUSH',  secs: 22, tune: { minFling: 1.4, maxFling: 1.65, tapHop: 1.6, spin: 1.5, walkSpeed: 1.3 }, say: 'SUGAR RUSH! Flings are huge' },
  giant:   { icon: '🍔', name: 'SUPERSIZED',  secs: 25, tune: { maxFling: 1.25, walkSpeed: 1.25 }, size: 2.2, say: 'Would you like to go large? YES.' },
  tiny:    { icon: '🧚', name: 'TINY',        secs: 30, tune: { walkSpeed: 0.75, tapHop: 0.85 }, size: 0.42, say: 'Through the fairy door... Rae is teeny' },
  golden:  { icon: '✨', name: 'GOLDEN RAE',  secs: 40, tune: { minFling: 1.3, maxFling: 1.5, walkSpeed: 1.2 }, score: 2, say: 'The Golden Carrot! Double chaos, mega flings' },
  bouncy:  { icon: '🏀', name: 'BOUNCY',      secs: 25, bounce: 0.97, say: 'Boing boing boing' },
  lucky:   { icon: '🍀', name: 'LUCKY',       secs: 40, score: 2, say: 'Feeling lucky: double chaos' },
  spell:   { icon: '📖', name: 'BUNNY MAGIC', secs: 25, gravity: 0.55, tune: { maxFling: 1.3, chargeTime: 0.6 }, say: 'You read the forbidden book. Rae can nearly fly' },
};

export function createBuffs({ player, rae, life, hud, toast, fx, scene }) {
  const BASE = { ...TUNE }, active = {}, el = document.createElement('div');
  el.id = 'buffs'; hud.append(el);
  const raeMat = rae.mesh && rae.mesh.material, baseScale = rae.offset.scale.x;
  let t = 0, size = 1, gold = 0, drawn = '';
  // a balloon tied to her when floaty
  const balloon = (() => { const b = new Builder(); b.blob(0, 0.95, 0, 0.2, 0.25, 0.2, C('#ff4f7b'), 10, 7); b.box(0, 0.42, 0, 0.006, 0.8, 0.006, C('#eeeeee')); const m = b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })); m.visible = false; rae.group.add(m); return m; })();
  // score multiplier
  const rawScore = life.score;
  life.score = (n, why) => rawScore(Math.round(n * mult()), why);
  const mult = () => Object.keys(active).reduce((m, k) => m * (BUFFS[k].score || 1), 1);

  const buffs = { active };
  buffs.give = (id, secs) => {
    const d = BUFFS[id]; if (!d) return;
    const fresh = !active[id];
    active[id] = { left: secs || d.secs, full: secs || d.secs };
    if (fresh) { toast(`${d.icon} ${d.name}: ${d.say}`); sfx('powerup'); fx.burst('confetti', player.pos, 30, null, 0.9); fx.burst('spark', player.pos, 16, null, 0.7); }
  };
  buffs.has = id => !!active[id];
  buffs.camExtra = () => (size - 1) * (size > 1 ? 2.4 : 1.8);
  // tipsy: the stick drifts and sways
  buffs.steer = (input, dt) => {
    if (!active.tipsy) return;
    const a = Math.sin(t * 1.3) * 0.55 + Math.sin(t * 3.1) * 0.2, m = input.move, x = m.x, y = m.y;
    m.x = x * Math.cos(a) - y * Math.sin(a) + Math.sin(t * 0.7) * 0.25; m.y = x * Math.sin(a) + y * Math.cos(a);
  };
  buffs.roll = () => active.tipsy ? Math.sin(t * 0.9) * 0.07 : 0;
  buffs.gravity = () => Object.keys(active).reduce((g, k) => g * (BUFFS[k].gravity || 1), 1);

  buffs.update = dt => {
    t += dt;
    for (const k of Object.keys(active)) { active[k].left -= dt; if (active[k].left <= 0) { delete active[k]; toast(`${BUFFS[k].icon} ${BUFFS[k].name} wore off`); sfx('powerdown'); } }
    // feel knobs
    for (const k of Object.keys(BASE)) TUNE[k] = BASE[k];
    for (const k of Object.keys(active)) for (const [n, f] of Object.entries(BUFFS[k].tune || {})) TUNE[n] *= f;
    // gravity and bounce
    const g = buffs.gravity(); if (Math.abs(player.body.gravityScale() - g) > 0.01) player.body.setGravityScale(g, true);
    const bounce = active.bouncy ? BUFFS.bouncy.bounce : 0.35; if (player.collider && Math.abs(player.collider.restitution() - bounce) > 0.01) player.collider.setRestitution(bounce);
    // size
    const want = Object.keys(active).reduce((s, k) => s * (BUFFS[k].size || 1), 1);
    size += (want - size) * Math.min(1, dt * 4); rae.offset.scale.setScalar(baseScale * size);
    // looks
    balloon.visible = !!active.floaty; if (balloon.visible) { balloon.rotation.z = Math.sin(t * 1.7) * 0.15; balloon.rotation.x = Math.sin(t * 1.3) * 0.12; }
    const zapping = player.mode === 'held' && raeMat && raeMat.emissive.r > 0.5;
    const wantGold = active.golden ? 1 : 0; gold += (wantGold - gold) * Math.min(1, dt * 3);
    if (raeMat && !zapping && (gold > 0.01 || wantGold)) { raeMat.color.setRGB(1 + gold * 0.25, 1 + gold * 0.05, 1 - gold * 0.55); raeMat.emissive.setRGB(gold * 0.35, gold * 0.24, 0); }
    else if (raeMat && !zapping && gold <= 0.01 && raeMat.emissive.r > 0 && raeMat.emissive.r < 0.36) raeMat.emissive.setRGB(0, 0, 0);
    if (active.golden && Math.random() < dt * 12) fx.burst('coin', player.pos, 1, null, 0.3);
    if (active.wired) { rae.squashG.position.x += (Math.random() - 0.5) * 0.02; rae.squashG.position.z += (Math.random() - 0.5) * 0.02; }
    if (active.sugar && Math.random() < dt * 8) fx.burst('confetti', player.pos, 1, null, 0.3);
    if (active.spell && Math.random() < dt * 10) fx.burst('spark', player.pos, 1, null, 0.25);
    // badges
    const html = Object.keys(active).map(k => `<div class="buff"><span>${BUFFS[k].icon} ${BUFFS[k].name}</span><i style="width:${Math.round(100 * active[k].left / active[k].full)}%"></i></div>`).join('');
    if (html !== drawn) { drawn = html; el.innerHTML = html; }
  };
  return buffs;
}
