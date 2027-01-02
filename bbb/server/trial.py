# Lasting links to the trial classes. Listens on this machine only; nginx passes /trial/ to it.
#   /trial/LEAD          teachers: their name, and which class. Any number of classes can run at the same time; each has a name, and its name always gives the same class and the same link
#   /trial/GUEST         students of the first class ("Trial class")
#   /trial/GUEST/<code>  students of any other class. It opens when a teacher is there
# Several teachers may be in one class: the slides (dev/games/slides/lead.js) sort out who leads.
import base64, hashlib, hmac, html, json, os, re, sys, threading, time, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as X
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: import classfilm as film # film.py beside this file; without it nothing is recorded
except ImportError: film = None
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
# a link opened inside WhatsApp, Facebook, Gmail and the like: their built-in browsers often refuse the camera and the microphone (the same script is in the two pages of lms/)
AHEAD += '''<script>{const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u);if(/FBA[NV]|FB_IAB|Instagram|WhatsApp|Messenger|Snapchat|TikTok|musical_ly|MicroMessenger| Line\\/|Telegram|GSA\\/|; wv\\)/.test(u)||(ios&&!/Safari\\//.test(u))){const b=document.createElement('div'),to=ios?'Safari':'Chrome';b.id='inapp';b.innerHTML='<b>Open this page in '+to+'</b><br>You opened it inside another app. There the camera and the microphone often do not work.<br><a>Open in '+to+'</a> <button type=button>Copy the link</button>';b.style.cssText='margin:0 0 1em;padding:.8em 1em;border:3px solid #c2410c;border-radius:.6em;background:#ffe3c2';b.querySelector('a').href=ios?location.href.replace(/^https/,'x-safari-https'):'intent://'+location.href.replace(/^https:..|#.*/g,'')+'#Intent;scheme=https;package=com.android.chrome;end';b.querySelector('button').onclick=e=>navigator.clipboard.writeText(location.href).then(()=>{e.target.textContent='Copied. Paste it in '+to});document.body.prepend(b)}}</script>'''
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
    with urllib.request.urlopen(url(call, **q), timeout=20) as r: a = X.fromstring(r.read())
    if call == 'getMeetings' and a.findtext('returncode') != 'SUCCESS': raise OSError('BigBlueButton: ' + (a.findtext('messageKey') or 'no')) # or everybody would wait for a teacher who is there
    return a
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
def passed(q, late=0): # what a pass that the LMS signed says, or {}; late: so many seconds longer
    d = q.get('d', ''); w = {}
    if KEY and hmac.compare_digest(signed(d).encode(), q.get('s', '').encode()): w = json.loads(base64.urlsafe_b64decode(d + '=' * (-len(d) % 4)))
    return w if w.get('until', 0) + late > time.time() else {}
def call(what, d): # one signed question to the LMS
    r = urllib.request.Request(LMS + '/api/method/speak_class.' + what, json.dumps({'d': d, 's': signed(d)}).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=15 if what == 'results.take' else 4) as a: return json.load(a).get('message')
def still(d, teacher): # may this person still go in? The LMS knows: a parent may have withdrawn, a student may have left. If it is away, the pass is enough; if it answers with a fault, only a teacher goes in
    if not LMS: return True
    try: return call('handoff.still', d) is not False
    except urllib.error.HTTPError as e: print('LMS, who may go in: fault', e.code, flush=True); return teacher or e.code in (502, 503, 504)
    except Exception as e: print('LMS, who may go in: away,', type(e).__name__, flush=True); return True
