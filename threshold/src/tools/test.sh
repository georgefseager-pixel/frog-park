#!/bin/bash
# Runs every test, several at a time. Usage: tools/test.sh [part of a test name]
cd "$(dirname "$0")/.." || exit 1
bash tools/setup.sh >/dev/null || exit 1
OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT
export OUT
godot --headless --path . --import >"$OUT/import" 2>&1
if grep -E "SCRIPT ERROR|Parse Error|Compile Error" -A2 "$OUT/import"; then exit 1; fi
run_one() {
  log="$OUT/$(echo "$1" | tr ':/ ' '___' | cut -c1-80).log"
  if [ "$1" = deploy ]; then
    timeout 120 bash tests/test_deploy.sh >"$log" 2>&1
  else
    timeout 300 godot --headless --path . --script tests/run.gd -- $1 >"$log" 2>&1
  fi
  code=$?
  grep -v -E "^(Godot Engine|OpenGL|$)" "$log"
  # Nothing may go missing: every test that was asked for has to say it was fine.
  if [ $code != 0 ] || grep -q "SCRIPT ERROR" "$log" || { [ "$1" != deploy ] && [ "$(grep -c "^ok" "$log")" != "$(echo "$1" | wc -w)" ]; }; then
    { grep "^FAIL" "$log" || echo "$1"; } >>"$OUT/failed"
  fi
}
export -f run_one
{
  godot --headless --path . --script tests/run.gd -- --list | sed -n 's/^test //p'
  [ -f tests/test_deploy.sh ] && echo deploy
} | grep -F -- "${1:-}" >"$OUT/names"
[ -s "$OUT/names" ] || { echo "No tests found."; exit 1; }
# Slow tests get a run of their own. Quick ones share one for each file, because starting up takes a second.
SLOW='^test_(pairs|floors|preview|rooms|running|paths)\.gd|^deploy'
{
  grep -E "$SLOW" "$OUT/names"
  grep -vE "$SLOW" "$OUT/names" | awk -F: '{l[$1] = l[$1] $0 " "} END {for (k in l) print l[k]}'
} >"$OUT/batches"
xargs -d '\n' -P "$(nproc)" -I{} bash -c 'run_one "$1"' _ {} <"$OUT/batches"
if [ -f "$OUT/failed" ]; then
  echo "FAILED:"; sort "$OUT/failed"
  exit 1
fi
echo "All $(wc -l <"$OUT/names") tests passed."
