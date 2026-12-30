# Heights, tree heights, streets and buildings around the Burn Yard at Irwindale Speedway from open data, into the working folder: dem.npz (USGS 1 m lidar, public domain), canopy.npz (Meta and WRI, 1 m, CC BY 4.0), far.npz (AWS Terrain Tiles), map.json (OpenStreetMap, ODbL), heights.json (Overture Maps, ODbL).
#   pip install rasterio pyarrow shapely scipy pillow; run in an empty folder: python3 fetch.py
import json,math,subprocess,sys,os,io,numpy as np,rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'
X0,Y0=409087.709,3774702.522; LAT,LON=34.1092,-117.9857; CRS='EPSG:26911'; R=1000 # metres of the map projection (UTM 11) east and north of the middle
RELEASE='2026-12-16.0'
def dem():
    with rasterio.open('/vsicurl/https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/CA_LosAngeles_B23/TIFF/USGS_1M_11_x40y378_CA_LosAngeles_B23.tif') as s:
        i,j=s.index(X0-R,Y0+R); a=s.read(1,window=rasterio.windows.Window(j,i,2*R,2*R),boundless=True,fill_value=-9999).astype(np.float32); t=s.window_transform(rasterio.windows.Window(j,i,2*R,2*R))
    a[a<0]=np.nan; np.savez_compressed('dem.npz',h=a,x=t.c+.5-X0,y=t.f-.5-Y0); print('dem',a.shape,np.nanmin(a),np.nanmax(a),t.c-X0,t.f-Y0)
def canopy():
    g=np.arange(-R,R); x,y=np.meshgrid(g,g[::-1]); lo,la=transform(CRS,'EPSG:4326',(x+X0).ravel(),(y+Y0).ravel()); lo,la=np.array(lo),np.array(la)
    n=2**9; qx=int((LON+180)/360*n); qy=int((1-math.asinh(math.tan(math.radians(LAT)))/math.pi)/2*n); q=''.join(str(((qx>>i)&1)+2*((qy>>i)&1)) for i in range(8,-1,-1))
    with rasterio.open(f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif') as s:
        E,N=map(np.array,transform('EPSG:4326',s.crs,lo,la)); w=from_bounds(E.min(),N.min(),E.max(),N.max(),s.transform).round_offsets().round_lengths(); a=s.read(1,window=w); t=s.window_transform(w)
        c=np.clip(((E-t.c)/t.a).astype(int),0,a.shape[1]-1); r=np.clip(((N-t.f)/t.e).astype(int),0,a.shape[0]-1); h=a[r,c].reshape(x.shape)
    np.savez_compressed('canopy.npz',h=h.astype(np.float32)); print('canopy',h.shape,h.max(),(h>3).mean())
def far():
    from PIL import Image
    Z=12; n=2**Z; K=lambda la,lo:((lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n); cx,cy=map(int,K(LAT,LON)); a=np.zeros((768,768),np.float32)
    for i in range(3):
        for j in range(3): p=np.asarray(Image.open(io.BytesIO(subprocess.run(['curl','-sf','-m','40',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{cx-1+i}/{cy-1+j}.png'],capture_output=True).stdout)).convert('RGB')).astype(float); a[j*256:j*256+256,i*256:i*256+256]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
    np.savez_compressed('far.npz',h=a,x0=(cx-1)*256,y0=(cy-1)*256,n=n*256); print('far',a.min(),a.max())
def buildings():
    import pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc
    f=lambda k:pc.field('bbox',k); d=.013
    t=ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme=buildings/type=building/',filesystem=fs.S3FileSystem(anonymous=True,region='us-west-2'),format='parquet').to_table(filter=(f('xmin')>LON-d)&(f('xmax')<LON+d)&(f('ymin')>LAT-d)&(f('ymax')<LAT+d),columns=['sources','height']).to_pylist()
    H={s['record_id'].split('@')[0]:round(b['height'],1) for b in t for s in b['sources'] if b['height'] and s['dataset']=='OpenStreetMap'}; json.dump(H,open('heights.json','w')); print('heights',len(H))
def osm():
    b=f'{LON-.0095},{LAT-.007},{LON+.0095},{LAT+.007}'; subprocess.run(['curl','-sf','-m','90','-A','track-map-check','-o','map.json',f'https://www.openstreetmap.org/api/0.6/map.json?bbox={b}']); print('map',len(json.load(open('map.json'))['elements']))
if __name__=='__main__':
    for k in sys.argv[1:] or ('dem','canopy','far','buildings','osm'): globals()[k]()
