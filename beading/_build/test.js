/* 檢查：線有沒有照順序穿、交叉方向、珠子有沒有疊在一起、外科結的交叉數 */
const B=require('../beads.js'),C=require('../../lib/hy-cord/cord.js'),{TECHS:T,ORDER}=require('../techs.js');let bad=0;const ok=(c,m)=>{console.log((c?'過 ':'沒過 ')+m);if(!c)bad++},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for(const id of ORDER){const K=T[id];console.log('==',K.name);ok(K.acts.every(a=>a.cap||a.step),'每個動作都有字幕');ok(K.acts.some(a=>a.gate),'有要玩家決定的地方 '+K.acts.filter(a=>a.gate).length+' 個');
 if(K.knot)continue;const S=B.states(K);let far=0,near=9;
 ok(K.acts.every(a=>!a.pass||K.beads[a.pass[1]]),'穿的珠子都存在');
 S.forEach((s,i)=>{const p=Object.values(s.pos);for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++)near=Math.min(near,dist(p[a],p[b]));
  if(i!==S.length-1)return;for(const t in s.th){const h=s.th[t].passes;for(let j=1;j<h.length;j++){if(h[j].via)continue;const o=B.ports(s.pos[h[j-1].b],h[j-1].s).out,n=B.ports(s.pos[h[j].b],h[j].s).in;far=Math.max(far,dist(o,n))}}});
 ok(near>.84,`珠子中心最近 ${near.toFixed(2)}，沒有疊住`);ok(far<1.1,`完成後，兩顆之間的線最長 ${far.toFixed(2)}（沒有跳著穿）`)}
{const s=B.states(T.cross).pop();for(const k of[1,2,3]){const a=s.th.a.passes.find(p=>p.b==='c'+k&&!p.half),b=s.th.b.passes.find(p=>p.b==='c'+k&&!p.half);ok(a.s!==b.s,`雙線交叉第 ${k} 格：兩條線從不同邊進去`)}}
{const s=B.states(T.flower).pop(),h=s.th.a.passes,p=n=>h.filter(x=>x.b===n);ok(p('p1').length===2&&p('p1')[0].s===p('p1')[1].s,'第 1 顆花瓣穿兩次，同方向');ok(p('p4').length===2&&p('p4')[0].s!==p('p4')[1].s,'第 4 顆花瓣穿兩次，反方向');
 const i=B.ports(s.pos.p1,0).in,o=B.ports(s.pos.p4,1).out,c=s.pos.p0;ok(i[0]<c[0]&&o[0]>c[0]&&Math.abs(i[1])<.2&&Math.abs(o[1])<.2,'線從小花左邊進、右邊出，可以接下一朵');
 const a=B.ports(s.pos.p1,0).out,b=B.ports(s.pos.p4,1).in,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];ok(dist(m,c)<.12,'花蕊在線的正中間')}
/* 第一次先拉緊（t1），再打第二次、拉緊（t2），和動畫的順序一樣 */
{let sig,same=true,min=9;const run=(t1,t2)=>{const R=C.build(B.knot(5,3,t1,t2)),X=C.crossings(R),g=C.signature(X),cut=B.split(t1,t2);if(!sig){sig=g;const O=B.knotOvers(R,X,cut),n1=X.filter(c=>c.y>cut).length;ok(n1===5&&X.length===8,`外科結：第一次 ${n1} 個交叉、第二次 ${X.length-n1} 個`);
   const seq=X.flatMap((c,i)=>[[c.l1,!O[i]],[c.l2,!!O[i]]]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]);ok(seq.slice(0,5).every((v,i)=>!i||v!==seq[i-1])&&seq.slice(6).every((v,i)=>v!==seq[5+i]),'每次纏繞都是一上一下輪流')}
  if(g!==sig||X.filter(c=>c.y>cut).length!==5){if(same)console.log('  變了：',t1,t2,X.length);same=false}};
 for(let i=0;i<=100;i++)run(i/100,0);for(let i=0;i<=100;i++)run(1,i/100);ok(same,'拉緊 202 格都是同一個結')}
process.exit(bad?1:0);
