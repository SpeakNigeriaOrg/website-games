"""FLEURS and BibleTTS, cut down to what teaches tone: sentences whose vowels are really marked, without foreign words or digits."""
import sys,json,glob,os,pickle,unicodedata as U,random,re
from multiprocessing import Pool
from common import *; from paths import *
M=str(CORPORA/'more')+'/'
def good(t):
    d=U.normalize('NFD',t.lower()); v=sum(c in 'aeiou' for c in d); k=d.count('\u0300')+d.count('\u0301'); w=re.findall(r'[^\W\d_]+',U.normalize('NFC',t.lower()))
    return v>3 and .45<=k/v and not any(c.isdigit() for c in t) and sum(any(c in x for c in 'cqvxz') for x in w)==0
def one(j):
    try: x=load(j[3]); return None if len(x)>16*R else (j[0],j[1],j[2],*(lambda f:(f[0].astype(np.float16),f[1]))(feats(x)))
    except Exception: return None
if __name__=='__main__':
    J=[]
    for s in('train','dev','test'):
        f={os.path.basename(p):p for p in glob.glob(M+f'a_{s}/**/*.wav',recursive=True)}
        for l in open(M+s+'.tsv',encoding='utf8'):
            p=l.rstrip('\n').split('\t')
            if p[1] in f and good(p[2]): J.append(('fl_'+p[1],'utt:fl_'+p[1],p[2],f[p[1]]))   # no speaker names: the sentence is its own pitch reference
    n=len(J); B=[json.loads(l) for l in open(M+'bible/bibletts_yo/manifest.jsonl',encoding='utf8')]; B=[b for b in B if good(b['text']) and b['seconds']<14]; random.Random(1).shuffle(B)
    for b in B[:4200]:
        p=next((q for q in(M+'bible/'+b['audio'],M+'bible/bibletts_yo/'+b['audio']) if os.path.exists(q)),None)
        if p: J.append(('bi_'+b['audio'],'bible:'+b['book'],b['text'],p))
    print('fleurs',n,'bible',len(J)-n,flush=True)
    with Pool(THREADS) as P: r=[x for x in P.imap_unordered(one,J,chunksize=16) if x]
    pickle.dump(r,open(FEATURES/'more.pkl','wb')); print(len(r),'kept; hours',round(sum(len(x[4]) for x in r)/360000,1),'labels',sum(len(labels(x[2])) for x in r))
