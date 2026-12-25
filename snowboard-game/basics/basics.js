/* 單板基本功動畫：3D 骨架投影到 canvas，鏡頭在山下往山上看。
   座標（公尺）：x＝畫面右、y＝離開雪面、z＝山下（靠近讀者）。預設左腳在前（Regular）；右腳在前（Goofy）＝x 鏡射。
   角度（度）：0＝朝畫面右、-90＝朝山下、-180＝朝畫面左。
   每招的關鍵影格：a 板頭朝向、m 實際前進方向（和 a 不同就是在搓雪）、v 速度、e 立刃（負＝後刃、正＝前刃）、c 蹲低。
   前刃版＝後刃版左右對調（flip），字幕另外寫。改動作先核對頁尾的資料來源，改完把三語頁的 ?v= 加 1。
   英文、日文頁在載入前設定 window.BASICS_TX（字幕、標籤、字型），沒設定就是中文；字幕只換文字，時間點共用 */
const TX=window.BASICS_TX||{};
const flip=(K,cap)=>({...K,a:K.a.map(q=>[q[0],-180-q[1]]),m:K.m.map(q=>[q[0],-180-q[1]]),e:K.e.map(q=>[q[0],-q[1]]),fall:K.fall&&K.fall.map(q=>[q[0],-q[1]]),cap});
const MOVES={};
MOVES.slipH={T:6.4,a:[[0,0]],m:[[0,-90]],v:[[1.5,.9],[2.3,.25],[3.3,.25],[4,.95],[4.9,.95],[5.5,0]],e:[[1.5,-.3],[2.3,-.75],[3.3,-.75],[4,-.3],[4.9,-.3],[5.5,-1]],
 cap:[[0,'板子橫擺，用後刃慢慢往下滑'],[1.6,'腳尖抬高一點，變慢'],[3.4,'腳尖放低一點，變快'],[4.9,'腳尖再抬高，停住']]};
MOVES.slipT=flip(MOVES.slipH,[[0,'臉朝山上，用前刃慢慢往下滑'],[1.6,'腳跟抬高一點，變慢'],[3.4,'腳跟放低一點，變快'],[4.9,'腳跟再抬高，停住']]);
MOVES.leafH={T:7.8,a:[[.2,0],[.9,-18],[2.5,-18],[3.6,12],[4.2,18],[5.9,18],[6.8,0]],m:[[.2,-70],[.9,-35],[2.5,-35],[3.9,-145],[5.9,-145],[6.8,-110]],v:[[0,.2],[1,1.35],[2.3,1.35],[3.1,.3],[3.3,.3],[4.3,1.35],[5.7,1.35],[6.8,0]],e:[[0,-.6],[1,-.35],[2.3,-.4],[3.2,-.8],[4.3,-.35],[5.7,-.4],[6.8,-1]],
 cap:[[0,'用後刃站穩，先看要去的那一邊'],[.7,'那一側的腳尖放低，斜斜滑過去'],[2.4,'兩腳腳尖抬起，慢下來'],[3.3,'換看另一邊，換另一腳放低'],[5.8,'腳尖抬起，停住。全程沒有換刃']]};
MOVES.leafT=flip(MOVES.leafH,[[0,'用前刃站穩，先看要去的那一邊'],[.7,'那一側的腳跟放低，斜斜滑過去'],[2.4,'兩腳腳跟抬起，慢下來'],[3.3,'換看另一邊，換另一腳放低'],[5.8,'腳跟抬起，停住。全程沒有換刃']]);
MOVES.jH={T:5.2,a:[[1.2,-90],[3.2,2],[4,6]],m:[[1.45,-90],[3.7,-4],[4.2,0]],v:[[0,1.3],[1.2,2.1],[2.3,1.9],[4,0]],e:[[1,0],[1.8,-.6],[3.2,-.9],[4,-.8]],
 cap:[[0,'板頭朝山下，板底放平直滑'],[1.1,'看向要轉的那一邊，後刃慢慢加壓'],[2.4,'板子轉橫，速度變慢'],[3.7,'停下來，雪上留下 J 形']]};
MOVES.jT=flip(MOVES.jH,[[0,'板頭朝山下，板底放平直滑'],[1.1,'看向要轉的那一邊，前刃慢慢加壓'],[2.4,'板子轉橫，速度變慢'],[3.7,'停下來，雪上留下 J 形']]);
MOVES.cH={T:6.4,a:[[.7,-165],[3.7,0],[4.6,5]],m:[[.8,-163],[4.2,-6],[5,0]],v:[[0,1.3],[.9,1.4],[2.4,2.1],[3.4,1.8],[5.2,0]],e:[[.7,.6],[2,.08],[2.4,-.05],[3.4,-.7],[5,-.9]],
 cap:[[0,'用前刃橫越雪道'],[.8,'重心往前腳，讓板頭轉向山下'],[1.9,'板頭朝山下，板子放平，換刃'],[2.6,'後刃慢慢加壓，把彎轉完'],[4.7,'停下來，雪上留下 C 形']]};
