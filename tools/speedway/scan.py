# The laser points around Irwindale Speedway (USGS 3DEP, CA_LosAngeles_1_B23, flown 2023, public domain) -> scan.npz: ground, top and light (how bright the ground looks to the laser) in squares of 0.4 m.
#   pip install laspy lazrs rasterio scipy; run in the folder that tools/burnyard/fetch.py filled: python3 scan.py
# The light shows what no map has: every painted line, and the rubber that years of drifting left.
import io,json,subprocess,sys,numpy as np,concurrent.futures as cf,laspy
from scipy.ndimage import distance_transform_edt
from rasterio.warp import transform
X0,Y0=409087.709,3774702.522; A=(-520,-230,110,330); G=.4; CRS='EPSG:26911' # metres east and north of the middle of the Burn Yard's map
B='https://s3-us-west-2.amazonaws.com/usgs-lidar-public/CA_LosAngeles_1_B23/'
get=lambda p:subprocess.run(['curl','-s','-f','-m','60',B+p],capture_output=True).stdout
b=json.loads(get('ept.json'))['bounds']; W=b[3]-b[0]; ex,ey=transform(CRS,'EPSG:3857',[X0+A[0],X0+A[2]]*2,[Y0+A[1],Y0+A[3],Y0+A[3],Y0+A[1]]); x0,x1,y0,y1=min(ex),max(ex),min(ey),max(ey)
def hit(k): d,x,y,z=map(int,k.split('-')); s=W/2**d; return b[0]+x*s<x1 and b[0]+(x+1)*s>x0 and b[1]+y*s<y1 and b[1]+(y+1)*s>y0
def read(k): q=laspy.read(io.BytesIO(get(f'ept-data/{k}.laz'))); x,y=np.array(q.x),np.array(q.y); i=(x>x0)&(x<x1)&(y>y0)&(y<y1); return np.c_[x[i],y[i],np.array(q.z)[i],np.array(q.intensity)[i],np.array(q.classification)[i],np.array(q.return_number)[i]]
H={}; todo=['0-0-0-0']
with cf.ThreadPoolExecutor(16) as pool:
    while todo:
        more=[]
        for t in pool.map(lambda k:get(f'ept-hierarchy/{k}.json'),todo):
            for k,c in json.loads(t).items():
                if hit(k): more.append(k) if c==-1 else H.__setitem__(k,c)
        todo=more
    p=np.vstack(list(pool.map(read,[k for k,c in H.items() if c>0])))
x,y=transform('EPSG:3857',CRS,p[:,0],p[:,1]); p[:,0]=np.array(x)-X0; p[:,1]=np.array(y)-Y0; nx,ny=int((A[2]-A[0])/G),int((A[3]-A[1])/G)
def grid(m,v,top=False):
    i=((A[3]-p[m,1])/G).astype(int); j=((p[m,0]-A[0])/G).astype(int); k=(i>=0)&(i<ny)&(j>=0)&(j<nx); i,j,v=i[k],j[k],v[m][k]; a=np.full((ny,nx),-1e9 if top else 0.); n=np.zeros((ny,nx)); np.add.at(n,(i,j),1); (np.maximum if top else np.add).at(a,(i,j),v); a=np.where(n>0,a if top else a/np.maximum(n,1),np.nan)
    return a[tuple(distance_transform_edt(np.isnan(a),return_distances=False,return_indices=True))]
first=p[:,5]==1; ground=grid(p[:,4]==2,p[:,2]); top=grid(first,p[:,2],True); light=grid(first,p[:,3])
np.savez_compressed('scan.npz',ground=ground.astype('f4'),top=top.astype('f4'),light=light.astype('f4'),box=[A[0],A[2],A[1],A[3],G]); print(len(p),'points',ground.min(),ground.max(),(top-ground).max())
