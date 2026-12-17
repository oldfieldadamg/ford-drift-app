// Checks firebase/firestore.rules against the local emulator: cd firebase && firebase emulators:start --only auth,firestore --project demo-fda, then node tools/leaderboard-rules-test.mjs
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const DB='projects/demo-fda/databases/(default)/documents',FS='http://127.0.0.1:8080/v1/';
const su=async()=>{const j=await (await fetch(A,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'})).json();return {uid:j.localId,id:j.idToken};};
const V=v=>typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):{stringValue:String(v)};
async function w(t,path,fields,ts=true){const writes=[{update:{name:DB+'/'+path,fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,V(v)]))}}];if(ts)writes[0].updateTransforms=[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}];
 const r=await fetch(FS+DB+':commit',{method:'POST',headers:{Authorization:'Bearer '+t.id,'Content-Type':'application/json'},body:JSON.stringify({writes})});return r.status;}
const a=await su(),b=await su();const P=(s,bd,u)=>`seasons/${s}/boards/${bd}/scores/${u}`;
const ok=e=>e===200?'allowed':'denied';
const cases=[
 ['A first lap 65.2', await w(a,P('v4.7','lap~fair',a.uid),{name:'Adam',car:'Mustang',v:65.2}),200],
 ['A slower lap 70', await w(a,P('v4.7','lap~fair',a.uid),{name:'Adam',car:'Mustang',v:70}),403],
 ['A faster lap 60.5', await w(a,P('v4.7','lap~fair',a.uid),{name:'Adam',car:'Mustang',v:60.5}),200],
 ['B writes into A entry', await w(b,P('v4.7','lap~fair',a.uid),{name:'B',car:'x',v:10}),403],
 ['B own lap 62', await w(b,P('v4.7','lap~fair',b.uid),{name:'Bob',car:'GT',v:62}),200],
 ['extra field', await w(b,P('v4.7','ta~fair~3',b.uid),{name:'Bob',car:'GT',v:200,hack:'1'}),403],
 ['name too long', await w(b,P('v4.7','ta~fair~3',b.uid),{name:'x'.repeat(17),car:'GT',v:200}),403],
 ['time 0.5 s', await w(b,P('v4.7','ta~fair~3',b.uid),{name:'Bob',car:'GT',v:0.5}),403],
 ['no server time', await w(b,P('v4.7','ta~fair~3',b.uid),{name:'Bob',car:'GT',v:200},false),403],
 ['bad board', await w(b,P('v4.7','cheat~x',b.uid),{name:'Bob',car:'GT',v:200}),403],
 ['bad season', await w(b,P('latest','ta~fair~3',b.uid),{name:'Bob',car:'GT',v:200}),403],
 ['drift score 5000', await w(b,P('v4.7','drift~fair~120',b.uid),{name:'Bob',car:'GT',v:5000}),200],
 ['drift lower 4000', await w(b,P('v4.7','drift~fair~120',b.uid),{name:'Bob',car:'GT',v:4000}),403],
 ['drift higher 9000', await w(b,P('v4.7','drift~fair~120',b.uid),{name:'Bob',car:'GT',v:9000}),200],
];
let bad=0;for(const [n,got,exp] of cases){if(got!==exp)bad++;console.log((got===exp?'OK  ':'FAIL')+' '+n+': '+ok(got));}
const del=await fetch(FS+DB+'/'+P('v4.7','lap~fair',a.uid),{method:'DELETE',headers:{Authorization:'Bearer '+a.id}});console.log((del.status===403?'OK  ':'FAIL')+' delete own: '+del.status);
const q=await fetch(FS+DB+'/seasons/v4.7/boards/lap~fair:runQuery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'v'},direction:'ASCENDING'}],limit:10}})});
console.log('public read',q.status,JSON.stringify((await q.json()).map(x=>x.document&&[x.document.fields.name.stringValue,x.document.fields.v])));
console.log(bad?'FAILURES '+bad:'all rule cases pass');