MOVES.cT=flip(MOVES.cH,[[0,'用後刃橫越雪道'],[.8,'重心往前腳，讓板頭轉向山下'],[1.9,'板頭朝山下，板子放平，換刃'],[2.6,'前刃慢慢加壓，把彎轉完'],[4.7,'停下來，雪上留下 C 形']]);
MOVES.s={T:10.2,a:[[.4,-162],[3,-18],[3.7,-18],[6.3,-162],[7,-162],[9.6,-18]],m:[[.6,-158],[3.4,-24],[4,-24],[6.7,-156],[7.3,-156],[10,-24]],v:[[0,1.6],[1.9,2.1],[3.4,1.6],[5.2,2.1],[6.8,1.6],[8.5,2.1],[10,1.6]],e:[[.4,.6],[1.7,0],[2.9,-.7],[3.7,-.6],[5,0],[6.2,.7],[7,.6],[8.3,0],[9.5,-.7]],
 cap:[[0,'用前刃橫越雪道'],[1.1,'板頭朝山下，放平換後刃'],[2.5,'把彎轉完，速度就慢下來'],[4.3,'板頭朝山下，放平換前刃'],[5.8,'把彎轉完，再接下一個'],[7.6,'一彎接一彎，雪上留下 S 形']]};
const cw=2*Math.PI/4.4;
MOVES.carve={T:8.8,inc:1.7,f:t=>{const a=-90+46*Math.sin(cw*t);return{a,m:a,v:2.7,e:-Math.cos(cw*t)*.95,c:.45+.35*Math.abs(Math.cos(cw*t))}},
 cap:[[0,'後刃立起來，順著弧線走'],[.9,'板子放平，換到前刃'],[1.6,'前刃立起來，板尾跟著板頭'],[3.1,'板子放平，換到後刃'],[3.8,'後刃立起來，不要用力甩板尾'],[5.3,'換刃，節奏一樣'],[6.4,'雪上只留下一條細線'],[7.5,'換刃，再接下一個彎']]};
/* 卡刃對照：okH／okT＝靠山上的刃一直立著；cxH／cxT＝板子放太平，靠山下的刃卡住。fall 是往山下倒的程度（正＝往腳尖側） */
MOVES.okH={T:5.6,a:[[0,0]],m:[[0,-90]],v:[[0,.8],[2,.8],[3.6,0]],e:[[1,-.5],[2.4,-.6],[3.6,-1]],
 cap:[[0,'兩邊都用後刃慢慢往下滑'],[1.1,'右邊的板子放得太平'],[1.9,'靠山下的前刃卡進雪裡，人往山下摔'],[3.4,'左邊的後刃一直立著，穩穩停住']]};
MOVES.cxH={T:5.6,a:[[0,0]],m:[[0,-90]],v:[[0,.8],[1.6,1],[1.95,1],[2.1,0]],e:[[.8,-.45],[1.7,0],[2,.4]],fall:[[1.95,0],[2.7,1]],cap:[]};
MOVES.okT=flip(MOVES.okH,[[0,'兩邊都用前刃慢慢往下滑'],[1.1,'右邊的板子放得太平'],[1.9,'靠山下的後刃卡進雪裡，人往山下摔'],[3.4,'左邊的前刃一直立著，穩穩停住']]);
MOVES.cxT=flip(MOVES.cxH,[]);
/* 煞車：短距離停下。okH 是一直慢、J 是慢慢轉到停，這裡是板子很快轉橫、蹲低、立刃 */
MOVES.brakeH={T:5.2,a:[[1.5,-62],[2.3,0]],m:[[1.7,-62],[2.5,-82]],v:[[0,2.1],[1.6,2.2],[3,0]],e:[[1.4,-.25],[2.2,-.8],[2.9,-1.4]],
 cap:[[0,'用後刃往前滑，先看好要停的地方'],[1.3,'眼睛和肩膀轉過去，板子轉橫'],[2.1,'膝蓋彎低，腳尖抬高，後刃咬進雪裡'],[3.2,'停住。刃繼續咬著，不要放平']]};
