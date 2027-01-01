const F=require('../fold.js'),T=require('../teller.js');let bad=0;const ok=(n,v,x='')=>{console.log(v?'過':'不過',n,x);if(!v)bad++};
const K=F.WORKS.fortune,A=F.W*F.W,sum=l=>l.reduce((s,q)=>s+F.area(q.p),0);let st=K.SHEET;
for(const a of K.ACTS){const b=st;st=F.apply(st,a);ok(a.id+' 紙沒有變大變小',Math.abs(sum(st)-A)<1e-3,st.length+' 層');
 if(a.type==='fold'){ok(a.id+' 抓的點真的在紙上',b.some(q=>q.p.some((p,i)=>{const r=q.p[(i+1)%q.p.length];return F.dist(p,a.C)+F.dist(a.C,r)-F.dist(p,r)<1e-6})));
  let e=0;for(let i=0;i<300;i++)e=Math.max(e,Math.abs(sum(F.fold(b,F.crease(a.C,[Math.random()*300-45,Math.random()*300-45]),a.who))-A));ok(a.id+' 亂拖紙不變形',e<.5,e.toFixed(4))}}
const xs=st.flatMap(q=>q.p.map(p=>p[0])),ys=st.flatMap(q=>q.p.map(p=>p[1])),M=F.M;ok('對摺後是 2:1 長方形',Math.abs(Math.min(...xs)-M/2)<1e-6&&Math.abs(Math.max(...xs)-M*1.5)<1e-6&&Math.abs(Math.min(...ys)-M/2)<1e-6&&Math.abs(Math.max(...ys)-M)<1e-6);
const before=F.WORKS.fortune.ACTS.slice(0,-2).reduce((s,a)=>F.apply(s,a),K.SHEET);ok('翻面後外面都是同一色',before[before.length-1].f===1);
/* 立體：每片三角形的邊長固定、外面方格的尖角和中心一樣長 */
let e=0,low=9;const d=(p,q)=>Math.hypot(...T.sub(p,q)),want=t=>t.uv.map((u,i)=>Math.hypot(u[0]-t.uv[(i+1)%3][0],u[1]-t.uv[(i+1)%3][1]));
const poses=[[.999,.003],[.6,.05],[.05,.05],[.86,.03],[.03,.86],[.4,.4]];for(const[a,b]of poses)for(const t of T.shape(a,b)){want(t).forEach((w,i)=>e=Math.max(e,Math.abs(d(t.p[i],t.p[(i+1)%3])-w)));low=Math.min(low,...t.p.map(p=>p[2]))}
ok('怎麼開合紙都沒有拉長',e<1e-9,e.toExponential(1));
const flat=T.shape(.9999999,0);ok('開頭和對摺後的平面接得上',flat.every(t=>t.p.every(p=>Math.abs(p[1])<.01&&p[2]>-.01&&p[2]<1.01&&Math.abs(p[0])<1.01)));
/* 張開時，每個方向剛好看得到一片，而且就是查表那一片 */
const e1=76*Math.PI/180,dir=[0,-Math.cos(e1),Math.sin(e1)];for(const n of[1,2]){const s=T.shape(...T.pose(n,1)),gap=[0,1,2,3].every(k=>{const g=i=>{const t=s.find(t=>t.in===i);return t.n[0]*0+Math.abs(t.p[2][n%2?0:1])};return g(T.slot(k,n))>.8});ok((n%2?'單數':'雙數')+'張開時看得到對的 4 片',gap&&[0,1,2,3].every(k=>{const t=s.find(t=>t.in===T.slot(k,n));return t.n[0]*dir[0]+t.n[1]*dir[1]+t.n[2]*dir[2]>.02}))}
ok('8 句剛好各對到一種',new Set([0,1,2,3].flatMap(k=>[T.slot(k,1),T.slot(k,2)])).size===8);ok('每組 8 句、最多 8 個字',T.SETS.every(s=>s.words.length===8&&s.words.every(w=>[...w].length<=8)));
console.log(bad?'有 '+bad+' 項不過':'全部過');process.exit(bad?1:0);
