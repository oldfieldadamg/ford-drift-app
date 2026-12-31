"""Grange Motor Circuit, today Apple Valley Speedway, in the Mojave Desert, California, with the layouts its links allow: writes app/data/tracks/survey-grange.json. docs/grange.md says where everything comes from.
Roads and heights are those of the laser scan of April 2024 (USGS, public domain), whose points tell asphalt from sand. What stands there is traced on aerial photos of 2020 to December 2026 (only looked at, none of them is in the game).
Metres, x east and y south of a point in the northwest. python3 grange.py [picture.png], in a folder of its own, where it keeps what it downloads. pip install numpy scipy pillow pyproj shapely rasterio laspy[lazrs]"""
import json,sys,os,math,base64,io,numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import Polygon,LineString,Point
from ground import *
P=Place('grange','EPSG:26911',(484240,3831290),(460,280),(0,0,460,280),'CA_FEMAR9Southeast_2_D24',['CA_FEMAR9Southeast_D24/TIFF/USGS_1M_11_x48y384_CA_FEMAR9Southeast_D24.tif'])
off=lambda *l:[(x+1.3,y+.5) for x,y in l] # the aerial photos lie this far from the laser points
REGION=off((48,56),(60,52.8),(100,53),(150,53.6),(185,54),(225,56),(300,57),(325,64),(330,75),(322,88),(301,100),(297,113),(322,96),(338,78),(343,60),(344,48),(356,48),(353,68),(340,95),(324,110),(330,120),(345,126),(372,128),(392,148),(375,182),(355,206),(330,204),(303,190),(285,140),(235,178),(186,222),(160,225),(118,215),(105,224.5),(80,226),(56,216),(48,190),(50,165),(52,155),(48,140),(47,100))
LINK=off((142.5,145),(148.5,141.5),(165.5,164),(160.2,168.5)) # the short road through the middle, pale and dusty: the laser takes it for sand
LOT=off((133,212),(143,214),(152,211.5),(157,205),(168,202.5),(184,200.5),(198,196),(206,197),(183,219),(150,220),(134,217))
SLABS=[off((196.5,193.5),(200,197.5),(231.5,172),(228,167)),off((243,153.5),(246.5,157.5),(285,128),(291.5,122),(291,112.5),(281,121),(270,132)),off((186,219.5),(199,207.5),(216,193.5),(236,176),(262.5,156.5),(290,137.5),(323.5,111.5),(321,106),(287,133),(256,155),(231,174),(208,193),(188,212)),off((292,136),(296,140),(313,123),(323,112),(320,109))] # concrete on both sides of the pit road
PLATE=off((163.5,137),(173.8,129.2),(180.7,138),(170.3,146.3))
CROSS=off((279,199),(287,197.5),(296,203),(306,190),(309.5,186),(313,189),(309,193),(303,205),(307,211),(303,215),(291,214),(283,210),(277,204))
# ---- the laps, drawn on the aerial photos; middle() moves them into the middle of their road
STRAIGHT=[(283,89.5),(272.7,93.9),(253.2,108),(233.5,121.8),(213.9,135.7),(194.4,149.7),(180,160)]
SOUTH=[(160,174.5),(143,187),(119,203),(108,208),(97,211),(85,212.5),(72,208),(62,200),(57,190),(56.5,181),(61,176.5),(68,177.5),(74,182),(80,189),(88,192.5),(98,192),(110,187.5),(121,181),(128.5,172.5),(130,164),(125,158.5),(115,157),(103,159),(92,159.5),(80,157),(69,151),(60,142.5),(55,132),(54,118),(54.5,100),(56,85),(60,73),(68,65),(80,61.5),(95,61.5),(107,64),(115,70),(119,80),(118.5,90),(114.5,101),(107,109),(97,113),(87,113),(79.5,116),(74.5,123),(75,131),(80,138.5),(89,142.5),(105,143.5),(120,143.5)]
NORTH=[(148.5,133),(150,122),(153.5,112),(162,105.5),(172,104),(182,108),(192,113.5),(203,113.5),(212,108),(217,99),(216,90),(209,83.5),(200,81.8),(188,83),(174,83.5),(162,82),(154.5,75),(155,66),(163,61),(174,60),(190,63),(215,64),(245,65),(275,65.5),(300,66),(310,68.5),(315.5,75),(313,82.5),(305,86.5),(293,88)]
def ring(cx,cy,a,b,turn,n=40): t=np.arange(n)/n*2*np.pi; c,s=np.cos(turn),np.sin(turn); return [(cx+a*np.cos(v)*c-b*np.sin(v)*s,cy+a*np.cos(v)*s+b*np.sin(v)*c) for v in t]
LAPS={k:off(*l) for k,l in dict(grange=STRAIGHT+SOUTH+[(132,142.5),(142,139.5)]+NORTH,grangeeast=STRAIGHT[:-1]+[(185,156.4),(176,161.8),(168.5,164),(162.6,162.4),(157,157.4),(151,150.2),(147.3,143.6),(146.8,138)]+NORTH,grangewest=SOUTH[1:]+[(131,143),(139,143.6),(145.4,146.6),(150.5,150.8),(155.4,156.8),(158.4,163),(157.6,169.6),(153,177),(146,183.8)],grangepad=ring(348,166,27,17,-1.02)).items()}
SAID=dict(grange='The whole course, 0.7 mile: down the long diagonal, around the far hairpin and back through the esses.',grangeeast='The upper half: esses, the back straight and the long diagonal, joined by the short road through the middle.',grangewest='The lower half: the big hairpin, the west side and the loop, joined by the short road through the middle.',grangepad='The wide skid pad in the east. Donuts and figure eights around cones.')
NAME=dict(grange='Full Course',grangeeast='East Loop',grangewest='West Loop',grangepad='Skid Pad')
START=dict(grange=((263,101),(119,203)),grangeeast=((263,101),(214,136)),grangewest=((145,180),(110,206)),grangepad=((330,175),(330,175)))
T=dict(link1=[(143,147.6),(149,142.6)],link2=[(160,167.4),(165.2,163.6)],north=[(143.4,130.6),(153.4,133.4)],east=[(172.6,161),(176.6,166.6)],west=[(137,138.4),(137.4,147.4)],south=[(149,177.4),(154.4,184.6)])
SHUT=dict(grange='link1 link2',grangeeast='west south',grangewest='north east',grangepad='')
# ---- what stands there: rows of tires [color, rows, layers, line]
BLACK=3
ROWS=[[3,2,off((62,53.4),(55,56.5),(49,62),(46.8,75),(46.3,100),(45.6,130),(45.6,160),(44.8,185),(44.3,205),(46,214))],[6,3,off((46.5,214),(51,220),(60,223.6),(75,226.6),(90,227.6),(105,226),(117,222),(126,216.5))],[2,2,off((64,52.4),(85,51.8),(100,51.8),(117,53),(130,53.6),(150,52.6),(175,53.2))],[2,2,off((176,53.4),(195,54.2),(220,55),(250,54.6),(280,54.2),(308,55.6))],
 [3,2,off((130,209.5),(138,204.5),(149,195.5),(160,187.4),(172,178.8),(185,170),(200,158.4),(214,148),(230,137),(246,125.4),(251.5,121))],[3,2,off((254,119.5),(263,112),(272,104.6),(280,102.4),(287.5,102.8))],[3,2,off((296,102.5),(310,101.6),(316,96),(325,88),(331.5,80.5),(334,70),(336,60.5))],
 [2,2,off((108.5,197.5),(120,190.8),(130,183.5),(138,179.4))],[3,2,off((131,151.5),(136,153),(140.5,156))],[2,2,off((142,158),(144,163),(145,171))],[2,2,off((62.5,126),(63.4,133),(66,138.4))],[2,2,off((67,139.5),(71,144.5))],
 [3,2,off((283.5,194.5),(292,186),(300,176.2),(310,164),(322,145.4),(332,132.4),(338.4,124),(340.4,116.4),(345,113.2),(356,115),(370,119.4),(385,126.2),(394,132.4),(397,139),(397.4,146),(395,155))],[3,2,off((394,157),(388,167.4),(380,180.4),(368,194.5),(352.5,214),(340,210.4),(325,206.2),(314.5,200))],
 [2,2,off((190,219.8),(200,221.4),(215,219.6),(235,215.4),(255,211.2),(268,207.6),(276,201.4))],[1,2,off((297.5,230),(298,222.5),(306,217))],[1,2,off((302.4,209),(308,212.2),(312,204.6))],[1,2,off((291,198),(295,190.4),(303,187),(308.5,188.4))]]
