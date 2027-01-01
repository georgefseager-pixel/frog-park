/** Left thumb walks, right thumb looks, and a quick touch of either is a tap. */
import { TOUCH } from '../tuning';

type Touch = { startX: number; startY: number; x: number; y: number; at: number; role: 'stick' | 'look'; far: boolean };

export class Thumbs {
  /** Right and forward, each from -1 to 1. */
  readonly stick = { x: 0, y: 0 };
  running = false;
  /** The same, for driving with: all the way out to the edge, and not evened out. */
  readonly push = { x: 0, y: 0 };
  #touches = new Map<number, Touch>();
  #turn = { x: 0, y: 0 };
  #ring = document.querySelector<HTMLElement>('#stick')!;
  #knob = document.querySelector<HTMLElement>('#stick i')!;

  constructor(readonly onTap: (x: number, y: number) => void) {}

  down(id: number, x: number, y: number, width: number): void {
    const taken = [...this.#touches.values()].some((t) => t.role === 'stick');
    const role = x < width / 2 && !taken ? 'stick' : 'look';
    this.#touches.set(id, { startX: x, startY: y, x, y, at: performance.now(), role, far: false });
  }

  move(id: number, x: number, y: number): void {
    const touch = this.#touches.get(id);
    if (!touch) return;
    if (Math.hypot(x - touch.startX, y - touch.startY) > TOUCH.tapPixels) touch.far = true;
    if (touch.role === 'look') {
      this.#turn.x += x - touch.x;
      this.#turn.y += y - touch.y;
    } else if (touch.far) {
      this.#push(touch, x, y);
    }
    touch.x = x;
    touch.y = y;
  }

  up(id: number): void {
    const touch = this.#touches.get(id);
    if (!touch) return;
    this.#touches.delete(id);
    if (touch.role === 'stick') this.#rest();
    if (!touch.far && performance.now() - touch.at < TOUCH.tapMilliseconds) this.onTap(touch.x, touch.y);
  }

  clear(): void {
    this.#touches.clear();
    this.#turn.x = this.#turn.y = 0;
    this.#rest();
  }

  /** Whether a thumb is down to look about with. */
  get looking(): boolean {
    return [...this.#touches.values()].some(({ role }) => role === 'look');
  }

  /** How far the view has been dragged since last asked, in pixels. */
  takeTurn(): { x: number; y: number } {
    const turn = { ...this.#turn };
    this.#turn.x = this.#turn.y = 0;
    return turn;
  }

  #push(touch: Touch, x: number, y: number): void {
    const stretch = Math.hypot(x - touch.startX, y - touch.startY) / TOUCH.stickRadius;
    if (stretch > TOUCH.trailsAt) {
      const slack = 1 - TOUCH.trailsAt / stretch;
      touch.startX += (x - touch.startX) * slack;
      touch.startY += (y - touch.startY) * slack;
    }
    const dx = (x - touch.startX) / TOUCH.stickRadius;
    const dy = (y - touch.startY) / TOUCH.stickRadius;
    const far = Math.hypot(dx, dy);
    const amount = Math.min(Math.max(0, (far - TOUCH.stickDeadZone) / (TOUCH.walkAt - TOUCH.stickDeadZone)), 1);
    this.stick.x = far ? (dx / far) * amount : 0;
    this.stick.y = far ? (-dy / far) * amount : 0;
    const out = Math.max(far, 1);
    this.push.x = dx / out;
    this.push.y = -dy / out;
    // A thumb in a hurry isn't steady. Once you're running, easing off a little doesn't stop you.
    this.running = far >= (this.running ? TOUCH.runUntil : TOUCH.runAt);
    this.#ring.hidden = false;
    this.#ring.classList.toggle('run', this.running);
    this.#ring.style.transform = `translate(${touch.startX}px, ${touch.startY}px)`;
    const scale = far > 1 ? 1 / far : 1;
    this.#knob.style.transform = `translate(${dx * scale * TOUCH.stickRadius}px, ${dy * scale * TOUCH.stickRadius}px)`;
  }

  #rest(): void {
    this.stick.x = this.stick.y = this.push.x = this.push.y = 0;
    this.running = false;
    this.#ring.hidden = true;
  }
}
