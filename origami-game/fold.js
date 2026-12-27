/* 平面分層翻折：紙是一疊多邊形（由下到上），每次沿一條線把一邊翻過去。單位 mm，y 往下。 */
(function(root){
const W=210,H=297,M=W/2,EPS=1e-7;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],len=a=>Math.hypot(a[0],a[1]),dist=(a,b)=>len(sub(a,b));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
/* 摺線＝C 和 P 的垂直平分線；s>0 的那一邊（靠近 C）會被翻過去 */
function crease(C,P){const n=sub(C,P),l=len(n);if(l<.01)return null;const u=[n[0]/l,n[1]/l],m=mix(C,P,.5);return{u,c:dot(u,m)}}
const side=(L,p)=>dot(L.u,p)-L.c;
const mirror=(L,p)=>{const s=side(L,p);return[p[0]-2*s*L.u[0],p[1]-2*s*L.u[1]]};
function clip(poly,L,sign){const o=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],x=side(L,a)*sign,y=side(L,b)*sign;if(x>=-EPS)o.push(a);if((x>EPS&&y<-EPS)||(x<-EPS&&y>EPS))o.push(mix(a,b,x/(x-y)))}return o}
const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)};
/* who：這一摺會動到的層（h 值），沒寫就是全部 */
function fold(layers,L,who,tag){if(!L)return layers;const stay=[],mv=[];
  for(const q of layers){if(who!=null&&q.h!==who){stay.push(q);continue}
    const a=clip(q.p,L,-1),b=clip(q.p,L,1);
    if(area(a)>.01)stay.push({...q,p:a});
    if(area(b)>.01)mv.push({...q,p:b.map(p=>mirror(L,p)),f:1-q.f,h:tag!=null?tag:q.h,moved:true})}
  return stay.concat(mv.reverse())}
const flip=layers=>layers.map(q=>({...q,p:q.p.map(p=>[W-p[0],p[1]]),f:1-q.f})).reverse();
const SHEET=[{p:[[0,0],[W,0],[W,H],[0,H]],f:0,h:0}];
const c=Math.cos,s=Math.sin,A=Math.PI/16,R=dist([M,0],[0,M+M/Math.tan(Math.PI/8)-M]);
/* 翅膀：斜邊對齊機身直邊 */
const K=[0,M/Math.tan(Math.PI/8)],KR=dist([M,0],K),WT=[M,KR];
const ACTS=[
 {id:'half',step:0,type:'fold',C:[W,H/2],T:[0,H/2],cap:'把右邊拖到左邊，兩條邊對齊',side:'兩條邊要對齊，上下不要歪'},
 {id:'open',step:0,type:'open',cap:'打開來，中間留下一條摺線'},
 {id:'cl',step:1,type:'fold',C:[0,0],T:[M,M],cap:'把上面兩個角，摺到中間那條線',group:1},
 {id:'cr',step:1,type:'fold',C:[W,0],T:[M,M],cap:'把上面兩個角，摺到中間那條線',group:1},
 {id:'sl',step:2,type:'fold',C:[0,M],T:[M,M*Math.SQRT2],cap:'兩條斜邊再往中線摺一次，機頭會變尖',group:2},
 {id:'sr',step:2,type:'fold',C:[W,M],T:[M,M*Math.SQRT2],cap:'兩條斜邊再往中線摺一次，機頭會變尖',group:2},
 {id:'body',step:3,type:'fold',C:[W,H],T:[0,H],cap:'沿著中線對摺，把右下角拖到左下角',tag:1,noCrease:true},
 {id:'w1',step:4,type:'fold',C:K,T:WT,cap:'摺第一片翅膀：把斜邊拖到右邊，和直邊對齊',who:1,pin:[[M,0],[M,H]],noCrease:true},
 {id:'flip',step:4,type:'flip',cap:'翻到背面，另一片翅膀在後面',noCrease:true},
 {id:'w2',step:4,type:'fold',C:[W-K[0],K[1]],T:[W-WT[0],WT[1]],cap:'摺第二片翅膀：這次往左邊拖，和直邊對齊',who:0,pin:[[M,0],[M,H]],noCrease:true},
 {id:'wings',step:5,type:'wings',cap:'把兩片翅膀打開，完成！',noCrease:true}];
function apply(layers,a){return a.type==='fold'?fold(layers,crease(a.C,a.T),a.who,a.tag):a.type==='open'?SHEET:a.type==='flip'?flip(layers):layers}
/* 紙不能被拉長：手指離固定點不會超過原本的距離 */
function limit(a,P){if(!a.pin)return P;let p=P;for(let k=0;k<12;k++)for(const q of a.pin){const r=dist(a.C,q),d=dist(p,q);if(d>r)p=mix(q,p,r/d)}return p}
const TOL=.075*W;
/* 沒對準時說哪裡不對 */
function judge(a,P,tol){const v=sub(a.T,a.C),l=len(v),u=[v[0]/l,v[1]/l],w=sub(P,a.C),t=dot(w,u)-l,n=Math.abs(w[0]*u[1]-w[1]*u[0]),d=dist(P,a.T);
  if(d<=(tol||TOL))return'ok';if(n>Math.abs(t))return'side';return t<0?'short':'over'}
/* 完成後的立體飛機：把第 3 步的攤平形狀切成 4 片，沿中線和兩條翅膀摺線立起來 */
function panels(){let b=SHEET;for(const a of ACTS.slice(2,6))b=fold(b,crease(a.C,a.T));
  const mid={u:[1,0],c:M},w=sg=>{const u=[sg*c(A),-s(A)];return{u,c:dot(u,[M,0])}};
  const cut=(L,sg)=>b.map(q=>({...q,p:clip(q.p,L,sg)})).filter(q=>area(q.p)>.01),cut2=(ls,L,sg)=>ls.map(q=>({...q,p:clip(q.p,L,sg)})).filter(q=>area(q.p)>.01);
  const l=cut(mid,-1),r=cut(mid,1);
  return[{sg:1,wing:1,ls:cut2(r,w(1),1)},{sg:1,wing:0,ls:cut2(r,w(1),-1)},{sg:-1,wing:0,ls:cut2(l,w(-1),-1)},{sg:-1,wing:1,ls:cut2(l,w(-1),1)}]}
/* 點 → 3D（u 左右、v 機身方向、w 上）。om：翅膀摺線轉幾度，180＝貼著機身、約 88＝打開 */
function lift(pt,pn,om,be){const x=(pt[0]-M)*pn.sg,y=pt[1];
  const B=[c(be),0,s(be)],N=[-s(be),0,c(be)]; // 機身這一面的方向和法線
  if(!pn.wing)return[pn.sg*x*B[0],y,x*B[2]];
  const al=x*s(A)+y*c(A),pe=x*c(A)-y*s(A); // 沿摺線、垂直摺線
  const E=[s(A)*B[0],c(A),s(A)*B[2]],F=[c(A)*B[0],-s(A),c(A)*B[2]];
  const G=[0,1,2].map(i=>F[i]*c(om)-N[i]*s(om));
  return[pn.sg*(al*E[0]+pe*G[0]),al*E[1]+pe*G[1],al*E[2]+pe*G[2]]}
const api={W,H,M,SHEET,ACTS,STEPS:['對摺再打開','摺兩個角','再摺一次斜邊','對摺','摺翅膀','打開翅膀'],TOL,crease,fold,flip,apply,limit,judge,panels,lift,area,dist,mix,side,mirror,clip};
root.PaperFold=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
