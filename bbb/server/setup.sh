#!/bin/bash
# A fresh Ubuntu 24.04 into the class server, as root:  bash setup.sh HOST LEAD GUEST
#   HOST   the server's name (it must already lead to this machine). LEAD, GUEST: the secret words in the links for teachers and for students; the same words give the same links again
#   Beside it: every file of this folder, and bbb-install.sh of BigBlueButton (v4.0.x-release)
set -euxo pipefail; HERE=$(cd "$(dirname "$0")" && pwd); export DEBIAN_FRONTEND=noninteractive HOST=$1 LEAD=$2 GUEST=$3
apt-get update; apt-get install -y certbot
[ -s /local/certs/fullchain.pem ] || { certbot certonly --standalone --non-interactive --agree-tos --register-unsafely-without-email -d "$HOST"; mkdir -p /local/certs; cp -L /etc/letsencrypt/live/$HOST/{fullchain,privkey}.pem /local/certs/; chmod 600 /local/certs/privkey.pem; rm -rf /etc/letsencrypt/live/$HOST /etc/letsencrypt/archive/$HOST /etc/letsencrypt/renewal/$HOST.conf; }
bash $HERE/bbb-install.sh -v noble-400 -s "$HOST" -d
P=/etc/bigbluebutton/bbb-web.properties; touch $P
for kv in disableRecordingDefault=false allowStartStopRecording=false autoStartRecording=false; do sed -i "/^${kv%%=*}=/d" $P; echo $kv >> $P; done
# the more cameras, the smaller each picture
cat > /etc/bigbluebutton/bbb-html5.yml <<U
public:
  kurento:
    wsUrl: wss://$HOST/bbb-webrtc-sfu
    cameraQualityThresholds:
      thresholds:
        - { threshold: 4, profile: low }
        - { threshold: 8, profile: low-u8 }
        - { threshold: 12, profile: low-u12 }
        - { threshold: 15, profile: low-u15 }
        - { threshold: 20, profile: low-u20 }
U
install -m 644 $HERE/trial.py /opt/trial.py; install -m 644 $HERE/film.py /opt/classfilm.py; for f in tune.sh update.sh; do install -m 755 $HERE/$f /opt/class-$f; done; for f in first.py smallfonts.py media.py slides.nginx; do install -m 644 $HERE/$f /opt/class-$f; done
# the slides belong to a user who may write there and nowhere else
id classes 2>/dev/null || useradd --system --create-home --home-dir /var/lib/classes --shell /usr/sbin/nologin classes; mkdir -p /var/www/class-slides; chown classes:classes /var/www/class-slides
install -m 644 $HERE/class-update.service $HERE/class-tune.service /etc/systemd/system/
cat > /etc/systemd/system/trial.service <<U
[Unit]
After=network-online.target bbb-web.service
[Service]
Environment=HOST=$HOST LEAD=$LEAD GUEST=$GUEST
ExecStart=/usr/bin/python3 /opt/trial.py
Restart=always
RestartSec=5
[Install]
WantedBy=multi-user.target
U
chmod 600 /etc/systemd/system/trial.service
echo 'location /trial/ { proxy_pass http://127.0.0.1:8099; }' > /usr/share/bigbluebutton/nginx/trial.nginx
systemctl daemon-reload; bbb-conf --restart; systemctl enable --now trial; nginx -t && systemctl reload nginx
systemctl enable class-update class-tune; systemctl start class-update; systemctl start class-tune
echo SETUP-DONE
