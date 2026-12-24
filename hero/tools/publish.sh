#!/bin/bash
# Commit, push the branch, put dist/ in hero/ on gh-pages and wait until it's live. bash tools/publish.sh "message file"
# Touches nothing on gh-pages outside hero/, and never main.
set -e; cd "$(git rev-parse --show-toplevel)"; B=$(git branch --show-current); [ "$B" != main ]
git add hero; git commit -q -F "$1" || true; git push -q origin "$B"; git fetch -q origin gh-pages
X=$(mktemp -u); export GIT_INDEX_FILE=$X; git read-tree origin/gh-pages; git ls-files hero | git update-index --force-remove --stdin
(cd hero/dist && find . -type f | sed 's|^\./||') | while read -r f; do printf '100644 %s\thero/%s\n' "$(git hash-object -w "hero/dist/$f")" "$f"; done | git update-index --index-info
C=$(git commit-tree "$(git write-tree)" -p origin/gh-pages -F "$1"); unset GIT_INDEX_FILE; rm -f "$X"
[ "$(git diff --name-only origin/gh-pages "$C" | grep -vc '^hero/')" = 0 ] || { echo 'would touch other files, stopping'; exit 1; }
git push -q origin "$C:refs/heads/gh-pages"; J=$(grep -o 'assets/index-[^"]*\.js' hero/dist/index.html | head -1)
for _ in $(seq 1 18); do curl -s "https://georgefseager-pixel.github.io/frog-park/hero/?x=$RANDOM" | grep -q "$J" && echo live && exit 0; sleep 4; done; echo 'not live yet'
