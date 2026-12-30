// The map itself: a paper street atlas, drawn by MapLibre from our own tiles.
import * as gl from '../lib/maplibre-gl.mjs';
import { COLOUR, ICON, KINDS } from './kinds.js';
import { SCRAWL } from './scrawl.js';
import { face } from './game/face.js';
import { mob } from './game/mob.js';
import { get, json } from './net.js';
import { LAT0, LON0, TOP, idToLL, mapRef, toLL } from './geo.js';

const INK = '#191f24', PAPER = '#eadcb8', PEN = '#c4281c', HALO = '#f8efd8', WATER = '#7fa9b0';
const DETAIL = 14;                       // tiles at this zoom hold every building
const font = f => new URL(`../fonts/${f}.woff2`, import.meta.url).href;
const faces = (name, w) => [{ url: font(`${name}-latin-ext-${w}-normal`), 'unicode-range': ['U+0100-02AF', 'U+1E00-1EFF', 'U+2020-20BF'] }, { url: font(`${name}-latin-${w}-normal`) }];

gl.addProtocol('dr', async (req, abort) => {
  const data = await get(req.url.slice(5), abort.signal);
  return { data: data || new ArrayBuffer(0) };
});

const byKind = (of, other) => ['match', ['get', 'k'], ...KINDS.flatMap((k, i) => [i, of(k)]), other];
const zoomed = (...stops) => ['interpolate', ['exponential', 1.55], ['zoom'], ...stops];
const cls = (...c) => ['in', ['get', 'c'], ['literal', c]];

// Road widths by zoom. Casing is the grey edge that makes a road read as a road.
const WIDTH = { m: [10, 1.4, 14, 6, 17, 26], a: [10, .9, 14, 5, 17, 24], b: [11, .7, 14, 4.2, 17, 20], c: [12, .7, 14, 3.4, 17, 17], d: [13, .6, 14, 2.2, 17, 13], p: [13, .5, 14, 2, 17, 11], s: [14, .7, 17, 6] };
const grow = (w, by) => w.map((v, i) => i % 2 ? v + by : v);

function roads(src, zooms) {
  const line = (id, c, colour, by = 0, extra = {}) => ({
    id: `${id}-${src}`, type: 'line', source: src, 'source-layer': 'road', filter: cls(c), ...zooms,
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colour, 'line-width': zoomed(...grow(WIDTH[c], by)), ...extra }
  });
  const order = src === 'detail' ? ['s', 'p', 'd', 'c', 'b', 'a', 'm'] : ['d', 'c', 'b', 'a', 'm'];
  const edge = { s: '#c2ab7c', p: '#c2ab7c', d: '#a98f5e', c: '#8f7747', b: '#8a6a26', a: '#7a4a14', m: '#22344a' };
  const fill = { s: '#f4e9cd', p: '#f4e9cd', d: '#fdf6e3', c: '#fdf6e3', b: '#f2cf74', a: '#e5a53a', m: '#5f82a3' };
  return [
    ...(src === 'detail' ? [{
      id: 'path', type: 'line', source: src, 'source-layer': 'road', filter: cls('f'), minzoom: 15,
      paint: { 'line-color': '#94804f', 'line-width': 1.1, 'line-dasharray': [2, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.6, .8] }
    }] : []),
    ...order.map(c => line('edge-' + c, c, edge[c], 1.6)),
    ...order.map(c => line('road-' + c, c, fill[c])),
    { id: 'rail-' + src, type: 'line', source: src, 'source-layer': 'road', filter: cls('R', 'T'), ...zooms, paint: { 'line-color': '#7a766c', 'line-width': zoomed(11, .6, 14, 1.2, 17, 2) } },
    { id: 'sleepers-' + src, type: 'line', source: src, 'source-layer': 'road', filter: cls('R'), ...zooms, minzoom: 14, paint: { 'line-color': '#7a766c', 'line-width': zoomed(14, 3, 17, 7), 'line-dasharray': [.25, 1.6] } }
  ];
}

