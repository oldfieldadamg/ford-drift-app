"""USAIR Motorsports Raceway, Shawano, Wisconsin, with all of its layouts: writes app/data/tracks/survey-usair.json. docs/usair.md says where everything comes from.
Roads and heights are those of the laser scan of November 2015 (USGS, public domain), whose points tell asphalt from grass. What stands there is traced on aerial photos of 2023 to 2026 (only looked at, none of them is in the game).
Metres, x east and y south of a point in the northwest. python3 usair.py [picture.png], in a folder of its own, where it keeps what it downloads. pip install numpy scipy pillow pyproj shapely rasterio laspy[lazrs]"""
import json,sys,os,numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import Polygon,LineString,Point
from ground import *
P=Place('usair','EPSG:26916',(377880,4959060),(500,430),(0,10,480,430),'USGS_LPC_WI_Shawano_2015_LAS_2017',['WI_Shawano_2015/TIFF/USGS_one_meter_x37y496_WI_Shawano_2015.tif'])
px=lambda *p:[(x/2.8,y/2.8) for x,y in p]
REGION=px((112,505),(365,492),(385,505),(430,468),(500,452),(640,415),(760,340),(815,300),(840,235),(890,180),(960,110),(1010,85),(1060,85),(1160,190),(1250,285),(1190,335),(1150,400),(1155,450),(1110,500),(1062,540),(1010,640),(1000,700),(985,770),(1010,800),(1075,900),(1050,912),(1035,890),(1035,960),(1000,1000),(1090,1030),(1080,1048),(960,1032),(900,1050),(830,1030),(760,985),(640,1070),(400,1152),(240,1140),(222,1070),(155,1015),(145,900),(140,760),(112,650))
PADDOCK=[(336,198),(344,190),(350,191),(360,200),(356,214),(350,226),(340,238),(346,248),(350,250),(347,262),(346,270),(340,281),(333,291),(325,301),(315,305),(298,307),(285,304),(277,296),(274,288),(276,277),(280,267),(283,258),(281,248),(285,240),(293,235),(302,230),(312,222),(321,214),(328,207),(334,200)] # paved by 2026
PITLOT=[(137,176),(155,166),(188,150),(230,141),(252,132),(292,102),(297,80),(312,64),(310,70),(302,84),(299,100),(301,118),(312,113),(318,121),(308,130),(300,139),(284,158),(270,167),(255,175),(238,180),(236,190),(212,196),(210,184),(200,190),(192,195),(154,205)] # behind the building for tech, whose shadow hides it from the laser
YARD=[(318,118),(337,103),(396,144),(400,152),(388,178),(374,186),(363,170),(353,162),(347,168),(343,160),(349,146),(349,139),(337,126),(331,122)] # tables, stage and the bumper cars of the old amusement park
DRIVE=[(400,140),(418,143),(428,160),(420,163),(413,170),(414,186),(420,205),(430,212),(432,225),(424,228),(412,212),(404,198),(398,188),(390,186),(376,198),(392,182),(402,180),(412,158)]
SPOTS=[[(316,303),(326,302),(328,312),(321,323),(314,320),(319,310)],[(338,242),(353,222),(361,228),(347,250),(342,250)],[(341,248),(351,250),(351,270),(341,285)]] # patches at the rim of the paddock that the scan of 2015 has as grass or walls
MOUTH=[(428,107),(441,105),(446,96),(464,115),(450,109),(443,111),(430,127),(415,135)]
# ---- the laps, drawn on the aerial photos; middle() moves them into the middle of their road
TOWER=[(229,287),(240,278),(250,269),(260,258),(268,247),(273.5,235),(273,224),(267,214),(257,208),(245,206.5),(232,207.5),(220,213)]
INNER=[(161.5,283),(162,270),(164,258),(170,250),(178,247.5),(188,250.5),(197,257),(206,268),(213,279),(218.5,286.5)]
CORNER=[(62.5,285),(61.5,320),(60.5,345),(63.5,356),(70,360),(77,357.5),(91,339.5),(105,324),(115.5,317),(124,321.5),(128.5,325),(135,333)]
BANK=TOWER+[(190,222),(170,226),(152,220),(139,212),(131,202),(122,190),(110,184.5),(60,184.5),(52,188),(49,200),(51,230),(57,247)]
HOOK=[(115,368.5),(103,367),(90,374),(86.5,385),(100,401.5),(120,404.5),(140,407),(160,402.5),(180,394),(200,383),(220,370.5),(240,356),(250,350.5),(258,346),(270,343.5),(282,344.5),(292,348.5),(302,355.5),(309,362),(320,365),(328,361),(337,354),(348,343),(358,333),(361,325),(360,320),(353,314.5),(345,317),(336,326),(328,335.5),(318,338.5),(305,333),(295,326.5),(285,320),(270,316.5),(255,314.5),(240,314),(228,315),(221.5,322),(219.5,334),(214,346),(203,354),(190,354)]
WEST=[(94,284),(106,291),(117,291),(127,285.5)]
def ring(cx,cy,a,b,turn,n=40): t=np.arange(n)/n*2*np.pi; c,s=np.cos(turn),np.sin(turn); return [(cx+a*np.cos(v)*c-b*np.sin(v)*s,cy+a*np.cos(v)*s+b*np.sin(v)*c) for v in t]
LAPS=dict(
 usair=BANK+[(62,263)]+CORNER+[(148,336.5),(156,331),(162,322),(164.5,310),(163.5,297)]+INNER,
 usairmid=HOOK+[(175,350.5),(160,357),(155,360),(149,370),(140,374),(128,372)],
 usairfull=BANK+[(62,252),(68,254),(76,251),(84,236),(90,225),(99,221),(106,226.5),(114,234),(122,243),(129,251),(134,261),(135,271),(131,279),(127,285.5),(117,291),(106,291),(94,284),(83,276.5),(74,271),(66,274)]+CORNER+[(142,344),(149,358),(149,367),(141,373.5),(128,372)]+HOOK+[(180,350),(174.5,342),(169,330),(166,318),(163.5,300)]+INNER,
 usairoval=TOWER+[(212,214),(195,221),(181,232),(174,246),(172,262),(172.5,280),(178,294),(190,305),(203,307.5),(214,302),(222,292)],
 usairpits=[(168.5,240),(166.5,232),(160,225),(150,218.5),(139,211),(131,201),(122,190),(110,184.5),(60,184.5),(52,188),(49,200),(51,230),(58,247),(62,260),(69,269),(80,274.5)]+WEST+[(136,278.5),(148,277.5),(158,273),(165,263),(168.5,251)],
 usairpad=ring(382,100,18.5,13.5,-.75))
