# the real road as OpenStreetMap draws it: the way through its raceway lines that follows our track
import numpy as np,heapq,json,sys
from scipy.spatial import cKDTree
from fit import load,S,G
from prof import world
def route(t):
    site=S[t][0]; d,N,_=load(site); kind=('primary','trunk') if site in('haruna','iroha') else ('service',) if t=='ddc' else ('raceway',); w=world(t); op=G[t]['open']
    c=np.vstack([w,w[:1]]) if not op else w; s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; u=np.arange(0,s[-1],3.); line=np.c_[np.interp(u,s,c[:,0]),np.interp(u,s,c[:,1])]; T=cKDTree(line)
    E={}
    for e in d:
        if e['type']!='way' or e.get('tags',{}).get('highway') not in kind or e['tags'].get('area')=='yes' or __import__('re').search('(?i)pit|boxen|ピット|short|club c|motorcyc',e['tags'].get('name','')): continue
        if S[t][1] and not __import__('re').search(S[t][1],e['tags'].get('name','')): continue
        n=[i for i in e['nodes'] if i in N]
        for a,b in zip(n[:-1],n[1:]):
            p,q=np.array(N[a]),np.array(N[b]); l=np.hypot(*(q-p)); m=max(1,int(np.ceil(l/8))); mid=[a]+[(a,b,i) for i in range(1,m)]+[b]
            for i,x in enumerate(mid): N[x]=tuple(p+(q-p)*i/m)
            for x,y in zip(mid[:-1],mid[1:]):
                dd=T.query((np.array(N[x])+N[y])/2)[0]
                if dd>(400 if t=='ddc' else 45): continue
                k=l/m*(1+min(15,(dd/1.5)**2)); E.setdefault(x,[]).append((y,k)); E.setdefault(y,[]).append((x,k))
    ends=[i for i in E if len(E[i])==1]
    for i,a in enumerate(ends):
        for b in ends[i+1:]:
            l=np.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1])
            if l<150: k=l*(1+(T.query((np.array(N[a])+N[b])/2)[0]/1.5)**2)+3; E[a].append((b,k)); E[b].append((a,k))
    ids=list(E); K=cKDTree([N[i] for i in ids]); way=[]
    step=150; at=np.arange(0,u[-1],step); P=[]
    for x in at:
        j=int(x/3); dd,i=K.query(line[max(0,j-8):j+9]); b=dd.argmin(); P.append(ids[i[b]])
    if op: dd,i=K.query(line[-1]); P.append(ids[i])
    else: P.append(P[0])
    out=[]
    for a,b in zip(P[:-1],P[1:]):
        if a==b: continue
        D={a:0};pre={};h=[(0,a)]
        while h:
            c_,x=heapq.heappop(h)
            if x==b: break
            if c_>D[x]: continue
            for y,k in E[x]:
                if c_+k<D.get(y,1e18): D[y]=c_+k;pre[y]=x;heapq.heappush(h,(c_+k,y))
        r=[b]
        while r[-1]!=a: r.append(pre[r[-1]])
        out+=r[::-1][:-1]
    out.append(P[-1])
    # there and back again on the same edge is a detour of the waypoints
    i=1
    while i<len(out)-1:
        if out[i-1]==out[i+1]: del out[i:i+2]; i=max(1,i-1)
        else: i+=1
    p=np.array([N[i] for i in out]); return p
if __name__=='__main__':
    R={}
    for t in sys.argv[1:] or S:
        p=route(t); L=np.hypot(*np.diff(p,axis=0).T).sum(); w=world(t); seg=np.vstack([p[i]+(p[i+1]-p[i])*np.linspace(0,1,8,endpoint=False)[:,None] for i in range(len(p)-1)]); dd,_=cKDTree(seg).query(w); c=np.vstack([w,w[:1]]) if not G[t]['open'] else w; s=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]
        bad=np.where(dd>4)[0]; print(f'{t:12} map {L:6.0f} ours fitted {s[-1]:6.0f} n {len(p)} max off {dd.max():5.1f}', 'off at m:',*sorted(set((s[bad]//100*100).astype(int)))); R[t]=p.tolist()
    if len(sys.argv)>1: R={**json.load(open('route.json')),**R}
    json.dump(R,open('route.json','w'))
