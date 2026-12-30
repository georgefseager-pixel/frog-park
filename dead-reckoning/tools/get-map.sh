#!/bin/bash
# Copy the built map back from the published site into web/map/, so the game runs locally.
set -e
cd "$(dirname "$0")/.."; git fetch -q origin gh-pages
git archive origin/gh-pages dead-reckoning/map | tar -x -C web --strip-components=1
du -sh web/map
