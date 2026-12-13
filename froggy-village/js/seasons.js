// The year: four seasons of five days each, and the weather each day brings.
// Nothing here draws or touches the page.
import { makeRng } from './rng.js';
import { DAY, dayFrac } from './town.js';

export const SEASON_DAYS = 5;
export const YEAR_DAYS = 20;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

// flies / herbs: how fast farms and herb gardens produce.  work: how fast any work goes.
// lay: whether couples lay eggs.  arrive: the chance each dawn of a newcomer.
// dry: how fast frogs' skin dries.  hunger: how fast they get hungry (in winter they are sluggish).
// rough: the chance a night out of doors brings on the sniffles.
export const SEASON = {
  spring: { name: 'Spring', flies: 1, herbs: 1.3, work: 1, lay: true, arrive: 0.35, dry: 1, hunger: 1, rough: 0.05 },
  summer: { name: 'Summer', flies: 1.3, herbs: 1, work: 1, lay: true, arrive: 0.12, dry: 1.2, hunger: 1, rough: 0.02 },
  autumn: { name: 'Autumn', flies: 0.7, herbs: 0.7, work: 1, lay: false, arrive: 0.06, dry: 0.9, hunger: 1, rough: 0.16 },
  winter: { name: 'Winter', flies: 0, herbs: 0, work: 0.75, lay: false, arrive: 0, dry: 0.25, hunger: 0.6, rough: 0.5 },
};

export const WEATHER = {
  clear: { name: 'Fine' },
  rain: { name: 'Rain' },
  storm: { name: 'Storm' },
  fog: { name: 'Fog' },
  heat: { name: 'Heatwave' },
  drought: { name: 'Drought' },
  snow: { name: 'Snow' },
};

export const seasonOf = (day) => SEASONS[Math.floor(((day - 1) % YEAR_DAYS) / SEASON_DAYS)];
export const season = (town) => SEASON[seasonOf(town.day)];
export const yearOf = (day) => Math.floor((day - 1) / YEAR_DAYS) + 1;
export const dayOfSeason = (day) => ((day - 1) % SEASON_DAYS) + 1;
export const isWinter = (town) => seasonOf(town.day) === 'winter';
// How many dawns until winter sets in (0 in winter itself).
export const daysToWinter = (day) => { const d = (day - 1) % YEAR_DAYS; return d >= 15 ? 0 : 15 - d; };

// What the sky is doing this moment. A drought lasts whole days; the rest come and go.
export function weatherNow(town) {
  const w = town.weather;
  if (!w) return 'clear';
  const f = dayFrac(town);
  return f >= w.from && f < w.to ? w.kind : (town.dry > 0 ? 'drought' : 'clear');
}
export const raining = (town) => { const w = weatherNow(town); return w === 'rain' || w === 'storm'; };
export const snowing = (town) => weatherNow(town) === 'snow';
export const inDrought = (town) => (town.dry || 0) > 0;

// Chosen at each dawn, from a stream of chance of its own (so the same town always
// gets the same weather, and nothing else shifts).
export function rollWeather(seed, town) {
  const rng = makeRng((Math.imul(seed, 7919) + Math.imul(town.day, 104729) + 0x51ed27) >>> 0 || 1);
  rng(); rng();
  const s = seasonOf(town.day);
  const span = (kind, from, len) => ({ kind, from, to: Math.min(1, from + len) });
  if (town.dry > 0) town.dry--;
  // The first two days are always fine, while the player finds their feet.
  if (town.day <= 2) return { kind: 'clear', from: 0, to: 0 };
  const r = rng();
  if (s === 'spring') {
    if (r < 0.4) return span('rain', rng.range(0.05, 0.5), rng.range(0.2, 0.45));
    if (r < 0.47) return span('storm', rng.range(0.25, 0.55), rng.range(0.14, 0.22));
    if (r < 0.55) return span('fog', 0, rng.range(0.18, 0.3));
  } else if (s === 'summer') {
    if (town.dry > 0) return { kind: 'drought', from: 0, to: 1 };
    // A drought sets in for two or three days, but never runs on into autumn.
    const left = SEASON_DAYS - dayOfSeason(town.day);
    if (r < 0.1 && left >= 1 && dayOfSeason(town.day) > 1) {
      town.dry = Math.min(left + 1, rng.chance(0.5) ? 2 : 3);
      return { kind: 'drought', from: 0, to: 1 };
    }
    if (r < 0.24) return span('heat', 0.12, 0.6);
    if (r < 0.36) return span('rain', rng.range(0.05, 0.5), rng.range(0.15, 0.3));
    if (r < 0.44) return span('storm', rng.range(0.3, 0.55), rng.range(0.14, 0.22));
  } else if (s === 'autumn') {
    if (r < 0.25) return span('rain', rng.range(0.05, 0.45), rng.range(0.2, 0.45));
    if (r < 0.43) return span('fog', 0, rng.range(0.2, 0.35));
    if (r < 0.53) return span('storm', rng.range(0.25, 0.5), rng.range(0.15, 0.25));
  } else {
    town.dry = 0;
    if (r < 0.5) return span('snow', rng.range(0, 0.45), rng.range(0.3, 0.6));
    if (r < 0.58) return span('fog', 0, rng.range(0.2, 0.3));
  }
  return { kind: 'clear', from: 0, to: 0 };
}

// Seconds of weather left today, for anything that wants to know.
export const weatherLeft = (town) => (town.weather && weatherNow(town) === town.weather.kind ? (town.weather.to - dayFrac(town)) * DAY : 0);
