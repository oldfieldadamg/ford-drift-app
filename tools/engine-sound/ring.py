# How clearly each firing stands out: spread of the loudness from moment to moment (a tube fills the gaps), and lone tones that are not the engine's.
import numpy as np, sys
from measure import load
def swing(x,sr=12000):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); out=[]
    for a,b in ((300,900),(900,2500)):
        Y=X.copy(); Y[(f<a)|(f>b)]=0; y=np.fft.irfft(Y,len(x))
        H=np.fft.fft(y); n=len(y); H[n//2+1:]=0; H[1:n//2]*=2; e=np.abs(np.fft.ifft(H))
        w=1200; out.append(np.mean([e[i:i+w].std()/(e[i:i+w].mean()+1e-9) for i in range(0,n-w,w)]))
    return out
for n in sys.argv[1:]: print(n.ljust(14),*[' '.join(f'{v:.2f}' for v in swing(load(f'wav/{n}-mustang-{s}.wav')))+' |' for s in '0123'])
