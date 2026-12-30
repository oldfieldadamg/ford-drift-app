# The mountains around the Burn Yard as seen from it -> skyline.webp, which make.py puts into the track: red = light on the slope, green = haze before it. Run before make.py in the same folder: python3 skyline.py. Heights: AWS terrain tiles (USGS 3DEP, SRTM). 20 s.
import math,os,subprocess,io,numpy as np
from PIL import Image
LAT,LON=34.1092,-117.9857; H0=119; W,HH=2048,112; TOP=.140; LOW=-.004
def grid(Z,r,folder):
    os.makedirs(folder,exist_ok=True); n=2**Z*256; fx=(LON+180)/360*n; fy=(1-math.asinh(math.tan(math.radians(LAT)))/math.pi)/2*n; mpp=40075016.7*math.cos(math.radians(LAT))/n; k=r/mpp
    i0,i1,j0,j1=int((fx-k)//256),int((fx+k)//256),int((fy-k)//256),int((fy+k)//256); jobs=''
    for i in range(i0,i1+1):
        for j in range(j0,j1+1):
            if not os.path.exists(f'{folder}/{i}_{j}.png'): jobs+=f'url = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{i}/{j}.png"\noutput = "{folder}/{i}_{j}.png"\n'
    if jobs: open(folder+'/list','w').write(jobs); subprocess.run(['curl','-sS','--fail','-Z','-K',folder+'/list'],check=True)
    A=np.zeros(((j1-j0+1)*256,(i1-i0+1)*256))
    for i in range(i0,i1+1):
        for j in range(j0,j1+1): A[(j-j0)*256:(j-j0+1)*256,(i-i0)*256:(i-i0+1)*256]=np.asarray(Image.open(f'{folder}/{i}_{j}.png').convert('RGB')).astype(float)@np.array([256,1,1/256])-32768
    return A,fx-i0*256,fy-j0*256,mpp
near=grid(12,26000,'t12'); far=grid(11,60000,'terr')
def shade(g):
    A,_,_,m=g; dz,dx=np.gradient(A,m); n=np.sqrt(1+dx*dx+dz*dz); az,el=math.radians(150),math.radians(32); s=(math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)) # from the south-west: x east, z south
    return np.clip((-dx*s[0]-dz*s[1]+s[2])/n,0,1)
SN,SF=shade(near),shade(far)
def at(g,S,a,d):
    A,fx,fy,m=g; x=fx+np.cos(a)*d/m; y=fy+np.sin(a)*d/m; i,j=np.floor(x).astype(int),np.floor(y).astype(int); u,v=x-i,y-j
    b=lambda Q:Q[j,i]*(1-u)*(1-v)+Q[j,i+1]*u*(1-v)+Q[j+1,i]*(1-u)*v+Q[j+1,i+1]*u*v
    return b(A),b(S)
a=(np.arange(W)+.5)/W*2*math.pi; tall=np.full(W,LOW); img=np.zeros((HH,W,4),np.uint8); el=TOP-(np.arange(HH)+.5)/HH*(TOP-LOW); done=np.zeros((HH,W),bool); d=3500.
while d<56000:
    h,s=at(near,SN,a,d) if d<25000 else at(far,SF,a,d); e=(h-H0-d*d/(2*6371000*1.15))/d; hit=(el[:,None]<=e[None])&~done
    img[...,0][hit]=(np.broadcast_to(s,hit.shape)[hit]*255); img[...,1][hit]=int(255*(1-math.exp(-d/21000))); img[...,3][hit]=255; done|=hit; d*=1.004
rnd=np.random.default_rng(5); town=np.repeat(rnd.random(W//5+1),5)[:W]*.0022+np.sin(a*61)*.0005+.0016; foot=(el[:,None]<=town[None]); far_=foot&(el[:,None]>.0002)
img[...,0]=np.where(foot,90,img[...,0]); img[...,1]=np.where(far_,70,np.where(foot,165,img[...,1])); img[...,3]=np.where(foot,255,img[...,3]) # trees and roofs of the valley where the drawn land ends, haze below: our own
im=Image.fromarray(img); b=io.BytesIO(); im.save(b,'WEBP',quality=82,alpha_quality=90,method=6); open('skyline.webp','wb').write(b.getvalue()); print(len(b.getvalue()))