SAID=dict(usair='Around the hill, past the pits and through the low northwest, the lap that Final Bout runs on this side.',usairmid='The southern loop: chicane, hairpin and the long straight below the hill.',usairfull='All of it, about a mile: both loops joined over the diamond in the middle.',usairoval='Around the hill with the tower: two bends and two short straights.',usairpits='Past the pits and back over the inner road.',usairpad='Donuts and figure eights in the front lot, around cones.')
NAME=dict(usair='Advanced',usairmid='Intermediate',usairfull='Full Course',usairoval='Oval',usairpits='Pit Side',usairpad='Skid Pad')
START=dict(usair=((229,287),(268,247)),usairmid=((120,404.5),(240,356)),usairfull=((120,404.5),(220,370.5)),usairoval=((229,287),(268,247)),usairpits=((95,184.5),(62,184.5)),usairpad=((395,87),(395,87)))
# ---- rows of tires across the roads that a layout leaves out
T=dict(tn=[(175.5,232),(181,230),(190,228),(196,227)],tn2=[(198,226.5),(205.5,224.5)],ts=[(176.5,235),(178,240),(180.5,242),(188,243.5)],chute=[(167,234),(175.5,233.5)],j1=[(163,232),(166,235),(167,241),(164,247)],top=[(117,199),(110.5,209)],j2=[(68,248.5),(71,257.5)],j4=[(74,267),(75,280)],j36=[(153,272.5),(153,283.5)],w=[(169,262),(179.5,262)],link=[(226,221),(231.5,222)],link2=[(209,251),(214,254)],j7n=[(212,300),(221.5,304.5)],j7s=[(217,317),(233,308)],
 west=[(139.5,344),(147,342.5)],east=[(163.8,330.5),(172.5,330)],west2=[(145,332.5),(147.5,341)],west3=[(160.5,324),(163.5,329.5)],mid=[(267,326),(276,326)],mid2=[(266,336),(276,336.5)],j24=[(56.5,258),(67,259)],
 pit=[(163.5,231),(167.5,220.5)],cen=[(160,254),(168.5,264)],ine=[(184,255),(190,246)],ine2=[(212.5,283),(221,283)],j7=[(214.5,314.5),(221.5,305)],a2=[(129.5,262),(139,258)],low=[(58,285),(67.5,285)],cen2=[(157,290),(167,290)],side=[(169,264),(174,252),(177,242),(175.5,232),(169,222)])
