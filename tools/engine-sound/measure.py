import subprocess, numpy as np, sys
def load(f, sr=12000):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32)
B=[38,100,170,260,400,620,950,1500,2400,4000,6000]
def bands(x,sr=12000):
    w=np.hanning(2048); out=[]
    for i in range(0,len(x)-2048,240):
        P=np.abs(np.fft.rfft(x[i:i+2048]*w))**2; f=np.fft.rfftfreq(2048,1/sr); P[f<38]=0; P/=P.sum()+1e-20
        out.append([P[(f>=a)&(f<b)].sum() for a,b in zip(B,B[1:])])
    return 10*np.log10(np.array(out)+1e-5)
if __name__=='__main__':
    print(' '*18,*[f'{b:6d}' for b in B[:-1]])
    for seg in '0123':
        r=bands(load(f'wav/real-mustang-{seg}.wav'))
        print(f'real {seg}'.ljust(18),*[f'{v:6.1f}' for v in r.mean(0)])
        for k in sys.argv[1:] or ['game','physics','synth']:
            m=bands(load(f'wav/{k}-mustang-{seg}.wav')); n=min(len(r),len(m))
            print(f'{k} {seg}'.ljust(18),*[f'{v:6.1f}' for v in m.mean(0)],f' off by {np.abs(r[:n]-m[:n]).mean():.1f} dB')
