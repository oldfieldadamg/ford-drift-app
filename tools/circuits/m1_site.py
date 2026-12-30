"""M1 Concourse beside its track, in metres from the center of the map (x east, y south): what is paved, where the garages and other buildings stand.
The laser scan of spring 2017 shows the first garages with their aprons: asphalt sends less light back than grass. What was built later is traced from the owner's property map, which is not to scale: `spot` bends it onto the buildings and roads that OpenStreetMap has. docs/m1-concourse.md
python3 m1_site.py: a picture of the result, in the working folder of tools/circuits (m1-ras.npz, m1.osm.json, route.json; m1-map.json lies beside this script: places on the official map and where they are in meters)."""
import json,math
import os
MAP=os.path.join(os.path.dirname(os.path.abspath(__file__)),'m1-map.json')
import numpy as np
from shapely.geometry import Polygon,LineString,box,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
from scipy.ndimage import gaussian_filter,binary_closing,binary_opening
X0,Y0,STEP=-560.,-740.,.5
def polys(g): return [g] if g.geom_type=='Polygon' else [q for p in getattr(g,'geoms',[]) for q in polys(p)]
def dark(z,area,least=60):
    """asphalt in the scan inside `area`, as polygons"""
    import contourpy
    x0,y0,x1,y1=area.bounds; i0,j0=int((x0-X0)/STEP)-4,int((y0-Y0)/STEP)-4; i1,j1=int((x1-X0)/STEP)+4,int((y1-Y0)/STEP)+4
    l=np.nan_to_num(z['light'][j0:j1,i0:i1],nan=5e4).astype(float); tall=np.nan_to_num(z['top']-z['ground'])[j0:j1,i0:i1]
    m=gaussian_filter(l,1.6)<21500; m|=binary_opening(tall>1.2,iterations=1) # cars and roofs stand on asphalt
    m=binary_opening(binary_closing(np.pad(m,12),iterations=5),iterations=3)[12:-12,12:-12]; f=gaussian_filter(m.astype(float),1.5); f=np.pad(f,1)
    x=X0+(i0-1+np.arange(f.shape[1])+.5)*STEP; y=Y0+(j0-1+np.arange(f.shape[0])+.5)*STEP; pts,off=contourpy.contour_generator(x,y,f,fill_type='OuterOffset').filled(.5,9)
    g=unary_union([Polygon(p[o[0]:o[1]],[p[a:b] for a,b in zip(o[1:-1],o[2:]) if b-a>8]).buffer(0) for p,o in zip(pts,off) if o[1]-o[0]>4]).intersection(area)
    return unary_union([Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>25]) for p in polys(g) if p.area>least]).simplify(.35)
def ring(*p): return Polygon(p)
# the garages and what else has an outline in OpenStreetMap: name, center, kind for world/build/concourse.js, height of the eaves and of the ridge in the scan (from photos where it is newer)
NAMED=[('Bristol',-375,-451,'row',5.6,7.2),('Daytona',-375,-366,'row',5.6,7.2),('Laguna Seca',-373,-288,'row',5.6,7.2),('Pikes Peak',-371,-217,'row',5.6,7.2),('Road America',-369,-127,'row',5.6,7.2),('Sebring',-367,-43,'row',5.6,7.4),('Talladega',-364,31,'row',5.6,7.2),
 ('Nurburgring',-255,-310,'gable',5.8,7.8),('Goodwood',-277,-249,'gable',5.8,7.8),('Silverstone',-233,-250,'gable',5.8,7.8),('Bonneville',-273,-146,'gable',5.8,7.8),('Le Mans',-229,-154,'gable',5.8,7.8),
 ('Monza',-243,-46,'tall',7.6,8.4),('Spa',-272,-12,'row',5.6,7.2),('Monaco',-217,70,'tall',7.6,8.4),('Hockenheim',-78,28,'gable',5.8,7.8),('Sonoma',-98,73,'gable',5.8,7.8),('Catalunya',-96,109,'row',5.6,7.2),
 ('Foundry',-51,-329,'foundry',7.6,9.5),('Event Center',36,-49,'event',9.6,9.6),('Prefix',70,-187,'fuel',4.4,4.4),('Gate south',-169,98,'gate',3,3),('Gate east',146,-101,'gate',3,3)]
