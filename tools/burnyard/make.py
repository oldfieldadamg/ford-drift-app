# The Burn Yard -> app/data/tracks/survey-burnyard.json. Run in the folder that fetch.py filled: python3 make.py. pip install shapely scipy rasterio.
# Game units: 10.17 to a metre, x to the east, z to the south. The core, 227 x 208 m around the yard, is drawn from the shapes in shapes.py (world/build/burnyard.js); around it circuit.js draws land, streets and buildings of the map.
import json,base64,math,os,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt,gaussian_filter1d
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity,contains_xy,constrained_delaunay_triangles,set_precision,get_parts
from shapely.strtree import STRtree
from rasterio.warp import transform
import shapes as S
M=10.17; X0,Y0=409087.709,3774702.522; CRS='EPSG:26911'; OUT=__file__.rsplit('/tools/',1)[0]+'/app/data/tracks/survey-burnyard.json'
W,H=2560,2240; EDGE=640; WEST,NORTH=-48.,90. # the core in units (whole squares of 320, as circuit.js divides the ground), what is around it, its corner in metres
WW,WH=W+2*EDGE,H+2*EDGE; STEP=64; FINE=16
U=lambda q:np.c_[(np.asarray(q,float)[:,0]-WEST)*M+EDGE,(NORTH-np.asarray(q,float)[:,1])*M+EDGE]
back=lambda x,z:((x-EDGE)/M+WEST,NORTH-(z-EDGE)/M)
G_=lambda g:affinity.affine_transform(g,[M,0,0,-M,EDGE-WEST*M,EDGE+NORTH*M]) # metres to units
T=lambda g:G_(affinity.translate(unary_union(g) if isinstance(g,list) else g,*S.SHIFT)) # as traced to units
polys=lambda g:[p for p in get_parts(g) if p.geom_type=='Polygon' and p.area>0] if g.geom_type!='GeometryCollection' else [p for q in g.geoms for p in polys(q)]
lines=lambda g:[g] if g.geom_type in('LineString','LinearRing') else [l for q in getattr(g,'geoms',[]) for l in lines(q)]
CORE=box(EDGE,EDGE,EDGE+W,EDGE+H); b64=lambda a:base64.b64encode(a.tobytes()).decode(); r1=lambda c:[int(round(v)) for v in np.asarray(c,float)[:,:2].ravel()]
# --- heights: the laser scan without what stands on the lot, then beds and strips raised by their curbs
D=np.load('dem.npz'); dem=D['h']; dem=dem[tuple(distance_transform_edt(np.isnan(dem),return_distances=False,return_indices=True))] if np.isnan(dem).any() else dem
at=lambda a,x,y,o=1:map_coordinates(a,[float(D['y'])-y,x-float(D['x'])],order=o,mode='nearest')
F=np.load('far.npz')
def far(x,y):
    lo,la=transform(CRS,'EPSG:4326',(np.ravel(x)+X0),(np.ravel(y)+Y0)); lo,la=np.array(lo),np.array(la); n=float(F['n']); px=(lo+180)/360*n-F['x0']-.5; py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-F['y0']-.5
    return map_coordinates(F['h'],[py,px],order=1,mode='nearest').reshape(np.shape(x))
