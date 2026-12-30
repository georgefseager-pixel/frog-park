#!/bin/bash
# Rebuild the whole map from downloaded data (run tools/fetch.py first). About ten minutes.
#   DR_WORK=/somewhere/roomy tools/build.sh web/map/1
set -e
cd "$(dirname "$0")/.."; OUT=${1:-web/map/1}; PY=${PYTHON:-python3}
[ -f "$DR_WORK/osm.pkl" ] || $PY tools/osm_extract.py
$PY tools/buildings.py
$PY tools/walk.py
$PY tools/check.py
$PY tools/search.py "$OUT"
$PY tools/tiles.py "$OUT"
$PY tools/crowd.py "$OUT"
mkdir -p "$OUT/../streets-1"; $PY tools/streets.py "$OUT/../streets-1"
