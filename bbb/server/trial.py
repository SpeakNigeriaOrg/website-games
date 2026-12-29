# Two lasting links to one trial class. The class is made again whenever nobody is in it. Listens on this machine only; nginx passes /trial/ to it.
import hashlib, json, os, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
HOST, LEAD, GUEST = os.environ['HOST'], os.environ['LEAD'], os.environ['GUEST']
SECRET = [l.split('=', 1)[1].strip() for l in open('/etc/bigbluebutton/bbb-web.properties') if l.startswith('securitySalt=')][0]
MP, AP = hashlib.sha256(b'm' + LEAD.encode()).hexdigest()[:20], hashlib.sha256(b'a' + GUEST.encode()).hexdigest()[:20]
def url(call, **q):
    s = urllib.parse.urlencode(q); return f'https://{HOST}/bigbluebutton/api/{call}?{s}&checksum=' + hashlib.sha256((call + s + SECRET).encode()).hexdigest()
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def out(self, code, body='', to=None):
        self.send_response(code); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Cache-Control', 'no-store'); self.send_header('X-Robots-Tag', 'noindex')
        if to: self.send_header('Location', to)
        self.end_headers(); self.wfile.write(body.encode())
    def do_GET(self):
        u = urllib.parse.urlparse(self.path); role = {f'/trial/{LEAD}': 'teacher', f'/trial/{GUEST}': 'student'}.get(u.path)
        if not role: return self.out(404, 'Not found')
        name = urllib.parse.parse_qs(u.query).get('name', [''])[0].strip()[:40]
        if not name:
            return self.out(200, f'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Trial class</title><style>body{{font:20px system-ui;max-width:22em;margin:12vh auto;padding:0 1em}}input,button{{font:inherit;width:100%;box-sizing:border-box;padding:.7em;margin:.4em 0;border-radius:.5em;border:2px solid #333}}button{{background:#28609f;color:#fff}}</style><h1>Trial class</h1><p>You are joining as a {role}.</p><form><input name=name placeholder="Your name" required maxlength=40 aria-label="Your name"><button>Join</button></form>')
        with urllib.request.urlopen(url('create', meetingID='trial', name='Trial class', moderatorPW=MP, attendeePW=AP, record='false', autoStartRecording='false', allowStartStopRecording='false', maxParticipants=10, meetingExpireWhenLastUserLeftInMinutes=10, pluginManifests=json.dumps([{'url': f'https://{HOST}/class-slides/plugin/manifest.json'}])), timeout=20) as r: made = r.read().decode()
        if '<returncode>SUCCESS' not in made: return self.out(502, 'The class could not be started. Please try again in a minute.')
        self.out(302, to=url('join', meetingID='trial', fullName=name, password=MP if role == 'teacher' else AP, redirect='true'))
ThreadingHTTPServer(('127.0.0.1', 8099), H).serve_forever()
