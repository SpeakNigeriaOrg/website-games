# Voices and pictures for weak connections (class-tune.sh calls it). Prints "changed" if BigBlueButton has to start again.
# Measured with one phone held to 250 kbit/s among 8 people with cameras. As BigBlueButton comes, seven children speaking together broke that phone's connection.
#   voices   the server mixes them into one (audioBridge in trial.py), so a phone gets one voice's worth however many speak. A class that uses livekit for voices gets leaner ones
#   pictures may stop altogether when the line is too weak, so that voices and slides come through
import os, re, subprocess, yaml
def put(path, new):
    try: old = yaml.safe_load(open(path)) or {}
    except FileNotFoundError: old = {}
    def into(a, b):
        for k, v in b.items():
            if isinstance(v, dict): into(a.setdefault(k, {}), v)
            else: a[k] = v
    was = yaml.safe_dump(old); into(old, new)
    if yaml.safe_dump(old) == was: return False
    s = os.stat(path) if os.path.exists(path) else None
    with open(path + '.new', 'w') as f: yaml.safe_dump(old, f, sort_keys=False)
    if s: os.chmod(path + '.new', s.st_mode); os.chown(path + '.new', s.st_uid, s.st_gid)
    os.replace(path + '.new', path); return True
a = put('/etc/bigbluebutton/bbb-html5.yml', {'public': {'media': {'livekit': {
    'audio': {'publishOptions': {'audioPreset': {'maxBitrate': 32000, 'networkPriority': 'high', 'priority': 'high'}, 'dtx': True, 'red': False}},
    'selectiveSubscription': {'lastN': {'enabled': True, 'audibleSize': 3, 'standbySize': 12}}}}}})
b = put('/etc/bigbluebutton/livekit.yaml', {'rtc': {'congestion_control': {'enabled': True, 'allow_pause': True}}})
# Sound by way of the relay (coturn): every Firefox goes that way, and every home or school that lets only web pages through. Relay and sound server are on one machine. As installed, the sound server
# answers the relay from the machine's inside address, the relay has asked the outside one and throws the answer away: no sound. So it also listens on the outside address itself, which BigBlueButton puts on lo.
c = False; SFU = '/etc/bigbluebutton/bbb-webrtc-sfu/production.yml'
try: ips = yaml.safe_load(open(SFU))['mediasoup']['webrtc']['listenIps']; out = ips[0].get('announcedIp') or ips[0]['ip']
except (OSError, KeyError, IndexError, TypeError): out = ''
own = subprocess.run(['ip', '-4', '-o', 'addr'], capture_output=True, text=True).stdout
inside = re.search(r'^\d+: e\S+\s+inet ([\d.]+)/', own, re.M)
if out and inside and inside[1] != out and re.search(r'\slo\s+inet ' + re.escape(out) + '/', own): c = put(SFU, {'mediasoup': {'webrtc': {'listenIps': [{'ip': inside[1], 'announcedIp': out}, {'ip': out, 'announcedIp': out}]}}})
if a or b or c: print('changed')
