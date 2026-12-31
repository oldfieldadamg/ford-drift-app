# Real circuits from open data -> app/data/tracks/survey-<track>.json. Inputs: route.json (centre lines, OpenStreetMap), cov/<site>-fine.npz (laser heights), <site>.osm.json, cov/<site>-canopy.npz (tree heights), cov/<site>-cover.npz.
import sys,json,math,base64,numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter,map_coordinates,distance_transform_edt,median_filter,minimum_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Polygon,Point,box,MultiLineString
from shapely.ops import unary_union,linemerge
from shapely.prepared import prep
from shapely import contains_xy
from fit import load,G as OLD,S
from prof import real,geo,P,RT
from dem import heights
from overlay import rings
M=10.17; EDGE=1600; OUT=__file__.rsplit('/tools/',1)[0]+'/app/data/tracks/'
JP=('suzuka','tsukuba','ebisu')
W={'m1concourse':9,'woodward':14.6,'ddc':9,'suzuka':12,'spa':10,'nurb':12,'brands':9.5,'zandvoort':10,'rbring':12,'ebisukita':9,'ebisunishi':10,'tsukuba':11,'laguna':12.5,'roadatlanta':12,'lydden':10}
LIDAR={'laguna':'USGS 3DEP lidar','roadatlanta':'USGS 3DEP lidar','ddc':'USGS 3DEP lidar (Wayne County, spring 2017), also for lines, asphalt, rails, walls and buildings of the proving ground','woodward':'USGS 3DEP lidar','m1concourse':'USGS 3DEP lidar (Oakland County, spring 2017)','rbring':'BEV Austria, ALS-DTM (CC BY 4.0)','zandvoort':'AHN Netherlands (CC0)','nurb':'GeoBasis-DE / LVermGeoRP 2026, dl-de/by-2-0, www.lvermgeo.rlp.de, processed','spa':'Service public de Wallonie (SPW), Relief de la Wallonie, MNT 2021-2022 (CC BY 4.0), processed','suzuka':'GSI Tiles of the Geospatial Information Authority of Japan, processed','brands':'Environment Agency lidar in AWS Terrain Tiles','lydden':'Environment Agency lidar in AWS Terrain Tiles'}
for k_ in('tsukuba','ebisukita','ebisunishi'): LIDAR[k_]=LIDAR['suzuka']
TOWN=('woodward',) # public roads: streets meet the road, no rails, nothing far from it
def about(t,L,high):
    if t in TOWN: return dict(name='Woodward Avenue',desc=f'The home of the Dream Cruise, real size: Woodward from 12 to 14 Mile in Berkley and Royal Oak, four lanes each way with a grass median. Up one side, around the turnaround and back down the other, {L/1609.34:.1f} miles in all. No clock and no finish.',stars=1,theme='ddc',real='US',rural=True,cruise=True,practice=True,tags=[],src=f'Roads and surroundings: OpenStreetMap contributors (ODbL). Heights of buildings: Overture Maps Foundation (ODbL). Heights of the ground: {LIDAR[t]}. Trees: Meta and WRI canopy height (CC BY 4.0).')
    if t=='m1concourse': o=dict(name='M1 Concourse',stars=3,theme='ddc',real='US'); say='Champion Motor Speedway on Woodward Avenue in Pontiac: two long straights between rows of private garages, a tight hairpin and a big loop around the skid pad.'
    elif t=='ddc': o=dict(name='DDC Handling Track',stars=3,theme='ddc',real='US'); say="Ford's own steering and handling course in Dearborn, as it really is, and the proving ground around it: crossovers, lots, skid pads and oval tracks, all of it open to drive on. A lap that takes a shortcut does not count."
    else: o=json.load(open(__file__.rsplit('/tools/',1)[0]+'/app/test/live/circuits.json'))[t]; say=o['desc'].split('(+ kerbs). ')[1]
    r=dict(name=o['name'],desc=f"Real circuit, real size: {L/1000:.2f} km lap, about {W[t]:g} m wide, {high:.0f} m from its lowest to its highest point. {say}",stars=o['stars'],theme=o['theme'],real=o['real'],rural=True,src=f'Course and surroundings: OpenStreetMap contributors (ODbL). Heights: {LIDAR[t]}. Trees: Meta and WRI canopy height (CC BY 4.0).')
    if t in('ddc','ebisunishi','lydden','m1concourse'): r['tags']=['race','drift']
    if t=='ebisukita': r['tags']=['drift']
    return r