function ground(src, zooms) {
  const f = (id, c, colour, more = {}) => ({ id: `${id}-${src}`, type: 'fill', source: src, 'source-layer': 'land', filter: cls(...c), ...zooms, paint: { 'fill-color': colour, 'fill-antialias': false, ...more } });
  return [
    f('yard', ['i', 'r'], '#d6c59d'), f('grounds', ['s', 'h'], '#e3cf98'), f('field', ['f'], '#d3c680'), f('green', ['g'], '#aab86c'), f('plots', ['a'], '#b9b75f'),
    f('graves', ['c'], '#9aac72'), f('wood', ['w'], '#8ba25c'), f('pitch', ['p'], '#97ad5e'),
    ...(src === 'detail' ? [['tufts', ['g', 'f']], ['trees', ['w']], ['stones', ['c']], ['rows', ['a']]].map(([p, c]) => f('p-' + p, c, '#000', { 'fill-pattern': p })) : []),
    { id: 'stream-' + src, type: 'line', source: src, 'source-layer': 'stream', ...zooms, paint: { 'line-color': WATER, 'line-width': zoomed(12, .8, 17, 5) } },
    { id: 'water-' + src, type: 'fill', source: src, 'source-layer': 'water', ...zooms, paint: { 'fill-color': WATER, 'fill-antialias': false } },
    { id: 'waves-' + src, type: 'fill', source: src, 'source-layer': 'water', ...zooms, paint: { 'fill-pattern': 'waves' } },
    { id: 'bank-' + src, type: 'line', source: src, 'source-layer': 'water', ...zooms, paint: { 'line-color': '#2f5a68', 'line-width': zoomed(11, .5, 15, 1.4, 18, 2.6) } }
  ];
}

const text = (field, size, weight = '600') => ({ 'text-field': field, 'text-font': ['Condensed ' + weight], 'text-size': size, 'text-max-width': 7 });
const halo = (colour, w = 1.4) => ({ 'text-color': colour, 'text-halo-color': HALO, 'text-halo-width': w });
const none = ['==', ['id'], -1];

