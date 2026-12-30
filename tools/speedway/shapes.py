# Irwindale Speedway as Formula Drift used it: walls, lines and buildings, first by hand on the pictures of the laser scan (fetch.py), then moved onto the scan itself by snap(). docs/irwindale.md
# Metres east and north of UTM 11 409087.709, 3774702.522, as in tools/burnyard/, which lies 180 m further east.
import numpy as np
from scipy.ndimage import gaussian_filter1d,map_coordinates,gaussian_filter
from scipy.interpolate import CubicSpline
# walls: [east, north], the race track on their left side
OUTER=[(-219,-63),(-205,-69),(-190,-74),(-160,-78),(-140,-80),(-120,-79),(-100,-74),(-80,-62),(-65,-48),(-55,-30),(-51,-10),(-51,5),(-55,22),(-64,42),(-80,60),(-100,78),(-120,88),(-145,101),(-170,113),(-200,126),(-214,134)] # from the gate in the back straight round the big bank to the end of the stands
WEST=[(-228,141),(-245,143),(-260,145),(-275,146),(-300,142),(-320,134),(-340,118),(-352,100),(-359,80),(-361,60),(-357,40),(-345,18),(-327,0),(-300,-20),(-265,-37),(-240,-49),(-220,-58),(-200,-67)]
INNER_W=[(-240,114),(-262,110),(-280,101),(-297,83),(-305,60),(-305,40),(-300,22),(-288,6)]
INNER_E=[(-148,-45),(-130,-35),(-118,-22),(-107,-5),(-105,20),(-112,42),(-124,62)]
def even(p,step=1.,closed=False):
    p=np.asarray(p,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(2,int(round(s[-1]/step))+1); u=np.linspace(0,s[-1],n); return np.c_[np.interp(u,s,p[:,0]),np.interp(u,s,p[:,1])]
def curve(p,step=1.):
    p=np.asarray(p,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; c=CubicSpline(s,p); return even(c(np.linspace(0,s[-1],int(s[-1]*4))),step)
def frame(p): t=np.gradient(p,axis=0); t/=np.hypot(*t.T)[:,None]; return t,np.c_[-t[:,1],t[:,0]] # along, to the left
def snap(p,field,box,reach=3.,smooth=4.,rounds=3):
    """p moved sideways to where field (a picture, high where the thing is) has its weight"""
    X0,X1,Y0,Y1,G=box; q=curve(p); o=np.arange(-reach,reach+.01,.2)
    for r in range(rounds):
        t,n=frame(q); a=q[:,None]+n[:,None]*o[None,:,None]; v=map_coordinates(field,[(Y1-a[...,1])/G-.5,(a[...,0]-X0)/G-.5],order=1,mode='nearest'); v=gaussian_filter1d(v,2,axis=0,mode='nearest'); w=np.maximum(0,v-np.quantile(v,.6,1)[:,None])**2; k=w.sum(1); off=np.where(k>1e-9,(w*o).sum(1)/np.maximum(k,1e-9),np.nan); i=np.arange(len(q)); ok=~np.isnan(off); off=np.interp(i,i[ok],off[ok]); q=even(q+n*gaussian_filter1d(off,smooth if r else 8,mode='nearest')[:,None]); o=o*.7
    return q
# --- the lap. The course of Formula Drift, from its own two drawings (2011: the way through the infield, 2015: zones and clips), laid over the scan; from their finish it goes on over the back straight of the inner oval to the start
LANE=13.
def course(W):
    """W: the walls after snap(). The middle of the lane, metres, once around."""
    off=lambda w,d,a,b: (lambda t,n:(w+n*d)[a:b])(*frame(w)); near=lambda w,p:int(np.argmin(np.hypot(*(w-np.asarray(p,float)).T)))
    west,outer,iw,ie=W['WEST'],W['OUTER'],W['INNER_W'],W['INNER_E'][::-1]; E=LANE/2+1.
    a=off(west,E+.4,near(west,(-272,-34)),near(west,(-232,-53)))[::8]                 # run-up along the wall
    b=off(outer,E,near(outer,(-172,-77)),near(outer,(-103,80)))[::9]                  # Outside Zone 1: all round the big bank
    c=np.array([(-131,84.2),(-146,81),(-160,79.4),(-174,81.6),(-188,87.6),(-203,95),(-219,101.6)]) # past the stands, Inside Clip 1 at the finish line
    d=off(iw,E,near(iw,(-247,112)),near(iw,(-299,20)))[::8]                           # Outside Zone 2 along the inner bank
    e=np.array([(-283,16.5),(-271,11.2),(-257,9.8),(-243,12.4),(-231,19),(-221.5,29),(-213,41),(-203,52),(-190,60),(-175,65.2),(-159,67),(-144,64.6)]) # Inside Clip 2, then the other way through the infield
    f=off(ie,-E,near(ie,(-118,55)),near(ie,(-133,-38)))[::8]                          # the inner bank in the east
    g=np.array([(-153,-39.6),(-168,-41),(-184,-39),(-200,-34),(-216,-27),(-231,-19.6),(-245,-12.4)])
    m=np.array(CENTRE); r=RADIUS; h=np.array([m+r*np.array([np.cos(t),np.sin(t)]) for t in np.radians(np.arange(60,241,20))])
    p=np.r_[a,b,c,d,e,f,g,h]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[p,p[:1]],axis=0).T))]; k=CubicSpline(s,np.r_[p,p[:1]],bc_type='periodic'); q=even(k(np.linspace(0,s[-1],6000)),.5)[:-1]
    return np.c_[gaussian_filter1d(q[:,0],8,mode='wrap'),gaussian_filter1d(q[:,1],8,mode='wrap')]
