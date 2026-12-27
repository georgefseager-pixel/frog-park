#!/bin/bash
# Lists anything about to be pushed that isn't inside threshold/. Fails if there is any.
# Usage: tools/check_scope.sh <repository> <what it will be pushed on top of>
cd "$1" || exit 2
{
  git -c core.quotePath=false status --porcelain -uall --no-renames | cut -c4-
  git -c core.quotePath=false diff --name-only --no-renames "$2...HEAD"
} | sort -u | sed 's/^"//' | grep -v '^threshold/' && { echo "Files outside threshold/ have changed. Stopping."; exit 1; }
exit 0