const THINGS = ['food', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning', 'eats', 'worship', 'landmark', 'station'], OTHERS = ['shop', 'office', 'industry', 'hotel', 'civic', 'farm', 'home'];
function style() {
  const low = { maxzoom: DETAIL }, high = { minzoom: DETAIL };
  return {
    version: 8,
    'font-faces': { 'Condensed 600': faces('cabin-condensed', 600), 'Condensed 700': faces('cabin-condensed', 700), 'Hand 700': faces('shantell-sans', 700) },
    sources: {
      low: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 10, maxzoom: 13, bounds: [-.515, 51.28, .338, 51.695] },
      detail: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 14, maxzoom: 14, bounds: [-.515, 51.28, .338, 51.695] },
      words: { type: 'geojson', data: empty() }, edges: { type: 'geojson', data: empty() }, grid: { type: 'geojson', data: empty() }, pin: { type: 'geojson', data: empty() }, runs: { type: 'geojson', data: empty() }, crosses: { type: 'geojson', data: empty() }, zone: { type: 'geojson', data: empty() }, bars: { type: 'geojson', data: empty() }, jobs: { type: 'geojson', data: empty() },
      scrawl: { type: 'geojson', data: { type: 'FeatureCollection', features: SCRAWL.map(([x, y, n]) => feat('Point', [x, y], { n })) } }, all: { type: 'geojson', data: feat('Polygon', [[[LON0 - .1, LAT0 - .05], [.45, LAT0 - .05], [.45, 51.8], [LON0 - .1, 51.8], [LON0 - .1, LAT0 - .05]]], {}) }
    },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': PAPER } },
      ...ground('low', low), ...ground('detail', high),
      ...roads('low', low), 
      { id: 'blocks', type: 'fill', source: 'low', 'source-layer': 'bld', minzoom: 13, maxzoom: DETAIL, paint: { 'fill-color': byKind(k => COLOUR[k], COLOUR.unknown), 'fill-antialias': false } },
      ...roads('detail', high),
      { id: 'zone', type: 'line', source: 'zone', minzoom: 12, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffd21f', 'line-opacity': .62, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 13, 3.5, 15, 8, 17, 27, 19, 84] } },      // a highlighter pen
      { id: 'shade', type: 'fill', source: 'detail', 'source-layer': 'bld', minzoom: 14.6, paint: { 'fill-color': '#4a3a22', 'fill-opacity': .5, 'fill-antialias': false, 'fill-translate-anchor': 'viewport', 'fill-translate': ['interpolate', ['exponential', 1.6], ['zoom'], 14.6, ['literal', [.6, .8]], 17, ['literal', [3, 4]], 19, ['literal', [8, 10]]] } },
      { id: 'buildings', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, paint: { 'fill-color': byKind(k => COLOUR[k], COLOUR.unknown), 'fill-outline-color': '#6b5838' } },
      { id: 'walls', type: 'line', source: 'detail', 'source-layer': 'bld', minzoom: 15.6, layout: { 'line-join': 'round' }, paint: { 'line-color': '#3c3020', 'line-width': zoomed(15.6, .7, 16, .9, 18, 2), 'line-opacity': .9 } },
      { id: 'held-wash', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-color': '#ffd21f', 'fill-opacity': .34, 'fill-antialias': false } },
      { id: 'done', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-color': '#8f8468' } },
      { id: 'done-hatch', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-pattern': 'scribble' } },
      { id: 'nest', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'line-color': PEN, 'line-width': zoomed(14, 1, 18, 3), 'line-dasharray': [2, 1.2] } },
      { id: 'base-fill', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-pattern': 'hatch' } },
      { id: 'held-fill', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-pattern': 'hatch' } },
      { id: 'held-line', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, layout: { 'line-join': 'round' }, paint: { 'line-color': PEN, 'line-width': zoomed(14, 1, 18, 3) } },
      { id: 'base-line', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, layout: { 'line-join': 'round' }, paint: { 'line-color': PEN, 'line-width': zoomed(14, 1.6, 18, 5) } },
      { id: 'pick-line', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, layout: { 'line-join': 'round' }, paint: { 'line-color': INK, 'line-width': zoomed(14, 1.6, 18, 4.5) } },
      { id: 'grain', type: 'fill', source: 'all', paint: { 'fill-pattern': 'grain', 'fill-opacity': .6 } },
      { id: 'grid', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'line'], minzoom: 11.5, paint: { 'line-color': '#5b87a0', 'line-width': .8, 'line-opacity': .45 } },
      { id: 'fold-dark', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'fold'], paint: { 'line-color': '#4b4433', 'line-width': 5, 'line-blur': 5, 'line-opacity': .22, 'line-offset': 2 } },
      { id: 'fold-light', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'fold'], paint: { 'line-color': '#fffdf5', 'line-width': 3, 'line-blur': 2, 'line-opacity': .55, 'line-offset': -1.5 } },
      { id: 'beyond', type: 'fill', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'fill-color': '#cdbb8c' } },
      { id: 'beyond-hatch', type: 'fill', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'fill-pattern': 'beyond', 'fill-opacity': .5 } },
      { id: 'borough', type: 'line', source: 'edges', filter: ['==', ['get', 't'], 'borough'], paint: { 'line-color': '#7a5f86', 'line-width': zoomed(10, .8, 15, 2), 'line-dasharray': [4, 2, 1, 2], 'line-opacity': .6 } },
      { id: 'limit', type: 'line', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'line-color': INK, 'line-width': zoomed(10, 1.4, 15, 3) } },
      { id: 'runs-under', type: 'line', source: 'runs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': HALO, 'line-width': 6, 'line-opacity': .7 } },
      { id: 'runs', type: 'line', source: 'runs', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': PEN, 'line-width': 3, 'line-dasharray': [1.6, 1.7] } },
      // Not built yet: chalked out on the road
      { id: 'bars-plan-under', type: 'line', source: 'bars', filter: ['!=', ['get', 'up'], 1], minzoom: 13, paint: { 'line-color': '#fffaf0', 'line-opacity': .72, 'line-width': zoomed(13, 3.6, 15, 8, 17, 16, 19, 30) } },
      { id: 'bars-plan', type: 'line', source: 'bars', filter: ['!=', ['get', 'up'], 1], minzoom: 13, paint: { 'line-color': PEN, 'line-gap-width': zoomed(13, 2.6, 15, 6, 17, 13, 19, 25), 'line-width': zoomed(13, 1, 15, 1.6, 17, 2.6, 19, 4), 'line-dasharray': [2.6, 1.5] } },
      { id: 'bars-under', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 13, layout: { 'line-cap': 'butt' }, paint: { 'line-color': ['case', ['<', ['get', 'hp'], .5], PEN, INK], 'line-width': zoomed(13, 5, 15, 10, 17, 19, 19, 34) } },
      { id: 'bars', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 13, paint: { 'line-color': ['match', ['get', 'lvl'], 1, '#d9954a', 2, '#f3cf72', '#a9c0ca'], 'line-width': zoomed(13, 2.6, 15, 6, 17, 13, 19, 25) } },
      { id: 'bars-gaps', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 14.5, paint: { 'line-color': INK, 'line-width': zoomed(13, 2.6, 15, 6, 17, 13, 19, 25), 'line-dasharray': [.1, .95] } },
      { id: 'bars-rail', type: 'line', source: 'bars', filter: ['==', ['get', 'up'], 1], minzoom: 15.5, paint: { 'line-color': INK, 'line-width': zoomed(15, .8, 17, 1.8, 19, 3.4) } },
      // Words
      { id: 'grid-ref', type: 'symbol', source: 'grid', filter: ['==', ['get', 't'], 'ref'], minzoom: 13, layout: { ...text(['get', 'n'], 11), 'text-anchor': 'top-left', 'text-offset': [.35, .25], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#3f6c86', 'text-opacity': .75 } },
      { id: 'street-names', type: 'symbol', source: 'detail', 'source-layer': 'road', ...high, filter: ['all', ['has', 'n'], ['!', cls('a', 'b', 'c', 'm')]], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 14, 10.5, 17, 14, 19, 17]), 'symbol-placement': 'line', 'symbol-spacing': 260, 'text-max-angle': 32, 'text-padding': 3, 'symbol-sort-key': ['match', ['get', 'c'], 'm', 0, 'a', 1, 'b', 2, 'c', 3, 'd', 5, 7] }, paint: { ...halo(INK, 1.5) } },
      // What every building is: a word on the ones with no name of their own, close up, then a picture and a name for the rest
      { id: 'sorts', type: 'symbol', source: 'detail', 'source-layer': 'bld', minzoom: 17, filter: ['case', ['==', ['get', 'k'], 0], ['has', 'n'], ['has', 'n'], ['in', ['get', 'k'], ['literal', ['home', 'learning', 'office', 'industry', 'shop'].map(k => KINDS.indexOf(k))]], true], layout: { ...text(['case', ['<=', ['get', 'k'], 1], ['coalesce', ['get', 'n'], ['get', 't']], ['get', 't']], ['interpolate', ['linear'], ['zoom'], 17, 10.5, 19, 14]), 'text-padding': 6 }, paint: { ...halo('#6a5a3c', 1.2) } },
      ...[['others', 16, OTHERS], ['things', 14.8, THINGS]].map(([id, minzoom, k]) => ({ id, type: 'symbol', source: 'detail', 'source-layer': 'poi', minzoom, filter: ['in', ['get', 'k'], ['literal', k.map(k => KINDS.indexOf(k))]],
        layout: { 'icon-image': ['concat', 'k', ['to-string', ['get', 'k']]], 'icon-size': ['interpolate', ['linear'], ['zoom'], 15, .62, 18, 1], 'icon-padding': 1, 'text-optional': true, ...text(['step', ['zoom'], '', 16, ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 16, 11, 17.5, 13]), 'text-anchor': 'top', 'text-offset': [0, .95], 'text-padding': 1, 'symbol-sort-key': byKind(k => ({ arms: 0, medicine: 1, fuel: 2, food: 3, tools: 4, station: 5, gear: 6, tech: 7, landmark: 8, learning: 9, worship: 10, eats: 11 }[k] ?? 12), 12) }, paint: halo(INK) })),
      { id: 'road-names', type: 'symbol', source: 'detail', 'source-layer': 'road', ...high, filter: ['all', ['has', 'n'], cls('a', 'b', 'c', 'm')], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 14, 11.5, 17, 15, 19, 18]), 'symbol-placement': 'line', 'symbol-spacing': 260, 'text-max-angle': 32, 'text-padding': 3, 'symbol-sort-key': ['match', ['get', 'c'], 'm', 0, 'a', 1, 'b', 2, 'c', 3, 'd', 5, 7] }, paint: { ...halo(INK, 1.5) } },
      { id: 'park-names', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'park'], minzoom: 12.5, layout: { ...text(['get', 'n'], 12), 'symbol-sort-key': ['-', 0, ['get', 'r']] }, paint: halo('#4a6330') },
      { id: 'stations', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'station'], minzoom: 12.8, layout: { 'icon-image': 'halt', ...text(['get', 'n'], 12, '700'), 'text-anchor': 'left', 'text-offset': [.75, 0], 'text-optional': true }, paint: halo(INK, 1.6) },
      { id: 'areas-3', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area3'], minzoom: 13.2, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], 11, '700'), 'text-letter-spacing': .08 }, paint: halo('#5a5f60') },
      { id: 'areas-2', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area2'], minzoom: 12, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], 12, '700'), 'text-letter-spacing': .08 }, paint: halo('#454c4f') },
      { id: 'areas-1', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area1'], minzoom: 10.2, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 10, 11, 14, 17], '700'), 'text-letter-spacing': .08 }, paint: halo(INK, 1.8) },
      { id: 'scrawl', type: 'symbol', source: 'scrawl', minzoom: 12.2, layout: { 'text-field': ['get', 'n'], 'text-font': ['Hand 700'], 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 13, 17, 24], 'text-rotate': -7, 'text-line-height': 1.05, 'text-max-width': 20, 'text-padding': 6 }, paint: { 'text-color': PEN, 'text-halo-color': HALO, 'text-halo-width': 1.6 } },
      { id: 'crosses', type: 'symbol', source: 'crosses', minzoom: 14.5, layout: { 'icon-image': ['get', 'i'], 'icon-size': ['interpolate', ['exponential', 1.5], ['zoom'], 14.5, .4, 18, 1.15], 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
      { id: 'jobs', type: 'symbol', source: 'jobs', minzoom: 14.5, layout: { 'icon-image': ['concat', 'job-', ['get', 'j']], 'icon-size': ['interpolate', ['exponential', 1.5], ['zoom'], 14.5, .55, 18, 1.1], 'icon-allow-overlap': true, ...text(['step', ['zoom'], '', 15, ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 15, 12, 18, 16], '700'), 'text-anchor': 'top', 'text-offset': ['case', ['get', 'home'], ['literal', [0, .5]], ['literal', [0, 1.1]]], 'text-optional': true, 'text-max-width': 8, 'text-line-height': 1.05 }, paint: { 'text-color': PEN, 'text-halo-color': HALO, 'text-halo-width': 2 } },
      { id: 'pin', type: 'symbol', source: 'pin', layout: { 'icon-image': 'ring', 'icon-allow-overlap': true, 'icon-ignore-placement': true } }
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
  KINDS.forEach((k, i) => map.addImage('k' + i, ...draw(26, 26, g => {
    g.beginPath(); g.arc(13, 13, 12, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(13, 13, 10.2, 0, 7); g.fillStyle = COLOUR[k]; g.fill();
    g.translate(4.6, 4.6); g.scale(.7, .7); g.lineWidth = 2.3; g.strokeStyle = '#fff'; g.stroke(new Path2D(ICON[k] || ICON.home));
  })));
  for (const [j, d] of Object.entries(JOBS)) map.addImage('job-' + j, ...draw(32, 32, g => { g.fillStyle = HALO; g.strokeStyle = PEN; g.lineWidth = 2.8; g.beginPath(); g.roundRect ? g.roundRect(3, 3, 26, 26, 5) : g.rect(3, 3, 26, 26); g.fill(); g.stroke(); g.translate(6, 6); g.scale(.84, .84); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(new Path2D(d)); }));
  map.addImage('job-home', ...draw(2, 2, () => {}));                 // the flag's enough
  map.addImage('halt', ...draw(12, 12, g => { g.fillStyle = '#fbfaf5'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.rect(2, 2, 8, 8); g.fill(); g.stroke(); }));
  map.addImage('hatch', ...draw(12, 12, g => { g.strokeStyle = PEN; g.lineWidth = 1.7; g.lineCap = 'butt'; for (const o of [-12, 0, 12]) { g.beginPath(); g.moveTo(o - 2, 14); g.lineTo(o + 14, -2); g.stroke(); } }));
  map.addImage('scribble', ...draw(14, 14, g => { g.strokeStyle = '#55524a'; g.lineWidth = 1.1; g.lineCap = 'butt'; for (const o of [-14, 0, 14]) { g.beginPath(); g.moveTo(o - 2, -2); g.lineTo(o + 16, 16); g.stroke(); } }));
  map.addImage('beyond', ...draw(16, 16, g => { g.strokeStyle = '#8f8976'; g.lineWidth = .8; g.lineCap = 'butt'; for (const o of [-16, 0, 16]) { g.beginPath(); g.moveTo(o - 2, -2); g.lineTo(o + 18, 18); g.stroke(); } }));
  // Drawn bits: grass, trees, gravestones, water
  const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647, spots = (n, size, gap, s) => { const R = seeded(s), a = []; for (let i = 0; i < 400 && a.length < n; i++) { const p = [gap / 2 + R() * (size - gap), gap / 2 + R() * (size - gap)]; if (a.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) a.push(p); } return a; };
  const pen = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; };
  map.addImage('tufts', ...draw(120, 120, g => { pen(g, '#6f7f38', 1.3); for (const [x, y] of spots(13, 120, 24, 5)) { g.beginPath(); g.moveTo(x - 4, y - 5); g.lineTo(x - 1, y); g.lineTo(x, y - 7); g.moveTo(x + 1, y); g.lineTo(x + 4, y - 5); g.stroke(); } }));
  map.addImage('trees', ...draw(96, 96, g => { for (const [x, y] of spots(17, 96, 17, 11).sort((a, b) => a[1] - b[1])) { pen(g, '#33401c', 1.4); g.fillStyle = '#33401c55'; g.beginPath(); g.ellipse(x + 2.5, y + 4, 7, 4, 0, 0, 7); g.fill(); g.fillStyle = '#6b8240'; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, r = 6.4 + (i % 2) * 1.5; g.lineTo(x + Math.cos(a) * r, y - 2 + Math.sin(a) * r); } g.fill(); g.stroke(); g.beginPath(); g.arc(x - 1.5, y - 3.5, 2.6, 2.6, 4.9); g.stroke(); } }));
  map.addImage('stones', ...draw(80, 80, g => { pen(g, '#3d4a2c', 1.3); g.fillStyle = '#d3ceb4'; for (const [x, y] of spots(10, 80, 19, 21)) { g.beginPath(); g.moveTo(x - 3, y + 4); g.lineTo(x - 3, y - 2); g.arc(x, y - 2, 3, 3.1416, 0); g.lineTo(x + 3, y + 4); g.closePath(); g.fill(); g.stroke(); } }));
  map.addImage('rows', ...draw(24, 24, g => { pen(g, '#7b7a30', 1.5); g.setLineDash([2, 3]); for (const y of [4, 12, 20]) { g.beginPath(); g.moveTo(0, y); g.lineTo(24, y); g.stroke(); } }));
  map.addImage('waves', ...draw(110, 110, g => { pen(g, '#4f808b', 1.4); for (const [x, y] of spots(11, 110, 27, 33)) { g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x - 6, y - 4, x - 3, y); g.quadraticCurveTo(x, y - 4, x + 3, y); g.quadraticCurveTo(x + 6, y - 4, x + 9, y); g.stroke(); } }));
  map.addImage('cross', ...draw(44, 44, g => { g.strokeStyle = HALO; g.lineWidth = 8.5; const x = () => { g.beginPath(); g.moveTo(8, 9); g.quadraticCurveTo(20, 19, 36, 37); g.moveTo(35, 7); g.quadraticCurveTo(23, 20, 7, 36); g.stroke(); }; x(); g.strokeStyle = PEN; g.lineWidth = 5; x(); }));
  map.addImage('skull', ...draw(44, 44, g => { g.fillStyle = PEN; g.strokeStyle = HALO; g.lineWidth = 3.5; g.beginPath(); g.moveTo(14, 38); g.lineTo(14, 31); g.quadraticCurveTo(5, 27, 6, 17); g.quadraticCurveTo(8, 5, 22, 5); g.quadraticCurveTo(36, 5, 38, 17); g.quadraticCurveTo(39, 27, 30, 31); g.lineTo(30, 38); g.closePath(); g.stroke(); g.fill(); g.fillStyle = HALO; for (const x of [15.5, 28.5]) { g.beginPath(); g.arc(x, 19, 4.6, 0, 7); g.fill(); } g.fillRect(20.6, 25, 2.8, 4); g.fillRect(18, 33, 2, 5); g.fillRect(24, 33, 2, 5); }));
  map.addImage('grain', { width: 1, height: 1, data: new Uint8Array(4) });
  const gr = new Image(); gr.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.drawImage(gr, 0, 0); map.removeImage('grain'); map.addImage('grain', g.getImageData(0, 0, 512, 512)); }; gr.src = new URL('../art/grain.webp', import.meta.url).href;
  map.addImage('ring', ...draw(64, 64, g => { g.strokeStyle = PEN; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 72 * Math.PI * 2 - 1.2, r = 24 + Math.sin(a * 2 + .6) * 1.6 + i * .035; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r * .94); } g.stroke(); }));
}