MOVES.brakeT=flip(MOVES.brakeH,[[0,'用前刃往前滑，先看好要停的地方'],[1.3,'眼睛和肩膀轉向山上，板子轉橫'],[2.1,'膝蓋彎低，小腿壓住雪靴，前刃咬進雪裡'],[3.2,'停住。刃繼續咬著，不要放平']]);
/* 跌倒、下纜車用指定姿勢（po：[時間,姿勢名]，std＝平常算出來的站姿）。姿勢座標在 POSE */
MOVES.fallH={T:10,yaw:62,a:[[0,0]],m:[[0,-90]],v:[[0,.6],[1.1,.6],[1.9,0]],e:[[0,-.4],[1.9,-.8]],po:[[0,'std'],[.9,'std'],[1.6,'hLow'],[2.2,'hSit'],[2.8,'hBack'],[4.3,'hBack'],[5.3,'hSit'],[6,'hSit'],[6.8,'hPush'],[7.4,'hPush'],[8.3,'std']],
 cap:[[0,'快失去平衡時，不要硬撐'],[1,'先蹲低，離雪面越近越好'],[1.8,'屁股先坐下，順勢往後滾'],[2.6,'下巴收緊，手握拳收在胸前'],[4.3,'坐起來，板子橫擺，後刃咬住雪'],[6,'身體往前移到板子上方，可以用手推雪'],[7.6,'站起來，後刃繼續咬著']]};
MOVES.fallT={T:10,yaw:62,a:[[0,-180]],m:[[0,-90]],v:[[0,.6],[1.1,.6],[1.9,0]],e:[[0,.4],[1.9,.8]],po:[[0,'std'],[.9,'std'],[1.6,'tLow'],[2.2,'tKnee'],[2.8,'tDown'],[4.3,'tDown'],[5.3,'tHands'],[6.4,'tHands'],[7.3,'tLow'],[8.3,'std']],
 cap:[[0,'快失去平衡時，不要硬撐'],[1,'先蹲低，離雪面越近越好'],[1.8,'膝蓋先著地'],[2.5,'用前臂趴下去，手握拳，不要用手掌撐'],[4.3,'跪起來，板子橫擺，前刃咬住雪'],[6.4,'把重心往後移到板子上方'],[7.6,'站起來，前刃繼續咬著']]};
MOVES.riseH={T:7.4,yaw:62,a:[[0,0]],m:[[0,-90]],v:[[0,0]],e:[[0,-.8]],po:[[0,'hBack'],[.8,'hBack'],[2,'hSit'],[3.2,'hSit'],[4.2,'hPush'],[4.9,'hPush'],[6,'std']],
 cap:[[0,'先看上方有沒有人滑過來'],[1.3,'坐起來，板子橫擺，後刃咬住雪'],[3.2,'膝蓋彎著，身體往前移到板子上方'],[5,'兩腳平均用力站起來，後刃繼續咬著']]};
MOVES.riseT={T:7.4,yaw:62,a:[[0,-180]],m:[[0,-90]],v:[[0,0]],e:[[0,.8]],po:[[0,'tDown'],[.8,'tDown'],[2,'tHands'],[3.4,'tHands'],[4.6,'tLow'],[5,'tLow'],[6,'std']],
 cap:[[0,'先看上方有沒有人滑過來'],[1.3,'跪起來，板子橫擺，前刃咬住雪'],[3.4,'膝蓋彎著，重心往後移到板子上方'],[5,'兩腳平均用力站起來，前刃繼續咬著']]};
MOVES.lift={T:8.4,a:[[0,-90]],m:[[0,-90]],v:[[0,.6],[2.3,.6],[3,1.5],[4.6,1.4],[6.8,0]],e:[[0,0]],rf:-.13,air:[[0,.24],[1.4,0]],chair:2.2,po:[[0,'chair'],[1.7,'chair'],[2.5,'rise'],[3.3,'std']],
 cap:[[0,'後腳先不扣，板頭朝正前方'],[1.2,'等板子碰到雪，再站起來'],[2.5,'後腳踩在板上，貼著後面的固定器'],[3.8,'看前面，直直滑出去，不要急著煞車'],[6,'慢下來後，先離開下車區再扣後腳']]};
