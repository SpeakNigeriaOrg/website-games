# within-child: k taught, k held-back words, one 4-picture question each. p0 child-level base, gain child-level.
import random, statistics as st, itertools, math
random.seed(20261222)
def child(k,p0,g,sdb=.10,sdg=.15,sdw=.10):
    b=min(.95,max(.25,random.gauss(p0,sdb))); gg=random.gauss(g,sdg)
    q=lambda p:min(.98,max(.02,p+random.gauss(0,sdw)))
    return sum(random.random()<q(b+gg) for _ in range(k))/k - sum(random.random()<q(b) for _ in range(k))/k
def signflip(d):  # one-sided exact/MC sign-flip
    n=len(d); obs=sum(d)
    if n<=12:
        c=sum(1 for s in itertools.product((1,-1),repeat=n) if sum(a*b for a,b in zip(s,d))>=obs-1e-9); return c/2**n
    m=400; return (1+sum(sum(x if random.random()<.5 else -x for x in d)>=obs-1e-9 for _ in range(m)))/(m+1)
def run(n,k,g,reps=600):
    h=0;w=[]
    for _ in range(reps):
        d=[child(k,.32,g) for _ in range(n)]
        if signflip(d)<=.05:h+=1
        w.append(1.96*(st.stdev(d)/math.sqrt(n)) if n>1 else 0)
    return h/reps,100*st.mean(w)
print('k gain n power half')
for n,k in ((5,3),(5,6),(8,6),(12,6),(20,3),(20,6),(30,3),(50,3),(100,3),(200,3)):
    for g in (0,.10,.20,.30,.40):
        p,w=run(n,k,g); print(k,g,n,round(p,2),round(w,1))
