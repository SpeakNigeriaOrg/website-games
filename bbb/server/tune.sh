#!/bin/bash
# Makes joining fast. Runs as root each time the server starts (class-tune.service), because an update of BigBlueButton undoes it; it is quick when there is nothing to do.
# BigBlueButton 4.0.8 sends older iPhones (Safari 14 and 15) a program of 33 MB as it is: its compressed copy has the wrong name (bundle.safari.js.gz). Here every large file gets a compressed copy with the right name, and a smaller one (brotli) beside it.
set -e; C=/usr/share/bigbluebutton/html5-client; N=/usr/share/bigbluebutton/nginx
dpkg -s libnginx-mod-http-brotli-static brotli python3-fonttools python3-brotli >/dev/null 2>&1 || { apt-get update -q; DEBIAN_FRONTEND=noninteractive apt-get install -yq libnginx-mod-http-brotli-static brotli python3-fonttools python3-brotli; }
small() { find "$1" -type f \( -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.wasm' -o -name '*.html' \) -size +2k -print0 | xargs -0 -r -P 6 -I{} bash -c 'f={}; [ "$f.gz" -nt "$f" ] || [ -e "$f.gz" -a ! "$f" -nt "$f.gz" ] || gzip -9kf "$f"; [ -e "$f.br" -a ! "$f" -nt "$f.br" ] || { brotli -q 11 -f -o "$f.br.new" "$f" && touch -r "$f" "$f.br.new" && mv "$f.br.new" "$f.br"; }'; }
# the first page: eight weights of the letters are fetched before anything else, and five of them are never seen in a class; the list of languages and the English words can come at the same time as the program
I=$C/index.html; grep -q class-slides $I || cp -p $I $I.first # an update of BigBlueButton brings a new page
python3 - $I <<'X'
import re, sys
f = sys.argv[1]; was = open(f + '.first', encoding='utf-8').read(); v = re.search(r'\?v=\w+', was).group(0)
s = re.sub(r'<link rel="preload"[^>]*SourceSansPro-(?:Light|LightItalic|Italic|SemiboldItalic|BoldItalic)\.[^>]*>', '', was)
s = s.replace('</head>', f'<link rel="icon" href="/class-slides/slides/tab.png"><link rel="prefetch" href="locales/" as="fetch" crossorigin="anonymous"><link rel="prefetch" href="locales/en.json{v}" as="fetch" crossorigin="anonymous"><script>fetch("/trial/ahead").then(function(r){{return r.json()}}).then(function(l){{l.forEach(function(f){{if(!f.indexOf("/class-slides/"))fetch(f,{{priority:"low"}}).catch(function(){{}})}})}}).catch(function(){{}})</script></head>', 1) # the class slides come while the program is starting, when the connection has nothing to do
if s != open(f, encoding='utf-8').read(): open(f, 'w', encoding='utf-8').write(s)
X
small $C
python3 /opt/class-smallfonts.py $C/fonts/SourceSansPro || echo 'the fonts stay as they were'
cat > $N/class-tune.nginx <<'X'
# files whose names change with their contents: compressed ahead of time, and kept by the browser for a year
location ~ "^/html5client/(?<sn_file>[0-9A-Za-z.]*bundle\.[0-9a-f]{20}\.[a-z.]*js)$" { alias /usr/share/bigbluebutton/html5-client/$sn_file; brotli_static on; gzip_static on; types { application/javascript js; } add_header Cache-Control "public, max-age=31536000, immutable"; add_header Vary Accept-Encoding; }
# these are asked for with ?v=<version of BigBlueButton>
location ~ "^/html5client/fonts/(?<sn_font>[0-9A-Za-z/._-]+\.woff2?)$" { alias /usr/share/bigbluebutton/html5-client/fonts/$sn_font; add_header Cache-Control "public, max-age=31536000, immutable"; }
# the list of languages: every device asks for it three times while it joins
location = /html5client/locales/ { alias /usr/share/bigbluebutton/html5-client/locales/; autoindex on; autoindex_format json; gzip on; gzip_types application/json; add_header Cache-Control "public, max-age=86400"; }
location ~ "^/html5client/locales/(?<sn_lang>[0-9A-Za-z_-]+\.json)$" { alias /usr/share/bigbluebutton/html5-client/locales/$sn_lang; brotli_static on; gzip_static on; types { application/json json; } add_header Cache-Control "public, max-age=86400"; add_header Vary Accept-Encoding; }
X
install -m 644 /opt/class-slides.nginx $N/class-slides.nginx
if nginx -t; then systemctl reload nginx; else rm -f $N/class-tune.nginx; nginx -t && systemctl reload nginx; echo 'the new nginx file was taken back'; exit 1; fi
echo tuned
