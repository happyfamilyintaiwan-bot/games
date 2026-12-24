/* 手作圖解共用的「線」：中國結先用，鉤針、棒針、串珠沿用。只管路線、交叉和畫線，不管玩法。
   路線＝幾段線（strand）的控制點；head＝線目前走到的長度；交叉依「後到的那次」排序，overs[k]＝1 後到的線在上面（壓）、0 在下面（挑）。
   座標：x 往右、y 往下，單位自訂；粗細 w 用同一個單位。測試：node chinese-knot/_build/test.js */
(function(root){
 /* Catmull-Rom 曲線：線會通過每一個控制點 */
 function spline(p,n){const o=[],at=i=>p[Math.max(0,Math.min(p.length-1,i))];
  for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
   for(let k=0;k<n;k++){const t=k/n,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}
  o.push(p[p.length-1].slice());return o}
 function build(strands,n=14){const P=[],L=[],S=[],E=[];let len=0;
  strands.forEach((s,k)=>{const q=spline(s,n);E[k]={i0:P.length,l0:len};q.forEach((v,i)=>{if(i)len+=Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1]);P.push(v);L.push(len);S.push(k)});E[k].i1=P.length-1;E[k].l1=len});
  return{P,L,S,E,len}}
 function crossings(R){const{P,L,S}=R,o=[];
  for(let j=1;j<P.length;j++){if(S[j]!==S[j-1])continue;const c=P[j-1],d=P[j];
   for(let i=1;i<j-1;i++){if(S[i]!==S[i-1])continue;const a=P[i-1],b=P[i];
    if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))continue;
    const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],D=rx*sy-ry*sx;if(!D)continue;
    const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/D,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/D;
    if(t<0||t>=1||u<0||u>=1)continue;
    if(S[i]!==S[j]&&i-1===R.E[S[i]].i0&&j-1===R.E[S[j]].i0)continue; /* 兩段線共用的對折點，不是交叉 */
    o.push({x:a[0]+rx*t,y:a[1]+ry*t,l1:L[i-1]+(L[i]-L[i-1])*t,l2:L[j-1]+(L[j]-L[j-1])*u})}}
  /* 交叉剛好落在兩小段的接縫時會算到兩次，只留一次（不然上下順序會錯位，畫面會閃） */
  return o.sort((a,b)=>a.l2-b.l2).filter((c,i)=>!o.slice(0,i).some(d=>Math.abs(d.l1-c.l1)<.01&&Math.abs(d.l2-c.l2)<.01))}
 /* 交叉的先後次序，用來確認「拉緊」前後是同一個結 */
 const signature=X=>X.map((c,k)=>[[c.l1,k],[c.l2,k]]).flat().sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join(',');
 const strandAt=(R,l)=>{for(let k=0;k<R.E.length;k++)if(l<=R.E[k].l1+1e-6)return k;return R.E.length-1};
 function point(R,l,k=strandAt(R,l)){const e=R.E[k];let a=e.i0,b=e.i1;while(b-a>1){const m=(a+b)>>1;R.L[m]<l?a=m:b=m}
  const q=Math.max(0,Math.min(1,(l-R.L[a])/((R.L[b]-R.L[a])||1)));return[R.P[a][0]+(R.P[b][0]-R.P[a][0])*q,R.P[a][1]+(R.P[b][1]-R.P[a][1])*q]}
 function piece(R,k,l0,l1){const e=R.E[k];l0=Math.max(l0,e.l0);l1=Math.min(l1,e.l1);if(l1<=l0)return[];const o=[point(R,l0,k)];for(let i=e.i0;i<=e.i1;i++)if(R.L[i]>l0&&R.L[i]<l1)o.push(R.P[i]);o.push(point(R,l1,k));return o}
 function stroke(g,V,pts,c,w,cap='round'){if(pts.length<2)return;g.strokeStyle=c;g.lineWidth=w*V.u;g.lineCap=cap;g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](V.x+p[0]*V.u,V.y+p[1]*V.u));g.stroke()}
 const rope=(g,V,p,c,w,cap)=>{stroke(g,V,p,c.edge,w,cap);stroke(g,V,p,c.main,w*.74,cap);stroke(g,V,p,c.light,w*.2,cap)};
 /* 先畫全部的線，再把每個交叉「在上面」的那一小段補畫一次，兩側留底色的縫 */
 function draw(g,V,R,X,o){const{w,colors,bg,overs,head=Infinity}=o,at=k=>Array.isArray(head)?head[k]:head, /* head 可以是一個長度，或每段線各自的長度 */
  part=(k,a,b,cap)=>rope(g,V,piece(R,k,a,b),colors[k],w,cap);
  R.E.forEach((e,k)=>part(k,e.l0,Math.min(e.l1,at(k)),'round'));
  X.forEach((c,i)=>{if(c.l2>at(strandAt(R,c.l2))||c.l1>at(strandAt(R,c.l1)))return;const l=overs[i]?c.l2:c.l1,k=strandAt(R,l),h=w*.95,end=Math.min(at(k),l+h);stroke(g,V,piece(R,k,l-h,end),bg,w*1.5,'butt');part(k,l-h-w*.12,Math.min(at(k),end+w*.12),'butt')})}
 const mix=(A,B,t)=>A.map((s,k)=>s.map((p,i)=>[p[0]+(B[k][i][0]-p[0])*t,p[1]+(B[k][i][1]-p[1])*t]));
 const api={spline,build,crossings,signature,strandAt,point,piece,stroke,rope,draw,mix};
 if(typeof module!=='undefined')module.exports=api;else root.HyCord=api;
})(typeof window==='undefined'?globalThis:window);
