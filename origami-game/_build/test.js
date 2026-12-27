const F=require('../fold.js');let bad=0;const ok=(n,v,x='')=>{console.log(v?'過':'不過',n,x);if(!v)bad++};
const sum=l=>l.reduce((s,q)=>s+F.area(q.p),0),A=F.W*F.H;let st=F.SHEET;
for(const a of F.ACTS){const b=st;st=F.apply(st,a);ok(a.id+' 紙沒有變大變小',Math.abs(sum(st)-A)<1e-3,st.length+' 層');
 if(a.type==='fold'){const L=F.crease(a.C,a.T);ok(a.id+' 角落在圓點',F.dist(F.mirror(L,a.C),a.T)<1e-9);
  ok(a.id+' 抓的點真的在紙邊',b.some(q=>(a.who==null||q.h===a.who)&&q.p.some((p,i)=>{const r=q.p[(i+1)%q.p.length];return F.dist(p,a.C)+F.dist(a.C,r)-F.dist(p,r)<1e-6})));
  if(a.pin){ok(a.id+' 圓點拖得到',F.dist(F.limit(a,a.T),a.T)<1e-6);let w=0;for(let i=0;i<4000;i++){const P=F.limit(a,[Math.random()*400-100,Math.random()*500-100]),l=F.crease(a.C,P);if(l)for(const q of a.pin)w=Math.max(w,F.side(l,q))}ok(a.id+' 亂拖也不會扯開機身',w<.6,w.toFixed(3))}
  let e=0;for(let i=0;i<500;i++){const P=[Math.random()*300-45,Math.random()*400-50];e=Math.max(e,Math.abs(sum(F.fold(b,F.crease(a.C,P),a.who))-A))}ok(a.id+' 亂拖 500 次紙不變形',e<.5,e.toFixed(4));
  const v=[a.T[0]-a.C[0],a.T[1]-a.C[1]],at=(t,n)=>[a.C[0]+v[0]*t-v[1]*n,a.C[1]+v[1]*t+v[0]*n];
  ok(a.id+' 提示正確',F.judge(a,a.T)==='ok'&&F.judge(a,at(.5,0))==='short'&&F.judge(a,at(1.5,0))==='over'&&F.judge(a,at(1,.5))==='side')}}
/* 立體：同一片紙的邊長不變，相鄰兩片接在一起 */
const P=F.panels();ok('四片面積＝整張紙',Math.abs(P.reduce((s,p)=>s+sum(p.ls),0)-A)<1e-3);
let e=0;const d3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
for(const om of[3.1,2.4,1.5])for(const p of P)for(const q of p.ls)q.p.forEach((a,i)=>{const b=q.p[(i+1)%q.p.length];e=Math.max(e,Math.abs(d3(F.lift(a,p,om,1.47),F.lift(b,p,om,1.47))-F.dist(a,b)))});
ok('立體時紙沒有拉長',e<1e-6,e.toExponential(1));
const g=[F.M+Math.tan(Math.PI/16)*200,200];ok('翅膀和機身接在一起',d3(F.lift(g,P[0],1.5,1.47),F.lift(g,P[1],1.5,1.47))<1e-6);
const tip=P[0].ls[0].p.reduce((m,p)=>p[0]>m[0]?p:m);ok('打開後翅膀往外、比機身底高',F.lift(tip,P[0],1.5,1.47)[0]>50&&F.lift(tip,P[0],1.5,1.47)[2]>20,F.lift(tip,P[0],1.5,1.47).map(x=>x.toFixed(0)).join(','));
/* 丟飛機：力道、角度的結果要合理 */
const T=require('../throw.js'),R=Math.PI/180;let w=0;for(let v=2;v<=10;v+=.5)for(let a=-28;a<=74;a+=6){const s=T.fly(v,a*R);if(!(s.t<25&&s.x>-3&&s.x<16&&s.top<6))w++}ok('怎麼丟都會落地、不會飛出畫面範圍',!w,w);
ok('平平丟比丟太陡遠',T.fly(6,5*R).x>T.fly(6,65*R).x+3);ok('太大力會翻圈',T.fly(10,10*R).turn>1.57&&T.fly(5,10*R).turn<1.57);
ok('每個目標距離都丟得到',[7,8,9,10,11,12,13].every(g=>{for(let v=2;v<=10;v+=.2)if(Math.abs(T.fly(v,8*R).x-g)<=1)return true}));
console.log(bad?'有 '+bad+' 項不過':'全部過');process.exit(bad?1:0);
