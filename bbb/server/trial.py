# Lasting links to the trial classes. Listens on this machine only; nginx passes /trial/ to it.
#   /trial/LEAD          teachers: their name, and which class. Any number of classes can run at the same time; each has a name, and its name always gives the same class and the same link
#   /trial/GUEST         students of the first class ("Trial class")
#   /trial/GUEST/<code>  students of any other class. It opens when a teacher is there
# Several teachers may be in one class: the slides (dev/games/slides/lead.js) sort out who leads.
import base64, hashlib, hmac, html, json, os, re, threading, time, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as X
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
HOST, LEAD, GUEST = os.environ['HOST'], os.environ['LEAD'], os.environ['GUEST']
KEY = os.environ.get('LMSKEY', '') # shared with the LMS; without it nobody comes in that way
LMS, WAIT = os.environ.get('LMSURL', ''), os.environ.get('RESULTS', '/var/lib/class-results') # where the students' answers go, and where they lie until the LMS has taken them
SECRET = os.environ.get('SECRET') or [l.split('=', 1)[1].strip() for l in open('/etc/bigbluebutton/bbb-web.properties') if l.startswith('securitySalt=')][0]
API, MAIN = os.environ.get('API', f'https://{HOST}/bigbluebutton/api'), 'Trial class'
MP, AP = hashlib.sha256(b'm' + LEAD.encode()).hexdigest()[:20], hashlib.sha256(b'a' + GUEST.encode()).hexdigest()[:20]
STYLE = '<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{font:20px system-ui;max-width:24em;margin:8vh auto;padding:0 1em;color:#2b2118;background:#fff8ec}input,button{font:inherit;width:100%;box-sizing:border-box;padding:.7em;margin:.4em 0;border-radius:.5em;border:2px solid #333}button{background:#28609f;color:#fff}label{display:block;margin:.8em 0 0}.r{display:flex;gap:.6em;align-items:flex-start;border:2px solid #d8c7a5;border-radius:.5em;padding:.6em .8em;margin:.5em 0;background:#fff}.r input{width:auto;margin:.3em 0}.r small{display:block;color:#6b5d4d}</style>'
AHEAD = '''<script>addEventListener('load',()=>fetch('/trial/ahead').then(r=>r.json()).then(async l=>{const u=navigator.userAgent,v=/^((?!chrome|android).)*safari/i.test(u)&&+(/Version\\/(\\d+)/.exec(u)||[])[1];for(const f of l){const g=v&&v<16?f.replace(/(bundle\\.[0-9a-f]+)\\.js$/,'$1.safari.js'):f;await fetch(g).then(r=>r.blob()).catch(()=>0)}}).catch(()=>0))</script>'''
# the name typed last time stands there already, on the same device and nowhere else
AHEAD += '''<script>{const i=document.querySelector('input[name=name]'),k='class-name';if(i)try{i.value||=localStorage[k]||'';i.form.addEventListener('submit',()=>{localStorage[k]=i.value})}catch{}}</script>'''
def ahead(): # what a device needs for the class: fetched while somebody types their name, or tries out their phone (slides/ready.js)
    out, at = [], os.environ.get('FILES', '')
    try:
        s = open(at + '/usr/share/bigbluebutton/html5-client/index.html', encoding='utf-8').read(); m = re.search(r"bundleHash = '([0-9a-f]{20})'", s); out += [f'/html5client/bundle.{m[1]}.js'] if m else []
        d = '/var/www/class-slides/'; s = open(at + d + 'slides/deck.html', encoding='utf-8').read(); out += ['/class-slides/' + f for f in re.findall(r'"\.\./((?:b|p)/[^"]+)"', s)]
        m = json.load(open(at + d + 'plugin/manifest.json')); out.append('/class-slides/' + m['javascriptEntrypointUrl'].removeprefix('../') + '?version=' + m['version']) # as BigBlueButton asks for it
    except (OSError, KeyError, ValueError): pass
    return out
def url(call, **q):
    s = urllib.parse.urlencode(q); return f'{API}/{call}?{s}&checksum=' + hashlib.sha256((call + s + SECRET).encode()).hexdigest()
def ask(call, **q):
    with urllib.request.urlopen(url(call, **q), timeout=20) as r: return X.fromstring(r.read())
def tidy(name): return re.sub(r'\s+', ' ', name).strip()[:40]
def code(name): # the same name in any capitals is the same class
    n = tidy(name).casefold(); return '' if n in ('', MAIN.casefold()) else hmac.new(SECRET.encode(), b'class ' + n.encode(), hashlib.sha256).hexdigest()[:10]
def meeting(c): return 'trial-' + c if c else 'trial'
def guests(c): return f'https://{HOST}/trial/{GUEST}' + (f'/{c}' if c else '')
def running():
    out = {}
    for m in ask('getMeetings').iter('meeting'):
        i = m.findtext('meetingID') or ''
        if i != 'trial' and not i.startswith('trial-'): continue
        people = [(a.findtext('fullName') or '', a.findtext('role')) for a in m.iter('attendee')]
        out[i[6:]] = (m.findtext('meetingName') or MAIN, [n for n, r in people if r == 'MODERATOR'], sum(r != 'MODERATOR' for _, r in people))
    return out
