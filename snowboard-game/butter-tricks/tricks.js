/* 平花招式動畫：3D 骨架投影到 canvas。座標：x＝滑行方向，y＝向上，z＝靠近讀者。
   預設左腳在前（Regular），胸口朝讀者；右腳在前（Goofy）＝整個 z 軸鏡射，轉向也跟著相反。
   每招的關鍵影格：w 重心（-1 板尾～1 板頭）、P 壓板（負＝壓板尾、板頭離地）、h 離地高度（公尺）、
   r 板子轉的角度（正＝Frontside，俯視逆時針）、c 蹲低、l 肩膀比板子先轉的角度、piv 支點（板子上的位置） */
const TRICKS={
 ollie:{T:3.6,c:[[.3,.3],[.9,1],[1.35,.25],[1.6,.9],[1.95,.4],[2.15,.9],[2.7,.3]],w:[[.6,0],[1.05,-1],[1.35,-.6],[1.65,0]],P:[[.8,0],[1.15,-1],[1.35,-.75],[1.65,0]],h:[[1.25,0],[1.65,.5,'o'],[2.05,0,'i']],
  cap:[[0,'放鬆往前滑'],[.55,'蹲低，重心移到後腳'],[1.1,'板頭先起來，用板尾彈起'],[1.45,'空中收腿，把板子拉平'],[1.95,'雙腳一起落地，膝蓋緩衝']]},
 nollie:{T:3.6,c:[[.3,.3],[.9,1],[1.35,.25],[1.6,.9],[1.95,.4],[2.15,.9],[2.7,.3]],w:[[.6,0],[1.05,1],[1.35,.6],[1.65,0]],P:[[.8,0],[1.15,1],[1.35,.75],[1.65,0]],h:[[1.25,0],[1.65,.42,'o'],[2.05,0,'i']],
  cap:[[0,'放鬆往前滑'],[.55,'蹲低，重心移到前腳'],[1.1,'板尾先起來，用板頭彈起'],[1.45,'空中把板子拉平'],[1.95,'雙腳一起落地，別只落在板尾']]},
 tailpress:{T:4.2,c:[[.4,.3],[1.1,.6],[2.9,.6],[3.4,.3]],w:[[.5,0],[1.2,-1],[2.8,-1],[3.4,0]],P:[[.6,0],[1.3,-1],[2.8,-1],[3.3,0]],
  cap:[[0,'板底放平，直直往前滑'],[.55,'臀部往板尾移，重心到後腳'],[1.3,'板頭離開雪面，撐住滑行'],[2.85,'重心回到中間，板頭放下']]},
 nosepress:{T:4.2,c:[[.4,.3],[1.1,.6],[2.9,.6],[3.4,.3]],w:[[.5,0],[1.2,1],[2.8,1],[3.4,0]],P:[[.6,0],[1.3,1],[2.8,1],[3.3,0]],
  cap:[[0,'板底放平，直直往前滑'],[.55,'臀部往板頭移，超過前腳'],[1.3,'板尾離開雪面，撐住滑行'],[2.85,'重心回到中間，板尾放下']]},
 flat360:{T:4.4,piv:0,c:[[.4,.3],[1,.7],[3,.6],[3.5,.3]],l:[[.5,0],[1,35],[2.6,25],[3.2,0]],r:[[.8,0],[3.1,360]],
  cap:[[0,'朝山下直直滑'],[.55,'扭轉身體，帶著板子轉'],[1.6,'轉到一半，變成倒著滑'],[2.3,'繼續轉完另外半圈'],[3.1,'轉完一圈，繼續往下滑']]},
 fs180:{T:3.8,c:[[.3,.3],[1,1],[1.35,.3],[1.65,.85],[2,.4],[2.2,.9],[2.8,.3]],l:[[.5,0],[1,-30],[1.4,35],[2,0]],w:[[.7,0],[1.15,-.6],[1.5,0]],P:[[.9,0],[1.2,-.5],[1.5,0]],h:[[1.25,0],[1.65,.42,'o'],[2.05,0,'i']],r:[[1.2,0],[2.05,180]],
  cap:[[0,'往前滑'],[.55,'蹲低，肩膀先往反方向收'],[1.2,'起跳，打開肩膀，胸口轉向山下'],[2,'雙腳落地，換另一腳在前'],[2.7,'反腳（switch）滑走']]},
 bs180:{T:3.8,c:[[.3,.3],[1,1],[1.35,.3],[1.65,.85],[2,.4],[2.2,.9],[2.8,.3]],l:[[1.05,0],[1.4,-30],[2,0]],w:[[.7,0],[1.15,-.6],[1.5,0]],P:[[.9,0],[1.2,-.5],[1.5,0]],h:[[1.25,0],[1.65,.42,'o'],[2.05,0,'i']],r:[[1.2,0],[2.05,-180]],
  cap:[[0,'往前滑'],[.55,'蹲低，準備用前刃起跳'],[1.2,'起跳，背部轉向山下'],[2,'雙腳落地，換另一腳在前'],[2.7,'反腳（switch）滑走']]},
 noseroll:{T:4.2,piv:.55,c:[[.4,.3],[1.1,.8],[2.4,.6],[3,.3]],l:[[.5,0],[1,-25],[1.5,30],[2.4,0]],w:[[.6,0],[1.2,1],[2,.9],[2.6,0]],P:[[.8,0],[1.3,.9],[2,.8],[2.45,0]],r:[[1.2,0],[2.35,180]],
  cap:[[0,'往前滑'],[.6,'重心移到前腳，板尾抬起'],[1.3,'板頭貼著雪，板尾從空中轉過去'],[2.3,'板尾放下，換另一腳在前'],[2.9,'反腳（switch）滑走']]},
 tailroll:{T:4.2,piv:-.55,c:[[.4,.3],[1.1,.8],[2.4,.6],[3,.3]],l:[[.5,0],[1,-25],[1.5,30],[2.4,0]],w:[[.6,0],[1.2,-1],[2,-.9],[2.6,0]],P:[[.8,0],[1.3,-.9],[2,-.8],[2.45,0]],r:[[1.2,0],[2.35,180]],
  cap:[[0,'往前滑'],[.6,'重心移到後腳，板頭抬起'],[1.3,'板尾貼著雪，板頭從空中轉過去'],[2.3,'板頭放下，換另一腳在前'],[2.9,'反腳（switch）滑走']]},
 butter360:{T:5.2,piv:-.5,c:[[.4,.3],[1.1,.7],[3.6,.7],[4.2,.3]],l:[[.6,0],[1.2,30],[3.2,22],[3.9,0]],w:[[.6,0],[1.2,-1],[3.5,-1],[4.1,0]],P:[[.7,0],[1.3,-.85],[3.5,-.85],[4,0]],r:[[1.1,0],[3.7,360]],
  cap:[[0,'往前滑'],[.6,'先做出壓板尾'],[1.3,'撐著壓板，肩膀帶著轉，用後刃'],[2.35,'轉到半圈，換成前刃'],[3.1,'轉完一圈前，換回後刃'],[3.9,'板頭放下，繼續往前滑']]},
 switch:{T:4,c:[[0,.4],[1.2,.6],[2.2,.35],[3.2,.6],[4,.4]],w:[[0,.12]],l:[[0,-10],[1,-28],[3.3,-28],[4,-10]],r:[[0,180]],
  cap:[[0,'黃色板頭在後面：平常的後腳，現在在前面'],[1.1,'上半身轉向前方，下巴靠近前側肩膀'],[2.4,'腳不用硬扭，重心留在板子中間']]},
 halfcab:{T:3.8,c:[[.3,.3],[1,1],[1.35,.3],[1.65,.85],[2,.4],[2.2,.9],[2.8,.3]],l:[[0,-15],[.8,-15],[1.35,-42],[2.05,0]],w:[[.7,0],[1.15,.6],[1.5,0]],P:[[.9,0],[1.2,.5],[1.5,0]],h:[[1.25,0],[1.65,.42,'o'],[2.05,0,'i']],r:[[1.2,180],[2.05,0]],
  cap:[[0,'反腳（switch）往前滑'],[.55,'蹲低，眼睛看著落地的地方'],[1.2,'起跳，打開肩膀，胸口轉向山下'],[2,'雙腳一起落地'],[2.7,'回到平常的站姿滑走']]},
 fs360:{T:4.2,c:[[.3,.3],[1,1],[1.35,.3],[1.75,1],[2.2,.4],[2.45,1],[3.1,.3]],l:[[.4,0],[1,-40],[1.45,42],[2.25,0]],w:[[.7,0],[1.15,-.6],[1.5,0]],P:[[.9,0],[1.2,-.55],[1.5,0]],h:[[1.25,0],[1.75,.6,'o'],[2.25,0,'i']],r:[[1.2,0],[2.25,360]],
  cap:[[0,'往前滑'],[.5,'蹲低，上半身先往反方向收'],[1.2,'起跳，頭和肩膀帶著轉，胸口先朝山下'],[1.65,'收腿，讓上下半身一起轉完'],[2.2,'落地前看不到前方，膝蓋緩衝'],[3,'原本的腳在前，繼續滑']]},
 bs360:{T:4.2,c:[[.3,.3],[1,1],[1.35,.3],[1.75,1],[2.2,.4],[2.45,1],[3.1,.3]],l:[[.4,0],[1,38],[1.45,-42],[2.25,0]],w:[[.7,0],[1.15,-.6],[1.5,0]],P:[[.9,0],[1.2,-.55],[1.5,0]],h:[[1.25,0],[1.75,.6,'o'],[2.25,0,'i']],r:[[1.2,0],[2.25,-360]],
  cap:[[0,'往前滑'],[.5,'換到前刃，上半身先往反方向收'],[1.2,'起跳，頭轉向後側肩膀，背部先朝山下'],[1.75,'後半圈開始看得到落地的地方'],[2.2,'雙腳一起落地，膝蓋緩衝'],[3,'原本的腳在前，繼續滑']]},
 noseslide:{T:4.6,yaw:-32,piv:.45,c:[[.3,.3],[.9,.9],[1.3,.4],[1.7,.6],[3,.6],[3.7,.3]],l:[[.5,0],[1,22],[1.7,10],[3,10],[3.6,0]],w:[[.7,0],[1.1,-.4],[1.65,1],[3,1],[3.6,0]],P:[[1.4,0],[1.85,1],[3,1],[3.5,0]],h:[[1.1,0],[1.35,.15,'o'],[1.6,0,'i']],r:[[1,0],[1.6,90],[3.05,90],[3.8,0]],
  cap:[[0,'往前滑，稍微踩後刃'],[.6,'輕輕跳起，板子轉 90 度變成橫的'],[1.6,'頭在前腳正上方，後腳伸直，板尾翹起來'],[2.95,'板子轉回來，板尾放下'],[3.8,'回到原本的方向滑走']]},
 tailslide:{T:4.6,yaw:-32,piv:-.45,c:[[.3,.3],[.9,.9],[1.3,.4],[1.7,.6],[3,.6],[3.7,.3]],l:[[.5,0],[1,22],[1.7,10],[3,10],[3.6,0]],w:[[.7,0],[1.1,-.5],[1.65,-1],[3,-1],[3.6,0]],P:[[1.4,0],[1.85,-1],[3,-1],[3.5,0]],h:[[1.1,0],[1.35,.15,'o'],[1.6,0,'i']],r:[[1,0],[1.6,90],[3.05,90],[3.8,0]],
  cap:[[0,'往前滑，稍微踩後刃'],[.6,'輕輕跳起，板子轉 90 度變成橫的'],[1.6,'重心疊在後腳上，板頭翹起來'],[2.95,'板子轉回來，板頭放下'],[3.8,'回到原本的方向滑走']]},
 nosebutter:{T:5.2,piv:.5,c:[[.4,.3],[1.1,.7],[3.6,.7],[4.2,.3]],l:[[.6,0],[1.2,30],[3.2,22],[3.9,0]],w:[[.6,0],[1.2,1],[3.5,1],[4.1,0]],P:[[.7,0],[1.3,.85],[3.5,.85],[4,0]],r:[[1.1,0],[3.7,360]],
  cap:[[0,'往前滑'],[.6,'先做出壓板頭'],[1.3,'撐著壓板，肩膀帶著轉，用後刃'],[2.35,'轉到半圈，換成前刃'],[3.1,'轉完一圈前，換回後刃'],[3.9,'板尾放下，繼續往前滑']]},
 pretzel:{T:5.4,yaw:-32,piv:.45,c:[[.3,.3],[.9,.9],[1.3,.4],[1.7,.6],[2.6,1],[2.95,.3],[3.3,.9],[3.75,.4],[3.95,.9],[4.6,.3]],l:[[.5,0],[1,22],[1.7,10],[2.6,32],[3.05,-42],[3.8,0]],w:[[.7,0],[1.1,-.4],[1.65,1],[2.75,1],[3.1,0]],P:[[1.4,0],[1.85,1],[2.75,1],[3.05,0]],h:[[1.1,0],[1.35,.15,'o'],[1.6,0,'i'],[2.85,0],[3.3,.45,'o'],[3.8,0,'i']],r:[[1,0],[1.6,90],[2.8,90],[3.8,-180]],
  cap:[[0,'往前滑'],[.6,'輕輕跳起，往胸口那側轉 90 度'],[1.6,'壓著板頭橫滑（Nose Slide）'],[2.7,'用板頭彈起，往反方向轉回去'],[3.75,'轉完 270 度落地，換另一腳在前'],[4.5,'反腳（switch）滑走']]}
};
/* 英日版頁面先放 window.TRICKS_TX，換掉字幕和按鈕文字；沒有就用中文 */
const TX=(typeof window!=='undefined'&&window.TRICKS_TX)||{};
for(const k in TX.caps||{})TRICKS[k].cap=TRICKS[k].cap.map((a,i)=>[a[0],TX.caps[k][i]]);
const C={ink:'#10303f',or:'#f4581c',or2:'#d94810',ye:'#ffc62b',pa:'#274b5c',sn:'#f4f9fb',ln:'#c9dbe4'},V=1.7,rad=a=>a*Math.PI/180;
const up2=(q,y)=>[q[0],q[1]+y,q[2]],val=(k,t)=>{if(!k)return 0;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],q=(t-a[0])/(b[0]-a[0]),m=b[2]==='o'?1-(1-q)**2:b[2]==='i'?q*q:q*q*(3-2*q);return a[1]+(b[1]-a[1])*m}return k[k.length-1][1]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mid=(a,b)=>a.map((q,i)=>(q+b[i])/2);
const dir=a=>[Math.cos(a),0,-Math.sin(a)],toe=a=>[Math.sin(a),0,Math.cos(a)];
/* 某一刻的板子：中心、方向、離地高度 */
function board(K,t){const r=rad(val(K.r,t)),h=val(K.h,t),P=val(K.P,t),p=K.piv||0,d=dir(r),f=toe(r);
 const o=[V*t+p*(1-Math.cos(r)),h,p*Math.sin(r)];
 const y=s=>{const e=Math.max(0,(P<0?s:-s)+.42)/1.2;return Math.abs(P)*.25*e**1.25+Math.max(0,Math.abs(s)-.62)*.4};
 return{r,h,P,d,f,o,y,at:(s,l=0)=>{const q=add(add(o,d,s),f,l);q[1]+=y(s);return q}}}