SHUT=dict(usair='tn tn2 ts chute j1 top j2 j4 j36 w link link2 j7n west east',usairmid='east west mid mid2 j7s',usairfull='j24 top j36 west2 west3 mid mid2 j7s w tn tn2 ts chute j1 link link2',usairoval='pit cen ine ine2 j7 link link2',usairpits='top j2 a2 low cen2 side',usairpad='')
# ---- what stands there: rows of tires [color, rows, layers, line]
BLUE,WHITE,YELLOW,BLACK,MIX=range(5)
ROWS=[[BLUE,1,2,[(38,191),(40,184),(43,181),(48,179),(55,177),(62,175),(70,175.5),(80,175.3),(90,174.3),(107,173)]],[BLUE,1,2,[(36,195),(38,200),(38.5,210),(37.5,215),(38,221),(39.5,228)]],
 [MIX,1,2,[(218,204),(224,202),(232,200),(240,198.7),(250,198.4),(258,200),(266,203),(273,208),(279,214),(282,221),(283.5,228),(283.5,233)]],[BLUE,1,2,[(365,309),(369,316),(373,322),(375.5,330),(374.5,336),(371,341),(366,347),(361,352),(357,356)]],[BLUE,1,2,[(286.5,331),(291,336),(298,341.5)]],
 [BLACK,2,1,[(77.5,369),(84.5,363)]],[BLACK,1,2,[(83,370),(79.5,379)]],[BLACK,1,2,[(78,383),(80,390),(84,399),(91,405.5)]],[BLACK,3,2,[(315,381),(321,383)]],[YELLOW,2,2,[(233,306),(240,300.5),(247,295),(252,288)]],[WHITE,2,2,[(278.5,252),(277,258),(274,266),(269,274),(264,280)]],[YELLOW,1,2,[(182.5,260),(180.5,268),(180.5,278),(183,287),(187,294)]]]
