import json,math,sys,os,numpy as np,matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.patheffects as pe
from matplotlib.collections import LineCollection,PolyCollection
from matplotlib.patches import PathPatch
from matplotlib.path import Path
from scipy.ndimage import gaussian_filter,gaussian_filter1d
from shapely.geometry import LineString,Polygon,Point,box
from shapely.ops import unary_union,polygonize
from shapely.strtree import STRtree
from fit import load,G,S
import prof
from prof import world,real,H,SRC
plt.rcParams['font.family']='Inter'
A=__file__.rsplit('/tools/',1)[0]+'/app/data/'
F=json.load(open('fit.json'))
INK,INK2='#0b0b0b','#52514e'; REAL,OURS='#2a78d6','#eb6834'
STATED={'suzuka':'about 10 to 16','spa':'about 10','nurb':'about 12','brands':'about 9','zandvoort':'about 10','rbring':'about 11','ebisukita':'about 9','ebisunishi':'about 10','ebisuminami':'8 to 15','tsukuba':'about 10 to 13','laguna':'about 13','roadatlanta':'about 12','lydden':'about 10','haruna':'about 7','irohadown':'about 7','irohaup':'about 7'}
STATED['ddc']='unknown'
RW={'ddc':12,'suzuka':11,'spa':10,'nurb':12,'brands':9,'zandvoort':10,'rbring':11,'ebisukita':9,'ebisunishi':10,'ebisuminami':8.7,'tsukuba':11,'laguna':13,'roadatlanta':12,'lydden':10,'haruna':7,'irohadown':7,'irohaup':7}
QUAL={'ddc':'about 3 m grid (USGS, in AWS Terrain Tiles)','suzuka':'5 m laser grid (GSI Japan)','tsukuba':'5 m laser grid (GSI Japan)','ebisu':'1 m laser grid (GSI Japan)','haruna':'5 m laser grid (GSI Japan)','iroha':'5 m laser grid (GSI Japan)','laguna':'about 3 m grid (USGS, in AWS Terrain Tiles)','roadatlanta':'about 3 m grid (USGS, in AWS Terrain Tiles)','brands':'about 2 m grid (UK, in AWS Terrain Tiles)','lydden':'about 2 m grid (UK, in AWS Terrain Tiles)','rbring':'10 m grid (Austria, in AWS Terrain Tiles)'}
NAMES={'nurb':'Nürburgring GP'}
def tracked(t): # ours at the size it has in the game, laid on the map by its middle and direction only
    f=F[t]; p=np.array(G[t]['p'])/10.17; R=np.array(f['R']); w=world(t); q=p[:,:2]@R.T; return q+(w.mean(0)-q.mean(0)),p[:,2],real(t)
def ours_things(t):
    f=F[t]; R=np.array(f['R']); p=np.array(G[t]['p'])[:,:2]/10.17; T=world(t).mean(0)-(p@R.T).mean(0); out=[]
    B=[]
    try:
        d=json.load(open(A+f'colliders/{t}.json')); v=None
        try: v=json.load(open(A+f'venues/{t}.json'))
        except FileNotFoundError: pass
        a,b=(v or {}).get('city',{}).get('b',[0,0]); B=[x for i,x in enumerate(d['b']) if not a<=i<b]+((v or {}).get('b') or [])
    except FileNotFoundError: pass
    for b in B:
        x,y,hx,hz=[k/10.17 for k in b[:4]]; yaw=b[4]
        if min(hx,hz)<1.2 : continue
        c,s=math.cos(yaw),math.sin(yaw); q=np.array([[x+u*c-v*s,y+u*s+v*c] for u,v in((hx,hz),(-hx,hz),(-hx,-hz),(hx,-hz))]); out.append(q@R.T+T)
    return out