function pose(K,t){const b=board(K,t),w=val(K.w,t),c=K.c?val(K.c,t):.3,rs=b.r+rad(val(K.l,t)),ds=dir(rs),fs=toe(rs),up=(q,y)=>[q[0],q[1]+y,q[2]];
 const F=[1,-1].map(k=>up(b.at(.27*k),.07)),lift=(F[0][1]+F[1][1])/2-b.h-.07;
 const hip=up(add(add(b.o,b.d,w*.27),b.f,-.05-.08*c),.86-.27*c+lift*.6),sh=up(add(add(hip,b.d,w*.07),b.f,.07+.17*c),.5-.07*c);
 const J=[1,-1].map(k=>add(hip,b.d,.09*k)),N=[0,1].map(i=>add(add(mid(F[i],J[i]),b.d,(i?-1:1)*.07),b.f,.06+.17*c));
 const S=[1,-1].map(k=>add(sh,ds,.19*k)),E=S.map((q,i)=>up(add(add(q,ds,i?-.17:.17),fs,.03),-.17)),H=E.map((q,i)=>up(add(add(q,ds,i?-.17:.17),fs,.12),.03));
 const head=up(add(sh,b.f,.05),.25),hy=rs+rad(75*Math.cos(rs));return{b,w,F,J,N,S,E,H,hip,sh,head,look:toe(hy),fs}}
