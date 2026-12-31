// The map itself: the ground from our own tiles, by MapLibre, with the city stood on top of it (city.js).
import { MARK } from './game/uses.js';
import * as gl from '../lib/maplibre-gl.mjs';
import { COLOUR, ICON, KINDS } from './kinds.js';
import { SCRAWL } from './scrawl.js';
import { get, json } from './net.js';
import { LAT0, LON0, idToLL, idToM, toLL, toM } from './geo.js';
import { makeCity } from './city.js';

const INK = '#12171b', AMBER = '#f0a63a', RED = '#c9402b', PALE = '#f1ebdd', HALO = 'rgba(14,18,22,.82)', WATER = '#47616b';
const DETAIL = 14, SOLID = 14.75;        // tiles at DETAIL hold every building; from SOLID in, they stand up
const font = f => new URL(`../fonts/${f}.woff2`, import.meta.url).href;
const faces = (name, w, how = 'normal') => [{ url: font(`${name}-latin-ext-${w}-${how}`), 'unicode-range': ['U+0100-02AF', 'U+1E00-1EFF', 'U+2020-20BF'] }, { url: font(`${name}-latin-${w}-${how}`) }];

gl.addProtocol('dr', async (req, abort) => {
  const data = await get(req.url.slice(5), abort.signal);
  return { data: data || new ArrayBuffer(0) };
});

const zoomed = (...stops) => ['interpolate', ['exponential', 1.55], ['zoom'], ...stops];
const cls = (...c) => ['in', ['get', 'c'], ['literal', c]];
const metres = (m, least = .7) => ['interpolate', ['exponential', 2], ['zoom'], 11, least * .55, 13.4, Math.max(least, m * .22), 14, Math.max(least * 1.2, m * .336), 20, m * 21.52];       // as wide as it really is

// Roads: tarmac with a pavement either side
const WIDTH = { m: 14, a: 10.8, b: 9.6, c: 8, d: 5.8, p: 4, s: 3.6 }, LEAST = { m: 1.6, a: 1.3, b: 1, c: .8, d: .5, p: .4, s: .3 };
function roads(src, zooms) {
  const line = (id, c, colour, w, extra = {}) => ({ id: `${id}-${src}`, type: 'line', source: src, 'source-layer': 'road', filter: cls(c), ...zooms, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colour, 'line-width': w, ...extra } });
  const order = src === 'detail' ? ['s', 'p', 'd', 'c', 'b', 'a', 'm'] : ['d', 'c', 'b', 'a', 'm'], walk = { s: .6, p: .8, d: 3.6, c: 4.4, b: 4.8, a: 5.2, m: 2 };
  return [
    ...(src === 'detail' ? [{ id: 'path', type: 'line', source: src, 'source-layer': 'road', filter: cls('f'), minzoom: 15, paint: { 'line-color': '#aba28c', 'line-width': metres(1.5, .4), 'line-opacity': .7 } }] : []),
    ...order.map(c => line('edge-' + c, c, '#a39e92', metres(WIDTH[c] + walk[c], LEAST[c] * 1.5))),
    ...order.map(c => line('road-' + c, c, src === 'low' ? '#6b6c6d' : c === 's' || c === 'p' ? '#77756f' : '#5d5f62', metres(WIDTH[c], LEAST[c]))),
    ...(src === 'detail' ? [{ id: 'paint', type: 'line', source: src, 'source-layer': 'road', filter: cls('a', 'b', 'c'), minzoom: 16, paint: { 'line-color': '#c9c6ba', 'line-width': metres(.14, .3), 'line-dasharray': [22, 30], 'line-opacity': .55 } }] : []),
    { id: 'rail-' + src, type: 'line', source: src, 'source-layer': 'road', filter: cls('R', 'T'), ...zooms, paint: { 'line-color': '#6a625a', 'line-width': metres(3.4, .6) } },
    ...(src === 'detail' ? [{ id: 'rails', type: 'line', source: src, 'source-layer': 'road', filter: cls('R'), minzoom: 15.4, paint: { 'line-color': '#9b9790', 'line-gap-width': metres(1.35, .5), 'line-width': metres(.16, .35) } }] : [])
  ];
}

