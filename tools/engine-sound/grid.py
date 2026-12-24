import subprocess, json, sys, itertools, numpy as np
from measure import load, bands, B
import glob, os
FFT=1<<18
ir={}
for f in sorted(glob.glob('work/*.wav')): ir[os.path.basename(f)[:-4]]=np.fft.rfft(load(f,48000),FFT)
ir['none']=np.ones(FFT//2+1)
real=[bands(load(f'wav/real-mustang-{s}.wav')) for s in '01']
def bands48(x):
    X=np.fft.rfft(x); n=len(x); m=int(round(n/4)); return bands(np.fft.irfft(X[:m//2+1],m))
rng=np.random.default_rng(1)
def score(more, knobs):
    raws=[]
    for s in '01':
        subprocess.run(['node','raw.mjs','mustang',s,'/tmp/raw.f32',json.dumps(more)],check=True); raws.append(np.fromfile('/tmp/raw.f32',np.float32).reshape(-1,2).astype(float))
    res=[]
    for name,edge,noise in knobs:
        err=[]; prof=[]
        for r,w in zip(real,raws):
            sl=np.vstack([np.zeros((1,2)),np.diff(w,axis=0)])*48000
            h=rng.uniform(-1,1,w.shape); H=np.fft.rfft(h,axis=0); f=np.fft.rfftfreq(len(h),1/48000); H*= (1/np.sqrt(1+(f/2000)**8))[:,None]; h=np.fft.irfft(H,len(h),axis=0)
            v=sl*edge+w*(noise*h+1-noise)*(1-edge)
            y=np.fft.irfft(np.fft.rfft(v.sum(1),FFT)*ir[name],FFT)[:len(v)]
            b=bands48(y); n=min(len(b),len(r)); err.append(np.abs(b[:n]-r[:n]).mean()); prof.append(b.mean(0))
        res.append((np.mean(err),name,edge,noise,prof))
    return sorted(res,key=lambda t:t[0])
if __name__=='__main__':
    knobs=[(n,e,z) for n in ir for e in (0,.0001,.0003,.001,.01) for z in (0,.3,.7)]
    for more in ({},{'lengths':[100,172]},{'lengths':[60,66]}):
        for r in score(more,knobs)[:5]: print(more,*[r[0].round(2),*r[1:4]],np.round(r[4][0]).astype(int))