def fill(a):
    n=np.isnan(a)
    return a[tuple(distance_transform_edt(n,return_distances=False,return_indices=True))] if n.any() else a
class Tiles:
    def __init__(s,site,layer,Z,r): h,s.x0,s.y0,_,_=heights(site,layer,Z,r); h=h.astype(np.float32); s.h=fill(h); s.site=site; s.n=2**Z*256
    def __call__(s,x,y):
        la,lo,kx,ky=geo(s.site); lon=lo+x/kx; lat=la-y/ky; px=(lon+180)/360*s.n-s.x0-.5; py=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*s.n-s.y0-.5
        return map_coordinates(s.h,[py,px],order=1,mode='nearest')
def smoothstep(t): t=np.clip(t,0,1); return t*t*(3-2*t)
START={'brands':3884,'zandvoort':32,'tsukuba':645,'laguna':187,'roadatlanta':1401,'lydden':625} # metres from the old game's start to the line on the map (Tsukuba: its control tower)
def centre(t):
    p=np.array(RT[t]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    if np.hypot(*(p[0]-p[-1]))>.5: p=np.vstack([p,p[:1]]); s=np.r_[s,s[-1]+np.hypot(*(p[-1]-p[-2]))]
    n=int(s[-1]); u=np.linspace(0,s[-1],n,endpoint=False); q=np.c_[np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1])]; g=lambda a:gaussian_filter1d(a,8,axis=0,mode='wrap'); r=g(q)
    for _ in range(2): r=r+g(q-r)
    a=real(t)[0] if t in OLD else p[0]; return np.roll(r,-int(np.hypot(*(r-a).T).argmin())-START.get(t,0),0)
def frame(w): T=np.roll(w,-1,0)-np.roll(w,1,0); T/=np.hypot(*T.T)[:,None]; return T,np.c_[-T[:,1],T[:,0]]
def road(t,site,w,f):
    """height and slope to the right (+ = N) of the road for every metre"""
    T,N=frame(w); hw=W[t]/2; O=np.arange(-hw+1,hw-.9,1.)
    if site=='spa':
        d=np.load('cov/spa-pts.npz'); xy,v=d['xy'],d['v']; k=~np.isnan(v); xy,v=xy[k],v[k]; tr=cKDTree(w); dd,j=tr.query(xy); o=((xy-w[j])*N[j]).sum(1); m=np.abs(o)<hw; h=np.full(len(w),np.nan); c=h.copy()
        for i in range(0,len(w)):
            q=m&(np.minimum((j-i)%len(w),(i-j)%len(w))<=4)
            if q.sum()>=3 and np.ptp(o[q])>3: A=np.c_[np.ones(q.sum()),o[q]]; h[i],c[i]=np.linalg.lstsq(A,v[q],rcond=None)[0]
    else:
        z=f['z']; Z=np.array([map_coordinates(z,[w[:,1]+N[:,1]*o-f['y0'],w[:,0]+N[:,0]*o-f['x0']],order=1,mode='nearest') for o in O]); A=np.c_[np.ones(len(O)),O]; h,c=np.linalg.lstsq(A,np.nan_to_num(Z,nan=0),rcond=None)[0]; bad=np.isnan(Z).any(0); h[bad]=c[bad]=np.nan
        r=np.nan_to_num(Z,nan=0)-(A@np.array([h,c])); c[np.nan_to_num(np.abs(r).max(0),nan=9)>.45]=np.nan
    n=len(w); s=4 if site not in('suzuka','tsukuba') else 6; idx=np.arange(n)
    def patch(a): k=~np.isnan(a); return np.interp(idx,np.r_[idx[k]-n,idx[k],idx[k]+n],np.tile(a[k],3))
    gone=np.isnan(h)
    for _ in range(4): # bridges and tunnels: the terrain model shows the ground under the road there
        b=gaussian_filter1d(patch(np.where(gone,np.nan,h)),14,mode='wrap'); new=np.abs(np.nan_to_num(h,nan=1e4)-b)>.7; new=np.convolve(np.r_[new[-8:],new,new[:8]],np.ones(17),'valid')>0; gone=gone|new
    if gone.any(): print('  patched',int(gone.sum()),'m of road')
    h=gaussian_filter1d(patch(np.where(gone,np.nan,h)),s,mode='wrap'); c=np.where(gone,np.nan,c); c=gaussian_filter1d(patch(c),8,mode='wrap'); return h,c,gone
