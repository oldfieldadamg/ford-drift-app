# the finest open height data for each circuit on a local 1 m grid (x east, y south, metres from the place in osm.py) -> cov/<site>-fine.npz
import sys,re,json,math,subprocess,numpy as np,rasterio,concurrent.futures as cf
from rasterio.windows import from_bounds
from rasterio.warp import transform
from scipy.ndimage import map_coordinates
from prof import geo,P,RT,S,H,SRC
def box(site,m=160):
    q=np.vstack([np.array(RT[t]) for t in RT if S[t][0]==site] if site!='ebisu' else [np.array(RT[t]) for t in ('ebisukita','ebisunishi','ebisuminami')]); return np.floor(q.min(0)-m),np.ceil(q.max(0)+m)
def lonlat(site,x,y): la,lo,kx,ky=geo(site); return lo+x/kx,la-y/ky
def warp(site,files,crs,X,Y):
    lo,la=lonlat(site,X,Y); E,N=map(np.array,transform('EPSG:4326',crs,lo.ravel(),la.ravel())); out=np.full(E.shape,np.nan,np.float32)
    for f in files:
        with rasterio.open(f) as s:
            b=s.bounds; in_=(E>b.left+1)&(E<b.right-1)&(N>b.bottom+1)&(N<b.top-1)&np.isnan(out)
            if not in_.any(): continue
            w=from_bounds(E[in_].min()-3,N[in_].min()-3,E[in_].max()+3,N[in_].max()+3,s.transform).round_offsets().round_lengths(); w=w.intersection(rasterio.windows.Window(0,0,s.width,s.height)); a=s.read(1,window=w).astype(np.float32); nd=s.nodata; a[(a==nd) if nd is not None else np.abs(a)>9000]=np.nan; a[np.abs(a)>9000]=np.nan
            if site=='nurb': a[a<100]=np.nan
            t=s.window_transform(w); c=(E[in_]-t.c)/t.a-.5; r=(N[in_]-t.f)/t.e-.5; v=map_coordinates(a,[r,c],order=1,mode='nearest'); out[in_]=v
    return out.reshape(X.shape)
U='/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/'
def near(e,n,f): return [f(a,b) for a in e for b in n]
FILES={'laguna':('EPSG:26910',[U+f'CA_AZ_FEMA_R9_Lidar_2017_D18/TIFF/USGS_1M_10_x{a}y{b}_CA_AZ_FEMA_R9_Lidar_2017_D18.tif' for a in(60,61) for b in(404,405,406)]),
 'roadatlanta':('EPSG:26917',[U+f'GA_Statewide_2018_B18_DRRA/TIFF/USGS_1M_17_x{a}y{b}_GA_Statewide_2018_B18_DRRA.tif' for a in(23,24) for b in(378,379)]),
 'ddc':('EPSG:26917',[U+f'MI_WayneCo_2017/TIFF/USGS_one_meter_x31y{b}_MI_WayneCo_2017.tif' for b in(468,469)]),
 'woodward':('EPSG:26917',[U+f'MI_31Co_Oakland_2016/TIFF/USGS_one_meter_x{a}y{b}_MI_31Co_Oakland_2016.tif' for a in(31,32) for b in(471,472)]),
 'm1':('EPSG:26917',[U+'MI_31Co_Oakland_2016/TIFF/USGS_one_meter_x31y473_MI_31Co_Oakland_2016.tif']),
 'rbring':('EPSG:3035',['/vsicurl/https://data.bev.gv.at/download/ALS/DTM/20250915/ALS_DTM_CRS3035RES50000mN2650000E4650000.tif']),
 'nurb':('EPSG:25832',[]),'zandvoort':('EPSG:28992',[])}
def run(site):
    a,b=box(site); X,Y=np.meshgrid(np.arange(a[0],b[0]+1),np.arange(a[1],b[1]+1))
    if site in FILES:
        crs,fl=FILES[site]
        if site=='nurb':
            fl=['dl/'+l.strip().split('/')[-1] for l in open('dl/nurb2.txt')]
        if site=='zandvoort':
            lo,la=lonlat(site,X[[0,0,-1,-1],[0,-1,0,-1]],Y[[0,0,-1,-1],[0,-1,0,-1]]); E,N=transform('EPSG:4326',crs,lo,la); u=f'https://service.pdok.nl/rws/ahn/wcs/v1_0?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=dtm_05m&format=image/tiff&subset=x({min(E)-5:.0f},{max(E)+5:.0f})&subset=y({min(N)-5:.0f},{max(N)+5:.0f})&scalefactor=0.5'
            subprocess.run(['curl','-s','-m','90','-o','dl/zv.tif',u]); fl=['dl/zv.tif']
        ok=[]
        for f in fl:
            try: rasterio.open(f).close(); ok.append(f)
            except Exception as e: print('no',f[-60:],str(e)[:80])
        z=warp(site,ok,crs,X,Y)
    else: z=H(site,np.stack([X,Y],-1).astype(float),SRC.get(site,('terr',15))).astype(np.float32)
    np.savez_compressed(f'cov/{site}-fine.npz',z=z,x0=a[0],y0=a[1]); t=H(site,np.stack([X[::9,::9],Y[::9,::9]],-1).astype(float),('terr',15)); d=z[::9,::9]-t
    print(site,z.shape,'gaps %.3f'%np.isnan(z).mean(),'against AWS: mean %.1f spread %.2f'%(np.nanmean(d),np.nanstd(d)),flush=True)
if __name__=='__main__':
    for s in sys.argv[1:]: run(s)
