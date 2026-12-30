// The map itself: a paper street atlas, drawn by MapLibre from our own tiles.
import * as gl from '../lib/maplibre-gl.mjs';
import { COLOUR, ICON, KINDS } from './kinds.js';
import { get, json } from './net.js';
import { LAT0, LON0, TOP, idToLL, mapRef, toLL } from './geo.js';

const INK = '#22292d', PAPER = '#e8e4d6', PEN = '#c4281c', HALO = '#f3f0e6';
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
  const edge = { s: '#cfcabb', p: '#cfcabb', d: '#c3bdab', c: '#b8b19d', b: '#b39a5c', a: '#a97f3a', m: '#5c6f86' };
  const fill = { s: '#f2efe5', p: '#f2efe5', d: '#fbfaf5', c: '#fbfaf5', b: '#f3dfa0', a: '#ecc56a', m: '#8fa6bf' };
  return [
    ...(src === 'detail' ? [{
      id: 'path', type: 'line', source: src, 'source-layer': 'road', filter: cls('f'), minzoom: 15,
      paint: { 'line-color': '#a39c88', 'line-width': 1, 'line-dasharray': [2, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.6, .8] }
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
    f('yard', ['i', 'r'], '#ddd8c9'), f('grounds', ['s', 'h'], '#e2dcc6'), f('field', ['f'], '#dedcb8'), f('green', ['g'], '#c8d2a8'), f('plots', ['a'], '#ced1a0'),
    f('graves', ['c'], '#bccaa4'), f('wood', ['w'], '#b3c595'), f('pitch', ['p'], '#bdca9a'),
    { id: 'stream-' + src, type: 'line', source: src, 'source-layer': 'stream', ...zooms, paint: { 'line-color': '#a6c1cb', 'line-width': zoomed(12, .8, 17, 5) } },
    { id: 'water-' + src, type: 'fill', source: src, 'source-layer': 'water', ...zooms, paint: { 'fill-color': '#a6c1cb', 'fill-outline-color': '#6f929f' } }
  ];
}

const text = (field, size, weight = '600') => ({ 'text-field': field, 'text-font': ['Condensed ' + weight], 'text-size': size, 'text-max-width': 7 });
const halo = (colour, w = 1.4) => ({ 'text-color': colour, 'text-halo-color': HALO, 'text-halo-width': w });
const none = ['==', ['id'], -1];

function style() {
  const low = { maxzoom: DETAIL }, high = { minzoom: DETAIL };
  return {
    version: 8,
    'font-faces': { 'Condensed 600': faces('cabin-condensed', 600), 'Condensed 700': faces('cabin-condensed', 700) },
    sources: {
      low: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 10, maxzoom: 13, bounds: [-.515, 51.28, .338, 51.695] },
      detail: { type: 'vector', tiles: ['dr://t/{z}/{x}/{y}.pbf.gz'], minzoom: 14, maxzoom: 14, bounds: [-.515, 51.28, .338, 51.695] },
      words: { type: 'geojson', data: empty() }, edges: { type: 'geojson', data: empty() }, grid: { type: 'geojson', data: empty() }, pin: { type: 'geojson', data: empty() }
    },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': PAPER } },
      ...ground('low', low), ...ground('detail', high),
      ...roads('low', low), 
      { id: 'blocks', type: 'fill', source: 'low', 'source-layer': 'bld', minzoom: 13, maxzoom: DETAIL, paint: { 'fill-color': byKind(k => COLOUR[k], COLOUR.unknown), 'fill-antialias': false } },
      ...roads('detail', high),
      { id: 'buildings', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, paint: { 'fill-color': byKind(k => COLOUR[k], COLOUR.unknown), 'fill-outline-color': '#8b8471' } },
      { id: 'base-fill', type: 'fill', source: 'detail', 'source-layer': 'bld', ...high, filter: none, paint: { 'fill-pattern': 'hatch' } },
      { id: 'base-line', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, layout: { 'line-join': 'round' }, paint: { 'line-color': PEN, 'line-width': zoomed(14, 1.6, 18, 5) } },
      { id: 'pick-line', type: 'line', source: 'detail', 'source-layer': 'bld', ...high, filter: none, layout: { 'line-join': 'round' }, paint: { 'line-color': INK, 'line-width': zoomed(14, 1.6, 18, 4.5) } },
      { id: 'grid', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'line'], minzoom: 11.5, paint: { 'line-color': '#5b87a0', 'line-width': .8, 'line-opacity': .45 } },
      { id: 'fold-dark', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'fold'], paint: { 'line-color': '#4b4433', 'line-width': 5, 'line-blur': 5, 'line-opacity': .22, 'line-offset': 2 } },
      { id: 'fold-light', type: 'line', source: 'grid', filter: ['==', ['get', 't'], 'fold'], paint: { 'line-color': '#fffdf5', 'line-width': 3, 'line-blur': 2, 'line-opacity': .55, 'line-offset': -1.5 } },
      { id: 'beyond', type: 'fill', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'fill-color': '#d9d4c4' } },
      { id: 'beyond-hatch', type: 'fill', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'fill-pattern': 'beyond', 'fill-opacity': .5 } },
      { id: 'borough', type: 'line', source: 'edges', filter: ['==', ['get', 't'], 'borough'], paint: { 'line-color': '#7a5f86', 'line-width': zoomed(10, .8, 15, 2), 'line-dasharray': [4, 2, 1, 2], 'line-opacity': .6 } },
      { id: 'limit', type: 'line', source: 'edges', filter: ['==', ['get', 't'], 'beyond'], paint: { 'line-color': INK, 'line-width': zoomed(10, 1.4, 15, 3) } },
      // Words
      { id: 'grid-ref', type: 'symbol', source: 'grid', filter: ['==', ['get', 't'], 'ref'], minzoom: 13, layout: { ...text(['get', 'n'], 11), 'text-anchor': 'top-left', 'text-offset': [.35, .25], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#3f6c86', 'text-opacity': .75 } },
      { id: 'street-names', type: 'symbol', source: 'detail', 'source-layer': 'road', ...high, filter: ['all', ['has', 'n'], ['!', cls('a', 'b', 'c', 'm')]], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 14, 10.5, 17, 14, 19, 17]), 'symbol-placement': 'line', 'symbol-spacing': 260, 'text-max-angle': 32, 'text-padding': 3, 'symbol-sort-key': ['match', ['get', 'c'], 'm', 0, 'a', 1, 'b', 2, 'c', 3, 'd', 5, 7] }, paint: { ...halo(INK, 1.5) } },
      { id: 'things', type: 'symbol', source: 'detail', 'source-layer': 'poi', minzoom: 15.2, filter: ['in', ['get', 'k'], ['literal', ['food', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech', 'learning', 'eats', 'worship', 'landmark', 'station'].map(k => KINDS.indexOf(k))]],
        layout: { 'icon-image': ['concat', 'k', ['to-string', ['get', 'k']]], 'icon-size': ['interpolate', ['linear'], ['zoom'], 15, .62, 18, 1], 'icon-padding': 1, 'text-optional': true, ...text(['step', ['zoom'], '', 16.4, ['get', 'n']], 12), 'text-anchor': 'top', 'text-offset': [0, .95],
          'symbol-sort-key': byKind(k => ({ arms: 0, medicine: 1, fuel: 2, food: 3, tools: 4, station: 5, gear: 6, tech: 7, landmark: 8, learning: 9, worship: 10, eats: 11 }[k] ?? 12), 12) }, paint: halo(INK) },
      { id: 'road-names', type: 'symbol', source: 'detail', 'source-layer': 'road', ...high, filter: ['all', ['has', 'n'], cls('a', 'b', 'c', 'm')], layout: { ...text(['get', 'n'], ['interpolate', ['linear'], ['zoom'], 14, 11.5, 17, 15, 19, 18]), 'symbol-placement': 'line', 'symbol-spacing': 260, 'text-max-angle': 32, 'text-padding': 3, 'symbol-sort-key': ['match', ['get', 'c'], 'm', 0, 'a', 1, 'b', 2, 'c', 3, 'd', 5, 7] }, paint: { ...halo(INK, 1.5) } },
      { id: 'park-names', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'park'], minzoom: 12.5, layout: { ...text(['get', 'n'], 12), 'symbol-sort-key': ['-', 0, ['get', 'r']] }, paint: halo('#4a6330') },
      { id: 'stations', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'station'], minzoom: 12.8, layout: { 'icon-image': 'halt', ...text(['get', 'n'], 12, '700'), 'text-anchor': 'left', 'text-offset': [.75, 0], 'text-optional': true }, paint: halo(INK, 1.6) },
      { id: 'areas-3', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area3'], minzoom: 13.2, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], 11, '700'), 'text-letter-spacing': .08 }, paint: halo('#5a5f60') },
      { id: 'areas-2', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area2'], minzoom: 12, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], 12, '700'), 'text-letter-spacing': .08 }, paint: halo('#454c4f') },
      { id: 'areas-1', type: 'symbol', source: 'words', filter: ['==', ['get', 't'], 'area1'], minzoom: 10.2, maxzoom: 16, layout: { ...text(['upcase', ['get', 'n']], ['interpolate', ['linear'], ['zoom'], 10, 11, 14, 17], '700'), 'text-letter-spacing': .08 }, paint: halo(INK, 1.8) },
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
    g.beginPath(); g.arc(13, 13, 11.5, 0, 7); g.fillStyle = '#fbfaf5'; g.fill(); g.beginPath(); g.arc(13, 13, 10.5, 0, 7); g.fillStyle = COLOUR[k]; g.fill();
    g.translate(4.6, 4.6); g.scale(.7, .7); g.lineWidth = 2.3; g.strokeStyle = '#fff'; g.stroke(new Path2D(ICON[k] || ICON.home));
  })));
  map.addImage('halt', ...draw(12, 12, g => { g.fillStyle = '#fbfaf5'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.rect(2, 2, 8, 8); g.fill(); g.stroke(); }));
  map.addImage('hatch', ...draw(12, 12, g => { g.strokeStyle = PEN; g.lineWidth = 1.7; g.lineCap = 'butt'; for (const o of [-12, 0, 12]) { g.beginPath(); g.moveTo(o - 2, 14); g.lineTo(o + 14, -2); g.stroke(); } }));
  map.addImage('beyond', ...draw(16, 16, g => { g.strokeStyle = '#8f8976'; g.lineWidth = .8; g.lineCap = 'butt'; for (const o of [-16, 0, 16]) { g.beginPath(); g.moveTo(o - 2, -2); g.lineTo(o + 18, 18); g.stroke(); } }));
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

