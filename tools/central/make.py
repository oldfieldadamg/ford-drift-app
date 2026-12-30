# Michigan Central -> app/data/tracks/survey-mcentral.json; with "today" behind it the place as it is now -> survey-mctoday.json. Run in the folder that fetch.py filled: python3 make.py [today]. pip install shapely scipy.
# Game units: 10.17 to a metre, x to the east, z to the south. The core, 378 x 346 m around the course, is drawn from the shapes in shapes.py; around it circuit.js draws land, streets and buildings of today's map.
import json,base64,math,os,sys,numpy as np
from collections import defaultdict
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt,maximum_filter,gaussian_filter1d
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity,contains_xy,constrained_delaunay_triangles,set_precision,get_parts
from shapely.strtree import STRtree
from rasterio.warp import transform
TODAY='today' in sys.argv
if TODAY: import today as S
else: import shapes as S
M=10.17; X0,Y0=328833.294,4688451.433; LAT,LON=42.3295,-83.0775; CRS='EPSG:26917'; OUT=__file__.rsplit('/tools/',1)[0]+f"/app/data/tracks/survey-{'mctoday' if TODAY else 'mcentral'}.json"
W,H=3840,3520; EDGE=640; WEST,NORTH=-175.,232. # the core in units, what is around it, its corner in metres
WW,WH=W+2*EDGE,H+2*EDGE
U=lambda q:np.c_[(np.asarray(q,float)[:,0]-WEST)*M+EDGE,(NORTH-np.asarray(q,float)[:,1])*M+EDGE]
back=lambda x,z:((x-EDGE)/M+WEST,NORTH-(z-EDGE)/M)
move=lambda g:affinity.translate(g,*S.SHIFT)
G_=lambda g:affinity.affine_transform(g,[M,0,0,-M,EDGE-WEST*M,EDGE+NORTH*M]) # metres to units
polys=lambda g:[p for p in get_parts(g) if p.geom_type=='Polygon' and p.area>0] if g.geom_type!='GeometryCollection' else [p for q in g.geoms for p in polys(q)]
lines=lambda g:[g] if g.geom_type in('LineString','LinearRing') else [l for q in getattr(g,'geoms',[]) for l in lines(q)]
CORE=box(EDGE,EDGE,EDGE+W,EDGE+H)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
# --- heights
D=np.load('dem.npz'); dem=D['h']; dem=dem[tuple(distance_transform_edt(np.isnan(dem),return_distances=False,return_indices=True))] if np.isnan(dem).any() else dem
at=lambda a,x,y,o=1:map_coordinates(a,[float(D['y'])-y,x-float(D['x'])],order=o,mode='nearest')
F=np.load('far.npz')
def far(x,y):
    lo,la=transform(CRS,'EPSG:4326',(np.ravel(x)+X0),(np.ravel(y)+Y0)); lo,la=np.array(lo),np.array(la); n=float(F['n']); px=(lo+180)/360*n-F['x0']-.5; py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-F['y0']-.5
    return map_coordinates(F['h'],[py,px],order=1,mode='nearest').reshape(np.shape(x))
blocks={k:G_(move(v)) for k,v in S.b.items()}; land=unary_union(list(blocks.values())); high=unary_union([G_(move(h)) for h in S.HIGH]).intersection(land)
Q=.5; x_=np.arange(-190,218,Q); y_=np.arange(247,-130,-Q); gx,gy=np.meshgrid(x_,y_); raw=at(dem,gx,gy,3); ux,uz=(gx-WEST)*M+EDGE,(NORTH-gy)*M+EDGE # half metres around the core
isLand=contains_xy(land,ux,uz); isHigh=contains_xy(high,ux,uz)
if TODAY: # roads that are park now: their curbs and hollows are gone
    f=contains_xy(G_(move(S.FILLS)),ux,uz)&~isHigh; w=gaussian_filter(f.astype(float),3.5/Q); k=np.clip(distance_transform_edt(f)*Q/3,0,1); raw=raw*(1-k)+k*gaussian_filter(np.where(f,raw,0),3.5/Q)/np.maximum(w,1e-6)
