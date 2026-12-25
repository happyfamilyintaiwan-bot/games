/* 立體的線：平面的結收成立體時用（鈕扣結收成圓球）。點是 [x,y,z]，z 朝向看的人；由遠到近一小段一小段畫，所以誰在前面自然正確 */
(function(root){const C=typeof module!=='undefined'?require('./cord.js'):root.HyCord;
 const rx=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c]},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ez=t=>t*t*(3-2*t);
 const even=(P,d)=>{const o=[P[0]];let a=P[0],need=d;for(let i=1;i<P.length;i++){let b=P[i],D=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);while(D>=need){const t=need/D;a=a.map((v,k)=>v+(b[k]-v)*t);o.push(a);D-=need;need=d}need-=D;a=b}o.push(P[P.length-1]);return o};
 function draw3(g,V,lines,o){const seg=[],w=o.w;lines=lines.map(P=>even(P,w*.3));lines.forEach((P,k)=>{for(let i=1;i<P.length;i++)seg.push([(P[i-1][2]+P[i][2])/2,P,i,o.colors[k]])});seg.sort((a,b)=>a[0]-b[0]);
  const ln=(P,i,j,c,q)=>{g.strokeStyle=c;g.lineWidth=q*V.u;g.beginPath();for(let k=Math.max(0,i);k<=Math.min(P.length-1,j);k++)g.lineTo(V.x+P[k][0]*V.u,V.y+P[k][1]*V.u);g.stroke()};g.lineJoin='round';
  seg.forEach(([z,P,i,c])=>{g.lineCap='round';ln(P,i-1,i,c.edge,w);ln(P,i-2,i+1,c.main,w*.74);ln(P,i-4,i+3,c.light,w*.18)})}
 /* 平面的結包成圓球：每個點存「平面在哪」和「收成球在哪」。
    o.c 結的中心、o.r 底的半徑、o.lines 每條線由哪幾段接成（第二段是線尾，從球心穿到前面） */
 function wrap(S,overs,w,o){const R=C.build(S),X=C.crossings(R),n=R.P.length,Z=new Array(n).fill(0),Q=w*2.6,K=26;
  const lift=(l,h)=>{for(let i=0;i<n;i++){const d=Math.abs(R.L[i]-l);if(d<.55){const f=(1+Math.cos(Math.PI*d/.55))/2*h;if(Math.abs(f)>Math.abs(Z[i]))Z[i]=f}}};
  X.forEach((c,i)=>{const u=w*.55;lift(c.l1,overs[i]?-u:u);lift(c.l2,overs[i]?u:-u)});
  R.E.forEach((e,k)=>{if(k>1)for(let i=e.i0;i<=e.i1;i++){const left=e.l1-R.L[i];if(left<3.6)Z[i]=-w*1.1*Math.min(1,(3.6-left)/.5)*Math.min(1,left/.25)}});
  const on=(x,y,z)=>{const r=Math.hypot(x,y),f=Math.atan2(y,x),th=Math.min(2.65,r/o.r*2.1),q=Q+z*.9;return[q*Math.sin(th)*Math.cos(f),q*Math.sin(th)*Math.sin(f),q*Math.cos(th)]};
  const heads=[],lines=[];o.lines.forEach((q,s)=>{const L=[],side=s?1:-1;q.forEach((k,m)=>{const e=R.E[k];for(let i=e.i0+(m?1:0);i<=e.i1;i++){const p=[R.P[i][0]-o.c[0],R.P[i][1]-o.c[1],Z[i]],left=e.l1-R.L[i];let b=on(...p);
     if(m&&left<4.4){const t=1-left/4.4;b=mix(b,[side*.13,0,-Q+Q*2.05*t],ez(Math.min(1,t*1.5)))}L.push([p,b])}});
   /* 收成球的位置再抹順幾次，線才不會有小凸角 */
   for(let r=0;r<4;r++){const b=L.map(v=>v[1]);for(let i=1;i<L.length-1;i++)L[i][1]=b[i].map((v,j)=>(b[i-1][j]+2*v+b[i+1][j])/4)}
   const f=L[0],l=L[L.length-1],head=[f],end=[];
   for(let i=1;i<=K;i++){const t=i/K,g=ez(Math.min(1,t*2.2));head.unshift([mix(f[0],[0,0,-1.1],ez(t)),mix(f[1],[side*.92*Math.sin(Math.PI*t)*.5,0,-Q-1.9*Math.sin(t*Math.PI/2)],g)]);end.push([l[0],[side*(.13+.1*t),0,Q*1.05+1.5*t]])}
   heads.push(head);lines.push(L.concat(end))});
  /* t＝收多緊；同時把結轉過來，正中央朝下 */
  const at=(A,t)=>{const a=-Math.PI/2*ez(Math.max(0,Math.min(1,(t-.3)/.7))),q=ez(t);return A.map(s=>s.map(([p,b])=>rx(mix(p,b,q),a)))};
  return{at:t=>({heads:at(heads,t),lines:at(lines,t)}),R,Q}}
 const api={draw3,wrap,rx};if(typeof module!=='undefined')module.exports=api;else root.HyCord3=api;
})(typeof window==='undefined'?globalThis:window);
