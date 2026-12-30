# The traffic lights of a town's loop: where drivers stop, and where the post with the lamps stands, for circuits.py. The game times them (app/src/physics/signals.js).
import numpy as np
from shapely.geometry import LineString,Point
from shapely.ops import linemerge,unary_union
# name on the sign; nodes: where the two carriageways are crossed (ids on the map); street, link: who crosses, by name (several with |) or the way of a turnaround, links: turnarounds that end at the lights of a street; own: a turnaround that the loop itself takes; mile: where the lights of the way up (0) and down (1) are timed from
TOWNS={'woodward':dict(road='Woodward Avenue',at=[
 dict(name='Coolidge Hwy',street='Coolidge Highway',nodes=[465129007,62201657,62201806,465129008]),
 dict(name='12 Mile Rd',mile=0,street='12 Mile Road|West 12 Mile Road',nodes=[62170493,62170495]),
 dict(name='Webster Rd',street='West Webster Road',links=[39451857,39451858],nodes=[62201681,472501244]),
 dict(name='13 Mile Rd',street='West 13 Mile Road',nodes=[62082285,62082288]),
 dict(name='Normandy Rd',street='Normandy Road',nodes=[62143024,62143025]),
 dict(name='14 Mile Rd',mile=1,street='14 Mile Road',nodes=[62201637,62201774]),
 dict(name='',link=39451885,nodes=[472501320]),dict(name='',link=39451890,nodes=[472501331]),dict(name='',link=39451871,nodes=[13481975714]),dict(name='',link=39451862,nodes=[472501260]),dict(name='',link=39451851,nodes=[472501221]),
 dict(name='',own=8674825,nodes=[61938923]),dict(name='',own=39451892,nodes=[472501338])])}
def unit(v): return v/np.hypot(*v)
def lights(t,d,N,w,wl,hw,laneU,U):
    """[{ name, mile, main: [stops of the loop], cross: [stops of those who cross it] }], a stop: { x, z, turn: direction, half: of the width, post: [x, z], at: metres along the loop or -1 }. Traffic keeps to the right."""
    town=TOWNS[t]; W={e['id']:e for e in d if e['type']=='way' and 'highway' in e.get('tags',{})}; line=lambda e:np.array([N[q] for q in e['nodes'] if q in N]); out=[]
    P=lambda s:np.array(wl.interpolate(s%wl.length).coords[0]); T=lambda s:unit(P(s+1.5)-P(s-1.5)); right=lambda v:np.array([-v[1],v[0]])
    half=lambda e:min(9,int(e['tags']['lanes'])*1.75) if e['tags'].get('lanes','').isdigit() and 'link' not in e['tags']['highway'] else 3
    def free(p): # the nearest place where nobody drives
        for r in np.arange(0,25,.5):
            for k in range(max(1,int(r*4))):
                q=p+r*np.array([np.cos(k*6.2832/max(1,int(r*4))),np.sin(k*6.2832/max(1,int(r*4)))])
                if wl.distance(Point(q))>hw+.9 and laneU.distance(Point(q))>.7: return q
        raise SystemExit(f'no room for a post near {p}')
    def stop(p,v,h,post,at=-1): x,z=U(p); a,b=U(post); return dict(x=round(float(x),1),z=round(float(z),1),turn=round(float(np.arctan2(v[1],v[0])),4),half=round(h*10.17,1),post=[round(float(a),1),round(float(b),1)],at=round(at))
    def main(at,ways): # the loop crosses these ways near at: where its cars stop, and the post behind the crossing on their right
        zone=unary_union([LineString(line(e)).buffer(half(e)+1) for e in ways]); s=[k for k in np.arange(at-40,at+40,.5) if any(zone.contains(Point(P(k)+right(T(k))*o)) for o in np.linspace(-hw+.5,hw-.5,9))]
        a=min(s)-4.5; v=T(a); b=max(s)+1.5; return stop(P(a),v,hw,free(P(b)+right(T(b))*(hw+1.4)),a)
    for c in town['at']:
        J=dict(name=c['name'],main=[],cross=[],**({'mile':c['mile']} if 'mile' in c else {})); at=[wl.project(Point(N[n])) for n in c['nodes']]
        if 'own' in c: # here the loop itself turns round: it waits for the others, who come straight on
            e=W[c['own']]; q=line(e); s=wl.project(Point(q[-1])); a=s-13; v=T(a); J['cross']=[stop(P(a),v,hw,free(P(s)+T(s-3)*(hw+1.5)),a)]; out.append(J); continue
        near=lambda s:min(abs((s-k+wl.length/2)%wl.length-wl.length/2) for k in at)
        if 'street' in c: ways=[e for e in W.values() if e['tags'].get('name') in c['street'].split('|') and LineString(line(e)).distance(Point(N[c['nodes'][0]]))<120]+[W[i] for i in c.get('links',())]
        else: ways=[W[c['link']]]
        sides=[] # each carriageway once
        for k in at:
            if all(abs(k-j[0])>40 for j in sides): sides.append([k,k])
            else: j=min(sides,key=lambda j:abs(k-j[0])); j[0],j[1]=min(j[0],k),max(j[1],k)
        for a,b in sides: J['main'].append(main((a+b)/2,ways if 'link' in c else [e for e in ways if LineString(line(e)).distance(Point(P((a+b)/2)))<20]))
        for e in ways: # who comes from outside, and once more in the middle
            q=line(e); two=e['tags'].get('oneway')!='yes'
            for r in ([q,q[::-1]] if two else [q]):
                l=LineString(r); L=l.length; h=half(e)/2 if two else half(e); ds=np.arange(0,L,.5); D=np.array([wl.distance(l.interpolate(k)) for k in ds]); hit=[k for k in range(1,len(ds)) if D[k-1]>hw+4.5>=D[k]]
                for k in hit:
                    p=np.array(l.interpolate(ds[k]).coords[0]); v=unit(np.array(l.interpolate(min(L,ds[k]+4)).coords[0])-p)
                    if near(wl.project(Point(p+v*8)))>45: continue
                    c0=p+right(v)*(h if two else 0); post=free(p+v*(2*hw+4)+right(v)*(h*(2 if two else 1)+1.2)); J['cross'].append(stop(c0,v,h,post))
        out.append(J); print('  lights',c['name'] or 'turnaround',[j['at'] for j in J['main']],len(J['cross']),'from the side')
    return out