def spread(ok,sigma):
    """raw only where ok, smoothed, and carried on beyond its edge"""
    out=np.full(raw.shape,np.nan); 
    for s in(sigma,3,8,30,90):
        w=gaussian_filter(ok.astype(float),s/Q); v=gaussian_filter(np.where(ok,raw,0),s/Q); m=np.isnan(out)&(w>(.3 if s==sigma else .02)); out[m]=v[m]/w[m]
    return np.where(np.isnan(out),raw,out)
inner=lambda m,d:distance_transform_edt(m)*Q>d
steep=np.zeros(raw.shape,bool); edge=unary_union([p.exterior for p in polys(high)]); steep=distance_transform_edt(~contains_xy(edge.buffer(.6*M),ux,uz))*Q<2.4
road=spread(inner(~isLand,.9),1.1); low=spread(inner(isLand&~isHigh,.6)&~steep,.8); top=spread(inner(isHigh,.6)&~steep,1.)
hard=contains_xy(unary_union([blocks['station'],blocks['south'],blocks['bank']]),ux,uz)
CURB=.12 # 12 cm; nothing beside the road lies lower
dRoad,ij=distance_transform_edt(isLand,return_indices=True); dRoad=dRoad*Q; lift=road[tuple(ij)]+CURB; k=np.clip(1-dRoad/3,0,1); low=np.maximum(low,lift*1) if False else np.where(dRoad<3,np.maximum(low,low*(1-k)+lift*k),low); top=np.where((dRoad<3)&(top-lift<.6),np.maximum(top,top*(1-k)+lift*k),top)
nearHigh=distance_transform_edt(~isHigh)*Q<4; low=np.where(nearHigh,np.minimum(low,np.maximum(top,lift)),low) # the narrow strip in front of high ground is never above it
ground=np.where(isLand,np.where(isHigh,top,low),road)
sample=lambda f,x,z:map_coordinates(f,[(247-back(x,z)[1])/Q,(back(x,z)[0]+190)/Q],order=1,mode='nearest')
z0=float(road.min())//1; up=lambda h:(h-z0)*M
print('heights: road %.1f to %.1f m, base %.0f'%(road[~isLand].min(),road[~isLand].max(),z0))
# --- the surfaces, cut into squares of 6.3 m so that they follow the ground
T=lambda l:unary_union([G_(move(g)) for g in l])
pave=unary_union([T(S.SLABS),T([S.STATION]),blocks['garden'].difference(T([S.BEDS,S.STRIP])),high.intersection(T([S.STATION]))]).difference(T(S.LAWN)).intersection(land)
side=blocks['bank'].difference(high).intersection(box(EDGE,(NORTH+4)*M+EDGE,EDGE+W,EDGE+H+400)); pave=pave.union(side)
bed,strip=T([S.BEDS]),T([S.STRIP]); rim=land.boundary.buffer(1.6,join_style=2).intersection(land).intersection(CORE)
kinds=[('asphalt',CORE.difference(land),road)]; rest=land.intersection(CORE).difference(rim)
low_road=blocks['station'].difference(high).difference(T(S.LAWN)).difference(T([S.STATION]))
for name,g in(('bed',bed),('strip',strip),('slab',pave)): kinds+=[(name,rest.intersection(g).difference(high),low),(name,rest.intersection(g).intersection(high),top)]; rest=rest.difference(g)
kinds+=[('grass',rest.difference(high).difference(low_road),low),('dirt',rest.intersection(low_road),low),('grass',rest.intersection(high),top),('curb',rim.difference(high),low),('curb',rim.intersection(high),top)]
NAMES=['asphalt','slab','grass','bed','strip','curb','dirt']; STEP=64; FINE=16 # steps of 1/16 unit
V={};vert=[];tris=[[] for _ in NAMES]
smooth={id(f):gaussian_filter(f,1.2/Q) for f in(road,low,top)}
def vertex(x,z,f):
    k=(int(round(x*FINE)),int(round(z*FINE)),id(f))
    if k not in V: V[k]=len(vert); vert.append((k[0]-EDGE*FINE,k[1]-EDGE*FINE,f))
    return V[k]
