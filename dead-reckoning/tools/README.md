# Building the map

Needs Python 3 with `pyarrow s3fs shapely numpy scipy numba osmium mapbox-vector-tile`, and about 2 GB of space.

```
export DR_WORK=/somewhere/roomy      # downloads and work files
python tools/fetch.py                # Overture layers and the OpenStreetMap extract, a few minutes
tools/build.sh web/map/1             # about five minutes
```

| Step | What it does |
|---|---|
| `fetch.py` | Downloads London from Overture Maps, and OpenStreetMap from BBBike |
| `osm_extract.py` | Pulls out shops, services, sites, postcodes and area names |
| `buildings.py` | Decides what each of 1.46 million buildings is, and its floors, strength and cover |
| `walk.py` | Counts what's within 800 m of each building along real streets |
| `check.py` | Prints how some famous places came out. Read it before publishing |
| `search.py` | Search list, postcodes, labels and the London outline |
| `tiles.py` | The map tiles. `sample` as a second argument builds a few |
| `crowd.py` | How busy each 250 m square was, which sets how dangerous it is now |
| `streets.py` | The streets people walk along, in 2 km squares, in `web/map/streets-1/` |

`kinds.py` is where map tags become game terms.

The result is a derived database under the Open Database Licence. Credit OpenStreetMap contributors and Overture Maps Foundation.
