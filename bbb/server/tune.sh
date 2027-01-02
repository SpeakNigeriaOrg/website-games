#!/bin/bash
# Makes joining fast. Runs as root each time the server starts (class-tune.service), because an update of BigBlueButton undoes it; it is quick when there is nothing to do.
# BigBlueButton 4.0.8 sends older iPhones (Safari 14 and 15) a program of 33 MB as it is: its compressed copy has the wrong name (bundle.safari.js.gz). Here every large file gets a compressed copy with the right name, and a smaller one (brotli) beside it.
set -e; C=/usr/share/bigbluebutton/html5-client; N=/usr/share/bigbluebutton/nginx
dpkg -s libnginx-mod-http-brotli-static brotli python3-fonttools python3-brotli >/dev/null 2>&1 || { apt-get update -q; DEBIAN_FRONTEND=noninteractive apt-get install -yq libnginx-mod-http-brotli-static brotli python3-fonttools python3-brotli; }
small() { find "$1" -type f \( -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.wasm' -o -name '*.html' \) -size +2k -print0 | xargs -0 -r -P 6 -I{} bash -c 'f={}; [ "$f.gz" -nt "$f" ] || [ -e "$f.gz" -a ! "$f" -nt "$f.gz" ] || gzip -9kf "$f"; [ -e "$f.br" -a ! "$f" -nt "$f.br" ] || { brotli -q 11 -f -o "$f.br.new" "$f" && touch -r "$f" "$f.br.new" && mv "$f.br.new" "$f.br"; }'; }
# the first page: eight weights of the letters are fetched before anything else, and five of them are never seen in a class; class-first.py takes those away, and adds a welcome
I=$C/index.html; grep -q class-slides $I || cp -p $I $I.first # an update of BigBlueButton brings a new page
python3 /opt/class-first.py $I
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
# System updates (they may restart services) in the half hour before the first class of the week, never during a class.
for t in "apt-daily 07:35" "apt-daily-upgrade 07:40"; do set -- $t; d=/etc/systemd/system/$1.timer.d; mkdir -p $d
  printf '[Timer]\nOnCalendar=\nOnCalendar=Sat *-*-* %s America/Chicago\nRandomizedDelaySec=0\nPersistent=false\n' $2 > $d/when.conf; done
# The daily clean-up of the system and of BigBlueButton (old raw recordings, logs) is meant for 6:25 in the morning, when this machine is off: so it would never run, and the disk would fill.
printf '[Unit]\nDescription=The daily clean-up\n[Service]\nType=oneshot\nNice=19\nExecStart=/usr/bin/run-parts /etc/cron.daily\n' > /etc/systemd/system/class-daily.service
printf '[Timer]\nOnCalendar=Sat *-*-* 07:50 America/Chicago\nPersistent=false\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/class-daily.timer
systemctl daemon-reload; systemctl restart apt-daily.timer apt-daily-upgrade.timer; systemctl enable --now class-daily.timer
# HTTP/2: one connection for all the small files. An update of BigBlueButton may bring its own files back, so this looks each time.
H=/etc/haproxy/haproxy.cfg; B=/etc/nginx/sites-available/bigbluebutton
if grep -q 'alpn http/1.1,stun.turn' $H || grep -qE 'listen (127.0.0.1|\[::1\]):82( proxy_protocol)?;' $B; then cp -p $H /root/haproxy.last; cp -p $B /root/nginx.last
  sed -i 's#alpn http/1.1,stun.turn#alpn h2,http/1.1,stun.turn#' $H; sed -i -E 's/listen (127.0.0.1|\[::1\]):82( proxy_protocol)?;/listen \1:82 http2\2;/' $B
  if haproxy -c -q -f $H && nginx -t; then systemctl reload nginx haproxy; else cp -p /root/haproxy.last $H; cp -p /root/nginx.last $B; echo 'HTTP/2 was taken back'; fi; fi
# The certificate lasts 90 days. BigBlueButton was set up with one that nobody renews; this one is renewed by certbot.timer, and given to haproxy each time.
D=/etc/letsencrypt/renewal-hooks/deploy; N=$(sed -n 's#^bigbluebutton.web.serverURL=https://##p' /etc/bigbluebutton/bbb-web.properties)
if [ -x $D/haproxy ] && [ -d /local/certs ]; then
  printf '#!/bin/bash -e\n# before "haproxy", which takes them from here\ncp -L /etc/letsencrypt/live/class/fullchain.pem /etc/letsencrypt/live/class/privkey.pem /local/certs/; chmod 600 /local/certs/privkey.pem\n' > $D/class; chmod 755 $D/class
  if [ ! -s /etc/letsencrypt/renewal/class.conf ]; then certbot certonly --webroot -w /var/www/bigbluebutton-default/assets --non-interactive --agree-tos --register-unsafely-without-email --cert-name class -d "$N" && $D/class && $D/haproxy && echo 'a certificate that renews itself'; fi; fi
# Voices and pictures on weak lines. The first time (setup) BigBlueButton starts again for it; later runs change nothing.
if [ "$(python3 /opt/class-media.py)" = changed ]; then echo 'new settings for voices and pictures'; bbb-conf --restart >/dev/null 2>&1; fi
# BBR: slides and files come through a line that loses packets much better than with the usual method
printf 'net.core.default_qdisc=fq\nnet.ipv4.tcp_congestion_control=bbr\n' > /etc/sysctl.d/60-class.conf; modprobe tcp_bbr; echo tcp_bbr > /etc/modules-load.d/class.conf; sysctl -q -p /etc/sysctl.d/60-class.conf
echo tuned: all
