"""Turn map tags into what the game cares about: (kind, plain name, weight).

The weight settles which of several places in one building is the headline. A tag on the building itself
(rather than on a point inside it) gets a large bonus, so a café in a church crypt doesn't make it a café.
"""
FOOD = {'supermarket': ('Supermarket', 78), 'convenience': ('Corner shop', 57), 'bakery': ('Bakery', 55), 'butcher': ('Butcher', 55),
        'greengrocer': ('Greengrocer', 56), 'alcohol': ('Off-licence', 52), 'deli': ('Deli', 54), 'wholesale': ('Wholesaler', 60),
        'seafood': ('Fishmonger', 53), 'health_food': ('Health food shop', 54), 'frozen_food': ('Frozen food shop', 60),
        'pastry': ('Cake shop', 50), 'confectionery': ('Sweet shop', 50), 'beverages': ('Drinks shop', 50), 'cheese': ('Cheese shop', 50),
        'farm': ('Farm shop', 55), 'food': ('Food shop', 55), 'chocolate': ('Sweet shop', 48), 'wine': ('Off-licence', 50),
        'spices': ('Food shop', 50), 'nuts': ('Food shop', 50), 'dairy': ('Dairy', 50), 'newsagent': ('Newsagent', 45)}
TOOLS = {'doityourself': ('DIY store', 74), 'hardware': ('Hardware shop', 66), 'trade': ('Trade supplies', 66),
         'building_materials': ("Builders' merchant", 70), 'garden_centre': ('Garden centre', 62), 'car_repair': ('Garage', 58),
         'car_parts': ('Car parts shop', 58), 'tyres': ('Tyre shop', 57), 'bicycle': ('Bike shop', 56), 'electrical': ('Electrical supplies', 60),
         'locksmith': ('Locksmith', 58), 'tool_hire': ('Tool hire', 68), 'paint': ('Paint shop', 52), 'motorcycle_repair': ('Garage', 56),
         'motorcycle': ('Motorbike shop', 52), 'plumbing': ('Plumbing supplies', 58), 'timber': ('Timber yard', 66)}
GEAR = {'outdoor': ('Outdoor shop', 64), 'sports': ('Sports shop', 60), 'department_store': ('Department store', 66),
        'fishing': ('Fishing shop', 60), 'military_surplus': ('Army surplus', 68), 'army_surplus': ('Army surplus', 68), 'boat': ('Boat shop', 55),
        'scuba_diving': ('Diving shop', 58)}
TECH = {'electronics': ('Electronics shop', 56), 'mobile_phone': ('Phone shop', 45), 'computer': ('Computer shop', 54), 'hifi': ('Hi-fi shop', 48),
        'camera': ('Camera shop', 48), 'radiotechnics': ('Radio shop', 60)}
SHOP = {'mall': ('Shopping centre', 82), 'hairdresser': ('Hairdresser', 26), 'beauty': ('Beauty salon', 24), 'clothes': ('Clothes shop', 34),
        'shoes': ('Shoe shop', 32), 'charity': ('Charity shop', 34), 'furniture': ('Furniture shop', 34), 'estate_agent': ('Estate agent', 22),
        'optician': ('Optician', 34), 'dry_cleaning': ('Dry cleaner', 24), 'laundry': ('Launderette', 26), 'betting': ('Betting shop', 22),
        'bookmaker': ('Betting shop', 22), 'florist': ('Florist', 26), 'books': ('Bookshop', 32), 'gift': ('Gift shop', 26),
        'jewelry': ('Jeweller', 26), 'car': ('Car showroom', 44), 'pet': ('Pet shop', 40), 'toys': ('Toy shop', 28), 'variety_store': ('Discount shop', 48),
        'general': ('General store', 48), 'stationery': ('Stationer', 28), 'kitchen': ('Kitchen shop', 28), 'vacant': ('Empty shop', 10),
        'tattoo': ('Tattoo studio', 24), 'pawnbroker': ('Pawnbroker', 28), 'storage_rental': ('Storage units', 46), 'chemist': None,
        'interior_decoration': ('Homeware shop', 28), 'houseware': ('Homeware shop', 34), 'art': ('Art shop', 24), 'funeral_directors': ('Undertaker', 26),
        'massage': ('Massage studio', 20), 'cosmetics': ('Cosmetics shop', 26), 'tobacco': ('Tobacconist', 26), 'e-cigarette': ('Vape shop', 24),
        'travel_agency': ('Travel agent', 20), 'copyshop': ('Print shop', 24), 'fabric': ('Fabric shop', 28), 'bed': ('Bed shop', 30),
        'carpet': ('Carpet shop', 26), 'second_hand': ('Second-hand shop', 32), 'antiques': ('Antiques shop', 28), 'music': ('Music shop', 26),
        'musical_instrument': ('Music shop', 26), 'tailor': ('Tailor', 26), 'party': ('Party shop', 24), 'baby_goods': ('Baby shop', 36)}
