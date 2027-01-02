# Recorded classes (used by trial.py). BigBlueButton records cameras and voices; the page of the leading teacher tells what the slides showed (dev/games/slides/film.js); here the two are put side by side.
#   FILMS/<id>.ndjson   the slides: one line for each change, {"at": milliseconds since 1970 by this machine's clock, "s": {c, i, z, n, run, s}}
#   FILMS/<id>.mp4 .json   the cameras and voices, and when each recorded piece began and ended
#   FILMS/<id>.for.json    for a class that came from the learning site: which group it belongs to. The site is told when the film is ready (.told), and says which films are to go
#   STORE          private Azure storage (a container's address): the film and its slides are put there as soon as they are ready (.stored), and families watch from there (lms/, recordings.py).
#                  This machine shows who it is by its own identity; no key is kept. The copy here goes two weeks later
# Recorded are the groups of the learning site that say so (handoff.py, class_record), and a class whose name is in RECORD, for trying it out. Everybody in it sees that it is recorded.
# What BigBlueButton itself would show to anybody who knows the address is taken off its page as soon as the film is here.
import glob, json, os, re, shutil, subprocess, time, urllib.request
import xml.etree.ElementTree as X
FILMS, BBB = os.environ.get('FILMS', '/var/lib/class-films'), os.environ.get('BBBVAR', '/var/bigbluebutton')
RECORD = {n.strip().casefold() for n in os.environ.get('RECORD', 'Recording trial').split(',') if n.strip()}
ID = r'[0-9a-f]{40}-\d{13}'
def path(i, end): return os.path.join(FILMS, i + end)
def folder(): # nobody but this program, and nginx to send the films
    if os.path.isdir(FILMS): return
    os.makedirs(FILMS, mode=0o750)
    try: shutil.chown(FILMS, group='www-data')
    except (LookupError, PermissionError): pass
def belongs(i, batch): # when the class is opened
    folder(); f = path(i, '.for.json')
    if os.path.exists(f): return
    with open(f + '.new', 'w', encoding='utf-8') as o: json.dump({'class': batch}, o)
    os.replace(f + '.new', f)
def about(i): # for the learning site, once the film is there
    m = json.load(open(path(i, '.json'), encoding='utf-8')); seen = [json.loads(l)['s'].get('c') for l in open(path(i, '.ndjson'), encoding='utf-8') if l.endswith('}\n')]
    return {'class': json.load(open(path(i, '.for.json'), encoding='utf-8'))['class'], 'film': i, 'at': int(i[-13:]), 'seconds': round(m['seconds']), 'classes': sorted({c for c in seen if c})}
STORE, KEEP = os.environ.get('FILMSTORE', '').rstrip('/'), 14 * 86400
def me(): # a pass for the storage, from Azure to this machine
    r = urllib.request.Request('http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://storage.azure.com/', headers={'Metadata': 'true'})
    with urllib.request.urlopen(r, timeout=20) as a: return json.load(a)['access_token']
def put(name, body, size, kind):
    r = urllib.request.Request(f'{STORE}/{name}', body, {'Authorization': 'Bearer ' + me(), 'x-ms-version': '2021-12-02', 'x-ms-blob-type': 'BlockBlob', 'Content-Type': kind, 'Content-Length': str(size)}, method='PUT')
    with urllib.request.urlopen(r, timeout=1800) as a:
        if a.status != 201: raise OSError(f'storage answers {a.status}')
def store(i):
    b = json.dumps(slides(i), ensure_ascii=False, separators=(',', ':')).encode(); put(i + '.json', b, len(b), 'application/json')
    with open(path(i, '.mp4'), 'rb') as f: put(i + '.mp4', f, os.path.getsize(path(i, '.mp4')), 'video/mp4')
    open(path(i, '.stored'), 'w').close()
ENDS = ('.mp4', '.json', '.ndjson', '.told', '.stored', '.for.json')
def drop(i):
    for end in ENDS:
        if os.path.exists(path(i, end)): os.remove(path(i, end))
