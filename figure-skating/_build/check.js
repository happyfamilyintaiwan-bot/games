/* 核對：動畫算出來的方向、腳、刃、圈數，和研究筆記的對照表逐格比；也檢查腿沒有拉長、腳沒有穿過冰面 */
const fs=require('fs'),{JUMPS,build,pose,DT}=require('./skate.js');
const md=fs.readFileSync(__dirname+'/sources.md','utf8').split('### 對照表')[1].split('###')[0],id={'Toe Loop':'toeloop',Salchow:'salchow',Loop:'loop',Flip:'flip',Lutz:'lutz',Axel:'axel'};
let bad=0;const ok=(c,s)=>{if(!c){bad++;console.log('  錯：'+s)}};let n=0;
for(const row of md.split('\n').filter(l=>/^\| (Toe|Sal|Loop|Flip|Lutz|Axel)/.test(l))){const c=row.replace(/\*/g,'').split('|').map(x=>x.trim()),k=Object.keys(id).find(q=>c[1].startsWith(q)),K=build(id[k]),P=K.P,to=Math.round(K.TO/DT),s=P[to-2],e=P[Math.round(K.LD/DT)+30];n++;
 const F=[Math.cos(s.yaw),Math.sin(s.yaw)],T=[Math.cos(s.a),Math.sin(s.a)],fw=F[0]*T[0]+F[1]*T[1]>0;
 ok((c[2]==='向前')===fw,k+' 起跳方向');ok((c[3]==='左'?'L':'R')===s.foot,k+' 滑行腳');ok((c[4]==='外'?'O':'I')===s.edge,k+' 起跳刃');ok((c[5].includes('不')?null:c[5]==='左'?'L':'R')===K.pick,k+' 點冰腳');
 /* 由畫出來的弧線和身體朝向，反推踩哪條刃 */
 const turnL=P[to-2].a-P[to-40].a>0,leftOfBody=[-F[1],F[0]],inner=turnL?[-T[1],T[0]]:[T[1],-T[0]],leanL=leftOfBody[0]*inner[0]+leftOfBody[1]*inner[1]>0,edge=(leanL===(s.foot==='L'))?'外':'內';ok(edge===c[4],k+' 弧線反推的刃 '+edge);
 const rot=(P[Math.round(K.LD/DT)].yaw-P[to].yaw)/(2*Math.PI);ok(Math.abs(rot-(c[7].includes('半')?1.5:1))<.02,k+' 圈數 '+rot);
 const G=[Math.cos(e.yaw),Math.sin(e.yaw)],U=[Math.cos(e.a),Math.sin(e.a)];ok(e.foot==='R'&&e.edge==='O'&&G[0]*U[0]+G[1]*U[1]<0&&e.k>0,k+' 落冰右腳後外刃');
 ok((k==='Lutz')===!turnL,k+' 只有 Lutz 弧線相反');
 let mx=0,lo=9,jump=0,prev;for(let t=0;t<K.T;t+=.02){const p=pose(K,t);for(const q of['L','R']){mx=Math.max(mx,Math.hypot(...p.J[q].map((x,i)=>x-p.feet[q].ank[i])));lo=Math.min(lo,p.feet[q].toe[2],p.feet[q].heel[2]);if(prev)jump=Math.max(jump,Math.hypot(...p.feet[q].c.map((x,i)=>x-prev.feet[q].c[i])))}prev=p}
 ok(mx<.88,k+' 腿太長 '+mx.toFixed(2));ok(lo>-.06,k+' 腳穿過冰面 '+lo.toFixed(2));ok(jump<.24,k+' 腳瞬間跳動 '+jump.toFixed(2));
 console.log(k,'最長腿',mx.toFixed(2),'最低點',lo.toFixed(2),'每格最大位移',jump.toFixed(2),'弧線',turnL?'逆':'順')}
console.log(n+' 種，錯誤 '+bad);process.exit(bad||n!==6?1:0)