def rings(d,N,f):
    W={e['id']:e for e in d if e['type']=='way'}; out=[]
    for e in d:
        tg=e.get('tags',{})
        if e['type']=='way' and len(e['nodes'])>3 and e['nodes'][0]==e['nodes'][-1] and f(tg):
            q=[N[n] for n in e['nodes'] if n in N]
            if len(q)>3: out.append((tg,Polygon(q).buffer(0)))
        if e['type']=='relation' and tg.get('type')=='multipolygon' and f(tg):
            for role in ('outer',):
                ls=[LineString([N[n] for n in W[m['ref']]['nodes'] if n in N]) for m in e['members'] if m['type']=='way' and m['role']!='inner' and m['ref'] in W and sum(n in N for n in W[m['ref']]['nodes'])>1]
                li=[LineString([N[n] for n in W[m['ref']]['nodes'] if n in N]) for m in e['members'] if m['type']=='way' and m['role']=='inner' and m['ref'] in W and sum(n in N for n in W[m['ref']]['nodes'])>1]
                if not ls: continue
                g=unary_union(list(polygonize(unary_union(ls))))
                if li: g=g.difference(unary_union(list(polygonize(unary_union(li)))))
                if not g.is_empty: out.append((tg,g))
    return out
def paint(ax,g,**k):
    for q in getattr(g,'geoms',[g]):
        if q.geom_type!='Polygon' or q.is_empty: continue
        V=[];C=[]
        for r in [q.exterior,*q.interiors]: c=np.array(r.coords); V+=list(c); C+=[Path.MOVETO]+[Path.LINETO]*(len(c)-2)+[Path.CLOSEPOLY]
        ax.add_patch(PathPatch(Path(V,C),**k))
WOOD=lambda t:t.get('natural')=='wood' or t.get('landuse')=='forest'
KIND=[(lambda t:t.get('landuse') in('grass','meadow','farmland','recreation_ground','village_green') or t.get('natural')=='grassland' or t.get('leisure') in('golf_course','pitch','park'),'#e4eccf',1),
 (lambda t:t.get('natural') in('scrub','heath'),'#cfdcb0',2),(WOOD,'#a9c793',3),(lambda t:t.get('natural') in('sand','shingle','beach') or (t.get('surface') in('gravel','pebblestone','sand') and t.get('area')=='yes'),'#ecd9a4',4),
 (lambda t:t.get('amenity')=='parking' or t.get('area:highway') or (t.get('highway') in('service','raceway','pedestrian') and t.get('area')=='yes'),'#d5d4d0',5),(lambda t:t.get('natural')=='water' or t.get('landuse') in('basin','reservoir') or 'water' in t,'#a9cbe8',6),
 (lambda t:'building' in t and t.get('building')!='grandstand','#6d6b66',7),(lambda t:t.get('building')=='grandstand' or t.get('leisure')=='bleachers','#4a3aa7',8)]
def site_layers(site):
    d,N,geo=load(site); L=[]
    for f,c,z in KIND: L+=[(g,c,z,tg) for tg,g in rings(d,N,f)]
    road=[np.array([N[n] for n in e['nodes'] if n in N]) for e in d if e['type']=='way' and e.get('tags',{}).get('highway') in('primary','secondary','tertiary','trunk','unclassified','residential','service','track','motorway','motorway_link') and e['tags'].get('area')!='yes']
    race=[(e['tags'],np.array([N[n] for n in e['nodes'] if n in N])) for e in d if e['type']=='way' and e.get('tags',{}).get('highway')=='raceway' and e['tags'].get('area')!='yes']
    return L,[r for r in road if len(r)>1],[(t,r) for t,r in race if len(r)>1]
def ground(site,x0,x1,y0,y1,step):
    X,Y=np.meshgrid(np.arange(x0,x1,step),np.arange(y0,y1,step)); src=SRC.get(site,('terr',15)); z=H(site,np.stack([X,Y],-1),src); z=gaussian_filter(z,max(0,(6 if site in SRC else 3)/step)); return X,Y,z
