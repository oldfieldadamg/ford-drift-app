# canopy height (1 m, Meta/WRI, CC BY 4.0) and land cover (10 m, ESA WorldCover 2021, CC BY 4.0) around each place, on a local metre grid
import re,sys,math,numpy as np,rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
P=eval(re.search(r'^P=(\{.*\})',open(__file__.rsplit('/',1)[0]+'/osm.py').read(),re.M).group(1))
def qk(la,lo,z=9):
    n=2**z;x=int((lo+180)/360*n);y=int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n);return ''.join(str(((x>>i)&1)+2*((y>>i)&1)) for i in range(z-1,-1,-1))
def get(k):
    la,lo,R=P[k]; R=R+0.6; dy=R/111.2; dx=dy/math.cos(math.radians(la)); box=(lo-dx,la-dy,lo+dx,la+dy)
    parts=[]
    keys={qk(a,b) for a in(la-dy,la+dy) for b in(lo-dx,lo+dx)}
    for q in keys:
        with rasterio.open(f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif') as s:
            b=transform_bounds('EPSG:4326',s.crs,*box); w=from_bounds(*b,s.transform); step=max(1,round(1/ (s.res[0]*math.cos(math.radians(la)))))
            a=s.read(1,window=w,boundless=True,fill_value=0,out_shape=(int(w.height/step),int(w.width/step))); parts.append(a); res=s.res[0]
    m=min(p.shape[0] for p in parts),min(p.shape[1] for p in parts); a=np.max([p[:m[0],:m[1]] for p in parts],0)
    np.savez_compressed(f'cov/{k}-canopy.npz',h=a.astype(np.float32),b=np.array(b))
    A=[]
    for q in {(math.floor((la+s*dy)/3)*3,math.floor((lo+t*dx)/3)*3) for s in(-1,1) for t in(-1,1)}:
        n=f"{'N' if q[0]>=0 else 'S'}{abs(q[0]):02d}{'E' if q[1]>=0 else 'W'}{abs(q[1]):03d}"
        with rasterio.open(f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{n}_Map.tif') as s: A.append(s.read(1,window=from_bounds(*box,s.transform),boundless=True,fill_value=0))
    m=min(p.shape[0] for p in A),min(p.shape[1] for p in A); c=np.max([p[:m[0],:m[1]] for p in A],0); np.savez_compressed(f'cov/{k}-cover.npz',c=c,b=np.array(box))
    print(k,keys,a.shape,'canopy max',a.max(),'share>3m',round(float((a>3).mean()),2),'classes',dict(zip(*[x.tolist() for x in np.unique(c,return_counts=True)])),flush=True)
for k in sys.argv[1:]: get(k)
