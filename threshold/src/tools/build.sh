#!/bin/bash
# Exports the web build. Usage: tools/build.sh <folder> [build number]
set -e
cd "$(dirname "$0")/.."
bash tools/setup.sh >/dev/null
OUT=$(realpath -m "$1"); N=${2:-}
if [ -n "$N" ]; then echo "$N" >data/build.txt; fi
mkdir -p "$OUT"
LOG=$(mktemp)
godot --headless --path . --import >"$LOG" 2>&1
godot --headless --path . --export-release "Web" "$OUT/index.html" >>"$LOG" 2>&1 || { cat "$LOG"; exit 1; }
if grep -E "SCRIPT ERROR|Parse Error|^ERROR" -A3 "$LOG"; then exit 1; fi
[ -n "$N" ] && sed -i "s/%BUILD%/$N/" "$OUT/index.html"
[ -s "$OUT/index.pck" ] && [ -s "$OUT/index.wasm" ]
