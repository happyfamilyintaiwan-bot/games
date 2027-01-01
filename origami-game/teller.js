/* 東南西北的立體形狀：長度 1＝攤平後小方格的邊長。紙片只轉動、不拉長。
   a＝左右張開多少，b＝前後張開多少；(1,0) 就是上一步對摺後的平面 */
(function(root){
const NAME=['東','南','西','北'],S=[[1,1],[1,-1],[-1,-1],[-1,1]]; // 從上面看順時針，y 往後
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
/* 裡面 8 片的編號：方向×2＋0 單數（左右張開時看得到）／＋1 雙數（前後張開） */
const slot=(d,n)=>d*2+(n%2?0:1);
function shape(a,b){const h=Math.sqrt(Math.max(0,2-a*a-b*b)),mid=(x,y)=>{const r=Math.hypot(x,h),f=Math.atan2(h,x)-Math.acos(Math.min(1,1/r));return[Math.cos(f),Math.sin(f)]};
  const X=mid(a),Y=mid(b),O=[0,0,0],T=[];
  S.forEach(([i,j],d)=>{const C=[i*a,j*b,h],Ex=[i*X[0],0,X[1]],Ey=[0,j*Y[0],Y[1]];
    let n=cross(sub(Ex,C),sub(Ey,C));const l=dot(n,n)||1,P=mul(n,2*dot(C,n)/l); // 外面方格的尖角＝中心點對這個平面的鏡射
    const mids=mul([C,Ex,Ey,O,P].reduce(add),.2);
    const put=(p,uv,o)=>{let q=cross(sub(p[1],p[0]),sub(p[2],p[0]));const m=mul(p.reduce(add),1/3);if(dot(q,sub(m,mids))<0)q=mul(q,-1);const k=Math.hypot(...q)||1;T.push({p,uv,n:mul(q,1/k),d,...o})};
    put([O,Ey,C],[[0,0],[1,0],[1,1]],{in:d*2,far:j>0,axis:'y',s:j});put([O,Ex,C],[[0,0],[1,0],[1,1]],{in:d*2+1,axis:'x',s:i});
    put([C,Ex,P],[[0,0],[1,0],[1,1]],{out:1,far:j>0});put([C,Ey,P],[[0,0],[0,1],[1,1]],{out:1,far:j>0})});
  return T}
/* 仰角 e：0＝正前方，90 度＝正上方 */
const view=(e,cx,cy,k,mz)=>{const s=Math.sin(e),c=Math.cos(e);return{pt:p=>[cx+p[0]*k,cy-(p[1]*s+(p[2]-mz)*c)*k],z:p=>-p[1]*c+p[2]*s,dir:[0,-c,s]}};
function wrap(t){const c=[...t],n=c.length,w=n<=4?n:n<=8?Math.ceil(n/2):Math.ceil(n/3),r=[];for(let i=0;i<n;i+=w)r.push(c.slice(i,i+w).join(''));return r}
const mixc=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
/* words：8 句；ink：字的透明度；hit：要框起來的那一片；pick：選到的方向。回傳四個方格在畫面的位置，給點選用 */
function draw(g,o){const V=view(o.e,o.x,o.y,o.k,o.mz||0),T=shape(o.a,o.b).map(t=>({...t,q:t.p.map(V.pt),z:t.p.reduce((s,p)=>s+V.z(p),0)/3,face:dot(t.n,V.dir)})).sort((a,b)=>a.z-b.z),spots=[];
  const L=[-.35,-.45,.82];g.lineJoin='round';
  for(const t of T){const lit=Math.max(0,Math.min(1,.5+.5*dot(t.n,L))),out=t.face>.02;g.beginPath();t.q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();
    g.fillStyle=!out?mixc([196,140,20],[222,168,34],lit):t.out?mixc([214,152,18],[255,214,72],lit):mixc([236,186,70],[255,236,160],lit);g.fill();g.lineWidth=1.3;g.strokeStyle='#10324a';g.stroke();
    if(!out)continue;if(t.out)spots.push({d:t.d,q:t.q});if(!(o.ink>0))continue;
    /* 紙面座標 → 畫面座標，字才會跟著紙轉、跟著紙折 */
    const[p0,p1,p2]=t.q,[u0,u1,u2]=t.uv,D=(u1[0]-u0[0])*(u2[1]-u0[1])-(u2[0]-u0[0])*(u1[1]-u0[1]),M=[0,1].map(i=>{const x=p1[i]-p0[i],y=p2[i]-p0[i];return[(x*(u2[1]-u0[1])-y*(u1[1]-u0[1]))/D,(y*(u1[0]-u0[0])-x*(u2[0]-u0[0]))/D]});
    const go=(v)=>[M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]],put=(c,down,right,fn)=>{let A=go(right),B=go(down);if(A[0]*B[1]-A[1]*B[0]<0){A=A.map(v=>-v)}const w=[c[0]-u0[0],c[1]-u0[1]],m=go(w);g.save();g.clip();g.transform(A[0]/100,A[1]/100,B[0]/100,B[1]/100,p0[0]+m[0],p0[1]+m[1]);fn();g.restore()};
    g.globalAlpha=o.ink;g.textAlign='center';g.textBaseline='middle';const F='"Noto Sans TC","PingFang TC",sans-serif',r=Math.SQRT1_2;
    if(t.out){const k=t.far?-1:1;put([.5,.5],[r*k,r*k],[r,-r],()=>{if(o.pick===t.d){g.fillStyle='#e2391f';g.beginPath();g.arc(0,0,33,0,7);g.fill()}g.fillStyle=o.pick===t.d?'#fff':'#10324a';g.font='900 44px '+F;g.fillText(NAME[t.d],0,3)})}
    else{const w=wrap(o.words[t.in]),n=Math.max(...w.map(s=>s.length)),sz=Math.min(15,54/n);let c,dn,rt;if(t.axis==='y'){c=[.72,.33];dn=[t.s>0?-1:1,0];rt=[0,1]}else{c=[.7,.32];rt=[1,0];dn=[0,1];const y=go(dn);if(y[1]<0)dn=[0,-1]}
      const R=go(rt);if(t.axis==='x'&&R[0]<0)rt=[-1,0];put(c,dn,rt,()=>{g.fillStyle='#10324a';g.font='700 '+sz+'px '+F;w.forEach((s,i)=>g.fillText(s,0,(i-(w.length-1)/2)*sz*1.2))})}
    g.globalAlpha=1;if(o.hit!=null&&o.hit===t.in){g.beginPath();t.q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.lineWidth=5;g.strokeStyle='#e2391f';g.stroke()}}
  return spots}
const SHUT=[.05,.05],WIDE=[.86,.03],DEEP=[.03,.86],pose=(n,k)=>{const t=n%2?WIDE:DEEP;return[SHUT[0]+(t[0]-SHUT[0])*k,SHUT[1]+(t[1]-SHUT[1])*k]};
const SETS=[
 {name:'問問題',hint:'心裡先想一個問題',words:['可以，去吧','先等一等','當然要','再想一晚','問問朋友','這次先不要','慢慢來更好','你早就知道了']},
 {name:'今天做什麼',hint:'不知道要做什麼，就交給它',words:['散步十分鐘','整理一個抽屜','聽一首老歌','早一點睡覺','傳訊息給朋友','喝一大杯水','吃喜歡的點心','放下手機半小時']},
 {name:'聚會小任務',hint:'輪流玩，抽到就要做',words:['唱一句歌','學一種動物叫','誇右邊的人','說一件糗事','講一個冷笑話','單腳站十秒','指定下一個人','這次放過你']}];
const api={NAME,S,shape,draw,slot,pose,SETS,sub};root.PaperTeller=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