FENCES=[[(45,175),(60,174.5),(122,170)],[(129,170),(136,177),(145,191),(154,206)],[(154,206),(170,196),(192,182.5)],[(172,213.5),(193,200),(205,192.5)],[(238,188),(255,192),(268,198),(276,206),(283,216),(288,226)],[(79,410),(110,411.5),(130,415),(150,416.5),(165,412),(185,407),(215,394),(235,380),(250,369),(262,359),(284,358)],[(246,303.5),(275,305.5),(290,309.5),(314,320),(321,324)]]
CURBS=[[(92,404),(110,408),(127,411)],[(235,367),(254,356.5),(271,348)],[(95,366),(105,361)],[(116,373),(128,377.5),(138,379)],[(163.5,329.5),(168.5,336),(170,344.5)],[(153.5,354),(149,349),(146,342.5)],[(233,308.5),(250,309),(270,311),(288,314)]]
BLOCKS=[[(292,316),(297,317.5),(302,320),(306.5,322.5),(311,325),(316.5,328),(321.5,330)],[(324,327),(326.5,322.5),(329,319)],[(285,240),(297,230.5),(309,221),(320,212),(332,201.5),(343,192)],[(280,262),(278.5,274),(277,285)],[(405,131),(419,119),(433,107)]]
DIRT=[[(300,368),(300,380),(285,385),(262,386),(225,395),(205,403),(203,404.5),(205,405.5),(260,404),(330,406),(370,400),(377,395),(372,390),(340,388),(327,386),(325,380),(330,373),(337,366)]]
FARM=[[(358,366),(400,378),(418,385),(420,410)],[(414,330),(418,385)]]
TREES=[('whitepine',125,223,15),('birch',142,225,9),('maple',384,211,10),('maple',361,210,9),('maple',356,220,9),('maple',366,219,9),('maple',320,155,8),('maple',327,166,8),('maple',334,176,8),('maple',360,187,9)] # single ones, as tall as the scan has them
STUMPS=[(76,200),(97,202),(121,217),(153.5,236.5),(154.5,245.5),(74,264),(105,265),(206,235.5),(225,251),(187,269),(76,336),(338,306),(100,385)] # of the lamps of the kart track, with stones around them
POND=[(366,262),(370,254),(379,251),(389,253),(395,260),(396,270),(392,280),(384,286),(375,285),(368,278),(365,270)]
DONUTS=[(382,100,5),(371,112,6.5),(396,92,4.5),(361,121,5),(384,96,8)] # circles of rubber in the front lot, x, y, radius
# woods that the tree heights miss, and how tall they are: hedges between the fields, around the pond, on the islands of the lots
hedge=lambda w,*l:[(float(x),float(y)) for x,y in LineString(l).buffer(w).exterior.coords]
GROVES=[(hedge(4,(450,158),(452,250),(451,330),(448,405)),9),(hedge(9,(357,238),(372,243),(392,238),(404,250),(403,280),(388,292),(368,290),(356,270)),12),(hedge(7,(309,82),(316,72),(324,74)),11),(hedge(6,(296,112),(301,100),(304,94)),11),(hedge(3,(232,414),(262,413),(300,411)),6),(hedge(4,(352,411),(400,409),(450,408)),7),(hedge(4,(460,408),(560,409),(740,412)),8),(hedge(4,(430,150),(452,152),(470,140)),6),(hedge(2.5,(124,170),(160,158),(200,142),(245,131)),7),(hedge(3,(36,180),(60,169),(118,164)),8)]
# fields as they lie around it, seen from far above: [color, outline]
FIELDS=[[[.42,.44,.17],[(456,178),(489,178),(690,305),(728,398),(456,400)]],[[.17,.33,.13],[(115,436),(553,436),(553,550),(688,567),(530,697),(520,722),(403,748),(402,798),(-34,805),(-154,712),(-264,660),(-262,480),(-160,480),(-140,528),(0,545),(100,494)]],[[.43,.38,.21],[(-330,436),(-96,440),(88,416),(560,412),(553,436),(115,436),(-80,446),(-160,480),(-262,480),(-326,462)]],[[.36,.24,.15],[(520,124),(676,284),(1078,14),(1064,-22),(944,-136),(715,-65),(634,5),(614,76)]],[[.2,.4,.15],[(0,-392),(430,-396),(430,-265),(292,-206),(277,-140),(132,-270),(0,-370)]],[[.2,.35,.12],[(-480,-210),(-482,0),(-622,60),(-622,106),(-386,160),(-196,160),(-196,-20),(-212,-185)]],[[.47,.43,.16],[(430,-712),(1146,-705),(922,-385),(1160,-325),(984,-212),(735,-214),(694,-285),(435,-287)]],[[.15,.23,.09],[(684,575),(525,705),(405,735),(405,802),(855,810),(855,752),(765,608)]],[[.2,.38,.14],[(700,300),(840,222),(838,403),(785,392)]]]
def rim(c):
    """a curb lies on the edge of the asphalt: what was read off a photo is moved there"""
    q=even(np.array(c,float),False,1.5)[0]
    for _ in range(12):
        d=P.at(P.sd,*q.T)-.35; g=np.c_[P.at(P.sd,q[:,0]+.5,q[:,1])-P.at(P.sd,q[:,0]-.5,q[:,1]),P.at(P.sd,q[:,0],q[:,1]+.5)-P.at(P.sd,q[:,0],q[:,1]-.5)]; g/=np.maximum(np.hypot(*g.T),.3)[:,None]; q=q-g*np.clip(d,-1,1)[:,None]
    q=q[np.abs(P.at(P.sd,*q.T)-.35)<.3]; q=gaussian_filter1d(q,1.2,axis=0,mode='nearest') if len(q)>3 else q; return q if len(q)>3 else None
