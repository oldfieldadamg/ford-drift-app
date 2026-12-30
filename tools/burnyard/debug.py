# Draws the shapes over the picture they were traced on: python3 debug.py <picture as rect.py made it> <x0> <y1> <pixels per metre> <out>
import sys,cv2,numpy as np,shapes as S
im=cv2.imread(sys.argv[1]); x0,y1,s=map(float,sys.argv[2:5]); q=lambda p:np.array([[(x-x0)*s,(y1-y)*s] for x,y in p]).round().astype(int)
def draw(g,c,w=1):
    for p in getattr(g,'geoms',[g]): cv2.polylines(im,[q(p.exterior.coords)],True,c,w)
draw(S.ROAD,(255,255,0)); [draw(g,(0,255,0)) for g in S.STRIPS]; draw(S.PLAZA,(180,130,255)); draw(S.NORTH,(180,130,255)); draw(S.INSIDE,(255,255,255)); draw(S.BLACK,(0,0,255)); draw(S.SOUTH_WAY,(0,0,255)); [draw(g,(0,200,255)) for g in S.SLABS]; [draw(g,(0,140,0),2) for g in S.BEDS]; draw(S.SKID,(0,0,255))
from shapely.geometry import box; from shapely import affinity
R=lambda x,y,a,l,w:affinity.rotate(box(x-l/2,y-w/2,x+l/2,y+w/2),a)
for x,y,a,f,l,k in S.CONTAINERS: draw(R(x,y,a,f*.3048,2.44),(255,0,255) if l==0 else (255,255,255),2)
draw(R(*S.TRAILER,12.2,2.6),(0,255,255),2)
for x,y,a,k in S.MOTORHOMES: draw(R(x,y,a,7.6,2.4),(0,165,255),2)
for r in S.RAIL+list(S.PAD_WALL): cv2.polylines(im,[q(r)],False,(255,120,0),2)
for x,y in S.PALMS: cv2.circle(im,tuple(int(v) for v in q([(x,y)])[0]),5,(0,255,120),2)
for x,y,h in S.TREES+S.SHRUBS: cv2.circle(im,tuple(int(v) for v in q([(x,y)])[0]),7,(0,80,0),2)
for a,b in S.BLEACHERS: cv2.line(im,*[tuple(int(v) for v in t) for t in q([a,b])],(0,0,255),3)
cv2.polylines(im,[q(S.COURSE)],True,(255,0,0),2); cv2.polylines(im,[q(S.OFFICE)],True,(255,0,0),2); cv2.imwrite(sys.argv[5],im)
