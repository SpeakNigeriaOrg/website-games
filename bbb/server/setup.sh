#!/bin/bash
# usage: setup.sh HOST LEAD GUEST   (as root, on a fresh Ubuntu 24.04)
set -euxo pipefail; export DEBIAN_FRONTEND=noninteractive HOST=$1 LEAD=$2 GUEST=$3
apt-get update; apt-get install -y certbot
[ -s /local/certs/fullchain.pem ] || { certbot certonly --standalone --non-interactive --agree-tos --register-unsafely-without-email -d "$HOST"; mkdir -p /local/certs; cp -L /etc/letsencrypt/live/$HOST/{fullchain,privkey}.pem /local/certs/; chmod 600 /local/certs/privkey.pem; rm -rf /etc/letsencrypt/live/$HOST /etc/letsencrypt/archive/$HOST /etc/letsencrypt/renewal/$HOST.conf; }
bash /root/bbb/bbb-install.sh -v noble-400 -s "$HOST" -d
P=/etc/bigbluebutton/bbb-web.properties; touch $P
for kv in disableRecordingDefault=true allowStartStopRecording=false autoStartRecording=false; do sed -i "/^${kv%%=*}=/d" $P; echo $kv >> $P; done
install -m 644 /root/bbb/trial.py /opt/trial.py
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
echo SETUP-DONE