function gridLines() {
  const f = [], X = 59, bottom = TOP - 48;
  for (let x = 0; x <= X + 1; x++) f.push(feat('LineString', [toLL(x * 1000, bottom * 1000), toLL(x * 1000, TOP * 1000)], { t: x % 4 ? 'line' : 'fold' }));
  for (let y = 0; y <= TOP - bottom; y++) f.push(feat('LineString', [toLL(0, (TOP - y) * 1000), toLL((X + 1) * 1000, (TOP - y) * 1000)], { t: y % 5 ? 'line' : 'fold' }));
  for (let x = 0; x <= X; x++) for (let y = 0; y < TOP - bottom; y++) { const r = mapRef(x * 1000 + 500, (TOP - y) * 1000 - 500); f.push(feat('Point', toLL(x * 1000, (TOP - y) * 1000), { t: 'ref', n: `${r.page}  ${r.square}` })); }
  return { type: 'FeatureCollection', features: f };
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
export const JOBS = { none: 'M4 12l8-7 8 7M6 11v8h12v-8', beds: 'M3 6v13M3 15h18v4M21 15v-2a3 3 0 0 0-3-3H9v5M5 11h2', kitchen: 'M5 10h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM3 10h18M9 3c-1 2 1 2 0 4M14 3c-1 2 1 2 0 4', infirmary: ICON.medicine, workshop: ICON.tools, water: ICON.water, lookout: 'M2 12c5-7 15-7 20 0-5 7-15 7-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', armoury: ICON.ammo };

export function makeMap(el, view, on) {
  const map = new gl.Map({
    container: el, style: style(), center: view.at, zoom: view.zoom, bearing: view.turn || 0, minZoom: 9.2, maxZoom: 19, maxBounds: [[LON0 - .35, LAT0 - .2], [.7, 51.92]],
    attributionControl: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, fadeDuration: 120,
    pixelRatio: Math.min(devicePixelRatio || 1, 2), localIdeographFontFamily: false
  });
  map.addControl(new gl.ScaleControl({ maxWidth: 90 }), 'bottom-left');
  images(map);
  map.once('load', () => { map.getSource('grid').setData(gridLines()); words(map).catch(() => {}); });
  map.on('error', e => { if (e.error?.name !== 'AbortError') on.error?.(e.error); });

  map.on('click', e => {
    if (on.tap?.(e.lngLat)) return; const bar = map.getZoom() >= 14 && map.queryRenderedFeatures([[e.point.x - 11, e.point.y - 11], [e.point.x + 11, e.point.y + 11]], { layers: ['bars-under', 'bars-plan-under'] })[0]; if (bar && on.bar?.(bar.properties.id)) return;
    if (map.getZoom() < DETAIL) return on.far?.(e.lngLat);
    const r = 9, hit = q => map.queryRenderedFeatures(q, { layers: ['buildings'] })[0];      // a fingertip's leeway
    const f = hit(e.point) || hit([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]]);
    f ? on.building(f.id, f.properties) : on.ground?.();
  });

  const far = () => el.classList.toggle('far', map.getZoom() < 14.6); map.on('zoom', far); far();
  const only = id => ['==', ['id'], id ?? -1];
  let marker = null;
  const it = {
    map, DETAIL,
    pick(id) { map.setFilter('pick-line', only(id)); },
    base(id) {
      map.setFilter('base-line', only(id)); map.setFilter('base-fill', only(id)); marker?.remove(); marker = null;
      if (id == null) return;
      const el = document.createElement('button'); el.className = 'flag'; el.setAttribute('aria-label', 'Your base');
      el.innerHTML = '<svg viewBox="0 0 44 52"><path class="pole" d="M9 50 8.500 5"/><path class="cloth" d="M9 6c8-5 13 4 27-1-4 6-4 9 0 15-13 5-19-4-27 1z"/></svg>';
      el.addEventListener('click', e => { e.stopPropagation(); on.flag(); });
      marker = new gl.Marker({ element: el, anchor: 'bottom-left', offset: [-8, 2] }).setLngLat(idToLL(id)).addTo(map);
    },
    pin(at) { map.getSource('pin')?.setData(at ? feat('Point', at, {}) : empty()); },
    runs(lines) { map.getSource('runs')?.setData({ type: 'FeatureCollection', features: lines }); },
    marks(done, nest) { const f = a => ['in', ['id'], ['literal', a]]; map.setFilter('done', f(done)); map.setFilter('done-hatch', f(done)); map.setFilter('nest', f(nest)); map.getSource('crosses')?.setData({ type: 'FeatureCollection', features: [...done.map(id => feat('Point', idToLL(id), { i: 'cross' })), ...nest.map(id => feat('Point', idToLL(id), { i: 'skull' }))] }); },
    zone(ways, ids) {                                 // the ground inside
      map.getSource('zone')?.setData({ type: 'FeatureCollection', features: ways.map(p => feat('LineString', p, {})) }); if (ids) map.setFilter('held-wash', ids.length ? ['in', ['id'], ['literal', ids]] : none);
    },
    bars(list) { map.getSource('bars')?.setData({ type: 'FeatureCollection', features: list.map(b => feat('LineString', [b.a, b.b], b.p)) }); },
    held(list) { const f = ['in', ['id'], ['literal', list.filter(b => !b.home).map(b => b.id)]]; map.setFilter('held-fill', f); map.setFilter('held-line', f); map.getSource('jobs')?.setData({ type: 'FeatureCollection', features: list.map(b => feat('Point', idToLL(b.id), { j: b.job, n: b.name, home: !!b.home })) }); },
    mob(tap) {                                        // some of them
      const el = document.createElement('button'), m = new gl.Marker({ element: el, anchor: 'center' }); el.className = 'mob'; el.addEventListener('click', e => { e.stopPropagation(); tap(); }); let was = 0, as = '', on = false;
      return { move(at, n, how, name) { m.setLngLat(at); if (!on) { on = true; m.addTo(map); } const s = mob(n); if (s.length !== was) { was = s.length; el.innerHTML = s; } if (how !== as) { for (const c of as.split(' ')) if (c) el.classList.remove(c); for (const c of how.split(' ')) if (c) el.classList.add(c); as = how; } el.setAttribute('aria-label', name); }, remove() { m.remove(); } };
    },
    target(at, html, tap) {                           // somewhere worth going
      it._t?.remove(); it._t = null; if (!at) return; const el = document.createElement('button'); el.className = 'target'; el.innerHTML = `<i></i><span>${html}</span>`; el.addEventListener('click', e => { e.stopPropagation(); tap(); }); it._t = new gl.Marker({ element: el, anchor: 'bottom' }).setLngLat(at).addTo(map); el.setAttribute('aria-label', 'Go there');
    },
    badges(list, tap) {                               // how far along each barricade is
      const all = it._b ||= new Map(), here = new Set(); for (const b of list) { here.add(b.id); let m = all.get(b.id); if (m && !!m.post !== !!b.post) { m.m.remove(); all.delete(b.id); m = null; } if (!m) { const el = document.createElement('button'); el.addEventListener('click', e => { e.stopPropagation(); m.tap(b.id); }); m = { el, m: new gl.Marker({ element: el, anchor: b.post ? 'bottom' : 'center' }), post: b.post, k: '' }; all.set(b.id, m); m.m.setLngLat(b.at).addTo(map); } m.tap = tap; if (m.k !== b.html + b.cls) { m.k = b.html + b.cls; m.el.className = 'bdg ' + b.cls; m.el.innerHTML = b.html; m.el.setAttribute('aria-label', b.name); } }
      for (const [id, m] of all) if (!here.has(id)) { m.m.remove(); all.delete(id); }
    },
    ripple(at, size) { const el = document.createElement('div'), m = new gl.Marker({ element: el }).setLngLat(at).addTo(map); el.className = 'ripple'; el.innerHTML = '<i></i><i></i>'; el.style.setProperty('--w', Math.round(size) + 'px'); setTimeout(() => m.remove(), 2200); },
    danger(p) {                                       // the red wash
      if (map.getLayer('danger')) { map.removeLayer('danger'); map.removeSource('danger'); }
      if (p) { map.addSource('danger', { type: 'image', ...p }); map.addLayer({ id: 'danger', type: 'raster', source: 'danger', paint: { 'raster-fade-duration': 0, 'raster-opacity': .85 } }, 'grid'); }
    },
    walker(tap) {                                     // people out on the streets
      const el = document.createElement('button'), m = new gl.Marker({ element: el }); el.className = 'walker'; el.addEventListener('click', e => { e.stopPropagation(); tap(); }); let on = false;
      let was = ''; return { move(at, who, name) { m.setLngLat(at); if (!on) { on = true; m.addTo(map); } const k = who.map(p => p.id + ':' + (p.hp < 35 ? 2 : p.hp < 65 || p.wound ? 1 : 0) + (p.tired > 65)).join(); if (k !== was) { was = k; el.innerHTML = `<span>${who.map(face).join('')}</span>`; el.setAttribute('aria-label', name); } }, remove() { m.remove(); } };
    },
    light(kinds) {                                    // the key: show one sort, fade the rest
      const v = kinds ? byKind(k => kinds.includes(k) ? 1 : .16, .16) : 1;
      map.setPaintProperty('buildings', 'fill-opacity', v); map.setPaintProperty('blocks', 'fill-opacity', v); map.setPaintProperty('shade', 'fill-opacity', kinds ? .12 : .5);
      const i = kinds ? kinds.map(k => KINDS.indexOf(k)) : null;
for (const id of ['things', 'others']) for (const p of ['icon-opacity', 'text-opacity']) map.setPaintProperty(id, p, i ? ['case', ['in', ['get', 'k'], ['literal', i]], 1, .15] : 1);
    },
    async find(id) {                                  // the details of a building, once its tile has arrived
      const look = () => map.querySourceFeatures('detail', { sourceLayer: 'bld', filter: ['==', ['id'], id] })[0];
      for (let i = 0; i < 60; i++) { const f = map.getZoom() >= DETAIL && look(); if (f) return f.properties; await new Promise(r => setTimeout(r, 120)); }
      return null;
    }
  };
  return it;
}
