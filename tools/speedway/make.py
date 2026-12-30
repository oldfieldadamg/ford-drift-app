# Irwindale Speedway -> app/data/tracks/survey-irwindale.json. Run in the folder that tools/burnyard/fetch.py and scan.py filled: python3 make.py. pip install shapely scipy rasterio pillow.
# Game units: 10.17 to a metre, x to the east, z to the south. The core, 378 x 315 m with both ovals, is drawn from the shapes in shapes.py (world/build/speedway.js); around it circuit.js draws land, streets and buildings of the map. docs/irwindale.md
import base64,gzip,io,json,math,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates,distance_transform_edt,binary_opening,binary_dilation,binary_fill_holes,label
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity,contains_xy,constrained_delaunay_triangles,set_precision,get_parts
from shapely.strtree import STRtree
from rasterio.features import shapes as outline
from rasterio.transform import from_origin
from rasterio.warp import transform
import shapes as S
M=10.17; X0,Y0=409087.709,3774702.522; CRS='EPSG:26911'; ROOT=__file__.rsplit('/tools/',1)[0]+'/app/data/tracks/'; OUT=ROOT+'survey-irwindale.json'
W,H=3840,3200; EDGE=640; WEST,NORTH=-402.,180. # the core in units (whole squares of 320, as circuit.js divides the ground), what is around it, its corner in metres
WW,WH=W+2*EDGE,H+2*EDGE; CELL,STEP=64,32; FINE=16
U=lambda q:np.c_[(np.asarray(q,float)[:,0]-WEST)*M+EDGE,(NORTH-np.asarray(q,float)[:,1])*M+EDGE]
back=lambda x,z:((x-EDGE)/M+WEST,NORTH-(z-EDGE)/M)
T=lambda g:affinity.affine_transform(unary_union(g) if isinstance(g,list) else g,[M,0,0,-M,EDGE-WEST*M,EDGE+NORTH*M]) # metres to units
polys=lambda g:[p for p in get_parts(g) if p.geom_type=='Polygon' and p.area>0] if g.geom_type!='GeometryCollection' else [p for q in g.geoms for p in polys(q)]
lines=lambda g:[g] if g.geom_type in('LineString','LinearRing') else [l for q in getattr(g,'geoms',[]) for l in lines(q)]
CORE=box(EDGE,EDGE,EDGE+W,EDGE+H); b64=lambda a:base64.b64encode(a.tobytes()).decode(); r1=lambda c:[int(round(v)) for v in np.asarray(c,float)[:,:2].ravel()]
P=lambda x,y:[round(float(v),1) for v in U([(x,y)])[0]]; L_=lambda l:[v for p in l for v in P(*p)]
# --- the scan: walls to where they stand, grass where it is bright
R=np.load('scan.npz'); box_=R['box']; X_0,X_1,Y_0,Y_1,g_=box_; high=R['top']-R['ground']; pick=lambda a,x,y,o=1:map_coordinates(a,[(Y_1-y)/g_-.5,(x-X_0)/g_-.5],order=o,mode='nearest')
low_=np.where((high>.45)&(high<2.6),1.,0.); WALLS={k:S.snap(getattr(S,k),low_,box_) for k in('OUTER','WEST','INNER_W','INNER_E')}
def even(g,s=3.0): # a mown edge is a curve, not the corners of the scan's squares
    l=g.exterior; n=int(l.length); q=np.array([l.interpolate(k*l.length/n).coords[0] for k in range(n)]); return Polygon(gaussian_filter1d(q,s,axis=0,mode='wrap')).buffer(0).simplify(.06)
light=gaussian_filter(R['light'],1.2); lab,_=label(binary_opening(light>47500,iterations=2)); grass=[]
for x,y in S.GRASS_AT:
    m=binary_fill_holes(lab==lab[int((Y_1-y)/g_),int((x-X_0)/g_)]); g=max((Polygon(q['coordinates'][0]) for q,v in outline(m.astype('u1'),transform=from_origin(X_0,Y_1,g_,g_)) if v==1),key=lambda q:q.area); grass.append(even(g.buffer(-.5).buffer(1.2).buffer(-.7))); print('grass %.0f m2'%grass[-1].area,len(grass[-1].exterior.coords),'corners')
