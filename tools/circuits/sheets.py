# One page for each circuit: what the game has (app/data/tracks/survey-<track>.json) with the road of the map and the game's old road drawn on it, and the heights along the lap beside the laser's.
# python3 sheets.py <tracks> <folder>, beside map.json (old shapes), map-new.json (new ones, both from the game) and the inputs of circuits.py.
import sys,json,math,base64,numpy as np,matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.patheffects as pe
from matplotlib.collections import LineCollection,PolyCollection
from matplotlib.lines import Line2D
from matplotlib.patches import PathPatch,Patch
from matplotlib.path import Path
from scipy.ndimage import map_coordinates,gaussian_filter1d
from scipy.spatial import cKDTree
from circuits import centre,EDGE,M,OUT,S,W,frame
from fit import G as OLD
from prof import world
plt.rcParams['font.family']='Inter'
NEW=json.load(open('map-new.json')); INK,INK2='#0b0b0b','#52514e'; REAL,PAST='#2a78d6','#eb6834'
NAMES={'nurb':'Nürburgring GP','ddc':'Ford handling course, Dearborn'}
halo=lambda w:[pe.withStroke(linewidth=w,foreground='white')]
def grid(g): return np.frombuffer(base64.b64decode(g['d']),'<i2').reshape(g['nz'],g['nx'])*g['step']+g['base']
def shape(rs):
    V=[];C=[]
    for r in rs: q=np.array(r,float).reshape(-1,2)/M; q=np.vstack([q,q[:1]]); V+=list(q); C+=[Path.MOVETO]+[Path.LINETO]*(len(q)-2)+[Path.CLOSEPOLY]
    return Path(V,C)
def laser(t,w):
    site=S[t][0]
    if site=='spa':
        d=np.load('cov/spa-pts.npz'); k=~np.isnan(d['v']); dd,j=cKDTree(d['xy'][k]).query(w); return np.where(dd<4,d['v'][k][j],np.nan)
    f=np.load(f'cov/{site}-fine.npz'); return map_coordinates(f['z'],[w[:,1]-f['y0'],w[:,0]-f['x0']],order=1,mode='nearest',cval=np.nan)