AMENITY = {
    'pharmacy': ('medicine', 'Chemist', 70), 'hospital': ('medicine', 'Hospital', 95), 'clinic': ('medicine', 'Clinic', 67),
    'doctors': ('medicine', 'GP surgery', 68), 'dentist': ('medicine', 'Dentist', 50), 'veterinary': ('medicine', 'Vet', 58),
    'ambulance_station': ('medicine', 'Ambulance station', 76), 'fuel': ('fuel', 'Petrol station', 90),
    'police': ('arms', 'Police station', 98), 'prison': ('arms', 'Prison', 98), 'fire_station': ('tools', 'Fire station', 92),
    'library': ('learning', 'Library', 62), 'school': ('learning', 'School', 75), 'college': ('learning', 'College', 74),
    'university': ('learning', 'University', 73), 'kindergarten': ('learning', 'Nursery', 48), 'marketplace': ('food', 'Market', 64),
    'restaurant': ('eats', 'Restaurant', 40), 'cafe': ('eats', 'Café', 39), 'pub': ('eats', 'Pub', 46), 'bar': ('eats', 'Bar', 38),
    'fast_food': ('eats', 'Takeaway', 38), 'food_court': ('eats', 'Food court', 44), 'ice_cream': ('eats', 'Ice cream shop', 34),
    'nightclub': ('eats', 'Nightclub', 38), 'place_of_worship': ('worship', 'Place of worship', 80), 'bus_station': ('station', 'Bus station', 80),
    'community_centre': ('civic', 'Community centre', 52), 'townhall': ('civic', 'Town hall', 76), 'courthouse': ('civic', 'Court', 76),
    'post_office': ('civic', 'Post office', 44), 'social_facility': ('civic', 'Community service', 50), 'nursing_home': ('home', 'Care home', 50),
    'bank': ('office', 'Bank', 40), 'theatre': ('landmark', 'Theatre', 66), 'cinema': ('landmark', 'Cinema', 66),
    'arts_centre': ('landmark', 'Arts centre', 62), 'embassy': ('civic', 'Embassy', 72), 'social_centre': ('civic', 'Club', 40),
    'post_depot': ('industry', 'Sorting office', 60), 'crematorium': ('civic', 'Crematorium', 60), 'studio': ('office', 'Studio', 40),
    'conference_centre': ('landmark', 'Conference centre', 62), 'car_rental': ('station', 'Car hire', 40), 'casino': ('landmark', 'Casino', 50),
    'gym': ('civic', 'Gym', 40), 'food_bank': ('food', 'Food bank', 62), 'events_venue': ('landmark', 'Events hall', 52)}
FAITH = {'christian': 'Church', 'muslim': 'Mosque', 'jewish': 'Synagogue', 'hindu': 'Temple', 'sikh': 'Gurdwara', 'buddhist': 'Temple'}
SITES = {'hospital', 'school', 'college', 'university', 'police', 'prison', 'fuel', 'bus_station', 'ambulance_station', 'fire_station'}

# Building types as Overture names them.
CLASS = {}


def _c(kind, what, *names):
    for n in names: CLASS[n] = (kind, what)