def spline(g,x,z): # like smoothAt in survey.js
    G,x0,z0,h=g['G'],g['x0'],g['z0'],g['h']; nz,nx=h.shape; fx=np.clip((x-x0)/G,1,nx-2); fz=np.clip((z-z0)/G,1,nz-2); i=np.minimum(nx-2,np.floor(fx+.5).astype(int)); j=np.minimum(nz-2,np.floor(fz+.5).astype(int)); u=fx-i; v=fz-j
    a=[(.5-u)**2/2,.75-u*u,(.5+u)**2/2]; b=[(.5-v)**2/2,.75-v*v,(.5+v)**2/2]; return sum(b[q+1]*a[r+1]*h[j+q,i+r] for q in(-1,0,1) for r in(-1,0,1))
def pack(g,step):
    h=np.round(g['h']/step); base=0
    if np.abs(h).max()>32000: base=float(np.round(np.median(g['h']))); h=np.round((g['h']-base)/step)
    assert np.abs(h).max()<32767; return dict(x0=int(g['x0']),z0=int(g['z0']),G=g['G'],nx=h.shape[1],nz=h.shape[0],base=base,step=step,d=base64.b64encode(h.astype('<i2').tobytes()).decode())
def lines(g): return [g] if g.geom_type=='LineString' else [l for q in getattr(g,'geoms',[]) for l in lines(q)]
def polys(g): return [g] if g.geom_type=='Polygon' else [l for q in getattr(g,'geoms',[]) for l in polys(q)]
def make(t):
    site=S[t][0]; w=centre(t); n=len(w); hw=W[t]/2; f=None if site=='spa' else dict(np.load(f'cov/{site}-fine.npz')); h,c,gone=road(t,site,w,f)
    if t=='ddc': import ddc; own=ddc.grounds(); f=own['fine']; h,c,gone=road(t,site,w,f)
    else: own=None
    L=np.hypot(*(np.roll(w,-1,0)-w).T).sum(); org=np.array(own['area'][:2]) if own else w.min(0)-EDGE/M; z0=h.min(); U=lambda q:(np.asarray(q)-org)*M; size=np.ceil((np.array(own['area'][2:])-org)*M) if own else np.ceil((np.ptp(w,axis=0)*M+2*EDGE))
    tr=cKDTree(w); T,N=frame(w)
    mid=Tiles(site,'dem5a_png' if site in JP and site!='ebisu' else 'terr' if site not in JP else 'dem1a_png',17 if site=='ebisu' else 15,P[site][2]+1.0); far_=Tiles(site,'dem_png' if site in JP else 'terr',14 if site in JP else 12,8.5)
    if f is not None:
        fz=fill(f['z']); fz=gaussian_filter(fz,1.5); ny,nx=fz.shape
    def ground(x,y): # metres
        a=mid(x,y)
        if site=='spa':
            return a
        i=np.minimum.reduce([x-f['x0'],y-f['y0'],f['x0']+nx-1-x,f['y0']+ny-1-y]); k=smoothstep(i/90); b=map_coordinates(fz,[np.clip(y-f['y0'],0,ny-1),np.clip(x-f['x0'],0,nx-1)],order=1); return a*(1-k)+b*k
    if site=='spa': # laser points along the road pull the coarse map to the right height
        d=np.load('cov/spa-pts.npz'); k=~np.isnan(d['v']); pt,pv=d['xy'][k],d['v'][k]; off=pv-mid(pt[:,0],pt[:,1]); ot=cKDTree(pt); mid0=mid
        def mid(x,y): q=np.c_[np.ravel(x),np.ravel(y)]; dd,j=ot.query(q,k=12); ww=1/(dd+3)**2; e=(off[j]*ww).sum(1)/ww.sum(1)*(1-smoothstep((dd[:,0]-120)/200)); return mid0(x,y)+e.reshape(np.shape(x))
        global SPA; SPA=mid
        ground=lambda x,y: SPA(x,y)
    def grid(G,m): a=-m; nx_=int((size[0]+2*m)/G)+2; nz_=int((size[1]+2*m)/G)+2; x,z=np.meshgrid(a+np.arange(nx_)*G,a+np.arange(nz_)*G); return dict(x0=a,z0=a,G=G),x,z
    # where the track crosses itself: the upper road becomes a bridge, the ground is the one of the lower road
    deck=None; ij=[(np.hypot(*(w[i]-w[j])),i,j) for i in range(n) for j in tr.query_ball_point(w[i],1.5) if min((i-j)%n,(j-i)%n)>100 and h[i]>h[j]+3]
    if ij:
        up=min(ij)[1]; a0=((up-40)//5)*5; span=np.arange(a0,a0+81,5)%n; deck=dict(at=int(a0//5),h=[round(float(v),1) for v in (h[span]-z0)*M],c=[round(float(v),4) for v in c[span]]); keep_=np.setdiff1d(np.arange(n),np.arange(up-31,up+32)%n); tk=cKDTree(w[keep_]); print('  bridge at',up,'m')
    far,x,z=grid(800,50000); hf=far_(x/M+org[0],z/M+org[1])
    wide,X,Z=grid(160,6400); mx,my=X/M+org[0],Z/M+org[1]; lift=0
    hw_=np.mean([ground(mx+a*4,my+b*4) for a in(-1,0,1) for b in(-1,0,1)],0)
    near=spline(dict(far,h=hf),X,Z); lift=np.median((hw_-near)[[0,-1],:]) if site in JP else 0
    far['h']=(hf+lift-z0)*M; wide['h']=(hw_-z0)*M
    over,x,z=grid(40,-EDGE+int(170*M)+80 if False else -(EDGE-1720) if EDGE<1720 else 0); mx,my=x/M+org[0],z/M+org[1]; d,i=(tk if deck else tr).query(np.c_[mx.ravel(),my.ravel()],distance_upper_bound=1e9 if own else 175); ok=np.isfinite(d); i=np.where(ok,i,0); i=keep_[i] if deck else i; d=np.where(ok,d,999.)
    T_=frame(w)[0]; gh=(np.roll(h,-1)-np.roll(h,1))/np.hypot(*(np.roll(w,-1,0)-np.roll(w,1,0)).T) # between the metres of the line, or slopes come out in waves
    o=((np.c_[mx.ravel(),my.ravel()]-w[i])*N[i]).sum(1); v=((np.c_[mx.ravel(),my.ravel()]-w[i])*T_[i]).sum(1); zr=h[i]+gh[i]*np.clip(v,-1,1)+c[i]*np.clip(o,-hw-2,hw+2); g=ground(mx,my).ravel(); k=smoothstep((d-hw-1.5)/8); goal=(zr*(1-k)+g*k-z0)*M; fade=1-smoothstep((d-120)/45)
    if own: from shapely import points,distance; fade=1-smoothstep((distance(points(mx.ravel(),my.ravel()),own['fence'])-15)/45)
    over['h']=((goal-spline(wide,x.ravel(),z.ravel()))*fade).reshape(x.shape)
    # the control points: every 5 m
    k=max(1,round(5)); ctrl=[[round(float(a),1),round(float(b),1)] for a,b in U(w[::k])]
    V=things(t,site,w,hw,U,h,ground,org,own,size)
    if deck: V['deck']=deck
    out=dict(about(t,L,np.ptp(h)),width=round(W[t]*M),ww=int(size[0]),wh=int(size[1]),ctrl=ctrl,survey=dict(wide=pack(wide,.05 if np.ptp(wide['h'])<3200 else .1),far=pack(far,.5),over=pack(over,.01 if np.abs(over['h']).max()<320 else .02),**V.pop('survey',{})),circuit=V)
    json.dump(out,open(f'{OUT}survey-{t}.json','w'),separators=(',',':'),ensure_ascii=False)
    # check: what the game will feel on the road
    q=U(w); e=(spline(over|{'h':np.round(over['h']/.01)*.01},q[:,0],q[:,1])+spline(wide,q[:,0],q[:,1]))/M+z0-h; ac=np.gradient(np.gradient(h)); e=e[keep_] if deck else e; rim=[(spline(over|{'h':np.round(over['h']/.01)*.01},*(U(w+N*o_)[keep_ if deck else slice(None)].T))+spline(wide,*(U(w+N*o_)[keep_ if deck else slice(None)].T)))/M+z0-(h+c*o_)[keep_ if deck else slice(None)] for o_ in(-hw*.85,hw*.85)]
    import os,gzip; p=f'{OUT}survey-{t}.json'
    print(f"{t}: lap {L:.0f} m, {np.ptp(h):.1f} m high, camber {np.quantile(c,.02)*100:.1f} to {np.quantile(c,.98)*100:.1f}%, grade {np.gradient(h).min()*100:.1f} to {np.gradient(h).max()*100:.1f}%, off the laser on the line {np.std(e)*100:.1f} cm (max {np.abs(e).max()*100:.0f}), near its edges {np.std(rim)*100:.1f} (max {np.abs(rim).max()*100:.0f}), tightest dip/crest {1/ac.max():.0f}/{-1/ac.min():.0f} m; {os.path.getsize(p)/1e3:.0f} kB, packed {len(gzip.compress(open(p,'rb').read()))/1e3:.0f}; "+', '.join(f'{k} {len(v) if not isinstance(v,dict) else ""}' for k,v in V.items()),flush=True)
KINDS=[('gravel',lambda t:t.get('natural') in('sand','shingle') or t.get('surface') in('gravel','pebblestone','sand') and t.get('area')=='yes'),('paved',lambda t:t.get('amenity')=='parking' or t.get('highway') in('service','raceway','pedestrian') and t.get('area')=='yes'),('water',lambda t:t.get('natural')=='water' or t.get('landuse') in('basin','reservoir'))]
ROADS=dict(motorway=10,motorway_link=4,trunk=5,primary=4,secondary=3.6,tertiary=3.2,unclassified=2.8,residential=2.7,service=2.2,track=1.5)
LINK=dict(ROADS,primary_link=3,secondary_link=3,tertiary_link=2.7)
def things(t,site,w,hw,U,h,ground,org,grounds=None,size=None):
    town=t in TOWN; FAR=340 if town else 1e9
    d,Nn,_=load(site); wl=LineString(np.vstack([w,w[:1]])); tr=cKDTree(w); r5=lambda q:[int(round(v)) for v in U(np.array(q)).ravel()]
    street=wl.buffer(hw+.3); V={}; near=prep(wl.buffer(700))
    land=[]
    for name,test in KINDS:
        for tg,g in rings(d,Nn,test):
            dist=g.distance(wl)
            if dist>min(700,FAR): continue
            kind=name
            if name=='gravel' and (g.area>12000 and dist>4 or dist>70): kind='sand'
            if name=='paved' and tg.get('surface') in('grass','gravel','unpaved','dirt','ground','fine_gravel','compacted'): kind='dirt' if tg['surface']!='grass' else None
            if not kind: continue
            g=g.simplify(.3 if dist<60 else 1.5).buffer(0)
            if kind!='water': g=g.difference(wl.buffer(hw-.5))
            for p in polys(g):
                if p.area>12: land.append([kind,[r5(p.exterior.coords[:-1])]+[r5(q.coords[:-1]) for q in p.interiors if Polygon(q).area>12]])
    if grounds: import ddc; own=ddc.beside(grounds,d,Nn,U,M,rings,r5,h.min()); land=[l for l in land if not own['old'](Polygon(np.array(l[1][0]).reshape(-1,2)/M+org).buffer(0))]+own['land']
    else: own=None
    if t=='m1concourse': import m1_site; own=m1_site.beside(d,Nn,w,rings); land=[l for l in land if not own['old'](Polygon(np.array(l[1][0]).reshape(-1,2)/M+org).buffer(0))]; land+=[['paved',[r5(p.exterior.coords[:-1])]+[r5(q.coords[:-1]) for q in p.interiors]] for p in polys(own['paved'].difference(wl.buffer(hw-.5)).simplify(.2)) if p.area>12]
    V['land']=land
    # for tools/venues.mjs: where people camp and park, and the big wheel
    pl={'camp':[],'park':[],'wheel':[]}
    for kind,test in(('camp',lambda t:t.get('tourism')=='camp_site'),('park',lambda t:t.get('amenity')=='parking' and t.get('access')!='private')):
        for tg,g in rings(d,Nn,test):
            if g.distance(wl)<260 and g.area>300: pl[kind]+=[r5(p.exterior.simplify(2).coords[:-1]) for p in polys(g.intersection(wl.buffer(320)))]
    for e in d:
        if e.get('tags',{}).get('attraction')=='big_wheel': q=[Nn[i] for i in e.get('nodes',[e['id']]) if i in Nn]; pl['wheel']=r5([np.mean(q,0)]) if q else []
    PL=OUT+'../../../tools/circuits/places.json'
    import os,fcntl
    with open(PL,'a+') as fp: fcntl.flock(fp,2); fp.seek(0); old=fp.read(); old=json.loads(old) if old else {}; old[t]=pl; fp.seek(0); fp.truncate(); fp.write(json.dumps(old,separators=(',',':'))+'\n')
    ways=[(e.get('tags',{}),LineString([Nn[q] for q in e['nodes'] if q in Nn])) for e in d if e['type']=='way' and sum(q in Nn for q in e['nodes'])>1]
    if own: ways=own['ways'](ways)
    lanes=[]; inner=wl.buffer(hw-1.2); drawn=[]
    for tg,l in ways:
        hwy=tg.get('highway')
        if not hwy or tg.get('area')=='yes' or tg.get('tunnel') or tg.get('bridge') and hwy!='raceway' or tg.get('sport') in('karting','motocross') and l.distance(wl)>150: continue
        race=hwy=='raceway'
        if race:
            pit='pit' in (tg.get('name','')+tg.get('raceway','')+tg.get('service','')).lower() or any(k in tg.get('name','') for k in('Boxen','Pit')); half=float(tg['width'])/2 if tg.get('width','').replace('.','').isdigit() else (5 if pit else min(hw,5)); g=l.difference(inner)
            reach=500
        elif town and hwy in LINK:
            half=min(9,int(tg['lanes'])*1.75) if tg.get('lanes','').isdigit() and 'link' not in hwy else 2.6 if tg.get('service')=='parking_aisle' else LINK[hwy]; g=l.difference(wl.buffer(hw-.6)); reach=FAR
        elif town and hwy=='footway' and tg.get('footway')=='sidewalk' and l.distance(wl)<60: half=.8; g=l.difference(wl.buffer(hw+.9)); reach=60
        elif hwy in ROADS:
            half=int(tg['lanes'])*1.75 if own and 'lanes' in tg else float(tg['width'])/2 if tg.get('width','').replace('.','').isdigit() else ROADS[hwy]; g=l.difference(wl.buffer(hw+half+1)); reach=600
        else: continue
        if g.distance(wl)>reach or half>9: continue
        paved=tg.get('surface','asphalt') in('asphalt','paved','concrete')
        for q in lines(g):
            if q.length<8 or wl.buffer(hw+.5).contains(q): continue
            q=q.simplify(.25 if race else .5); lanes.append([1 if race else 3 if hwy=='footway' else 0 if paved and hwy!='track' else 2,int(round(half*M)),r5(q.coords)])
            if hwy!='footway': drawn.append(q.buffer(half))
    if own: V['site']=own['site'](r5); V.update(own.get('extra',{})); clearU=unary_union(drawn); drawn.append(own['paved'])
    V['lanes']=lanes; laneU=unary_union(drawn) if drawn else Point(0,0).buffer(.1)
    B=[];st=[];foot=[]
    def tall(tg,area):
        for k in('height','building:height'):
            try: return float(tg[k].replace('m',''))
            except Exception: pass
        try: return float(tg['building:levels'])*3.3+.6
        except Exception: pass
        b=tg.get('building'); return {'roof':4.5,'garage':3.2,'garages':4,'shed':2.8,'house':6.5,'hotel':16,'hospital':8,'church':12,'greenhouse':3.5}.get(b,3.4 if area<60 else 4.5 if area<250 else 6.5 if area<1200 else 9)
    for tg,g in rings(d,Nn,lambda t:'building' in t or t.get('leisure')=='bleachers'):
        dist=g.distance(wl)
        if dist>(1100 if grounds else min(650,FAR)) or g.area<12: continue
        seat=tg.get('building')=='grandstand' or tg.get('leisure')=='bleachers'
        for p in polys(g.simplify(.4)):
            if p.area<12: continue
            if p.intersects(wl.buffer(hw+.5)): continue # over the road: a bridge
            foot.append(p)
            if own and own['mine'](p): continue
            if own and 'tall' in own: tg=dict(tg,height=str(own['tall'](p) or tall(tg,p.area)))
            if seat and dist<220: st+=stand(p,w,tr,tg,r5)
            else: B.append([round(tall(tg,p.area)*10),{'roof':1,'garage':2,'garages':2,'industrial':3,'warehouse':3}.get(tg.get('building'),0),r5(p.exterior.coords[:-1])])
    if own: foot+=own['more']
    V['buildings']=B; V['stands']=st; footU=unary_union(foot) if foot else Point(0,0).buffer(.1)
    BAR={'wall':0,'retaining_wall':0,'jersey_barrier':0,'guard_rail':1,'fence':2,'tyres':3,'yes':0,'hedge':4}; walls=[]; have=[]
    clear=unary_union([wl.buffer(hw+1.2),clearU.buffer(-.6) if own else laneU.buffer(-.6) if not laneU.is_empty else laneU]) if drawn else wl.buffer(hw+1.2)
    for tg,l in ways:
        b=BAR.get(tg.get('barrier'))
        if b is None or l.distance(wl)>(110 if b!=2 else 60): continue
        for q in lines(l.intersection(wl.buffer(130)).difference(clear)):
            if q.length>2.5: q=q.simplify(.25); walls.append([b,r5(q.coords)]); have.append(q)
    can=np.load(f'cov/{site}-canopy.npz'); C=can['h']; bx=can['b']; la,lo,kx,ky=geo(site); R=6378137.; mxy=lambda x,y:((np.radians(lo+x/kx))*R,np.log(np.tan(np.pi/4+np.radians(la-y/ky)/2))*R)
    def canopy(x,y): e,n_=mxy(x,y); return map_coordinates(C,[(bx[3]-n_)/(bx[3]-bx[1])*C.shape[0]-.5,(e-bx[0])/(bx[2]-bx[0])*C.shape[1]-.5],order=0,mode='constant')
    if t!='ddc' and not town: walls+=rails(w,hw,wl,have+[p.exterior for p in foot],land,canopy,clear,r5,org)
    V['walls']=walls+own['walls'] if grounds else walls
    if town: from lights import lights; V['signals']=lights(t,d,Nn,w,wl,hw,laneU,U)
    # woods: how high the trees are, in squares of 10 m; +10: closed
    G=100; m=9000; size=np.ceil(np.ptp(w,axis=0)*M+2*EDGE) if size is None else size; nx,nz=int((size[0]+2*m)/G),int((size[1]+2*m)/G); keep=unary_union([footU.buffer(3),laneU.buffer(1),wl.buffer(hw+4)]); a=np.zeros((nz,nx)); s=np.zeros((nz,nx)); K=5
    for q in range(K):
        for r in range(K):
            x,y=np.meshgrid((-m+(np.arange(nx)+(r+.5)/K)*G)/M+org[0],(-m+(np.arange(nz)+(q+.5)/K)*G)/M+org[1]); v=own['trees'](x,y,canopy(x,y)) if grounds else canopy(x,y); v=np.where(contains_xy(keep,x,y),0,v); a=np.maximum(a,v); s+=(v>2.5)/K/K
    lev=np.clip(np.round((a-3)/3)+1,1,9); code=np.where(s<.12,0,lev+(s>.55)*10).astype(int); V['trees']=dict(x0=-m,z0=-m,G=G,nx=nx,nz=nz,d=''.join('0123456789abcdefghijk'[v] for v in code.ravel()))
    return V
def stand(p,w,tr,tg,r5):
    """pieces of a stand: the line of its front (towards the road), depth and height"""
    q=p.minimum_rotated_rectangle; c=np.array(q.exterior.coords)[:4]; e=[np.hypot(*(c[(i+1)%4]-c[i])) for i in range(4)]; a=0 if e[0]>=e[1] else 1; u=(c[a+1]-c[a])/e[a]; v=np.array([-u[1],u[0]]); mid=np.array(p.centroid.coords[0]); j=tr.query(mid)[1]
    if (w[j]-mid)@v<0: v=-v
    x=(np.array(p.exterior.coords)-mid); lo,hi=(x@u).min(),(x@u).max(); k=1 if p.area>.72*q.area else max(2,int(round((hi-lo)/14))); out=[]
    try: H=float(tg.get('height','0').replace('m',''))
    except Exception: H=0
    for i in range(k):
        s0,s1=lo+(hi-lo)*i/k,lo+(hi-lo)*(i+1)/k; B=Polygon([mid+u*s0-v*400,mid+u*s1-v*400,mid+u*s1+v*400,mid+u*s0+v*400]); g=p.intersection(B)
        if g.area<8: continue
        fr=[]
        for s in(s0+.05*(s1-s0),s1-.05*(s1-s0)):
            l=p.intersection(LineString([mid+u*s-v*400,mid+u*s+v*400]))
            if l.is_empty: break
            y=[(np.array(z)-mid)@v for m in lines(l) for z in m.coords]; fr.append((s,max(y),min(y)))
        if len(fr)<2: continue
        (sa,fa,ba),(sb,fb,bb)=fr; dep=max(3.,min(fa-ba,fb-bb)); A,Bb=mid+u*sa+v*fa,mid+u*sb+v*fb; out.append([r5([A,Bb]),int(round(dep*10)),int(round((H or min(16,max(2.5,dep*.5)))*10)),1 if tg.get('building')=='grandstand' and dep>9 else 0])
    return out
def rails(w,hw,wl,have,land,canopy,clear,r5,org):
    """guard rails where the map has none: behind the gravel, in front of the first trees, buildings and water"""
    from shapely.strtree import STRtree
    n=len(w); T,N=frame(w); tree=STRtree(have) if have else None; k=np.gradient(np.unwrap(np.arctan2(T[:,1],T[:,0]))); k=gaussian_filter1d(k,12,mode='wrap'); step=4; idx=np.arange(0,n,step); ot=cKDTree(w); out=[]
    G=[Polygon(np.array(l[1][0]).reshape(-1,2)/M+org) for l in land if l[0] in('gravel','water')]; K=[l[0] for l in land if l[0] in('gravel','water')]; gt=STRtree(G) if G else None
    for side in(-1,1):
        D=np.full(len(idx),np.nan)
        for q,i in enumerate(idx):
            a=w[i]+N[i]*side*(hw+.8); b=w[i]+N[i]*side*(hw+42); ray=LineString([a,b])
            if tree is not None and any(have[j].intersects(ray) for j in tree.query(ray)): continue
            outer=-k[i]*side*1 # the outside of a bend
            far=9+min(16,max(0,outer)*1400)
            s=np.arange(hw+3,hw+40,1.); P_=w[i]+N[i]*side*s[:,None]; dd,jj=ot.query(P_); other=np.where((np.minimum((jj-i)%n,(i-jj)%n)>60)&(dd<hw+9))[0]
            if len(other): far=min(far,s[other[0]]-hw-1)
            cv=canopy(P_[:,0],P_[:,1]); hit=np.where(cv>3)[0]
            if gt is not None:
                for j in gt.query(ray):
                    x=G[j].intersection(ray)
                    if x.is_empty: continue
                    e=max(Point(a).distance(Point(c)) for l in (lines(x) or []) for c in l.coords) if lines(x) else 0; e0=x.distance(Point(a))
                    if K[j]=='gravel' and e0<20: far=max(far,min(e+1.5,38))
                    if K[j]=='water': far=min(far,max(3,e0-2))
            if len(hit): far=min(far,max(4.,s[hit[0]]-hw-1.5))
            D[q]=max(far,2.5) if far>2.4 else np.nan
        ok=~np.isnan(D)
        if not ok.any(): continue
        E=np.interp(np.arange(len(D)),np.where(ok)[0],D[ok],period=len(D)); E=gaussian_filter1d(minimum_filter1d(E,5,mode='wrap'),2.2,mode='wrap')
        i=0; m=len(idx); start=np.where(~ok)[0]; off=start[0] if len(start) else 0; run=[]
        for q in range(m+1):
            j=(q+off)%m
            if q<m and ok[j]: run.append(w[idx[j]]+N[idx[j]]*side*(hw+E[j]))
            else:
                if len(run)>3: out.append(LineString(run))
                run=[]
    res=[]
    for l in out:
        l=l.simplify(.3); g=l.difference(clear)
        for q in lines(g):
            q=q.difference(wl.buffer(hw+2)); 
            for z in lines(q):
                if z.length>10: res.append([1,r5(z.coords)])
    return res
if __name__=='__main__':
    for t in sys.argv[1:]: make(t)
