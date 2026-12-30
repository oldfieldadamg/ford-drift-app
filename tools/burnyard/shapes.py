# The burn yard at Irwindale Speedway as it was in 2019 and 2020: the paved yard between shipping containers and concrete barriers, the plaza, planters and road around it, the skid pad beside it.
# Traced by hand on aerial pictures of 2020 and 2023 laid over the USGS laser heights; what stands there follows films of 2019 and 2020. docs/burn-yard.md
# Metres east and north of 34.1092 N, 117.9857 W, as on the picture; SHIFT moves them onto the map (the picture lies 14 m too far north there).
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
SHIFT=(-3.2,-14.)
P=lambda p:Polygon(p).buffer(0)
LINE=lambda p,w:LineString(p).buffer(w/2,cap_style=2,join_style=1,quad_segs=2)
F=400
ROAD_W=[(-1,130),(-4,114),(-9,104),(-12,96),(-14,85),(-14.7,65),(-13.4,45),(-10.4,25),(-8.2,10),(-7.6,0),(-10,-12),(-14,-25),(-19,-36),(-27,-53),(-38,-79),(-50,-110),(-62,-140)]
ROAD_E=[(18,130),(12,113),(6,100),(2.8,85),(1.2,65),(2,50),(4,35),(6.3,18),(6.8,5),(5.6,-8),(2,-22),(-2,-34),(-6.5,-46),(-12,-60),(-24,-88),(-34,-112),(-46,-140)]
ROAD=P(ROAD_W+ROAD_E[::-1])
def beside(l,w,a,b):
    """a strip w metres wide on the outer side of a curb, for north between a and b"""
    s=LineString(l); return s.buffer(w,cap_style=2,join_style=1,quad_segs=2).difference(ROAD.buffer(.01)).intersection(box(-F,min(a,b),F,max(a,b)))
STRIPS=[beside(ROAD_W,3.2,9.5,113),beside(ROAD_W,3.2,-110,-4),beside(ROAD_E,3.6,18.5,103),beside(ROAD_E,2.8,-47,18.5)]
PLAZA=P([(25.5,40),(66,22.5),(57.5,1),(70.5,-5),(50,-56.5),(36,-51),(29,-74.5),(-11,-59),(-7.6,-50),(-3,-37),(2,-24),(6,-8),(8,4),(9.6,15),(20,16)])
NORTH=P([(33,98),(115,66),(106,40),(24,74)]) # the slab north of the yard with the film crew's trailers
# --- the yard: old asphalt under rubber, light concrete along the containers
INSIDE=P([(12.4,15),(18.6,15),(31,10.6),(45.6,5.4),(26.6,-46.6),(13,-41),(1.2,-36.4),(5.6,-22.8),(9.4,-10),(10.6,2)])
BLACK=P([(17.4,12.6),(19.5,11.2),(29,9.6),(37,7.6),(42.2,4.4),(43.4,2),(41.6,-3.5),(26.2,-46),(19,-44.6),(13.5,-40),(9.6,-34.5),(8.2,-29),(8.6,-22),(11.2,-15),(15,-9),(16.2,-3),(15.8,6)])
SOUTH_WAY=P([(13,-41),(26.6,-46.6),(24.6,-52),(21,-58.4),(14,-61),(9,-58),(10,-49)]) # the way out through the plaza
SLABS=[P([(12.6,14.6),(16.4,13.6),(15.4,5),(15.8,-6),(13.6,-8.4),(10.2,-9.4),(11,2)]),P([(18.6,14.6),(31,10.4),(29,9.4),(19.5,11.2)]),P([(1.6,-36),(5.4,-24),(8,-26),(8.4,-31),(10.5,-37),(13,-40.6)])]
# --- raised beds with trees: a curb of concrete, 45 cm
BEDS=[P([(23,15.6),(29,32.5),(41,27.4),(36.4,14),(33,11.6)]),P([(46.4,7.6),(51,23),(61.4,18.4),(55.2,2)]),P([(-6,-53),(0.4,-39.4),(9.4,-43),(5.6,-59)]),P([(14.6,-62.4),(25,-67),(33.4,-50.6),(29,-47.6),(24,-49.6)]),
 LINE([(69,-4),(50.6,-49)],2.2).intersection(box(56,-40,80,-6)),P([(41.5,-44.4),(51,-48.6),(53,-44.6),(43,-41.6)])]