def panel(ax,site,layers,q,w,t,ext,step,cont,names=True,wide=True):
    x0,x1,y0,y1=ext; L,road,race=layers; view=box(x0,y0,x1,y1)
    ax.set_facecolor('#f3f1ea'); ax.set_xlim(x0,x1); ax.set_ylim(y1,y0); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for g,c,z,tg in L:
        if g.intersects(view): paint(ax,g,facecolor=c,edgecolor='none' if z<7 else 'white',lw=.3,zorder=z)
    ax.add_collection(LineCollection([r for r in road],colors='white',linewidths=1.6 if wide else 3,zorder=6.5)); ax.add_collection(LineCollection([r for r in road],colors='#b9b7b0',linewidths=.6,zorder=6.6))
    X,Y,z=ground(site,x0,x1,y0,y1,step); gy,gx=np.gradient(z,step); sh=(-gx*-.55-gy*.55*-1*-1+.63)/np.sqrt(1+gx**2+gy**2); sh=np.clip((sh-.63)*1.1,-.42,.3)
    im=np.zeros(z.shape+(4,)); im[...,:3]=(sh>0)[...,None]; im[...,3]=np.abs(sh); ax.imshow(im,extent=(x0,x1,y1,y0),zorder=6.8,interpolation='bilinear')
    lv=np.arange(math.floor(z.min()/cont)*cont,z.max()+cont,cont); cs=ax.contour(X,Y,z,lv,colors='#7a6a4f',linewidths=.55,alpha=.75,zorder=6.9)
    if names:
        try: ax.clabel(cs,cs.levels[::2],fontsize=7.5,fmt='%d m',colors='#5b4d37')
        except Exception: pass
    for tg,r in race: ax.plot(*r.T,color='#8b8984',lw=.8,zorder=7.5)
def strip(line,wd,closed):
    g=LineString(np.vstack([line,line[:1]]) if closed else line).buffer(wd/2,cap_style=2,join_style=1); return g
def scalebar(ax,ext,n,txt):
    x0,x1,y0,y1=ext; a=x0+(x1-x0)*.03; b=y1-(y1-y0)*.035; ax.plot([a,a+n],[b,b],color=INK,lw=4,solid_capstyle='butt',zorder=30); ax.text(a+n/2,b-(y1-y0)*.012,txt,ha='center',va='bottom',fontsize=13,weight='bold',zorder=30,path_effects=[pe.withStroke(linewidth=3,foreground='white')])
