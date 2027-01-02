import './canvas';
import { describe, expect, it } from 'vitest';
import { CATALOGUE, TYPE_KEYS, typeOf } from '../src/items/catalogue';
import { NO_PADS, type Bleep, type Cartridge, type Go, type Pads } from '../src/games/kit';
import { GAMES, Machine, makePen } from '../src/games/machine';
import { makeRng } from '../src/rng';

const TICK = 1 / 60;
/** Plays until it's over, or for so many seconds. `thumbs` decides what to hold down. */
function play(game: Cartridge, seed: number, thumbs: (go: Go, time: number) => Partial<Pads>, seconds = 240): { go: Go; time: number; heard: Set<Bleep> } {
  const heard = new Set<Bleep>();
  const go = game.make(makeRng(seed), (bleep) => heard.add(bleep));
  let was = { left: false, right: false, fire: false };
  let time = 0;
  for (; time < seconds && !go.over; time += TICK) {
    const { left = false, right = false, fire = false } = thumbs(go, time);
    go.step(TICK, { left, right, fire, pressed: fire && !was.fire, goLeft: left && !was.left, goRight: right && !was.right });
    was = { left, right, fire };
    expect(Number.isFinite(go.score)).toBe(true);
  }
  return { go, time, heard };
}

describe('the games', () => {
  it('has one in every machine that says it has', () => {
    for (const key of TYPE_KEYS) {
      const { works, variations } = typeOf(key);
      if (!works?.games) continue;
      expect(works.games).toHaveLength(variations.length);
      for (const name of works.games) expect(GAMES[name], name).toBeDefined();
    }
  });

  it('calls each by the name on its label', () => {
    for (const key of ['arcade', 'pinball', 'cartridge'] as const) {
      const { works, variations } = CATALOGUE[key];
      works.games.forEach((name, i) => {
        const variation = variations[i] as { name?: string; detail?: string };
        expect([variation.name, variation.detail]).toContain(GAMES[name]!.title);
        if (key === 'cartridge') expect(variation.detail).toBe(GAMES[name]!.genre);
      });
    }
  });

  for (const [name, game] of Object.entries(GAMES)) {
    describe(name, () => {
      it('gives you a moment before anything goes wrong, and can be lost', () => {
        for (let seed = 1; seed < 4; seed++) {
          expect(play(game, seed, () => NO_PADS, 1.2).go.over).toBe(false);
          const rng = makeRng(seed * 31);
          let held = {};
          let next = 0;
          const clumsy = (_: Go, time: number) => {
            if (time < next) return held;
            next = time + 0.15 + rng() * 0.5;
            return (held = { left: rng() < 0.3, right: rng() < 0.3, fire: rng() < 0.45 });
          };
          expect(play(game, seed, clumsy, 900).go.over).toBe(true);
        }
      });

      it('can be drawn at any moment', () => {
        const pen = makePen(game);
        for (let time = 0; time < 9; time += 0.37) game.card(pen, time);
        const rng = makeRng(4);
        play(game, 3, (go, time) => {
          if (Math.round(time / TICK) % 17 === 0) go.draw(pen);
          return { left: rng() < 0.3, right: rng() < 0.3, fire: rng() < 0.4 };
        }, 40);
      });

      it('is the same game for the same start', () => {
        const thumbs = (_: Go, time: number) => ({ fire: Math.floor(time * 2) % 3 === 0, left: Math.floor(time) % 4 === 1, right: Math.floor(time) % 4 === 3 });
        expect(play(game, 9, thumbs, 60).go.score).toBe(play(game, 9, thumbs, 60).go.score);
      });
    });
  }
});

describe('Moon Post', () => {
  it('can be flown by someone who takes care', () => {
    for (let seed = 1; seed < 5; seed++) {
      const { go } = play(GAMES.moonpost!, seed, (go) => {
        const { x, y, vx, vy, to } = (go as Go & { flight: { x: number; y: number; vx: number; vy: number; to: { x: number; y: number } } }).flight;
        const off = to.x - x;
        const near = Math.abs(off) < 7;
        const across = Math.max(Math.min(off * 0.5, 22), -22);
        // Up over whatever's in between, and then down gently.
        const down = near ? Math.min(Math.max((to.y - y) * 0.45, 7), 22) : (60 - y) * 0.5;
        return { right: across - vx > 2, left: across - vx < -2, fire: vy > down };
      }, 90);
      expect(go.score, `seed ${seed}`).toBeGreaterThan(200);
    }
  });
});

