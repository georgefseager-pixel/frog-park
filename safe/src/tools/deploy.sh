#!/usr/bin/env bash
# Builds with the next number and pushes to gh-pages, touching safe/ only.   bash tools/deploy.sh "what changed"
set -euo pipefail
cd "$(dirname "$0")/.."; src=$PWD; repo=$(git rev-parse --show-toplevel); tree=${PAGES_TREE:-$(mktemp -d)/pages}
git -C "$repo" fetch -q origin gh-pages
[ -e "$tree/.git" ] || { git -C "$repo" worktree add -q --no-checkout --detach "$tree" origin/gh-pages; git -C "$tree" sparse-checkout set safe; }
git -C "$tree" checkout -q --detach origin/gh-pages
n=$(( $(cat "$tree/safe/version.txt" 2>/dev/null || echo 0) + 1 ))
node tools/build.mjs "$n"
mkdir -p "$tree/safe"; for f in index.html game.js style.css version.txt manifest.webmanifest fonts icons pictures models sounds; do rm -rf "${tree:?}/safe/$f"; cp -r "../$f" "$tree/safe/$f"; done
cd "$tree"; git add -A safe; if git diff --cached --name-only | grep -v '^safe/'; then echo "Something outside safe/ changed. Stopping."; exit 1; fi
git commit -q -m "S.A.F.E. build $n: ${1:-update}" ${TRAILER:+-m "$TRAILER"}
for try in 1 2 3 4; do git push -q origin HEAD:gh-pages && { echo "pushed build $n"; exit 0; }; sleep $((try * 2)); git fetch -q origin gh-pages; git merge -q --no-edit origin/gh-pages; done; exit 1