if(TX.caps)for(const k in TX.caps)MOVES[k].cap=MOVES[k].cap.map((q,i)=>[q[0],TX.caps[k][i]]);
const C={ink:'#10303f',or:'#f4581c',or2:'#d94810',ye:'#ffc62b',pa:'#274b5c',sn:'#f4f9fb',ln:'#d3e2ea',tr:'#a9c6d5',heel:'#1d6c93',toe:'#d3410d',flat:'#6b7f88'},rad=a=>a*Math.PI/180,DT=.02;
const val=(k,t)=>{if(!k)return 0;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const a=k[i-1],b=k[i],q=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*q*q*(3-2*q)}return k[k.length-1][1]};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mid=(a,b)=>a.map((q,i)=>(q+b[i])/2),up=(q,y)=>[q[0],q[1]+y,q[2]];
const dir=a=>[Math.cos(a),0,-Math.sin(a)],toe=a=>[Math.sin(a),0,Math.cos(a)];
const state=(K,t)=>K.f?K.f(t):{a:val(K.a,t),m:val(K.m,t),v:val(K.v,t),e:val(K.e,t),c:.35+.45*Math.min(1.2,Math.abs(val(K.e,t))),air:val(K.air,t)};
/* 指定姿勢：[往腳尖側, 高度]，公尺；板子中心是原點。h＝後刃側、t＝前刃側。lk 是眼睛看的方向 [腳尖側, 高度] */
const sag=(hip,kn,sh,hd,el,ha,o={})=>({hip:[0,...hip],sh:[0,...sh],head:[0,...hd],N:[1,-1].map(k=>[.24*k,...kn]),E:[1,-1].map(k=>[(o.ew||.26)*k,...el]),H:[1,-1].map(k=>[(o.hw||.12)*k,...ha]),look:[0,...(o.lk||[1,0])]});
const POSE={hLow:sag([-.34,.36],[.2,.44],[-.05,.8],[.04,1.03],[.14,.62],[.24,.78]),
 hSit:sag([-.5,.15],[-.1,.46],[-.52,.64],[-.42,.86],[-.32,.5],[-.2,.66]),
 hBack:sag([-.5,.15],[-.12,.47],[-.98,.24],[-1.15,.4],[-.82,.42],[-.72,.48],{lk:[.8,.6]}),
 hPush:{...sag([-.36,.27],[.16,.45],[-.16,.7],[-.04,.92],[.1,.55],[.3,.6]),E:[[.26,.02,.55],[-.3,-.25,.45]],H:[[.2,.22,.6],[-.34,-.4,.15]]},
 tLow:sag([-.08,.42],[.3,.36],[.22,.84],[.32,1.06],[.42,.66],[.56,.76]),
 tKnee:sag([.26,.48],[.4,.1],[.58,.86],[.72,1.06],[.8,.68],[.96,.62]),
 tDown:sag([.78,.2],[.42,.1],[1.24,.26],[1.44,.38],[1.3,.09],[1.5,.09],{hw:.16}),
 tHands:sag([.3,.48],[.4,.1],[.72,.62],[.9,.78],[.84,.36],[.92,.09],{hw:.22}),
 /* 坐在纜車上：臉朝板頭，左右腳分開；[沿板子, 往腳尖側, 高度] */
 chair:{hip:[-.42,0,.5],sh:[-.46,0,1],head:[-.42,0,1.25],N:[[.04,-.12,.5],[.0,.12,.5]],E:[[-.36,-.27,.74],[-.36,.27,.74]],H:[[-.16,-.2,.62],[-.2,.26,.58]],look:[1,0,0],w:1},
 rise:{hip:[-.2,0,.66],sh:[-.02,.03,1.12],head:[.06,.04,1.36],N:[[.24,.1,.44],[0,.16,.44]],E:[[.1,-.24,.9],[-.2,.24,.86]],H:[[.26,-.24,.78],[-.36,.28,.66]],look:[1,0,0],w:.7}};
function posed(n,o,d,f,F){const p=POSE[n],g=q=>[o[0]+d[0]*q[0]+f[0]*q[1],o[1]+q[2],o[2]+d[2]*q[0]+f[2]*q[1]],w=p.w||0,ax=[d[0]*(1-w)-f[0]*w,0,d[2]*(1-w)-f[2]*w],h=g(p.hip),s=g(p.sh),k=p.look;
 return{F,N:p.N.map(g),E:p.E.map(g),H:p.H.map(g),hip:h,sh:s,head:g(p.head),J:[1,-1].map(i=>add(h,ax,.09*i)),S:[1,-1].map(i=>add(s,ax,.19*i)),look:[d[0]*k[0]+f[0]*k[1],k[2],d[2]*k[0]+f[2]*k[1]],fs:w?d:f}}
