/* 珠子和穿珠的線：狀態、路線、畫法。線用 /lib/hy-cord/cord.js 的曲線和畫線。node 也能載入，給測試用 */
(function(root){
 const C=typeof module!=='undefined'?require('../lib/hy-cord/cord.js'):root.HyCord,N=14,HL=.42,HW=.47,rad=a=>a*Math.PI/180,ease=q=>q*q*(3-2*q),lerp=(a,b,q)=>a+(b-a)*q;
 const COL={blue:{edge:'#1f4f78',main:'#3b82b8',light:'#a9d0ec'},orange:{edge:'#8a4210',main:'#e07b2c',light:'#ffd0a3'},old:{edge:'#b3a58f',main:'#d6cab6',light:'#efe7d9'}};
 const clone=o=>JSON.parse(JSON.stringify(o));
 function begin(K){const th={};for(const id in K.threads||{}){const t=K.threads[id];th[id]={passes:(t.init||[]).map(([b,s,half])=>({b,s,half:!!half,tilt:/^c/.test(b)&&!half?.1:0})),end:t.end||[.5,0],len:1}}return{pos:clone(K.layout||{}),th,vs:1,cam:0,zoom:1,gone:{}}}
 /* 套用一個動作，得到做完後的狀態 */
 function apply(S,A){S=clone(S);Object.assign(S.pos,A.show||{},A.to||{});
  if(A.pass)addPass(S,A);
  if(A.tight)S.vs=A.tight;if(A.cam!=null)S.cam=A.cam;if(A.zoom)S.zoom=A.zoom;
  if(A.drop){for(const id in S.th)S.th[id].passes=S.th[id].passes.filter(p=>p.b!==A.drop);delete S.pos[A.drop]}
  if(A.cut)S.th[A.cut].len=0;return S}
 function addPass(S,A){const[t,b,s]=A.pass,h=S.th[t];h.passes.push({b,s,off:A.off||0,tilt:A.tilt||0,via:A.via});(A.more||[]).forEach(([b,s])=>h.passes.push({b,s}));const l=h.passes[h.passes.length-1],q=S.pos[l.b],d=l.s?-1:1;h.end=A.end||[.55*d*Math.cos(rad(q[2])),.55*d*Math.sin(rad(q[2]))];h.len=1}
 function states(K){const o=[begin(K)];K.acts.forEach(a=>o.push(apply(o[o.length-1],a)));return o}
 /* 進去的孔、出來的孔 */
 function ports(q,s){const d=s?-1:1,x=Math.cos(rad(q[2]))*HL*d,y=Math.sin(rad(q[2]))*HL*d;return{in:[q[0]-x,q[1]-y],out:[q[0]+x,q[1]+y],ax:[x,y]}}
 function path(K,S,id){const T=K.threads[id],h=S.th[id],P=T.start?[T.start]:[],mark=[];
  h.passes.forEach((p,i)=>{const q=S.pos[p.b],o=ports(q,p.s),nx=-Math.sin(rad(q[2]))*(p.off||0),ny=Math.cos(rad(q[2]))*(p.off||0),g=.36,t=p.tilt||0;
   (p.via||[]).forEach(v=>P.push([q[0]+v[0]*S.vs,q[1]+v[1]*S.vs]));
   if(p.half)P.push([q[0],q[1]]);else P.push([o.in[0]-o.ax[0]*g+nx,o.in[1]-o.ax[1]*g+ny+t],[o.in[0]+nx,o.in[1]+ny+t],[q[0]+nx,q[1]+ny]);
   P.push([o.out[0]+nx,o.out[1]+ny-t],[o.out[0]+o.ax[0]*g+nx,o.out[1]+o.ax[1]*g+ny-t]);mark[i]=P.length-1});
  const l=P[P.length-1];P.push([l[0]+h.end[0],l[1]+h.end[1]]);const R=C.build([P],N);
  return{R,at:i=>i<0?0:R.L[mark[i]*N],P}}
 const mixPos=(A,B,q)=>{const o={};for(const k in B){const a=A[k]||B[k],b=B[k];o[k]=[lerp(a[0],b[0],q),lerp(a[1],b[1],q),b[2]]}for(const k in A)if(!B[k])o[k]=A[k];return o};
 /* 動作 A 做到 q（0 到 1）時，要畫的東西：珠子位置、每條線畫到哪 */
 function between(K,S0,A,S1,q){const e=ease(q),pre=A.pass&&A.to?.4:0,shown={...S0.pos,...A.show||{}};
  const mq=A.pass?(pre?ease(Math.min(1,q/pre)):1):A.show&&!A.to?1:e,S=clone(A.pass?S1:S0);S.pos=A.drop?{...S0.pos}:mixPos(shown,S1.pos,mq);S.vs=lerp(S0.vs,S1.vs,e);S.cam=lerp(S0.cam,S1.cam,ease(Math.min(1,q*2.5)));S.zoom=lerp(S0.zoom,S1.zoom,e);
  const fade={},head={};for(const k in S.pos)if(!S0.pos[k])fade[k]=Math.min(1,q*(A.pass?6:3));
  if(A.drop){const p=S.pos[A.drop];S.pos[A.drop]=[p[0]-e*1.4,p[1]+e*.9,p[2]];fade[A.drop]=1-ease(Math.max(0,q*1.6-.6));S.th=clone(S1.th)}
  if(A.pass){const t=A.pass[0],n=S0.th[t].passes.length,w=path(K,S,t),a=n?w.at(n-1)+Math.min(.5,(w.R.len-w.at(n-1))/3):.35,p=pre?Math.max(0,(q-pre)/(1-pre)):Math.max(0,(q-.12)/.88);head[t]=lerp(a,w.R.len,ease(p));S.now=A.pass[1]}
  if(A.cut)S.th[A.cut].len=1-Math.min(1,e*1.6);
  return{S,fade,head,A,q}}
 const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
 /* 一顆珠子：圓角短圓柱，兩端看得到孔。see＝透明度，1 是不透明 */
 function bead(g,V,q,c,o={}){const u=V.u,X=V.x+q[0]*u,Y=V.y+q[1]*u,l=HL*u*(o.k||1),w=HW*u*(o.k||1),see=o.see==null?1:o.see,hole=(o.hole||.13)*u;g.save();g.globalAlpha=(o.fade==null?1:o.fade);g.translate(X,Y);g.rotate(rad(q[2]));
  const body=()=>{g.beginPath();g.roundRect(-l,-w,2*l,2*w,l*.72)};
  g.save();g.globalAlpha*=see;const G=g.createLinearGradient(0,-w,0,w),up=Math.cos(rad(q[2]))>=-.01;G.addColorStop(0,shade(c,up?.45:-.14));G.addColorStop(.45,c);G.addColorStop(1,shade(c,up?-.14:.45));body();g.fillStyle=G;g.fill();g.restore();
  body();g.lineWidth=.045*u;g.strokeStyle=o.ring||shade(c,-.42);if(o.ring)g.lineWidth=.085*u;g.stroke();
  g.fillStyle=shade(c,-.5);for(const s of[-1,1]){g.beginPath();g.ellipse(s*l*.93,0,l*.13,hole,0,0,7);g.fill()}
  g.rotate(-rad(q[2]));if(see>.8){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(-w*.32,-w*.42,w*.2,w*.12,-.6,0,7);g.fill()}
  if(o.n){g.fillStyle='rgba(58,42,38,.82)';g.font='700 '+.36*u+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.n,0,.03*u)}
  g.restore()}
 function tip(g,V,p,c,txt){const r=Math.max(9,Math.min(13,V.u*.18)),x=V.x+p[0]*V.u,y=V.y+p[1]*V.u;g.fillStyle=txt?'#fff':c.main;g.strokeStyle=c.edge;g.lineWidth=2.5;g.beginPath();g.arc(x,y,txt?r:r*.62,0,7);g.fill();g.stroke();if(txt){g.fillStyle=c.edge;g.font='900 '+r*1.15+'px "Noto Sans TC","PingFang TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+.5)}}
 /* 外科結的兩條線。n1、n2＝兩次的交叉數；t1、t2＝拉緊程度；hid＝藏進珠子 */
 function knot(n1,n2,t1,t2,hid=0){const w1=lerp(1.02,.52,t1),a1=lerp(.27,.13,t1),y1=lerp(-.1,.02,t1),w2=lerp(.92,.4,t2),a2=lerp(.24,.13,t2),y2=lerp(-1.12,-.44,t2),J=8,A=[[-1.62,.72],[-1.3,.42]];
  /* 稀疏和密集的點之間要補點，曲線才不會彈過頭、多出交叉 */
  const curve=(p,a,b,q)=>{for(const t of[.2,.4,.6,.8]){const u=1-t;A.push([0,1].map(i=>u*u*u*p[i]+3*u*u*t*a[i]+3*u*t*t*b[i]+t*t*t*q[i]))}};
  curve([-1.3,.42],[-1.1,.3],[-w1-.1,y1+a1],[-w1,y1+a1]);
  for(let j=0;j<=n1*J/2;j++){const s=j/(n1*J/2);A.push([-w1+2*w1*s,y1+a1*Math.cos(Math.PI*n1*s)])}
  const m=lerp(1.45,.95,(t1+t2)/2);curve([w1,y1-a1],[m,y1-a1],[m,y2+a2],[w2,y2+a2]);
  for(let j=0;j<=n2*J/2;j++){const s=j/(n2*J/2);A.push([w2-2*w2*s,y2+a2*Math.cos(Math.PI*n2*s)])}
  const z=[-lerp(1.5,1.25,t2),lerp(-1.8,-1.15,t2)];curve([-w2,y2-a2],[-w2-.12,y2-a2],[z[0]+.2,z[1]+.2],z);A.push(z);
  const B=A.map(p=>[.004-p[0],p[1]]); /* 差一點點，交叉才不會剛好落在兩個點上、被算兩次 */if(!hid)return[A,B];
  const H=(L,sg)=>L.map((p,i)=>{const z=i>=L.length-2?[i===L.length-1?.95:.5,-.42+sg*.1-(i===L.length-1?.25:0)]:[p[0]*.3+.02,.12+p[1]*.3];return[lerp(p[0],z[0],hid),lerp(p[1],z[1],hid)]});return[H(A,-1),H(B,1)]}
 /* 同一次纏繞裡，在上面的線傾斜方向都一樣；第二次相反，才是平的 */
 function knotOvers(R,X,ySplit){return X.map(c=>{const p=C.point(R,c.l2-.012),q=C.point(R,c.l2+.012),up=(q[0]-p[0])*(q[1]-p[1])<0;return(c.y>ySplit?up:!up)?1:0})}
 const split=(t1,t2)=>(lerp(-.37,-.11,t1)+lerp(-.88,-.31,t2))/2; /* 兩次纏繞的分界高度 */
 const api={split,begin,apply,states,ports,path,between,bead,tip,knot,knotOvers,COL,HL,HW,ease,lerp,rad,clone};
 if(typeof module!=='undefined')module.exports=api;else root.Beads=api;
})(typeof window==='undefined'?globalThis:window);
