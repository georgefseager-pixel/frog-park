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
exit $BAD