/* 先把整條路線算好 */
function path(K){if(K.P)return K.P;const P=[];let x=0,z=0;for(let i=0;i<=Math.ceil(K.T/DT);i++){const s=state(K,i*DT),d=dir(rad(s.m));P.push({...s,x,z});x+=d[0]*s.v*DT;z+=d[2]*s.v*DT}return K.P=P}
function board(K,t){const P=path(K),i=Math.min(P.length-1,Math.max(0,Math.round(t/DT))),s=P[i],r=rad(s.a),d=dir(r),f=toe(r),tl=Math.sin(Math.min(1.1,Math.abs(s.e)*.45*(K.inc||1)));
 const at=(k,l=0)=>{const q=add(add([s.x,0,s.z],d,k),f,l);q[1]=(s.air||0)+(s.e<0?l+.135:.135-l)*tl+Math.max(0,Math.abs(k)-.62)*.4;return q};return{s,r,d,f,at,i}}
function pose(K,t){const b=board(K,t),{s,d,f}=b,c=s.c,e=s.e*(K.inc||1),he=e<0?e*.27:e*.17,F=[.27,K.rf||-.27].map(k=>up(b.at(k),.07));
 const o=[s.x,(F[0][1]+F[1][1])/2-.07,s.z],hip=up(add(add(o,f,he-.04),d,.03),.86-.27*c),sh=up(add(add(hip,f,e<0?.05+.2*c+e*.06:.05+e*.12),d,.02),.5-.06*c);
 const lk=state(K,Math.min(K.T,t+.45)),chest=s.a-90;let look=s.v<.15?s.a-45:lk.m,df=((look-chest+540)%360)-180;if(Math.abs(df)>150)df=85;df=Math.max(-85,Math.min(85,df));const hy=rad(chest+df),rs=b.r+rad(df*.18),ds=dir(rs),fs=toe(rs);
 const J=[1,-1].map(k=>add(hip,d,.09*k)),N=[0,1].map(i=>add(add(mid(F[i],J[i]),d,(i?-1:1)*.07),f,.07+.17*c));
 const S=[1,-1].map(k=>add(sh,ds,.19*k)),E=S.map((q,i)=>up(add(add(q,ds,i?-.17:.17),fs,.03),-.17)),H=E.map((q,i)=>up(add(add(q,ds,i?-.17:.17),fs,.12),.03));
 const R={b,F,J,N,S,E,H,hip,sh,head:up(add(sh,f,.05),.25),look:dir(hy),fs};
 const w=K.fall?val(K.fall,t):0;if(w){const q=w*1.36,co=Math.cos(q),si=Math.sin(q),g=p=>{const h=p[1]-o[1],l=(p[0]-o[0])*f[0]+(p[2]-o[2])*f[2],n=add(p,f,l*co+h*si-l);n[1]=Math.max(.13,o[1]-l*si+h*co);return n};
  for(const k of['J','N','S','E','H'])R[k]=R[k].map(g);for(const k of['hip','sh','head'])R[k]=g(R[k])}
 if(K.po){let i=K.po.length-1;while(i&&K.po[i][0]>t)i--;const a=K.po[i],z=K.po[i+1]||a,g=n=>n==='std'?R:posed(n,[s.x,s.air||0,s.z],d,f,F),A=g(a[1]),B=g(z[1]);if(a[1]===z[1])return{...A,b};
  let q=(t-a[0])/(z[0]-a[0]);q=q*q*(3-2*q);const m=(u,v)=>u.map((x,j)=>Array.isArray(x)?m(x,v[j]):x+(v[j]-x)*q),O={b};for(const k of['F','J','N','S','E','H','hip','sh','head','look','fs'])O[k]=m(A[k],B[k]);return O}
 return R}
