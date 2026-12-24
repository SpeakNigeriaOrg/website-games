import sys,glob,os,pickle,json,numpy as np
from multiprocessing import Pool
from common import *; from paths import *
D=str(CORPORA/'slr86')+'/'   # f/ and m/ with the recordings, line_index_female.tsv, line_index_male.tsv
def one(j):
    try: return (*j[:-1],*feats(load(j[-1])))
    except Exception as e: return (*j[:-1],None,str(e))
if __name__=='__main__':
    jobs=[]
    for s,ix in(('f','female'),('m','male')):
            fs={os.path.basename(p)[:-4]:p for p in glob.glob(D+s+'/**/*.wav',recursive=True)}
            for l in open(D+f'line_index_{ix}.tsv',encoding='utf8'):
                i,t=l.rstrip('\n').split('\t')[:2]
                if i in fs and not any(ch.isdigit() for ch in t) and '[abrupt]' not in t and '[hesitation]' not in t: jobs.append((i,'_'.join(i.split('_')[:2]),t,fs[i]))
    with Pool(THREADS) as p: r=p.map(one,jobs,chunksize=8)
    bad=[x for x in r if x[3] is None]; r=[x for x in r if x[3] is not None]
    pickle.dump(r,open(FEATURES/'slr.pkl','wb')); print('slr',len(r),'ok',len(bad),'failed',bad[:2],'speakers',len({x[1] for x in r}),'minutes',round(sum(len(x[4]) for x in r)/6000,1),'labels',sum(len(labels(x[2])) for x in r))
