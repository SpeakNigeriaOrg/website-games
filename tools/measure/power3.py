import numpy as np, itertools
r=np.random.default_rng(20261222)
def sim(n,k,g,reps=2000,p0=.32,sdb=.10,sdg=.15,sdw=.10):
    b=np.clip(r.normal(p0,sdb,(reps,n,1)),.25,.95); gg=r.normal(g,sdg,(reps,n,1)) if g else np.zeros((reps,n,1))
    q=lambda m:(r.random((reps,n,k))<np.clip(m+r.normal(0,sdw,(reps,n,k)),.02,.98)).mean(2)
    return q(b+gg)-q(b)
def power(d):
    n=d.shape[1]; obs=d.sum(1)
    S=np.array(list(itertools.product((1,-1),repeat=n))) if n<=12 else r.choice([1,-1],(2000,n))
    p=np.concatenate([((d[i:i+200]@S.T)>=obs[i:i+200,None]-1e-9).mean(1) for i in range(0,len(d),200)])
    return (p<=.05).mean()
print('n k | power at gain 0,10,20,30,40 | mean 95% half width at gain 20')
for n,k in ((5,3),(5,6),(8,6),(12,6),(20,3),(20,6),(30,3),(30,6),(50,3),(100,3),(200,3)):
    pw=[]
    for g in (0,.1,.2,.3,.4):
        d=sim(n,k,g); pw.append(round(float(power(d)),2))
        if g==.2: w=1.96*d.std(1,ddof=1).mean()/n**.5*100
    print(n,k,pw,round(float(w),1))
for p in (.1,.2,.31,.5,.7): print('see once',p,[round(1-(1-p)**n,2) for n in (3,5,10,20)])
