# Our heights from AWS Terrain Tiles and GSI Japan for any place.
import subprocess,math,sys,os,io,concurrent.futures as cf,numpy as np
from PIL import Image
import re
P=eval(re.search(r'^P=(\{.*\})',open(__file__.rsplit('/',1)[0]+'/osm.py').read(),re.M).group(1))
os.makedirs('raw',exist_ok=True)
def tiles(k,layer,Z,r=None):
    la,lo,R=P[k]; R=r or R; n=2**Z; f=lambda la,lo:((lo+180)/360*n,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    dy=R/111.2; dx=dy/math.cos(math.radians(la)); x0,y0=f(la+dy,lo-dx); x1,y1=f(la-dy,lo+dx)
    X=range(int(x0),int(x1)+1); Y=range(int(y0),int(y1)+1)
    url={'terr':'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'}.get(layer,'https://cyberjapandata.gsi.go.jp/xyz/'+layer+'/{z}/{x}/{y}.'+('jpg' if layer=='seamlessphoto' else 'png'))
    def g(a):
        p=f'raw/{layer}_{Z}_{a[0]}_{a[1]}'
        if not os.path.exists(p): subprocess.run(['curl','-s','-f','-m','40','-A','track-tool','-o',p,url.format(z=Z,x=a[0],y=a[1])])
        try: return a,np.asarray(Image.open(p).convert('RGB'))
        except Exception: return a,None
    with cf.ThreadPoolExecutor(12) as ex: got=list(ex.map(g,[(x,y) for x in X for y in Y]))
    H=np.zeros((256*len(Y),256*len(X),3),np.uint8); miss=0
    for (x,y),t in got:
        if t is None: miss+=1; continue
        H[(y-Y[0])*256:(y-Y[0]+1)*256,(x-X[0])*256:(x-X[0]+1)*256]=t
    return H,X[0]*256,Y[0]*256,miss,len(got)
def heights(k,layer,Z,r=None):
    H,x0,y0,miss,n=tiles(k,layer,Z,r); H=H.astype(np.int64)
    if layer=='terr': h=H[...,0]*256+H[...,1]+H[...,2]/256-32768
    else:
        v=H[...,0]*65536+H[...,1]*256+H[...,2]; h=np.where(v<2**23,v,v-2**24)*0.01; h=np.where(v==2**23,np.nan,h)
    return h,x0,y0,miss,n
if __name__=='__main__':
    for k in P:
        for layer,Z in [('terr',15)]+([('dem1a_png',17),('dem5a_png',15)] if k in('suzuka','tsukuba','ebisu') else []):
            h,x0,y0,m,n=heights(k,layer,Z); print(k,layer,h.shape,'missing',m,'of',n,'range',round(float(np.nanmin(h)),1),round(float(np.nanmax(h)),1),'nan%.2f'%np.isnan(h).mean(),flush=True)