BLOCKS=[off((149,143.5),(157,153.6),(165.6,164.4))] # along the short road
FENCES=[off((345,51.6),(192,50.9)),off((184,50.9),(44,50.4),(43.2,110),(42.3,170),(41.8,231),(120,231.2)),off((353,51.8),(409,52),(409.2,140),(408.4,232.6),(300,231.4),(180,231))]
BOARDS=[('n',off((45,50),(66,50.2)),2.4),('n',off((71,50.2),(85,50.2)),1.3),('n',off((127,50.3),(147,50.4)),1.3),('n',off((168,50.5),(184,50.6)),1.3),('n',off((191.5,50.6),(346,51.2)),1.25),('n',off((353,51.4),(360,51.5)),1.3),('w',off((44,52),(43.3,108)),1.2),('w',off((43,128),(42.6,165)),1.2),('s',off((42,230.8),(116,231)),1.2)] # painted boards on the fence: which side, from where to where, how high
LAMPS=[(78.6,71),(108.3,77.2),(64.4,92.4),(96.4,103.8),(87.5,132.6),(163.4,73.2),(197.8,89.8),(169.2,114.8),(142,149.6),(117.5,168.6),(92.4,182.6),(72.4,192.6),(88.8,200.2),(107.8,198.9),(139.5,178.4),(303.7,76),(342.6,126),(319.6,161.6),(391.8,147.4),(374.4,180.4),(356,206.4)]
PAVED=[[2.7,off((350,74),(360,75.6),(372,71),(384,67.6),(395,66.6),(402,70),(404.4,80),(404,100),(402.4,115),(401.4,130),(400.6,145),(398.6,157),(393,170),(384,183),(372,198),(361,210.5),(354,216.8),(343,218),(325,216.4),(306,212))],[2.6,off((333,96),(337.4,103),(339,112),(334,124),(322,141),(305,162),(290,180),(282,190),(280,198))],[2.4,off((339,104),(355,110),(375,116),(392,122),(402,123))],[2.4,off((261,160),(266,172),(272,186),(279,198))],[2.4,off((279,206),(262,209.6),(240,214.4),(215,219.6),(195,222.6),(182,220))],[4.2,off((30,-120),(33,-40),(34,0),(38,18),(50,25.4),(70,27),(110,26.8),(200,26),(280,25),(330,24.6),(342,28),(348.6,37),(350,49))]] # gray and dusty: the ways inside, and the county road that ends at the gate
SAND=[[3.2,off((18,-120),(17,0),(15,100),(14,180),(13,300),(12,420))],[3,off((14,240),(60,236.6),(120,236),(200,237),(300,236.4),(395,237),(414,232),(422,214),(424,170),(424,100),(426,40),(430,-60))],[3.4,off((349,26),(400,27),(460,26),(620,28))],[2,off((46,-1),(150,2),(260,-1),(345,8),(420,10))],[2,off((424,180),(470,214),(540,236))],[1.8,off((60,238),(90,262),(110,300),(108,360))],[1.8,off((300,238),(280,262),(300,300),(350,330))]]
def edges(w,reach=8):
    """the two edges of a lap's asphalt, where it has them: pieces of both, the left one first"""
    t=np.roll(w,-3,0)-np.roll(w,3,0); t/=np.hypot(*t.T)[:,None]; q=np.c_[-t[:,1],t[:,0]]; o=np.arange(0,reach,.1); out=[]
    for s in(-1,1):
        X=w[:,None]+s*q[:,None]*o[None,:,None]; B=P.at(P.sd,X[...,0],X[...,1])>-.15; d=np.where(B.any(1),o[B.argmax(1)],np.nan); m=median_filter(np.nan_to_num(d,nan=99),9,mode='wrap'); ok=(np.abs(d-m)<.5)&(m<reach-.5); d=gaussian_filter1d(np.where(ok,d,m),1.5,mode='wrap'); out.append((w+s*q*d[:,None],ok))
    return out