CENTRE,RADIUS=(-268,-14.5),10.5

# --- the ground: closed lines, [east, north]. What is inside comes in this order, the first wins
GRASS_AT=[(-318,70),(-92,5)] # the two islands between the ovals are cut out of the scan's brightness (make.py), these points lie in them
WHITE_OUT=[(-134,76.6),(-120,68),(-107,60),(-92,48),(-80,31),(-72,12),(-70,-4),(-73,-20),(-82,-38),(-97,-51),(-115,-59),(-138,-62),(-160,-60),(-180,-54),(-200,-46),(-220,-38),(-240,-29.5),(-260,-20),(-280,-11),(-296,-1),(-310,9),(-322,20),(-333,36),(-340,52),(-343,70),(-340,90),(-330,105),(-316,116),(-300,123),(-280,127),(-262,126),(-240,122),(-220,115.5),(-200,106),(-180,97),(-157,87)] # the white line at the foot of the big oval, all the way round
WHITE_IN=[(-199,80),(-215,88),(-230,93.5),(-243,95),(-262,91),(-277,80),(-286,65),(-288,45),(-284,30),(-275,16),(-260,5.5),(-248,-1),(-225,-10.6),(-200,-21.5),(-180,-29),(-165,-30.5),(-150,-28),(-137,-20),(-128,-8),(-124,5),(-123,20),(-126,35),(-138,49),(-159,63.5),(-180,73)] # the one round the infield
SLAB=[(-226,14),(-219,14.5),(-214,10),(-196,3.5),(-199,-4.5),(-204,-7),(-222,-1.5),(-231,2.5)] # concrete round the light pole in the infield, for cameras and judges
PALE=[[(-92,86),(-76,72),(-60,52),(-48,30),(-41,10),(-38,-4)]] # a band of concrete, 2.6 m wide, round the east
CONCRETE=[[(-207,131),(-118,89),(-113.5,94),(-106,118),(-88,126),(-64,140),(-150,181),(-186,197),(-200,197),(-195,160)],[(-90,88),(-82,78),(-76,84),(-80,108),(-66,139),(-72,141),(-88,108)],[(-46,-13),(-36,-12),(-28,-20),(-30,-38),(-42,-60),(-56,-53),(-50,-30)]] # round the grandstand, the walk east of it, round the house in the east
SAND=[[(-402,0),(-347.6,-23.2),(-300,-42.6),(-260,-59.2),(-220,-76),(-208,-81),(-171,-97.2),(-130,-114),(-80,-135),(-70,-139.5),(-70,-160),(-402,-160)],[(-326,168),(-352,153),(-369,132),(-382,105),(-392,72),(-392,38.6),(-383,15),(-372,5),(-370,9),(-379,25),(-382,52),(-380,78),(-374,102),(-365,125),(-354,142),(-337,155),(-323,165)]] # the gravel pit in the south, the unpaved way round the west
HEDGES=[[(-309,171),(-290,173),(-272,172),(-258,166),(-240,157),(-224,150),(-209,142)],[(-208,-87),(-190,-95),(-170,-104),(-150,-112),(-130,-121),(-110,-129),(-92,-136)]] # trees in rows, their height is the scan's
# --- paint
BARS=[[(-180,-54.5),(-184.6,-72)],[(-228,137.5),(-233,121)],[(-99,53.3),(-87.5,66)],[(-222,99),(-224.5,92)],[(-184,-30),(-185,-33.5)],[(-275,16.4),(-265,17.6)]] # white lines across, as the scan shows them
FAINT=[[(-216,90),(-207,79),(-205,64)],[(-198,44),(-192,30)],[(-176,24),(-164,-10)],[(-175,-16),(-168,-30.5)],[(-243,40),(-229,44)],[(-215,50),(-208.5,51.5)],[(-184,46),(-180,48)]]
OLD=[[(-312,7),(-300,-1.5),(-285,-10),(-270,-15)],[(-296,8),(-286,-3),(-272,-12)],[(-219,-35),(-200,-43),(-180,-48),(-160,-49.5),(-148,-48)],[(-153,-58),(-138,-59),(-120,-56),(-104,-49.5)],[(-246,118.5),(-227,113)],[(-240,109.5),(-220,108.5)],[(-205,105),(-181,93)],[(-172,95),(-150,86)]] # other lines, worn away here and there
CHECKERS=[[(-166.2,110.5),(-182.2,74),2.6,4],[(-208.5,72.2),(-196.6,75.6),3.0,3]] # start and finish of the oval; a second one in the infield: [from, to, how wide, squares across]
STRIP_LINES=[[(-346,-17),(-220,-65.5),(-172,-84.5),(-60,-130)]] # of the drag strip that runs along the south
# --- what stands there
STAND=dict(a=(-195.9,131.3),b=(-116.3,95.5),deep=25.,low=1.2,high=13.6,roof=24.6,back=38.) # front edge and measures of the grandstand, metres; behind the last row the suites, up to roof
TOWER=[(-143,150),5.,4.4] # its lift and stairs at the back
MASTS=[(-283.2,101.6),(-302.5,77.9),(-309,48.1),(-303.8,22.7),(-102.4,20.5),(-107.6,-10.3),(-126,-35),(-148.3,-47.4)] # floodlights round the inner oval, 21 m
POLES=[(-217.6,6,32.7),(-63.9,92.9,30.3),(-358.1,103.4,18)] # taller ones
FLAGMAN=(-165.2,111.2) # the starter's stand above the wall
BOARDS=[[6.4,[(-357.2,105),(-362,90),(-364.9,70),(-363.4,52),(-359.6,38),(-352.4,24),(-343,11),(-331.5,-2.6)]],[5.2,[(-168,-81.2),(-150,-84.4),(-135,-85.4),(-118,-83.6),(-101,-79.4),(-84,-70.6),(-69,-58.8)]],[4.3,[(-347.6,-21.4),(-300,-41),(-260,-57.6),(-220,-74.4),(-171,-95.6)]]] # walls of advertising: [height, line]
HOUSES=[[-171.7,176.2,35.4,11.6,-23.6,3.8],[-97.9,143.3,35.3,11.6,-23.6,3.8],[-44.4,-37.4,26,14.8,68.6,4.4],[-72.4,-72.6,13,10.5,-24,2.9],[-316,145,13,6.4,25,2.9],[-57,-59.5,11,5.4,-24,4.3]] # [east, north, long, wide, turn in degrees, high]
BLEACHER=[-301.5,153,13.2,9.2,15,5.7]
LORRIES=[[-341,128.6,12.5,3,39],[-365,97.5,7,3,78],[-373.5,77,13.8,3,-10],[-371,72.6,12.5,3,-6],[-365.1,29.9,7.5,3.1,12],[-361.5,23,6.6,3,10],[-396.6,11.8,8.2,2.8,-28],[-348.9,-5.8,12.8,3.2,-24],[-337.6,-10.8,8.4,3,-18],[-342,4.6,7,3,-40],[-399.4,96.1,6.7,3.1,-24]] # trailers of the teams in the west
PALMS=[(-41.5,-13.8,11),(-27.5,-55,12),(-39,-81.5,12),(-45.5,-95.5,12.5),(-52.5,-110,12.5),(-22.5,-40,10)]
TREES=[(-84,97,4),(-84.7,85.3,4.3),(-78.5,109,4),(-77.5,113.4,4.4),(-75.6,117,4),(-74,121.2,4.6),(-71.6,126,3.6),(-69.8,130,4),(-67.2,134.9,4.7),(-60,136.6,4.2),(-153.6,159,4),(-147.4,155.4,4.6),(-193.4,157.6,3),(-189,155.6,3),(-128.5,147,3)]