describe('pinball', () => {
  type Table = Go & { balls: readonly { x: number; y: number; vx: number; vy: number }[] };
  /** Holds the spring for a while, and hits whatever comes near. */
  const player = (go: Go, time: number) => {
    const { balls } = go as Table;
    const near = (from: number, to: number) => balls.some(({ x, y, vy }) => x > from && x < to && y > 214 && y < 232 && vy > -20);
    return { fire: time % 2 < 1.1, left: near(42, 60), right: near(57, 75) };
  };
  for (const name of ['gullrock', 'nightschool'] as const) {
    it(`never loses a ball through a wall, and can be kept going, on ${name}`, () => {
      const scores = Array.from({ length: 8 }, (_, seed) => {
        let out = 0;
        const { go, time } = play(GAMES[name]!, seed + 1, (each, now) => {
          for (const { x, y } of (each as Table).balls) if (x < 3 || x > 125 || y < 15 || !Number.isFinite(x + y)) out++;
          return player(each, now);
        }, 900);
        expect(out).toBe(0);
        return { score: go.score, time };
      });
      const middle = scores.map(({ score }) => score).sort((a, b) => a - b)[4]!;
      const long = scores.map(({ time }) => time).sort((a, b) => a - b)[4]!;
      expect(middle, JSON.stringify(scores)).toBeGreaterThan(8000);
      expect(long, JSON.stringify(scores)).toBeGreaterThan(45);
      expect(long, JSON.stringify(scores)).toBeLessThan(600);
    }, 60000);
  }
});

describe('Tideline', () => {
  it('pays anyone who watches the water', () => {
    for (let seed = 1; seed < 5; seed++) {
      const { go } = play(GAMES.tideline!, seed, (go) => {
        const { x, edge, warned, full, next } = (go as Go & { where: { x: number; edge: number; warned: boolean; full: number; next: number[] } }).where;
        const safe = next.filter((at) => at < edge - 44).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
        if (edge - x < 20 || (warned && edge - x < 46) || full >= 5 || safe === undefined) return { left: true };
        if (Math.abs(safe - x) < 3) return { fire: true };
        return safe > x ? { right: true } : { left: true };
      }, 150);
      expect(go.score, `seed ${seed}`).toBeGreaterThan(400);
    }
  });
});

describe('Attic', () => {
  it('can be kept tidy', () => {
    for (let seed = 1; seed < 5; seed++) {
      let was = false;
      const { go, time } = play(GAMES.attic!, seed, (go) => {
        const { tops, x, wide, high, ready } = (go as Go & { room: { tops: number[]; x: number; wide: number; high: number; ready: boolean } }).room;
        was = !was;
        if (!ready || !was) return {};
        const costs = Array.from({ length: 10 - wide }, (_, at) => {
          const under = tops.slice(at, at + wide);
          const top = Math.max(...under);
          return { at, cost: under.reduce((sum, each) => sum + (top - each) * 3, 0) + (top + high) * 2 };
        }).sort((a, b) => a.cost - b.cost);
        const to = costs[0]!.at;
        return to === x ? { fire: true } : to > x ? { right: true } : { left: true };
      }, 240);
      expect(go.score, `seed ${seed} ${time}`).toBeGreaterThan(300);
    }
  });
});

describe('a machine', () => {
  const press = { left: false, right: false, fire: true };
  it('shows its title until a button is pressed, then remembers the best', () => {
    const machine = new Machine(GAMES.steeple!, makePen(GAMES.steeple!), () => {}, 0);
    for (let i = 0; i < 300; i++) machine.step(TICK);
    expect(machine.playing).toBe(false);
    machine.step(TICK, press);
    expect(machine.playing).toBe(true);
    let beaten = false;
    for (let i = 0; i < 60 * 300 && machine.playing; i++) beaten = machine.step(TICK, { ...press, fire: i % 70 < 5 }) || beaten;
    expect(machine.playing).toBe(false);
    if (machine.score) expect(beaten).toBe(true);
    expect(machine.best).toBe(machine.score);
    // The press that ended it doesn't start another.
    machine.step(TICK, press);
    expect(machine.playing).toBe(false);
    for (let i = 0; i < 90; i++) machine.step(TICK);
    machine.step(TICK, press);
    expect(machine.playing).toBe(true);
  });

  it('starts with a push either way where there’s no button', () => {
    const machine = new Machine(GAMES.eel!, makePen(GAMES.eel!), () => {});
    machine.step(TICK, { left: true, right: false, fire: false });
    expect(machine.playing).toBe(true);
  });

  it('never runs away with itself after a hold-up', () => {
    const machine = new Machine(GAMES.bramble!, makePen(GAMES.bramble!), () => {});
    machine.step(TICK, press);
    machine.step(5, press);
    expect(machine.playing).toBe(true);
  });
});