beds,strips,road,plaza,north=T(S.BEDS),T(S.STRIPS),T(S.ROAD),T(S.PLAZA),T(S.NORTH)
Q=.5; x_=np.arange(WEST-14,WEST+W/M+14,Q); y_=np.arange(NORTH+14,NORTH-H/M-14,-Q); gx,gy=np.meshgrid(x_,y_); raw=at(dem,gx,gy,3); ux,uz=(gx-WEST)*M+EDGE,(NORTH-gy)*M+EDGE
wide_=gaussian_filter(raw,6/Q); ok=(np.abs(raw-wide_)<.16)&~contains_xy(unary_union([beds,strips]).buffer(.8*M),ux,uz)&(gx>WEST+2)
ground=np.full(raw.shape,np.nan)
for s in(1.6,3,8,25,60): w=gaussian_filter(ok.astype(float),s/Q); v=gaussian_filter(np.where(ok,raw,0),s/Q); m=np.isnan(ground)&(w>(.35 if s==1.6 else .02)); ground[m]=v[m]/w[m]
k=np.clip((gx-WEST)/6,0,1); ground=ground*k+raw*(1-k); ground=gaussian_filter(ground,.8/Q)
BED,STRIP=.42,.14
isBed,isStrip=contains_xy(beds,ux,uz),contains_xy(strips,ux,uz); mound=np.clip(distance_transform_edt(isBed)*Q/4,0,1)*.22
low=ground; bed=ground+BED+mound; strip=ground+STRIP; full=np.where(isBed,bed,np.where(isStrip,strip,ground))
sample=lambda f,x,z:map_coordinates(f,[(y_[0]-back(x,z)[1])/Q,(back(x,z)[0]-x_[0])/Q],order=1,mode='nearest')
z0=float(ground.min())//1; up=lambda h:(h-z0)*M
print('heights: %.2f to %.2f m, base %.0f'%(ground.min(),ground.max(),z0),'laser points left out %.0f %%'%(100*(1-ok.mean())))
# --- the surfaces, cut into squares of 6.3 m so that they follow the ground
rimB=beds.boundary.buffer(1.7,join_style=2).intersection(beds); rimS=strips.boundary.buffer(1.5,join_style=2).intersection(strips)
rest=CORE; kinds=[]
for name,g,f in(('curb',rimB,bed),('curb',rimS,strip),('soil',beds,bed),('grass',strips,strip),('black',T([S.BLACK,S.SOUTH_WAY]),low),('slab',T(S.SLABS),low),('yard',T(S.INSIDE),low),('pave',unary_union([plaza,north]).difference(road),low),('road',road,low),('pad',T(S.SKID),low),('lot',CORE,low)):
    kinds.append((name,rest.intersection(g),f)); rest=rest.difference(g)
NAMES=['lot','yard','black','slab','pave','road','pad','curb','soil','grass']
V={};vert=[];tris=[[] for _ in NAMES]; smooth={id(f):gaussian_filter(f,1.2/Q) for f in(low,)}
def vertex(x,z,f):
    k=(int(round(x*FINE)),int(round(z*FINE)),id(f))
    if k not in V: V[k]=len(vert); vert.append((k[0]-EDGE*FINE,k[1]-EDGE*FINE,f))
    return V[k]
