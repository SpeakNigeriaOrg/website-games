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
L=tempfile.mkdtemp();sys.path.insert(0,L);os.symlink(os.path.join(os.path.dirname(os.path.abspath(__file__)),'film.py'),f'{L}/classfilm.py') # it has this name on the server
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
# recorded groups of the learning site
bad0=bad
F=tempfile.mkdtemp();t.film.FILMS=F;I='a'*40+'-1700000000000';made=[]
old=t.ask
def ask(call,**q):
    if call=='create':made.append(q);return t.X.fromstring(f'<r><returncode>SUCCESS</returncode><internalMeetingID>{I}</internalMeetingID></r>')
    return old(call,**q)
t.ask=ask
get('/trial/lms?'+ps(True));ok('a group that is not recorded',made[-1]['record']=='false' and not os.listdir(F),os.listdir(F))
get('/trial/lms?'+ps(False,rec=True));ok('a student cannot start a recording',len(made)==1)
get('/trial/lms?'+ps(True,rec=True));ok('a recorded group',made[-1]['record']=='true' and json.load(open(f'{F}/{I}.for.json'))=={'class':'c1'})
t.film.write(I,[[0,{'c':12,'i':0}]]);json.dump({'title':'C','pieces':[[0,9e15]],'seconds':61.4},open(f'{F}/{I}.json','w'));open(f'{F}/{I}.mp4','w').write('x')
told=[];go=[[]]
def call(what,d):told.append((what,json.loads(d)));return True if what.endswith('take') else go[0]
t.film.report(call);ok('the learning site is told',told[0]==('recordings.take',{'class':'c1','film':I,'at':1700000000000,'seconds':61,'classes':[12],'stored':False}),told);n=len(told);t.film.report(call);ok('only once',[w for w,_ in told[n:]]==['recordings.gone'])
W2=ps(film=I);s,h,c=get('/trial/watch?'+W2);ok('a family opens the film',s==200 and '/trial/watch/video?' in h and 'FILM/' not in h and c,h[:80]);ok('its slides',json.loads(get('/trial/watch/slides?'+W2,c)[1])['slides'][0][1]['c']==12)
ok('no film without a good pass',get('/trial/watch?'+W2+'0')[0]==403);ok('a pass for the class opens no film',get('/trial/watch?'+ps())[0]==403);ok('nor one that ran out',get('/trial/watch?'+ps(film=I,until=-5))[0]==403);ok('nor the other way round',get('/trial/lms?'+W2)[0]!=500)
go[0]=['b'*40+'-1700000000000'];t.film.report(call);ok('nothing goes that was not named',os.path.exists(f'{F}/{I}.mp4'));go[0]=[I];t.film.report(call);ok('a marked film is deleted',not os.listdir(F),os.listdir(F))
# into the storage
t.film.belongs(I,'c1');t.film.write(I,[[0,{'c':12,'i':0}]]);json.dump({'title':'C','pieces':[[0,9e15]],'seconds':61.4},open(f'{F}/{I}.json','w'));open(f'{F}/{I}.mp4','w').write('x')
puts=[];down=[1];t.film.STORE='https://s/c';go[0]=[]
def put(name,body,size,kind):
    if down[0]:raise OSError('away')
    puts.append(name);body if isinstance(body,bytes) else body.read()
t.film.put=put;told.clear();t.film.report(call);ok('storage away: film kept, nobody told',not told and os.path.exists(f'{F}/{I}.mp4'))
down[0]=0;t.film.report(call);ok('stored, then told',puts==[I+'.json',I+'.mp4'] and told[0][1]['stored'] is True,told);t.film.report(call);ok('stored only once',len(puts)==2)
os.utime(f'{F}/{I}.stored',(1,1));t.film.report(call);ok('the copy here goes after two weeks',not os.listdir(F),os.listdir(F))
# a film that was left unfinished
V=tempfile.mkdtemp();t.film.BBB=V;os.makedirs(f'{V}/recording/status/recorded');ran=[];t.film.subprocess=type('S',(),{'run':staticmethod(lambda a,**k:ran.append(a))});work=[False];t.film.ending=lambda i:None;t.film.busy=lambda:work[0]
t.film.write(I,[[0,{'c':1,'i':0}]]);R=f'{V}/recording/status/recorded/{I}.done';none=lambda:set();m=lambda tried,idle=True,on=none:t.film.mend(on,tried,idle)
m({});ok('the class has only just ended: wait',not os.path.exists(R));os.utime(f'{F}/{I}.ndjson',(1,1))
work[0]=True;ok('BigBlueButton is at work: wait',m({}) is False and not os.path.exists(R));work[0]=False
ok('idle for the first time: wait',m({},False) is True and not os.path.exists(R));m({},on=lambda:{I});ok('the class is still on: wait',not os.path.exists(R))
y={};m(y);ok('not collected: as if it had just ended',os.path.exists(R));os.remove(R);m(y);ok('not again at once',not os.path.exists(R))
os.makedirs(f'{V}/recording/raw/{I}');open(f'{V}/recording/raw/{I}/events.xml','w').close();y={};m(y);ok('collected: made again',ran==[['bbb-record','--rebuild',I]],ran)
for _ in range(5):y[I]=(y[I][0],0);m(y)
ok('three times at most',len(ran)==3,ran);open(f'{F}/{I}.json','w').close();m({});ok('a finished film is left alone',len(ran)==3)
print('BAD' if bad else 'all good',bad or '')
