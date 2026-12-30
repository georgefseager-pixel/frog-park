"""Pull everything the game needs out of the OpenStreetMap extract: places, sites, postcodes, areas."""
import osmium, pickle, re, sys, time
from common import p

KEYS = ('shop', 'amenity', 'tourism', 'leisure', 'historic', 'railway', 'military', 'healthcare', 'office',
        'craft', 'place', 'addr:postcode', 'landuse', 'building', 'emergency', 'public_transport')
KEEP = ('shop', 'amenity', 'tourism', 'leisure', 'historic', 'railway', 'military', 'healthcare', 'office',
        'craft', 'place', 'name', 'brand', 'building', 'landuse', 'emergency', 'station', 'religion',
        'building:levels', 'disused', 'operator', 'public_transport')
SKIP_AMENITY = {'bench', 'waste_basket', 'parking', 'parking_space', 'bicycle_parking', 'post_box', 'telephone', 'recycling',
                'vending_machine', 'atm', 'toilets', 'drinking_water', 'shelter', 'grit_bin', 'motorcycle_parking', 'clock',
                'charging_station', 'bicycle_rental', 'fountain', 'taxi', 'car_club', 'parking_entrance', 'waste_disposal'}
PC = re.compile(r'^([A-Z]{1,2}\d[A-Z\d]?) ?(\d[A-Z]{2})$')
wkb = osmium.geom.WKBFactory()
places, sites, posts, areas = [], [], [], []
t0 = time.time()


def useful(t):
    if 'shop' in t or 'healthcare' in t or 'military' in t or 'craft' in t or 'office' in t: return True
    if t.get('amenity') and t['amenity'] not in SKIP_AMENITY: return True
    if t.get('tourism') in ('hotel', 'museum', 'gallery', 'attraction', 'hostel', 'zoo', 'theme_park'): return True
    if t.get('leisure') in ('stadium', 'sports_centre', 'fitness_centre', 'marina', 'garden', 'park'): return True
    if t.get('railway') in ('station', 'halt'): return True
    return t.get('historic') in ('castle', 'monument', 'palace', 'fort', 'ship', 'manor')


src = sys.argv[1] if len(sys.argv) > 1 else p('osm', 'london.pbf')
fp = osmium.FileProcessor(src).with_areas(osmium.filter.KeyFilter(*KEYS)).with_filter(osmium.filter.KeyFilter(*KEYS))
for o in fp:
    t = o.tags
    if o.is_node():
        if not o.location.valid(): continue
        x, y, g = o.location.lon, o.location.lat, None
    elif o.is_area():
        try: g = bytes.fromhex(wkb.create_multipolygon(o))
        except Exception: continue
        r = next(iter(o.outer_rings())); n = [(a.lon, a.lat) for a in r]
        x = sum(a for a, _ in n) / len(n); y = sum(b for _, b in n) / len(n)
    else:
        continue
    pc = t.get('addr:postcode')
    if pc:
        m = PC.match(pc.strip().upper())
        if m: posts.append((m[1] + ' ' + m[2], x, y))
    tags = {k: t[k] for k in KEEP if k in t}
    if t.get('place') in ('suburb', 'neighbourhood', 'quarter', 'town', 'village', 'hamlet', 'locality', 'island') and 'name' in t:
        areas.append((t['name'], t['place'], x, y))
    if useful(tags):
        (sites if g is not None and 'building' not in tags else places).append((tags, x, y, g))
pickle.dump({'places': places, 'sites': sites, 'posts': posts, 'areas': areas}, open(p('osm.pkl'), 'wb'))
print(len(places), 'places', len(sites), 'sites', len(posts), 'postcode tags', len({a for a, _, _ in posts}), 'unique',
      len({a[:-2] for a, _, _ in posts}), 'sectors', len(areas), 'areas', round(time.time() - t0), 's')