def sheet(t,out):
    d=json.load(open(f'{OUT}survey-{t}.json')); c=d['circuit']; w=centre(t); org=w.min(0)-EDGE/M; p=np.array(NEW[t]['p'])/M; o=np.array(OLD[t]['p'])/M; old=world(t)-org; z=laser(t,w); real=w-org
    sz=np.array([d['ww'],d['wh']])/M; pad=EDGE/M-90; x0,y0=pad,pad; x1,y1=sz-pad; ar=(y1-y0)/(x1-x0); x_,y_=15,22.5; mw=.92*x_; mh=.665*y_
    if ar>mh/mw: e=((y1-y0)*mw/mh-(x1-x0))/2; x0-=e; x1+=e
    else: e=((x1-x0)*mh/mw-(y1-y0))/2; y0-=e; y1+=e
    fig=plt.figure(figsize=(x_,y_),dpi=100,facecolor='#fcfcfb'); fig.text(.04,.977,NAMES.get(t,OLD[t]['name']),fontsize=34,weight='bold',color=INK,va='top')
    fig.text(.04,.951,'The rebuilt track as it stands in the game, with the road of the map on top',fontsize=17,color=INK2,va='top')
    L=lambda q:np.hypot(*(np.roll(q[:,:2],-1,0)-q[:,:2]).T).sum(); rise=np.ptp(p[:,2]); past=np.ptp(o[:,2])
    zz=np.nanmax(gaussian_filter1d(np.where(np.isnan(z),np.nanmean(z),z),4))
    for i,(a,b,v) in enumerate((('Lap',f'{L(o):,.0f} m',f'{L(p):,.0f} m'),('Height difference','flat' if past<1 else f'{past:.0f} m',f'{rise:.0f} m'),('Road width',f"{OLD[t]['w']/M:.1f} m",f"{W[t]:g} m"))):
        x=.04+i*.315; fig.text(x,.927,a,fontsize=15,color=INK2,va='top'); fig.text(x,.912,b,fontsize=25,weight='bold',color='#8b8984',va='top'); fig.text(x+.002,.889,'before',fontsize=13,color=INK2,va='top'); fig.text(x+.115,.912,v,fontsize=25,weight='bold',color=INK,va='top'); fig.text(x+.117,.889,'now',fontsize=13,color=INK2,va='top')
    ax=fig.add_axes([.04,.205,.92,.665]); ax.set_xlim(x0,x1); ax.set_ylim(y1,y0); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([]); ax.set_facecolor('#e6eccf')
    g=d['survey']['wide']; h=grid(g)/M if g['step']*32000>9000 else grid(g)/M; X=(g['x0']+np.arange(g['nx'])*g['G'])/M; Y=(g['z0']+np.arange(g['nz'])*g['G'])/M; s=g['G']/M
    gy,gx=np.gradient(h,s); sh=np.clip(((gx*.55+gy*.55+.63)/np.sqrt(1+gx**2+gy**2)-.63)*1.3,-.45,.3); im=np.zeros(h.shape+(4,)); im[...,:3]=(sh>0)[...,None]; im[...,3]=np.abs(sh); ax.imshow(im,extent=(X[0]-s/2,X[-1]+s/2,Y[-1]+s/2,Y[0]-s/2),zorder=4,interpolation='bilinear')
    step=2 if rise<12 else 5; cs=ax.contour(X,Y,h,np.arange(math.floor(h.min()/step)*step,h.max()+step,step),colors='#7a6a4f',linewidths=.5,alpha=.7,zorder=4.5)
    k=c['trees']; a=np.array([int(q,36) for q in k['d']]).reshape(k['nz'],k['nx']); tall=np.where(a>9,a-10,a); full=a>9; im=np.zeros(a.shape+(4,)); im[...,:3]=np.array([.42,.6,.33]); im[...,3]=np.where(a>0,np.where(full,.75,.4),0); b=k['G']/M; ax.imshow(im,extent=(k['x0']/M,k['x0']/M+a.shape[1]*b,k['z0']/M+a.shape[0]*b,k['z0']/M),zorder=3,interpolation='nearest')
    KIND={'dirt':'#c9ab7c','gravel':'#e3cb8a','sand':'#ecdcae','paved':'#c3c2be','water':'#8fbbe0'}
    for kind,rs in c['land']: ax.add_patch(PathPatch(shape(rs),fc=KIND[kind],ec='none',zorder=5))
    for l in c['lanes']: q=np.array(l[2],float).reshape(-1,2)/M; ax.add_collection(LineCollection([q],colors=['#b5b3ad','#8f8d88','#c9b68c'][l[0]],linewidths=max(.7,2*l[1]/M*mw*72/(x1-x0)),zorder=6))
    wall=lambda kinds,col,lw:ax.add_collection(LineCollection([np.array(q[1],float).reshape(-1,2)/M for q in c['walls'] if q[0] in kinds],colors=col,linewidths=lw,zorder=8)); wall((0,1,2,3,4,5),'#3c3b39',.9)
    ax.add_collection(PolyCollection([np.array(q[2],float).reshape(-1,2)/M for q in c['buildings']],facecolors='#6d6b66',edgecolors='white',linewidths=.3,zorder=9))
    st=[]
    for (ax0,ay0,bx,by),deep,*_ in c['stands']:
        A,B=np.array([ax0,ay0])/M,np.array([bx,by])/M; u=(B-A)/np.hypot(*(B-A)); n=np.array([-u[1],u[0]]); mid=(A+B)/2; q=real[np.hypot(*(real-mid).T).argmin()]; n=-n if (q-mid)@n>0 else n; st.append([A,B,B+n*deep/M,A+n*deep/M])
    if st: ax.add_collection(PolyCollection(st,facecolors='#4a3aa7',edgecolors='white',linewidths=.3,zorder=9))
    T,N=frame(p[:,:2]); hw=W[t]/2; ax.add_patch(PathPatch(Path(np.vstack([p[:,:2]+N*hw,p[:1,:2]+N[:1]*hw,(p[:,:2]-N*hw)[::-1],p[-1:,:2]-N[-1:]*hw])),fc='#26272b',ec='none',zorder=10))
    ax.plot(*np.vstack([real,real[:1]]).T,color='#7db8ff',lw=1.3,zorder=12); ax.plot(*np.vstack([old,old[:1]]).T,color=PAST,lw=1.6,ls=(0,(4,3)),zorder=7 if t not in('zandvoort','ddc') else 11)
    n=next(b for b in(1000,500,200,100,50) if b<(x1-x0)*.25); a,b=x0+(x1-x0)*.03,y1-(y1-y0)*.025; ax.plot([a,a+n],[b,b],color=INK,lw=4,zorder=30); ax.text(a+n/2,b-(y1-y0)*.008,f'{n} m',ha='center',va='bottom',fontsize=13,weight='bold',zorder=30,path_effects=halo(3))
    ax.annotate('N',(.965,.97),(.965,.93),xycoords='axes fraction',ha='center',va='center',fontsize=15,weight='bold',arrowprops=dict(arrowstyle='-|>',color=INK,lw=2),zorder=30)
    for q,l in((p[0],'Start'),(p[p[:,2].argmax()],'highest'),(p[p[:,2].argmin()],'lowest')): ax.plot(*q[:2],marker={'Start':'o','highest':'^','lowest':'v'}[l],ms=12,mfc='white' if l=='Start' else INK,mec=INK if l=='Start' else 'white',mew=2,zorder=20); ax.annotate(l,q[:2],(11,8),textcoords='offset points',fontsize=13,weight='bold',zorder=21,path_effects=halo(3.5))
    hd=[Line2D([],[],color='#26272b',lw=5),Line2D([],[],color='#7db8ff',lw=2.5),Line2D([],[],color=PAST,lw=2.5,ls=(0,(3,2))),Patch(fc='#6d6b66'),Patch(fc='#4a3aa7'),Patch(fc='#8cb47c'),Patch(fc='#e3cb8a'),Line2D([],[],color='#3c3b39',lw=1.5)]
    lab=['road in the game','middle of the road on the map','our road before','buildings','stands','woods','gravel','rails and walls']; k=[i for i in range(8) if i!=2 or t in('zandvoort','ddc')]; fig.legend([hd[i] for i in k],[lab[i] for i in k],loc='upper left',bbox_to_anchor=(.034,.2),ncol=8,frameon=False,fontsize=11.5,handlelength=1.5,columnspacing=1.1,handletextpad=.5,labelcolor=INK2)
    ap=fig.add_axes([.085,.05,.875,.105]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]/1000; b=np.nanmin(z); ap.plot(np.arange(len(z))/len(z)*L(real)/1000,z-b,color='#7db8ff',lw=5); ap.plot(s,p[:,2]-p[:,2].min()+(z[0]-b)-(p[0,2]-p[:,2].min()),color='#26272b',lw=1.6); ap.plot(np.r_[0,L(o)/1000],[z[0]-b]*2 if past<1 else [0,0],color=PAST,lw=2,ls=(0,(4,3)))
    ap.margins(x=0); ap.spines[['top','right']].set_visible(False); ap.spines[['left','bottom']].set_color('#c3c2b7'); ap.grid(axis='y',color='#e1e0d9',lw=.8); ap.set_axisbelow(True); ap.tick_params(colors=INK2,labelsize=12.5,length=0); ap.set_xlabel('km from the start',fontsize=12.5,color=INK2); y0_,y1_=ap.get_ylim()
    if y1_-y0_<14: q=(y0_+y1_)/2; ap.set_ylim(q-7,q+7)
    fig.text(.04,.17,'Height along the lap, meters above the lowest point',fontsize=15,weight='bold',color=INK,va='center'); fig.legend([Line2D([],[],color='#7db8ff',lw=5),Line2D([],[],color='#26272b',lw=2),Line2D([],[],color=PAST,lw=2.5,ls=(0,(3,2)))],['measured heights','the game','before'],loc='center right',bbox_to_anchor=(.965,.17),ncol=3,frameon=False,fontsize=12.5,labelcolor=INK2)
    t in('suzuka','nurb') and fig.text(.96,.0245,'Notches in the blue line: the road is on a bridge there, and the laser saw the ground below.',fontsize=11.5,color=INK2,ha='right'); fig.text(.04,.011,d['src'],fontsize=9,color=INK2,family=['Inter','IPAGothic'],wrap=True); fig.savefig(out,dpi=100); plt.close(fig); dd=np.hypot(*(p[:,None,:2][::20]-real[None]).transpose(2,0,1)).min(1); ok=~np.isnan(z); zi=np.interp(np.arange(len(z))/len(z)*L(real),s*1000,p[:,2]); e=(z-zi)[ok]; e-=np.median(e); print(t,'off the map',round(dd.max(),2),'m; off the heights, half of it within',round(np.median(np.abs(e))*100),'cm, 95%',round(np.quantile(np.abs(e),.95)*100),'cm',flush=True)
if __name__=='__main__':
    for t in sys.argv[1:-1]: sheet(t,f'{sys.argv[-1]}/{t}.png')