_c('home', 'House', 'house', 'semidetached_house', 'detached', 'bungalow', 'semi', 'cabin', 'farmhouse', 'ger', 'stilt_house', 'trullo')
_c('home', 'Terraced houses', 'terrace')
_c('home', 'Flats', 'apartments')
_c('home', 'Homes', 'residential', 'static_caravan', 'dwelling_house')
_c('home', 'Halls of residence', 'dormitory')
_c('home', 'Houseboat', 'houseboat')
_c('shop', 'Shop', 'retail', 'shop', 'kiosk', 'store', 'mall')
_c('food', 'Supermarket', 'supermarket')
_c('office', 'Offices', 'office', 'commercial', 'bank')
_c('industry', 'Warehouse', 'warehouse', 'storage_tank', 'silo', 'hangar')
_c('industry', 'Industrial unit', 'industrial', 'factory', 'manufacture', 'digester', 'works')
_c('learning', 'School', 'school'); _c('learning', 'University building', 'university'); _c('learning', 'College', 'college')
_c('learning', 'Nursery', 'kindergarten'); _c('learning', 'Library', 'library')
_c('worship', 'Church', 'church', 'chapel', 'cathedral', 'monastery', 'convent', 'presbytery')
_c('worship', 'Mosque', 'mosque'); _c('worship', 'Synagogue', 'synagogue'); _c('worship', 'Temple', 'temple', 'shrine')
_c('worship', 'Place of worship', 'religious')
_c('medicine', 'Hospital building', 'hospital'); _c('medicine', 'Clinic', 'clinic', 'medical')
_c('hotel', 'Hotel', 'hotel', 'motel', 'guest_house', 'hostel')
_c('station', 'Station', 'train_station', 'transportation'); _c('station', 'Bus garage', 'bus_garage')
_c('outbuilding', 'Garage', 'garage', 'garages', 'carport'); _c('outbuilding', 'Shed', 'shed', 'hut', 'outbuilding', 'beach_hut', 'allotment_house')
_c('outbuilding', 'Canopy', 'roof'); _c('outbuilding', 'Service building', 'service', 'transformer_tower', 'toilets', 'guardhouse', 'boathouse')
_c('outbuilding', 'Car park', 'parking'); _c('outbuilding', 'Shelter', 'shelter')
_c('farm', 'Farm building', 'farm', 'farm_auxiliary', 'barn', 'stable', 'cowshed', 'sty', 'slurry_tank', 'agricultural')
_c('farm', 'Greenhouse', 'greenhouse', 'glasshouse')
_c('civic', 'Public building', 'civic', 'public', 'government', 'post_office'); _c('tools', 'Fire station', 'fire_station')
_c('civic', 'Sports hall', 'sports_hall', 'sports_centre', 'pavilion'); _c('landmark', 'Stadium', 'stadium', 'grandstand')
_c('arms', 'Barracks', 'barracks', 'military'); _c('arms', 'Bunker', 'bunker'); _c('landmark', 'Theatre', 'theatre')
_c('landmark', 'Museum', 'museum'); _c('landmark', 'Castle', 'castle', 'palace')
SUBTYPE = {'residential': ('home', 'Homes'), 'commercial': ('office', 'Offices'), 'outbuilding': ('outbuilding', 'Shed'),
           'education': ('learning', 'School'), 'industrial': ('industry', 'Industrial unit'), 'religious': ('worship', 'Place of worship'),
           'service': ('outbuilding', 'Service building'), 'civic': ('civic', 'Public building'), 'medical': ('medicine', 'Clinic'),
           'agricultural': ('farm', 'Farm building'), 'entertainment': ('landmark', 'Venue'), 'transportation': ('station', 'Railway building'),
           'military': ('arms', 'Military building')}

