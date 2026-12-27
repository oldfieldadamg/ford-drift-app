# Heights for Spa, asked point by point from the map service of Wallonia -> cov/spa-pts.npz.
import json,numpy as np,urllib.request,concurrent.futures as cf,time,sys,os
from rasterio.warp import transform
from prof import real
from fine import lonlat
w=real('spa'); n=len(w); t=np.gradient(w,axis=0); t/=np.hypot(*t.T)[:,None]; nr=np.c_[-t[:,1],t[:,0]]
pts=[(i,o) for i in range(0,n,5) for o in(-8,-4,0,4,8)]+[(i,o) for i in range(0,n,25) for o in(-90,-60,-40,-25,-15,15,25,40,60,90)]
XY=np.array([w[i]+nr[i]*o for i,o in pts]); lo,la=lonlat('spa',XY[:,0],XY[:,1]); E,N=map(np.array,transform('EPSG:4326','EPSG:3812',lo,la))
fn='cov/spa-points.npy'; V=np.load(fn) if os.path.exists(fn) else np.full(len(pts),np.nan)
B='https://geoservices.wallonie.be/arcgis/rest/services/RELIEF/WALLONIE_MNT_2021_2022/MapServer/identify?geometryType=esriGeometryPoint&sr=3812&layers=all&tolerance=0&imageDisplay=100,100,96&returnGeometry=false&f=json'
def g(k):
    e,m=E[k],N[k]
    try: r=json.load(urllib.request.urlopen(f'{B}&geometry={e:.2f},{m:.2f}&mapExtent={e-25:.1f},{m-25:.1f},{e+25:.1f},{m+25:.1f}',timeout=20)); return k,float(r['results'][0]['attributes']['Stretch.Pixel Value'])
    except Exception: return k,np.nan
t0=time.time(); todo=[k for k in range(len(pts)) if np.isnan(V[k])]; lim=float(sys.argv[1])
with cf.ThreadPoolExecutor(10) as ex:
    for a in range(0,len(todo),200):
        if time.time()-t0>lim: break
        for k,v in ex.map(g,todo[a:a+200]): V[k]=v
np.save(fn,V); np.savez('cov/spa-pts.npz',xy=XY,v=V); print(len(pts),'left',int(np.isnan(V).sum()),round(time.time()-t0))