function ground(src, zooms) {
  const f = (id, c, colour) => ({ id: `${id}-${src}`, type: 'fill', source: src, 'source-layer': 'land', filter: cls(...c), ...zooms, paint: { 'fill-color': colour, 'fill-antialias': false } });
  return [
    f('yard', ['i', 'r'], '#8f8a7d'), f('grounds', ['s', 'h'], '#918e78'), f('field', ['f'], '#84874f'), f('green', ['g'], '#75824b'), f('plots', ['a'], '#777c4a'), f('graves', ['c'], '#6d7a4e'), f('wood', ['w'], '#5d6b3c'), f('pitch', ['p'], '#7f8d52'),
    { id: 'stream-' + src, type: 'line', source: src, 'source-layer': 'stream', ...zooms, paint: { 'line-color': WATER, 'line-width': metres(3, .5) } },
    { id: 'water-' + src, type: 'fill', source: src, 'source-layer': 'water', ...zooms, paint: { 'fill-color': WATER, 'fill-antialias': false } },
    { id: 'bank-' + src, type: 'line', source: src, 'source-layer': 'water', ...zooms, paint: { 'line-color': '#8b877b', 'line-width': metres(1.4, .4) } }
  ];
}

const text = (field, size, weight = '600') => ({ 'text-field': field, 'text-font': ['Condensed ' + weight], 'text-size': size, 'text-max-width': 7 });
const halo = (colour = PALE, w = 1.3) => ({ 'text-color': colour, 'text-halo-color': HALO, 'text-halo-width': w, 'text-halo-blur': .4 });
const none = ['==', ['id'], -1];