SKID=P([(97.5,.2),(178.5,-39.6),(152.5,-99.5),(140,-94),(134,-89.6),(118,-89.4),(108,-83),(100,-74.4),(71.5,-61.6)])
# --- what stands there: [east, north] of the middle, turn of its long side from east to north in degrees
import math
way=lambda a,b:math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
CONTAINERS=[ # x, y, turn, feet long, level (0 on the ground, 1 on others), look
 (10.6,8.6,83,40,0,'mural-red'),(9.4,-4.1,83.5,40,0,'plain'),(7.1,-16.3,72,40,0,'tags'),(3.0,-28.2,69,40,0,'mural-teal'),(6.9,-39.2,-21,40,0,'mural-violet'),
 (11.7,-9.5,70,20,0,'badge'),
 (25.0,13.2,-22,40,0,'name'),(16.4,17.1,-4,40,1,'bridge'),(10.6,17.6,-4,10,0,'plain'),
]
RAIL=[[(31.6,10.4),(38,8.6),(45.8,5.6),(41.8,-5.4),(37.8,-16.4),(33.8,-27.3),(29.8,-38.2),(27,-46.6)],[(24.2,-48.6),(21.4,-52.6),(18.6,-57.4)],[(12.4,-43.6),(9.4,-48.4)]]
TRAILER=(20.6,-20.8,66) # on the picture 2 m further east; both places are on films, and this one leaves a lane on either side
MOTORHOMES=[(36.2,-14.7,69.6,'smooth'),(33.0,-22.4,69.8,'ribbed'),(29.9,-30.4,70,'awning')]
BLEACHERS=[((52.6,-2.8),(50.2,-9.9)),((49.6,-11),(45.8,-20.6)),((45.2,-21.8),(40.6,-32.8)),((40.2,-33.8),(38,-39.2))] # the front edge of each, seen from the yard; 12.6 m deep
PALMS=[(-16,95),(-17,80),(-17.6,66),(-16.4,52),(-15,37),(-12.8,22),(-13.4,-14),(-21,-30),(-29.4,-49),(-37,-67),(-45,-85),(-53,-104),(5.6,89),(4,78),(3.6,66),(4.6,53),(5.8,40),(8.4,26),(8,5.4),(6.4,-10),(0.4,-35),(17.4,21.6),(48.6,.2),(45.8,-7.4),(41.8,-14.8),(33.4,-39.4),(37.6,-27.4),(17.6,-49.6)] # the last one stands in a round tub on the way out
TREES=[(26.5,29,7.5),(33,28.6,8),(38,26,7),(27.5,22,7.5),(27,17.6,6.5),(34.5,18.6,4.5),(50.4,20.4,7),(56.6,17.4,6.5),(51.4,11.4,8.5),(55,10.4,8),(52,5.6,7),(-3,-46,8),(1.4,-50.4,8.5),(4,-45,7),(2.4,-56,7),(-3,-53,6),(27.6,-52.4,8.5),(24,-59.6,8.5),(18.4,-62,7.5),(30,-49.6,6)]
SHRUBS=[(66.4,-9.4,3.6),(64.4,-14.4,3),(61.2,-23.6,3.4),(58,-31.4,3.2),(56,-36.8,2.6),(45.6,-45,3.4),(49.6,-46,3)]
PAD_WALL=[(153.6,42),(140,10),(116.6,-46.4),(143.8,-61),(138,-76.6)],[(116.6,-46.4),(99.6,-87.4),(104.6,-89.6)] # the white barriers of the skid pad
OFFICE=[(-43,-2.4),(-27.6,-8.4),(-39.4,-39.4),(-54.4,-33)] # tickets, under a pale blue roof
def _at(u,v): c,k=math.cos(math.radians(TRAILER[2])),math.sin(math.radians(TRAILER[2])); return TRAILER[0]+u*c+v*k,TRAILER[1]+u*k-v*c # along the trailer to the north, across it to the east
from shapely.geometry import Point
COURSE=list(unary_union([Point(*_at(19,-.6)).buffer(8.2,quad_segs=32),Point(*_at(-10.5,-.5)).buffer(7.1,quad_segs=32)]).convex_hull.exterior.coords)[:-1] # around the trailer: against the clock, as most of the films
LANE=6.