WHITE={}; ridge=gaussian_filter(R['light'],.7); ridge=np.maximum(0,ridge-gaussian_filter(R['light'],3))
for k in('WHITE_OUT','WHITE_IN'): p=getattr(S,k); q=S.snap(p[-2:]+p+p[:2],ridge,box_,reach=1.6,smooth=6,rounds=2); d=np.hypot(*(q-np.asarray(p[0],float)).T); n=len(q); a=int(np.argmin(np.where(np.arange(n)<n//2,d,9e9))); b=int(np.argmin(np.where(np.arange(n)>=n//2,d,9e9))); WHITE[k]=q[a:b+1]; print(k,len(WHITE[k]),'m')
# --- heights: the 1 m laser grid without what stands on it
D=np.load('dem.npz'); dem=D['h']; dem=dem[tuple(distance_transform_edt(np.isnan(dem),return_distances=False,return_indices=True))] if np.isnan(dem).any() else dem
at=lambda a,x,y,o=1:map_coordinates(a,[float(D['y'])-y,x-float(D['x'])],order=o,mode='nearest')
F=np.load('far.npz')
def far(x,y):
    lo,la=transform(CRS,'EPSG:4326',(np.ravel(x)+X0),(np.ravel(y)+Y0)); lo,la=np.array(lo),np.array(la); n=float(F['n']); px=(lo+180)/360*n-F['x0']-.5; py=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-F['y0']-.5
    return map_coordinates(F['h'],[py,px],order=1,mode='nearest').reshape(np.shape(x))
Q=.5; x_=np.arange(WEST-14,WEST+W/M+14,Q); y_=np.arange(NORTH+14,NORTH-H/M-14,-Q); gx,gy=np.meshgrid(x_,y_); raw=pick(gaussian_filter(R['ground'],.8),gx,gy); ux,uz=(gx-WEST)*M+EDGE,(NORTH-gy)*M+EDGE
wall_=unary_union([LineString(w) for w in WALLS.values()]); oval=Polygon(np.r_[WALLS['OUTER'],WALLS['WEST']]).buffer(0); inside=contains_xy(oval,gx,gy)
wide_=gaussian_filter(raw,3/Q); ok=(np.abs(raw-wide_)<np.where(inside,.35,.9))&~contains_xy(wall_.buffer(.7),gx,gy) # the foot of a wall is no hump in the road
house=unary_union([affinity.translate(affinity.rotate(box(-l/2,-w/2,l/2,w/2),t,origin=(0,0)),e,n) for e,n,l,w,t,*_ in S.HOUSES+[S.BLEACHER]]); s_a,s_b=np.array(S.STAND['a']),np.array(S.STAND['b']); u_=(s_b-s_a)/np.hypot(*(s_b-s_a)); n_=np.array([-u_[1],u_[0]]); stand=Polygon([s_a,s_b,s_b+n_*S.STAND['back'],s_a+n_*S.STAND['back']]); ok&=~contains_xy(unary_union([house,stand]).buffer(1),gx,gy)
ground=np.full(raw.shape,np.nan)
for s in(1.2,2.5,8,25): w=gaussian_filter(ok.astype(float),s/Q); v=gaussian_filter(np.where(ok,raw,0),s/Q); m=np.isnan(ground)&(w>(.35 if s==1.2 else .03)); ground[m]=v[m]/w[m]
ground=gaussian_filter(ground,.5/Q); dem_=at(dem,gx,gy); k=np.clip(np.minimum.reduce([gx-WEST,WEST+W/M-gx,NORTH-gy,gy-NORTH+H/M])/6,0,1); ground=ground*k+(dem_+np.median((ground-dem_)[k==1]))*(1-k)
sample=lambda f,x,z:map_coordinates(f,[(y_[0]-back(x,z)[1])/Q,(back(x,z)[0]-x_[0])/Q],order=1,mode='nearest')
z0=float(ground.min())//1; up=lambda h:(h-z0)*M
print('heights: %.2f to %.2f m, base %.0f'%(ground.min(),ground.max(),z0),'points left out %.0f %%'%(100*(1-ok.mean())))
# --- the surfaces, cut into squares of 6.3 m, on the ovals 3.1 m, so that they follow the ground
whiteO,whiteI=Polygon(WHITE['WHITE_OUT']),Polygon(WHITE['WHITE_IN']); inner=Polygon(np.r_[WALLS['INNER_W'],WALLS['INNER_E']]).buffer(0)
pale=unary_union([LineString(l).buffer(1.3) for l in S.PALE]); sand=unary_union([Polygon(p).buffer(0) for p in S.SAND]); conc=unary_union([Polygon(p).buffer(0) for p in S.CONCRETE]).difference(oval)
rest=CORE; kinds=[]
for name,g in(('grass',unary_union(grass)),('slab',Polygon(S.SLAB)),('inner',whiteI),('apron',whiteO.difference(inner)),('oval',oval),('concrete',unary_union([conc,pale])),('sand',sand),('lot',None)):
    g=CORE if g is None else T(g); kinds.append((name,rest.intersection(g))); rest=rest.difference(g)
NAMES=[k for k,_ in kinds]; V={}; vert=[]; tris=[[] for _ in NAMES]
def vertex(x,z):
    k=(int(round(x*FINE)),int(round(z*FINE)))
    if k not in V: V[k]=len(vert); vert.append((k[0]-EDGE*FINE,k[1]-EDGE*FINE))
    return V[k]
race=T(oval).buffer(30); nI,nJ=W//CELL,H//CELL; tile=lambda i,j:box(EDGE+i*CELL,EDGE+j*CELL,EDGE+(i+1)*CELL,EDGE+(j+1)*CELL)
cut=unary_union([g.boundary for _,g in kinds]); fine_=np.array([[tile(i,j).intersects(race) or tile(i,j).intersects(cut) for j in range(nJ)] for i in range(nI)]); isFine=lambda i,j:int(0<=i<nI and 0<=j<nJ and fine_[i,j])
for name,g in kinds:
    parts=polys(set_precision(g,1/FINE)); out=tris[NAMES.index(name)]
    if not parts: continue
    tree=STRtree(parts)
    for i in range(nI):
        for j in range(nJ):
            c=tile(i,j); hit=tree.query(c,predicate='intersects')
            if not len(hit): continue
            if not fine_[i,j]: # a whole square, with a corner more on each side that meets smaller ones
                if not any(parts[q].contains(c.buffer(-1)) for q in hit): continue
                x,z=EDGE+i*CELL,EDGE+j*CELL; h=CELL/2; ring=[(x,z)]+[(x+h,z)]*isFine(i,j-1)+[(x+CELL,z)]+[(x+CELL,z+h)]*isFine(i+1,j)+[(x+CELL,z+CELL)]+[(x+h,z+CELL)]*isFine(i,j+1)+[(x,z+CELL)]+[(x,z+h)]*isFine(i-1,j)
                if len(ring)==4: a=[vertex(*p) for p in ring]; out+=[a[0],a[1],a[2],a[0],a[2],a[3]]
                else: m=vertex(x+h,z+h); a=[vertex(*p) for p in ring]; out+=[v for q in range(len(a)) for v in(a[q],a[(q+1)%len(a)],m)]
                continue
            for a in(0,1):
                for b in(0,1):
                    s=box(EDGE+i*CELL+a*STEP,EDGE+j*CELL+b*STEP,EDGE+i*CELL+(a+1)*STEP,EDGE+j*CELL+(b+1)*STEP)
                    for q in hit:
                        for p in polys(set_precision(parts[q].intersection(s),1/FINE)):
                            if p.area<.3: continue
                            if p.equals(s): c4=[vertex(x,z) for x,z in list(s.exterior.coords)[:4]]; out+=[c4[0],c4[1],c4[2],c4[0],c4[2],c4[3]] if (i+a+j+b)%2 else [c4[1],c4[2],c4[3],c4[1],c4[3],c4[0]]; continue
                            for t in get_parts(constrained_delaunay_triangles(p)):
                                if t.area>.02: out+=[vertex(x,z) for x,z in list(t.exterior.coords)[:3]]
vx=np.array([v[0] for v in vert])/FINE+EDGE; vz=np.array([v[1] for v in vert])/FINE+EDGE; vh=sample(ground,vx,vz); s=gaussian_filter(ground,1.2/Q)
nx=(sample(s,vx-8,vz)-sample(s,vx+8,vz))/(16/M); nz=(sample(s,vx,vz-8)-sample(s,vx,vz+8))/(16/M); l=np.sqrt(nx**2+nz**2+1); nx,nz=nx/l,nz/l
for k,l in enumerate(tris): a=np.array(l).reshape(-1,3) if l else np.zeros((0,3),int); s=(vx[a[:,1]]-vx[a[:,0]])*(vz[a[:,2]]-vz[a[:,0]])-(vz[a[:,1]]-vz[a[:,0]])*(vx[a[:,2]]-vx[a[:,0]]); a[s>0]=a[s>0][:,::-1]; tris[k]=a[np.abs(s)>.02]
print('vertices',len(vert),{n:len(t) for n,t in zip(NAMES,tris)}); assert len(vert)<65536 and up(vh.max())*32<65536
# --- the rubber, as dark as the laser saw it: 4 units a point
rx,rz=np.meshgrid(EDGE+4*(np.arange(W//4)+.5),EDGE+4*(np.arange(H//4)+.5)); mx,my=back(rx,rz); lt=np.where(binary_dilation(high>.35,iterations=1),np.nan,R['light']); miss=np.isnan(lt); lt=lt[tuple(distance_transform_edt(miss,return_distances=False,return_indices=True))]; lt=gaussian_filter(np.minimum(lt,41000),1.1)
dark=np.clip((40300-pick(lt,mx,my))/14500,0,1); road=contains_xy(unary_union([oval.difference(unary_union(grass)),Polygon(S.SLAB)]).buffer(.4),mx,my); dark=np.where(road,dark,dark*.35*(~contains_xy(sand,mx,my))); im=io.BytesIO(); Image.fromarray((dark*255).astype('u1')).save(im,'WEBP',quality=62,method=6); print('rubber',len(im.getvalue()),'bytes, on the road %.2f on average'%dark[road].mean())
# --- the grids of the driving model
def pack(h,x,z,G,step,steps=False):
    h=np.round(h/step).astype(int); base=int(h.flat[0]) if steps else 0
    if not steps: assert np.abs(h).max()<32767; return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=0,step=step,d=b64(h.astype('<i2')))
    out=np.zeros(h.shape,np.int8); a0=0 # steeper than a step can say: caught up on the next points
    for j in range(h.shape[0]):
        a=a0
        for i in range(h.shape[1]): s=int(np.clip(h[j,i]-base-a,-127,127)); out[j,i]=s; a+=s; a0=a if i==0 else a0
    return dict(x0=x,z0=z,G=G,nx=h.shape[1],nz=h.shape[0],base=round(base*step,2),step=step,steps=1,d=b64(out))
g0=EDGE-100; nx_,nz_=(W+200)//10+1,(H+200)//10+1; fx,fz=np.meshgrid(g0+10.*np.arange(nx_),g0+10.*np.arange(nz_)); fine=up(sample(gaussian_filter(ground,.3/Q),fx,fz))
grid=lambda G,m:np.meshgrid(-m+G*np.arange(int((WW+2*m)/G)+2.),-m+G*np.arange(int((WH+2*m)/G)+2.))
wx,wz=grid(80,4000); mx,my=back(wx,wz); soft=gaussian_filter(dem,3); e=np.minimum.reduce([mx+990,990-mx,my+990,990-my]); k=np.clip(e/120,0,1); FAR_=far(mx,my); gap=np.median((at(soft,mx,my)-FAR_)[e>100]); wide=up(at(soft,mx,my)*k+(FAR_+gap)*(1-k))
Fx,Fz=grid(800,40000); far_=up(far(*back(Fx,Fz))+gap)
drive=CORE.buffer(400).difference(unary_union([T(unary_union(grass)),T(sand)])); on=contains_xy(drive,ux,uz); d_=np.where(on,-distance_transform_edt(on),distance_transform_edt(~on))*Q*M; edge_=np.clip(np.round(sample(d_,fx,fz)),-127,127).astype(np.int8)
print('gap to the coarse heights %.2f m'%gap)
# --- the lap
w=S.course(WALLS); L=np.hypot(*(np.roll(w,-1,0)-w).T).sum(); w=np.roll(w,-int(np.argmin(np.hypot(*(w-np.array([-262,-30])).T))),0); n=int(round(L/2.4)); q=np.linspace(0,len(w),n,endpoint=False); i=np.arange(len(w)+1); c=np.r_[w,w[:1]]; w=np.c_[np.interp(q,i,c[:,0]),np.interp(q,i,c[:,1])]; uw=U(w); hc=sample(ground,uw[:,0],uw[:,1]); print('lap %.0f m, %d points, %.2f m high'%(L,n,np.ptp(hc)))
# --- around the core: streets, buildings and trees
d=json.load(open('map.json'))['elements']; nodes=[e for e in d if e['type']=='node']; ex,ey=transform('EPSG:4326',CRS,[e['lon'] for e in nodes],[e['lat'] for e in nodes]); N={e['id']:(a-X0,b-Y0) for e,a,b in zip(nodes,ex,ey)}
h_=json.load(open('heights.json')); ways=[(e,[N[q] for q in e['nodes'] if q in N]) for e in d if e['type']=='way']; by={e['id']:p for e,p in ways}
ROADS=dict(motorway=7,motorway_link=4,trunk=7,primary=9,secondary=6.5,tertiary=5.5,unclassified=4.5,residential=4.2,service=2.6); mid=Point(EDGE+W/2,EDGE+H/2); REACH=6200; lanes=[]; laneU=[]
lots=[Polygon(U(by[i])).buffer(0) for i in(34393192,40491192)]; lot=unary_union(lots).buffer(0)
for e,p in ways:
    tg=e.get('tags',{}); hw=tg.get('highway')
    if hw not in ROADS or len(p)<2 or tg.get('area')=='yes' or tg.get('tunnel') or tg.get('bridge') or tg.get('service') in('driveway','parking_aisle'): continue
    for q in lines(LineString(U(p)).difference(CORE.buffer(-1)).difference(lot).intersection(mid.buffer(REACH))):
        if q.length<80: continue
        q=q.simplify(4); lanes.append([0,int(round(ROADS[hw]*M)),r1(q.coords)]); laneU.append(q.buffer(ROADS[hw]*M))
for i in(584487677,584487678): # the drag strip goes on beside the core
    for l in lines(LineString(U(by[i])).difference(CORE)): lanes.append([0,int(9*M),r1(l.coords)]); laneU.append(l.buffer(9*M))
laneU=unary_union(laneU); B=[]; foot=[]
for e,p in ways:
    tg=e.get('tags',{}); i='w'+str(e['id'])
    if 'building' not in tg or tg.get('building')=='no' or len(p)<4: continue
    g=Polygon(U(p)).buffer(0).simplify(3)
    if g.is_empty or g.distance(mid)>7000: continue
    foot.append(g); t_=h_.get(i) or (float(tg['building:levels'])*3.4 if tg.get('building:levels','').replace('.','').isdigit() else 6)
    for q in polys(g):
        if q.area>=12*M*M and not q.intersects(CORE): B.append([round(t_*10),{'garage':2,'garages':2,'industrial':3,'warehouse':3}.get(tg.get('building'),3 if q.area>900*M*M else 0),r1(q.exterior.coords[:-1])])
footU=unary_union(foot); paved=[]
def pave(g):
    for q in polys(g.difference(CORE).difference(unary_union([f for f in foot if f.distance(mid)<4000] or [Point(0,0)]).buffer(3))):
        if q.area>9000: q=q.simplify(3); paved.append(['paved',[r1(q.exterior.coords[:-1])]+[r1(i.coords[:-1]) for i in q.interiors if Polygon(i).area>1200]])
pave(lot)
for e,p in ways:
    if len(p)>3 and e.get('tags',{}).get('amenity')=='parking' and e['id'] not in(34393192,40491192):
        g=Polygon(U(p)).buffer(0)
        if g.distance(mid)<5500: pave(g.difference(lot))
can=np.load('canopy.npz')['h']; tall=lambda x,y:map_coordinates(can,[999.5-y,x+999.5],order=0,mode='constant')
G=100; m=5000; nx2,nz2=int((WW+2*m)/G),int((WH+2*m)/G); keep=unary_union([footU.buffer(20),laneU.buffer(8),CORE.buffer(10),lot]); a=np.zeros((nz2,nx2)); s_=np.zeros((nz2,nx2)); K=5
for q in range(K):
    for r_ in range(K): x,z=np.meshgrid(-m+(np.arange(nx2)+(r_+.5)/K)*G,-m+(np.arange(nz2)+(q+.5)/K)*G); v=tall(*back(x,z)); v=np.where(contains_xy(keep,x,z),0,v); a=np.maximum(a,v); s_+=(v>2.5)/K/K
lev=np.clip(np.round((a-3)/3)+1,1,9); code=np.where(s_<.12,0,lev+(s_>.55)*10).astype(int); trees=dict(x0=-m,z0=-m,G=G,nx=nx2,nz=nz2,d=''.join('0123456789abcdefghijk'[v] for v in code.ravel()))
print('buildings',len(B),'streets',len(lanes),'paved',len(paved))
# --- what stands in the core. Trees in rows as high as the scan has them, one every 3.4 m
top=lambda x,y:float(max(high[int((Y_1-y-b)/g_),int((x+a-X_0)/g_)] for a in(-1,0,1) for b in(-1,0,1))); row=[]
for l in S.HEDGES:
    for i,(x,y) in enumerate(S.even(l,3.4)): t=top(x,y); row+=[[*P(x+(i%3-1)*.7,y+(i*7%5-2)*.5),round(min(t,11),1)]] if t>1.6 else []
bar=lambda q:LineString(q).simplify(.04).coords; place=lambda e,n,l,w,t,*r:[*P(e,n),l,w,round(math.radians(t),4),*r]
core=dict(speedway=1,skyline=json.load(open(ROOT+'survey-burnyard.json'))['circuit']['core']['skyline'],x=EDGE,z=EDGE,w=W,h=H,step=1/FINE,up=1/32,v=b64(np.c_[[v[0] for v in vert],[v[1] for v in vert],np.round(up(vh)*32)].astype('<u2')),n=b64(np.c_[np.clip(np.round(nx*127),-127,127),np.clip(np.round(nz*127),-127,127)].astype(np.int8)),
 parts={n:b64(t.astype('<u2')) for n,t in zip(NAMES,tris)},curbs=[],origin=[round(EDGE-WEST*M,1),round(EDGE+NORTH*M,1)],base=z0,rubber=base64.b64encode(im.getvalue()).decode(),
 walls=[L_(S.even(WALLS[k],3.1)) for k in('OUTER','WEST','INNER_W','INNER_E')],white=[L_(S.even(WHITE[k],2.)) for k in('WHITE_OUT','WHITE_IN')],bars=[L_(l) for l in S.BARS],faint=[L_(l) for l in S.FAINT],old=[L_(l) for l in S.OLD],strip=[L_(l) for l in S.STRIP_LINES],checkers=[[*P(*a),*P(*b),w,k] for a,b,w,k in S.CHECKERS],
 stand=[*P(*S.STAND['a']),*P(*S.STAND['b'])],masts=[P(*p) for p in S.MASTS],poles=[[*P(x,y),h] for x,y,h in S.POLES],flagman=P(*S.FLAGMAN),boards=[[h,L_(S.even(S.curve(l) if len(l)>5 else l,6.1))] for h,l in S.BOARDS],houses=[place(*h) for h in S.HOUSES],bleacher=place(*S.BLEACHER),lorries=[place(e,n,l,w,t) for e,n,l,w,t in S.LORRIES],
 palms=[[*P(x,y),h] for x,y,h in S.PALMS],trees=[[*P(x,y),h] for x,y,h in S.TREES]+row)
out=dict(name='Irwindale Speedway',desc=f'The banked half mile in California where Formula Drift held its finals until 2023. Along the outer wall round the big bank, past the grandstand, onto the inner oval and through the infield, {L*3.28084:.0f} ft a lap, real size, with the walls, the banking and the rubber where a laser scan found them.',
 stars=4,theme='ddc',real='US',rural=True,tags=['drift'],src='Heights, walls, lines and rubber: USGS 3DEP lidar of 2023. Course and zones: after the layouts Formula Drift published for 2011 and 2015. Streets and buildings: OpenStreetMap contributors (ODbL). Heights of buildings: Overture Maps Foundation (ODbL). Trees: Meta and WRI canopy height (CC BY 4.0).',width=round(S.LANE*M),ww=WW,wh=WH,ctrl=[[round(float(a),1),round(float(b),1)] for a,b in uw],
 survey=dict(fine=pack(fine,g0,g0,10,.1,True),wide=pack(wide,-4000,-4000,80,.1),far=pack(far_,-40000,-40000,800,.5),edge=dict(x0=g0,z0=g0,G=10,nx=nx_,nz=nz_,d=b64(edge_))),
 circuit=dict(land=paved,lanes=lanes,buildings=B,stands=[],walls=[],trees=trees,core=core))
json.dump(out,open(OUT,'w'),separators=(',',':'),ensure_ascii=False); print(os.path.getsize(OUT),'bytes,',len(gzip.compress(open(OUT,'rb').read())),'zipped')
if os.environ.get('LOOK'): Image.fromarray(((1-dark)*255).astype('u1')).save('rubber.png')
