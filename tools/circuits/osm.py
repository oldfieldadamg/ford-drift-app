# Map data around each circuit from OpenStreetMap -> <site>.osm.json. P: middle (lat, lon) and size in km.
import subprocess,json,math,sys,concurrent.futures as cf
P={'suzuka':(34.8450,136.5340,1.6),'spa':(50.4335,5.9690,1.9),'nurb':(50.3320,6.9420,1.5),'brands':(51.3560,0.2625,1.1),'zandvoort':(52.3880,4.5440,1.2),'rbring':(47.2210,14.7650,1.2),'ebisu':(37.6400,140.3680,1.5),'tsukuba':(36.1503,139.9194,0.9),'laguna':(36.5850,-121.7530,1.3),'roadatlanta':(34.1470,-83.8150,1.5),'lydden':(51.1775,1.1985,0.8),'ddc':(42.2985,-83.2255,1.6),'woodward':(42.5188,-83.1867,2.65),'m1':(42.6207,-83.2835,1.1),'haruna':(36.4850,138.8950,2.9),'iroha':(36.7380,139.5100,2.9)}
def get(k):
    la,lo,r=P[k]; dy=r/111.2; dx=dy/math.cos(math.radians(la)); b=f"{lo-dx:.5f},{la-dy:.5f},{lo+dx:.5f},{la+dy:.5f}"
    q=subprocess.run(['curl','-s','-m','90','-A','track-map-check','-o',f'{k}.osm.json','-w','%{http_code} %{size_download}',f'https://www.openstreetmap.org/api/0.6/map.json?bbox={b}'],capture_output=True,text=True).stdout
    try: d=json.load(open(f'{k}.osm.json'))['elements']; w=[e for e in d if e['type']=='way' and (e.get('tags',{}).get('highway')=='raceway')]; return k,q,len(d),[(x['id'],x['tags'].get('name'),len(x['nodes'])) for x in w][:12]
    except Exception as e: return k,q,open(f'{k}.osm.json').read(200)
def split(k):
    """for a town: in 36 pieces, because the server gives at most 50,000 points at once"""
    la,lo,r=P[k]; dy=r/111.2; dx=dy/math.cos(math.radians(la)); all_={}
    for i in range(36):
        x,y=lo-dx+dx/3*(i%6),la-dy+dy/3*(i//6); t=subprocess.run(['curl','-s','-f','-m','90','-A','track-map-check',f'https://www.openstreetmap.org/api/0.6/map.json?bbox={x:.5f},{y:.5f},{x+dx/3:.5f},{y+dy/3:.5f}'],capture_output=True,text=True).stdout
        for e in json.loads(t)['elements']: all_[e['type'],e['id']]=e
    json.dump({'elements':list(all_.values())},open(f'{k}.osm.json','w')); print(k,len(all_))
TOWNS=['woodward','ddc']
if __name__=="__main__":
  a=sys.argv[1:] or list(P)
  for k in a:
      if k in TOWNS: split(k)
  with cf.ThreadPoolExecutor(2) as x:
      for r in x.map(get,[k for k in a if k not in TOWNS]): print(r)
