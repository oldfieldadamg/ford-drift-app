// Checks firebase/firestore.rules against the local emulator:
//   cd firebase && firebase emulators:start --only auth,firestore --project demo-fda
//   node tools/leaderboard-rules-test.mjs
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const DB='projects/demo-fda/databases/(default)/documents',FS='http://127.0.0.1:8080/v1/';
const su=async()=>{const j=await (await fetch(A,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'})).json();return {uid:j.localId,id:j.idToken};};
const V=v=>typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):{stringValue:String(v)};
async function commit(t,writes){const r=await fetch(FS+DB+':commit',{method:'POST',headers:{Authorization:'Bearer '+t.id,'Content-Type':'application/json'},body:JSON.stringify({writes})});return r.status;}
const up=(path,fields,ts=true)=>{const w={update:{name:DB+'/'+path,fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,V(v)]))}};if(ts)w.updateTransforms=[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}];return w;};
const w=(t,path,fields,ts=true)=>commit(t,[up(path,fields,ts)]);
const del=(t,path)=>commit(t,[{delete:DB+'/'+path}]);
const a=await su(),b=await su(),P=(s,bd,u)=>`seasons/${s}/boards/${bd}/scores/${u}`;
const tag='z'+Date.now().toString(36);
const trk=(uid,author,extra={})=>Object.assign({uid,author,name:'Test Loop',type:'circuit',theme:'fair',surf:'asphalt',tags:'race drift',stars:2,len:2400,pv:'{"w":200}',ver:'4.8'},extra);
// The game's own season, so that a release whose number the rules do not know shows up here.
const {SEASON}=await import('../app/src/core/version.js');
const lap=(board,v,season='v4.8')=>w(b,P(season,board,b.uid),{name:'Bob'+tag,car:'GT',v});
const cases=[
 ['score before claiming a name', await w(a,P('v4.8','lap~fair',a.uid),{name:'Adam'+tag.slice(-4),car:'Mustang',v:65.2}),403],
 ['A claims name', await w(a,'names/adam'+tag,{uid:a.uid,name:'Adam'+tag},false),200],
 ['B claims the same name', await w(b,'names/adam'+tag,{uid:b.uid,name:'ADAM'+tag},false),403],
 ['B claims name with A uid', await w(b,'names/bob'+tag,{uid:a.uid,name:'Bob'+tag},false),403],
 ['name key not lower-case match', await w(b,'names/x'+tag,{uid:b.uid,name:'Bob'+tag},false),403],
 ['name with slash chars', await w(b,'names/b..'+tag,{uid:b.uid,name:'B..'+tag},false),403],
 ['B claims own name', await w(b,'names/bob'+tag,{uid:b.uid,name:'Bob'+tag},false),200],
 ['A first lap 65.2', await w(a,P('v4.8','lap~fair',a.uid),{name:'Adam'+tag,car:'Mustang',v:65.2}),200],
 ['A slower lap 70', await w(a,P('v4.8','lap~fair',a.uid),{name:'Adam'+tag,car:'Mustang',v:70}),403],
 ['A faster lap 60.5', await w(a,P('v4.8','lap~fair',a.uid),{name:'Adam'+tag,car:'Mustang',v:60.5}),200],
 ['B posts as Adam', await w(b,P('v4.8','lap~fair',b.uid),{name:'Adam'+tag,car:'GT',v:50}),403],
 ['B writes into A entry', await w(b,P('v4.8','lap~fair',a.uid),{name:'Bob'+tag,car:'x',v:10}),403],
 ['B own lap 62', await w(b,P('v4.8','lap~fair',b.uid),{name:'Bob'+tag,car:'GT',v:62}),200],
 ['extra field', await w(b,P('v4.8','ta~fair~3',b.uid),{name:'Bob'+tag,car:'GT',v:200,hack:'1'}),403],
 ['time 0.5 s', await w(b,P('v4.8','ta~fair~3',b.uid),{name:'Bob'+tag,car:'GT',v:0.5}),403],
 ['no server time', await w(b,P('v4.8','ta~fair~3',b.uid),{name:'Bob'+tag,car:'GT',v:200},false),403],
 ['bad board', await w(b,P('v4.8','cheat~x',b.uid),{name:'Bob'+tag,car:'GT',v:200}),403],
 ['bad season', await w(b,P('latest','ta~fair~3',b.uid),{name:'Bob'+tag,car:'GT',v:200}),403],
 ['drift score 5000', await w(b,P('v4.8','drift~fair~120',b.uid),{name:'Bob'+tag,car:'GT',v:5000}),200],
 ['drift lower 4000', await w(b,P('v4.8','drift~fair~120',b.uid),{name:'Bob'+tag,car:'GT',v:4000}),403],
 ['drift higher 9000', await w(b,P('v4.8','drift~fair~120',b.uid),{name:'Bob'+tag,car:'GT',v:9000}),200],
 // seasons: v4.8 and today's game, and what comes after it; the boards of older versions are closed
 ['season of today', await lap('lap~fair',62,SEASON),200],
 ['next version 5.10', await lap('lap~fair',62,'v5.10'),200],
 ['next version 6.0', await lap('lap~fair',62,'v6.0'),200],
 ['test season v0.0', await lap('lap~fair',62,'v0.0'),200],
 ...await Promise.all(['v4.7','v4.9','v5.0','v5.8','v5.08','v0.1','v99.9'].map(async s=>[`closed season ${s}`, await lap('lap~fair',62,s),403])),
 // results: just possible and just impossible
 ['Suzuka in 51 s', await lap('lap~suzuka',51),403],
 ['Suzuka in 53 s', await lap('lap~suzuka',53),200],
 ['3 laps of Suzuka in 150 s', await lap('ta~suzuka~3',150),403],
 ['3 laps of Suzuka in 160 s', await lap('ta~suzuka~3',160),200],
 ['race, 10 laps of Fairlane in 79 s', await lap('race~fair~10',79),403],
 ['race, 10 laps of Fairlane in 150 s', await lap('race~fair~10',150),200],
 ['stage Haruna in 60 s', await lap('ta~haruna~stage',60),403],
 ['stage Haruna in 170 s', await lap('ta~haruna~stage',170),200],
 ['race on stage Haruna in 60 s', await lap('race~haruna~stage',60),403],
 ['track the rules do not know, 4 s', await lap('lap~newtrack',4),403],
 ['track the rules do not know, 30 s', await lap('lap~newtrack',30),200],
 ['1/4 mile in 4.9 s', await lap('drag~1320',4.9),403],
 ['1/4 mile in 7.066 s', await lap('drag~1320',7.066),200],
 ['1/8 mile in 2.9 s', await lap('drag~660',2.9),403],
 ['1/8 mile in 4.5 s', await lap('drag~660',4.5),200],
 ['drift, 60 s, 400,000 points', await lap('drift~depot~60',400000),403],
 ['drift, 60 s, 300,000 points', await lap('drift~depot~60',300000),200],
 ['drift, jumps, 60 s, 900,000 points', await lap('drift~offroad~60',900000),200],
 ['drift, stage, 3 million points', await lap('drift~haruna~stage',3e6),403],
 ['drift, stage, 900,000 points', await lap('drift~haruna~stage',9e5),200],
 // boards that no game has
 ...await Promise.all(['lap~fair~3','ta~fair','ta~fair~0','ta~fair~x','race~fair','drag~1000','drag~1320~x','drift~depot','drift~depot~0','drift~depot~x','lap~'].map(async x=>[`no such board: ${x}`, await lap(x,300),403])),
 ['A shares a track', await commit(a,[up('tracks/'+a.uid+'_c1',trk(a.uid,'Adam'+tag)),up('trackData/'+a.uid+'_c1',{uid:a.uid,data:'{"raw":[[0,0]],"opts":{}}'},false)]),200],
 ['A updates own track', await commit(a,[up('tracks/'+a.uid+'_c1',trk(a.uid,'Adam'+tag,{name:'Test Loop 2'}))]),200],
 ['B overwrites A track', await commit(b,[up('tracks/'+a.uid+'_c1',trk(b.uid,'Bob'+tag))]),403],
 ['B shares under A id prefix', await commit(b,[up('tracks/'+a.uid+'_c9',trk(b.uid,'Bob'+tag))]),403],
 ['B shares as author Adam', await commit(b,[up('tracks/'+b.uid+'_c1',trk(b.uid,'Adam'+tag))]),403],
 ['track with extra field', await commit(b,[up('tracks/'+b.uid+'_c1',trk(b.uid,'Bob'+tag,{evil:'1'}))]),403],
 ['track bad type', await commit(b,[up('tracks/'+b.uid+'_c1',trk(b.uid,'Bob'+tag,{type:'x'}))]),403],
 ['track data too big', await commit(b,[up('trackData/'+b.uid+'_c1',{uid:b.uid,data:'x'.repeat(800001)},false)]),403],
 ['B overwrites A track data', await commit(b,[up('trackData/'+a.uid+'_c1',{uid:b.uid,data:'{"raw":[]} xx'},false)]),403],
 ['track data without its entry in the list', await commit(b,[up('trackData/'+b.uid+'_c7',{uid:b.uid,data:'{"raw":[[0,0]],"opts":{}}'},false)]),403],
 ['B deletes A track', await del(b,'tracks/'+a.uid+'_c1'),403],
 ['B deletes A name', await del(b,'names/adam'+tag),403],
 ['A deletes own track + data', await commit(a,[{delete:DB+'/tracks/'+a.uid+'_c1'},{delete:DB+'/trackData/'+a.uid+'_c1'}]),200],
 ['A deletes own score', await del(a,P('v4.8','lap~fair',a.uid)),403],
];
let bad=0;for(const [n,got,exp] of cases){if(got!==exp)bad++;console.log((got===exp?'OK  ':'FAIL')+' '+n+': '+(got===200?'allowed':'denied '+got));}
const q=await fetch(FS+DB+'/seasons/v4.8/boards/lap~fair:runQuery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'v'},direction:'ASCENDING'}],limit:10}})});
console.log('public read of a board:',q.status);
console.log(bad?'FAILURES: '+bad:'all '+cases.length+' rule cases pass');