def buildings(rings):
    """rings: outlines of the map; returns [(name, kind, eaves, ridge, polygon)] and the outlines that belong to them"""
    out=[]
    for n,x,y,k,e,r in NAMED:
        p=min(rings,key=lambda g:math.hypot(g.centroid.x-x,g.centroid.y-y)); d=math.hypot(p.centroid.x-x,p.centroid.y-y)
        assert d<14,(n,d,p.centroid.coords[0]); out.append((n,k,e,r,p))
    return out
def spot(mp):
    """from the property map (pixels of its 1500 x 2000 copy) to metres"""
    from scipy.interpolate import RBFInterpolator
    a=np.array([v[1] for v in mp],float); b=np.array([v[0] for v in mp],float); f=RBFInterpolator(b,a,smoothing=3,kernel='thin_plate_spline'); return lambda *p:[tuple(map(float,q)) for q in f(np.array(p,float))]
def slab(P,a,b,wide): # a rectangle along a line
    return LineString(P(a,b)).buffer(wide/2,cap_style=2)
KART=[ # middle of the kart track on the property map, 6 m wide
 [(985,1597),(972,1560),(1000,1533),(1030,1518),(1062,1512),(1082,1506),(1102,1512),(1115,1532),(1130,1568),(1152,1600),(1178,1634),(1204,1668),(1226,1702),(1232,1724),(1222,1737),(1206,1736),(1190,1718),(1172,1688),(1150,1658),(1126,1628),(1106,1602),(1092,1580),(1074,1566),(1056,1572),(1053,1590),(1066,1608),(1092,1630),(1116,1656),(1140,1684),(1158,1706),(1166,1730),(1158,1746),(1140,1748),(1122,1734),(1102,1708),(1080,1686),(1050,1668),(1020,1654),(994,1642),(980,1648),(982,1666),(1000,1684),(1030,1692),(1064,1698),(1088,1710),(1094,1728),(1084,1744),(1060,1752),(1030,1748),(1002,1734),(976,1716),(954,1702),(942,1680),(940,1650),(948,1618),(966,1590),(985,1597)],
 [(1000,1533),(1010,1560),(1030,1572),(1048,1560),(1056,1572)]]
