# Map data around each circuit from OpenStreetMap -> <site>.osm.json. P: middle (lat, lon) and size in km.
import subprocess,json,math,sys,concurrent.futures as cf
P={'suzuka':(34.8450,136.5340,1.6),'spa':(50.4335,5.9690,1.9),'nurb':(50.3320,6.9420,1.5),'brands':(51.3560,0.2625,1.1),'zandvoort':(52.3880,4.5440,1.2),'rbring':(47.2210,14.7650,1.2),'ebisu':(37.6400,140.3680,1.5),'tsukuba':(36.1503,139.9194,0.9),'laguna':(36.5850,-121.7530,1.3),'roadatlanta':(34.1470,-83.8150,1.5),'lydden':(51.1775,1.1985,0.8),'ddc':(42.2985,-83.2255,0.9),'haruna':(36.4850,138.8950,2.9),'iroha':(36.7380,139.5100,2.9)}
def get(k):
    la,lo,r=P[k]; dy=r/111.2; dx=dy/math.cos(math.radians(la)); b=f"{lo-dx:.5f},{la-dy:.5f},{lo+dx:.5f},{la+dy:.5f}"
    q=subprocess.run(['curl','-s','-m','90','-A','track-map-check','-o',f'{k}.osm.json','-w','%{http_code} %{size_download}',f'https://www.openstreetmap.org/api/0.6/map.json?bbox={b}'],capture_output=True,text=True).stdout
    try: d=json.load(open(f'{k}.osm.json'))['elements']; w=[e for e in d if e['type']=='way' and (e.get('tags',{}).get('highway')=='raceway')]; return k,q,len(d),[(x['id'],x['tags'].get('name'),len(x['nodes'])) for x in w][:12]
    except Exception as e: return k,q,open(f'{k}.osm.json').read(200)
if __name__=="__main__":
  with cf.ThreadPoolExecutor(2) as x:
      for r in x.map(get,sys.argv[1:] or P): print(r)