def who(teachers, n): return (' and '.join(filter(None, [', '.join(teachers[:4]), f'{n} student' + 's' * (n != 1) if n else ''])) + (' is' if len(teachers) + n == 1 else ' are') + ' there now') if teachers or n else 'Nobody is there now'
# Going in without a press: the microphone is connected but off (BigBlueButton's muteOnStart), and the camera is on, as the owner decided on 2026-12-30.
# The browser itself still asks for both the first time. A child's screen starts with the slides, not with the messages.
IN = {'userdata-bbb_listen_only_mode': 'false', 'userdata-bbb_skip_check_audio': 'true', 'userdata-bbb_auto_share_webcam': 'true', 'userdata-bbb_skip_video_preview': 'true'}
CAM = '[data-test=webcamSettingsModal]'
CHILD = {'userdata-bbb_show_public_chat_on_login': 'false', 'userdata-bbb_show_participants_on_login': 'false', 'userdata-bbb_custom_style':  # the camera window: your picture, which camera, one big button
  f'{CAM} ul[role=tablist],{CAM} #setQuality,{CAM} label[for=setQuality],{CAM} [role=tabpanel]>div>div+div{{display:none!important}}{CAM} [data-test=startSharingWebcam]{{font-size:1.25rem!important;padding:1rem 1.5rem!important;height:auto!important}}'}
# where everybody comes when the class is over, or when somebody pressed the red button by accident
BYE = STYLE + '''<title>Ó dàbọ̀!</title><h1 lang="yo">Ó dàbọ̀!</h1><p>You have left the class.</p><button id=b hidden>Go back into the class</button><script>try{const w=sessionStorage.getItem('sn-way');if(w&&w.startsWith('/trial/')){b.hidden=false;b.onclick=()=>location.replace(w)}}catch(e){}</script>'''
def signed(d): return hmac.new(KEY.encode(), d.encode(), hashlib.sha256).hexdigest()
def passed(q): # what a pass that the LMS signed says, or {}
    d = q.get('d', ''); w = {}
    if KEY and hmac.compare_digest(signed(d).encode(), q.get('s', '').encode()): w = json.loads(base64.urlsafe_b64decode(d + '=' * (-len(d) % 4)))
    return w if w.get('until', 0) > time.time() else {}
