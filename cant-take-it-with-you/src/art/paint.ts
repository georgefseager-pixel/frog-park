/** Helpers for painting textures on a canvas. */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { between, type Rng } from '../rng';

export type Ctx = CanvasRenderingContext2D;

export function paint(width: number, height: number, draw: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  draw(ctx);
  return canvas;
}

/** `metres` is how much of the room one copy covers; geometry UVs are in metres. */
export function tiled(canvas: HTMLCanvasElement, metres: [number, number], colour = true): Texture {
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / metres[0], 1 / metres[1]);
  texture.anisotropy = 8;
  if (colour) texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function single(canvas: HTMLCanvasElement): Texture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Draws a layer out of focus by painting it small and enlarging it. Canvas has a
 * blur filter that does this better, but Safari doesn't reliably support it.
 */
export function soft(ctx: Ctx, blur: number, draw: (layer: Ctx) => void) {
  const { width, height } = ctx.canvas;
  const layer = paint(Math.round(width / blur), Math.round(height / blur), (small) => {
    small.scale(small.canvas.width / width, small.canvas.height / height);
    draw(small);
  });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(layer, 0, 0, width, height);
}

/** Faint uneven speckle, so flat colours don't look like plastic. */
export function speckle(ctx: Ctx, rng: Rng, count: number, alpha: number) {
  const { width, height } = ctx.canvas;
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rng() < 0.5 ? `rgba(0,0,0,${alpha * rng()})` : `rgba(255,250,235,${alpha * rng()})`;
    const size = between(rng, 1, 3);
    ctx.fillRect(rng() * width, rng() * height, size, size);
  }
}

/** One texture per key, however many things use it. */
const shelf = new Map<string, Texture>();
export function once(key: string, make: () => Texture): Texture {
  let texture = shelf.get(key);
  if (!texture) shelf.set(key, (texture = make()));
  return texture;
}
