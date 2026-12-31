# Ford's Dearborn Development Center: every road, line, rail and fence of the proving ground, traced in the laser scan of 2017 (USGS_LPC_MI_WayneCo_2017: dark asphalt, bright paint and grass) -> ddc-site.pkl, and the lap in route.json.
#   python3 <repo>/tools/circuits/ddc.py   in the working folder, after osm.py ddc and cover.py ddc; pip install laspy lazrs scikit-image. Then circuits.py ddc. Metres, x east and y south of the middle of the map. docs/ddc.md
import json,os,pickle,sys,numpy as np
from scipy.ndimage import median_filter,binary_opening,binary_closing,binary_dilation,grey_opening,label,distance_transform_edt,gaussian_filter,gaussian_filter1d,map_coordinates,maximum_filter
from scipy.signal import find_peaks
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
from shapely import STRtree
from PIL import Image,ImageDraw
import m1
from fit import load
from lines import response,paths,link,smooth,length
BOX=(-480,-800,1640,540); X0,Y0,X1,Y1=BOX; G=.5
MORE=[[(630,-430),(740,-480),(824,-546),(1025,-675),(1142,-551),(1227,-450),(1240,-380),(1100,-420),(900,-420),(700,-400)],[(1230,-40),(1400,-130),(1474,-40),(1513,2),(1502,38),(1270,138),(1004,223),(771,295),(580,362),(540,330)],[(1227,-450),(1322,-281),(1407,-143),(1300,-60),(1200,-200)]] # the corners of the grounds outside the low speed track
YARD=[(-300,-212),(-262,-236),(-180,-225),(-150,-215),(-140,-170),(-100,-165),(-112,-70),(-125,-60),(-200,-118),(-260,-170)] # rubble where a building was
CONCRETE=[[(648,-336),(655,-368),(700,-376),(770,-387),(850,-386),(1000,-366),(1085,-352),(1118,-330),(1160,-310),(1200,-285),(1244,-242),(1237,-200),(1100,-222),(900,-262),(660,-318)]]; SLAB=[(299,-69),(343,-30),(378,-1),(405,20),(440,51),(497,99)] # test surfaces and slabs of pale concrete
WAY=dict(lap=58323497,loop=58323494,link=58324509,cross=58323495,east=58323498,house=58323488,lot=58323487,straight=58323504,fast=58323535,slow=58324513,pad=201453819,straight2=495811525,hill=58324511,bridge=60723505)
LINED=['lap','fast','slow','straight','straight2','pad','loop','link','cross','east','house','lot',58323501,58323502,58323503,394510791,60723501,58324516,58420887,58323524,58323537,58324515,58323489]
ROADS=[[(228,-201),(236,-205),(245,-208),(265,-213.6),(285,-217),(305,-219.6),(318,-220.5)]] # narrow ones whose worn edges the scan shows too pale: middle, 5.2 m wide
O=np.arange(-14,14.01,.2)
def at(a,x,y,o=1): return map_coordinates(a,[(np.asarray(y)-Y0)/G-.5,(np.asarray(x)-X0)/G-.5],order=o,mode='nearest')
def mask(poly):
    im=Image.new('1',(int((X1-X0)/G),int((Y1-Y0)/G))); ImageDraw.Draw(im).polygon([((x-X0)/G,(y-Y0)/G) for x,y in poly],fill=1); return np.array(im)
