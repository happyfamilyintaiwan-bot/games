/* 檢查：交叉數、上下順序、拉緊過程是不是同一個結、線和線有沒有疊在一起 */
const C=require('../../lib/hy-cord/cord.js'),{KNOTS:K,BASICS}=require('../knots.js');let bad=0;const ok=(c,m)=>{console.log((c?'過 ':'沒過 ')+m);if(!c)bad++};
for(const id in K){const k=K[id],R=C.build(k.strands),X=C.crossings(R),sig=C.signature(X);
 console.log('==',k.name,X.map(c=>c.x.toFixed(2)+','+c.y.toFixed(2)).join(' | '));
 ok(X.length===k.overs.length,`交叉 ${X.length} 個，資料 ${k.overs.length} 個`);
 if(k.steps)ok(k.steps[k.steps.length-1].gates===k.overs.length,'最後一步走完所有交叉');
 if(!k.steps)k.steps=[{gates:k.overs.length}];
 const seq=X.flatMap((c,i)=>[[c.l1,!k.overs[i]],[c.l2,!!k.overs[i]]]).sort((p,q)=>p[0]-q[0]);
 if(k.alt)R.E.forEach((e,n)=>{const s=seq.filter(q=>q[0]>=e.l0&&q[0]<=e.l1).map(q=>q[1]?'壓':'挑');ok(s.every((v,i)=>!i||v!==s[i-1]),`${k.letters[n]} 線：${s.join('')}（一上一下）`)});
 if(k.finish){const dir=l=>{const p=C.point(R,l-.01),q=C.point(R,l+.01);return[q[0]-p[0],q[1]-p[1]]},sg=(c,i)=>{const u=dir(k.overs[i]?c.l2:c.l1),v=dir(k.overs[i]?c.l1:c.l2);return u[0]*v[1]-u[1]*v[0]>0?-1:1},own=n=>X.map((c,i)=>[c,i]).filter(([c])=>C.strandAt(R,c.l1)===n&&C.strandAt(R,c.l2)===n);
  k.letters.forEach((q,n)=>{const o=own(n),s=o.flatMap(([c,i])=>[[c.l1,!k.overs[i]],[c.l2,!!k.overs[i]]]).sort((p,r)=>p[0]-r[0]).map(r=>r[1]);ok(o.length===3&&s.every((v,i)=>!i||v!==s[i-1]),`${q} 線自己是一個單結`)});
  const cross=X.reduce((t,c,i)=>C.strandAt(R,c.l1)===C.strandAt(R,c.l2)?t:t+sg(c,i),0),h=own(0).concat(own(1)).map(([c,i])=>sg(c,i));ok(Math.abs(cross)===6&&h.every(v=>v===h[0]),'兩個單結方向一致，互相扣住（和兩個來源算出來的一樣）')}
 if(!k.tight)k.tight=k.strands;
 let same=true,min=9,at=0;for(let t=0;t<=100;t++){const r=C.build(C.mix(k.strands,k.tight,t/100)),x=C.crossings(r);if(C.signature(x)!==sig)same=false;
  for(let i=0;i<r.P.length;i++)for(let j=i+1;j<r.P.length;j++){if(r.S[i]===r.S[j]&&r.L[j]-r.L[i]<k.w*4)continue;if(r.P[i][1]<-3.2&&!k.ball)continue;
   if(k.ball&&k.letters[r.S[i]]===k.letters[r.S[j]]&&Math.abs(r.L[i]-r.E[r.S[i]].l1)+Math.abs(r.L[j]-r.E[r.S[j]].l0)<k.w*4)continue; /* 線尾接在同一條線後面，接頭不算 */
   const p=r.P[i],q=r.P[j],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<min&&!x.some(c=>Math.hypot(c.x-p[0],c.y-p[1])<k.w*2.2)){min=d;at=t}}}
 ok(same,'拉緊 101 格都是同一個結');ok(min>=k.w*1.02,`交叉以外，線的最小距離 ${min.toFixed(3)}（線粗 ${k.w}，在 ${at}%）`)}
for(const b of BASICS){if(b.to)ok(Array.from({length:501},(_,i)=>i/500).every(t=>C.signature(C.crossings(C.build(C.mix(b.strands,b.to,t))))===C.signature(C.crossings(C.build(b.to)))),'基本功「'+b.name+'」全程是同一個結');const n=C.crossings(C.build(b.strands)).length;ok(n===b.overs.length,`基本功「${b.name}」交叉 ${n} 個`)}
/* 收成圓球：線不能斷開，掛圈要接起來，線尾要從正中央朝下出來 */
{const B=require('../../lib/hy-cord/cord3.js'),k=K.button,b=B.wrap(k.strands,k.overs,k.w,k.ball),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);let gap=0,join=0;
 for(let t=0;t<=50;t++){const a=b.at(t/50);[...a.heads,...a.lines].forEach(P=>P.forEach((p,i)=>{if(i)gap=Math.max(gap,d(p,P[i-1]))}));a.lines.forEach((P,i)=>{join=Math.max(join,d(P[0],a.heads[i][a.heads[i].length-1]))})}
 const e=b.at(1);ok(gap<k.w*3,`收成圓球：線沒有斷開（最大間隔 ${gap.toFixed(2)}）`);ok(join<1e-6&&d(e.heads[0][0],e.heads[1][0])<.01,'收成圓球：掛圈接起來');ok(e.lines.every(P=>P[P.length-1][1]>1.5&&Math.abs(P[P.length-1][0])<.4),'收成圓球：兩條線尾從正中央朝下')}
process.exit(bad?1:0);
