"""Shared settings for the map pipeline. Work files live outside the repository."""
import math, os, numpy as np

WORK = os.environ.get('DR_WORK', os.path.expanduser('~/dr-work'))
OVERTURE = 'overturemaps-us-west-2/release/2026-12-16.0'
OSM_URL = 'https://download.bbbike.org/osm/bbbike/London/London.osm.pbf'
BOX = (-0.51, 51.28, 0.34, 51.70)          # Greater London, with nothing to spare

# Local metres, measured from the south-west corner. Good to well under 1% across London.
LON0, LAT0 = -0.53, 51.27
KX = 111320 * math.cos(math.radians(51.5))
KY = 111250


def to_m(c):
    return np.column_stack([(c[:, 0] - LON0) * KX, (c[:, 1] - LAT0) * KY])


def to_ll(c):
    return np.column_stack([c[:, 0] / KX + LON0, c[:, 1] / KY + LAT0])


def p(*a):
    return os.path.join(WORK, *a)


# What a building is, as the game sees it. The numbers are saved in tiles and saves: only ever add.
KINDS = ['unknown', 'home', 'food', 'eats', 'medicine', 'tools', 'fuel', 'arms', 'gear', 'tech',
         'learning', 'worship', 'office', 'industry', 'station', 'farm', 'shop', 'landmark', 'outbuilding', 'hotel',
         'civic']
K = {k: i for i, k in enumerate(KINDS)}