const ET=TX.edge||['後刃','前刃','放平'],edge=e=>e<-.12?[ET[0],C.heel]:e>.12?[ET[1],C.toe]:[ET[2],C.flat];
function draw(g,W,H,K,t,mir,o={}){const A=rad(K.yaw?24:42),yc=Math.cos(rad(K.yaw||0)),ys=Math.sin(rad(K.yaw||0)),ca=Math.cos(A),sa=Math.sin(A),u=o.u||Math.min(W/3.9,H/2.75),P=path(K),p=pose(K,t),b=p.b,cx=W*(o.x||.42),cy=H*(o.y||.66),M=mir?-1:1;
 /* yaw：鏡頭繞到側面（跌倒動畫用），轉完再投影 */
 const Rz=q=>q[2]*yc-q[0]*ys,Pj=q=>{const x=q[0]-b.s.x,z=q[2]-b.s.z;return[cx+M*(x*yc+z*ys)*u,cy+((z*yc-x*ys)*sa-q[1]*ca)*u]},Z=q=>Rz(q)*ca+q[1]*sa*.3;
 const line=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w*u;g.lineCap=g.lineJoin='round';g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](...Pj(q)));g.stroke()},poly=(c,a)=>{g.fillStyle=c;g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](...Pj(q)));g.closePath();g.fill()},ball=(c,q,r)=>{const s=Pj(q);g.fillStyle=c;g.beginPath();g.arc(s[0],s[1],r*u,0,7);g.fill()};
 g.save();
 if(!o.clear){g.fillStyle=C.sn;g.fillRect(0,0,W,H);
  const x0=Math.floor((b.s.x-6)/.55),z0=Math.floor((b.s.z-5)/.9);for(let i=0;i<23;i++)for(let j=0;j<12;j++){const n=x0+i,k=z0+j,h=Math.abs(Math.sin(n*12.9+k*78.2)*43758)%1,x=n*.55+h*.3,z=k*.9+h*.6;line(C.ln,.014,[x,0,z],[x,0,z+.16+.14*h])}}
 /* 板痕：接觸雪面的那條刃掃過的範圍。搓雪＝寬，刻滑＝細線 */
 const ct=i=>{const s=P[i],r=rad(s.a),d=dir(r),f=toe(r),l=Math.max(-1,Math.min(1,s.e*4))*.13,q=add([s.x,0,s.z],f,l);return[add(q,d,.5),add(q,d,-.5)]};
 for(let i=Math.max(3,b.i-330);i<=b.i;i+=3){if(P[i].air>.02)continue;const p0=ct(i-3),p1=ct(i),e=Math.abs(P[i].e);if(Math.abs(P[i].a-P[i].m)>2)poly(C.tr,[p0[0],p1[0],p1[1],p0[1]]);line(C.tr,e<.2?.045+.19*(1-e*5):.045,p0[1],p1[1])}
 {const q=Pj([b.s.x,0,b.s.z]);g.fillStyle='rgba(16,48,63,.15)';g.beginPath();g.ellipse(q[0],q[1],(.28+.42*Math.abs(b.d[0]))*u,(.16+.3*Math.abs(b.d[2]))*u,0,0,7);g.fill()}
 /* 纜車椅：跟著人到站起來為止，之後往旁邊離開；雪上的虛線是下車線 */
 if(K.chair){const l=Math.min(t,K.chair),q=P[Math.round(l/DT)],k=Math.max(0,t-K.chair),x=k*k*.55,z=q.z-.44-k*.12,y=q.air||0,B='#5f7a87',c=(a,h,e=0)=>[x+a,y+h,z+e];
  for(let i=-5;i<5;i++)line('#9db6c2',.03,[i*.3,0,P[70].z],[i*.3+.15,0,P[70].z]);
  g.globalAlpha=Math.max(0,1-k*.5);line(B,.06,c(0,1.2,-.16),c(0,2.6,-.16));line(B,.07,c(-.62,1.2,-.16),c(.62,1.2,-.16));line(B,.07,c(-.62,.86,-.16),c(.62,.86,-.16));for(const a of[-.62,.62])line(B,.06,c(a,1.2,-.16),c(a,.4,-.12),c(a,.4,.2));poly('#38525f',[c(-.62,.41,-.14),c(.62,.41,-.14),c(.62,.41,.22),c(-.62,.41,.22)]);g.globalAlpha=1}
 const ss=[];for(let i=-13;i<=13;i++)ss.push(i*.06);const wd=s=>.135*Math.sqrt(Math.max(0,1-Math.max(0,(Math.abs(s)-.55)/.24)**2)),side=(k,a)=>a.map(s=>b.at(s,wd(s)*k)),deck=(c,a)=>poly(c,[...side(1,a),...side(-1,a).reverse()]);
 deck(C.or,ss);deck(C.ye,ss.filter(s=>s>.47));line(C.ink,.03,...side(1,ss));line(C.ink,.03,...side(-1,ss));
 if(Math.abs(b.s.e)>.12)line(edge(b.s.e)[1],.06,...side(b.s.e<0?-1:1,ss.filter(s=>Math.abs(s)<.56)));