/* 畫一格 */
function draw(g,W,H,K,t,mir,o={}){const A=rad(21),ca=Math.cos(A),sa=Math.sin(A),u=o.u||Math.min(W/3.1,H/2.5),b0=board(K,t),cam=b0.o[0],cx=W*(o.x||.42),gy=H*(o.y||.84);
 /* yaw：鏡頭左右轉的角度，橫著滑的招式用，才看得到哪一端翹起來 */
 const yw=rad(K.yaw||0),yc=Math.cos(yw),ys=Math.sin(yw),Z=q=>(mir?-q[2]:q[2])*yc-q[0]*ys,Pj=q=>{const x=q[0]-cam,z=mir?-q[2]:q[2],z2=z*yc-x*ys;return[cx+(x*yc+z*ys)*u,gy-(q[1]*ca-z2*sa)*u]};
 const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w*u;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...Pj(q)));g.stroke()},poly=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...Pj(q)));g.closePath();g.fill()},ball=(c,q,r)=>{const p=Pj(q);g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r*u,0,7);g.fill()};
 g.save();if(!o.clear){g.fillStyle='#cfe6f2';g.fillRect(0,0,W,H)}
 g.translate(cx,gy);g.rotate(.07);g.translate(-cx,-gy);
 if(!o.clear){const top=gy-1.5*sa*u;g.fillStyle=C.sn;g.fillRect(-W,top,W*3,H*2);
  for(let i=-5;i<6;i++){const x=(Math.floor(cam/.8)+i)*.8;for(const z of K.yaw?[-2.2,-1.1,-.35,.5,1.4]:[-1.1,-.35,.5])if(!K.yaw||Pj([x,0,z])[1]>top+8)line(C.ln,.012,[x+z*.3,0,z],[x+z*.3+.22,0,z])}}
 /* 雪面上的板痕：貼著雪的那一端才留下 */
 for(const s of[.55,-.55]){let p=null;for(let i=0;i<=60;i++){const q=t-1.5+i*.025,e=board(K,Math.max(0,q));if(q<0)e.o=[V*q,0,0];const m=add(e.o,e.d,s);const on=e.h<.03&&e.y(s)<.07;m[1]=0;if(on&&p)line('#a9c3d0',.035,p,m);p=on?m:null}}
 const p=pose(K,t),b=p.b;
 /* 影子 */{const q=Pj([b.o[0],0,b.o[2]]);g.fillStyle='rgba(16,48,63,.13)';g.beginPath();g.ellipse(q[0],q[1],(.3+.4*Math.abs(b.d[0]))*u,(.12+.12*Math.abs(b.d[2]))*u,0,0,7);g.fill()}
 const ss=[];for(let i=-13;i<=13;i++)ss.push(i*.06);const wd=s=>.135*Math.sqrt(Math.max(0,1-Math.max(0,(Math.abs(s)-.55)/.24)**2)),side=(k,a)=>a.map(s=>b.at(s,wd(s)*k));
 const deck=(c,a)=>poly(c,[...side(1,a),...side(-1,a).reverse()]);
 line(C.ink,.045,...ss.map(s=>b.at(s,wd(s)*(Z(b.f)>0?1:-1))));deck(C.or,ss);deck(C.ye,ss.filter(s=>s>.47));
 const L=[];const limb=(z,f)=>L.push([z,f]);
 for(const i of[0,1])limb(Z(p.N[i]),()=>{line(C.pa,.155,p.F[i],p.N[i],p.J[i]);ball('#1c2a31',p.F[i],.085)});
 for(const i of[0,1])limb(Z(p.E[i])+(Z(p.E[i])>Z(p.sh)?.2:-.2),()=>{line(C.or2,.105,p.S[i],p.E[i],p.H[i]);ball(C.ink,p.H[i],.06)});
 limb(Z(p.sh),()=>{line(C.or,.27,up2(p.hip,.1),p.sh);line(C.or,.2,p.S[0],p.S[1]);if(Z(p.fs)>.15){const a=add(p.sh,p.fs,.13),e=add(p.hip,p.fs,.13);line('#ffd9c7',.022,a,e)}});
 limb(Z(p.head)+.05,()=>{const f=Z(p.look);if(f>-.3)ball('#f2c29c',add(add(p.head,p.look,.05),[0,-1,0],.05),.095);ball(C.ink,p.head,.143);ball('#fff',p.head,.128);
  if(f>-.55){const lx=p.look[0],r=toe(Math.atan2(p.look[0],p.look[2])+Math.PI/2),n=.105*Math.max(.35,Math.abs(f)),m=add(add(p.head,p.look,.1),[0,-1,0],.012);line(C.ink,.075,add(m,r,-n),add(m,r,n));line(C.ye,.03,add(m,r,-n*.8),add(m,r,n*.8))}});
 L.sort((a,c)=>a[0]-c[0]).forEach(q=>q[1]());g.restore();
 if(!o.clear)inset(g,W,H,p,mir,K)}