def main():
    P.pictures().asphalt(REGION,318,pads=[PADDOCK,PITLOT,YARD,DRIVE,MOUTH,*SPOTS]).coarse(660).smooth_road(flat=[PADDOCK]); W=Writer(P); print('asphalt %.0f m2'%(P.on.sum()*G*G))
    laps={}
    for k,p in LAPS.items():
        w,L,wide=middle(P,p) if k!='usairpad' else (*even(curve(np.array(p))),0); laps[k]=w; z=P.height(*w.T,P.fz); s=P.at(P.sd,*w.T); print('%-9s %5.0f m, road %4.1f m wide, tightest bend %4.1f m, %.1f m high to low, edge nearest %.1f m, off asphalt %d m'%(k,L,wide,bend(w),np.ptp(z),-np.sort(s)[-(len(s)//50+1)],(s>0).sum()))
    low=min(P.height(*w.T,P.fz).min() for w in laps.values()); survey=W.heights(float(low)); survey['edge']=W.edge()
    layouts={}
    for k,w in laps.items():
        c=even(w,step=5)[0]
        for q,back in enumerate((False,True)): v=begin(c,START[k][q],back); layouts[k+('rev' if back else '')]=dict(name=NAME[k],desc=SAID[k],ctrl=[[round(float(a),1) for a in p] for p in W.u(v)],shut=[W.r(T[n]) for n in SHUT[k].split()])
    can=P.canopy(); osm=P.osm(); inner=Polygon(REGION).buffer(12); hall=[(t,l) for t,l in osm if 'building' in t and len(l)>3 and not Polygon(l).buffer(0).intersects(inner) and not Polygon(l).buffer(0).intersects(Polygon([(180,100),(420,40),(470,100),(420,260),(260,230)]))]
    near=lambda x,y:(x>2)&(y>2)&(x<P.size[0]-2)&(y<P.size[1]-2); tall=P.tall
    def close(x,y,v): i=near(x,y); h=P.at(tall,np.where(i,x,5),np.where(i,y,5),0); v=np.where((y<178)&(x<340)&(y>-140),v*.62,v); return np.where(i,np.where(h>2.5,np.maximum(h,v),v),v)
    free=[LineString(np.vstack([w,w[:1]])).buffer(8).exterior.coords for w in laps.values()]+[REGION,PADDOCK]+[LineString(d).buffer(6).exterior.coords for d in DIRT]+[Polygon(l).buffer(3).exterior.coords for _,l in hall]+[Polygon(POND).exterior.coords]+[[(190,175),(262,160),(285,185),(240,205),(200,205)],[(300,105),(425,95),(425,185),(385,190),(330,150),(300,140)]]
    cand=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'usair-curbs.json'))); curbs=[q for q in map(rim,cand+CURBS) if q is not None]
    roads=W.roads(osm,lambda t,l:t.get('highway')=='track' or t.get('highway')=='service' and (LineString(l).intersection(inner).length>20 or LineString(l).distance(Point(430,60))<60))
    site=dict(kind='raceway',place='usair',worn=[W.r(even(laps[k],step=2)[0]) for k in ('usair','usairmid')],donuts=DONUTS,o=[int(v) for v in W.u((0,0))],rows=[[c,r,h,W.r(l)] for c,r,h,l in ROWS],curbs=[W.r(c) for c in curbs],blocks=[W.r(b) for b in BLOCKS],trees=[[k,*W.r((x,y)),h] for k,x,y,h in TREES],stumps=W.r(STUMPS),fields=[[c,W.r(p)] for c,p in FIELDS])
    circuit=dict(land=[['water',[W.r(POND)]]],lanes=[[2,46,W.r(d)] for d in DIRT]+[[2,15,W.r(d)] for d in FARM]+roads,buildings=[[int(float(t.get('height',5))*10),0 if Polygon(l).area<260 else 3,W.r(l[:-1])] for t,l in hall],stands=[],walls=[[2,W.r(f)] for f in FENCES],trees=W.trees(can,free,close=close,groves=GROVES),grounds=W.tone(150,320),site=site)
    first=layouts['usair']; spec=dict(name='USAIR Motorsports Raceway',desc='Kart track turned drift track in the woods of Wisconsin. Six layouts, each both ways.',stars=2,theme='fair',real='US',rural=True,tags=['race','drift'],src='Laser scan: USGS 3DEP, 2015 (public domain). Map data © OpenStreetMap contributors. Tree heights: Meta and WRI (CC BY 4.0). Heights around it: AWS Terrain Tiles.',width=88,ww=int(W.size[0]),wh=int(W.size[1]),ctrl=first['ctrl'],survey=survey,circuit=circuit,layouts=layouts)
    f=OUT+'survey-usair.json'; open(f,'w').write(json.dumps(spec,separators=(',',':'),ensure_ascii=False)+'\n'); print(f,os.path.getsize(f)//1024,'KB;',len(roads),'roads,',len(hall),'houses')
    if len(sys.argv)>1: picture(laps,curbs)
def picture(laps,curbs,k=3):
    im=np.repeat((np.clip(P.light/600,0,1)*255).astype('uint8')[...,None],3,2); im[P.on]=im[P.on]//2+np.array([60,60,70],'uint8'); im=Image.fromarray(im).resize((P.W*k//2*1,P.H*k//2)); d=ImageDraw.Draw(im); s=k/2/G; q=lambda l:[(float(x)*s,float(y)*s) for x,y in l]
    for n,c in zip(laps,('red','cyan','yellow','lime','magenta','orange')): d.line(q(np.vstack([laps[n],laps[n][:1]])),fill=c,width=2)
    for c in curbs: d.line(q(c),fill='white',width=3)
    for r in ROWS: d.line(q(r[3]),fill='blue',width=3)
    for r in T.values(): d.line(q(r),fill=(255,120,0),width=4)
    for r in FENCES: d.line(q(r),fill=(0,200,120),width=1)
    im.save(sys.argv[1])
if __name__=='__main__': main()