for name,g,f in kinds:
    g=set_precision(g,1/FINE); parts=polys(g); tree=STRtree(parts) if parts else None
    if not parts: continue
    out=tris[NAMES.index(name)]
    for i in range(W//STEP):
        for j in range(H//STEP):
            c=box(EDGE+i*STEP,EDGE+j*STEP,EDGE+(i+1)*STEP,EDGE+(j+1)*STEP)
            for q in tree.query(c,predicate='intersects'):
                for p in polys(set_precision(parts[q].intersection(c),1/FINE)):
                    if p.area<.3: continue
                    if p.equals(c): # a whole square: along the shorter bend
                        a=[vertex(x,z,f) for x,z in list(c.exterior.coords)[:4]]; out+=[a[0],a[1],a[2],a[0],a[2],a[3]]; continue
                    for t in get_parts(constrained_delaunay_triangles(p)):
                        if t.area>.02: out+=[vertex(x,z,f) for x,z in list(t.exterior.coords)[:3]]
vx=np.array([v[0] for v in vert])/FINE+EDGE; vz=np.array([v[1] for v in vert])/FINE+EDGE; vh=np.zeros(len(vert)); nx=vh.copy(); nz=vh.copy()
for f in(road,low,top):
    m=np.array([v[2] is f for v in vert]); vh[m]=sample(f,vx[m],vz[m]); s=smooth[id(f)]; nx[m]=(sample(s,vx[m]-8,vz[m])-sample(s,vx[m]+8,vz[m]))/(16/M); nz[m]=(sample(s,vx[m],vz[m]-8)-sample(s,vx[m],vz[m]+8))/(16/M)
area=lambda t:(vx[t[1]]-vx[t[0]])*(vz[t[2]]-vz[t[0]])-(vz[t[1]]-vz[t[0]])*(vx[t[2]]-vx[t[0]])
for k,l in enumerate(tris): # all wound the same way, seen from above
    a=np.array(l).reshape(-1,3) if l else np.zeros((0,3),int); s=np.array([area(t) for t in a]); a[s>0]=a[s>0][:,::-1]; tris[k]=a[np.abs(s)>.02]
print('vertices',len(vert),{n:len(t) for n,t in zip(NAMES,tris)}); assert len(vert)<65536 and up(vh.max())*32<65536
# --- curbs and walls: where two heights meet
def steps(g,lo,hi,least,STEP=STEP):
    out=[]
    for l in lines(g.intersection(CORE)):
        if l.is_empty: continue
        c=np.array(l.coords); p=[c[0]]
        for a,b in zip(c[:-1],c[1:]):
            ts=sorted({0.,1.}|{(k*STEP-a[q])/(b[q]-a[q]) for q in(0,1) if abs(b[q]-a[q])>1e-6 for k in range(int(min(a[q],b[q])//STEP),int(max(a[q],b[q])//STEP)+2) if 0<(k*STEP-a[q])/(b[q]-a[q])<1}); p+=[a+(b-a)*t for t in ts[1:]]
        p=np.array(p); h0=up(sample(lo,p[:,0],p[:,1])); h1=up(sample(hi,p[:,0],p[:,1])); run=[]
        for q,a,b in zip(p,h0,h1):
            if b-a>least: run+=[round(float(v),1) for v in(*q,a,b)]
            else:
                if len(run)>7: out.append(run)
                run=[]
        if len(run)>7: out.append(run)
    return out
curbs=sum([steps(p.exterior,road,ground_,.3) for p in polys(land) for ground_ in(np.where(isHigh,top,low),)],[])
walls=sum([steps(p.exterior.difference(land.boundary.buffer(2)).difference(CORE.exterior.buffer(1)),low,top,6) for p in polys(high)],[])
for p in polys(high): # a plain face all along the high ground, 3 cm behind its edge: walls only stand where it is high enough, and elsewhere there was a slit to see the sky through
    for l in steps(p.buffer(-.3).exterior,np.minimum(low,top),np.maximum(low,top),-30,FINE): curbs.append([v-(6 if i%4==2 else 0) for i,v in enumerate(l)])
print('curbs',len(curbs),'walls',[(len(w)//4,round((max(w[3::4])-min(w[2::4]))/M,1)) for w in walls])
# --- the grids of the driving model
def pack(h,x,z,G,step,steps=False):
    h=np.round(h/step).astype(int); base=int(h.flat[0]) if steps else 0
    if not steps: assert np.abs(h).max()<32767; return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=0,step=step,d=b64(h.astype('<i2')))
    d=np.zeros(h.shape,int); first=base
    d0=h[:,0]-np.r_[base,h[:-1,0]]; got=0; out=np.zeros(h.shape,np.int8); a0=0 # steeper than a step can say: caught up on the next points
    for j in range(h.shape[0]):
        a=a0
        for i in range(h.shape[1]): s=int(np.clip(h[j,i]-base-a,-127,127)); out[j,i]=s; a+=s; a0=a if i==0 else a0
    return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=round(base*step,2),step=step,steps=1,d=b64(out))
g0=EDGE-100; nx_,nz_=(W+200)//10+1,(H+200)//10+1; fx,fz=np.meshgrid(g0+10.*np.arange(nx_),g0+10.*np.arange(nz_)); fine=up(sample(gaussian_filter(ground,.35/Q),fx,fz))
grid=lambda G,m:np.meshgrid(-m+G*np.arange(int((WW+2*m)/G)+2.),-m+G*np.arange(int((WH+2*m)/G)+2.))
wx,wz=grid(160,4000); mx,my=back(wx,wz); soft=gaussian_filter(dem,5); ok=np.minimum.reduce([mx+990,990-mx,my+990,990-my]); k=np.clip(ok/120,0,1); FAR_=far(mx,my); gap=np.median((at(soft,mx,my)-FAR_)[ok>100]); wide=up(at(soft,mx,my)*k+(FAR_+gap)*(1-k))
Fx,Fz=grid(800,40000); far_=up(far(*back(Fx,Fz))+gap)
drive=unary_union([CORE.difference(land),blocks['forecourt'],blocks['refuge'],T([S.STATION]).intersection(land),side,T([S.SLABS[0],S.SLABS[1]])]); d_=np.where(contains_xy(drive,ux,uz),-distance_transform_edt(contains_xy(drive,ux,uz)),distance_transform_edt(~contains_xy(drive,ux,uz)))*Q*10; d_=d_+np.where(d_<0,2.5,-2.5)
edge_=np.clip(np.round(sample(d_,fx,fz)),-127,127).astype(np.int8)
print('gap to the coarse heights %.2f m, asphalt %.0f m2'%(gap,CORE.difference(land).area/M**2))
# --- the course
C=np.array(S.COURSE+S.COURSE[:1],float)+S.SHIFT; s=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; sp=CubicSpline(s,C,bc_type='periodic'); L=s[-1]; n=int(round(L/5))*5; w=sp(np.linspace(0,L,n,endpoint=False)); w=gaussian_filter1d(w,2.2,axis=0,mode='wrap'); L=np.hypot(*(np.roll(w,-1,0)-w).T).sum()
uw=U(w); room=np.array([land.distance(Point(*p)) for p in uw])/M; t=np.roll(w,-3,0)-np.roll(w,3,0); a=np.unwrap(np.arctan2(t[:,1],t[:,0])); r=1/np.maximum(1e-4,np.abs(np.gradient(gaussian_filter1d(np.r_[a,a+2*np.pi],2)))[10:-10]); hc=sample(road,uw[:,0],uw[:,1])
print('lap %.0f m, tightest %.1f m, nearest curb %.1f m at %s, %.2f m high'%(L,r.min(),room.min(),w[room.argmin()].round(),np.ptp(hc)))
# --- around the core: streets, buildings and trees of the map of today, without what was built or torn down since
d=json.load(open('map.json'))['elements']; nodes=[e for e in d if e['type']=='node']; ex,ey=transform('EPSG:4326',CRS,[e['lon'] for e in nodes],[e['lat'] for e in nodes]); N={e['id']:(a-X0,b-Y0) for e,a,b in zip(nodes,ex,ey)}
h_=json.load(open('heights.json')); ways=[(e,[N[q] for q in e['nodes'] if q in N]) for e in d if e['type']=='way']; r1=lambda c:[int(round(v)) for v in np.asarray(c,float)[:,:2].ravel()]
ROADS=dict(motorway=7,motorway_link=4,trunk=7,primary=9,secondary=6.5,tertiary=5.5,unclassified=4.5,residential=4.2,service=2.4); mid=Point(EDGE+W/2,EDGE+H/2); REACH=6200; lanes=[]; laneU=[]
for e,p in ways:
    tg=e.get('tags',{}); hw=tg.get('highway')
    if hw not in ROADS or len(p)<2 or tg.get('area')=='yes' or tg.get('tunnel') or tg.get('bridge') or tg.get('service') in('driveway','parking_aisle'): continue
    half=ROADS[hw]; l=LineString(U(p)).difference(CORE.buffer(-1)).intersection(mid.buffer(REACH))
    for q in lines(l):
        if q.length<80: continue
        q=q.simplify(4); lanes.append([0,int(round(half*M)),r1(q.coords)]); laneU.append(q.buffer(half*M))
laneU=unary_union(laneU)
for a,b,half in(((-175.5,-1.6+0),(-215,-15),4),): pass
SKIP={'w805151309','w71187499','w369610777'}; NEW=('2016','2017','2018','2019','202'); OWN={'w71848487':'cpa','w71838223':'hotel'}; B=[]; foot=[]; own={}
if TODAY: NEW=('none',)
for e,p in ways:
    tg=e.get('tags',{}); i='w'+str(e['id'])
    if 'building' not in tg or tg.get('building')=='no' or len(p)<4 or i in SKIP: continue
    g=Polygon(U(p)).buffer(0).simplify(3)
    if g.is_empty or g.distance(mid)>7000: continue
    foot.append(g)
    if tg.get('start_date','').startswith(NEW): foot.pop(); continue
    t_=h_.get(i) or (float(tg['building:levels'])*3.4 if tg.get('building:levels','').replace('.','').isdigit() else 5)
    for q in polys(g):
        if q.area<12*M*M: continue
        if i in OWN: own[OWN[i]]=[round(t_*10),r1(q.exterior.coords[:-1])]; continue
        if land.disjoint(q) and q.intersects(CORE): continue
        B.append([round(t_*10),{'garage':2,'garages':2,'industrial':3,'warehouse':3}.get(tg.get('building'),0),r1(q.exterior.coords[:-1])])
footU=unary_union(foot+[G_(move(S.STATION)),G_(Polygon([(-73,-76),(-49,-136),(8,-140),(50,-105),(75,-40),(30,-40),(-60,-25)]))])
paved=[]; water=[]
for e,p in ways:
    tg=e.get('tags',{})
    if len(p)>3 and (tg.get('amenity')=='parking'):
        for q in polys(Polygon(U(p)).buffer(0).difference(CORE).difference(footU.buffer(3))):
            if q.area>9000 and q.distance(mid)<5500: q=q.simplify(3); paved.append(['paved',[r1(q.exterior.coords[:-1])]+[r1(i.coords[:-1]) for i in q.interiors if Polygon(i).area>1200]])
can=np.load('canopy.npz')['h']; tall=lambda x,y:map_coordinates(can,[999.5-y,x+999.5],order=0,mode='constant')
G=100; m=5000; nx2,nz2=int((WW+2*m)/G),int((WH+2*m)/G); keep=unary_union([footU.buffer(20),laneU.buffer(8),CORE.buffer(10)]); a=np.zeros((nz2,nx2)); s_=np.zeros((nz2,nx2)); K=5
for q in range(K):
    for r_ in range(K): x,z=np.meshgrid(-m+(np.arange(nx2)+(r_+.5)/K)*G,-m+(np.arange(nz2)+(q+.5)/K)*G); v=tall(*back(x,z)); v=np.where(contains_xy(keep,x,z),0,v); a=np.maximum(a,v); s_+=(v>2.5)/K/K
lev=np.clip(np.round((a-3)/3)+1,1,9); code=np.where(s_<.12,0,lev+(s_>.55)*10).astype(int); trees=dict(x0=-m,z0=-m,G=G,nx=nx2,nz=nz2,d=''.join('0123456789abcdefghijk'[v] for v in code.ravel()))
# single trees in the core: the tops of the tree heights
sm=gaussian_filter(can,1.6); peak=(maximum_filter(sm,9)==sm)&(sm>2.5); j,i=np.where(peak); px,py=i-999.5,999.5-j; zu=U(np.c_[px,py]); keepIn=contains_xy(CORE.buffer(-20),zu[:,0],zu[:,1])&~contains_xy(unary_union([footU.buffer(12),CORE.difference(land).buffer(6),T([S.STATION,S.GARDEN and Polygon(S.GARDEN)])]),zu[:,0],zu[:,1]); own_trees=[[int(round(x)),int(round(z)),round(float(can[max(0,j_-2):j_+3,max(0,i_-2):i_+3].max())*10)] for (x,z),j_,i_,k in zip(zu,j,i,keepIn) if k]
for e,n,h in S.TREES:
 x,z=(int(round(float(v))) for v in U(np.array([(e,n)]))[0]); own_trees=[t for t in own_trees if (t[0]-x)**2+(t[1]-z)**2>71**2]+[[x,z,int(h*10)]]
if TODAY: q_=U(np.array([S.SHOW]))[0]; own_trees=[t for t in own_trees if np.hypot(t[0]-q_[0],t[1]-q_[1])>27*M] # the round lawn is free for the car show
if TODAY: q_=unary_union([LineString(U(np.array(p)+S.SHIFT)).buffer((w_/2+1.5)*M) for w_,p in S._walk]); own_trees=[t for t in own_trees if not contains_xy(q_,t[0],t[1])] # nor does one stand on the new walks
print('trees in the core',len(own_trees),'buildings',len(B),'own',list(own),'streets',len(lanes))
flat=lambda g:[r1(np.asarray(p.exterior.coords)[:-1]) for p in polys(g)]
core=dict(x=EDGE,z=EDGE,w=W,h=H,step=1/FINE,up=1/32,v=b64(np.c_[[v[0] for v in vert],[v[1] for v in vert],np.round(up(vh)*32)].astype('<u2')),n=b64(np.c_[np.clip(np.round(nx*127),-127,127),np.clip(np.round(nz*127),-127,127)].astype(np.int8)),
 parts={n_:b64(t_.astype('<u2')) for n_,t_ in zip(NAMES,tris)},curbs=curbs,walls=walls,trees=own_trees,beds=flat(bed),seats=[q for s in S.SEATS for q in flat(G_(move(s)))],broken=[[int(round(w_*M*10)),r1(U(np.array(p)+S.SHIFT))] for p,w_ in S.BROKEN],garden=r1(U(np.array(S.GARDEN)+S.SHIFT)),own=own,origin=[round(EDGE-WEST*M,1),round(EDGE+NORTH*M,1)],base=z0)
if TODAY: core.update(today=1,streets={k:r1(U(np.array(l)+S.SHIFT)) for k,l in S.STREETS.items()},walks=[[int(round(w_*10)),r1(U(np.array(p)+S.SHIFT))] for w_,p in S._walk if CORE.contains(LineString(U(np.array(p)+S.SHIFT)))])
out=dict(name='Michigan Central',desc=f'The Streets of Detroit drift course as it was from 2013 to 2015: around the garden in front of the abandoned train station, up 16th Street, around the tip of the island and down the ramp to Vernor. {L*3.28084:.0f} ft a lap, real size, every curb from a laser scan. The park was rebuilt later, so this course is gone.',
 stars=2,theme='ddc',real='US',rural=True,tags=['drift'],src='Curbs, islands and heights: USGS 3DEP lidar of 2017. Streets and buildings: OpenStreetMap contributors (ODbL). Heights of buildings: Overture Maps Foundation (ODbL). Trees: Meta and WRI canopy height (CC BY 4.0).',width=round(S.LANE*M),ww=WW,wh=WH,ctrl=[[round(float(a),1),round(float(b),1)] for a,b in uw[::5]],
 survey=dict(fine=pack(fine,g0,g0,10,.1,True),wide=pack(wide,-4000,-4000,160,.1),far=pack(far_,-40000,-40000,800,.5),edge=dict(x0=g0,z0=g0,G=10,nx=nx_,nz=nz_,d=b64(edge_))),
 circuit=dict(land=paved,lanes=lanes,buildings=B,stands=[],walls=[],trees=trees,core=core))
if TODAY: out.update(name='Michigan Central Today',desc=f'Around Roosevelt Park as it is since its rebuild: past the restored, floodlit train station, up 14th Street, from side to side along Michigan Avenue and down Vernor. {L*3.28084:.0f} ft a lap on the real streets. At night the station lights up in amber, violet and blue. The park, its paths and the car show on the lawn follow maps and photos of 2023 to 2025.')
json.dump(out,open(OUT,'w'),separators=(',',':'),ensure_ascii=False); import gzip; print(os.path.getsize(OUT),'bytes,',len(gzip.compress(open(OUT,'rb').read())),'zipped')