centred0=lambda l:smooth(np.array(l),4.)
def side(l): d=np.gradient(l,axis=0); d/=np.hypot(*d.T)[:,None]+1e-9; return np.c_[-d[:,1],d[:,0]]
class Scan:
    def __init__(s):
        m1.place('ddc',BOX,'USGS_LPC_MI_WayneCo_2017_LAS_2018'); z=m1.pictures(); s.ground,s.top,s.light=(z[k].astype(np.float32) for k in('ground','top','light')); s.tall=s.top-s.ground; d,N,_=load('ddc'); s.nodes=N; s.map=d
        s.ways={e['id']:np.array([N[i] for i in e['nodes'] if i in N]) for e in d if e['type']=='way' and 'highway' in e.get('tags',{})}
        s.fence=unary_union([Polygon(centred0(s.way('slow'))).buffer(9)]+[Polygon(p) for p in MORE]).buffer(3).buffer(-3); s.fence=Polygon(s.fence.exterior).simplify(.5); s.inside=mask(s.fence.exterior.coords)
        a=np.where(s.tall>.35,np.nan,s.light); a=a[tuple(distance_transform_edt(np.isnan(a),return_distances=False,return_indices=True))]; m=median_filter(a,5); s.smoothlight=m
        k=(m<13600)&(m>1500); s.rough=binary_opening(binary_closing(k,iterations=2),iterations=2)
        s.sd=(distance_transform_edt(s.rough)-distance_transform_edt(~s.rough))*G; near=distance_transform_edt(~(s.sd>1),return_distances=False,return_indices=True); s.flat=np.where(s.sd>.6,s.light,s.light[tuple(near)])
    def way(s,k): return s.ways[WAY.get(k,k)]
    def asphalt(s,grounds=None):
        """True where a car has asphalt or concrete under it"""
        c=np.zeros_like(s.rough)
        for p in CONCRETE: c|=mask(p)&(median_filter(s.smoothlight,7)<18600)
        c|=mask(LineString(SLAB).buffer(4.6).exterior.coords); k=s.rough|binary_opening(binary_closing(c,iterations=2),iterations=3)
        for w,half in(('slow',4.),('fast',5.),('bridge',0)):
            if half: im=Image.new('1',k.shape[::-1]); ImageDraw.Draw(im).line([((x-X0)/G,(y-Y0)/G) for x,y in centred(s,s.way(w))],fill=1,width=int(half*2/G),joint='curve'); k|=np.array(im)
        ring=np.vstack([smooth(s.way('loop'),3.),smooth(s.way('link'),3.)[::-1]]); infield=mask(Polygon(ring).buffer(-9).exterior.coords); path=np.zeros_like(k); q=smooth(s.way('hill'),2.); path[((q[:,1]-Y0)/G).astype(int),((q[:,0]-X0)/G).astype(int)]=1; path=binary_dilation(path,iterations=5); s.dirt=k&infield&~path
        k&=~infield|path; k&=~mask(YARD)&(mask(grounds.exterior.coords) if grounds else s.inside)&~binary_opening(s.tall>2.4,iterations=3)
        lab,n=label(k); size=np.bincount(lab.ravel()); size[0]=0; k=(size>300)[lab]; hole,n=label(~k); size=np.bincount(hole.ravel()); return k|(size<90)[hole]
def centred(s,l,rounds=2):
    """a way of the map moved into the middle of its asphalt"""
    l=smooth(np.array(l),4.)
    for _ in range(rounds):
        n=side(l); P=l[:,None]+n[:,None]*O[None,:,None]; d=at(s.sd,P[...,0],P[...,1]); off=np.full(len(l),np.nan); mid=len(O)//2
        for i in range(len(l)):
            if d[i,mid]<=0: continue
            r=np.argmax(d[i,mid:]<0); q=np.argmax(d[i,:mid+1][::-1]<0)
            if r and q and r+q<70: off[i]=(r-q)*.1
        k=~np.isnan(off)
        if k.sum()<5: break
        off=np.interp(np.arange(len(l)),np.flatnonzero(k),off[k]); l=smooth(l+n*gaussian_filter1d(median_filter(off,41,mode='nearest'),8)[:,None],3.)
    return l
def unrolled(s,l):
    """the road as a straight strip, a row for each metre: only paint is bright"""
    n=side(l); P=l[:,None]+n[:,None]*O[None,:,None]; v=at(s.flat,P[...,0],P[...,1]); d=at(s.sd,P[...,0],P[...,1]); return np.where(d>.35,np.clip(v-median_filter(v,(1,21)),-800,4500),0).astype(float),n
def lap(s,half=3.1):
    """the middle between the two painted edges of the handling course"""
    l=centred(s,s.way('lap'))
    for _ in range(2):
        e,n=unrolled(s,l); v=gaussian_filter1d(gaussian_filter1d(e,1,axis=1),2,axis=0); h=int(round(half/.2)); c=np.arange(h,len(O)-h); w=np.minimum(v[:,c-h],v[:,c+h]).clip(0,2500)+.3*(v[:,c-h]+v[:,c+h]).clip(0,5000)
        m=len(l); w=np.vstack([w[-60:],w,w[:60]]); best=w[0].copy(); back=[]; step=np.arange(-1,2)
        for r in w[1:]: # the brightest way along the strip that never jumps
            b=np.stack([np.roll(best,k)-90*abs(k) for k in step]); b[0,-1]=b[2,0]=-1e9; j=b.argmax(0); back.append(j); best=b.max(0)+r
        j=int(best.argmax()); q=[j]
        for b in back[::-1]: j=j-step[b[j]]; q.append(j)
        off=O[c[np.array(q[::-1])[60:-60]]]; off=gaussian_filter1d(off,5,mode='wrap'); l=l+n*off[:,None]; l[-1]=l[0]; l=smooth(l,2.5)
    return l