if(K.rf)line('#1c2a31',.075,b.at(-.27,-.1),up(b.at(-.27,-.09),.16));
 const L=[],limb=(z,f)=>L.push([z,f]);
 for(const i of[0,1])limb(Z(p.N[i]),()=>{line(C.pa,.155,p.F[i],p.N[i],p.J[i]);ball('#1c2a31',p.F[i],.085)});
 for(const i of[0,1])limb(Z(p.E[i])+(Rz(p.E[i])>Rz(p.sh)?.2:-.2),()=>{line(C.or2,.105,p.S[i],p.E[i],p.H[i]);ball(C.ink,p.H[i],.06)});
 limb(Z(p.sh)+.1,()=>{line(C.or,.27,up(p.hip,.1),p.sh);line(C.or,.2,p.S[0],p.S[1]);if(Rz(p.fs)>.15)line('#ffd9c7',.022,add(p.sh,p.fs,.13),add(p.hip,p.fs,.13))});
 limb(Z(p.head)+.25,()=>{const f=Rz(p.look);if(f>-.3)ball('#f2c29c',add(add(p.head,p.look,.05),[0,-1,0],.05),.095);ball(C.ink,p.head,.143);ball('#fff',p.head,.128);
  if(f>-.35){const r=[p.look[2],0,-p.look[0]],n=.105*Math.max(.35,Math.abs(f)),m=add(add(p.head,p.look,.1),[0,-1,0],.012);line(C.ink,.075,add(m,r,-n),add(m,r,n));line(C.ye,.03,add(m,r,-n*.8),add(m,r,n*.8))}});
 L.sort((a,c)=>a[0]-c[0]).forEach(q=>q[1]());g.restore();if(!o.clear)hud(g,W,H,K,b,M,o.half)}
/* 左上：現在用哪條刃；左下：山下方向；右上：整條路線 */
function hud(g,W,H,K,b,M,half){const F=TX.font||'"Noto Sans TC","PingFang TC",sans-serif',[n,c]=edge(b.s.e);g.save();g.textBaseline='middle';
 g.font='900 17px '+F;const nw=Math.max(64,g.measureText(n).width+22);g.fillStyle=c;g.beginPath();g.roundRect(10,10,nw,32,10);g.fill();g.fillStyle='#fff';g.textAlign='center';g.fillText(n,10+nw/2,27);
 g.fillStyle=C.ink;g.font='900 14px '+F;g.textAlign='left';g.fillText((TX.down||'↓ 山下').replace('↓',K.yaw?(M>0?'↘':'↙'):'↓'),12,H-18);if(half||K.yaw){g.restore();return}
 const P=path(K),xs=P.map(q=>q.x*M),zs=P.map(q=>q.z),x0=Math.min(...xs),x1=Math.max(...xs),z1=Math.max(...zs),bw=Math.min(118,W*.3),bh=H*.5,k=Math.min((bw-34)/Math.max(.1,x1-x0),(bh-46)/z1),ox=W-10-bw/2-(x0+x1)/2*k,oy=10+30+(bh-46-z1*k)/2;
 g.fillStyle='#fff';g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.roundRect(W-10-bw,10,bw,bh,12);g.fill();g.stroke();g.fillStyle=C.ink;g.font='900 12px '+F;g.textAlign='center';g.fillText(TX.path||'整條路線',W-10-bw/2,23);
 g.lineWidth=4;g.lineCap='round';for(let i=5;i<P.length;i+=5){g.strokeStyle=edge(P[i].e)[1];g.beginPath();g.moveTo(ox+xs[i-5]*k,oy+zs[i-5]*k);g.lineTo(ox+xs[i]*k,oy+zs[i]*k);g.stroke()}
 g.translate(ox+b.s.x*M*k,oy+b.s.z*k);g.rotate(Math.atan2(b.d[2],b.d[0]*M));g.fillStyle=C.ink;g.beginPath();g.roundRect(-13,-4.5,26,9,4.5);g.fill();g.fillStyle=C.ye;g.beginPath();g.roundRect(5,-3,6.5,6,3);g.fill();g.restore()}
