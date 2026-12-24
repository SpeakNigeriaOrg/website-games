"""Judge OpenSLR 86 sentences with models that never heard the speaker or the sentence.
sent.py base        train on FLEURS + BibleTTS only
sent.py fold K      adapt the base to three quarters of the 36 voices, score the other quarter"""
import sys,pickle,random,time,torch,numpy as np,re
from collections import defaultdict
from common import *; from model import *; from paths import *
S=HOME/'open-sentences'; ensure(S); mode=sys.argv[1]; k=int(sys.argv[2]) if mode=='fold' else -1; F=4
torch.manual_seed(5+k);random.seed(5+k);np.random.seed(5+k); torch.set_num_threads(5 if mode=='base' else 3); torch.backends.mkldnn.enabled=True
key=lambda t:re.sub(r'[\W_]+',' ',U.normalize('NFC',re.sub(r'\[[^\]]*\]',' ',t).lower())).strip()
def med(D):
    by=defaultdict(list)
    for d in D: by[d[1]].append(d[4][d[4]>0])
    return {s:float(np.median(np.concatenate(v))) if sum(map(len,v)) else 150. for s,v in by.items()}
def pack(D): r=med(D); return [z for z in ((d[3],d[4],r[d[1]],labels(d[2])) for d in D) if len(z[3])>0 and len(z[1])//2>2*len(z[3])]
if mode=='base': tr=pack(pickle.load(open(FEATURES/'more.pkl','rb'))); LR,EP=2e-3,9
else:
    D=pickle.load(open(FEATURES/'slr.pkl','rb')); sp=sorted({d[1] for d in D}); random.Random(3).shuffle(sp); held=set(sp[k::F]); texts={key(d[2]) for d in D if d[1] in held}
    te=[d for d in D if d[1] in held]; tr=pack([d for d in D if d[1] not in held and key(d[2]) not in texts]); LR,EP=1.2e-3,9
    print('fold',k,'voices held',len(held),'train',len(tr),'judge',len(te),flush=True)
N=Net()
if mode=='fold': N.load_state_dict(torch.load(S/'sbase.pt')['sd'])
opt=torch.optim.AdamW(N.parameters(),LR,weight_decay=.01); t0=time.time()
def coll(z,aug):
    z=[(assemble(np.asarray(m,np.float32),f,r),l) for m,f,r,l in z]; L=max(len(a) for a,_ in z); x=np.zeros((len(z),L,43),np.float32)
    for i,(a,_) in enumerate(z):
        a=a.copy()
        if aug:
            a[:,40]+=3*random.gauss(0,.07); a[:,:40]+=np.random.randn(1,40)*.12+np.random.randn(*a[:,:40].shape)*random.random()*.25
            for _ in range(2): q=random.randrange(max(1,len(a)-12)); a[q:q+random.randrange(12),:40]=0
            q=random.randrange(34); a[:,q:q+random.randrange(7)]=0
        x[i,:len(a)]=a
    return torch.tensor(x),torch.tensor([(len(a)+1)//2 for a,_ in z]),torch.cat([torch.tensor(tok(l)) for _,l in z]),torch.tensor([len(l) for _,l in z])
for ep in range(EP):
    for g in opt.param_groups: g['lr']=LR*(.5*(1+np.cos(np.pi*ep/EP))+.02)
    ix=sorted(range(len(tr)),key=lambda i:len(tr[i][1])+random.random()*60); B=[ix[i:i+24] for i in range(0,len(ix),24)]; random.shuffle(B); N.train(); tl=[]
    for b in B:
        x,xl,y,yl=coll([tr[i] for i in b],True); l=nn.functional.ctc_loss(N(x).transpose(0,1),y,xl,yl,zero_infinity=True); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(N.parameters(),2.); opt.step(); tl.append(l.item())
    print(ep+1,round((time.time()-t0)/60,1),round(float(np.mean(tl)),3),flush=True)
    torch.save(dict(sd=N.state_dict()),S/('sbase.pt' if mode=='base' else f's{k}.pt'))
if mode=='fold':
    N.eval(); r=med(te); out=[]; torch.backends.mkldnn.enabled=False
    with torch.no_grad():
        for d in te:
            lab=labels(d[2])
            if not 2<=len(lab)<=16: continue
            lp=N(torch.tensor(assemble(np.asarray(d[3],np.float32),d[4],r[d[1]]))[None])[0]
            if len(lp)<=2*len(lab): continue
            out.append((d[0],d[1],d[2],lab,score([lp],lab)))
    pickle.dump(out,open(S/f'sent{k}.pkl','wb')); print('scored',len(out))
