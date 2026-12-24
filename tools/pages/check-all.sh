#!/bin/sh
# Plays every answer page to the end, one at a time (about half a minute each), and prints one line per page.
#   sh tools/pages/check-all.sh            portrait 430x932
#   SIZE=360x640 sh tools/pages/check-all.sh
# Needs the dev server on :8000 and CHROME_PATH (see dev/games/README.md).
cd "$(dirname "$0")/../.." || exit 1
mkdir -p tools/devcheck/out/learn/yoruba
for d in dev/games/learn/yoruba/*/; do
  p="learn/yoruba/$(basename "$d")"
  printf '%s\n' "$p"
  node tools/devcheck/check.mjs "$p" tools/devcheck/plays/learn.js "$@" | grep -E 'script result|PASS|FAIL|HTTP|error|uncaught|check:'
done
printf 'learn (hub)\n'
node tools/devcheck/check.mjs learn tools/devcheck/plays/learn.js "$@" | grep -E 'script result|PASS|FAIL|HTTP|error|uncaught|check:'