const THINGS = ['food', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning', 'eats', 'worship', 'landmark', 'station'], OTHERS = ['shop', 'office', 'industry', 'hotel', 'civic', 'farm', 'home'];
function style() {
  const low = { maxzoom: DETAIL }, high = { minzoom: DETAIL };
  return {
    version: 8,
    'font-faces': { 'Condensed 600': faces('barlow-semi-condensed', 600), 'Condensed 700': faces('barlow-semi-condensed', 700), 'Story 500': faces('newsreader', 500, 'italic') },
    sources: {
      low: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 10, maxzoom: 13, bounds: [-.515, 51.28, .338, 51.695] },
      detail: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 14, maxzoom: 14, bounds: [-.515, 51.28, .338, 51.695] },
      words: { type: 'geojson', data: empty() }, edges: { type: 'geojson', data: empty() }, pin: { type: 'geojson', data: empty() }, runs: { type: 'geojson', data: empty() }, dots: { type: 'geojson', data: empty() }, nests: { type: 'geojson', data: empty() }, bars: { type: 'geojson', data: empty() }, zone: { type: 'geojson', data: empty() }, jobs: { type: 'geojson', data: empty() }, turf: { type: 'geojson', data: empty() },
      scrawl: { type: 'geojson', data: { type: 'FeatureCollection', features: SCRAWL.map(([x, y, n]) => feat('Point', [x, y], { n })) } }
    },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': '#85836f' } },
      ...ground('low', low), ...ground('detail', high),
      ...roads('low', low),
      { id: 'blocks', type: 'fill', source: 'low', 'source-layer': 'bld', minzoom: 13, maxzoom: DETAIL, paint: { 'fill-color': '#a69b88', 'fill-antialias': false } },
      ...roads('detail', high),
      { id: 'buildings', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, paint: { 'fill-color': '#a69b88', 'fill-outline-color': '#6f6757' } },
      { id: 'mine', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-color': AMBER } },
      { id: 'turf', type: 'fill', source: 'turf', minzoom: 11.5, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .2, 'fill-antialias': false } },
      { id: 'turf-edge', type: 'line', source: 'turf', minzoom: 11.5, layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.6, 17, 4], 'line-dasharray': [2.4, 1.6], 'line-opacity': .9 } },
      { id: 'zone', type: 'line', source: 'zone', minzoom: 12, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#94784a', 'line-width': metres(5, 1.6) } },
      { id: 'runs-under', type: 'line', source: 'runs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': INK, 'line-width': 6, 'line-opacity': .45 } },
      { id: 'runs', type: 'line', source: 'runs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['==', ['get', 'alt'], 1], '#9fd6a4', '#fff3d6'], 'line-width': 2.6, 'line-dasharray': [.1, 2.1] } },
      { id: 'bars-plan-under', type: 'line', source: 'bars', filter: ['!=', ['get', 'up'], 1], minzoom: 13, layout: { 'line-cap': 'round' }, paint: { 'line-color': INK, 'line-opacity': .4, 'line-width': zoomed(13, 3.6, 15, 6, 17, 9, 19, 14) } },
      { id: 'bars-plan', type: 'line', source: 'bars', filter: ['!=', ['get', 'up'], 1], minzoom: 13, paint: { 'line-color': AMBER, 'line-width': zoomed(13, 1.6, 15, 3, 17, 5, 19, 8), 'line-dasharray': [1.4, 1] } },
      { id: 'bars-under', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 13, maxzoom: SOLID, paint: { 'line-color': INK, 'line-width': zoomed(13, 5, 15, 9) } },
      { id: 'bars', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 13, maxzoom: SOLID, paint: { 'line-color': ['case', ['<', ['get', 'hp'], .5], RED, '#d8b98a'], 'line-width': zoomed(13, 2.6, 15, 5) } },
      // The city goes in here
      { id: 'beyond', type: 'fill', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'fill-color': '#1b2126', 'fill-opacity': .8 } },
      { id: 'limit', type: 'line', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'line-color': PALE, 'line-opacity': .4, 'line-width': zoomed(10, .8, 15, 2) } },
      // Words
      { id: 'street-names', type: 'symbol', source: 'detail', 'source-layer': 'road', minzoom: 15.6, filter: ['all', ['has', 'n'], ['!', cls('a', 'b', 'c', 'm')]], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 15, 10.5, 17, 12.5, 19, 15]), 'symbol-placement': 'line', 'text-max-angle': 32, 'symbol-spacing': 420, 'text-pitch-alignment': 'map' }, paint: { ...halo('#e6e0d0', 1.2), 'text-opacity': .86 } },
      ...[['others', 17.4, OTHERS], ['things', 15.9, THINGS]].map(([id, minzoom, k]) => ({ id, type: 'symbol', source: 'detail', 'source-layer': 'poi', minzoom, filter: ['in', ['get', 'k'], ['literal', k.map(k => KINDS.indexOf(k))]],
        layout: { 'icon-image': ['concat', 'k', ['to-string', ['get', 'k']]], 'icon-size': ['interpolate', ['linear'], ['zoom'], 15.9, .62, 18, .9], 'icon-padding': 11, 'icon-anchor': 'bottom', 'text-optional': true, ...text(['step', ['zoom'], '', 17, ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 16, 10, 19, 12.5]), 'text-anchor': 'top', 'text-offset': [0, .15], 'text-padding': 6 }, paint: halo() })),
      { id: 'road-names', type: 'symbol', source: 'detail', 'source-layer': 'road', minzoom: 14.6, filter: ['all', ['has', 'n'], cls('a', 'b', 'c', 'm')], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 14, 10.5, 17, 13.5, 19, 16]), 'symbol-placement': 'line', 'text-max-angle': 32, 'symbol-spacing': 460, 'text-pitch-alignment': 'map' }, paint: halo() },
      { id: 'park-names', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'park'], minzoom: 13, layout: { ...text(['get', 'n'], 11.5), 'symbol-sort-key': ['-', 0, ['get', 'r']] }, paint: halo('#cfdca6') },
      { id: 'stations', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'station'], minzoom: 13, layout: { 'icon-image': 'halt', ...text(['get', 'n'], 11.5, '700'), 'text-anchor': 'left', 'text-offset': [.75, 0], 'text-optional': true }, paint: halo() },
      { id: 'areas-3', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area3'], minzoom: 13.2, maxzoom: 15.4, layout: { ...text(['upcase', ['get', 'n']], 10.5, '700'), 'text-letter-spacing': .1 }, paint: halo('#dcd7c9') },
      { id: 'areas-2', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area2'], minzoom: 12, maxzoom: 15.4, layout: { ...text(['upcase', ['get', 'n']], 11.5, '700'), 'text-letter-spacing': .1 }, paint: halo('#e8e3d6') },
      { id: 'areas-1', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area1'], minzoom: 9, maxzoom: 15.4, layout: { ...text(['upcase', ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 10, 10.5, 14, 15], '700'), 'text-letter-spacing': .1 }, paint: halo() },
      { id: 'scrawl', type: 'symbol', source: 'scrawl', minzoom: 12.2, maxzoom: 15.4, layout: { 'text-field': ['get', 'n'], 'text-font': ['Story 500'], 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 12, 15, 15], 'text-line-height': 1.1, 'text-max-width': 9 }, paint: halo('#f3cf9a') },
      // Every one of the dead you know about. Close to, the ones in sight are standing there to be seen
      { id: 'dots', type: 'circle', source: 'dots', minzoom: 13, paint: { 'circle-color': RED, 'circle-radius': zoomed(13, 2.2, 15, 4.2, 17, 6.5, 19, 10), 'circle-stroke-color': INK, 'circle-stroke-width': 1, 'circle-pitch-alignment': 'map', 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 16.6, ['*', .6, ['get', 'o']], 17.6, ['case', ['==', ['get', 's'], 1], 0, ['*', .6, ['get', 'o']]]], 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 16.6, ['get', 'o'], 17.6, ['case', ['==', ['get', 's'], 1], 0, ['get', 'o']]] } },
      { id: 'nests', type: 'symbol', source: 'nests', minzoom: 14.5, layout: { 'icon-image': 'skull', 'icon-size': ['interpolate', ['linear'], ['zoom'], 14.5, .5, 18, .9], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-anchor': 'bottom' } },
      { id: 'jobs', type: 'symbol', source: 'jobs', minzoom: 14.6, layout: { 'icon-image': 'room', 'icon-allow-overlap': true, 'icon-anchor': 'bottom', 'icon-offset': [0, 6], ...text(['step', ['zoom'], '', 16.4, ['get', 'n']], 13, '700'), 'text-anchor': 'top', 'text-offset': [0, -.35], 'text-max-width': 9, 'text-allow-overlap': true }, paint: halo('#ffd896', 1.5) },
      { id: 'pin', type: 'symbol', source: 'pin', layout: { 'icon-image': 'ring', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-pitch-alignment': 'map' } }
    ]
  };
}

function empty() { return { type: 'FeatureCollection', features: [] }; }
const feat = (type, coordinates, properties) => ({ type: 'Feature', geometry: { type, coordinates }, properties });

function draw(w, h, fn) {
  const r = 2, c = document.createElement('canvas'); c.width = w * r; c.height = h * r;
  const g = c.getContext('2d'); g.scale(r, r); g.lineCap = g.lineJoin = 'round'; fn(g);
  return [g.getImageData(0, 0, c.width, c.height), { pixelRatio: r }];
}

function images(map) {
  map.addImage('room', { width: 48, height: 74, data: new Uint8Array(48 * 74 * 4) });      // nothing to see: it keeps the little signs out from behind the flags
  KINDS.forEach((k, i) => map.addImage('k' + i, ...draw(26, 30, g => {
    g.beginPath(); g.moveTo(9.5, 23); g.lineTo(13, 28.5); g.lineTo(16.5, 23); g.closePath(); g.fillStyle = 'rgba(14,18,22,.86)'; g.fill(); g.beginPath(); g.arc(13, 13, 11.5, 0, 7); g.fill();
    g.translate(5.2, 5.2); g.scale(.65, .65); g.lineWidth = 2.3; g.strokeStyle = COLOUR[k]; g.stroke(new Path2D(ICON[k] || ICON.home));
  })));
  map.addImage('halt', ...draw(12, 12, g => { g.fillStyle = PALE; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(6, 6, 4, 0, 7); g.fill(); g.stroke(); }));
  map.addImage('skull', ...draw(34, 38, g => { g.fillStyle = RED; g.beginPath(); g.moveTo(13, 30); g.lineTo(17, 37); g.lineTo(21, 30); g.closePath(); g.fill(); g.beginPath(); g.arc(17, 17, 15, 0, 7); g.fill(); g.translate(6, 5.5); g.scale(.5, .5); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(14, 38); g.lineTo(14, 31); g.quadraticCurveTo(5, 27, 6, 17); g.quadraticCurveTo(8, 5, 22, 5); g.quadraticCurveTo(36, 5, 38, 17); g.quadraticCurveTo(39, 27, 30, 31); g.lineTo(30, 38); g.closePath(); g.fill(); g.fillStyle = RED; for (const x of [15.5, 28.5]) { g.beginPath(); g.arc(x, 19, 4.6, 0, 7); g.fill(); } g.fillRect(20.6, 25, 2.8, 4); }));
  map.addImage('ring', ...draw(64, 64, g => { g.strokeStyle = AMBER; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.stroke(); }));
}

async function words(map) {
  const w = await json('labels'), f = [], e = [];
  for (const [n, r, x, y] of w.areas) f.push(feat('Point', toLL(x, y), { t: 'area' + r, n }));
  for (const [n, x, y] of w.stations) f.push(feat('Point', toLL(x, y), { t: 'station', n }));
  for (const [n, x, y, r] of w.parks) f.push(feat('Point', toLL(x, y), { t: 'park', n, r }));
  for (const [n, ring] of w.boroughs) e.push(feat('LineString', ring.map(c => toLL(...c)), { t: 'borough', n }));
  const far = [[-4, 49], [4, 49], [4, 54], [-4, 54], [-4, 49]];
  e.push(feat('Polygon', [far, w.outline.map(c => toLL(...c))], { t: 'beyond' }));
  map.getSource('words').setData({ type: 'FeatureCollection', features: f });
  map.getSource('edges').setData({ type: 'FeatureCollection', features: e });
}

// What a building's been given over to
export const JOBS = { ...MARK, none: 'M4 12l8-7 8 7M6 11v8h12v-8', beds: 'M3 6v13M3 15h18v4M21 15v-2a3 3 0 0 0-3-3H9v5M5 11h2', kitchen: 'M5 10h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM3 10h18M9 3c-1 2 1 2 0 4M14 3c-1 2 1 2 0 4', infirmary: ICON.medicine, workshop: ICON.tools, water: ICON.water, lookout: 'M2 12c5-7 15-7 20 0-5 7-15 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', armoury: ICON.ammo };

// The camera leans over as you come in: flat for finding places, low enough close up to see the fronts of things
const LEAN = 50, lean = z => { const t = Math.max(0, Math.min(1, (z - 13.6) / 2.2)); return LEAN * t * t * (3 - 2 * t); };

export function makeMap(el, view, on) {
  const map = new gl.Map({
    container: el, style: style(), center: view.at, zoom: view.zoom, bearing: view.turn || 0, pitch: lean(view.zoom), minZoom: 9.2, maxZoom: 19, maxBounds: [[LON0 - .35, LAT0 - .2], [.7, 51.92]],
    attributionControl: false, pitchWithRotate: false, touchPitch: false, maxPitch: LEAN, fadeDuration: 120, transformCameraUpdate: ({ zoom }) => ({ pitch: lean(zoom) }),
    pixelRatio: Math.min(devicePixelRatio || 1, 2), localIdeographFontFamily: false, canvasContextAttributes: { antialias: false }
  });
  images(map); const bars = []; let near = null;
  const city = makeCity(map, { kinds: KINDS.map(k => COLOUR[k]) });
  map.once('style.load', () => { map.addLayer(city.layer, 'beyond'); map.addLayer(city.veiled); });
  map.once('load', () => { words(map).catch(() => {}); });
  map.on('error', e => { if (e.error?.name !== 'AbortError') on.error?.(e.error); });

  const away = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y); };
  map.on('click', e => {
    if (on.tap?.(e.lngLat)) return;
    if (map.getZoom() >= DETAIL) { let bar = null, least = 15; for (const b of bars) { const d = away(e.point, map.project(b.a), map.project(b.b)); if (d < least) { least = d; bar = b; } } if (bar && on.bar?.(bar.p.id)) return; }
    if (map.getZoom() < DETAIL) return on.far?.(e.lngLat);
    const r = 9, p = e.point, flat = q => map.queryRenderedFeatures(q, { layers: ['buildings'] })[0]; let id = null;      // a fingertip's leeway
    if (city.on && map.getZoom() >= SOLID) { for (const [x, y] of [[0, 0], [0, -r], [0, r], [-r, 0], [r, 0]]) if ((id = city.pick(p.x + x, p.y + y))) break; const [x, y] = id ? idToM(id) : toM(e.lngLat.lng, e.lngLat.lat); if (!city.clear(x, y)) return on.dark?.(e.lngLat); if (id) return it.find(id).then(f => f && on.building(id, f)); return on.ground?.(e.lngLat); }
    const f = flat(p) || flat([[p.x - r, p.y - r], [p.x + r, p.y + r]]); f ? on.building(f.id, f.properties) : on.ground?.(e.lngLat);
  });

  // Shrink what's inside a mark, never the mark itself: its place on the screen is part of its transform, and shrinks with it
  const far = () => { const z = map.getZoom(); el.classList.toggle('far', z < 14.6); el.classList.toggle('mid', z < 15.9); }; map.on('zoom', far); far();
  // Who's whose, all in one go. The later ones win
  const own = { done: [], nest: [], held: [], base: null, pick: null }; const flags = new Map();
  const mark = () => { const m = new Map(); for (const id of own.done) m.set(id, 3); for (const id of own.nest) m.set(id, 4); for (const id of own.held) m.set(id, 2); if (own.base != null) m.set(own.base, 1); if (own.pick != null && own.pick !== own.base) m.set(own.pick, 5); city.marks(m); if (map.getLayer('mine')) map.setFilter('mine', ['in', ['id'], ['literal', [...own.held, own.base].filter(v => v != null)]]); };
  const data = (id, f) => map.getSource(id)?.setData({ type: 'FeatureCollection', features: f });
  // The faces keep over their owners' heads and side by side. People out together move as one row, always in the same order, so nobody's face hops past anybody else's
  const pins = new Map(), slid = new Map(); let then = 0;
  function settle() {
    if (!pins.size) return; const now = performance.now(), dt = Math.min(200, now - then) / 1000, e = Math.exp(-13 * dt); then = now; const px = 512 * 2 ** map.getZoom() / (40075017 * Math.cos(map.getCenter().lat * Math.PI / 180)), up = px * Math.sin(map.getPitch() * Math.PI / 180), rows = new Map();
    for (const p of pins.values()) { const at = map.project(p.q.at), key = p.q.run ? 'r' + p.q.run : p.q.id; let r = rows.get(key); if (!r) rows.set(key, r = { key, all: [], x: 0, y: 0, o: 0 }); r.all.push(p); r.x += at.x; r.y += at.y - ((p.q.z || 0) + (p.q.out ? 1.85 * city.big() : 0)) * up - 3; }
    const q = [...rows.values()]; for (const r of q) { r.x /= r.all.length; r.y /= r.all.length; r.w = r.all.length * 28; [r.was, r.v] = slid.get(r.key) || [0, 0]; } for (const [id, f] of flags) if (f.home) { const at = map.project(idToLL(id)); q.push({ x: at.x, y: at.y - 26, o: 0, w: 40, was: 0, fixed: true }); }
    q.sort((a, b) => a.x + a.was * .7 - b.x - b.was * .7 || String(a.key).localeCompare(String(b.key)));
    for (let n = 0; n < 8; n++) for (let i = 1; i < q.length; i++) for (let j = 0; j < i; j++) { const a = q[j], b = q[i], d = b.x + b.o - a.x - a.o, w = (a.w + b.w) / 2; if (Math.abs(a.y - b.y) < (a.fixed || b.fixed ? 34 : 24) && d < w) { const m = a.fixed ? 1 : b.fixed ? 0 : .5; b.o += (w - d) * m; a.o -= (w - d) * (1 - m); } }
    slid.clear(); for (const r of q) if (r.key !== undefined) { const fresh = !r.all.some(p => p.w), x = r.was - r.o, t = (r.v + 13 * x) * dt, o = fresh ? r.o : r.o + (x + t) * e; slid.set(r.key, [o, fresh ? 0 : (r.v - 13 * t) * e]);      // they start moving aside gently as well as stopping gently
       r.all.forEach((p, i) => { p.w = 1; p.el.style.transform = `translate(-50%, -100%) translate(${(r.x + o + (i - (r.all.length - 1) / 2) * 28).toFixed(2)}px, ${r.y.toFixed(2)}px)`; }); }
  }
  map.on('move', settle);
  const it = {
    map, DETAIL, city,
    pick(id) { own.pick = id ?? null; mark(); },
    base(id) {
      own.base = id ?? null; mark(); if (id == null) { for (const f of flags.values()) f.m.remove(); flags.clear(); return; } if (!flags.has(id)) it.held([{ id, home: true, job: 'home', name: '', who: [] }]);
    },
    pin(at) { data('pin', at ? [feat('Point', at, {})] : []); },
    runs(lines) { data('runs', lines); },
    dots(list) { data('dots', list.map(([at, s, o]) => feat('Point', at, { s, o }))); },
    marks(done, nest) { own.done = done; own.nest = nest; mark(); data('nests', nest.map(id => feat('Point', idToLL(id), {}))); },
    zone(ways) { data('zone', ways.map(p => feat('LineString', p, {}))); },      // the ground inside
    bars(list) { bars.splice(0, bars.length, ...list); data('bars', list.map(b => feat('LineString', [b.a, b.b], b.p))); },
    held(list) {                                       // a flag on everywhere that's yours: what it's for, how far along that is, and who's in
      own.held = list.filter(b => !b.home).map(b => b.id); mark(); data('jobs', list.map(b => feat('Point', idToLL(b.id), { n: b.home || b.job === 'none' ? '' : b.name }))); const here = new Set(list.map(b => b.id)); for (const [id, f] of flags) if (!here.has(id)) { f.m.remove(); flags.delete(id); }
      for (const b of list) {
        let f = flags.get(b.id); if (!f) { const el = document.createElement('button'); el.addEventListener('click', e => { e.stopPropagation(); if (f.home) on.flag(); else it.find(b.id).then(q => q && on.building(b.id, q)); }); f = { el, k: '', m: new gl.Marker({ element: el, anchor: 'bottom', offset: [0, -14] }).setLngLat(idToLL(b.id)).addTo(map) }; flags.set(b.id, f); }
        f.home = b.home; const k = [b.home, b.job, b.made, b.faces].join('|'); if (k === f.k) continue; f.k = k; f.el.className = `flag${b.home ? ' home' : b.job === 'none' ? ' empty' : ''}`; f.el.style.setProperty('--done', `${Math.round((b.made ?? 1) * 100)}%`); f.el.setAttribute('aria-label', b.home ? 'Your base' : `Yours. ${b.name}`);
        f.el.innerHTML = `<span class="what"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b.home ? 'M4 11.500 12 5l8 6.500V20H4z' : ICON[b.job] || ICON.home}"/></svg></span>${b.faces ? `<span class="ins">${b.faces}</span>` : ''}`;
      }
    },
    others(list, tap) {                               // other people: the ground they hold, and whoever's in charge of it
      const all = it._o ||= new Map(), here = new Set(list.map(q => q.id)); data('turf', list.map(q => feat('Polygon', [q.edge], { c: q.colour })));
      for (const [id, m] of all) if (!here.has(id)) { m.m.remove(); all.delete(id); }
      for (const q of list) { let m = all.get(q.id); if (!m) { const el = document.createElement('button'); el.addEventListener('click', e => { e.stopPropagation(); m.tap(q.id); }); all.set(q.id, m = { el, k: '', m: new gl.Marker({ element: el, anchor: 'bottom', offset: [0, -14] }).setLngLat(q.at).addTo(map) }); } m.tap = tap; const k = q.cls + q.html + q.name; if (k !== m.k) { m.k = k; m.el.className = `camp ${q.cls}`; m.el.style.setProperty('--c', q.colour); m.el.innerHTML = q.html; m.el.setAttribute('aria-label', q.name); } }
    },
    people(list, tap) {                               // a face over everybody who's out
      const here = new Set(); for (const q of list) { here.add(q.id); let p = pins.get(q.id); if (!p) { const el = document.createElement('button'); el.addEventListener('click', e => { e.stopPropagation(); p.tap(p.q); }); pins.set(q.id, p = { el, k: '', o: 0, w: 0 }); map.getCanvasContainer().append(el); } p.q = q; p.tap = tap; const k = q.cls + q.html; if (k !== p.k) { p.k = k; p.el.className = 'pin ' + q.cls; p.el.innerHTML = q.html; p.el.setAttribute('aria-label', q.name); } }
      for (const [id, p] of pins) if (!here.has(id)) { p.el.remove(); pins.delete(id); } settle();
    },
    mob(tap) {                                        // some of them. The figures are in the city; this is what you tap, and the word on ones out of sight
      const el = document.createElement('button'), m = new gl.Marker({ element: el, anchor: 'center', subpixelPositioning: true }); el.className = 'mob'; el.addEventListener('click', e => { e.stopPropagation(); tap(); }); let was = '', as = '', on = false, way = null, faint = 1; el.innerHTML = '<i class="to" hidden></i><span class="herd"></span>'; const [to, herd] = el.children, face_ = () => { to.hidden = way === null; if (way !== null) to.style.rotate = `${Math.round(way - map.getBearing())}deg`; }; map.on('rotate', face_);
      return { move(at, n, how, name, html, seen = 1, dir = null) { m.setLngLat(at); if (!on) { on = true; m.addTo(map); } if (html !== was) { was = html; herd.innerHTML = html; } if (Math.abs(seen - faint) > .02) { faint = seen; herd.style.opacity = seen.toFixed(2); } if (dir !== way) { way = dir; face_(); } if (how !== as) { for (const c of as.split(' ')) if (c) el.classList.remove(c); for (const c of how.split(' ')) if (c) el.classList.add(c); as = how; } const w = Math.round(34 + Math.min(n, 40) * .9); if (el._w !== w) { el._w = w; el.style.setProperty('--w', w + 'px'); } if (el._n !== name) { el._n = name; el.setAttribute('aria-label', name); } }, remove() { map.off('rotate', face_); m.remove(); } };
    },
    target(at, html, tap) {                           // somewhere worth going
      it._t?.remove(); it._t = null; if (!at) return; const el = document.createElement('button'); el.className = 'target'; el.innerHTML = `<i></i><span>${html}</span>`; el.addEventListener('click', e => { e.stopPropagation(); tap(); }); it._t = new gl.Marker({ element: el, anchor: 'bottom' }).setLngLat(at).addTo(map); el.setAttribute('aria-label', 'Go there');
    },
    badges(list, tap) {                               // how far along each barricade is
      const all = it._b ||= new Map(), here = new Set(); for (const b of list) { here.add(b.id); let m = all.get(b.id); if (m && !!m.post !== !!b.post) { m.m.remove(); all.delete(b.id); m = null; } if (!m) { const el = document.createElement('button'); el.addEventListener('click', e => { e.stopPropagation(); m.tap(b.id); }); m = { el, m: new gl.Marker({ element: el, anchor: b.post ? 'bottom' : 'center' }), post: b.post, k: '' }; all.set(b.id, m); m.m.setLngLat(b.at).addTo(map); } m.tap = tap; if (m.k !== b.html + b.cls) { m.k = b.html + b.cls; m.el.className = 'bdg ' + b.cls; m.el.innerHTML = b.html; m.el.setAttribute('aria-label', b.name); } }
      for (const [id, m] of all) if (!here.has(id)) { m.m.remove(); all.delete(id); }
    },
    say(at, text, ms = 4600) {                        // something overheard
      const el = document.createElement('div'), m = new gl.Marker({ element: el, anchor: 'bottom-left', offset: [4, -20] }).setLngLat(at).addTo(map); el.className = 'chatter'; el.textContent = text; setTimeout(() => m.remove(), ms);
    },
    ripple(at, size) { const el = document.createElement('div'), m = new gl.Marker({ element: el }).setLngLat(at).addTo(map); el.className = 'ripple'; el.innerHTML = '<i></i><i></i>'; el.style.setProperty('--w', Math.round(size) + 'px'); setTimeout(() => m.remove(), 2200); },
    danger(p) {                                       // the red wash
      if (map.getLayer('danger')) { map.removeLayer('danger'); map.removeSource('danger'); }
      if (p) { map.addSource('danger', { type: 'image', ...p }); map.addLayer({ id: 'danger', type: 'raster', source: 'danger', paint: { 'raster-fade-duration': 0, 'raster-opacity': .7 } }, map.getLayer('city') ? 'city' : 'beyond'); }
    },
    light(kinds) {                                    // the key: show one sort, fade the rest
      const i = kinds ? kinds.map(k => KINDS.indexOf(k)) : null; city.kinds(i);
      map.setPaintProperty('buildings', 'fill-color', i ? ['match', ['get', 'k'], i, COLOUR[kinds[0]], '#8d8677'] : '#a69b88');
      for (const id of ['things', 'others']) for (const p of ['icon-opacity', 'text-opacity']) map.setPaintProperty(id, p, i ? ['case', ['in', ['get', 'k'], ['literal', i]], 1, .12] : 1);
    },
    async find(id) {                                  // the details of a building, once its tile has arrived
      const look = () => map.querySourceFeatures('detail', { sourceLayer: 'bld', filter: ['==', ['id'], id] })[0];
      for (let i = 0; i < 60; i++) { const f = map.getZoom() >= DETAIL && look(); if (f) return f.properties; await new Promise(r => setTimeout(r, 120)); }
      return null;
    }
  };
  return it;
}
