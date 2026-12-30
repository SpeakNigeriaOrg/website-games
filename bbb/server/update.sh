#!/bin/bash
# Run on the class server by class-update.service, each time the server starts, or by hand: systemctl start class-update
# Fetches the newest slides and plugin from the public repository and builds them. It runs as a user who may write in this one folder and nowhere else.
# A class that is open goes on with the files it has: every build has names of its own, and old ones are cleared away after two weeks. If anything fails, the server keeps what it had.
set -e; D=/var/www/class-slides; K=$HOME/kit; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"; REPO=${1:?say which repository}
for n in 1 2 3 4 5; do git clone -q --depth 1 --filter=blob:none --sparse "$REPO" r && break; rm -rf r; sleep $((n * 10)); done
cd r; git sparse-checkout set bbb dev/games/slides dev/games/engine dev/games/actor dev/games/fonts dev/games/content/img; V=$(git rev-parse --short HEAD)
[ "$V" = "$(cat "$D/version.txt" 2>/dev/null)" ] && { echo "already the newest: $V"; exit 0; }
L=$(sha256sum bbb/plugin/package-lock.json | cut -c1-12); if [ ! -d "$K/$L" ]; then mkdir -p "$K/new"; cp bbb/plugin/package*.json "$K/new/"; (cd "$K/new" && npm ci --no-audit --no-fund --ignore-scripts); mv "$K/new" "$K/$L"; fi; ln -s "$K/$L/node_modules" bbb/plugin/node_modules
node bbb/build.mjs "$T/new"; test -s "$T/new/slides/deck.html"; test -s "$T/new/plugin/manifest.json"; chmod -R a+rX "$T/new"
mkdir -p "$D/b" "$D/p" "$D/slides" "$D/plugin"; cp -r "$T/new/b/." "$D/b/"; cp -r "$T/new/p/." "$D/p/" # first what the pages ask for, then the pages
for f in slides/deck.html slides/ready.html plugin/manifest.json; do for z in .gz .br ''; do cp "$T/new/$f$z" "$D/$f$z.new"; mv "$D/$f$z.new" "$D/$f$z"; done; done; echo "$V" > "$D/version.txt"
(cd "$T/new" && find b p -maxdepth 1 -mindepth 1) | while read -r f; do touch "$D/$f"; done; find "$D/b" "$D/p" -maxdepth 1 -mindepth 1 -mtime +14 -exec rm -rf {} +
echo "now $V"