# 1 (a stiff breeze) to 5 (a fortress). By plain name first, then by kind.
STRENGTH_WHAT = {'Prison': 5, 'Castle': 5, 'Barracks': 5, 'Bunker': 5, 'Police station': 4, 'Hospital': 3, 'Shopping centre': 2, 'Fire station': 4,
                 'Church': 4, 'Flats': 3, 'House': 2, 'Terraced houses': 2, 'Homes': 2, 'Halls of residence': 3, 'Houseboat': 3, 'Warehouse': 4,
                 'Supermarket': 2, 'DIY store': 3, "Builders' merchant": 3, 'Bank': 4, 'Court': 4, 'Greenhouse': 1, 'Canopy': 1, 'Shelter': 1,
                 'Shed': 1, 'Garage': 2, 'Pub': 3, 'Library': 3, 'Market': 1, 'Storage units': 4, 'Embassy': 4, 'Car park': 3, 'Town hall': 4}
STRENGTH_KIND = {'home': 2, 'food': 2, 'eats': 2, 'medicine': 3, 'tools': 3, 'fuel': 1, 'arms': 4, 'gear': 2, 'tech': 2, 'learning': 3, 'worship': 4,
                 'office': 3, 'industry': 3, 'station': 3, 'farm': 2, 'shop': 2, 'landmark': 3, 'outbuilding': 1, 'hotel': 3, 'civic': 3, 'unknown': 2}


def kind_of(t):
    """(kind, what, weight) for a tagged place, or None if the game has no use for it."""
    a, s = t.get('amenity'), t.get('shop')
    if t.get('military') in ('barracks', 'base', 'office', 'naval_base', 'airfield', 'depot', 'training_area'):
        return ('arms', 'Barracks', 97) if t['military'] != 'training_area' else None
    if a in AMENITY:
        k, w, n = AMENITY[a]
        if a == 'place_of_worship': w = FAITH.get(t.get('religion'), w)
        return k, w, n
    if t.get('railway') in ('station', 'halt'):
        return 'station', 'Underground station' if t.get('station') == 'subway' else 'Station', 85
    if s:
        if s in ('weapons', 'guns', 'hunting'): return 'arms', 'Gun shop', 99
        if s in ('chemist', 'medical_supply'): return 'medicine', 'Chemist' if s == 'chemist' else 'Medical supplies', 68
        for kind, d in (('food', FOOD), ('tools', TOOLS), ('gear', GEAR), ('tech', TECH)):
            if s in d: return (kind,) + d[s]
        return ('shop',) + (SHOP.get(s) or ('Shop', 28))
    if t.get('building') == 'palace': return 'landmark', 'Palace', 90
    if t.get('tourism') in ('hotel', 'hostel', 'guest_house'): return 'hotel', 'Hotel' if t['tourism'] == 'hotel' else 'Hostel', 55
    if t.get('tourism') in ('museum', 'gallery', 'attraction', 'zoo', 'theme_park'):
        return 'landmark', {'museum': 'Museum', 'gallery': 'Gallery', 'zoo': 'Zoo'}.get(t['tourism'], 'Landmark'), 72 if t['tourism'] != 'gallery' else 45
    if t.get('historic') in ('castle', 'palace', 'fort', 'manor'): return 'landmark', 'Castle' if t['historic'] in ('castle', 'fort') else 'Landmark', 83
    if t.get('historic') == 'ship': return 'landmark', 'Ship', 83
    if t.get('leisure') == 'stadium': return 'landmark', 'Stadium', 84
    if t.get('leisure') == 'sports_centre': return 'civic', 'Sports centre', 56
    if t.get('leisure') == 'fitness_centre': return 'civic', 'Gym', 40
    h = t.get('healthcare')
    if h in ('hospital', 'clinic', 'doctor', 'pharmacy', 'dentist', 'centre', 'laboratory'):
        return 'medicine', {'hospital': 'Hospital', 'doctor': 'GP surgery', 'pharmacy': 'Chemist', 'dentist': 'Dentist'}.get(h, 'Clinic'), 60
    if t.get('craft'): return ('eats', 'Brewery', 48) if t['craft'] in ('brewery', 'distillery') else ('industry', 'Workshop', 42)
    if t.get('office'): return 'office', 'Offices', 20
    return None