def ridges(e,sig,lo,hi,least):
    v=gaussian_filter1d(gaussian_filter1d(e,.8,axis=1),sig,axis=0); pk=(v>np.roll(v,1,1))&(v>=np.roll(v,-1,1))&(v>lo); act=[]; out=[]
    for i in range(len(v)):
        c=np.flatnonzero(pk[i]); used=set(); nxt=[]
        for t in sorted(act,key=lambda t:-len(t)):
            gap=i-t[-1][0]; j=[k for k in c if k not in used and abs(k-t[-1][1])<=1+(gap>1)]
            if j: k=min(j,key=lambda k:abs(k-t[-1][1])); used.add(k); t.append((i,k)); nxt.append(t)
            elif gap<=5: nxt.append(t)
            else: out.append(t)
        act=nxt+[[(i,k)] for k in c if k not in used]
    return [np.array(t) for t in out+act if t[-1][0]-t[0][0]>=least and max(v[a,b] for a,b in t)>hi]
class Kept:
    """lines, each place only once"""
    def __init__(s): s.l=[]; s.p=np.zeros((0,2)); s.d=np.zeros((0,2)); s.t=None
    def add(s,q,r=.8,least=6):
        d=np.gradient(q,axis=0); d/=np.hypot(*d.T)[:,None]+1e-9; new=np.ones(len(q),bool)
        if s.t is not None:
            for k,near in enumerate(s.t.query_ball_point(q,r)):
                if near and np.abs(s.d[near]@d[k]).max()>.93: new[k]=False
        lab,n=label(binary_closing(np.pad(new,3),iterations=3)[3:-3])
        for k in range(1,n+1):
            i=np.flatnonzero(lab==k)
            if len(i)>=least: i=np.arange(max(0,i[0]-1),min(len(q),i[-1]+2)); s.l.append(q[i]); s.p=np.vstack([s.p,q[i]]); s.d=np.vstack([s.d,d[i]])
        if len(s.p): s.t=cKDTree(s.p)