def deliver(): # hands the answers on to the LMS, the oldest first; what it could not take is tried again
    while True:
        try:
            for f in sorted(os.listdir(WAIT)):
                if not f.endswith('.json'): continue
                p = os.path.join(WAIT, f); d = open(p, encoding='utf-8').read()
                r = urllib.request.Request(LMS + '/api/method/speak_class.results.take', json.dumps({'d': d, 's': signed(d)}).encode(), {'Content-Type': 'application/json'})
                try: urllib.request.urlopen(r, timeout=15).read(); os.remove(p)
                except urllib.error.HTTPError as e:
                    if e.code not in (400, 403, 417): raise
                    os.replace(p, p[:-5] + '.refused') # looked at by a person; the others go on
        except OSError: time.sleep(20)
        time.sleep(3)
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def out(self, status, body='', to=None, kind='text/html; charset=utf-8'):
        self.send_response(status); self.send_header('Content-Type', kind); self.send_header('Cache-Control', 'no-store'); self.send_header('X-Robots-Tag', 'noindex'); self.send_header('Referrer-Policy', 'no-referrer')
        if to: self.send_header('Location', to)
        self.end_headers(); self.wfile.write(body.encode())
    def do_GET(self):
        try: self.answer()
        except (OSError, X.ParseError): self.out(503, STYLE + '<meta http-equiv=refresh content=8><title>One moment</title><h1>One moment</h1><p>The class server is still starting. This page tries again by itself.</p>')
    def registered(self, q): # somebody the LMS sends, with a pass it has signed (lms/speak_class/handoff.py): their registered name, their class, teacher or student
        w = passed(q)
        if not w: return self.out(403, STYLE + '<title>Class</title><h1>Please go in again</h1><p>Open your learning page and press Join.</p>')
        c = code('lms ' + w['class'])
        if not w['teacher'] and c not in running(): return self.out(200, STYLE + '<meta http-equiv=refresh content=6><title>Class</title><h1>Your teacher is not here yet</h1><p>Wait a moment. The class opens by itself.</p>' + AHEAD)
        self.enter(c, tidy(w['title']) or MAIN, tidy(w['name']), w['teacher'], w['teacher'], '', w.get('id', ''))
    def do_POST(self): # the answers of a class, from the page of the teacher who leads (dev/games/slides/log.js); only with a teacher's pass
        u = urllib.parse.urlparse(self.path); w = passed({k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}); n = int(self.headers.get('Content-Length') or 0)
        if u.path != '/trial/results' or not w.get('teacher') or not LMS: return self.out(403, 'No')
        if not 0 < n < 300000: return self.out(413, 'Too much')
        try: rows = json.loads(self.rfile.read(n)); assert isinstance(rows, list)
        except (ValueError, AssertionError): return self.out(400, 'Not readable')
        name = os.path.join(WAIT, f'{time.time_ns()}'); open(name + '.new', 'w', encoding='utf-8').write(json.dumps({'class': w['class'], 'rows': rows}, ensure_ascii=False)); os.replace(name + '.new', name + '.json'); self.out(200, 'ok')
    def answer(self):
        u = urllib.parse.urlparse(self.path); q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}; name = tidy(q.get('name', '')); parts = u.path.strip('/').split('/')
        if parts == ['trial', 'ahead']: return self.out(200, json.dumps(ahead()), kind='application/json')
        if parts == ['trial', 'bye']: return self.out(200, BYE)
        if parts == ['trial', 'lms']: return self.registered(q)
        teacher, student = parts == ['trial', LEAD], parts[:2] == ['trial', GUEST] and len(parts) in (2, 3)
        if not teacher and not student: return self.out(404, 'Not found')
        if student:
            c = parts[2] if len(parts) == 3 else ''
            if c and not re.fullmatch(r'[0-9a-f]{10}', c): return self.out(404, 'Not found')
            if not name: return self.out(200, STYLE + '<title>Class</title><h1>Your class</h1><form><input name=name placeholder="Your name" required maxlength=40 aria-label="Your name"><button>Join</button></form>' + AHEAD)
            if c and c not in running(): return self.out(200, STYLE + '<meta http-equiv=refresh content=6><title>Class</title><h1>Your teacher is not here yet</h1><p>Wait a moment. The class opens by itself.</p>' + AHEAD)
            title = MAIN
        else:
            title = tidy(q.get('other', '')) or tidy(q.get('class', ''))
            if not name or not title:
                R = running(); R.setdefault('', (MAIN, [], 0)); busy = [k for k, v in R.items() if v[1]]; pick = busy[0] if len(busy) == 1 else ''
                rows = ''.join(f'<label class=r><input type=radio name=class value="{html.escape(v[0], True)}"{" checked" if k == pick else ""}><span>{html.escape(v[0])}<small>{html.escape(who(v[1], v[2]))}</small></span></label>' for k, v in sorted(R.items(), key=lambda e: (e[0] != '', e[1][0])))
                return self.out(200, STYLE + f'<title>Teachers</title><h1>Teach a class</h1><form><input name=name placeholder="Your name" required maxlength=40 aria-label="Your name" value="{html.escape(name, True)}"><label>Which class?</label>{rows}<label>Or a class of your own: give it a name<input name=other maxlength=40 placeholder="For example: Tuesday beginners"></label><button>Join</button></form><p><small>For a class of your own, the next page shows the link for your students. The same class name always has the same link.</small></p>' + AHEAD)
            c = code(title); title = title if c else MAIN
            if c and 'go' not in q: # the link for the students, before the teacher goes in
                e = lambda v: html.escape(v, True)
                return self.out(200, STYLE + f'<title>{e(title)}</title><h1>{e(title)}</h1><p>Send this link to your students. It is always the same for this class.</p><input id=l readonly value="{e(guests(c))}" aria-label="Link for students"><button type=button onclick="l.select();navigator.clipboard.writeText(l.value).then(()=>this.textContent=\'Copied\')">Copy the link</button><form><input type=hidden name=name value="{e(name)}"><input type=hidden name=class value="{e(title)}"><input type=hidden name=go value=1><button>Go into the class</button></form>')
        self.enter(c, title, name, teacher, not (student and c), f'The link for your students: {guests(c)}')
    def enter(self, c, title, name, teacher, opens, note, id=''):
        if opens:
            made = ask('create', meetingID=meeting(c), name=title, moderatorPW=MP, attendeePW=AP, record='false', autoStartRecording='false', allowStartStopRecording='false', userCameraCap=1, disabledFeatures='presentation,breakoutRooms,polls,quizzes,sharedNotes,learningDashboard,externalVideos', audioBridge='bbb-webrtc-sfu', meetingExpireWhenLastUserLeftInMinutes=10, logoutURL=f'https://{HOST}/trial/bye', moderatorOnlyMessage=note, pluginManifests=json.dumps([{'url': f'https://{HOST}/class-slides/plugin/manifest.json'}]))
            if made.findtext('returncode') != 'SUCCESS': return self.out(502, 'The class could not be started. Please try again in a minute.')
        # by way of a small page: the tab remembers how it came in, so that it can go in again by itself if the server loses the class (first.py)
        to = url('join', meetingID=meeting(c), fullName=name, password=MP if teacher else AP, redirect='true', **IN, **({} if teacher else CHILD), **({'userID': 'lms-' + id} if id else {}))
        self.out(200, '<!doctype html><title>Class</title><body style="background:#102133"><script>try{sessionStorage.setItem("sn-way",location.pathname+location.search)}catch(e){}location.replace(' + json.dumps(to).replace('<', '\\u003c') + ')</script><noscript><a href="' + html.escape(to, True) + '">Go into the class</a></noscript>')
if __name__ == '__main__':
    if LMS: os.makedirs(WAIT, mode=0o700, exist_ok=True); threading.Thread(target=deliver, daemon=True).start()
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 8099))), H).serve_forever()