def report(call): # tells the learning site what is new, and deletes what was marked there. Nothing goes unless the site names it
    have = []
    for f in sorted(os.listdir(FILMS)) if os.path.isdir(FILMS) else []:
        i = f[:-9]
        if not f.endswith('.for.json') or not re.fullmatch(ID, i): continue
        try:
            if not os.path.exists(path(i, '.json')): continue
            new = bool(STORE) and not os.path.exists(path(i, '.stored'))
            if new: store(i)
            if (new or not os.path.exists(path(i, '.told'))) and call('recordings.take', json.dumps({**about(i), 'stored': os.path.exists(path(i, '.stored'))})) is not True:
                if new: os.remove(path(i, '.stored')) # the site has to know where it is: once more next time
                continue
            open(path(i, '.told'), 'w').close()
            if os.path.exists(path(i, '.stored')) and time.time() - os.path.getmtime(path(i, '.stored')) > KEEP: drop(i); print('film', i, 'is in the storage; the copy here is gone', flush=True)
            else: have.append(i)
        except Exception as e: print('film', i, 'the learning site or the storage did not take it:', type(e).__name__, getattr(e, 'code', ''), flush=True)
    if have:
        for i in call('recordings.gone', json.dumps({'films': have})) or []:
            if i in have:
                drop(i); print('film', i, 'deleted, as the learning site asked', flush=True)
def write(i, rows, now=None): # rows: [[how long ago in ms, state]]
    now = int((now or time.time()) * 1000); folder()
    with open(path(i, '.ndjson'), 'a', encoding='utf-8') as f:
        for ago, s in rows: f.write(json.dumps({'at': now - max(0, min(int(ago), 86400000)), 's': s}, ensure_ascii=False, separators=(',', ':')) + '\n')
def pieces(events): # when the recording ran: [[from, to]] in ms since 1970. The film is these pieces one after the other
    out, on, last = [], None, 0
    for e in X.parse(events).getroot().iter('event'):
        at = int(e.findtext('timestampUTC') or 0); last = max(last, at)
        if e.get('eventname') != 'RecordStatusEvent': continue
        if e.findtext('status') == 'true': on = on or at
        elif on: out.append([on, at]); on = None
    return out + ([[on, last]] if on else [])
