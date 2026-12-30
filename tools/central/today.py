# The same place as it is today: Roosevelt Park as one piece, rebuilt in 2022 and 2023, with the streets around it. docs/michigan-central.md, "Today".
# The streets that are left still have the curbs of the laser scan of 2017; what was a road and is park or forecourt now is filled in (FILLS). Paths, lawns and beds: OpenStreetMap (map.json), in metres of the traced picture like shapes.py.
import json
from shapes import *
import shapes as _then
from shapely import affinity
from rasterio.warp import transform
NAME='mctoday'; TODAY=True
_d=json.load(open('map.json'))['elements']; _n=[e for e in _d if e['type']=='node']; _x,_y=transform('EPSG:4326','EPSG:26917',[e['lon'] for e in _n],[e['lat'] for e in _n])
_N={e['id']:(a-328833.294-SHIFT[0],c-4688451.433-SHIFT[1]) for e,a,c in zip(_n,_x,_y)}
_W=[(e['id'],e.get('tags',{}),[_N[q] for q in e['nodes'] if q in _N]) for e in _d if e['type']=='way']
_I={i:p for i,_,p in _W}
LAWN_PARK=[(-108,190.6),(-106,190.5),(-102,176),(-92.5,152),(-85,134),(-77,112),(-69,92),(-61,70),(-55,55),(-50.5,43),(-46,33.5),(-41.5,26),(-35,18.5),(-29,12.5),(-24,8.6),(0,-.5),(20,-7.3),(40,-14.2),(58,-20.6),(64,-22.5),(69,-22.6),(74,-20.6),(82,-18),(95,-12),(110,-6),(130,1),(152,9),(155,12),(155,17),(147,37),(138,59),(131,75),(121,98),(112,121),(103,143),(97.5,158),(94.6,166),(92.3,175),(90,185),(87.5,189.5),(83,191.4),(78,192),(62,191.8),(45,191)]
WEST_NOW=[(-84.5,67.5),(-80,66.4),(-72.5,63),(-69.5,60.5),(-66.5,57),(-62,45),(-57,31),(-55.5,25),(-57,20),(-61,15),(-70,5),(-80,-6),(-87,-13),(-96,-24),(-104,-34),(-108.5,-37.5),(-110.5,-33),(-114,-30),(-120,-17),(-127,0),(-136,21),(-146,43),(-143,47.5)]
CORNER=[(-38.5,-5),(-36,-2.5),(-32,-3),(-28,-2),(-35,5),(-41,10.6),(-45,12.6),(-49,11.4),(-53,6),(-60,-3),(-70,-15),(-85,-33.5),(-100,-51.5),(-104.5,-59),(-104,-66),(-97,-73),(-91,-60),(-85,-49),(-78,-38),(-68,-28),(-57.5,-16.5),(-50,-18),(-41.3,-25.2),(-30,-20)]
FORE=[(-38.5,-5),(-36,-2.5),(-32,-3),(-20,-7),(0,-12.5),(20,-19),(38,-25.5),(48,-29.6),(57,-33.4),(62,-36.2),(66,-41),(60,-42),(50,-46),(38,-47),(31.7,-46.2),(-41.3,-25.2)]
FILLS=unary_union([P(LAWN_PARK),P(WEST_NOW),P(CORNER),P(FORE)]).buffer(.05)
_gone=('garden','median','forecourt','refuge','small','west','park','long','east')
b={k:v for k,v in _then.b.items() if k not in _gone}
b['garden']=P(FORE); b['refuge']=P(CORNER); b['west']=P(WEST_NOW); b['park']=P(LAWN_PARK); b['forecourt']=b['garden']
GARDEN=FORE
_in=P(LAWN_PARK).buffer(-.3)
_area=lambda keep:unary_union([P(p) for i,t,p in _W if len(p)>3 and p[0]==p[-1] and keep(t)]+[Polygon()])
BEDS=unary_union([_area(lambda t:t.get('leisure')=='garden').intersection(unary_union([_in,P(FORE)]))]); STRIP=Polygon()
_wide={1158976268:8.4}; _walk=[]
for i,t,p in _W:
    if t.get('highway') in('footway','path','pedestrian') and len(p)>1 and t.get('footway') not in('crossing',) and not(p[0]==p[-1] and t.get('area')=='yes'): _walk.append((_wide.get(i,3.6 if t['highway']=='path' else 2.4),p))
PROMENADE=WAY(_I[1158976268],8.4,2)
_paths=unary_union([WAY(p,w,1) for w,p in _walk])
BEDS=BEDS.difference(PROMENADE)
SLABS=[PROMENADE.intersection(_in),P(FORE),_paths.difference(BEDS),_area(lambda t:t.get('highway')=='pedestrian' and t.get('area')=='yes'),CORNER_WALK:=P(CORNER).intersection(LineString([(-41,10),(-49,9),(-104,-58)]).buffer(3.4)),
 WAY([(-F,225),(-46,224.6)],5),WAY([(-26,224.3),(74,223.8)],5),WAY([(95,223.2),(F,221.5)],5),WAY([(-F,188.5),(-124,188.5)],4.5),WAY([(110,187.6),(F,186)],4.5)]
SEATS=[]; BROKEN=[]; CUTS=[]
TREES=[]
# --- the course: the streets around the park against the clock, with a wave on the wide avenue
def _chain(ids):
    o=[]
    for i in ids: p=_I[abs(i)][::1 if i>0 else -1]; o+=p if not o else p[1:]
    return o
_s=lambda p,a,c:[p[0]] and list(__import__('shapely.ops',fromlist=['substring']).substring(LineString(p),LineString(p).project(Point(a)),LineString(p).project(Point(c))).coords)
STREETS=dict(vernor=_chain([545955398,8734946]),michigan=_s(_chain([-545955397]),(-122,209),(93,204)),st14=_chain([872794759,8740526,1026972124,663080494,663080493]),dalzelle=_chain([1158976258]),lacombe=_chain([-40467054]),st15=_I[1168882652][::-1],s14=_I[1168882654])
def _course():
    s=STREETS; shift=lambda p,o:list(LineString(p).parallel_offset(abs(o),'left' if o>0 else 'right',join_style=2).coords)
    ring=s['vernor']+s['michigan'][1:]+s['st14'][1:]+shift(s['dalzelle'],-2.6)+s['lacombe'][1:]
    g=Polygon(ring).buffer(0).buffer(-15,quad_segs=24).buffer(15,quad_segs=24); r=g.exterior; r=LineString(list(r.coords)); p=[np.array(r.interpolate(k).coords[0]) for k in np.arange(0,r.length-3,6.)]
    if g.exterior.is_ccw is False: p=p[::-1]
    out=[]
    for e,n in p: # on Michigan Avenue from side to side
        if n>196 and -92<e<66: k=(66-e)/158; n+=7.6*np.sin(np.pi*3*k)*np.sin(np.pi*k)**.35
        out.append((float(e),float(n)))
    i=min(range(len(out)),key=lambda k:(out[k][0]+18)**2+(out[k][1]+.5)**2) # it starts in front of the station
    return out[i:]+out[:i]
COURSE=_course(); LANE=8.4
SHOW=(1.5,117.6) # middle of the round lawn
