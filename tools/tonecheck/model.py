import torch as _t; _t.backends.mkldnn.enabled=False
import torch,torch.nn as nn,itertools,numpy as np
from common import K,assemble,tok
class Net(nn.Module):
    def __init__(s,h=160,mel=True):
        super().__init__(); s.mel=mel
        s.c=nn.Sequential(nn.Conv1d(43,h,5,padding=2),nn.GELU(),nn.Dropout(.15),nn.Conv1d(h,h,5,stride=2,padding=2),nn.GELU(),nn.Dropout(.15))
        s.r=nn.LSTM(h,h,2,batch_first=True,bidirectional=True,dropout=.25); s.o=nn.Sequential(nn.Dropout(.25),nn.Linear(2*h,K))
    def forward(s,x):
        if not s.mel: x=torch.cat([x[...,:40]*0,x[...,40:]],-1)
        x=s.c(x.transpose(1,2)).transpose(1,2); return s.o(s.r(x)[0]).log_softmax(-1)
def alts(lab):
    n=len(lab)
    if n<=6: ts=itertools.product(range(3),repeat=n)
    else:
        w=[t for _,t in lab]; ts={tuple(w)}
        for a,b in itertools.combinations(range(n),2):
            for p in range(3):
                for q in range(3): z=list(w); z[a]=p; z[b]=q; ts.add(tuple(z))
    return [tuple(t) for t in ts]
def score(lps,lab):
    """{tone sequence: log-likelihood}; lps: list of [t,K] log-probs, one per model, averaged in log space"""
    A=alts(lab); tot=0
    for lp in lps:
        y=torch.tensor([tok([(v,t) for (v,_),t in zip(lab,a)]) for a in A])
        tot=tot-nn.functional.ctc_loss(lp[:,None].expand(-1,len(A),-1),y,torch.full((len(A),),len(lp)),torch.full((len(A),),len(lab)),reduction='none')
    return dict(zip(A,(tot/len(lps)).tolist()))
def evaluate(rows):
    """rows: (group, lab, scores). written-first rate, and the pass rate when at most 1% / 2% of one-tone-wrong spellings pass"""
    out={}
    for g in sorted({r[0] for r in rows})+['ALL']:
        R=[r for r in rows if g in('ALL',r[0])]; M=[];F=[];first=0;ht=n=sw=0
        for _,lab,sc in R:
            w=tuple(t for _,t in lab); best=sorted(sc.values(),reverse=True); mg=lambda a:sc[a]-(best[1] if sc[a]==best[0] else best[0])
            M.append(mg(w)); first+=M[-1]>0; top=max(sc,key=sc.get); n+=len(w); ht+=sum(a==b for a,b in zip(w,top)); sw+=sum(abs(a-b)==2 for a,b in zip(w,top))
            for i in range(len(w)):
                for t in range(3):
                    if t!=w[i]: z=list(w); z[i]=t; F.append(mg(tuple(z)))
        M=np.array(M);F=np.array(F); r=dict(words=len(R),first=round(first/len(R),3),syll=round(ht/n,3),swap=round(sw/n,3),wrong_tests=len(F))
        for fa in(.01,.02): th=max(0,np.quantile(F,1-fa)); r[f'pass@{int(fa*100)}%']=round(float((M>th).mean()),3)
        out[g]=r
    return out
