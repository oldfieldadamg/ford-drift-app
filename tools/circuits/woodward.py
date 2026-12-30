# Woodward Avenue, 12 to 14 Mile (Royal Oak and Berkley, Michigan): the loop up one side and down the other -> route.json, and the heights of the buildings from Overture Maps into woodward.osm.json, which osm.py made.
#   run in the working folder: osm.py woodward, woodward.py, fine.py woodward, cover.py woodward, circuits.py woodward. pip install pyarrow for this one.
import json,heapq,os,numpy as np
from osm import P
T='woodward'; FROM,TO=8674825,39451892 # the turnarounds of the map: south of 12 Mile, north of 14 Mile
RELEASE='2026-12-16.0'
for f in('map.json','fit.json','route.json'):
    if not os.path.exists(f): open(f,'w').write('{}')
from fit import load
d,N,(la,lo,kx,ky)=load(T); W={e['id']:e for e in d if e['type']=='way'}
go={}
for e in W.values():
    t=e.get('tags',{})
    if e['id'] in(FROM,TO) or t.get('highway')=='primary' and 'Woodward' in t.get('name',''):
        for a,b in zip(e['nodes'],e['nodes'][1:]):
            if a in N and b in N: go.setdefault(a,[]).append(b)
def way(a,b):
    D={a:0};B={};Q=[(0,a)]
    while Q:
        s,u=heapq.heappop(Q)
        if u==b: break
        if s>D[u]: continue
        for v in go.get(u,()):
            q=s+np.hypot(N[u][0]-N[v][0],N[u][1]-N[v][1])
            if q<D.get(v,1e9): D[v]=q;B[v]=u;heapq.heappush(Q,(q,v))
    out=[b]
    while out[-1]!=a: out.append(B[out[-1]])
    return out[::-1]
n,s=W[FROM]['nodes'],W[TO]['nodes']; loop=n+way(n[-1],s[0])[1:]+s[1:]+way(s[-1],n[0])[1:]
p=np.array([N[i] for i in loop]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
k=int(np.searchsorted(L,L[loop.index(n[-1])]+120)); p=np.vstack([p[k:-1],p[:k+1]]) # the run begins on the way north
r=json.load(open('route.json')); r[T]=p.tolist(); json.dump(r,open('route.json','w')); print('loop',round(L[-1]),'m')
import pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc
R=P[T][2]; f=lambda k:pc.field('bbox',k)
t=ds.dataset(f'overturemaps-us-west-2/release/{RELEASE}/theme=buildings/type=building/',filesystem=fs.S3FileSystem(anonymous=True,region='us-west-2'),format='parquet').to_table(filter=(f('xmin')>lo-R*1000/kx)&(f('xmax')<lo+R*1000/kx)&(f('ymin')>la-R*1000/ky)&(f('ymax')<la+R*1000/ky),columns=['height','sources']).to_pylist()
H={}
for b in t:
    for q in b['sources']:
        if b['height'] and q['dataset']=='OpenStreetMap': H[q['record_id'].split('@')[0]]=round(b['height'],1)
o=json.load(open(f'{T}.osm.json')); m=c=0
for e in o['elements']:
    if 'building' in e.get('tags',{}):
        c+=1; h=H.get(e['type'][0]+str(e['id']))
        if h and 'height' not in e['tags']: e['tags']['height']=str(h); m+=1
json.dump(o,open(f'{T}.osm.json','w')); print(m,'of',c,'buildings have a height now')
