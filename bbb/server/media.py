# Voices and pictures for weak connections (class-tune.sh calls it). Prints "changed" if BigBlueButton has to start again.
# Measured with one phone held to 250 kbit/s among 8 people with cameras. As BigBlueButton comes, seven children speaking together broke that phone's connection.
#   voices   the server mixes them into one (audioBridge in trial.py), so a phone gets one voice's worth however many speak. A class that uses livekit for voices gets leaner ones
#   pictures may stop altogether when the line is too weak, so that voices and slides come through
import os, yaml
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
if a or b: print('changed')