for name,g,f in kinds:
    parts=polys(set_precision(g,1/FINE)); tree=STRtree(parts) if parts else None
    if not parts: continue
    out=tris[NAMES.index(name)]
    for i in range(W//STEP):
        for j in range(H//STEP):
            c=box(EDGE+i*STEP,EDGE+j*STEP,EDGE+(i+1)*STEP,EDGE+(j+1)*STEP)
            for q in tree.query(c,predicate='intersects'):
                for p in polys(set_precision(parts[q].intersection(c),1/FINE)):
                    if p.area<.3: continue
                    if p.equals(c): a=[vertex(x,z,f) for x,z in list(c.exterior.coords)[:4]]; out+=[a[0],a[1],a[2],a[0],a[2],a[3]]; continue
                    for t in get_parts(constrained_delaunay_triangles(p)):
                        if t.area>.02: out+=[vertex(x,z,f) for x,z in list(t.exterior.coords)[:3]]
vx=np.array([v[0] for v in vert])/FINE+EDGE; vz=np.array([v[1] for v in vert])/FINE+EDGE; vh=np.zeros(len(vert)); s=smooth[id(low)]
nx=(sample(s,vx-8,vz)-sample(s,vx+8,vz))/(16/M); nz=(sample(s,vx,vz-8)-sample(s,vx,vz+8))/(16/M)
raised={id(bed):BED,id(strip):STRIP}
for f in(low,bed,strip): m=np.array([v[2] is f for v in vert]); vh[m]=sample(low,vx[m],vz[m])+raised.get(id(f),0)
for i in np.where([v[2] is bed for v in vert])[0]: vh[i]+=min(1,max(0,-(beds.exterior.distance(Point(vx[i],vz[i])) if beds.geom_type=='Polygon' else -min(p.exterior.distance(Point(vx[i],vz[i])) for p in polys(beds))))/M/4)*.22
area=lambda t:(vx[t[1]]-vx[t[0]])*(vz[t[2]]-vz[t[0]])-(vz[t[1]]-vz[t[0]])*(vx[t[2]]-vx[t[0]])
for k,l in enumerate(tris): a=np.array(l).reshape(-1,3) if l else np.zeros((0,3),int); s=np.array([area(t) for t in a]); a[s>0]=a[s>0][:,::-1]; tris[k]=a[np.abs(s)>.02]
print('vertices',len(vert),{n:len(t) for n,t in zip(NAMES,tris)}); assert len(vert)<65536 and up(vh.max())*32<65536
# --- curbs: [x, z, foot, top] along every edge of beds and strips, foot and top in units
def curb(g,rise,STEP=STEP):
    out=[]
    for p in polys(g):
        for l in lines(p.exterior.intersection(CORE)):
            c=np.array(l.coords); q=[c[0]]
            for a,b in zip(c[:-1],c[1:]): ts=sorted({0.,1.}|{(k*STEP-a[d])/(b[d]-a[d]) for d in(0,1) if abs(b[d]-a[d])>1e-6 for k in range(int(min(a[d],b[d])//STEP),int(max(a[d],b[d])//STEP)+2) if 0<(k*STEP-a[d])/(b[d]-a[d])<1}); q+=[a+(b-a)*t for t in ts[1:]]
            q=np.array(q); h=up(sample(low,q[:,0],q[:,1])); out.append([round(float(v),1) for e,a in zip(q,h) for v in(*e,a,a+rise*M)])
    return out
curbs=curb(beds,BED)+curb(strips,STRIP)
# --- the grids of the driving model
def pack(h,x,z,G,step,steps=False):
    h=np.round(h/step).astype(int); base=int(h.flat[0]) if steps else 0
    if not steps: assert np.abs(h).max()<32767; return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=0,step=step,d=b64(h.astype('<i2')))
    out=np.zeros(h.shape,np.int8); a0=0 # steeper than a step can say: caught up on the next points
    for j in range(h.shape[0]):
        a=a0
        for i in range(h.shape[1]): s=int(np.clip(h[j,i]-base-a,-127,127)); out[j,i]=s; a+=s; a0=a if i==0 else a0
    return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=round(base*step,2),step=step,steps=1,d=b64(out))
g0=EDGE-100; nx_,nz_=(W+200)//10+1,(H+200)//10+1; fx,fz=np.meshgrid(g0+10.*np.arange(nx_),g0+10.*np.arange(nz_)); fine=up(sample(gaussian_filter(full,.3/Q),fx,fz))
grid=lambda G,m:np.meshgrid(-m+G*np.arange(int((WW+2*m)/G)+2.),-m+G*np.arange(int((WH+2*m)/G)+2.))
wx,wz=grid(80,4000); mx,my=back(wx,wz); soft=gaussian_filter(dem,3); ok=np.minimum.reduce([mx+990,990-mx,my+990,990-my]); k=np.clip(ok/120,0,1); FAR_=far(mx,my); gap=np.median((at(soft,mx,my)-FAR_)[ok>100]); wide=up(at(soft,mx,my)*k+(FAR_+gap)*(1-k))
Fx,Fz=grid(800,40000); far_=up(far(*back(Fx,Fz))+gap)
drive=CORE.buffer(400).difference(unary_union([beds,strips])); on=contains_xy(drive,ux,uz); d_=np.where(on,-distance_transform_edt(on),distance_transform_edt(~on))*Q*M; edge_=np.clip(np.round(sample(d_,fx,fz)),-127,127).astype(np.int8)
print('gap to the coarse heights %.2f m'%gap)
# --- the lap around the trailer
C=np.array(S.COURSE+S.COURSE[:1],float)+S.SHIFT; C=C[::-1] if Polygon(C).exterior.is_ccw is False else C; s=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))]; L=s[-1]; n=int(round(L/5))*20; q=np.linspace(0,L,n,endpoint=False); w=np.c_[np.interp(q,s,C[:,0]),np.interp(q,s,C[:,1])]; w=gaussian_filter1d(w,1.4*n/L,axis=0,mode='wrap'); w=np.roll(w,-int(np.argmax(w[:,0]+.45*w[:,1])),0); L=np.hypot(*(np.roll(w,-1,0)-w).T).sum()
uw=U(w); t=np.roll(w,-3,0)-np.roll(w,3,0); a=np.unwrap(np.arctan2(t[:,1],t[:,0])); r=L/n/np.maximum(1e-4,np.abs(np.gradient(gaussian_filter1d(np.r_[a,a+2*np.pi],6)))[20:-20]); hc=sample(low,uw[:,0],uw[:,1])
print('lap %.0f m, tightest %.1f m, %.2f m high'%(L,r.min(),np.ptp(hc)))
# --- around the core: streets, buildings, the speedway and trees
d=json.load(open('map.json'))['elements']; nodes=[e for e in d if e['type']=='node']; ex,ey=transform('EPSG:4326',CRS,[e['lon'] for e in nodes],[e['lat'] for e in nodes]); N={e['id']:(a-X0,b-Y0) for e,a,b in zip(nodes,ex,ey)}
h_=json.load(open('heights.json')); ways=[(e,[N[q] for q in e['nodes'] if q in N]) for e in d if e['type']=='way']; by={e['id']:p for e,p in ways}
ROADS=dict(motorway=7,motorway_link=4,trunk=7,primary=9,secondary=6.5,tertiary=5.5,unclassified=4.5,residential=4.2,service=2.6); mid=Point(EDGE+W/2,EDGE+H/2); REACH=6200; lanes=[]; laneU=[]
oval=Polygon(U(by[31969071])).buffer(7.5*M); inner=Polygon(U(by[34393094])).buffer(4.5*M)
lots=[Polygon(U(by[i])).buffer(0) for i in(34393192,40491192)]; lot=unary_union(lots+[oval.buffer(6*M)]).buffer(0)
for e,p in ways:
    tg=e.get('tags',{}); hw=tg.get('highway')
    if hw not in ROADS or len(p)<2 or tg.get('area')=='yes' or tg.get('tunnel') or tg.get('bridge') or tg.get('service') in('driveway','parking_aisle') : continue
    l=LineString(U(p)).difference(CORE.buffer(-1)).difference(lot).intersection(mid.buffer(REACH))
    for q in lines(l):
        if q.length<80: continue
        q=q.simplify(4); lanes.append([0,int(round(ROADS[hw]*M)),r1(q.coords)]); laneU.append(q.buffer(ROADS[hw]*M))
for l in lines(LineString([((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(U(np.array(S.ROAD_W)+S.SHIFT),U(np.array(S.ROAD_E)+S.SHIFT))]).difference(CORE.buffer(-1))): lanes.append([0,int(8*M),r1(l.coords)]); laneU.append(l.buffer(8*M))
for i in(584487677,584487678): # the drag strip south of the lots, 18 m wide
    for l in lines(LineString(U(by[i])).difference(CORE)): lanes.append([0,int(9*M),r1(l.coords)]); laneU.append(l.buffer(9*M))
laneU=unary_union(laneU); office=T(S.P(S.OFFICE)); B=[]; foot=[office]
for e,p in ways:
    tg=e.get('tags',{}); i='w'+str(e['id'])
    if 'building' not in tg or tg.get('building')=='no' or len(p)<4: continue
    g=Polygon(U(p)).buffer(0).simplify(3)
    if g.is_empty or g.distance(mid)>7000: continue
    foot.append(g); t_=h_.get(i) or (float(tg['building:levels'])*3.4 if tg.get('building:levels','').replace('.','').isdigit() else 6)
    for q in polys(g):
        if q.area>=12*M*M and not q.intersects(CORE): B.append([round(t_*10),{'garage':2,'garages':2,'industrial':3,'warehouse':3}.get(tg.get('building'),3 if q.area>900*M*M else 0),r1(q.exterior.coords[:-1])])
footU=unary_union(foot); paved=[]
for i,k,w_ in((31969071,8.5,1),(34393094,5,1)): lanes.append([w_,int(k*M),r1(LineString(U(by[i])).simplify(1.5).coords)]) # the half mile and the third of a mile inside it
grass=unary_union([oval.buffer(-24*M).difference(inner)]) # between the half mile and the inner oval
def pave(g):
    for q in polys(g.difference(CORE).difference(unary_union([f for f in foot[1:] if f.distance(mid)<4000] or [Point(0,0)]).buffer(3))):
        if q.area>9000: q=q.simplify(3); paved.append(['paved',[r1(q.exterior.coords[:-1])]+[r1(i.coords[:-1]) for i in q.interiors if Polygon(i).area>1200]])
pave(lot.difference(grass))
for e,p in ways:
    if len(p)>3 and e.get('tags',{}).get('amenity')=='parking' and e['id'] not in(34393192,40491192):
        g=Polygon(U(p)).buffer(0)
        if g.distance(mid)<5500: pave(g.difference(lot))
WALLS=[[0,r1(l.simplify(2).coords)] for l in lines(oval.buffer(1.4*M).exterior.difference(CORE.buffer(2)))] # the outer wall of the speedway, with its fence
can=np.load('canopy.npz')['h']; tall=lambda x,y:map_coordinates(can,[999.5-y,x+999.5],order=0,mode='constant')
G=100; m=5000; nx2,nz2=int((WW+2*m)/G),int((WH+2*m)/G); keep=unary_union([footU.buffer(20),laneU.buffer(8),CORE.buffer(10),lot]); a=np.zeros((nz2,nx2)); s_=np.zeros((nz2,nx2)); K=5
for q in range(K):
    for r_ in range(K): x,z=np.meshgrid(-m+(np.arange(nx2)+(r_+.5)/K)*G,-m+(np.arange(nz2)+(q+.5)/K)*G); v=tall(*back(x,z)); v=np.where(contains_xy(keep,x,z),0,v); a=np.maximum(a,v); s_+=(v>2.5)/K/K
lev=np.clip(np.round((a-3)/3)+1,1,9); code=np.where(s_<.12,0,lev+(s_>.55)*10).astype(int); trees=dict(x0=-m,z0=-m,G=G,nx=nx2,nz=nz2,d=''.join('0123456789abcdefghijk'[v] for v in code.ravel()))
P=lambda x,y:[round(float(v),1) for v in U(np.array([(x,y)])+S.SHIFT)[0]]; L_=lambda l:[v for p in l for v in P(*p)]
print('buildings',len(B),'streets',len(lanes),'paved',len(paved),'wall',[len(w[1])//2 for w in WALLS])
core=dict(yard=1,skyline=dict(top=.140,low=-.004,d=base64.b64encode(open('skyline.webp','rb').read()).decode()),x=EDGE,z=EDGE,w=W,h=H,step=1/FINE,up=1/32,v=b64(np.c_[[v[0] for v in vert],[v[1] for v in vert],np.round(up(vh)*32)].astype('<u2')),n=b64(np.c_[np.clip(np.round(nx*127),-127,127),np.clip(np.round(nz*127),-127,127)].astype(np.int8)),
 parts={n_:b64(t_.astype('<u2')) for n_,t_ in zip(NAMES,tris)},curbs=curbs,origin=[round(EDGE-WEST*M,1),round(EDGE+NORTH*M,1)],base=z0,
 containers=[[*P(x,y),round(math.radians(a),4),f,l,k] for x,y,a,f,l,k in S.CONTAINERS],rail=[L_(r) for r in S.RAIL],pad=[L_(r) for r in S.PAD_WALL],trailer=[*P(*S.TRAILER[:2]),round(math.radians(S.TRAILER[2]),4)],motorhomes=[[*P(x,y),round(math.radians(a),4),k] for x,y,a,k in S.MOTORHOMES],
 bleachers=[P(*a)+P(*b) for a,b in S.BLEACHERS],palms=[P(*p) for p in S.PALMS],trees=[[*P(x,y),h] for x,y,h in S.TREES],shrubs=[[*P(x,y),h] for x,y,h in S.SHRUBS],office=L_(S.OFFICE),lawn=[r1(p.exterior.simplify(4).coords[:-1]) for p in polys(oval.buffer(-(7.5+9)*M).difference(inner.buffer(1.5*M))) if p.area>5e4],black=r1(polys(T(S.BLACK))[0].exterior.coords[:-1]),plaza=[r1(p.exterior.coords[:-1]) for p in polys(plaza)])
out=dict(name='Burn Yard',desc=f'The tire-smoke yard of 2019 and 2020 beside Irwindale Speedway, California: a paved lot closed in by shipping containers, painted barriers and old motorhomes, with a flatbed trailer to drift around and under. {L*3.28084:.0f} ft a lap around the trailer, real size. The gates are open: the skid pad and the parking lots are yours too.',
 stars=2,theme='ddc',real='US',rural=True,tags=['drift'],src='Heights: USGS 3DEP lidar of 2023. Streets and buildings: OpenStreetMap contributors (ODbL). Heights of buildings: Overture Maps Foundation (ODbL). Trees: Meta and WRI canopy height (CC BY 4.0). The yard: traced on aerial pictures.',width=round(S.LANE*M),ww=WW,wh=WH,ctrl=[[round(float(a),1),round(float(b),1)] for a,b in uw[::4]],
 survey=dict(fine=pack(fine,g0,g0,10,.1,True),wide=pack(wide,-4000,-4000,80,.1),far=pack(far_,-40000,-40000,800,.5),edge=dict(x0=g0,z0=g0,G=10,nx=nx_,nz=nz_,d=b64(edge_))),
 circuit=dict(land=paved,lanes=lanes,buildings=B,stands=[],walls=WALLS,trees=trees,core=core))
json.dump(out,open(OUT,'w'),separators=(',',':'),ensure_ascii=False); import gzip; print(os.path.getsize(OUT),'bytes,',len(gzip.compress(open(OUT,'rb').read())),'zipped')
