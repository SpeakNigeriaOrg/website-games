#!/usr/bin/env sh
# Every play script, portrait and then landscape (run_all.mjs does the work and says how).
# Needs the dev server: node tools/devcheck/serve.mjs dev/games 8000
cd "$(dirname "$0")/../.."
fail=0
node tools/devcheck/run_all.mjs "$@" || fail=1
node tools/devcheck/run_all.mjs --landscape "$@" || fail=1
exit $fail