def site(z,rings,w,mp):
    """{paved: polygon, plaza, strip, kart: lines, own: buildings of the map, more: buildings that it lacks}"""
    own=buildings(rings); B={n:p for n,_,_,_,p in own}; P=spot(mp); track=LineString(np.vstack([w,w[:1]])); road=track.buffer(4.5)
    side=lambda p,d:p.minimum_rotated_rectangle.buffer(d,join_style=2)
    old=dark(z,unary_union([ring((-369,-486),(-352,-486),(-345,128),(-366,128)),ring((-304,-338),(-200,-338),(-196,-118),(-206,-92),(-300,-84)),ring((-62,-62),(34,-160),(40,-90),(6,20),(-66,14))]))
    new=[side(B['Spa'],1.5).union(side(B['Monza'],11)).convex_hull.difference(track.buffer(17.5)),side(B['Monaco'],10.5).buffer(1),unary_union([side(B[n],10.5) for n in('Hockenheim','Sonoma','Catalunya')]).convex_hull,
      ring((-7,8),(46,6),(46,118),(-6,120))]
    grass=[slab(P,(292,985),(292,1035),8)]
    for n in('Monaco','Sonoma','Hockenheim','Catalunya'): # an island at each end of a building
        r=B[n].minimum_rotated_rectangle; c=list(r.exterior.coords)[:4]; e=sorted([(math.dist(c[i],c[(i+1)%4]),c[i],c[(i+1)%4]) for i in range(4)])[:2]
        for l,a,b in e: grass.append(LineString([a,b]).buffer(3.4).difference(r.buffer(.3)))
    pad=B['Event Center']; plaza=ring((14,-8),(24,-3),(44,8),(66,14),(82,2),(97,-26),(98,-48),(88,-66),(72,-82),(60,-77),(48,-50)).union(pad.buffer(3.5))
    square=ring((26,-178),(48,-202),(92,-200),(140,-143),(120,-112),(86,-88),(58,-90),(42,-104),(37,-132)); north=ring((-1,-2),(36,-96),(66,-90),(50,-70),(26,-20),(14,-2))
    south=ring((106,-54),(156,-90),(176,-66),(150,-38),(124,-26),(112,-34)); kart=ring(*P((895,1500),(962,1530),(985,1600),(930,1620),(940,1735),(985,1755),(975,1778),(895,1745),(895,1610),(868,1590)))
    strip=LineString([(-342.4,-430),(-344.6,-552)]); ext=strip.buffer(4.6,cap_style=2)
    kerb=unary_union([ring((60,-114),(100,-140),(103,-135),(63,-109)),ring((52,-190),(60,-196),(62,-193),(54,-187))]) # islands in the square
    paved=unary_union([old,*new,north,square.difference(kerb),south,kart]).difference(unary_union(grass)); paved=unary_union([paved.difference(track.buffer(13.5).difference(old.buffer(.5))),plaza,ext])
    more=[('Pavilion','tent',5,8,slab(P,(898,1340),(966,1305),13)),('Paddock','paddock',5.2,6.6,ring((7,23),(28,21.5),(28.5,73),(7.5,74.5))),('Suites west','suite',3.4,3.4,ring((-148,-268),(-140,-268.5),(-138.5,-238),(-146.5,-237.5))),('Suites south','suite',3.4,3.4,ring((-133,-246),(-108,-249),(-107,-240),(-132,-237))),
      ('Kart center','box',7,7,ring(*P((916,1575),(944,1537),(972,1556),(973,1584),(953,1604),(933,1597)))),('Kart pits','box',4,4.6,ring(*P((898,1617),(912,1617),(914,1721),(898,1722)))),('Kart store','box',4,4.6,ring(*P((912,1735),(977,1760),(970,1775),(905,1750)))),('Kart north','box',4,4.6,ring(*P((1000,1510),(1022,1497),(1029,1508),(1008,1522))))]
    return dict(paved=paved,plaza=plaza.difference(pad),strip=strip,kart=[LineString(P(*l)).intersection(box(-1e4,-1e4,1e4,122)) for l in KART],own=own,more=more,track=road)
