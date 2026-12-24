import numpy as np, sys
from measure import load
def tonal(x,sr=12000,N=4096):
    w=np.hanning(N); f=np.fft.rfftfreq(N,1/sr); out=[]
    for i in range(0,len(x)-N,600):
        P=np.abs(np.fft.rfft(x[i:i+N]*w))**2; r=[]
        for a,b in ((80,300),(300,600),(600,1200)): q=P[(f>=a)&(f<b)]; r.append(10*np.log10(q.mean()/np.exp(np.log(q+1e-15).mean())))
        out.append(r)
    return np.mean(out,0)
for n in sys.argv[1:]:
    print(n.ljust(14),*[ ' '.join(f'{v:5.1f}' for v in tonal(load(f'wav/{n}-mustang-{s}.wav')))+'  |' for s in '0123'])