if(typeof document!=='undefined'&&!window.SG_NOAUTO){
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,ev=(n,p)=>gtag('event',n,{...p,game_id:'snowboard_game',page_lang:TX.lang||'zh-Hant',content_group:'game'});
 let mir=false,slow=1;const cards=[...document.querySelectorAll('[data-move]')].map(el=>{const K=MOVES[el.dataset.move],cv=el.querySelector('canvas'),r=el.querySelector('input'),b=el.querySelector('.pp'),q={el,K,cv,g:cv.getContext('2d'),r,b,two:el.dataset.two?{cv:el.querySelectorAll('canvas')[1],K:MOVES[el.dataset.two]}:null,cap:el.querySelector('.cap'),t:calm?K.T*.45:0,on:!calm,vis:false,dirty:true};
  r.max=K.T;b.onclick=()=>{q.on=!q.on;q.dirty=true};r.oninput=()=>{q.t=+r.value;q.on=false;q.dirty=true};
  el.querySelectorAll('[data-var]').forEach(x=>x.onclick=()=>{q.K=MOVES[x.dataset.var];if(q.two)q.two.K=MOVES[x.dataset.two];q.t=calm?q.t:0;q.dirty=true;el.querySelectorAll('[data-var]').forEach(y=>y.setAttribute('aria-pressed',y===x));ev('game_settings',{option:/T$/.test(x.dataset.var)?'edge_toe':'edge_heel'})});return q});
 const io=new IntersectionObserver(a=>a.forEach(e=>{const q=cards.find(c=>c.cv===e.target);q.vis=e.isIntersecting;q.dirty=true}),{rootMargin:'60px'});cards.forEach(q=>io.observe(q.cv));
 const all=()=>cards.forEach(q=>{q.dirty=true});addEventListener('resize',all);
 let last=0;(function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;for(const q of cards){if(!q.vis||!q.on&&!q.dirty)continue;if(q.on)q.t=(q.t+dt*slow)%q.K.T;
  const show=(cv,K)=>{const g=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
   g.setTransform(d,0,0,d,0,0);draw(g,W,H,K,q.t,mir,q.two?{half:true,x:.5,y:.56,u:Math.min(W/2.1,H/3)}:{})};show(q.cv,q.K);if(q.two)show(q.two.cv,q.two.K);q.r.value=q.t;const c=q.K.cap.filter(a=>a[0]<=q.t).pop()[1];if(q.cap.textContent!==c)q.cap.textContent=c;const m=q.on?TX.pause||'暫停':TX.play||'播放';if(q.b.textContent!==m)q.b.textContent=m;q.dirty=false}
  requestAnimationFrame(frame)})(0);
 document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.set.split(':');if(k==='st')mir=v==='goofy';else slow=+v;document.querySelectorAll('[data-set^="'+k+':"]').forEach(x=>x.setAttribute('aria-pressed',x===b));all();ev('game_settings',{option:k==='st'?v:v==='1'?'speed_normal':'speed_slow'})});
 document.querySelectorAll('details[data-q]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)ev('faq_open',{option:d.dataset.q})}));
 document.addEventListener('click',e=>{const a=e.target.closest('[data-cta]');if(a)ev('cta_click',{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType||'other',link_url:(a.href||'').split('?')[0]})},true);
 /* 打勾進度：只存在這台裝置的 localStorage（sg_basics） */
 const KEY='sg_basics',box=[...document.querySelectorAll('[data-done]')],st=document.getElementById('prog');let done=[];try{done=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}if(!Array.isArray(done))done=[];
 const P=TX.prog||{none:'練會一個，就在那張卡片打勾。進度只存在這台裝置。',some:'已打勾 {n}／{t}，下一個：',all:'{t} 個動作都打勾了！換平花試試：'};
 const up=document.querySelector('.up'),tc=document.getElementById('moves');
 if(up&&tc&&window.IntersectionObserver)new IntersectionObserver(e=>up.classList.toggle('on',!e[0].isIntersecting&&e[0].boundingClientRect.top<0)).observe(tc);
 const prog=()=>{const n=box.filter(b=>b.checked).length,nx=box.find(b=>!b.checked);box.forEach(b=>{(b.dataset.done==='fall'?['fall','fall-forward','get-up']:[b.dataset.done]).forEach(d=>{const a=document.querySelector('.toc a[href="#'+d+'"]');if(a)a.classList.toggle('did',b.checked)})});
  st.textContent=(n===0?P.none:nx?P.some:P.all).replace('{n}',n).replace('{t}',box.length);if(n){const a=document.createElement('a');if(nx){a.href='#'+nx.dataset.done;a.textContent=nx.dataset.name}else{a.href=st.dataset.next;a.textContent=st.dataset.nextName;a.dataset.cta='progress_next';a.dataset.ctaType='article'}st.append(a)}};
 if(st){box.forEach(b=>{b.checked=done.includes(b.dataset.done);b.onchange=()=>{try{localStorage.setItem(KEY,JSON.stringify(box.filter(x=>x.checked).map(x=>x.dataset.done)))}catch(e){}prog();ev('game_settings',{option:(b.checked?'done_':'undo_')+b.dataset.done.replace(/-/g,'_')})}});prog()}
 document.querySelectorAll('[data-lang-link]').forEach(a=>a.addEventListener('click',()=>ev('lang_switch',{source:'header',from_lang:TX.lang||'zh-Hant'})));
 window.__t={cards,path,MOVES}}
