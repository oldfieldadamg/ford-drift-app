# What usair.py and grange.py share: laser points and maps in, app/data/tracks/survey-<id>.json out. Metres, x east and y south of a corner of the place; the game's units (10.17 to a metre) only in write().
import base64,io,json,math,os,subprocess,concurrent.futures as cf,numpy as np
from scipy.ndimage import gaussian_filter,gaussian_filter1d,median_filter,label,distance_transform_edt,binary_dilation,grey_opening,map_coordinates
from scipy.interpolate import splprep,splev
from PIL import Image,ImageDraw
from pyproj import Transformer
M=10.17; G=.5; OUT=__file__.rsplit('/tools/',1)[0]+'/app/data/tracks/'
curl=lambda u:subprocess.run(['curl','-s','-f','-m','60','--retry','3',u],capture_output=True).stdout
class Place:
    """corner: easting and northing of the point 0, 0; size: how far the laser points are wanted; area: what the game knows closely (x0, y0, x1, y1)"""
    def __init__(s,id,epsg,corner,size,area,scan,dem):
        s.id,s.epsg,s.corner,s.size,s.area,s.scan,s.dem=id,epsg,corner,size,area,scan,dem; s.H,s.W=int(size[1]/G),int(size[0]/G); s.to=Transformer.from_crs(4326,epsg,always_xy=True)
    def local(s,lon,lat): x,y=s.to.transform(lon,lat); return x-s.corner[0],s.corner[1]-y
    def lonlat(s,x,y): return s.to.transform(np.asarray(x)+s.corner[0],s.corner[1]-np.asarray(y),direction='INVERSE')
    def points(s):
        """x, y, height, brightness, class, return of every laser point (USGS 3DEP, public domain)"""
        f=f'{s.id}-points.npy'
        if os.path.exists(f): return np.load(f)
        import laspy
        B=f'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/{s.scan}/'; b=json.loads(curl(B+'ept.json'))['bounds']; W=b[3]-b[0]; T=Transformer.from_crs(s.epsg,3857,always_xy=True)
        cx,cy=T.transform(np.array([0,s.size[0]]*2)+s.corner[0],s.corner[1]-np.array([0,0,s.size[1],s.size[1]])); X0,X1,Y0,Y1=min(cx),max(cx),min(cy),max(cy)
        def hit(q): d,x,y,z=map(int,q.split('-')); w=W/2**d; return b[0]+x*w<X1 and b[0]+(x+1)*w>X0 and b[1]+y*w<Y1 and b[1]+(y+1)*w>Y0
        H={}; todo=['0-0-0-0']
        def rd(q):
            l=laspy.read(io.BytesIO(curl(B+f'ept-data/{q}.laz'))); x,y=np.array(l.x),np.array(l.y); i=(x>X0)&(x<X1)&(y>Y0)&(y<Y1); x,y=T.transform(x[i],y[i],direction='INVERSE'); return np.c_[x-s.corner[0],s.corner[1]-y,np.array(l.z)[i],np.array(l.intensity)[i],np.array(l.classification)[i],np.array(l.return_number)[i]]
        with cf.ThreadPoolExecutor(16) as ex:
            while todo:
                nx=[]
                for t in ex.map(lambda q:curl(B+f'ept-hierarchy/{q}.json'),todo):
                    for q,c in json.loads(t).items():
                        if hit(q): nx.append(q) if c==-1 else H.__setitem__(q,c)
                todo=nx
            p=np.vstack(list(ex.map(rd,[q for q,c in H.items() if c>0])))
        p=p[(p[:,0]>0)&(p[:,0]<s.size[0])&(p[:,1]>0)&(p[:,1]<s.size[1])]; np.save(f,p); return p
    def raster(s,p,m,k,how):
        i=(p[m,1]/G).astype(int).clip(0,s.H-1); j=(p[m,0]/G).astype(int).clip(0,s.W-1); a=np.full((s.H,s.W),{'max':-1e9,'min':1e9,'mean':0.}[how]); n=np.zeros((s.H,s.W)); np.add.at(n,(i,j),1); {'max':np.maximum,'min':np.minimum,'mean':np.add}[how].at(a,(i,j),p[m,k]); a=np.where(n>0,a/np.maximum(n,1) if how=='mean' else a,np.nan); return a[tuple(distance_transform_edt(np.isnan(a),return_distances=False,return_indices=True))]
    def pictures(s):
        p=s.points(); one=p[:,5]==1; g=s.raster(p,p[:,4]==2,2,'min'); s.light=s.raster(p,one,3,'mean'); s.tall=grey_opening(s.raster(p,one,2,'max')-g,(3,3)); return s
    def poly(s,p):
        im=Image.new('1',(s.W*2,s.H*2)); ImageDraw.Draw(im).polygon([(x/G*2,y/G*2) for x,y in p],fill=1); return np.asarray(im.resize((s.W,s.H)))
    def asphalt(s,region,pale,pads=(),out=(),high=1.6,smooth=2.4):
        """asphalt is dark to the laser, grass and sand are bright. region: where to look, pale: how bright it may be, pads: paved since the scan, out: what is dark and no asphalt"""
        a=gaussian_filter(median_filter(s.light,3),1.); k=(a<pale)&s.poly(region)&~binary_dilation(s.tall>high,iterations=2)
        for p in out: k&=~s.poly(p)
        for p in pads: k|=s.poly(p)
        lab,n=label(k); c=np.bincount(lab.ravel()); c[0]=0; k=(c>800)[lab]; lab,n=label(~k); c=np.bincount(lab.ravel()); k|=(c<100)[lab] # poles, parked cars and their shadows
        s.on=k; s.sd=gaussian_filter(np.where(k,-distance_transform_edt(k)+.5,distance_transform_edt(~k)-.5)*G,smooth); return s
    def at(s,a,x,y,order=1): return map_coordinates(a,[np.asarray(y)/G-.5,np.asarray(x)/G-.5],order=order,mode='nearest')
    def coarse(s,margin):
        """bare ground every metre from the same scan, margin metres more on every side of the area"""
        f=f'{s.id}-dem.npz'
        if not os.path.exists(f):
            import rasterio; from rasterio.windows import from_bounds
            os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'; x0,y0,x1,y1=s.area[0]-margin,s.area[1]-margin,s.area[2]+margin,s.area[3]+margin; e,n=s.corner; got=None
            for u in s.dem:
                with rasterio.open('/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/'+u) as d: a=d.read(1,window=from_bounds(e+x0,n-y1,e+x1,n-y0,d.transform),boundless=True,fill_value=-9999,out_shape=(int(round(y1-y0)),int(round(x1-x0)))).astype(np.float32); a[a<-500]=np.nan; got=a if got is None else np.where(np.isnan(got),a,got)
            print('  no height for %.1f%% of the surroundings'%(np.isnan(got).mean()*100)); got=got[tuple(distance_transform_edt(np.isnan(got),return_distances=False,return_indices=True))]; np.savez_compressed(f,z=got,x0=x0,y0=y0)
        z=np.load(f); s.dz,s.dx,s.dy=z['z'],float(z['x0']),float(z['y0']); return s
    def height(s,x,y,a=None): return map_coordinates(s.dz if a is None else a,[np.asarray(y)-s.dy-.5,np.asarray(x)-s.dx-.5],order=1,mode='nearest')
    def smooth_road(s,flat=(),soft=2.2):
        """less noise on asphalt, where the laser is a few centimetres off, without smearing its edges; flat: places rebuilt since the scan, whose heights run evenly from edge to edge"""
        ny,nx=s.dz.shape; x,y=np.meshgrid(np.arange(nx)+s.dx+.5,np.arange(ny)+s.dy+.5); z=s.dz.astype(float)
        for p in flat:
            from matplotlib.path import Path
            i=Path(p).contains_points(np.c_[x.ravel(),y.ravel()]).reshape(x.shape); a,b=np.where(i); sl=slice(a.min()-2,a.max()+3),slice(b.min()-2,b.max()+3); q=z[sl].copy(); m=i[sl]; q[m]=q[~m].mean()
            for _ in range(4000): r=(np.roll(q,1,0)+np.roll(q,-1,0)+np.roll(q,1,1)+np.roll(q,-1,1))/4; q[m]=r[m]
            z[sl]=q
        inside=(x>0)&(y>0)&(x<s.size[0])&(y<s.size[1]); k=np.where(inside,s.at((s.sd<.6).astype(float),x,y),0); on=gaussian_filter(z*k,soft)/np.maximum(gaussian_filter(k,soft),1e-6); grass=gaussian_filter(z,.8); s.fz=on*k+grass*(1-k); return s
    def far(s,x,y,zoom=12):
        """heights of the country around, AWS Terrain Tiles"""
        lo,la=s.lonlat(x,y); n=2**zoom*256; px=(lo+180)/360*n; py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n; i0,i1=int(px.min()//256),int(px.max()//256); j0,j1=int(py.min()//256),int(py.max()//256); H=np.zeros(((j1-j0+1)*256,(i1-i0+1)*256))
        def g(a): return a,np.asarray(Image.open(io.BytesIO(curl(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{a[0]}/{a[1]}.png'))).convert('RGB')).astype(float)
        with cf.ThreadPoolExecutor(12) as ex:
            for (i,j),t in ex.map(g,[(i,j) for i in range(i0,i1+1) for j in range(j0,j1+1)]): H[(j-j0)*256:(j-j0+1)*256,(i-i0)*256:(i-i0+1)*256]=t[...,0]*256+t[...,1]+t[...,2]/256-32768
        return map_coordinates(H,[py-j0*256-.5,px-i0*256-.5],order=1,mode='nearest')
    def canopy(s,margin=1000):
        """how high the trees are, 1 m (Meta and WRI, CC BY 4.0): a function of x, y"""
        f=f'{s.id}-canopy.npz'
        if not os.path.exists(f):
            import rasterio; from rasterio.windows import from_bounds; from rasterio.warp import transform_bounds
            lo,la=s.lonlat(np.array([s.area[0]-margin,s.area[2]+margin]),np.array([s.area[3]+margin,s.area[1]-margin])); b=(lo[0],la[0],lo[1],la[1]); n=512; x=int((np.mean(lo)+180)/360*n); y=int((1-math.asinh(math.tan(math.radians(np.mean(la))))/math.pi)/2*n); q=''.join(str(((x>>i)&1)+2*((y>>i)&1)) for i in range(8,-1,-1))
            with rasterio.open(f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif') as d: m=transform_bounds('EPSG:4326',d.crs,*b); w=from_bounds(*m,d.transform); np.savez_compressed(f,h=d.read(1,window=w,boundless=True,fill_value=0,out_shape=(int(w.height),int(w.width))),b=np.array(m))
        z=np.load(f); h,b=z['h'],z['b']; T=Transformer.from_crs(s.epsg,3857,always_xy=True)
        def at(x,y): e,n=T.transform(np.asarray(x)+s.corner[0],s.corner[1]-np.asarray(y)); return map_coordinates(h,[(b[3]-n)/(b[3]-b[1])*h.shape[0]-.5,(e-b[0])/(b[2]-b[0])*h.shape[1]-.5],order=0,mode='constant')
        return at
    def osm(s,margin=700):
        f=f'{s.id}-osm.json'
        if not os.path.exists(f): lo,la=s.lonlat(np.array([s.area[0]-margin,s.area[2]+margin]),np.array([s.area[3]+margin,s.area[1]-margin])); open(f,'wb').write(curl('https://www.openstreetmap.org/api/0.6/map.json?bbox=%.5f,%.5f,%.5f,%.5f'%(lo[0],la[0],lo[1],la[1])))
        e=json.load(open(f))['elements']; N={x['id']:s.local(x['lon'],x['lat']) for x in e if x['type']=='node'}; return [(x.get('tags',{}),np.array([N[i] for i in x['nodes'] if i in N])) for x in e if x['type']=='way']
def even(p,closed=True,step=1.):
    p=np.asarray(p,float); q=np.vstack([p,p[:1]]) if closed else p; s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; n=max(2,int(round(s[-1]/step))); u=np.linspace(0,s[-1],n,endpoint=not closed); return np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])],s[-1]
def curve(p): t,_=splprep(np.vstack([p,p[:1]]).T,s=0,per=True); return np.c_[tuple(splev(np.linspace(0,1,6000,endpoint=False),t))]
def middle(s,p,wide=(8,13.5),rounds=4):
    """a lap drawn by hand, moved into the middle of its asphalt where that has two edges; where roads meet it stays as drawn"""
    w,L=even(curve(np.array(p,float))); o=np.arange(-12,12.01,.25); c=len(o)//2
    for _ in range(rounds):
        t=np.roll(w,-3,0)-np.roll(w,3,0); t/=np.hypot(*t.T)[:,None]; q=np.c_[-t[:,1],t[:,0]]; P=w[:,None]+q[:,None]*o[None,:,None]; B=s.at(s.sd,P[...,0],P[...,1])>0; l=np.where(B[:,:c+1].any(1),o[c-B[:,c::-1].argmax(1)],np.nan); r=np.where(B[:,c:].any(1),o[c+B[:,c:].argmax(1)],np.nan); W=r-l; ok=(W>wide[0])&(W<wide[1]); off=np.where(ok,(l+r)/2,0); w,L=even(w+q*(gaussian_filter1d(off,5,mode='wrap')*.7)[:,None])
    w,L=even(gaussian_filter1d(w,3.5,axis=0,mode='wrap')); return w,L,float(np.median(W[ok]))
def bend(w):
    d=np.gradient(np.vstack([w[-9:],w,w[:9]]),axis=0); a=np.gradient(d,axis=0); k=(d[:,0]*a[:,1]-d[:,1]*a[:,0])/np.hypot(*d.T)**3; return 1/np.abs(gaussian_filter1d(k,2)[9:-9]).max()
def begin(w,at,back=False):
    w=w[::-1] if back else w; return np.roll(w,-int(np.hypot(*(w-np.array(at)).T).argmin()),0)
def pack(h,x0,z0,G,step):
    v=np.round(h/step); assert np.abs(v).max()<32767; return dict(x0=int(x0),z0=int(z0),G=G,nx=h.shape[1],nz=h.shape[0],base=0,step=step,d=base64.b64encode(v.astype('<i2').tobytes()).decode())
def spline(h,x0,z0,G,x,z): # like smoothAt in survey.js
    nz,nx=h.shape; fx=np.clip((x-x0)/G,1,nx-2); fz=np.clip((z-z0)/G,1,nz-2); i=np.minimum(nx-2,np.floor(fx+.5).astype(int)); j=np.minimum(nz-2,np.floor(fz+.5).astype(int)); u=fx-i; v=fz-j; a=[(.5-u)**2/2,.75-u*u,(.5+u)**2/2]; b=[(.5-v)**2/2,.75-v*v,(.5+v)**2/2]; return sum(b[q+1]*a[r+1]*h[j+q,i+r] for q in(-1,0,1) for r in(-1,0,1))
class Writer:
    def __init__(s,P): s.P=P; s.org=np.array(P.area[:2],float); s.size=np.round((np.array(P.area[2:])-s.org)*M)
    def u(s,q): return (np.asarray(q,float)-s.org)*M
    def r(s,q): return [int(round(v)) for v in s.u(q).ravel()]
    def heights(s,low):
        """low: the height that is 0 in the game"""
        s.low=low
        P=s.P
        def grid(G,m): nx=int((s.size[0]+2*m)/G)+2; nz=int((s.size[1]+2*m)/G)+2; x,z=np.meshgrid(-m+np.arange(nx)*G,-m+np.arange(nz)*G); return x,z,x/M+s.org[0],z/M+s.org[1]
        x,z,X,Y=grid(800,50000); far=(P.far(X,Y)-s.low)*M; x,z,X,Y=grid(160,6400); z8=gaussian_filter(P.dz,3); wide=(P.height(X,Y,z8)-s.low)*M
        edge=np.r_[wide[0],wide[-1],wide[:,0],wide[:,-1]]; ex=np.r_[x[0],x[-1],x[:,0],x[:,-1]]; ez=np.r_[z[0],z[-1],z[:,0],z[:,-1]]; lift=float(np.median(edge-spline(far,-50000,-50000,800,ex,ez))); far+=lift; print('  tiles lie %.1f m off the laser heights'%(-lift/M))
        x,z,X,Y=grid(20,0); fine=(P.height(X,Y,P.fz)-s.low)*M; over=fine-spline(wide,-6400,-6400,160,x,z); d=np.minimum.reduce([x,z,s.size[0]-x,s.size[1]-z]); k=np.clip(d/240,0,1); over*=k*k*(3-2*k)
        s.at=lambda q:spline(np.round(over/.02)*.02,0,0,20,*s.u(q).T)+spline(wide,-6400,-6400,160,*s.u(q).T)
        return dict(wide=pack(wide,-6400,-6400,160,.05 if np.abs(wide).max()<1600 else .1),far=pack(far,-50000,-50000,800,.5),over=pack(over,0,0,20,.02 if np.abs(over).max()<640 else .05))
    def edge(s):
        P=s.P; nx=int(s.size[0]/20)//16*16+33; nz=int(s.size[1]/20)//16*16+33; x,z=np.meshgrid(np.arange(nx)*20.,np.arange(nz)*20.); X,Y=x/M+s.org[0],z/M+s.org[1]; e=np.round(P.at(P.sd,X,Y)*M/.5).clip(-127,126).astype(np.int8); out=(X<1)|(Y<1)|(X>P.size[0]-1)|(Y>P.size[1]-1); e[out]=126; return dict(x0=0,z0=0,G=20,nx=nx,nz=nz,step=.5,d=base64.b64encode(e.tobytes()).decode())
    def tone(s,lo,hi):
        """how pale the asphalt is, 0 to 35: rubber and new asphalt are dark"""
        P=s.P; l=P.light.copy(); near=distance_transform_edt(~P.on,return_distances=False,return_indices=True); l=gaussian_filter(median_filter(l[tuple(near)],5),1.2); g=40; nx=int(s.size[0]/g)+2; nz=int(s.size[1]/g)+2; x,z=np.meshgrid(np.arange(nx)*g/M+s.org[0],np.arange(nz)*g/M+s.org[1]); t=np.clip(np.round((P.at(l,x,z)-lo)/(hi-lo)*35),0,35).astype(int); return dict(x0=0,z0=0,G=g,nx=nx,nz=nz,d=''.join('0123456789abcdefghijklmnopqrstuvwxyz'[v] for v in t.ravel()))
    def trees(s,canopy,free,most=9000,close=None,groves=()):
        """squares of 10 m: height of the trees, +10 where they stand close. free: polygons without trees. close(x, y, v): what the laser says nearby. groves: polygons with trees whatever the others say, and how tall [(polygon, height)]"""
        from shapely import contains_xy; from shapely.ops import unary_union; from shapely.geometry import Polygon
        keep=unary_union([Polygon(p).buffer(0) for p in free]); m=most; G=100; nx,nz=int((s.size[0]+2*m)/G),int((s.size[1]+2*m)/G); a=np.zeros((nz,nx)); c=a.copy(); K=5
        for q in range(K):
            for r in range(K):
                x,y=np.meshgrid((-m+(np.arange(nx)+(r+.5)/K)*G)/M+s.org[0],(-m+(np.arange(nz)+(q+.5)/K)*G)/M+s.org[1]); v=canopy(x,y); v=close(x,y,v) if close else v; v=np.where(contains_xy(keep,x,y),0,v)
                for p,h in groves: v=np.where(contains_xy(Polygon(p).buffer(0),x,y),h,v)
                a=np.maximum(a,v); c+=(v>2.5)/K/K
        lev=np.clip(np.round((a-3)/3)+1,1,9); code=np.where(c<.12,0,lev+(c>.55)*10).astype(int); return dict(x0=-m,z0=-m,G=G,nx=nx,nz=nz,d=''.join('0123456789abcdefghijk'[v] for v in code.ravel()))
    def roads(s,ways,skip=lambda t,l:False):
        HALF=dict(motorway=10,trunk=5,primary=4,secondary=3.6,tertiary=3.3,unclassified=2.8,residential=2.7,service=2.,track=1.5); out=[]
        for t,l in ways:
            h=t.get('highway')
            if h not in HALF or len(l)<2 or skip(t,l) or t.get('area')=='yes': continue
            out.append([0 if t.get('surface','asphalt') in('asphalt','paved','concrete') and h!='track' else 2,int(round(HALF[h]*M)),s.r(l)])
        return out
