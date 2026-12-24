"""Where each syllable's vowel falls in a kit recording: the best path of the known vowels and tones through the tone model's output.
Vowel peaks, not syllable edges: good for lighting something as it is said, not for cutting audio.
  python spans.py <kit dir> <out json> <word id> [<word id> ...]"""
import sys,json,torch,numpy as np
from common import *; from model import *; from paths import *
kit,out,ids=sys.argv[1],sys.argv[2],sys.argv[3:]; W={w['id']:w for w in json.load(open(kit+'/content.json'))['words']}; nets=[]
for f in ('b1.pt','b2.pt'): n=Net(); n.load_state_dict(torch.load(BASE/f)['sd']); n.eval(); nets.append(n)
A=[(w,feats(load(f"{kit}/{w['audio']}"))) for w in W.values() if voices().get(w['voice'])=='main' and (w['id'] in ids or hash(w['id'])%6==0)]; ref=float(np.median(np.concatenate([f[1][f[1]>0] for _,f in A]))); R={}
for w,(mel,f0) in A:
    if w['id'] not in ids: continue
    with torch.no_grad(): lp=sum(n(torch.tensor(assemble(mel,f0,ref))[None])[0] for n in nets).numpy()/2
    y=tok(labels(w['display'])); s=[0]+[a for t in y for a in (t,0)]; T=len(lp); D=np.full((T,len(s)),-1e9); B=np.zeros((T,len(s)),int); D[0,0]=lp[0,0]; D[0,1]=lp[0,s[1]]
    for t in range(1,T):
        for j in range(len(s)):
            c=[(D[t-1,j],j)]+([(D[t-1,j-1],j-1)] if j else [])+([(D[t-1,j-2],j-2)] if j>1 and s[j] and s[j]!=s[j-2] else []); v,B[t,j]=max(c); D[t,j]=v+lp[t,s[j]]
    j=max(len(s)-1,len(s)-2,key=lambda k:D[-1,k]); path=[j]
    for t in range(T-1,0,-1): j=B[t,j]; path.append(j)
    path=path[::-1]; R[w['id']]=[round(path.index(2*k+1)*.02,2) for k in range(len(y))]; print(w['display'],w['durationS'],R[w['id']])
json.dump(R,open(out,'w'))
