import json,math,numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter1d
from fit import G,S,P
from dem import heights
F=json.load(open('fit.json'))
SRC={'suzuka':('dem5a_png',15),'tsukuba':('dem5a_png',15),'ebisu':('dem1a_png',17),'haruna':('dem5a_png',15),'iroha':('dem5a_png',15)}
C={}
def geo(site):
    la,lo,_=P[site]; ky=111132.95-559.85*math.cos(2*math.radians(la)); kx=111412.88*math.cos(math.radians(la))-93.5*math.cos(3*math.radians(la)); return la,lo,kx,ky
def H(site,xy,src=None):
    layer,Z=src or SRC.get(site,('terr',15)); key=(site,layer)
    if key not in C: C[key]=heights(site,layer,Z)
    h,x0,y0,_,_=C[key]; la,lo,kx,ky=geo(site); lon=lo+xy[...,0]/kx; lat=la-xy[...,1]/ky; n=2**Z*256
    px=(lon+180)/360*n-x0-.5; py=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-y0-.5
    if np.isnan(h).any():
        from scipy.ndimage import distance_transform_edt as E
        j=E(np.isnan(h),return_distances=False,return_indices=True); h=h[tuple(j)]; C[key]=(h,x0,y0,0,0)
    return map_coordinates(h,[py,px],order=1,mode='nearest')
def world(track):
    f=F[track]; p=np.array(G[track]['p'])[:,:2]/10.17; return f['scale']*p@np.array(f['R']).T+f['T']
RT=json.load(open('route.json'))
def real(track):
    # the road on the map, evenly, from the place of our start on and in our direction
    p=np.array(RT[track]); w=world(track); op=G[track]['open']; s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; L=s[-1]; n=int(L); u=np.linspace(0,L,n,endpoint=op); q=np.c_[np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1])]
    if op: q=q[np.hypot(*(q-w[0]).T).argmin():np.hypot(*(q-w[-1]).T).argmin()+1]
    else: q=np.roll(q,-int(np.hypot(*(q-w[0]).T).argmin()),0)
    return np.c_[gaussian_filter1d(q[:,0],3,mode='nearest' if op else 'wrap'),gaussian_filter1d(q[:,1],3,mode='nearest' if op else 'wrap')]
def profile(track,smooth=8,src=None):
    w=real(track); op=G[track]['open']; w=w if op else np.vstack([w,w[:1]]); d=np.hypot(*np.diff(w,axis=0).T); s=np.concatenate([[0],np.cumsum(d)]); L=s[-1]
    u=np.arange(0,L,2.); q=np.c_[np.interp(u,s,w[:,0]),np.interp(u,s,w[:,1])]
    z=H(S[track][0],q,src); return u,q,z,gaussian_filter1d(z,smooth/2,mode='nearest' if op else 'wrap'),L
if __name__=='__main__':
    import sys
    for t in sys.argv[1:] or S:
        u,q,z,zs,L=profile(t); g=np.gradient(gaussian_filter1d(z,12,mode='wrap'),2.)*100
        ex=''
        if S[t][0] in SRC: z2=H(S[t][0],q,('terr',15)); ex=f' terr-rms {np.std(z2-z):.1f}'
        print(f"{t:12} lap {L:6.0f} m  low {zs.min():6.1f} high {zs.max():6.1f} range {np.ptp(zs):5.1f} m  steepest up {g.max():5.1f}% down {g.min():6.1f}%  noise {np.std(z-zs):.2f}{ex}")
