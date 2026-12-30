# Lays the old shape of each track (map.json) on the raceways of the map -> fit.json. route.py then follows the real road.
import json,math,sys,numpy as np,re
from scipy.spatial import cKDTree
P=eval(re.search(r'^P=(\{.*\})',open(__file__.rsplit('/',1)[0]+'/osm.py').read(),re.M).group(1))
G=json.load(open('map.json'))
def load(site):
    d=json.load(open(f'{site}.osm.json'))['elements']; la,lo,_=P[site]
    ky=111132.95-559.85*math.cos(2*math.radians(la)); kx=111412.88*math.cos(math.radians(la))-93.5*math.cos(3*math.radians(la))
    N={e['id']:((e['lon']-lo)*kx,-(e['lat']-la)*ky) for e in d if e['type']=='node'}
    return d,N,(la,lo,kx,ky)
def lines(d,N,f): return [(e,np.array([N[n] for n in e['nodes'] if n in N])) for e in d if e['type']=='way' and f(e.get('tags',{}))]
def dense(L,step=2):
    out=[]
    for a in L:
        for p,q in zip(a[:-1],a[1:]):
            n=max(1,int(np.hypot(*(q-p))/step)); out.append(p+(q-p)*np.linspace(0,1,n,endpoint=False)[:,None])
    return np.concatenate(out)
def fit(track,site,want=None,kind=('raceway',)):
    d,N,geo=load(site); ways=lines(d,N,lambda t:t.get('highway') in kind and (not want or re.search(want,t.get('name',''))))
    O=dense([a for _,a in ways]); p=np.array(G[track]['p'])[:,:2]/10.17; p=p[::max(1,len(p)//900)]
    # where: correlation on a 10 m raster
    best=None; lo=O.min(0)-600; sz=np.ceil((O.max(0)+600-lo)/10).astype(int)
    R=np.zeros(sz); ij=((O-lo)/10).astype(int); R[ij[:,0],ij[:,1]]=1
    from scipy.ndimage import gaussian_filter; R=gaussian_filter(R,1.2); FR=np.fft.rfft2(R)
    for mir in (1,-1):
        for deg in (0,) if mir==1 else ():
            q=p*[mir,1]; c=q-q.min(0); K=np.zeros(sz); m=(c/10).astype(int); ok=(m<sz).all(1); np.add.at(K,(m[ok,0],m[ok,1]),1)
            C=np.fft.irfft2(FR*np.conj(np.fft.rfft2(K)),s=sz); i=np.unravel_index(C.argmax(),C.shape); v=C.max()/ok.sum()
            if best is None or v>best[0]: best=(v,q,lo+np.array(i)*10-q.min(0))
    q=best[1]; t=cKDTree(O); s,R2,T=1,np.eye(2),best[2]
    for it in range(80):
        w=(s*q@R2.T)+T; dd,ix=t.query(w); lim=max(6,np.quantile(dd,.9)) if it<60 else max(4,np.quantile(dd,.97)); ok=dd<=lim
        A,B=q[ok],O[ix[ok]]; ma,mb=A.mean(0),B.mean(0); U,S,V=np.linalg.svd((B-mb).T@(A-ma)); D=np.diag([1,np.sign(np.linalg.det(U@V))]); R2=U@D@V; s=np.trace(np.diag(S)@D)/((A-ma)**2).sum(); T=mb-s*R2@ma
    w=(s*q@R2.T)+T; dd,_=t.query(w)
    return dict(track=track,site=site,scale=s,rot=math.degrees(math.atan2(R2[1,0],R2[0,0])),R=R2.tolist(),T=T.tolist(),rms=float(np.sqrt((dd**2).mean())),med=float(np.median(dd)),p95=float(np.quantile(dd,.95)),max=float(dd.max()))
S={'suzuka':('suzuka',None),'spa':('spa',None),'nurb':('nurb',None),'brands':('brands',None),'zandvoort':('zandvoort',None),'rbring':('rbring',None),'ebisukita':('ebisu',None),'ebisunishi':('ebisu',None),'ebisuminami':('ebisu',None),'tsukuba':('tsukuba',None),'laguna':('laguna',None),'roadatlanta':('roadatlanta','Racetrack|Esses'),'lydden':('lydden',None),'haruna':('haruna',None),'irohadown':('iroha',None),'irohaup':('iroha',None),'ddc':('ddc','Steering and Handling'),'woodward':('woodward',None)}
S['m1concourse']=('m1',None) # had no shape in the old game: its line comes from m1.py
if __name__=='__main__':
    out={}
    for k,(site,w) in S.items():
        if k not in G: continue
        r=fit(k,site,w,('primary','trunk') if site in('haruna','iroha') else ('raceway','service')); out[k]=r; print(f"{k:12} scale {r['scale']:.4f} rot {r['rot']:7.2f} rms {r['rms']:6.1f} med {r['med']:5.1f} p95 {r['p95']:6.1f} max {r['max']:6.1f} m",flush=True)
    json.dump(out,open('fit.json','w'))
