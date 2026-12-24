"""Labels and features. A label is a vowel (or marked syllabic nasal) with its tone; the model reads the whole melody."""
import unicodedata as U, subprocess, numpy as np, re
V=['a','e','ẹ','i','o','ọ','u','N']; T=['high','mid','low']; K=1+len(V)*3   # 0 = blank
def labels(text):
    """[(vowel index, tone index)] in order."""
    out=[]; d=U.normalize('NFD',re.sub(r'\[[^\]]*\]',' ',text).lower()); i=0
    while i<len(d):
        c=d[i]; j=i+1
        while j<len(d) and U.combining(d[j]): j+=1
        m=d[i+1:j]; t=0 if '\u0301' in m else 2 if '\u0300' in m else 1
        dot='\u0323' in m or '\u0329' in m
        if c in 'aeiou': out.append((V.index({'e':'ẹ','o':'ọ'}.get(c,c) if dot else c),t))
        elif c in 'nm' and t!=1: out.append((7,t))
        i=j
    return out
tok=lambda l:[1+v*3+t for v,t in l]
R=16000; HOP=160
def load(p):
    b=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(p),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).copy()
def melbank(n=40,nfft=512):
    m=lambda f:2595*np.log10(1+f/700); e=700*(10**(np.linspace(m(60),m(7600),n+2)/2595)-1); f=np.fft.rfftfreq(nfft,1/R)
    return np.maximum(0,np.minimum((f[None]-e[:-2,None])/(e[1:-1]-e[:-2])[:,None],(e[2:,None]-f[None])/(e[2:]-e[1:-1])[:,None]))
MB=melbank().astype(np.float32); WIN=np.hanning(400).astype(np.float32)
def feats(x):
    """(log-mel [t,40], f0 Hz [t], 0 = unvoiced) every 10 ms"""
    import parselmouth
    x=x/(np.abs(x).max()+1e-6)*.7
    n=1+max(0,len(x)-400)//HOP; fr=np.lib.stride_tricks.sliding_window_view(np.pad(x,(0,max(0,400-len(x)))),400)[::HOP][:n]*WIN
    mel=np.log(np.abs(np.fft.rfft(fr,512)).astype(np.float32)**2@MB.T+1e-5)
    p=parselmouth.Sound(x.astype(np.float64),R).to_pitch_ac(time_step=.01,pitch_floor=65,pitch_ceiling=450)
    f=p.selected_array['frequency']; t=(np.arange(n)*HOP+200)/R; ix=np.clip(np.round((t-p.xs()[0])/.01).astype(int),0,len(f)-1)
    return mel.astype(np.float32),f[ix].astype(np.float32)
def assemble(mel,f0,ref):
    """model input: mel (mean-normalised), pitch in octaves from the speaker's median (bridged over gaps), voiced, slope"""
    v=f0>0; t=np.arange(len(f0)); o=np.interp(t,t[v],np.log2(f0[v]/ref)) if v.sum()>2 else np.zeros(len(f0))
    o=np.clip(o,-1.5,1.5); d=np.gradient(o)*10
    return np.concatenate([(mel-mel.mean(0))/3,(o*3)[:,None],v[:,None],d[:,None]],1).astype(np.float32)