def turn(w,closed):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(w,axis=0).T))]; u=np.arange(0,s[-1],4.); q=np.c_[np.interp(u,s,w[:,0]),np.interp(u,s,w[:,1])]; a=np.unwrap(np.arctan2(*np.gradient(q,axis=0).T[::-1])); k=np.abs(gaussian_filter1d(np.gradient(a,4.),3)); return q,k
def sheet(t,out):
    site=S[t][0]; f=F[t]; closed=not G[t]['open']; q,oz,w=tracked(t); wd=G[t]['w']/10.17
    layers=site_layers(site); W,Hh=15,22.5; fig=plt.figure(figsize=(W,Hh),dpi=100,facecolor='#fcfcfb')
    name=NAMES.get(t,G[t]['name'])
    u,p,z,zs,L=prof.profile(t); 
    ourL=np.hypot(*np.diff(np.vstack([q,q[:1]]) if closed else q,axis=0).T).sum()
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; ozr=oz
    measured=np.ptp(oz)>1
    fig.text(.04,.977,name,fontsize=34,weight='bold',color=INK,va='top'); 
    fig.text(.04,.951,'Our track laid on the real map, both at true size',fontsize=17,color=INK2,va='top')
    rng=np.ptp(zs); org=np.ptp(oz) if measured else 0
    st=[('Lap' if closed else 'Length',f'{ourL:,.0f} m',f'{L:,.0f} m'),('Height difference',f'{org:.0f} m' if measured else 'flat',f'{rng:.0f} m'),('Road width',f'{wd:.1f} m',STATED[t]+('' if t=='ddc' else ' m'))]
    for i,(a,b,c) in enumerate(st):
        x=.04+i*.315; fig.text(x,.927,a,fontsize=15,color=INK2,va='top'); 
        fig.text(x,.912,b,fontsize=25,weight='bold',color=INK,va='top'); fig.text(x+.002,.889,'ours',fontsize=13,color=INK2,va='top')
        fig.text(x+.115,.912,c,fontsize=25 if len(c)<10 else 15,weight='bold',color=INK,va='top'); fig.text(x+.117,.889,'real',fontsize=13,color=INK2,va='top')
    # main map
    mx=[.04,.355,.92,.515]; ax=fig.add_axes(mx); ar=(mx[2]*W)/(mx[3]*Hh); lo,hi=w.min(0),w.max(0); m=110 if site not in('haruna','iroha') else 180; c=(lo+hi)/2; sx,sy=hi-lo+2*m; sx,sy=(max(sx,sy*ar),max(sy,sx/ar)); ext=(c[0]-sx/2,c[0]+sx/2,c[1]-sy/2,c[1]+sy/2)
    cont=5 if rng<120 else 25 if rng>200 else 10; cont=2 if rng<8 else cont
    panel(ax,site,layers,q,w,t,ext,max(2,sx/700),cont)
    paint(ax,strip(q,wd,closed),facecolor=OURS,edgecolor='none',zorder=10,alpha=.95); paint(ax,strip(w,RW[t],closed),facecolor=REAL,edgecolor='none',zorder=11,alpha=.9)
    TH=ours_things(t); ax.add_collection(PolyCollection(TH,facecolors='none',edgecolors=OURS,linewidths=1.1,zorder=12))
    bar=next(b for b in(1000,500,200,100,50) if b<sx*.25); scalebar(ax,ext,bar,f'{bar} m')
    ax.annotate('N',(.965,.965),(.965,.915),xycoords='axes fraction',ha='center',va='center',fontsize=15,weight='bold',arrowprops=dict(arrowstyle='-|>',color=INK,lw=2),zorder=30)
    # start
    a=w[0]; n=(w[4]-w[0])/np.hypot(*(w[4]-w[0])); ax.plot(*a,'o',ms=11,mfc='white',mec=INK,mew=2.5,zorder=20); ax.annotate('Start',a,(12,12),textcoords='offset points',fontsize=13,weight='bold',zorder=21,path_effects=[pe.withStroke(linewidth=3.5,foreground='white')])
    ih,il=zs.argmax(),zs.argmin()
    for i,l in((ih,'highest'),(il,'lowest')): ax.plot(*p[i],marker='^' if l=='highest' else 'v',ms=13,color=INK,mec='white',mew=1.5,zorder=20); ax.annotate(l,p[i],(11,-5),textcoords='offset points',fontsize=12.5,zorder=21,path_effects=[pe.withStroke(linewidth=3.5,foreground='white')])
    # zooms: tightest corner, start
    tq,k=turn(w,closed); d0=np.hypot(*(tq-w[0]).T); k=np.where(d0>200 if sx>900 else d0>120,k,0); far=np.hypot(*(np.array([q[np.hypot(*(q-x).T).argmin()] for x in tq])-tq).T)
    P=[(w[0],'At the start line'),(tq[k.argmax()],'Tightest corner')]; half=110 if sx>700 else 60
    for i,(cx,lab) in enumerate(P):
        az=fig.add_axes([.04+i*.465,.2,.455,.135]); r=(.455*W)/(.135*Hh); e=(cx[0]-half*r,cx[0]+half*r,cx[1]-half,cx[1]+half); panel(az,site,layers,q,w,t,e,1.5,cont if cont<10 else 5,False,False)
        paint(az,strip(q,wd,closed),facecolor=OURS,edgecolor='none',zorder=10,alpha=.9); paint(az,strip(w,RW[t],closed),facecolor=REAL,edgecolor='none',zorder=11,alpha=.85)
        az.add_collection(PolyCollection(TH,facecolors='none',edgecolors=OURS,linewidths=2,zorder=12)); b=50 if half>80 else 20; scalebar(az,e,b,f'{b} m'); az.text(.02,.95,lab,transform=az.transAxes,fontsize=15,weight='bold',va='top',zorder=30,path_effects=[pe.withStroke(linewidth=4,foreground='white')])
    # legend
    ley=.182; x=.04
    from matplotlib.patches import Rectangle
    for c,l,ed in((REAL,'real road',0),(OURS,'our road',0),(OURS,'our buildings, tents',1),('#6d6b66','real buildings',0),('#4a3aa7','real stands',0),('#a9c793','real woods',0),('#ecd9a4','real gravel, sand',0),('#a9cbe8','water',0)):
        fig.add_artist(Rectangle((x,ley),.014,.0075,fc='none' if ed else c,ec=c,lw=2 if ed else 0)); fig.text(x+.018,ley+.0035,l,fontsize=11.5,color=INK2,va='center'); x+=.026+.0067*len(l)
    # profile
    ap=fig.add_axes([.085,.055,.875,.095]); z0=zs[0]; km=u/1000; ap.plot(km,zs-z0,color=REAL,lw=2.5)
    zz=(oz-oz[0])/10.17 if False else oz-oz[0]; ap.plot(s/1000,zz,color=OURS,lw=2.5); ap.margins(x=0); ap.spines[['top','right']].set_visible(False); ap.spines[['left','bottom']].set_color('#c3c2b7'); ap.grid(axis='y',color='#e1e0d9',lw=.8); ap.set_axisbelow(True); ap.tick_params(colors=INK2,labelsize=12.5,length=0); ap.set_xlabel('distance from the start, km',fontsize=13,color=INK2)
    y0,y1=ap.get_ylim(); 
    if y1-y0<14: m_=(y0+y1)/2; ap.set_ylim(m_-7,m_+7)
    gr=np.gradient(gaussian_filter1d(z,15,mode='wrap' if closed else 'nearest'),2.)*100
    fig.text(.04,.165,'Height along the lap, meters above the start' if closed else 'Height along the road, meters from the start',fontsize=15,weight='bold',color=INK,va='center')
    fig.text(.96,.165,f'steepest climb {gr.max():.0f}%, steepest drop {-gr.min():.0f}%' if closed else '',fontsize=13,color=INK2,va='center',ha='right')
    from matplotlib.lines import Line2D
    ap.legend([Line2D([],[],color=REAL,lw=3),Line2D([],[],color=OURS,lw=3)],['real','ours'],loc='best',ncol=2,frameon=True,framealpha=.85,edgecolor='none',fontsize=13)
    jp=site in SRC
    fig.text(.04,.012,f'Map: © OpenStreetMap contributors (ODbL). Heights: {QUAL.get(site,"about 25 to 30 m grid, so banked corners and crests are smoothed (AWS Terrain Tiles)")}.'+(' 地理院タイル(標高)を加工して作成.' if jp else ''),fontsize=11,color=INK2,family=['Inter','IPAGothic'])
    fig.savefig(out,dpi=100); plt.close(fig)
    bld=[g for g,c,z_,tg in layers[0] if z_ in(7,8)]; tree=STRtree(bld) if bld else None
    near=[g for g in bld if g.distance(LineString(w))<120]; hit=sum(1 for b in TH if any(bld[i].intersects(Polygon(b)) for i in tree.query(Polygon(b)))) if tree else 0
    wood=unary_union([g for g,c,z_,tg in layers[0] if z_==3] or [Point(0,0)]); around=LineString(w).buffer(80).difference(LineString(w).buffer(8)); share=wood.intersection(around).area/around.area
    r=dict(track=t,our=round(ourL),real=round(L),rise=round(rng,1),up=round(gr.max(),1),down=round(gr.min(),1),near=len(near),stands=sum(1 for g,c,z_,tg in layers[0] if z_==8 and g.distance(LineString(w))<120),ours=len(TH),hit=hit,wood=round(share*100)); print(r,flush=True); return r
if __name__=='__main__':
    for t in sys.argv[1:]: json.dump({k:(v if isinstance(v,str) else float(v)) for k,v in sheet(t,f'sheets/{t}.png').items()},open(f'stat-{t}.json','w'))