/* 右上角俯視圖 */
function inset(g,W,H,p,mir,K){const R=Math.min(58,H*.235),x=W-R-10,y=R+10,k=R/1.05,b=p.b;g.save();g.fillStyle='#fff';g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.stroke();
 g.fillStyle=C.ink;g.font='900 12px '+(TX.font||'"Noto Sans TC","PingFang TC",sans-serif');g.textAlign='center';g.fillText(TX.top||'俯視',x,y-R+17);
 g.strokeStyle='#8fb0c0';g.beginPath();g.moveTo(x-R*.5,y+R*.74);g.lineTo(x+R*.5,y+R*.74);g.moveTo(x+R*.36,y+R*.64);g.lineTo(x+R*.5,y+R*.74);g.lineTo(x+R*.36,y+R*.84);g.stroke();
 g.translate(x,y);g.rotate(mir?b.r:-b.r);const l=.72*k,w=.15*k;g.fillStyle=C.or;g.beginPath();g.roundRect(-l,-w,l*2,w*2,w);g.fill();g.fillStyle=C.ye;g.beginPath();g.roundRect(l*.62,-w,l*.38,w*2,[0,w,w,0]);g.fill();
 g.strokeStyle=C.ink;g.lineWidth=4;for(const q of[.27,-.27]){g.beginPath();g.moveTo(q*k,-w*.8);g.lineTo(q*k,w*.8);g.stroke()}
 g.fillStyle='#fff';g.beginPath();g.arc(p.w*.36*k,0,7.5,0,7);g.fill();g.fillStyle='#d3123a';g.beginPath();g.arc(p.w*.36*k,0,5.5,0,7);g.fill();g.restore()}
