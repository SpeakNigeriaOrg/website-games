#!/bin/bash
# Makes joining fast. Runs as root each time the server starts (class-tune.service), because an update of BigBlueButton undoes it; it is quick when there is nothing to do.
# BigBlueButton 4.0.8 sends iPhones a program of 33 MB as it is: its compressed copy has the wrong name (bundle.safari.js.gz). Here every large file gets a compressed copy with the right name, and a smaller one (brotli) beside it.
set -e; C=/usr/share/bigbluebutton/html5-client; N=/usr/share/bigbluebutton/nginx
dpkg -s libnginx-mod-http-brotli-static brotli >/dev/null 2>&1 || { apt-get update -q; DEBIAN_FRONTEND=noninteractive apt-get install -yq libnginx-mod-http-brotli-static brotli; }
small() { find "$1" -type f \( -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.wasm' -o -name '*.html' \) -size +2k -print0 | xargs -0 -r -P 6 -I{} bash -c 'f={}; [ "$f.gz" -nt "$f" ] || [ -e "$f.gz" -a ! "$f" -nt "$f.gz" ] || gzip -9kf "$f"; [ -e "$f.br" -a ! "$f" -nt "$f.br" ] || { brotli -q 11 -f -o "$f.br.new" "$f" && touch -r "$f" "$f.br.new" && mv "$f.br.new" "$f.br"; }'; }
small $C
cat > $N/class-tune.nginx <<'X'
# files whose names change with their contents: compressed ahead of time, and kept by the browser for a year
location ~ "^/html5client/(?<sn_file>[0-9A-Za-z.]*bundle\.[0-9a-f]{20}\.[a-z.]*js)$" { alias /usr/share/bigbluebutton/html5-client/$sn_file; brotli_static on; gzip_static on; types { application/javascript js; } add_header Cache-Control "public, max-age=31536000, immutable"; add_header Vary Accept-Encoding; }
X
install -m 644 /opt/class-slides.nginx $N/class-slides.nginx
if nginx -t; then systemctl reload nginx; else rm -f $N/class-tune.nginx; nginx -t && systemctl reload nginx; echo 'the new nginx file was taken back'; exit 1; fi
echo tuned
