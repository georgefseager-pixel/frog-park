#!/usr/bin/env python3
"""Turns an OpenStreetMap extract of Ealing Broadway into the compact level file the game loads.

Usage: python3 build_ealing.py <overpass-export.json> <out.json>
The export comes from the Overpass API:  nwr(51.5110,-0.3100,51.5168,-0.2980); out body geom;
Map data (c) OpenStreetMap contributors, ODbL.
Coordinates out: metres, x = east, y = north, origin at Ealing Broadway station.
"""
import json, math, sys, hashlib

LAT0, LON0 = 51.5148, -0.3019
KX = 111320 * math.cos(math.radians(LAT0))
X0, X1, Y0, Y1 = -265, 185, -245, 140          # play area plus a little backdrop
def xy(p): return (round((p['lon'] - LON0) * KX, 1), round((p['lat'] - LAT0) * 111320, 1))
def inside(x, y, m=0): return X0 - m < x < X1 + m and Y0 - m < y < Y1 + m
def centroid(pts): return (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
def area(pts): return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2
def rnd(key): return int(hashlib.md5(str(key).encode()).hexdigest()[:6], 16) / 0xffffff

els = json.load(open(sys.argv[1]))['elements']
out = {'buildings': [], 'roads': [], 'paths': [], 'areas': [], 'rails': [], 'platforms': [], 'pois': [], 'trees': [],
       'benches': [], 'bins': [], 'bollards': [], 'bikes': [], 'postboxes': [], 'phones': [], 'stops': [], 'crossings': [],
       'signals': [], 'hire': []}

# ---- bus routes per stop, from the route relations
stop_routes = {}
for e in els:
    t = e.get('tags', {})
    if e['type'] == 'relation' and t.get('route') == 'bus' and t.get('ref'):
        for m in e.get('members', []):
            if m['type'] == 'node':
                stop_routes.setdefault(m['ref'], {})[t['ref']] = t.get('to', '')

LEVELS = {'Villiers House': 9, 'Christ The Saviour': 4.5, 'Ealing Broadway': 1.6, 'Arcadia Shopping Centre': 3,
          'Ealing Broadway Centre': 4, 'Springbridge Road': 4, 'Belgravia House': 9, 'Skyline House': 14, 'Dashwood House': 8,
          'Fitzroy House': 8, 'Vista House': 10, 'Haven Green Baptist Church': 3.5, 'Our Mother Lady of the Church': 3.5,
          'Metro Bank': 3, 'Ealing Town Hall': 4}

def add_building(e, ring, t):
    pts = [xy(p) for p in ring]
    if len(pts) > 1 and pts[0] == pts[-1]: pts = pts[:-1]
    if len(pts) < 3: return
    cx, cy = centroid(pts)
    if not inside(cx, cy, 25): return
    a = area(pts)
    if a < 6: return
    kind = t.get('building', 'yes'); name = t.get('name', '')
    if name in LEVELS: lv = LEVELS[name]
    elif 'building:levels' in t:
        try: lv = float(t['building:levels'])
        except ValueError: lv = 3
    elif kind in ('house', 'residential'): lv = 2.6 + rnd(e['id']) * 0.5
    elif kind == 'apartments': lv = 6
    elif kind in ('garages', 'shed', 'roof'): lv = 1
    elif a > 2500: lv = 4
    elif a > 600: lv = 3.4
    else: lv = 3 + round(rnd(e['id'])) * 1
    out['buildings'].append({'p': pts, 'l': round(lv, 1), 'k': kind, 'n': name, 'id': e['id']})

ROAD_W = {'primary': 11, 'secondary': 10, 'tertiary': 8.5, 'residential': 7, 'unclassified': 7, 'service': 4}
POI_KEYS = ('shop', 'amenity', 'leisure', 'tourism', 'office')
POI_AMENITY = {'restaurant', 'cafe', 'fast_food', 'pub', 'bar', 'bank', 'pharmacy', 'place_of_worship', 'cinema', 'post_office',
               'library', 'theatre', 'dentist', 'doctors', 'bureau_de_change', 'nightclub', 'ice_cream'}

for e in els:
    t = e.get('tags', {})
    if e['type'] == 'node':
        x, y = xy(e)
        if not inside(x, y): continue
        if t.get('natural') == 'tree': out['trees'].append([x, y])
        elif t.get('amenity') == 'bench': out['benches'].append([x, y, float(t.get('direction', -1)) if str(t.get('direction', '')).replace('.', '').isdigit() else -1])
        elif t.get('amenity') == 'waste_basket': out['bins'].append([x, y])
        elif t.get('barrier') == 'bollard': out['bollards'].append([x, y])
        elif t.get('amenity') == 'bicycle_parking': out['bikes'].append([x, y, int(t['capacity']) if t.get('capacity', '').isdigit() else 4])
        elif t.get('amenity') == 'post_box': out['postboxes'].append([x, y])
        elif t.get('amenity') == 'telephone': out['phones'].append([x, y])
        elif t.get('amenity') in ('bicycle_rental', 'escooter_rental'): out['hire'].append([x, y, t.get('operator', t.get('brand', ''))])
        elif t.get('highway') == 'bus_stop':
            r = stop_routes.get(e['id'], {})
            out['stops'].append({'x': x, 'y': y, 'name': t.get('name', ''), 'ref': t.get('local_ref', ''), 'routes': r, 'shelter': t.get('shelter', '')})
        elif t.get('highway') == 'crossing': out['crossings'].append([x, y, t.get('crossing', ''), t.get('crossing_ref', '')])
        elif t.get('highway') == 'traffic_signals': out['signals'].append([x, y])
        if t.get('name') and (t.get('shop') or t.get('amenity') in POI_AMENITY or t.get('tourism') in ('hotel', 'artwork') or t.get('leisure') == 'fitness_centre'):
            out['pois'].append({'x': x, 'y': y, 'n': t['name'], 'c': t.get('shop') and 'shop' or t.get('amenity') or t.get('leisure') or t.get('tourism'), 's': t.get('shop', ''), 'cu': t.get('cuisine', ''), 'os': t.get('outdoor_seating', '')})
        continue
    if e['type'] == 'relation':
        if 'building' in t:
            for m in e.get('members', []):
                if m.get('role') == 'outer' and m.get('geometry'): add_building(e, m['geometry'], t)
        elif t.get('leisure') == 'park' or t.get('landuse') in ('grass', 'village_green'):
            # stitch the outer ways into rings
            ways = [[xy(p) for p in m['geometry']] for m in e.get('members', []) if m.get('role') in ('outer', '') and m.get('geometry')]
            while ways:
                ring = ways.pop(0)
                grew = True
                while grew and ring[0] != ring[-1]:
                    grew = False
                    for w in ways:
                        if w[0] == ring[-1]: ring += w[1:]
                        elif w[-1] == ring[-1]: ring += w[-2::-1]
                        else: continue
                        ways.remove(w); grew = True; break
                if len(ring) > 3 and any(inside(x, y, 20) for x, y in ring):
                    out['areas'].append({'p': ring[:-1] if ring[0] == ring[-1] else ring, 'k': 'grass', 'n': t.get('name', '')})
        continue
    g = e.get('geometry')
    if not g: continue
    pts = [xy(p) for p in g]
    if not any(inside(x, y, 20) for x, y in pts): continue
    closed = len(pts) > 3 and pts[0] == pts[-1]
    if 'building' in t:
        add_building(e, g, t)
        if t.get('name') and (t.get('shop') or t.get('amenity') in POI_AMENITY):
            cx, cy = centroid(pts[:-1])
            out['pois'].append({'x': round(cx, 1), 'y': round(cy, 1), 'n': t['name'], 'c': t.get('shop') and 'shop' or t.get('amenity'), 's': t.get('shop', ''), 'cu': t.get('cuisine', ''), 'os': '', 'b': e['id']})
    elif 'highway' in t:
        hw = t['highway']
        if closed and (t.get('area') == 'yes' or hw == 'pedestrian'):
            out['areas'].append({'p': pts[:-1], 'k': 'paved'})
        elif hw in ROAD_W:
            if t.get('tunnel') == 'yes' or t.get('covered') == 'yes' or t.get('service') == 'parking_aisle': continue
            lanes = int(t['lanes']) if t.get('lanes', '').isdigit() else 0
            w = ROAD_W[hw] if not lanes else max(ROAD_W[hw] * 0.6, lanes * 3.4)
            if t.get('oneway') == 'yes' and not lanes: w *= 0.7
            out['roads'].append({'p': pts, 'w': round(w, 1), 'k': hw, 'n': t.get('name', ''), 'o': 1 if t.get('oneway') == 'yes' else 0, 'bus': 1 if hw in ('primary', 'secondary', 'tertiary') else 0})
        elif hw in ('footway', 'pedestrian', 'path', 'steps', 'cycleway'):
            if t.get('indoor') or t.get('level') not in (None, '0') or t.get('tunnel') or t.get('covered') == 'yes': continue
            out['paths'].append({'p': pts, 'k': t.get('footway', hw), 'n': t.get('name', '')})
    elif t.get('leisure') == 'park' or t.get('landuse') in ('grass', 'village_green') or t.get('leisure') == 'garden' or t.get('natural') == 'grass':
        if closed: out['areas'].append({'p': pts[:-1], 'k': 'grass', 'n': t.get('name', '')})
    elif t.get('railway') in ('rail', 'subway', 'light_rail'):
        if t.get('tunnel') == 'yes': continue
        out['rails'].append({'p': pts, 'k': t['railway'], 'n': t.get('name', ''), 's': t.get('service', '')})
    elif t.get('railway') == 'platform' or t.get('public_transport') == 'platform':
        if closed and len(pts) > 4: out['platforms'].append({'p': pts[:-1], 'ref': t.get('ref', t.get('name', ''))})

seen = set(); uniq = []
for a in out['areas']:
    key = (a['k'], a.get('n', ''), len(a['p']), round(sum(p[0] for p in a['p'])))
    if key not in seen: seen.add(key); uniq.append(a)
out['areas'] = uniq
out['bounds'] = [X0, X1, Y0, Y1]
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'), ensure_ascii=False)
print({k: len(v) for k, v in out.items()})
for s in out['stops']: print(s['ref'], s['name'], sorted(s['routes'].items()))