GIVEUP = 3 * 86400
def deliver(once=False): # hands the answers on to the LMS, the oldest first. What it does not take is tried again, ever more seldom, and never stands in the way of the others; after three days it is put aside for a person to look at (.refused; renamed to .json it is tried again)
    tries = {}
    while True:
        for f in sorted(os.listdir(WAIT)) if os.path.isdir(WAIT) else []:
            if not f.endswith('.json') or tries.get(f, (0, 0))[1] > time.time(): continue
            p = os.path.join(WAIT, f)
            try: call('results.take', open(p, encoding='utf-8').read()); os.remove(p); tries.pop(f, 0)
            except Exception as e:
                n = tries.get(f, (0, 0))[0] + 1; tries[f] = (n, time.time() + min(20 * 2 ** n, 3600)); print('LMS did not take', f, type(e).__name__, getattr(e, 'code', ''), flush=True)
                try:
                    if isinstance(e, (urllib.error.HTTPError, ValueError)) and time.time() - os.path.getmtime(p) > GIVEUP: os.replace(p, p[:-5] + '.refused')
                except OSError: pass
        if once: return
        time.sleep(3)
def health(): # for whoever looks after the server, and for a watching program: is everything that a class needs there?
    out = {'classes': True, 'lms': not LMS, 'waiting': 0, 'refused': 0}
    try: running()
    except Exception: out['classes'] = False
    if LMS:
        try: out['lms'] = call('handoff.hello', 'hello') == 'hello'
        except Exception: pass
        for f in os.listdir(WAIT) if os.path.isdir(WAIT) else []: out['waiting'] += f.endswith('.json'); out['refused'] += f.endswith('.refused')
    return out
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    cookie = ''
    def known(self, d, w): # a pass is for the device that uses it first: within ten minutes of being made it leaves a mark there, later it needs that mark. A copied address is then worth nothing
        n = 'sn' + hashlib.sha256(d.encode()).hexdigest()[:16]; v = signed('device ' + d)[:32]
        if re.search(rf'(?:^|; ){n}={v}(?:;|$)', self.headers.get('Cookie', '')): return True
        if time.time() > w.get('made', w['until']) + 600: return False
        self.cookie = f"{n}={v}; Path=/trial/; Max-Age={max(60, int(w['until'] - time.time()))}; Secure; HttpOnly; SameSite=Lax"; return True
    def out(self, status, body='', to=None, kind='text/html; charset=utf-8'):
        self.send_response(status); self.send_header('Content-Type', kind); self.send_header('Cache-Control', 'no-store'); self.send_header('X-Robots-Tag', 'noindex'); self.send_header('Referrer-Policy', 'no-referrer')
        if self.cookie: self.send_header('Set-Cookie', self.cookie)
        if to: self.send_header('Location', to)
        self.end_headers(); self.wfile.write(body.encode())
    def do_GET(self):
        try: self.answer()
        except (OSError, X.ParseError): self.out(503, STYLE + '<meta http-equiv=refresh content=8><title>One moment</title><h1>One moment</h1><p>The class server is still starting. This page tries again by itself.</p>')
    def registered(self, q): # somebody the LMS sends, with a pass it has signed (lms/speak_class/handoff.py): their registered name, their class, teacher or student
        w = passed(q)
        if not w.get('class') or not self.known(q['d'], w): return self.out(403, STYLE + '<title>Class</title><h1>Please go in again</h1><p>Open your learning page and press Join.</p>')
        if not still(q['d'], w['teacher']): return self.out(403, STYLE + '<title>Class</title><h1>You cannot go in just now</h1><p>Open your learning page to see why.</p>')
        c = code('lms ' + w['class'])
        if not w['teacher'] and not running().get(c, ('', []))[1]: # never children without a teacher
            return self.out(200, STYLE + '<meta http-equiv=refresh content=6><title>Class</title><h1>Your teacher is not here yet</h1><p>Wait a moment. The class opens by itself.</p>' + AHEAD)
        self.enter(c, tidy(w['title']) or MAIN, tidy(w['name']), w['teacher'], w['teacher'], '', w.get('id', ''), w['class'] if w['teacher'] and w.get('rec') else '')
    def watch(self, q, rest): # a recorded class, for somebody the learning site sends (recordings.py): the pass names one film
        w = passed(q); i = w.get('film', '')
        if not film or not re.fullmatch(film.ID, i) or not self.known(q['d'], w) or not os.path.exists(film.path(i, '.json')): return self.out(403, STYLE + '<title>Recording</title><h1>Please open it again</h1><p>Go back to your class page and choose the recording there.</p>')
        self.film(i, rest, lambda what: html.escape(f'/trial/watch/{what}?' + urllib.parse.urlencode({'d': q['d'], 's': q['s']}), True))
    def film(self, i, rest, where):
        if rest == ['slides']: return self.out(200, json.dumps(film.slides(i), ensure_ascii=False, separators=(',', ':')), kind='application/json')
        if rest == ['video']: self.send_response(200); self.send_header('Content-Type', 'video/mp4'); self.send_header('Cache-Control', 'private, no-store'); self.send_header('X-Accel-Redirect', f'/class-films/{i}.mp4'); self.end_headers(); return
        if rest: return self.out(404, 'Not found')
        self.out(200, film.PAGE.replace('FILM/video', where('video')).replace('FILM/slides', where('slides').replace('&amp;', '&')))
    def filmed(self, u, n): # what the slides show, from the page of the teacher who leads, if this class is being recorded
        if not film or not 0 < n < 3000000: return self.out(200, 'no')
        w = urllib.parse.urlparse(urllib.parse.parse_qs(u.query).get('way', [''])[0]); q = {k: v[0] for k, v in urllib.parse.parse_qs(w.query).items()}; body = self.rfile.read(n)
        if w.path == '/trial/lms': p = passed(q, 3600); c = code('lms ' + p['class']) if p.get('teacher') else None
        elif w.path == '/trial/' + LEAD: c = code(tidy(q.get('other', '')) or tidy(q.get('class', '')))
        else: c = None
        i = c is not None and next((m.findtext('internalMeetingID') for m in ask('getMeetings').iter('meeting') if m.findtext('meetingID') == meeting(c) and m.findtext('recording') == 'true'), None)
        if not i or not re.fullmatch(film.ID, i): return self.out(200, 'no')
        try: film.write(i, json.loads(body)); self.out(200, 'ok')
        except (ValueError, TypeError): self.out(400, 'Not readable')
    def films(self, rest): # for teachers: the recorded classes, and one of them. The film itself is sent by nginx (slides.nginx)
        L = f'/trial/{LEAD}/films'
        if not rest:
            rows = ''.join(f'<li style="margin:1em 0">' + (f'<a href="{L}/{f["id"]}">{html.escape(f["title"])}</a>' if f['seconds'] else html.escape(f['title']) + ' (still being made)') + f'<br><small>{time.strftime("%-d %B %Y, %H:%M", time.gmtime(f["at"] / 1000))} UTC' + (f', {round(f["seconds"] / 60)} minutes' if f['seconds'] else '') + '</small></li>' for f in film.films())
            return self.out(200, STYLE + f'<title>Recorded classes</title><h1>Recorded classes</h1><ul style="list-style:none;padding:0">{rows or "<li>None yet.</li>"}</ul>')
        if not re.fullmatch(film.ID, rest[0]) or not os.path.exists(film.path(rest[0], '.json')): return self.out(404, 'Not found')
        self.film(rest[0], rest[1:], lambda what: f'{L}/{rest[0]}/{what}')
    def do_POST(self): # the answers of a class, from the page of the teacher who leads (dev/games/slides/log.js); only with a teacher's pass
        u = urllib.parse.urlparse(self.path); w = passed({k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}, 86400); n = int(self.headers.get('Content-Length') or 0)
        if u.path == '/trial/film': return self.filmed(u, n)
        if u.path != '/trial/results' or not w.get('teacher') or not LMS:
            if 0 < n < 300000: self.rfile.read(n) # or the refusal gets lost on its way
            return self.out(403, 'No')
        if not 0 < n < 300000: return self.out(413, 'Too much')
        try: rows = json.loads(self.rfile.read(n)); assert isinstance(rows, list)
        except (ValueError, AssertionError): return self.out(400, 'Not readable')
        name = os.path.join(WAIT, f'{time.time_ns()}'); open(name + '.new', 'w', encoding='utf-8').write(json.dumps({'class': w['class'], 'rows': rows}, ensure_ascii=False)); os.replace(name + '.new', name + '.json'); self.out(200, 'ok')
    def answer(self):
        u = urllib.parse.urlparse(self.path); q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query).items()}; name = tidy(q.get('name', '')); parts = u.path.strip('/').split('/')
        if parts == ['trial', 'ahead']: return self.out(200, json.dumps(ahead()), kind='application/json')
        if parts == ['trial', 'health']: h = health(); return self.out(200 if h['classes'] and h['lms'] and not h['refused'] else 503, json.dumps(h), kind='application/json')
        if parts == ['trial', 'bye']: return self.out(200, BYE)
        if parts == ['trial', 'lms']: return self.registered(q)
        if parts[:2] == ['trial', 'watch'] and len(parts) < 4: return self.watch(q, parts[2:])
        if film and parts[:3] == ['trial', LEAD, 'films'] and len(parts) < 6: return self.films(parts[3:])
        teacher, student = parts == ['trial', LEAD], parts[:2] == ['trial', GUEST] and len(parts) in (2, 3)
        if not teacher and not student: return self.out(404, 'Not found')
        if student:
            c = parts[2] if len(parts) == 3 else ''
            if c and not re.fullmatch(r'[0-9a-f]{10}', c): return self.out(404, 'Not found')
            if not name: return self.out(200, STYLE + '<title>Class</title><h1>Your class</h1><form><input name=name placeholder="Your name" required maxlength=40 aria-label="Your name"><button>Join</button></form>' + AHEAD)
            if c and not running().get(c, ('', []))[1]: return self.out(200, STYLE + '<meta http-equiv=refresh content=6><title>Class</title><h1>Your teacher is not here yet</h1><p>Wait a moment. The class opens by itself.</p>' + AHEAD)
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
    def enter(self, c, title, name, teacher, opens, note, id='', batch=''): # batch: the group of the learning site whose classes are recorded
        if opens:
            rec = 'true' if film and (batch or title.casefold() in film.RECORD) else 'false'
            made = ask('create', meetingID=meeting(c), name=title, moderatorPW=MP, attendeePW=AP, record=rec, autoStartRecording=rec, allowStartStopRecording='false', userCameraCap=1, disabledFeatures='presentation,breakoutRooms,polls,quizzes,sharedNotes,learningDashboard,externalVideos', audioBridge='bbb-webrtc-sfu', meetingExpireWhenLastUserLeftInMinutes=10, endWhenNoModerator='true', endWhenNoModeratorDelayInMinutes=5, logoutURL=f'https://{HOST}/trial/bye', moderatorOnlyMessage=note, pluginManifests=json.dumps([{'url': f'https://{HOST}/class-slides/plugin/manifest.json'}]))
            if made.findtext('returncode') != 'SUCCESS': return self.out(502, 'The class could not be started. Please try again in a minute.')
            if batch and re.fullmatch(film.ID, made.findtext('internalMeetingID') or ''): film.belongs(made.findtext('internalMeetingID'), batch)
        # by way of a small page: the tab remembers how it came in, so that it can go in again by itself if the server loses the class (first.py)
        to = url('join', meetingID=meeting(c), fullName=name, password=MP if teacher else AP, redirect='true', **IN, **({} if teacher else CHILD), **({'userID': 'lms-' + id} if id else {}))
        self.out(200, '<!doctype html><title>Class</title><body style="background:#102133"><script>try{sessionStorage.setItem("sn-way",location.pathname+location.search)}catch(e){}location.replace(' + json.dumps(to).replace('<', '\\u003c') + ')</script><noscript><a href="' + html.escape(to, True) + '">Go into the class</a></noscript>')
if __name__ == '__main__':
    if LMS: os.makedirs(WAIT, mode=0o700, exist_ok=True); threading.Thread(target=deliver, daemon=True).start()
    if film: threading.Thread(target=film.keeper, args=(lambda i: ask('publishRecordings', recordID=i, publish='false'), call if LMS else None, lambda: {m.findtext('internalMeetingID') for m in ask('getMeetings').iter('meeting')}), daemon=True).start()
    ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('PORT', 8099))), H).serve_forever()