GROUNDS=ring((-392,-560),(-300,-640),(-232,-640),(-60,-400),(40,-262),(136,-150),(290,124),(-388,132)) # what is inside the fence, and where the map is out of date
def beside(d,Nn,w,rings):
    """for circuits.py: what it asks for while it writes the file of the track"""
    z=np.load('m1-ras.npz'); r=[g for t,g in rings(d,Nn,lambda t:'building' in t)]; s=site(z,r,w,json.load(open(MAP))); arena=max((g for t,g in rings(d,Nn,lambda t:t.get('highway') in('service','raceway') and t.get('area')=='yes' or t.get('amenity')=='parking') if g.contains(LineString([(-120,-150),(-90,-120)]))),key=lambda g:g.area); paved=s['paved'].union(unary_union([]))
    def ways(l):
        out=[]
        for t,g in l:
            if t.get('highway') in('service','footway','path') and GROUNDS.contains(g.centroid):
                if t['highway']!='service' or t.get('service')=='parking_aisle' or g.intersection(s['paved']).length>.7*g.length or ring((-150,-350),(-128,-352),(-22,-236),(-150,-238)).intersects(g): continue
                t=dict(t,width='6.4')
            out.append((t,g))
        return out+[(dict(highway='raceway',width='5.9'),k) for k in s['kart']]
    at=[(e['tags'],Nn[e['id']]) for e in d if e['type']=='node' and e['id'] in Nn and e.get('tags',{}).get('power') in('tower','pole')]
    rail=[LineString([Nn[q] for q in e['nodes'] if q in Nn]).intersection(box(-900,-900,900,700)) for e in d if e['type']=='way' and e.get('tags',{}).get('railway')=='rail']
    def data(r5):
        L=lambda g:[g] if g.geom_type=='LineString' else [q for p in getattr(g,'geoms',[]) for q in L(p)]
        return dict(o=r5([(0,0)]),buildings=[[n,k,round(e*10),round(q*10),r5(p.simplify(.3).exterior.coords[:-1])] for n,k,e,q,p in s['own']+s['more']],plaza=[r5(p.exterior.coords[:-1]) for p in polys(s['plaza'].simplify(.2))],arena=r5(arena.exterior.coords[:-1]),strip=r5(s['strip'].coords),
          towers=r5([p for t,p in at if t['power']=='tower' and abs(p[0])<900 and abs(p[1])<500]),poles=r5([p for t,p in at if t['power']=='pole' and -480<p[0]<290 and -640<p[1]<260]),rail=[r5(q.simplify(.4).coords) for g in rail for q in L(g) if q.length>20])
    return dict(paved=paved,ways=ways,site=data,mine=lambda p:any(q.intersection(p).area>.5*p.area for *_,q in s['own']),more=[p for *_,p in s['more']],old=lambda g:GROUNDS.contains(g.centroid) and not g.contains(LineString([(-120,-150),(-90,-120)])))
if __name__=='__main__':
    from PIL import Image,ImageDraw
    from osm import *
    z=np.load('m1-ras.npz'); rt=json.load(open('route.json'))['m1concourse']; w=np.array(rt[0] if len(rt)<10 else rt); from circuits import load,rings
    d,Nn,_=load('m1'); r=[g for t,g in rings(d,Nn,lambda t:'building' in t)]; s=site(z,r,w,json.load(open(MAP)))
    x0,y0,pp=-410,-610,2.2; l=np.nan_to_num(z['light'])[int((y0-Y0)*2):int((150-Y0)*2),int((x0-X0)*2):int((290-X0)*2)]; im=Image.fromarray((np.clip(l/5e4,0,1)*255).astype('uint8')).resize((int(700*pp),int(760*pp))).convert('RGB'); g=ImageDraw.Draw(im,'RGBA'); T=lambda p:[((a-x0)*pp,(b-y0)*pp) for a,b in p]
    ov=Image.new('L',im.size,0); q=ImageDraw.Draw(ov)
    for p in polys(s['paved']):
        q.polygon(T(p.exterior.coords),fill=110)
        for h in p.interiors: q.polygon(T(h.coords),fill=0)
    im.paste((255,120,0),(0,0),ov); g=ImageDraw.Draw(im)
    for p in polys(s['plaza']): g.line(T(p.exterior.coords),fill=(255,255,0),width=2)
    for k in s['kart']:
        for p in polys(k.buffer(3)): g.line(T(p.exterior.coords),fill=(255,0,255),width=1)
    for n,k,e,r,p in s['own']+s['more']: g.line(T(p.exterior.coords),fill=(0,255,255),width=2); g.text(T([p.centroid.coords[0]])[0],n,fill=(255,255,255))
    for p in polys(s['track']): g.line(T(p.exterior.coords),fill=(0,0,255),width=1)
    im.save('m1-site.png'); print(s['paved'].area, sum(len(p.exterior.coords) for p in polys(s['paved'])))
