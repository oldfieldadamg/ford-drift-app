# The American height files (USGS 3DEP, 1 m) that cover a track.
import re,subprocess,concurrent.futures as cf
S='https://prd-tnm.s3.amazonaws.com/?list-type=2&prefix=StagedProducts/Elevation/1m/Projects/'
def ls(p,d=True): return subprocess.run(['curl','-s','-m','40',S+p+('&delimiter=/' if d else '')],capture_output=True,text=True).stdout
pr=set()
def pages():
    tok=''; out=[]
    while True:
        t=ls(tok and '&continuation-token='+tok.replace('+','%2B').replace('/','%2F').replace('=','%3D')); out+=re.findall(r'<Prefix>StagedProducts/Elevation/1m/Projects/([^/<]+)/</Prefix>',t); m=re.search(r'<NextContinuationToken>([^<]+)',t)
        if not m: return out
        tok=m.group(1)
al=pages(); print(len(al))
want={'CA':'10_x61y405','GA':'17_x24y378','MI':'17_x31y469'}
def f(p):
    st=p[:2]
    if st not in want: return
    t=ls(f'{p}/TIFF/USGS_1M_{want[st]}',False); k=re.findall(r'<Key>([^<]+)',t); return k
with cf.ThreadPoolExecutor(24) as ex:
    for k in ex.map(f,al):
        if k: print(k)
