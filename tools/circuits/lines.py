# Lines in pictures: an oriented filter, thinning, linking, smoothing. For what a laser scan shows of paint, rails and fences (ddc.py).
import math,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import gaussian_filter1d
from scipy.signal import oaconvolve
from scipy.spatial import cKDTree
def response(v,half=9,n=24,side=(2,4)):
    """how much brighter a line of 2*half pixels through each point is than the strips on both sides of it, in its best direction"""
    def one(k):
        a=math.pi*k/n; c,s=math.cos(a),math.sin(a); R=half+side[1]+1; y,x=np.mgrid[-R:R+1,-R:R+1]; u=x*c+y*s; w=-x*s+y*c; on=(np.abs(u)<=half)&(np.abs(w)<=.75); by=(np.abs(u)<=half)&(np.abs(w)>=side[0])&(np.abs(w)<=side[1])
        f=lambda m:oaconvolve(v,(m/m.sum())[::-1,::-1].astype(np.float32),mode='same'); return np.minimum(f(on)-f(by&(w>0)),f(on)-f(by&(w<0))).astype(np.float32)
    with ThreadPoolExecutor(4) as ex: return np.max(list(ex.map(one,range(n))),0)
def paths(sk):
    """a thinned picture as lists of pixels, cut at crossings"""
    P=set(map(tuple,np.argwhere(sk))); N=lambda p:[q for q in ((p[0]+i,p[1]+j) for i in(-1,0,1) for j in(-1,0,1) if i or j) if q in P]
    deg={p:len(N(p)) for p in P}; out=[]; seen=set()
    def walk(p,q):
        l=[p,q]
        while deg[q]==2:
            nx=[r for r in N(q) if r!=l[-2] and r not in l[-3:]]
            if not nx: break
            q=nx[0]; l.append(q)
            if q==p: break
        return l
    for p in P:
        if deg[p]!=2:
            for q in N(p):
                if (p,q) in seen: continue
                l=walk(p,q); seen.add((p,q)); seen.add((l[-1],l[-2])); out.append(l)
    left=P-{q for l in out for q in l}
    while left:
        p=next(iter(left)); n=N(p)
        if not n: left.discard(p); continue
        l=walk(p,n[0]); out.append(l); left-=set(l)
    return out
def length(l): return np.hypot(*np.diff(l,axis=0).T).sum() if len(l)>1 else 0
def link(ls,gap,bend=.5,side=1.2):
    """joins ends that point at each other"""
    ls=[np.asarray(l,float) for l in ls]; 
    def end(l,e,far=6):
        q=l if e else l[::-1]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q[::-1],axis=0).T))]; k=min(np.searchsorted(s,far),len(q)-1); d=q[-1]-q[-1-k]; return q[-1],d/(np.hypot(*d)+1e-9)
    while True:
        E=[(i,e,*end(l,e)) for i,l in enumerate(ls) for e in(0,1)]; pts=np.array([x[2] for x in E])
        best=[]
        for a,b in cKDTree(pts).query_pairs(gap):
            i,e,p,u=E[a]; j,f,q,v=E[b]
            if i==j: continue
            d=q-p; L=np.hypot(*d); c=u@v
            if c>-math.cos(bend): continue
            if L>1.5:
                if d@u<L*math.cos(bend) : continue
                if abs(d[0]*u[1]-d[1]*u[0])>side+.12*L: continue
            best.append((L+3*(1+c),a,b))
        if not best: return ls
        best.sort(); used=set(); drop=set(); new=[]
        for _,a,b in best:
            i,e=E[a][:2]; j,f=E[b][:2]
            if i in used or j in used: continue
            used|={i,j}; A=ls[i] if e else ls[i][::-1]; B=ls[j][::-1] if f else ls[j]; new.append(np.vstack([A,B]))
        ls=[l for i,l in enumerate(ls) if i not in used]+new
def smooth(l,sig=2.,step=1.):
    closed=np.hypot(*(l[0]-l[-1]))<1.5 and length(l)>15; s=np.r_[0,np.cumsum(np.hypot(*np.diff(l,axis=0).T))]; k=np.r_[True,np.diff(s)>1e-6]; l,s=l[k],s[k]; n=max(2,int(s[-1]/step)+1); u=np.linspace(0,s[-1],n); q=np.c_[np.interp(u,s,l[:,0]),np.interp(u,s,l[:,1])]
    r=gaussian_filter1d(q,sig/step,axis=0,mode='wrap' if closed else 'nearest')
    if closed: r[-1]=r[0]
    else: # ends stay
        w=np.exp(-np.minimum(u,u[-1]-u)/sig)[:,None]; r=r*(1-w)+q*w
    return r
