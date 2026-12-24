"""How well do held-out-voice models confirm the written tones of whole sentences, and which game sentences pass?"""
import pickle,sys,json,numpy as np,itertools
from paths import *; S=HOME/'open-sentences'
R=[r for k in range(4) for r in pickle.load(open(S/f'sent{k}.pkl','rb'))]; print('sentences',len(R),'voices',len({r[1] for r in R}))
def marg(sc,w): o=max(v for k,v in sc.items() if k!=w); return sc[w]-o
def one(sc,w,i): # best score of any other tone at syllable i alone
    return sc[w]-max(sc[w[:i]+(t,)+w[i+1:]] for t in range(3) if t!=w[i])
syl=[];swap=[]; by={}; rows={}
for i,sp,t,lab,sc in R:
    w=tuple(q for _,q in lab); s=[one(sc,w,k) for k in range(len(w))]; hl=[sc[w]-sc[w[:k]+(2-w[k],)+w[k+1:]] for k in range(len(w)) if w[k]!=1]
    rows[i]=dict(text=t,n=len(w),margin=marg(sc,w),worst=min(s),bad=sum(x<0 for x in s),hl=min(hl) if hl else 99); syl+=[x>0 for x in s]; swap+=[x>0 for x in hl]; by.setdefault(min(len(w),13)//3*3,[]).append(rows[i]['margin']>0)
print('syllables whose written tone beats the other two there',round(np.mean(syl),3),' written beats its opposite (high/low)',round(np.mean(swap),3))
for k in sorted(by): print(f'  {k}-{k+2} syllables: whole sentence first {np.mean(by[k]):.0%} of {len(by[k])}')
# a false spelling: change one tone; how often would "no syllable prefers another tone by more than c" let it through, and how many true ones pass
for c in (0,-1,-2,-3):
    fa=[];
    for i,sp,t,lab,sc in R:
        w=tuple(q for _,q in lab)
        for k in range(len(w)):
            for q in range(3):
                if q!=w[k]:
                    z=w[:k]+(q,)+w[k+1:]
                    if z in sc: fa.append(sc[z]-max(sc[z[:k]+(u,)+z[k+1:]] for u in range(3) if u!=q)>c)
    print(f'  allow {c}: true sentences pass {np.mean([r["worst"]>c for r in rows.values()]):.0%}, a wrong tone goes unnoticed {np.mean(fa):.1%}')
use={x['src'] for x in json.load(open(REPO/'dev/games/okada/sentences.json'))['sentences']}
print('used in games',len(use),'judged',len(use&rows.keys()))
for i in sorted(use&rows.keys(),key=lambda i:rows[i]['worst']): r=rows[i]; print(f"{r['worst']:7.2f} hl {r['hl']:6.2f} bad {r['bad']}/{r['n']} {i} {r['text']}")
print('not judged',sorted(use-rows.keys())); json.dump(rows,open(S/'sentrows.json','w'),ensure_ascii=False)
