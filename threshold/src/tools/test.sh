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
  log="$OUT/$(echo "$1" | tr ':/' '__').log"
  if [ "$1" = deploy ]; then
    timeout 120 bash tests/test_deploy.sh >"$log" 2>&1
  else
    timeout 300 godot --headless --path . --script tests/run.gd -- "$1" >"$log" 2>&1
  fi
  code=$?
  grep -v -E "^(Godot Engine|OpenGL|$)" "$log"
  if [ $code != 0 ] || grep -q "SCRIPT ERROR" "$log"; then echo "$1" >>"$OUT/failed"; fi
}
export -f run_one
{
  godot --headless --path . --script tests/run.gd -- --list | sed -n 's/^test //p'
  [ -f tests/test_deploy.sh ] && echo deploy
} | grep -F -- "${1:-}" >"$OUT/names"
[ -s "$OUT/names" ] || { echo "No tests found."; exit 1; }
xargs -P "$(nproc)" -I{} bash -c 'run_one "$1"' _ {} <"$OUT/names"
if [ -f "$OUT/failed" ]; then
  echo "FAILED:"; sort "$OUT/failed"
  exit 1
fi
echo "All $(wc -l <"$OUT/names") tests passed."
