import sys,pickle,random,time,json,torch,numpy as np
from collections import defaultdict
from common import *; from model import *; from paths import *
ensure(HOME/'retrained'); OUT=HOME/f'retrained/b{sys.argv[1]}.pt'   # never over base/, which the frozen thresholds name by hash
seed=int(sys.argv[1]); EP=int(sys.argv[2]); torch.manual_seed(seed);random.seed(seed);np.random.seed(seed); torch.set_num_threads(int(sys.argv[3]))
D=pickle.load(open(FEATURES/'slr.pkl','rb')); X2=pickle.load(open(FEATURES/'more.pkl','rb')); sp=sorted({d[1] for d in D}); f=[s for s in sp if s[2]=='f'];m=[s for s in sp if s[2]=='m']
held=set(random.Random(7).sample(f,3)+random.Random(7).sample(m,3))   # never trained on, same for every seed
by=defaultdict(list)
for d in D: by[d[1]].append(d[4][d[4]>0])
ref={s:float(np.median(np.concatenate(v))) for s,v in by.items()}
for d in X2:   # a FLEURS sentence is its own reference; Bible books share a reader
    if d[1].startswith('utt:'): ref[d[1]]=float(np.median(d[4][d[4]>0])) if (d[4]>0).any() else 150.
bk={}
for d in X2:
    if d[1].startswith('bible:'): bk.setdefault(d[1],[]).append(d[4][d[4]>0])
ref.update({k:float(np.median(np.concatenate(v))) for k,v in bk.items()})
ok=lambda d,l:len(l)>0 and len(d[4])//2>2*len(l)
tr=[(d[3],d[4],ref[d[1]],labels(d[2])) for d in D if d[1] not in held]+[(d[3],d[4],ref[d[1]],labels(d[2])) for d in X2]; te=[(d[3],d[4],ref[d[1]],labels(d[2])) for d in D if d[1] in held]
tr=[z for z in tr if ok((0,0,0,0,z[1]),z[3])]; te=[z for z in te if ok((0,0,0,0,z[1]),z[3])]; del D,X2,bk; print('train',len(tr),'test',len(te),flush=True)
N=Net(); torch.backends.mkldnn.enabled=True
if len(sys.argv)>4: N.load_state_dict(torch.load(sys.argv[4])['sd'])
LR=1.4e-3; opt=torch.optim.AdamW(N.parameters(),2e-3,weight_decay=.01); t0=time.time(); ep=0
def batches(X):
    ix=sorted(range(len(X)),key=lambda i:len(X[i][1])+random.random()*60); B=[ix[i:i+24] for i in range(0,len(ix),24)]; random.shuffle(B); return B
def coll(z,aug):
    z=[(assemble(np.asarray(m,np.float32),f,r),l) for m,f,r,l in z]
    L=max(len(a) for a,_ in z); x=np.zeros((len(z),L,43),np.float32)
    for i,(a,_) in enumerate(z):
        a=a.copy()
        if aug:
            a[:,40]+=3*random.gauss(0,.07); a[:,:40]+=np.random.randn(1,40)*.12+np.random.randn(*a[:,:40].shape)*random.random()*.25   # wrong reference pitch, room, noise
            for _ in range(2): q=random.randrange(max(1,len(a)-12)); a[q:q+random.randrange(12),:40]=0
            q=random.randrange(34); a[:,q:q+random.randrange(7)]=0
        x[i,:len(a)]=a
    return torch.tensor(x),torch.tensor([(len(a)+1)//2 for a,_ in z]),torch.cat([torch.tensor(tok(l)) for _,l in z]),torch.tensor([len(l) for _,l in z])
def loss(z,aug): x,xl,y,yl=coll(z,aug); return nn.functional.ctc_loss(N(x).transpose(0,1),y,xl,yl,zero_infinity=True)
el=0
while True:
    fr=ep/EP
    if fr>=1: break
    for g in opt.param_groups: g['lr']=LR*(.5*(1+np.cos(np.pi*min(1,fr)))+.02)
    N.train(); tl=[]
    for b in batches(tr):
        l=loss([tr[i] for i in b],True); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(N.parameters(),2.); opt.step(); tl.append(l.item())
    N.eval(); ep+=1
    with torch.no_grad(): el=np.mean([loss([te[i] for i in b],False).item() for b in batches(te)])
    torch.save(dict(sd=N.state_dict(),held=sorted(held),ref=ref),OUT)
    print(ep,round((time.time()-t0)/60,1),'train',round(np.mean(tl),3),'unseen voices',round(float(el),3),flush=True)
torch.save(dict(sd=N.state_dict(),held=sorted(held),ref=ref),OUT)
