"""The way into class, with a pretend BigBlueButton and a pretend LMS: python3 bbb/server/test_trial.py bbb/server/trial.py"""
import base64,hashlib,hmac,http.server,importlib.util,json,os,sys,tempfile,threading,time,urllib.request,urllib.error
T=tempfile.mkdtemp();teach=[1];lms={'code':200,'still':True,'raw':None,'got':[]}
class B(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        x='<response><returncode>SUCCESS</returncode><meetings>'+''.join(f'<meeting><meetingID>{m}</meetingID><meetingName>x</meetingName><attendees>'+('<attendee><fullName>T</fullName><role>MODERATOR</role></attendee>' if teach[0] else '')+'<attendee><fullName>K</fullName><role>VIEWER</role></attendee></attendees></meeting>' for m in meets)+'</meetings></response>'
        if teach[0]=='bad':x='<response><returncode>FAILED</returncode><messageKey>checksumError</messageKey></response>'
        s.send_response(200);s.end_headers();s.wfile.write(x.encode())
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers['Content-Length'])))
        if lms['raw']:s.wfile.write(lms['raw']);return
        w=s.path.split('.')[-1];m={'still':lms['still'],'hello':'hello'}.get(w)
        code=lms['code'](d) if callable(lms['code']) else lms['code']
        if w=='take' and code==200:lms['got'].append(json.loads(d['d']))
        s.send_response(code);s.end_headers();s.wfile.write(json.dumps({'message':m}).encode())
b=http.server.ThreadingHTTPServer(('127.0.0.1',0),B);threading.Thread(target=b.serve_forever,daemon=True).start();u=f'http://127.0.0.1:{b.server_port}'
os.environ.update(HOST='h',LEAD='lead',GUEST='guest',LMSKEY='k',LMSURL=u,RESULTS=T,SECRET='s',API=u+'/api')
sp=importlib.util.spec_from_file_location('trial',sys.argv[1]);t=importlib.util.module_from_spec(sp);sp.loader.exec_module(t);meets=[t.meeting(t.code('lms c1'))]
w=http.server.ThreadingHTTPServer(('127.0.0.1',0),t.H);threading.Thread(target=w.serve_forever,daemon=True).start();W=f'http://127.0.0.1:{w.server_port}'
def ps(teacher=False,made=0,until=3600,**k):
    d=base64.urlsafe_b64encode(json.dumps({'class':'c1','title':'C','name':'Kid','teacher':teacher,'id':'n1','made':int(time.time())+made,'until':int(time.time())+until,**k}).encode()).decode().rstrip('=');return f'd={d}&s={t.signed(d)}'
def get(p,cookie='',data=None):
    r=urllib.request.Request(W+p,data,{'Cookie':cookie})
    try:a=urllib.request.urlopen(r)
    except urllib.error.HTTPError as e:a=e
    return a.status,a.read().decode(),(a.headers.get('Set-Cookie') or '').split(';')[0]
bad=0
def ok(n,c,x=''):
    global bad;bad+=not c;print('ok  ' if c else 'BAD ',n,'' if c else x)
p=ps();s,h,c=get('/trial/lms?'+p);ok('a student goes in',s==200 and 'sn-way' in h and c,h[:200])
s,h,_=get('/trial/lms?'+p.replace('&s=','&s=0'));ok('altered pass',s==403)
s,h,_=get('/trial/lms?'+ps(until=-5));ok('pass that ran out',s==403)
q=ps(made=-700);ok('address copied to another device after ten minutes',get('/trial/lms?'+q)[0]==403)
d=q[2:].split('&')[0];ck='sn'+hashlib.sha256(d.encode()).hexdigest()[:16]+'='+t.signed('device '+d)[:32];ok('the same device comes back later',get('/trial/lms?'+q,'a=b; '+ck)[0]==200)
lms['still']=False;ok('withdrawn consent',get('/trial/lms?'+ps())[0]==403);lms['still']=True
lms['code']=500;ok('LMS faulty: no student',get('/trial/lms?'+ps())[0]==403);ok('LMS faulty: teacher goes in',get('/trial/lms?'+ps(True))[0]!=403)
lms['code']=503;ok('LMS restarting: student goes in',get('/trial/lms?'+ps())[0]==200);lms['code']=200
teach[0]=0;s,h,_=get('/trial/lms?'+ps());ok('children there but no teacher: wait','not here yet' in h);s,h,_=get(f"/trial/guest/{t.code('lms c1')}?name=K");ok('open link, no teacher: wait','not here yet' in h)
teach[0]='bad';ok('wrong BigBlueButton secret is not a late teacher',get('/trial/lms?'+ps())[0]==503);ok('health says so',json.loads(get('/trial/health')[1])['classes'] is False);teach[0]=1
ok('health is good',get('/trial/health')[0]==200)
R=lambda p:get('/trial/results?'+p,data=b'[{"key":"r/1"}]')[0]
ok('student cannot send answers',R(ps())==403);ok('teacher can',R(ps(True))==200);ok('with a pass that ran out an hour ago',R(ps(True,until=-3600))==200);ok('not with one of two days ago',R(ps(True,until=-180000))==403)
t.deliver(True);ok('answers delivered',len(lms['got'])==2 and not os.listdir(T))
for x in 'ab':open(f'{T}/{x}.json','w').write(json.dumps({'class':x,'rows':[]}))
lms['code']=lambda d:500 if '"a"' in d['d'] else 200;t.deliver(True);ok('one bad file does not block the next',os.listdir(T)==['a.json'],os.listdir(T))
lms['code']=417;t.deliver(True);ok('not put aside at once',os.listdir(T)==['a.json']);os.utime(f'{T}/a.json',(1,1));t.deliver(True);ok('put aside after three days',os.listdir(T)==['a.refused']);ok('health tells',get('/trial/health')[0]==503)
open(f'{T}/c.json','w').write('{}');lms['raw']=b'garbage\r\n';t.deliver(True);ok('garbled answer does not stop it','c.json' in os.listdir(T));lms['raw']=None;lms['code']=200;t.deliver(True);ok('and it is delivered later','c.json' not in os.listdir(T))
print('BAD' if bad else 'all good',bad or '')