export function makeMap(el, view, on) {
  const map = new gl.Map({
    container: el, style: style(), center: view.at, zoom: view.zoom, minZoom: 9.2, maxZoom: 19, maxBounds: [[LON0 - .35, LAT0 - .2], [.7, 51.92]],
    attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, fadeDuration: 120,
    pixelRatio: Math.min(devicePixelRatio || 1, 2), localIdeographFontFamily: false
  });
  map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  map.addControl(new gl.ScaleControl({ maxWidth: 90 }), 'bottom-left');
  images(map);
  map.once('load', () => { map.getSource('grid').setData(gridLines()); words(map).catch(() => {}); });
  map.on('error', e => { if (e.error?.name !== 'AbortError') on.error?.(e.error); });

  map.on('click', e => {
    if (map.getZoom() < DETAIL) return on.far?.(e.lngLat);
    const r = 9, hit = q => map.queryRenderedFeatures(q, { layers: ['buildings'] })[0];      // a fingertip's leeway
    const f = hit(e.point) || hit([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]]);
    f ? on.building(f.id, f.properties) : on.ground?.();
  });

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
    light(kinds) {                                    // the key: show one sort, fade the rest
      const v = kinds ? byKind(k => kinds.includes(k) ? 1 : .16, .16) : 1;
      map.setPaintProperty('buildings', 'fill-opacity', v); map.setPaintProperty('blocks', 'fill-opacity', v);
      const i = kinds ? kinds.map(k => KINDS.indexOf(k)) : null;
      map.setPaintProperty('things', 'icon-opacity', i ? ['case', ['in', ['get', 'k'], ['literal', i]], 1, .15] : 1);
      map.setPaintProperty('things', 'text-opacity', i ? ['case', ['in', ['get', 'k'], ['literal', i]], 1, .15] : 1);
    },
    async find(id) {                                  // the details of a building, once its tile has arrived
      const look = () => map.querySourceFeatures('detail', { sourceLayer: 'bld', filter: ['==', ['id'], id] })[0];
      for (let i = 0; i < 60; i++) { const f = map.getZoom() >= DETAIL && look(); if (f) return f.properties; await new Promise(r => setTimeout(r, 120)); }
      return null;
    }
  };
  return it;
}