if(typeof document!=='undefined'&&!window.SG_NOAUTO){
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,ev=(n,p)=>gtag('event',n,{...p,game_id:'snowboard_game',page_lang:TX.lang||'zh-Hant',content_group:'game'});
 let mir=false,slow=1;const cards=[...document.querySelectorAll('[data-trick]')].map(el=>{const K=TRICKS[el.dataset.trick],cv=el.querySelector('canvas'),r=el.querySelector('input'),b=el.querySelector('.pp'),cap=el.querySelector('.cap'),q={K,cv,g:cv.getContext('2d'),r,b,cap,t:calm?K.T*.38:0,on:!calm,vis:false,dirty:true};
  r.max=K.T;b.onclick=()=>{q.on=!q.on;q.dirty=true};r.oninput=()=>{q.t=+r.value;q.on=false;q.dirty=true};return q});
 const io=new IntersectionObserver(a=>a.forEach(e=>{const q=cards.find(c=>c.cv===e.target);q.vis=e.isIntersecting;q.dirty=true}),{rootMargin:'60px'});cards.forEach(q=>io.observe(q.cv));
 const all=()=>cards.forEach(q=>{q.dirty=true});addEventListener('resize',all);
 let last=0;(function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;for(const q of cards){if(!q.vis||!q.on&&!q.dirty)continue;if(q.on)q.t=(q.t+dt*slow)%q.K.T;
  const W=q.cv.clientWidth,H=q.cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(q.cv.width!==Math.round(W*d)){q.cv.width=Math.round(W*d);q.cv.height=Math.round(H*d)}
  q.g.setTransform(d,0,0,d,0,0);draw(q.g,W,H,q.K,q.t,mir);q.r.value=q.t;const c=q.K.cap.filter(a=>a[0]<=q.t).pop()[1];if(q.cap.textContent!==c)q.cap.textContent=c;const m=q.on?TX.pause||'暫停':TX.play||'播放';if(q.b.textContent!==m)q.b.textContent=m;q.dirty=false}
  requestAnimationFrame(frame)})(0);
 document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.set.split(':');if(k==='st')mir=v==='goofy';else slow=+v;document.querySelectorAll('[data-set^="'+k+':"]').forEach(x=>x.setAttribute('aria-pressed',x===b));all();ev('game_settings',{option:k==='st'?v:v==='1'?'speed_normal':'speed_slow'})});
 /* 難度篩選：點目錄或帶 # 進來時先還原成全部，免得跳到藏起來的卡片 */
 const lv=v=>{document.querySelectorAll('[data-lv]').forEach(x=>x.hidden=v!=='0'&&x.dataset.lv!==v);document.querySelectorAll('[data-level]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.level===v))};
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{lv(b.dataset.level);all();ev('game_settings',{option:'level_'+b.dataset.level})});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'),t=a&&document.getElementById(a.getAttribute('href').slice(1));if(t&&t.hidden)lv('0')},true);
 document.querySelectorAll('[data-lang-link]').forEach(a=>a.addEventListener('click',()=>ev('lang_switch',{source:'header',from_lang:TX.lang||'zh-Hant'})));
 document.querySelectorAll('details[data-q]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)ev('faq_open',{option:d.dataset.q})}));
 document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(a)ev('cta_click',{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType||'other',link_url:(a.href||'').split('?')[0]})},true);
 window.__t={cards,pose,TRICKS}}
