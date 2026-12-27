#!/bin/bash
# Tests, builds, checks and publishes to gh-pages. Never forces a push.
# Usage: tools/deploy.sh "what changed"
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=$PWD; GAME=$(cd .. && pwd); REPO=$(git rev-parse --show-toplevel)
SITE=https://georgefseager-pixel.github.io/frog-park/threshold
stop() { echo "STOPPED: $*"; exit 1; }
[ "$(git branch --show-current)" = gh-pages ] || stop "not on gh-pages."

echo "1. Tests"
tools/test.sh | grep -v "^ok" || stop "tests failed."
[ "${PIPESTATUS[0]}" = 0 ] || stop "tests failed."

echo "2. Latest gh-pages"
tools/check_scope.sh "$REPO" origin/gh-pages || stop "something outside threshold/ changed."
git add -A "$GAME"
git diff --cached --quiet || git commit -q -m "Threshold: ${1:-work in progress}

${TRAILER:-}"
git fetch -q origin gh-pages
git merge -q --no-edit origin/gh-pages || stop "could not combine with the latest gh-pages."

echo "3. Build number"
OLD=$(cat "$GAME/version.txt" 2>/dev/null || echo 0)
N=$((OLD + 1)); echo "   build $N"

echo "4. Export"
OUT=$SRC/.export
rm -rf "$OUT"
tools/build.sh "$OUT" "$N" || stop "the export failed."
echo "$N" >"$OUT/version.txt"

echo "5. Phone check"
SHOTS=${SHOTS:-$(mktemp -d)}; mkdir -p "$SHOTS"
# Kept in a file: after "|| true" the failure would be forgotten.
CODE=0; node tests/phone_test.js "$OUT" "$SHOTS" >"$SHOTS/said.txt" 2>&1 || CODE=$?
grep -v "^ok" "$SHOTS/said.txt" || true
[ "$CODE" = 0 ] || stop "the phone check failed. Pictures are in $SHOTS"
cp "$OUT"/* "$GAME/"

echo "6. Only our files"
tools/check_scope.sh "$REPO" origin/gh-pages || stop "something outside threshold/ changed."

echo "7. Push"
git add -A "$GAME"
git commit -q -m "Threshold build $N: ${1:-work in progress}

${TRAILER:-}"
git push origin HEAD:gh-pages || stop "the push was refused."

echo "8. Waiting for the live site"
for _ in $(seq 60); do
  LIVE=$(curl -fsS "$SITE/version.txt?t=$(date +%s%N)" 2>/dev/null || true)
  [ "$LIVE" = "$N" ] && { echo "9. Build $N is live at $SITE/"; exit 0; }
  sleep 10
done
stop "pushed, but build $N isn't live after ten minutes. The site shows '${LIVE:-nothing}'."