def paint(s,course):
    edge,dash=Kept(),[]
    for k in LINED:
        l=course if k=='lap' else smooth(s.way(k),1.) if k=='pad' else centred(s,s.way(k)); e,n=unrolled(s,l)
        for t in ridges(e,2.5,330,900,9):
            i=np.arange(t[0,0],t[-1,0]+1); edge.add(l[i]+n[i]*gaussian_filter1d(O[0]+.2*np.interp(i,t[:,0],t[:,1]),2.5,mode='nearest')[:,None])
        if k in('fast','slow','straight','straight2'):
            for t in ridges(e,14,95,190,60): # short dashes, too far apart for the above
                i=np.arange(t[0,0],t[-1,0]+1); q=l[i]+n[i]*gaussian_filter1d(O[0]+.2*np.interp(i,t[:,0],t[:,1]),2.5,mode='nearest')[:,None]; m=side(q); v=np.maximum.reduce([at(s.flat,*(q+m*o).T) for o in(-.3,0,.3)]); pk,_=find_peaks(gaussian_filter1d(v-median_filter(v,15),1.),height=500,distance=8); gap=np.diff(pk)
                if len(pk)>3 and (np.abs(gap/np.median(gap)-np.round(gap/np.median(gap)))<.17).mean()>.6: dash+=[q[max(0,a-1):a+3] for a in pk]
    E=[q for q in edge.l if s.fence.buffer(4).contains(Point(q[len(q)//2]))]; T=STRtree([LineString(q) for q in E]); keep=[]
    for q in E: # short ones that cross a longer one are the edge of another road
        l=LineString(q)
        if l.length<26 and any(T.geometries[j].length>l.length for j in T.query(l,'crosses')): continue
        keep.append(q)
    t=cKDTree(np.vstack(keep)); return keep,[q for q in dash if t.query(q)[0].mean()>.5]
def clip(k,L,least=5):
    """only what lies on asphalt"""
    d=distance_transform_edt(k)*G; out=[]
    for l in L:
        lab,n=label(at(d,l[:,0],l[:,1])>.35); out+=[l[lab==i] for i in range(1,n+1) if (lab==i).sum()>=least]
    return out
def rails(s):
    from skimage.morphology import skeletonize
    t=np.clip(s.tall,0,3.5); r=response(np.where(t>.25,.4+t*.2,0),10); k=(r>.16)&binary_dilation(s.inside,iterations=30); W=lambda l:np.array(l)[:,::-1]*G+[X0+G/2,Y0+G/2]
    ls=link([W(p) for p in paths(skeletonize(k)) if len(p)>6],14,.45); return [smooth(l,3) for l in ls if length(l)>18]
def fences(s,R):
    """rails: low; around the grounds one closed line of wall and fence: [(kind, line)]"""
    hm=maximum_filter(s.tall,3); ring=LineString(s.fence.exterior.coords); rail=[]; part=[]
    for l in R:
        h=np.median(at(hm,l[:,0],l[:,1])); far=np.array([ring.distance(Point(p)) for p in l[::4]])
        if h>1.4 and np.median(far)<16:
            u=np.array([ring.project(Point(p)) for p in l]); a,b=u[0],u[-1]
            if abs(b-a)<ring.length/2: part.append((min(a,b),max(a,b),l if a<b else l[::-1]))
        elif .38<h<1.4 and length(l)>24 and s.fence.contains(Point(l[len(l)//2])): rail.append(l)
    part.sort(key=lambda p:p[0]); out=[]; end=-1e9
    for a,b,l in part:
        if b<end+6: continue
        if a<end: l=l[np.array([ring.project(Point(p)) for p in l])>end+1]
        if len(l)>4: out.append(l); end=b
    whole=[]; per=ring.length # where the scan shows none, the line around the tracks
    for k,l in enumerate(out):
        whole.append(l); b=ring.project(Point(l[-1])); a=ring.project(Point(out[(k+1)%len(out)][0])); a+=per if a<b else 0
        if b-a>-60: continue # short gaps are closed straight
        whole.append(np.array([ring.interpolate(u%per).coords[0] for u in np.arange(b+4,a-3,4)]).reshape(-1,2))
    q=np.vstack(whole+[out[0][:1]]); return rail,smooth(q,3.)
AREA=(-500,-745,1575,420) # what the game knows closely: all of the grounds and a little more
HAND=dict( # read off the pictures of the scan: the lots, x, y of both ends of a row, how deep the bays are to its right, how wide a bay is
    bays=[(131,-261,200,-258.2,2.4,2.75),(180,-275,216,-274,5,2.75),(270.8,-206,270.8,-175,5.4,3),(289.6,-206,289.6,-175,5.7,3),(283.9,-206,283.9,-175,5.7,3),(307.4,-206,307.4,-175,5.8,3),(301.6,-206,301.6,-175,5.8,3),(325.6,-206,325.6,-175,5.5,3),(320.1,-206,320.1,-175,5.6,3),(299,-162.4,266,-163,5,3)],
    rings=[(688.3,-90,61),(688.3,-90,30.5),(605,98.3,61),(605,98.3,30.5),(536.7,-96.7,30.5,1.7,4.6)],
    lines=[[(311,-110),(400,-72),(561,-9),(860,100),(955,142)],[(781,-33),(781,73),(817,73)],[(764.5,-66),(792,-104),(830,-103)],[(764.5,-66),(783,-66)],[(816,58),(781,58)],[(125,-271),(125,-264.5)],[(237.8,-265.5),(237.5,-260)]],
    trees=[(201,-301.5,4.5),(202,-298.5,4),(200.5,-294.5,4.6),(202,-293,4),(204.5,-290.5,4.6),(201.5,-289,3.6),(204,-277.5,4.8),(206,-276,4.4),(210.5,-276.5,4),(215,-277,5),(218,-276.5,5),(218,-279,4.4)])
def hatching(s,k):
    """the stripes in the run-off of the west bend and around the hairpin in the east, at their measured places and angles"""
    out=[]; q=[(x,-282.5,x+30,-282.5+30*.88) for x in np.arange(726,772,6.1)]+[(727,y,757,y+30*.88) for y in np.arange(-277,-236,5.4)]
    for a,b,c,d in q: u=np.linspace(0,1,80)[:,None]; out.append(np.array([a,b])*(1-u)+np.array([c,d])*u)
    lap=s['lap']; ring=Polygon(lap); band=[]
    for l in out:
        far=np.array([LineString(lap).distance(Point(p)) for p in l]); on=(far>4.1)&np.array([not ring.contains(Point(p)) for p in l]); band.append((l,on))
    west=LineString(lap); c=np.array([-183.,-372.])
    for i,a in enumerate(np.arange(0,1,.0385)): # from (-243,-408) down and around to (-150,-300)
        t=np.radians(205-122*a); e=np.array([np.cos(t),np.sin(t)*-1]); tilt=np.radians(-42*(1-a)-90*a); d=np.array([np.cos(tilt),np.sin(tilt)]); ray=LineString([c+e*20,c+e*140]).intersection(west)
        if ray.is_empty: continue
        p=np.array((ray if ray.geom_type=='Point' else list(ray.geoms)[0]).coords[0]); l=p+d*np.linspace(0,60,121)[:,None]; far=np.array([west.distance(Point(v)) for v in l]); loop=LineString(s['loop']); near=np.array([loop.distance(Point(v)) for v in l]); on=(far>4.1)&np.array([ring.contains(Point(v)) for v in l]); stop=np.flatnonzero((near<4.1)&on); on[stop[0] if len(stop) else 121:]=False; band.append((l,on))
    d=distance_transform_edt(k)*G; res=[]
    for l,on in band:
        on=on&(at(d,l[:,0],l[:,1])>.4); lab,n=label(on); res+=[l[lab==i][[0,-1]] for i in range(1,n+1) if (lab==i).sum()>5]
    return res
def grounds():
    s=pickle.load(open('ddc-site.pkl','rb'))
    for k in('asphalt','dirt'): s[k]=np.unpackbits(s[k])[:np.prod(s['shape'])].reshape(s['shape']).astype(bool)
    for r in ROADS: s['asphalt']|=mask(LineString(r).buffer(2.6).exterior.coords)
    m1.place('ddc',BOX,''); z=m1.pictures(); tall=z['top']-z['ground']; s['fence']=Polygon(s['ring']).buffer(0); s['fence']=max(getattr(s['fence'],'geoms',[s['fence']]),key=lambda g:g.area)
    c=z['ground'].astype(np.float32); s['fine']=dict(z=c.reshape(c.shape[0]//2,2,c.shape[1]//2,2).mean((1,3)),x0=X0+.5,y0=Y0+.5)
    d,N,_=load('ddc'); s['loop']=np.array([N[i] for e in d if e['type']=='way' and e['id']==WAY['loop'] for i in e['nodes']]); s['marks']=hatching(s,s['asphalt'])
    s['tall']=grey_opening(tall,(3,3)); s['light']=z['light']; s['top']=z['top']; s['ways']={e['tags']['name']+str(e['id']):np.array([N[i] for i in e['nodes']]) for e in d if e['type']=='way' and e.get('tags',{}).get('name','').isdigit() and 'highway' in e['tags']}
    s['area']=AREA; return s
def beside(s,d,N,U,M,rings,r5,low):
    """what circuits.py asks: which roads, houses and lots of the map this file has itself"""
    F=s['fence']; inn=F.buffer(2); k=s['asphalt']; tall=s['tall']
    def ways(ws): # the map's roads end at the fence
        out=[]
        for tg,l in ws:
            if tg.get('barrier') and l.distance(F)<12: continue
            if 'highway' in tg:
                if inn.contains(l): continue
                l=l.difference(inn)
            for g in getattr(l,'geoms',[l]):
                if g.length>1: out.append((tg,g))
        return out
    def high(p):
        b=np.array(p.bounds)
        if b[0]<X0+3 or b[1]<Y0+3 or b[2]>X1-3 or b[3]>Y1-3: return None
        from shapely import contains_xy
        x,y=np.meshgrid(np.arange(b[0],b[2],1),np.arange(b[1],b[3],1)); i=contains_xy(p.buffer(-.8),x,y); v=at(tall,x[i],y[i]) if i.any() else []; return round(float(np.median(v)),1) if len(v)>3 and np.median(v)>2 else None
    houses=unary_union([g for tg,g in rings(d,N,lambda t:'building' in t) if g.distance(F)<20]); prep_=__import__('shapely').prepared.prep(houses.buffer(2))
    def trees(x,y,v):
        w=at(tall,x,y,0); near=(x>X0+2)&(y>Y0+2)&(x<X1-2)&(y<Y1-2); from shapely import contains_xy
        w=np.where(contains_xy(houses.buffer(3),x,y)|contains_xy(LineString(s['ring']).buffer(3),x,y)|(at(k.astype(float),x,y,0)>0)|contains_xy(Polygon([(160,-318),(222,-318),(222,-272),(160,-272)]),x,y),0,w); return np.where(near,w,v)
    import skimage.measure as sk
    def shapes(m,kind,least):
        out=[]; lab,n=label(m)
        for i,sl in enumerate(__import__('scipy.ndimage').ndimage.find_objects(lab)):
            q=np.pad(lab[sl]==i+1,1)
            if q.sum()*G*G<least: continue
            c=max(sk.find_contours(q.astype(float),.5),key=len); p=Polygon(np.c_[(c[:,1]+sl[1].start-.5)*G+X0,(c[:,0]+sl[0].start-.5)*G+Y0]).simplify(.7).buffer(0)
            for g in getattr(p,'geoms',[p]):
                if g.area>least: out.append([kind,[r5(g.exterior.coords[:-1])]])
        return out
    land=shapes(s['dirt'],'dirt',30)+[['gravel',[r5(YARD)]]]
    ring=LineString(s['ring']).simplify(.25); brick=LineString([(-400,-700),(1100,-700),(1360,-200)]) # Village Road and Southfield: the brick wall of 1951
    cut=np.array(ring.coords); wall=[]; run=[cut[0]]; kind=lambda a,b:5 if LineString([a,b]).centroid.y<-200 and not(LineString([a,b]).centroid.x<-300 and LineString([a,b]).centroid.y>-330) else 2
    for a,b in zip(cut[:-1],cut[1:]):
        if len(run)>1 and kind(a,b)!=kind(run[-2],run[-1]): wall.append([kind(run[-2],run[-1]),r5(run)]); run=[a]
        run.append(b)
    wall.append([kind(run[-2],run[-1]),r5(run)])
    rail=[[1,r5(LineString(q).simplify(.12).coords)] for q in s['rail'] if not(length(q)<100 and 120<q[:,0].mean()<220 and -262<q[:,1].mean()<-248)]
    # the bridge of the road that comes in from Oakwood Boulevard: middle of its deck and how high it is
    B=smooth(np.array([(41,135.3),(52,134.6),(63,131.7),(74,127),(84,120.5),(92,113),(98.5,105),(104,95.5),(109,85),(113.5,74)]),4.)[::4]; bridge=[v for x,y in B for v in (*[round(float(c),1) for c in U([(x,y)])[0]],round((float(np.median(at(s['top'],x+np.arange(-1.5,2,.5),y+np.arange(-1.5,2,.5))))-low)*M,1))]
    tower=Point(369,-170.6)
    box=Polygon([(160,-316),(200,-316),(200,-279),(160,-279)]); S=site(s,r5,U,M,0)
    return dict(paved=F.buffer(0),ways=ways,old=lambda p:p.intersects(inn) and p.intersection(inn).area>.3*p.area,land=land,mine=lambda p:p.centroid.within(box) or p.centroid.distance(tower)<5,tall=high,trees=trees,walls=wall+rail,more=[box],site=lambda r:{k:v for k,v in S.items() if k not in('edge','tone')}|{'kind':'ddc','bridge':bridge},extra=dict(grounds=S['tone'],survey=dict(edge=S['edge'])))
def site(s,r1,U,M,z0):
    """what the game gets: T.circuit.grounds (edge of the asphalt, how pale it is) and T.circuit.site"""
    import base64
    x0,z0_=-320,-320; nx=int((AREA[2]-AREA[0])*M/20)//16*16+49; nz=int((AREA[3]-AREA[1])*M/20)//16*16+49; k=s['asphalt']; sd=gaussian_filter((distance_transform_edt(~k)-distance_transform_edt(k)).clip(-24,24),1.6)*G; x,y=np.meshgrid((x0+np.arange(nx)*20)/M+AREA[0],(z0_+np.arange(nz)*20)/M+AREA[1])
    e=np.round(at(sd,x,y)*M/.5).clip(-127,126).astype(np.int8); out=(x<X0+2)|(y<Y0+2)|(x>X1-2)|(y>Y1-2); e[out]=126; edge=dict(x0=x0,z0=z0_,G=20,nx=nx,nz=nz,step=.5,d=base64.b64encode(e.tobytes()).decode())
    l=s['light'].copy(); l[~k]=np.nan; near=distance_transform_edt(~k,return_distances=False,return_indices=True); l=median_filter(s['light'][tuple(near)],7); g=80; tx,ty=np.meshgrid(np.arange((nx-1)//4+1)*g/M+x0/M+AREA[0],np.arange((nz-1)//4+1)*g/M+z0_/M+AREA[1]); t=at(gaussian_filter(l,3),tx,ty); t=np.clip(np.round((t-2000)/1000),0,35).astype(int)
    tone=dict(x0=x0,z0=z0_,G=g,nx=tx.shape[1],nz=tx.shape[0],d=''.join('0123456789abcdefghijklmnopqrstuvwxyz'[v] for v in t.ravel()))
    def flat(q): # quarter units, each point from the one before
        a=np.round(U(q)*4).astype(int); return np.vstack([a[:1],np.diff(a,axis=0)]).ravel().tolist()
    thin=lambda q,t=.05:np.array(LineString(q).simplify(t).coords) if len(q)>2 else np.asarray(q)
    def pieces(q,most=8): # so that long lines follow the ground
        out=[q[0]]
        for a,b in zip(q[:-1],q[1:]): n=int(np.ceil(np.hypot(*(b-a))/most)); out+=[a+(b-a)*i/n for i in range(1,n+1)]
        return np.array(out)
    lanes=[] # the rows of test surfaces: middle, and how pale every 20 m of them is
    for n,q in sorted(s['ways'].items()): L=length(q); m=int(L/20); v=q[0]+(q[-1]-q[0])*((np.arange(m)+.5)/m)[:,None]; lanes.append([r1(q[[0,-1]]),''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(np.clip((float(np.median(at(s['light'],v[i,0]+np.linspace(-6,6,25)*1,v[i,1]+np.linspace(-6,6,25)*.17)))-2000)/1000,0,35))] for i in range(m))])
    dirt=[]
    return dict(edge=edge,tone=tone,o=[round(-AREA[0]*M,1),round(-AREA[1]*M,1)],edges=[flat(pieces(thin(q))) for q in s['edge']],dash=[flat(q[[0,-1]]) for q in s['dash']],marks=[flat(pieces(q)) for q in s['marks']],lanes=lanes,**HAND)
if __name__=='__main__':
    s=Scan(); course=lap(s); print('lap %.0f m'%length(course)); E,D=paint(s,course); print('paint',len(E),round(sum(map(length,E))),'dashes',len(D)); R=rails(s); rail,ring=fences(s,R); print('rails',len(rail),round(sum(map(length,rail))),'fence',round(length(ring)))
    grounds=Polygon(ring).buffer(0); grounds=max(getattr(grounds,'geoms',[grounds]),key=lambda g:g.area); k=s.asphalt(grounds); E=clip(k,E); D=clip(k,D,2); print('clipped',len(E),round(sum(map(length,E)))); print('asphalt',k.sum()/4,'dirt',s.dirt.sum()/4); pickle.dump(dict(lap=course,edge=E,dash=D,rail=rail,ring=ring,asphalt=np.packbits(k),dirt=np.packbits(s.dirt),shape=k.shape),open('ddc-site.pkl','wb'))
    turn=lambda p:np.sign((p[:,0]*np.roll(p[:,1],-1)-p[:,1]*np.roll(p[:,0],-1)).sum()); RT=json.load(open('route.json')); old=np.array(RT['ddc']); w=course[:-1]
    if turn(old)!=turn(w): w=w[::-1] # driven the way it was
    RT['ddc']=np.roll(w,-int(np.hypot(*(w-old[0]).T).argmin()),0).tolist(); json.dump(RT,open('route.json','w'))
    im=np.repeat((np.clip(s.light/22000,0,1)*255).astype('uint8')[...,None],3,2); im[k]=im[k]//2+np.array([0,0,90],'uint8'); im[s.dirt]=(120,80,30); im=Image.fromarray(im); g=ImageDraw.Draw(im)
    for c,A in(((255,60,90),E),((0,220,255),D),((255,170,0),rail),((0,255,0),[ring]),((255,255,0),[course])):
        for q in A: g.line([((x-X0)/G,(y-Y0)/G) for x,y in q],fill=c,width=2)
    im.save('ddc-site.png'); im.resize((2120,1340),Image.LANCZOS).save('ddc-site2.png')
