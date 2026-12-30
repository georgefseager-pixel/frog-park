#!/bin/bash
# Publish web/ to gh-pages, in dead-reckoning/ and nowhere else.   tools/publish.sh "What changed"
set -e
cd "$(dirname "$0")/.."; HERE=$PWD; MSG=${1:?Say what changed}
[ -f web/map/1/labels.json.gz ] && KEEP=() || KEEP=(--exclude=/map)      # no local map: leave the published one be
W=$(mktemp -d); trap 'cd "$HERE"; git worktree remove --force "$W" 2>/dev/null || true' EXIT
for try in 1 2 3; do
  git fetch -q origin gh-pages; git worktree remove --force "$W" 2>/dev/null || true
  git worktree add -q --detach "$W" origin/gh-pages; mkdir -p "$W/dead-reckoning"
  if command -v rsync >/dev/null; then rsync -a --delete "${KEEP[@]}" web/ "$W/dead-reckoning/"
  else (cd "$W/dead-reckoning" && find . -mindepth 1 -maxdepth 1 $( [ ${#KEEP[@]} -gt 0 ] && echo '! -name map' ) -exec rm -rf {} +); (cd web && tar -c $( [ ${#KEEP[@]} -gt 0 ] && echo '--exclude=./map' ) .) | tar -x -C "$W/dead-reckoning"; fi
  cd "$W"; git add -A
  if git diff --cached --name-only | grep -qv '^dead-reckoning/'; then echo 'Something outside dead-reckoning/ would change. Stopped.'; exit 1; fi
  if git diff --cached --quiet; then echo 'Nothing new to publish.'; exit 0; fi
  git commit -q -m "Dead Reckoning: $MSG" ${TRAILER:+-m "$TRAILER"}; git show --stat --oneline HEAD | tail -1
  git push -q origin HEAD:refs/heads/gh-pages && { echo 'Published.'; exit 0; }
  cd "$HERE"; echo 'Someone else published first; trying again.'
done
exit 1
