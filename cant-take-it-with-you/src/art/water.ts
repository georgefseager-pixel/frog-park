/** Water standing in things. */
import { CylinderGeometry, type MeshStandardMaterial } from 'three';
import { type Parts, pieces, shiny } from './build';

/** How many steps there are between empty and full, for models. */
export const WATER_STEPS = 8;

let surface: MeshStandardMaterial | null = null;
let body: MeshStandardMaterial | null = null;
/** What you see looking down into a bucket: mostly the sky, and not quite the bottom. */
function top(): MeshStandardMaterial {
  if (surface) return surface;
  surface = shiny('#40504e', 0.04, 0.1, 0.8);
  surface.transparent = true;
  surface.opacity = 0.5;
  return surface;
}
/** For a sink or a bath, which isn't a model. */
export const standingWater = top;
/** And seen through the side of something clear. */
function through(): MeshStandardMaterial {
  if (body) return body;
  body = shiny('#5f8790', 0.06, 0, 0.7);
  body.transparent = true;
  body.opacity = 0.42;
  return body;
}

/**
 * Fills a model standing up, `step` eighths of the way from `low` to `high`. `across` is how far it is from the middle to the
 * side at a given height. `clear` is for things you can see into.
 */
export function water(parts: Parts, step: number, across: (y: number) => number, low: number, high: number, clear = false, x = 0): void {
  if (!step) return;
  const y = low + ((high - low) * step) / WATER_STEPS;
  if (!clear) {
    parts.add(new CylinderGeometry(across(y), across(y), 0.0006, pieces(32, 10)), top(), [x, y, 0]);
    return;
  }
  const rows = Math.max(Math.ceil(((y - low) / (high - low)) * 8), 1);
  const at = Array.from({ length: rows + 1 }, (_, i) => low + ((y - low) * i) / rows);
  parts.turned([[0, low], ...at.map((h) => [across(h), h] as const), [0, y]], through(), [x, 0, 0]);
}