def pieces(p,ok,least=8):
    out=[]; part=[]
    for a,k in zip(p,ok):
        if k and (not part or np.hypot(*(a-part[-1]))<2.6): part.append(a)
        else: out.append(part); part=[]
    out.append(part); return [np.array(l) for l in out if len(l)>least]
def skyline(W=2048,HH=112,LOW=-.004,TOP=.16):
    """the real mountains all round, as tools/burnyard/skyline.py draws them for the Burn Yard: red = light on the slope, green = haze before it"""
    lo,la=P.lonlat(230,150); h0=float(P.height([230],[150])[0]); az,el=math.radians(150),math.radians(32); sun=(math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)); a=(np.arange(W)+.5)/W*2*math.pi; img=np.zeros((HH,W,4),np.uint8); up=TOP-(np.arange(HH)+.5)/HH*(TOP-LOW); done=np.zeros((HH,W),bool)
    def grid(r,step,zoom): n=int(r/step); x,y=np.meshgrid(np.arange(-n,n+1)*step,np.arange(-n,n+1)*step); z=P.far(x+230,y+150,zoom); gy,gx=np.gradient(z,step); return z,np.clip((-gx*sun[0]-gy*sun[1]+sun[2])/np.sqrt(1+gx*gx+gy*gy),0,1),step,n
    near,far=grid(16000,30,12),grid(60000,90,10); d=3900.
    while d<58000:
        z,s,step,n=near if d<15500 else far; c=[n+np.sin(a)*d/step,n+np.cos(a)*d/step]; h=map_coordinates(z,c,order=1); l=map_coordinates(s,c,order=1); e=(h-h0-d*d/(2*6371000*1.15))/d; hit=(up[:,None]<=e[None])&~done; img[...,0][hit]=np.broadcast_to(l,hit.shape)[hit]*255; img[...,1][hit]=int(255*(1-math.exp(-d/30000))); img[...,3][hit]=255; done|=hit; d*=1.004
    img[(up[:,None]<=.0012)&~done]=(120,160,0,255); b=io.BytesIO(); Image.fromarray(img).save(b,'WEBP',quality=82,alpha_quality=90,method=6); print('  mountains up to %.3f, %d KB'%(up[img[...,3].any(1)].max(),len(b.getvalue())//1024)); return dict(top=TOP,low=LOW,d=base64.b64encode(b.getvalue()).decode())
def main():
    P.pictures().asphalt(REGION,1200,pads=[LINK,LOT,PLATE,CROSS,*SLABS],out=[LineString(r[2]).buffer(r[0]*.32+.9).exterior.coords for r in ROWS]).coarse(660).smooth_road(); W=Writer(P); print('asphalt %.0f m2'%(P.on.sum()*G*G))
    laps={}
    for k,p in LAPS.items():
        w,L,wide=middle(P,p,(5.6,13.5)) if k!='grangepad' else (*even(curve(np.array(p))),0); laps[k]=w; z=P.height(*w.T,P.fz); s=P.at(P.sd,*w.T); print('%-10s %5.0f m, road %4.1f m wide, tightest bend %4.1f m, %.1f m high to low, edge nearest %.1f m, off asphalt %d m'%(k,L,wide,bend(w),np.ptp(z),-np.sort(s)[-(len(s)//50+1)],(s>0).sum()))
    low=min(P.height(*w.T,P.fz).min() for w in laps.values()); survey=W.heights(float(low)); survey['edge']=W.edge(); layouts={}
    for k,w in laps.items():
        c=even(w,step=5)[0]
        for q,back in enumerate((False,True)): v=begin(c,off(START[k][q])[0],back); layouts[k+('rev' if back else '')]=dict(name=NAME[k],desc=SAID[k],ctrl=[[round(float(a),1) for a in p] for p in W.u(v)],shut=[W.r(off(*T[n])) for n in SHUT[k].split()])
    # pale concrete at the edges of the asphalt, and painted curbs along the inside of the bends
    full=laps['grange']; both=edges(full); rims=[p for e in both for p in pieces(*e)]; d=np.roll(full,-6,0)-np.roll(full,6,0); h=np.unwrap(np.arctan2(d[:,1],d[:,0])); turn=gaussian_filter1d(np.roll(h,-6)-np.roll(h,6),4); turn[np.abs(turn)>3]=0; curbs=[]
    for s,(p,ok) in zip((-1,1),both): curbs+=[c[2:-2] for c in pieces(p,ok&(turn*s>12/30),10)]
    curbs=[[i%2,W.r(even(c+0.,False,1.)[0])] for i,c in enumerate(curbs)]; print(len(rims),'edges,',len(curbs),'curbs')
    osm=P.osm(); inner=Polygon([(38,46),(414,46),(414,236),(38,236)]); hall=[(t,l) for t,l in osm if 'building' in t and len(l)>3 and not Polygon(l).buffer(0).intersects(inner)]
    roads=W.roads(osm,lambda t,l:LineString(l).distance(Point(230,140))<330 or t.get('highway') not in('residential','tertiary','secondary','unclassified','track'))
    site=dict(kind='raceway',place='grange',dusty=1,worn=[W.r(even(laps['grange'],step=2)[0])],donuts=[(348,166,9),(343,176,7),(355,155,7),(360,146,6),(336,186,6)],o=[int(v) for v in W.u((0,0))],rows=[[BLACK,r,h,W.r(l)] for r,h,l in ROWS],edges=[W.r(even(e,False,2.)[0]) for e in rims],curbs=[],kerbs=curbs,blocks=[W.r(b) for b in BLOCKS],boards=[[w,h,W.r(l)] for w,l,h in BOARDS],lamps=W.r(off(*LAMPS)),trees=[],stumps=[],skyline=skyline())
    none=lambda x,y:np.zeros(np.broadcast(x,y).shape)
    circuit=dict(land=[],lanes=[[0,int(w*M),W.r(l)] for w,l in PAVED]+[[2,int(w*M),W.r(l)] for w,l in SAND]+roads,buildings=[[int(float(t.get('height',4))*10),0,W.r(l[:-1])] for t,l in hall],stands=[],walls=[[2,W.r(f)] for f in FENCES],trees=W.trees(none,[REGION]),grounds=W.tone(420,1700),site=site)
    first=layouts['grange']; spec=dict(name='Grange Motor Circuit',desc='Drift track in the Mojave Desert, today Apple Valley Speedway. Four layouts, each both ways.',stars=2,theme='fair',real='US',rural=True,tags=['race','drift'],src='Laser scan: USGS 3DEP, 2024 (public domain). Map data © OpenStreetMap contributors. Heights around it: AWS Terrain Tiles.',width=72,ww=int(W.size[0]),wh=int(W.size[1]),ctrl=first['ctrl'],survey=survey,circuit=circuit,layouts=layouts)
    f=OUT+'survey-grange.json'; open(f,'w').write(json.dumps(spec,separators=(',',':'),ensure_ascii=False)+'\n'); print(f,os.path.getsize(f)//1024,'KB;',len(roads),'roads,',len(hall),'houses')
    if len(sys.argv)>1: picture(laps,rims,curbs,W)
def picture(laps,rims,curbs,W,k=4):
    im=np.repeat((np.clip(P.light/2600,0,1)*255).astype('uint8')[...,None],3,2); im[P.on]=im[P.on]//2+np.array([60,60,70],'uint8'); im=Image.fromarray(im).resize((int(P.size[0]*k),int(P.size[1]*k))); d=ImageDraw.Draw(im); q=lambda l:[(float(x)*k,float(y)*k) for x,y in l]
    for n,c in zip(laps,('red','cyan','yellow','magenta')): d.line(q(np.vstack([laps[n],laps[n][:1]])),fill=c,width=2)
    for e in rims: d.line(q(e),fill='white',width=2)
    for i,c in curbs: d.line(q(np.array(c).reshape(-1,2)/M),fill=('orange','blue')[i],width=4)
    for r in ROWS: d.line(q(r[2]),fill=(0,220,0),width=3)
    for r in T.values(): d.line(q(off(*r)),fill=(255,120,0),width=4)
    for r in FENCES: d.line(q(r),fill=(0,200,120),width=1)
    im.save(sys.argv[1])
if __name__=='__main__': main()
