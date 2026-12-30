"""Download the London part of Overture Maps, the borough outlines, and the OpenStreetMap extract.

    python tools/fetch.py            everything
    python tools/fetch.py building   one layer
"""
import os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq, s3fs, shapely
from common import BOX, OSM_URL, OVERTURE, p

LAYERS = {
    'building': ('buildings', ['id', 'geometry', 'subtype', 'class', 'height', 'num_floors', 'names']),
    'segment': ('transportation', ['id', 'geometry', 'subtype', 'class', 'names']),
    'land_use': ('base', ['geometry', 'subtype', 'class', 'names']),
    'land_cover': ('base', ['geometry', 'subtype']),
    'water': ('base', ['geometry', 'subtype', 'class', 'names']),
    'place': ('places', ['geometry', 'names', 'taxonomy', 'confidence', 'operating_status', 'brand']),
    'division_area': ('divisions', ['geometry', 'names', 'subtype', 'class', 'country']),
}


def fetch(layer):
    theme, cols = LAYERS[layer]
    fs = s3fs.S3FileSystem(anon=True, client_kwargs={'region_name': 'us-west-2'}, default_fill_cache=False)

    def inside(b, whole=False):
        f = b.field
        if whole:
            return pc.and_(pc.and_(pc.greater(f('xmin'), BOX[0] - .05), pc.less(f('xmax'), BOX[2] + .05)),
                           pc.and_(pc.greater(f('ymin'), BOX[1] - .05), pc.less(f('ymax'), BOX[3] + .05)))
        return pc.and_(pc.and_(pc.less_equal(f('xmin'), BOX[2]), pc.greater_equal(f('xmax'), BOX[0])),
                       pc.and_(pc.less_equal(f('ymin'), BOX[3]), pc.greater_equal(f('ymax'), BOX[1])))

    def groups(path):
        m = pq.ParquetFile(fs.open(path, block_size=1 << 20)).metadata
        names = [m.row_group(0).column(i).path_in_schema for i in range(m.num_columns)]
        ix = {k: names.index('bbox.' + k) for k in ('xmin', 'xmax', 'ymin', 'ymax')}
        hit = []
        for r in range(m.num_row_groups):
            s = {k: m.row_group(r).column(i).statistics for k, i in ix.items()}
            if s['xmin'].min <= BOX[2] and s['xmax'].max >= BOX[0] and s['ymin'].min <= BOX[3] and s['ymax'].max >= BOX[1]:
                hit.append(r)
        return [(path, hit[i:i + 3]) for i in range(0, len(hit), 3)]

    def read(job):
        path, rg = job
        f = pq.ParquetFile(fs.open(path, block_size=1 << 22), pre_buffer=True)
        if layer == 'division_area':       # country-sized shapes: look before loading
            out = []
            for r in rg:
                b = f.read_row_group(r, columns=['bbox'])['bbox'].combine_chunks()
                k = inside(b, True)
                if pc.sum(k).as_py(): out.append(f.read_row_group(r, columns=cols).filter(k))
            return pa.concat_tables(out) if out else None
        t = f.read_row_groups(rg, columns=cols + ['bbox'])
        return t.filter(inside(t['bbox'].combine_chunks())).drop(['bbox'])

    files = fs.ls(f'{OVERTURE}/theme={theme}/type={layer}')
    with ThreadPoolExecutor(24) as ex: jobs = [j for g in ex.map(groups, files) for j in g]
    with ThreadPoolExecutor(10) as ex: t = pa.concat_tables([x for x in ex.map(read, jobs) if x is not None])
    os.makedirs(p('ov'), exist_ok=True)
    pq.write_table(t, p('ov', layer + '.parquet'))
    print(layer, t.num_rows)


if __name__ == '__main__':
    want = sys.argv[1:] or list(LAYERS) + ['osm']
    for w in want:
        if w == 'osm':
            os.makedirs(p('osm'), exist_ok=True)
            urllib.request.urlretrieve(OSM_URL, p('osm', 'london.pbf'))
            print('osm', os.path.getsize(p('osm', 'london.pbf')))
        else:
            fetch(w)