def make(i, unpublish): # once BigBlueButton has made its part, a few minutes after the class
    d = f'{BBB}/published/presentation/{i}'; got = next((f for f in (d + '/video/webcams.webm', d + '/audio/audio.webm', d + '/audio/audio.ogg') if os.path.exists(f)), None); ev = f'{BBB}/recording/raw/{i}/events.xml'
    if not got or not os.path.exists(ev): return False
    new = path(i, '.new.mp4'); subprocess.run(['nice', '-n', '19', 'ffmpeg', '-v', 'error', '-y', '-threads', '2', '-i', got, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', new], check=True, timeout=3600)
    long = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', new], capture_output=True, text=True, check=True).stdout)
    name = next((m.get('name') or m.get('meetingName') for m in X.parse(ev).getroot().iter('metadata')), None) or X.parse(ev).getroot().get('meeting_name') or ''
    with open(path(i, '.json.new'), 'w', encoding='utf-8') as f: json.dump({'title': name, 'pieces': pieces(ev), 'seconds': long}, f, ensure_ascii=False)
    os.replace(new, path(i, '.mp4')); os.replace(path(i, '.json.new'), path(i, '.json')); unpublish(i); return True
def busy(): # is BigBlueButton at work on a recording, or has one waiting?
    cli = lambda *a: subprocess.run(['redis-cli', *a], capture_output=True, text=True, check=True, timeout=20).stdout.split()
    return any(not k.endswith(':started') and os.path.exists('/proc/' + k.split(':')[3]) for k in cli('--scan', '--pattern', 'resque:worker:*')) or any(int(cli('llen', 'resque:queue:rap:' + q)[0]) for q in ('archive', 'sanity', 'captions', 'process', 'publish'))
def ending(i): # a class cut off in the middle has no end in BigBlueButton's notes, and the film would stop at whatever was noted last. The end is when its sound and pictures were last written
    cli = lambda *a: subprocess.run(['redis-cli', *a], capture_output=True, text=True, check=True, timeout=20).stdout.splitlines()
    ids = cli('lrange', f'meeting:{i}:recordings', '0', '-1')
    if not ids: return
    v = cli('hgetall', f'recording:{i}:{ids[-1]}'); last = dict(zip(v[::2], v[1::2]))
    files = glob.glob(f'/var/freeswitch/meetings/{i}*') + glob.glob(f'/var/lib/bbb-webrtc-recorder/recordings/{i}/*')
    end = int(max(map(os.path.getmtime, files), default=0) * 1000); more = end - int(last['timestampUTC'])
    if last['eventName'] == 'EndAndKickAllEvent' or more <= 0: return
    n = str(max(map(int, ids)) + 1)
    cli('hset', f'recording:{i}:{n}', 'module', 'PARTICIPANT', 'eventName', 'EndAndKickAllEvent', 'meetingId', i, 'timestamp', str(int(last['timestamp']) + more), 'timestampUTC', str(end), 'date', time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime(end / 1000)), 'reason', 'ENDED_AFTER_POWER_CUT')
    cli('rpush', f'meeting:{i}:recordings', n)
def mend(going, tried, idle): # the machine is switched off at 20:00, whatever it is doing, and BigBlueButton forgets a recording it was working on. It is begun again here. going(): the classes that are on now. Gives back whether BigBlueButton was idle
    lost = [f[:-7] for f in os.listdir(FILMS) if f.endswith('.ndjson') and re.fullmatch(ID, f[:-7]) and not os.path.exists(path(f[:-7], '.json')) and time.time() - os.path.getmtime(path(f[:-7], '.ndjson')) > 180] if os.path.isdir(FILMS) else []
    if not lost or busy(): return False
    if not idle: return True # between two steps it is idle for a moment too: only the second time in a row counts
    on = going()
    for i in lost:
        n, last = tried.get(i, (0, 0))
        if i in on or n > 2 or time.time() - last < 1200: continue
        tried[i] = (n + 1, time.time()); print('film', i, 'was left unfinished; once more', flush=True)
        if os.path.exists(f'{BBB}/recording/raw/{i}/events.xml'): subprocess.run(['bbb-record', '--rebuild', i], check=True, capture_output=True, timeout=120)
        else: # not even collected: as if the class had just ended
            try: ending(i)
            except Exception as e: print('film', i, 'its end is not known,', type(e).__name__, e, flush=True)
            f = f'{BBB}/recording/status/recorded/{i}.done'; open(f + '.new', 'w').close()
            try: shutil.chown(f + '.new', 'bigbluebutton', 'bigbluebutton')
            except (LookupError, PermissionError): pass
            os.replace(f + '.new', f)
    return True
def keeper(unpublish, call=None, going=None):
    failed, asked, tried, idle = {}, 0, {}, False
    while True:
        if going:
            try: idle = mend(going, tried, idle)
            except Exception as e: print('films: could not look for unfinished ones,', type(e).__name__, e, flush=True)
        for f in sorted(os.listdir(FILMS)) if os.path.isdir(FILMS) else []:
            i = f[:-7]
            if not f.endswith('.ndjson') or os.path.exists(path(i, '.json')) or failed.get(i, 0) > 3: continue
            try: make(i, unpublish)
            except Exception as e: failed[i] = failed.get(i, 0) + 1; print('film', i, type(e).__name__, e, flush=True)
        if call and time.time() > asked + 300:
            asked = time.time()
            try: report(call)
            except Exception as e: print('films: the learning site is away,', type(e).__name__, flush=True)
        time.sleep(30)
def films(): # [{id, title, at, seconds or None while it is being made}]
    out = []
    for f in sorted(os.listdir(FILMS), key=lambda f: f.split('-')[-1], reverse=True) if os.path.isdir(FILMS) else []:
        if re.fullmatch(ID + r'\.ndjson', f):
            i = f[:-7]; m = json.load(open(path(i, '.json'), encoding='utf-8')) if os.path.exists(path(i, '.json')) else {}; out.append({'id': i, 'title': m.get('title') or 'Class', 'at': int(i[-13:]), 'seconds': m.get('seconds')})
    return out
def slides(i): # [[seconds into the film, state]], what the replay page draws
    m = json.load(open(path(i, '.json'), encoding='utf-8')); out, before = [], None
    rows = sorted((json.loads(l) for l in open(path(i, '.ndjson'), encoding='utf-8') if l.endswith('}\n')), key=lambda r: r['at']); gone = 0
    for a, b in m['pieces']:
        for r in rows:
            if r['at'] <= a: before = r['s']
        if before: out.append([gone / 1000, before])
        for r in rows:
            if a < r['at'] <= b: out.append([(gone + r['at'] - a) / 1000, r['s']])
        gone += b - a
    return {'seconds': m['seconds'], 'title': m['title'], 'slides': out}
PAGE = '''<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content=noindex><title>Class recording</title>
<style>*{box-sizing:border-box}html,body{height:100%;margin:0}body{background:#102133;color:#fff;font:17px system-ui;display:grid;grid-template:"f v" 1fr "f m" auto "c c" auto / 1fr minmax(16rem,28vw);gap:8px;padding:8px;height:100dvh}iframe{grid-area:f;width:100%;height:100%;border:0;border-radius:10px;background:#fff8ec;pointer-events:none}#v{grid-area:v;display:flex;flex-direction:column;gap:8px;min-height:0}video{width:100%;max-height:60vh;border-radius:10px;background:#000}#m{grid-area:m;display:none}ol{list-style:none;margin:0;padding:0;overflow:auto;flex:1}ol button{width:100%;text-align:left;background:none;color:#cfe0f2;border:0;padding:.5em .7em;border-radius:8px;font:inherit;cursor:pointer}ol .now{background:#28609f;color:#fff}#c{grid-area:c;display:flex;gap:10px;align-items:center}#c button{font:600 17px system-ui;border:0;border-radius:999px;padding:.6em 1em;background:#fff;color:#102133;cursor:pointer;white-space:nowrap}#p{background:#c2410c!important;color:#fff!important;min-width:5.5em}input{flex:1;min-width:0;height:28px}@media(orientation:portrait){body{grid-template:"v" auto "f" 1fr "c" auto / 1fr}ol{display:none}video{max-height:30vh}}@media(max-width:480px){#c .less{display:none}}</style>
<iframe id=f title="Class slides" src="/class-slides/slides/deck.html"></iframe><div id=v><video id=a playsinline preload=metadata src="FILM/video"></video><ol id=l></ol></div>
<div id=c><button id=p>Play</button><button id=b aria-label="Back ten seconds">↺ 10</button><input id=r type=range min=0 step=0.1 value=0 aria-label="Where in the class"><span id=t></span></div>
<script>
const $=(i)=>document.getElementById(i),v=$('a'),f=$('f'),time=(s)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');let D=null,ready=false,at=-1,jump=0;
const post=(m)=>f.contentWindow.postMessage({slides:1,...m},location.origin);
const find=(s)=>{let a=0,b=D.slides.length;while(a<b){const m=(a+b)>>1;D.slides[m][0]<=s?a=m+1:b=m}return a-1};
function show(){if(!D||!ready)return;const s=v.currentTime,n=find(s+.05);if(n!==at){if(n<at||n>at+30)jump++;at=n;const k=n<0?{c:null,i:0,s:{}}:D.slides[n][1];const o={c:k.c,i:k.i,s:{[k.i]:k.s},n:k.n,t:{},v:2,run:k.run,z:(k.z??0)+'.'+jump};post({t:'who',me:{id:'film',lead:false,teacher:false},users:Object.entries(k.n??{}).map(([id,name])=>({id,name})),teachers:[]});post({t:'state',state:o,first:false})}
 $('r').value=s;$('t').textContent=time(s)+' / '+time(D.seconds);let now=null;for(const b of $('l').querySelectorAll('button')){b.className='';if(+b.dataset.s<=s+.05)now=b}if(now&&!now.className)now.className='now'}
addEventListener('message',(e)=>{if(e.source===f.contentWindow&&e.data?.t==='ready'){ready=true;at=-1;show()}});
fetch('FILM/slides').then((r)=>r.json()).then((d)=>{D=d;document.title=d.title;$('r').max=d.seconds;let last='';for(const[s,k]of d.slides){const w=k.c+'/'+k.i;if(w===last)continue;last=w;const b=document.createElement('button');b.dataset.s=s;b.textContent=time(s)+'  '+(k.c?'Class '+k.c+', slide '+(k.i+1):'Choosing the class');b.onclick=()=>{v.currentTime=s;show()};const li=document.createElement('li');li.append(b);$('l').append(li)}show()});
$('p').onclick=()=>v.paused?v.play():v.pause();v.onplay=v.onpause=()=>{$('p').textContent=v.paused?'Play':'Pause'};$('b').onclick=()=>{v.currentTime=Math.max(0,v.currentTime-10);show()};$('r').oninput=(e)=>{v.currentTime=+e.target.value;show()};v.onseeked=show;setInterval(()=>{if(!v.paused)show()},100);
window.__film={get D(){return D},get at(){return at}};
</script></html>'''
