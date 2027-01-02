/** Helpers for painting textures on a canvas. */
import { CanvasTexture, type DataTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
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

/** The part of a picture that isn't empty: left, top, width and height. */
const bounds = new WeakMap<HTMLCanvasElement, readonly [number, number, number, number]>();
export function boundsOf(picture: HTMLCanvasElement): readonly [number, number, number, number] {
  let known = bounds.get(picture);
  if (!known) {
    const { width, height } = picture;
    const { data } = picture.getContext('2d')!.getImageData(0, 0, width, height);
    let [left, top, right, bottom] = [width, height, 0, 0];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! < 90) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
    bounds.set(picture, (known = right > left ? [left, top, right - left, bottom - top] : [0, 0, width, height]));
  }
  return known;
}

/** The same picture with nothing round the edges. */
export function trimmed(picture: HTMLCanvasElement): HTMLCanvasElement {
  const [left, top, wide, tall] = boundsOf(picture);
  return paint(wide, tall, (ctx) => ctx.drawImage(picture, -left, -top));
}

/** The same picture cut out of paper, with a bit of white left on all the way round. */
export function edged(picture: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  return paint(picture.width, picture.height, (ctx) => {
    for (let i = 0; i < 20; i++) ctx.drawImage(picture, Math.cos((i / 20) * Math.PI * 2) * edge, Math.sin((i / 20) * Math.PI * 2) * edge);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, picture.width, picture.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(picture, 0, 0);
  });
}

/** Planks of wood, seen from straight on, and for the page rather than for the game. Level at both ends, so that it repeats. */
export function planked(wide: number, tall: number, planks: number, ground: string, rng: Rng): HTMLCanvasElement {
  return paint(wide, tall, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, wide, tall);
    const each = tall / planks;
    for (let plank = 0; plank < planks; plank++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, plank * each, wide, each);
      ctx.clip();
      ctx.translate(0, plank * each);
      ctx.fillStyle = rng() < 0.5 ? `rgba(20,8,2,${rng() * 0.16})` : `rgba(255,200,140,${rng() * 0.07})`;
      ctx.fillRect(0, 0, wide, each);
      for (let i = 0; i < each * 1.6; i++) {
        const y = rng() * each;
        const sway = (rng() - 0.5) * 7;
        ctx.strokeStyle = rng() < 0.55 ? `rgba(52,26,10,${0.06 + rng() * 0.16})` : `rgba(232,176,112,${0.05 + rng() * 0.12})`;
        ctx.lineWidth = 0.8 + rng() * 1.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(wide * 0.3, y + sway, wide * 0.7, y - sway, wide, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,222,170,0.3)';
      ctx.fillRect(0, 0, wide, planks > 1 ? 1.5 : 3);
      ctx.fillStyle = 'rgba(30,14,6,0.5)';
      ctx.fillRect(0, each - 3, wide, 3);
      ctx.restore();
    }
  });
}
/** Something painted, for the page's styles to use. */
export const styled = (canvas: HTMLCanvasElement): string => `url(${canvas.toDataURL('image/png')})`;

/** Pictures that have been painted and not handed to the graphics chip yet, oldest first. */
const unsent = new Set<Texture>();
const MOST_UNSENT = 3;
let send: ((texture: Texture) => void) | null = null;
/** The widest or tallest a picture can be. */
let most = Infinity;
/** Says how to hand one over. `lean` is for a phone with no room to spare, where the big ones are made smaller. */
export function preparePictures(to: (texture: Texture) => void, lean: number): void {
  send = to;
  most = lean ? 1024 / 2 ** lean : Infinity;
}

/**
 * A picture of a canvas, which is thrown away as soon as the graphics chip has its own copy. A phone holds on to every canvas
 * there is, and a street's worth of them is enough to get the game shut down. So a canvas can only be used once, and there are
 * never more than a few at a time: painting another sends off the oldest.
 */
export function pictureOf(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas.width > most || canvas.height > most ? shrunk(canvas) : canvas);
  const { image } = texture;
  texture.onUpdate = () => {
    texture.onUpdate = null;
    unsent.delete(texture);
    image.width = image.height = 0;
  };
  // By now whoever painted the others has finished setting them up.
  if (send && !again) for (const other of unsent) if (unsent.size >= MOST_UNSENT) send(other);
  unsent.add(texture);
  return texture;
}

function shrunk(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = canvas;
  const share = most / Math.max(width, height);
  const small = paint(Math.ceil(width * share), Math.ceil(height * share), (ctx) => {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, ctx.canvas.width, ctx.canvas.height);
  });
  canvas.width = canvas.height = 0;
  return small;
}

/** The same, for one made of numbers. */
export function dropOnceSent(texture: DataTexture): DataTexture {
  texture.onUpdate = () => {
    texture.onUpdate = null;
    texture.image.data = new Uint8Array(0);
  };
  return texture;
}

/** `metres` is how much of the room one copy covers; geometry UVs are in metres. */
export function tiled(canvas: HTMLCanvasElement, metres: [number, number], colour = true): Texture {
  const texture = pictureOf(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / metres[0], 1 / metres[1]);
  texture.anisotropy = 8;
  if (colour) texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function single(canvas: HTMLCanvasElement): Texture {
  const texture = pictureOf(canvas);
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
const makers = new WeakMap<Texture, () => Texture>();
export function once(key: string, make: () => Texture): Texture {
  let texture = shelf.get(key);
  if (!texture) {
    shelf.set(key, (texture = make()));
    makers.set(texture, make);
  }
  return texture;
}

/** While one's being painted again, which is in the middle of drawing something, so nothing else can be sent. */
let again = false;
/**
 * Lets the graphics chip forget a picture nobody's going to look at for a while. Whatever has it can go on having it: if it's ever
 * drawn again, it's painted again. Only for what came from `once`, which knows how.
 */
export function putAway(texture: Texture): void {
  const make = makers.get(texture);
  if (!make) return;
  texture.onUpdate?.(texture);
  texture.dispose();
  const { source } = texture;
  const plain = (data: unknown) => Object.defineProperty(source, 'data', { value: data, writable: true, configurable: true, enumerable: true });
  Object.defineProperty(source, 'data', {
    configurable: true,
    enumerable: true,
    set: plain,
    get() {
      again = true;
      try {
        const fresh = make();
        plain(fresh.source.data);
        texture.onUpdate = () => {
          texture.onUpdate = null;
          fresh.onUpdate?.(fresh);
        };
      } finally {
        again = false;
      }
      return source.data;
    },
  });
}

/** Paints one from `once` again, because what it's a picture of has changed, and hands it straight over. */
export function repaint(texture: Texture): void {
  putAway(texture);
  send?.(texture);
}
