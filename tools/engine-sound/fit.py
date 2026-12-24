import sys,os,json,subprocess,numpy as np
sys.path.insert(0,'/home/user/sound'); os.chdir('/home/user/sound'); from measure import load,bands
R=[bands(load(f'wav/real-mustang-{s}.wav')) for s in '0123']
lo=np.array([.3,.10,.35,.12,600,400,.1,.8,.8,.2,.8,0]); hi=np.array([.6,.16,.6,.20,3000,2500,.8,1.6,1.8,.6,1.5,1]); rng=np.random.default_rng(1)
def go(P):
    jobs=[]
    for w in range(4):
        q=[{'id':i,'t':list(P[i])} for i in range(w,len(P),4)]; f=f'/tmp/ab/p{w}.json'; json.dump(q,open(f,'w')); jobs.append(subprocess.Popen(['node','fit.mjs',f]))
    [j.wait() for j in jobs]; out=[]
    for i in range(len(P)):
        e=[]
        for s in range(4):
            b=bands(np.fromfile(f'/tmp/ab/fit-{i}-{s}.f32','f4')); n=min(len(b),len(R[s])); e.append(np.abs(b[:n]-R[s][:n]).mean())
        out.append(np.mean(e))
    return np.array(out)
start=np.array([.4,.14,.5,.17,1200,600,.45,1.0,1.4,.35,1,1])
P=np.vstack([start,lo+(hi-lo)*rng.random((47,12))]); E=go(P)
print('start',E[0].round(2),'spread',np.sort(E)[:5].round(2),np.sort(E)[-3:].round(2)); 
C=(P-P.mean(0))/(P.std(0)+1e-9); print('pull of each',(C*(E-E.mean())[:,None]).mean(0).round(2))
for r in (.18,.1):
    top=P[np.argsort(E)[:4]]; Q=np.clip(top[rng.integers(0,4,32)]+rng.normal(0,r,(32,12))*(hi-lo),lo,hi); F=go(Q); P=np.vstack([P,Q]); E=np.r_[E,F]; print('best',np.sort(E)[:3].round(2))
for i in np.argsort(E)[:4]: print(E[i].round(2),P[i].round(3).tolist())
