# M1 Concourse, Pontiac: the middle and the edges of its asphalt, measured in the laser scan of spring 2017 (USGS_LPC_MI_31Co_Oakland_2016: dark asphalt, bright grass) -> route.json; m1-ras.npz has the pictures of the scan for the comparisons.
#   python3 <repo>/tools/circuits/m1.py   in the working folder, after osm.py m1; pip install laspy lazrs. Then cover.py m1, fine.py m1, circuits.py m1concourse
import json,math,io,os,subprocess,numpy as np,concurrent.futures as cf
from scipy.ndimage import gaussian_filter1d,map_coordinates,gaussian_filter,distance_transform_edt
from osm import P as PLACES
R=6378137.
def place(name,box,scan):
    """what is read: a place of osm.py, its box in metres and the name of the scan at USGS"""
    global NAME,LA,LO,kx,ky,X0,Y0,X1,Y1,G,SCAN
    NAME=name; LA,LO,_=PLACES[name]; ky=111132.95-559.85*math.cos(2*math.radians(LA)); kx=111412.88*math.cos(math.radians(LA))-93.5*math.cos(3*math.radians(LA)); X0,Y0,X1,Y1=box; G=.5; SCAN=scan
place('m1',(-560,-740,660,600),'USGS_LPC_MI_31Co_Oakland_2016_LAS_2019')
def points():
    import laspy
    B=f'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/{SCAN}/'
    g=lambda p:subprocess.run(['curl','-s','-f','-m','60',B+p],capture_output=True).stdout
    b=json.loads(g('ept.json'))['bounds']; W=b[3]-b[0]; f=lambda x,y:((math.radians(LO+x/kx))*R,math.asinh(math.tan(math.radians(LA-y/ky)))*R); (x0,y1),(x1,y0)=f(X0,Y0),f(X1,Y1)
    def hit(k): d,x,y,z=map(int,k.split('-')); s=W/2**d; return b[0]+x*s<x1 and b[0]+(x+1)*s>x0 and b[1]+y*s<y1 and b[1]+(y+1)*s>y0
    H={}; todo=['0-0-0-0']
    with cf.ThreadPoolExecutor(12) as ex:
        while todo:
            nx=[]
            for t in ex.map(lambda k:g(f'ept-hierarchy/{k}.json'),todo):
                for k,c in json.loads(t).items():
                    if hit(k): nx.append(k) if c==-1 else H.__setitem__(k,c)
            todo=nx
        def rd(k): q=laspy.read(io.BytesIO(g(f'ept-data/{k}.laz'))); x,y=np.array(q.x),np.array(q.y); i=(x>x0)&(x<x1)&(y>y0)&(y<y1); return np.c_[(np.degrees(x[i]/R)-LO)*kx,-(np.degrees(np.arctan(np.sinh(y[i]/R)))-LA)*ky,np.array(q.z)[i],np.array(q.intensity)[i],np.array(q.classification)[i],np.array(q.return_number)[i]]
        return np.vstack(list(ex.map(rd,[k for k,c in H.items() if c>0])))
def pictures():
    if os.path.exists(f'{NAME}-ras.npz'): return dict(np.load(f'{NAME}-ras.npz'))
    p=points(); nx,ny=int((X1-X0)/G),int((Y1-Y0)/G)
    def ras(m,v,top=False):
        i=((p[m,1]-Y0)/G).astype(int).clip(0,ny-1); j=((p[m,0]-X0)/G).astype(int).clip(0,nx-1); a=np.full((ny,nx),-1e9 if top else 0.); n=np.zeros((ny,nx)); np.add.at(n,(i,j),1); (np.maximum if top else np.add).at(a,(i,j),v[m]); a=np.where(n>0,a if top else a/np.maximum(n,1),np.nan); return a[tuple(distance_transform_edt(np.isnan(a),return_distances=False,return_indices=True))]
    first=p[:,5]==1; o=dict(ground=ras(p[:,4]==2,p[:,2]),top=ras(first,p[:,2],True),light=ras(first,p[:,3])); np.savez_compressed(f'{NAME}-ras.npz',**{k:v.astype(np.float32) for k,v in o.items()}); return o
def even(p):
    q=np.vstack([p,p[:1]]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; n=int(s[-1]); u=np.linspace(0,s[-1],n,endpoint=False); return np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])],s[-1]
def middle(light):
    d=json.load(open('m1.osm.json'))['elements']; N={e['id']:((e['lon']-LO)*kx,-(e['lat']-LA)*ky) for e in d if e['type']=='node'}; W={e['id']:e['nodes'] for e in d if e['type']=='way'}
    w,L=even(np.array([N[i] for i in W[574627547]+W[574627544][1:-1]])); w=gaussian_filter1d(w,5,axis=0,mode='wrap'); it=gaussian_filter(light,1.); o=np.arange(-16,16.01,.25); c=len(o)//2; i=np.arange(len(w)); print('map: lap %.0f m'%L)
    for k in range(4):
        T=np.roll(w,-3,0)-np.roll(w,3,0); T/=np.hypot(*T.T)[:,None]; Q=np.c_[-T[:,1],T[:,0]]; at=w[:,None]+Q[:,None]*o[None,:,None]; I=gaussian_filter1d(map_coordinates(it,[(at[...,1]-Y0)/G-.5,(at[...,0]-X0)/G-.5],order=1),2,axis=0,mode='wrap'); b=np.median(I[:,np.abs(o)<2],1); grass=I>((b+27000)/2)[:,None]
        left=np.where(grass[:,:c+1].any(1),o[c-grass[:,c::-1].argmax(1)],np.nan); right=np.where(grass[:,c:].any(1),o[c+grass[:,c:].argmax(1)],np.nan); wide=right-left; m=np.nanmedian(wide); ok=np.abs(wide-m)<2; n=len(w); i=np.arange(n); off=np.interp(i,np.r_[i[ok]-n,i[ok],i[ok]+n],np.tile((left+right)[ok]/2,3)); w,L=even(w+Q*gaussian_filter1d(off,6,mode='wrap')[:,None])
    print('laser: lap %.0f m, %.2f m wide (%.1f to %.1f)'%(L,m,*np.nanpercentile(wide,[10,90]))); return w
if __name__=='__main__':
    w=middle(pictures()['light']); w=np.roll(w,-int(np.hypot(*(w-[-75,-36]).T).argmin()),0) # the line: on the short straight before the first corner, where it stands in descriptions of the lap; the map does not have it
    RT=json.load(open('route.json')); RT['m1concourse']=w.tolist(); json.dump(RT,open('route.json','w'))
