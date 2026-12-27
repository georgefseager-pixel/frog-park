#!/bin/bash
# The deploy script must stop when a file outside threshold/ has changed.
CHECK=$(cd "$(dirname "$0")/.." && pwd)/tools/check_scope.sh
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T" || exit 1
git init -q -b gh-pages . && git config user.email t@example.com && git config user.name t
mkdir -p threshold other && echo a >threshold/a && echo b >other/b && git add . && git commit -qm one && git branch base
BAD=0
want() { bash "$CHECK" "$T" base >/dev/null 2>&1; [ $? = "$1" ] && echo "ok    deploy / $2" || { echo "FAIL  deploy / $2"; BAD=1; }; }
want 0 "nothing changed"
echo c >"threshold/new file"; want 0 "a new file inside"
echo x >other/b; want 1 "a changed file outside"; git checkout -q other/b
echo x >stray; want 1 "a new file outside"; rm stray
git rm -q other/b; want 1 "a deleted file outside"; git reset -q --hard
echo y >other/b; git commit -qam two; want 1 "a commit that touched something outside"
# A failed phone check has to stop the script. It once printed the failure and pushed anyway.
part=$(sed -n '/^CODE=0; node/,/^\[ "$CODE"/p' "$(dirname "$CHECK")/deploy.sh")
try() { mkdir -p shots; (set -euo pipefail; stop() { exit 7; }; node() { echo "ok    a"; [ "$1" = "tests/phone_test.js" ] && return $WANTED; }; OUT=x SHOTS=shots WANTED=$1; eval "$part") >/dev/null 2>&1; [ $? = "$2" ] && echo "ok    deploy / $3" || { echo "FAIL  deploy / $3"; BAD=1; }; }
[ -n "$part" ] || { echo "FAIL  deploy / the phone check is missing"; BAD=1; }
try 0 0 "a phone check that passes goes on"
try 1 7 "one that fails stops everything"
exit $BAD
