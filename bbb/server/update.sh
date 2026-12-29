#!/bin/bash
# Run on the class server: fetches the newest slides from the public repository. The plugin is not touched, so a class that is open goes on; its pages show the new slides after a reload.
set -e; D=/var/www/class-slides; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"
git clone -q --depth 1 --filter=blob:none --sparse "${1:?say which repository}" r; cd r; git sparse-checkout set bbb dev/games/slides dev/games/engine dev/games/actor dev/games/fonts dev/games/content/img
command -v node >/dev/null; node bbb/build.mjs "$T/new"; test -s "$T/new/slides/deck.js"
cp -a "$T/new/." "$D/"; chmod -R a+rX "$D"; git rev-parse --short HEAD | tee "$D/version.txt"
