{
const F=window.PaperFold,T=window.PaperThrow,Q=window.PaperTeller,{M,W,H,mix,dist}=F,$=i=>document.getElementById(i),cv=$('cv'),KEY='hy_fold_v1',HG=()=>window.hyGame;let g=cv.getContext('2d'),still=false,saved={};try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}};
const INK='#10324a',RED='#e2391f',YEL='#ffd23f',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t),lin=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),PANELS=F.panels();
/* 兩款作品共用同一套摺法流程；BEFORE＝照順序摺時，每一步之前的樣子 */
const SEC={fold:2.6,open:1.3,flip:1.2,wings:2.8,pop:5.2},LAST=a=>!a||a.type==='wings'||a.type==='pop';
const WORKS={};for(const id in F.WORKS){const w=F.WORKS[id],BEFORE=[];let s=w.SHEET;for(const a of w.ACTS){BEFORE.push(s);s=F.apply(s,a)}BEFORE.push(s);const DUR=w.ACTS.map(a=>SEC[a.type]);WORKS[id]={ACTS:w.ACTS,SHEET:w.SHEET,n:w.n,BEFORE,DUR,SUM:DUR.reduce((a,b)=>a+b,0)}}
const ask=new URLSearchParams(location.search);let work=ask.get('work')==='fortune'?'fortune':'plane',{ACTS,SHEET,BEFORE,DUR,SUM}=WORKS[work];
const load=id=>{work=id;({ACTS,SHEET,BEFORE,DUR,SUM}=WORKS[id])};
let cw=0,ch=0,dpr=1,cam={x:M,y:H/2,k:1},mode='play',now=0;
/* 換你摺 */
let i=0,done=[],st=SHEET,hist=[],drag=null,anim=null,fails=0,helped=new Set(),ghost=0,field=null,open3=0,missed=new Set(),round=false,press=null,msg='',cls='',tell=null;
/* 看動畫、拿真紙摺 */
let t=0,on=true,slow=false,ri=0,rt=0;

const act=()=>ACTS[i];
/* 同一組的幾個角，鏡頭固定在第一個角的位置，不會一直晃 */
const groupFit=a=>{const f=a.group?ACTS.find(b=>b.group===a.group):a;return fit(f,BEFORE[ACTS.indexOf(f)])};
const targets=()=>{const a=act();if(!a||a.type!=='fold')return[];return a.group?ACTS.filter(b=>b.group===a.group&&!done.includes(b.id)):[a]};
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=cw*dpr;cv.height=ch*dpr}
function fit(a,s){const pts=[];for(const q of s)pts.push(...q.p);if(a){if(a.C)pts.push(a.C,a.T);for(const q of F.apply(s,a))pts.push(...q.p)}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  return{x:(x0+x1)/2,y:(y0+y1)/2,k:Math.min((cw-56)/(x1-x0),(ch-52)/(y1-y0))}}
function aim(c){const r=still?1:.14;cam={x:cam.x+(c.x-cam.x)*r,y:cam.y+(c.y-cam.y)*r,k:cam.k+(c.k-cam.k)*r}}
const scr=p=>[cw/2+(p[0]-cam.x)*cam.k,ch/2+(p[1]-cam.y)*cam.k],inv=p=>[(p[0]-cw/2)/cam.k+cam.x,(p[1]-ch/2)/cam.k+cam.y];
const path=ps=>{g.beginPath();ps.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath()};
const line=(a,b)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
/* 整疊紙的外形；翻過面的紙繞的方向相反，要先轉成同一個方向，不然重疊處會被挖空 */
const outline=ls=>{g.beginPath();for(const q of ls){let s=0;q.p.forEach((a,j)=>{const b=q.p[(j+1)%q.p.length];s+=a[0]*b[1]-b[0]*a[1]});(s<0?q.p.slice().reverse():q.p).forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath()}};
const u=()=>1/cam.k; // 1 個螢幕像素＝幾 mm

function paper(ls,a,guide){ls.forEach((q,j)=>{g.save();if(q.moved||!j){g.shadowColor='rgba(8,38,60,.32)';g.shadowBlur=7*dpr;g.shadowOffsetY=2*dpr}
    path(q.p);g.fillStyle=q.f?YEL:'#fff';g.fill();g.restore();g.lineWidth=1.3*u();g.strokeStyle=INK;g.lineJoin='round';g.stroke();
    if(!j&&a&&a.marks){g.save();path(q.p);g.clip();g.strokeStyle='#8aa3b3';g.lineWidth=1.3*u();for(const m of a.marks)line(...m);g.restore()}});
  if(guide){const L=F.crease(guide.C,guide.T);g.save();outline(ls.filter(q=>guide.who==null||q.h===guide.who));g.clip();dash(L);g.restore()}}
function dash(L,solid){const c=[L.u[0]*L.c,L.u[1]*L.c],d=[-L.u[1]*600,L.u[0]*600];g.strokeStyle=RED;g.lineWidth=(solid?4:2)*u();g.setLineDash(solid?[]:[8*u(),6*u()]);line([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]]);g.setLineDash([])}
function target(a,near){g.lineWidth=3*u();g.strokeStyle=RED;g.fillStyle=near?RED:'rgba(255,255,255,.85)';g.beginPath();g.arc(...a.T,(near?15:12)*u(),0,7);g.fill();g.stroke()}
function handle(p,pulse){const r=(13+(pulse&&!calm?2.5*Math.sin(now*5):0))*u();g.fillStyle='rgba(226,57,31,.25)';g.beginPath();g.arc(...p,r*1.7,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.arc(...p,r,0,7);g.fill();g.lineWidth=3*u();g.strokeStyle='#fff';g.stroke()}
function arrow(a,b){const l=dist(a,b)*cam.k;if(l<70)return;const p=mix(a,b,34/l),q=mix(a,b,1-24/l),v=Math.atan2(b[1]-a[1],b[0]-a[0]),s=11*u();g.strokeStyle=g.fillStyle=RED;g.lineWidth=3*u();line(p,q);g.beginPath();g.moveTo(...q);for(const e of[2.6,-2.6])g.lineTo(q[0]+Math.cos(v+e)*s,q[1]+Math.sin(v+e)*s);g.closePath();g.fill()}
function pressed(s,a,k){if(k<=0||k>=1)return;const L=F.crease(a.C,a.T);g.save();outline(s);g.clip();g.globalAlpha=Math.sin(k*Math.PI);dash(L,true);g.restore()}
function world(fn){g.save();g.translate(cw/2,ch/2);g.scale(cam.k,cam.k);g.translate(-cam.x,-cam.y);fn();g.restore()}
function flipped(s,k){const x=k<.5?Math.cos(k*Math.PI):-Math.cos(k*Math.PI);world(()=>{const m=cam.x;g.translate(m,0);g.scale(Math.max(.02,x),1);g.translate(-m,0);paper(k<.5?s:F.flip(s))})}

/* 立體飛機：k＝0 和攤平時一樣從側面看，k＝1 翅膀打開、從斜後方看 */
function plane(k){const om=Math.PI*(1-.03)-(Math.PI*.97-1.52)*ease(lin(k,.12,.85)),e=ease(lin(k,0,1)),ph=Math.PI/2-(Math.PI/2-.3)*e,th=.85*e,ro=.62*e,be=1.5,s0=cam.k*(1-e)+Math.min(cw/250,ch/290)*e,sc=s0;
  const ox=cw/2,oy=ch/2,cx=(cam.x-M)*(1-e)+18*e,cy=cam.y*(1-e)+165*e;
  const pr=p=>{const r=p[0]*Math.cos(ph)+p[2]*Math.sin(ph),d=-p[0]*Math.sin(ph)+p[2]*Math.cos(ph),y=(p[1]-cy)*Math.cos(th)-d*Math.sin(th),z=(p[1]-cy)*Math.sin(th)+d*Math.cos(th),x=r-cx,a=ro;return[ox+(x*Math.cos(a)-y*Math.sin(a))*sc,oy+(x*Math.sin(a)+y*Math.cos(a))*sc,z]};
  solid(pr,om,be)}
function solid(pr,om,be){const P=PANELS.map(pn=>{const q=pn.ls.map(l=>({f:l.f,p:l.p.map(p=>pr(F.lift(p,pn,om,be)))}));const z=q[0].p.reduce((s,p)=>s+p[2],0)/q[0].p.length;
    const ar=(a)=>{let s=0;a.forEach((p,j)=>{const b=a[(j+1)%a.length];s+=p[0]*b[1]-b[0]*p[1]});return s};return{q,z,up:ar(q[0].p)*ar(pn.ls[0].p)>0}}).sort((a,b)=>a.z-b.z);
  g.lineJoin='round';for(const o of P)for(const l of(o.up?o.q:[o.q[0]])){path(l.p);g.fillStyle=(o.up?l.f:1-l.f)?YEL:'#fff';g.fill();g.lineWidth=1.3;g.strokeStyle=INK;g.stroke()}}
function clouds(a,dx,dy){dx=dx||0;dy=dy||0;g.save();g.globalAlpha=a;g.fillStyle='#fff';for(const[x,y,r]of[[.16,.2,20],[.8,.14,15],[.86,.78,24],[.12,.84,16]]){const X=(((x*cw+now*5+dx)%(cw+160))+cw+160)%(cw+160)-60;const Y=y*ch*(field?.6:1)+dy;g.beginPath();for(const[a,b,c]of[[0,0,1],[1.2,-.4,1.25],[2.5,0,.95]]){g.moveTo(X+r*(a+c),Y+r*b);g.arc(X+r*a,Y+r*b,r*c,0,Math.PI*2)}g.rect(X,Y,r*2.5,r*.95);g.fill()}g.restore()}

/* 丟飛機：往右飛，從側面稍微上方看。X、Y＝機身中間在畫面的位置，k＝大小，a＝機頭往上幾度 */
function glider(X,Y,k,a){const A=Math.PI/16,ca=Math.cos(A),sa=Math.sin(A),yaw=.42,tilt=.42;solid(p=>{const y=p[1]-165,w=p[2]-32,f0=-(y*ca+w*sa),w0=w*ca-y*sa,f=f0*Math.cos(a)-w0*Math.sin(a),h=f0*Math.sin(a)+w0*Math.cos(a),x=f*Math.cos(yaw)+p[0]*Math.sin(yaw),z=p[0]*Math.cos(yaw)-f*Math.sin(yaw);
  return[X+x*k,Y-(h*Math.cos(tilt)-z*Math.sin(tilt))*k,z*Math.cos(tilt)+h*Math.sin(tilt)]},1.5,1.5)}
const PX=()=>ch/4.4,GY=()=>ch*.84,SIZE=.3;
const sx=x=>cw*.24+(x-field.cx)*PX(),sy=h=>GY()-(h-field.cy)*PX();
function yard(){const gy=sy(0),f=field;clouds(.95,-f.cx*14,f.cy*30);g.fillStyle='#3f9b57';g.fillRect(0,gy,cw,ch);g.fillStyle='#358a4c';g.fillRect(0,gy,cw,4);
  /* 目標圈：飛機停在圈裡就命中 */
  const X=sx(f.goal),R=PX();g.fillStyle='rgba(226,57,31,.9)';g.beginPath();g.ellipse(X,gy+16,R,11,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(X,gy+16,R*.62,6.5,0,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.ellipse(X,gy+16,R*.25,2.8,0,0,7);g.fill();
  g.font='700 14px "Noto Sans TC","PingFang TC",sans-serif';g.textAlign='center';g.fillStyle='#fff';for(let m=Math.max(0,Math.floor(f.cx)-3);m<f.cx+cw/PX()+2;m++){const x=sx(m);if(m%2===0){g.fillRect(x-1,gy,2,9);g.fillText(m+' 公尺',x,gy+44)}}
  if(X>cw-14){g.fillStyle=RED;g.beginPath();g.roundRect(cw-132,12,120,34,8);g.fill();g.fillStyle='#fff';g.font='700 15px "Noto Sans TC","PingFang TC",sans-serif';g.fillText('目標 '+f.goal+' 公尺 →',cw-72,34)}
  if(saved.best){const b=sx(saved.best);g.strokeStyle=YEL;g.lineWidth=3;g.setLineDash([5,5]);line([b,gy-54],[b,gy]);g.setLineDash([]);g.fillStyle=YEL;g.beginPath();g.moveTo(b,gy-54);g.lineTo(b+24,gy-46);g.lineTo(b,gy-38);g.fill()}
  if(f.trail.length>1){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.5;g.setLineDash([2,7]);g.lineCap='round';g.beginPath();f.trail.forEach((p,j)=>j?g.lineTo(sx(p[0]),sy(p[1])):g.moveTo(sx(p[0]),sy(p[1])));g.stroke();g.setLineDash([])}
  const s=f.st,X0=s?sx(s.x):cw*.24+f.hx,Y0=s?sy(s.h):sy(T.HAND)+f.hy;g.fillStyle='rgba(10,50,30,.28)';g.beginPath();g.ellipse(X0,gy+8,34,5,0,0,7);g.fill();
  if(f.ph==='hold'&&!f.grip){g.strokeStyle=g.fillStyle='#fff';g.lineWidth=5;const e=calm?1:.75+.25*Math.sin(now*4),a=[X0+70,Y0-14],b=[X0+70+74*e,Y0-14-26*e];line(a,b);const v=Math.atan2(b[1]-a[1],b[0]-a[0]);g.beginPath();g.moveTo(b[0]+Math.cos(v)*14,b[1]+Math.sin(v)*14);for(const w of[2.3,-2.3])g.lineTo(b[0]+Math.cos(v+w)*12,b[1]+Math.sin(v+w)*12);g.fill()}
  glider(X0,Y0,SIZE,f.ph==='land'?0:s?s.a:f.grip?.12:.1)}

/* 示範：第 n 個動作的進度 k（0–1） */
function demo(n,k){const a=ACTS[n],s=BEFORE[n];aim(LAST(a)?fit(null,s):groupFit(a));
  if(a.type==='wings'){clouds(ease(k*2));return plane(Math.min(1,k*1.25))}
  if(a.type==='pop')return pop(k);
  if(a.type==='flip')return flipped(s,ease(lin(k,.15,.85)));
  world(()=>{if(a.type==='open'){const b=ACTS[n-1],e=ease(lin(k,.15,.8)),L=F.crease(b.C,mix(b.T,b.C,e));paper(L?F.fold(SHEET,L):SHEET,e>=1?ACTS[n+1]:null);return}
    const e=ease(lin(k,.16,.66)),P=F.limit(a,mix(a.C,a.T,e));paper(e?F.fold(s,F.crease(a.C,P),a.who,a.tag):s,a,k<.66?a:null);
    if(k<.7){target(a);if(!e)arrow(a.C,a.T);handle(P)}pressed(F.apply(s,a),a,lin(k,.68,.92))})}

/* 東南西北：從對摺的長方形撐開，再左右、前後各開一次給人看 */
const LOOK=88*Math.PI/180,unit=()=>Math.min(cw/2.35,ch/2.3);
function toy(p,e,k,x,y,o){return Q.draw(g,{a:p[0],b:p[1],e,k,x,y,mz:.6*ease(lin(e,0,LOOK)),words:words(),ink:0,...o})}
function pop(k){const e=ease(lin(k,.04,.4)),s=cam.k*M/2,c=scr([M,M]),q=k>.45?(k<.72?Q.pose(1,Math.sin(lin(k,.45,.72)*Math.PI)):Q.pose(2,Math.sin(lin(k,.72,1)*Math.PI))):[.999-.949*e,.003+.047*e],m=x=>x[0]+(x[1]-x[0])*e;
  toy(q,LOOK*ease(lin(k,.08,.4)),m([s,unit()]),m([c[0],cw/2]),m([c[1],ch/2]),{ink:lin(k,.36,.45)})}
/* 自己寫的句子跟著那一組存，換組再換回來還在 */
const mine=()=>(saved.words||{})[saved.set||0]||[],words=()=>Q.SETS[saved.set||0].words.map((w,j)=>mine()[j]||w);
const spin=n=>Q.pose(n,1);
/* 玩：選方向 → 選幾下 → 開合 → 看那一片 */
function toTell(){tell={ph:'dir',d:null,n:0,c:0,k:0,spots:[]};say('')}
function pickDir(d){if(!tell||tell.ph==='go')return;Object.assign(tell,{ph:'num',d,k:0,n:0,c:0,shut:tell.ph==='end'?1:0,from:tell.n});say('')}
function pickNum(n){if(!tell||tell.ph!=='num')return;Object.assign(tell,{ph:'go',n,c:1,k:0,shut:0});say('')}
function tellDraw(){const t=tell,sm=k=>ease(Math.min(1,k));let p=Q.pose(1,0);if(t.ph==='go')p=Q.pose(t.c,t.c===t.n?sm(t.k*2):Math.sin(Math.min(1,t.k)*Math.PI));else if(t.ph==='end')p=Q.pose(t.n,1);else if(t.shut>0)p=Q.pose(t.from,sm(t.shut));
  t.spots=toy(p,LOOK,unit(),cw/2,ch/2,{ink:1,pick:t.d,hit:t.ph==='end'?Q.slot(t.d,t.n):null})}
const tellSay=()=>{const t=tell;return t.ph==='dir'?Q.SETS[saved.set||0].hint+'，再選一個方向':t.ph==='num'?Q.NAME[t.d]+'，要開合幾下？':t.ph==='go'?Q.NAME[t.d]+' '+t.n+' 下：數到 '+t.c:Q.NAME[t.d]+' '+t.n+' 下：'+words()[Q.slot(t.d,t.n)]};
function tellTick(dt){const t=tell;if(t.shut>0)t.shut=Math.max(0,t.shut-dt*3);if(t.ph!=='go')return;t.k+=dt*1.9;if(t.k<1)return;if(t.c<t.n){t.c++;t.k=0}else{t.ph='end';saved.told=1;keep();if(HG())HG().event('fold_tell',{option:'fortune',result:'complete'})}}
const inside=(p,q)=>{let c=false;for(let j=0,l=q.length-1;j<q.length;l=j++)if((q[j][1]>p[1])!==(q[l][1]>p[1])&&p[0]<(q[l][0]-q[j][0])*(p[1]-q[j][1])/(q[l][1]-q[j][1])+q[j][0])c=!c;return c};

function layersFor(a,P){const L=F.crease(a.C,P);return L?F.fold(st,L,a.who,a.tag):st}
function playDraw(){if(tell)return tellDraw();if(field)return yard();const a=act();
  if(a.type==='pop'){aim(fit(null,BEFORE[i]));return pop(open3)}
  if(a.type==='wings'){aim(fit(null,BEFORE[i]));clouds(ease(open3*2));return plane(open3)}
  aim(groupFit(a));
  if(anim&&anim.flip)return flipped(st,ease(anim.k));
  if(a.type==='flip')return world(()=>paper(st));
  const T=targets(),d=drag||(anim&&anim.a?{a:anim.a,P:anim.P}:null);
  const body=lens=>{if(a.type==='open'){const b=ACTS[i-1],L=F.crease(b.C,anim?mix(b.T,b.C,ease(anim.k)):b.T);paper(L?F.fold(SHEET,L):SHEET);return}
    paper(d?layersFor(d.a,d.P):st,a,d?d.a:T[0]);
    if(d){target(d.a,d.near);if(!lens)handle(d.P)}else{g.save();outline(st);g.clip();for(const q of T.slice(1))dash(F.crease(q.C,q.T));g.restore();for(const q of T){target(q);arrow(q.C,q.T);handle(q.C,true)}}
    if(press)pressed(st,press.a,press.k)};
  world(()=>{body();if(ghost>0&&!d&&!press){const q=T[0],e=ease(lin(1-ghost%1,.05,.8)),P=F.limit(q,mix(q.C,q.T,e));g.globalAlpha=.55;if(e)paper(layersFor(q,P).filter(l=>l.moved),null);g.globalAlpha=1;handle(P)}});
  /* 手指會遮住紙角，旁邊放一個放大圈 */
  if(drag&&drag.touch){const p=scr(drag.P),R=52,X=p[0]<cw/2?cw-R-10:R+10,Y=R+10;g.save();g.beginPath();g.arc(X,Y,R,0,7);g.fillStyle='#4fb3e6';g.fill();g.clip();g.translate(X,Y);g.scale(1.7,1.7);g.translate(-p[0],-p[1]);world(()=>body(true));g.restore();
    g.beginPath();g.arc(X,Y,R,0,7);g.lineWidth=4;g.strokeStyle=drag.near?RED:'#fff';g.stroke();g.fillStyle=RED;g.beginPath();g.arc(X,Y,5,0,7);g.fill()}}

const say=(s,c)=>{msg=s;cls=c||''};
/* 丟飛機 */
const goalFor=()=>{const l=[9,11,8,12,10,7,13],n=(field?field.hit:0)%l.length;return l[n]};
function toField(){field={ph:'hold',st:null,hx:0,hy:0,cx:0,cy:0,trail:[],n:0,hit:0,goal:9};say('按住飛機，往右快速一滑，把它丟出去','good')}
function ready(){Object.assign(field,{ph:'hold',st:null,hx:0,hy:0,cx:0,cy:0,trail:[],grip:false,goal:goalFor()})}
function launch(v,a){const f=field,h=Math.max(.8,Math.min(2.2,T.HAND-f.hy/PX()));f.cx=-f.hx/PX();f.hx=f.hy=0;f.st=T.start(v,a,h);f.ph='fly';f.grip=false;f.v0=v;f.a0=a;f.n++;say('飛出去了！')}
function landed(){const f=field,s=f.st,d=Math.max(0,Math.round(s.x*10)/10),best=d>(saved.best||0),hit=Math.abs(s.x-f.goal)<=1;f.ph='land';s.h=.1;if(best){saved.best=d;keep()}
  const tip=f.a0>.7?'丟太陡會先往上再掉下來，試著平一點':s.turn>1.57?'太大力，翻了一圈！小力一點會更遠':f.v0<3.2?'再用力一點，會飛得更遠':s.x<f.goal?'還差 '+(f.goal-s.x).toFixed(1)+' 公尺，再加點力':'超過目標了，力道收一點';
  if(hit)f.hit++;say('飛了 '+d.toFixed(1)+' 公尺'+(hit?'，停在目標圈裡！':best&&f.n>1?'，新紀錄！':'。')+(hit?'下一個目標 '+goalFor()+' 公尺':best&&f.n>1?'目標在 '+f.goal+' 公尺':tip),hit||best?'good':'');if(HG())HG().event('fold_throw',{option:'plane',score:d,result:hit?'complete':'fail'})}
const HINT={short:'還差一點，角要碰到圓圈',over:'超過了，往回一點',side:'偏一邊了，對準圓圈再放開'};
function save(){hist.push({i,done:done.slice(),st})}
function finish(a){if(!round&&HG()){round=true;HG().roundStart({option:work,level:'l01'})}save();st=F.apply(st,a);done.push(a.id);press={a,k:0};fails=0;ghost=0;while(ACTS[i]&&done.includes(ACTS[i].id))i++;
  if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(12)}catch(e){}
  if(act().type==='open'){say(act().cap,'good');anim={k:-.5,sp:1.1,end(){st=SHEET;done.push(act().id);i++;say('');}}}
  else if(LAST(act())){const tw=act().type==='pop';say(act().cap,'good');open3=0;anim={k:tw?-.15:-.3,sp:tw?.24:.55,step(k){open3=Math.max(0,k)},end(){open3=1;say(tw?'摺好了！來玩吧':'摺好了！拿去丟丟看','good');saved[work]=1;keep();if(round&&HG()){const n=ACTS.filter(b=>b.type==='fold').length;HG().roundEnd({result:'complete',item_count:n,correct_count:n-missed.size})}round=false;anim={k:0,sp:.8,end:tw?toTell:toField}}}}
  else say('')}
function move(a,from,ok){anim={a,k:0,sp:ok?5:4,P:from,step(k){this.P=ok?mix(from,a.T,ease(k)):mix(from,a.C,ease(k))},end(){if(ok)finish(a)}}}
function help(){if(anim)return;const a=act();if(!a||LAST(a))return;if(a.type==='flip')return turn();const q=targets()[0];helped.add(q.step);missed.add(q.id);ghost=0;anim={a:q,k:0,sp:.9,P:q.C,step(k){this.P=F.limit(q,mix(q.C,q.T,ease(k)))},end(){finish(q)}}}
function turn(){if(anim||act().type!=='flip')return;anim={flip:1,k:0,sp:1.5,end(){save();st=F.flip(st);done.push(act().id);i++;say('')}}}
function reset(){tell=null;i=0;done=[];st=SHEET;hist=[];drag=anim=press=null;fails=0;ghost=0;helped.clear();missed.clear();open3=0;field=null;if(round&&HG())HG().roundEnd({result:'quit'});round=false;say('')}
function undo(){if(anim)return;if((field||tell)&&!hist.length)return reset();field=tell=null;const h=hist.pop();if(!h)return;({i,done,st}=h);open3=0;press=null;ghost=0;fails=0;say('')}

const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const grab=p=>{if(mode!=='play'||anim||field||tell)return null;return targets().map(a=>({a,d:dist(scr(a.C),p)})).filter(q=>q.d<40).sort((a,b)=>a.d-b.d)[0]||null};
const flying=()=>mode==='play'&&!!field&&field.ph!=='fly';
/* 只有按到紅點（或準備丟飛機）才鎖住捲動 */
cv.addEventListener('touchstart',e=>{const q=e.changedTouches[0];if(grab(pos(q))||flying())e.preventDefault()},{passive:false});
let down=null;
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;const p=pos(e),h=grab(p);down={p,t:performance.now(),id:e.pointerId};if(flying()){if(field.ph==='land')ready();field.grip=true;field.sam=[[performance.now(),...p]];cv.setPointerCapture(e.pointerId);return}if(!h)return;
  ghost=0;const c=scr(h.a.C);drag={a:h.a,P:h.a.C,off:[c[0]-p[0],c[1]-p[1]],touch:e.pointerType==='touch',near:false};say('');cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(field&&field.grip&&down&&e.pointerId===down.id){const p=pos(e);field.sam.push([performance.now(),...p]);if(field.sam.length>24)field.sam.shift();field.hx=Math.max(-cw*.14,Math.min(cw*.5,p[0]-down.p[0]));field.hy=Math.max(-ch*.3,Math.min(ch*.18,p[1]-down.p[1]));return}if(!drag||!down||e.pointerId!==down.id)return;const p=pos(e);let P=F.limit(drag.a,inv([p[0]+drag.off[0],p[1]+drag.off[1]]));
  const tol=Math.max(F.TOL,20/cam.k);drag.near=dist(P,drag.a.T)<=tol;drag.raw=P;drag.P=drag.near?mix(P,drag.a.T,.75):P});
function up(e){if(!down||e.pointerId!==down.id)return;const p=pos(e),v=[p[0]-down.p[0],p[1]-down.p[1]],dt=(performance.now()-down.t)/1000;down=null;
  if(drag){const d=drag;drag=null;if(e.type==='pointercancel')return move(d.a,d.P,false);const tol=Math.max(F.TOL,20/cam.k),r=d.raw||d.P;
    if(dist(d.a.C,r)*cam.k<12){say('按住紅點不放，拖到圓圈','bad');return move(d.a,d.P,false)}
    const j=F.judge(d.a,r,tol);if(j==='ok')return move(d.a,d.P,true);
    fails++;missed.add(d.a.id);say(fails>=3?'沒關係，可以按下面的「幫我摺這一步」':HINT[j],'bad');if(fails===2){ghost=2;helped.add(d.a.step)}return move(d.a,d.P,false)}
  if(e.type==='pointercancel'){if(field)Object.assign(field,{grip:false,hx:0,hy:0});return}const l=Math.hypot(...v);
  if(tell){if(l<10){const h=tell.spots.filter(q=>inside(p,q.q)).pop();if(h&&tell.ph!=='go')pickDir(h.d)}return}
  if(field){if(!field.grip)return;field.grip=false;const S=field.sam,z=S[S.length-1],o=S.find(q=>z[0]-q[0]<=110)||S[0],ms=Math.max(16,z[0]-o[0]),sp=Math.hypot(z[1]-o[1],z[2]-o[2])/ms*1000,back=()=>{field.hx=field.hy=0};
    if(performance.now()-z[0]>140||sp<250||l<24){back();return say('要快速滑一下再放開，像丟真的紙飛機','bad')}if(z[1]-o[1]<=0){back();return say('往右邊丟','bad')}
    return launch(T.power(sp),Math.max(-.5,Math.min(1.3,Math.atan2(-(z[2]-o[2]),Math.max(1,z[1]-o[1])))))}
  if(mode==='play'&&l<10&&!anim){if(act().type==='flip')return turn();if(targets().length)say('先按住紅色圓點，再拖到圓圈','bad')}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

$('dots').innerHTML='<li></li>'.repeat(6);
function setMode(m){mode=m;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('rPlay').hidden=m!=='play';if(m!=='play'){$('rTell').hidden=true;cv.className=''}$('rWatch').hidden=m!=='watch';$('rReal').hidden=m!=='real';if(m==='watch'){t=0;on=true}if(m==='real'){ri=0;rt=0}drag=null;cam=fit(ACTS[0],SHEET)}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('help').onclick=help;$('turn').onclick=turn;$('undo').onclick=undo;$('skip').onclick=()=>{if(!anim)work==='fortune'?toTell():toField()};$('throw').onclick=()=>{if(!field||field.ph==='fly')return;if(field.ph==='land')ready();launch(3.5+Math.random()*4,Math.random()*.4)};$('again').onclick=reset;
$('pp').onclick=()=>{if(t>=SUM)t=0;on=!on};$('slow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};$('bar').oninput=e=>{on=false;t=e.target.value/1000*SUM};
$('prev').onclick=()=>{ri=Math.max(0,ri-1);rt=0};$('rep').onclick=()=>{rt=0};$('next').onclick=()=>{if(ri<ACTS.length-1){ri++;rt=0}};
/* 換作品：網址跟著變，分享出去就是那一款 */
function setWork(id,first){if(!first){if(round)reset();load(id);reset();const q=new URLSearchParams(location.search);id==='plane'?q.delete('work'):q.set('work',id);const t=q.toString();try{history.replaceState(null,'',location.pathname+(t?'?'+t:''))}catch(e){}setMode('play')}
  document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===id));cv.setAttribute('aria-label',(id==='plane'?'紙飛機':'東南西北')+'摺法。不方便拖曳時，可以按下面的「幫我摺這一步」')}
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(b.dataset.w!==work)setWork(b.dataset.w)});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{setWork(b.dataset.go);$('game').scrollIntoView({behavior:calm?'auto':'smooth'})});
$('dirs').innerHTML=Q.NAME.map((n,d)=>'<button type="button" data-d="'+d+'">'+n+'</button>').join('');$('nums').innerHTML=Array.from({length:10},(_,n)=>'<button type="button" data-n="'+(n+1)+'" aria-label="'+(n+1)+' 下">'+(n+1)+'</button>').join('');
$('dirs').onclick=e=>{const d=e.target.dataset.d;if(d!=null)pickDir(+d)};$('nums').onclick=e=>{const n=e.target.dataset.n;if(n)pickNum(+n)};$('more').onclick=()=>{const n=tell.n;Object.assign(tell,{ph:'dir',d:null,shut:1,from:n})};$('refold').onclick=reset;
/* 改句子：空白就用原本那一句 */
function fields(){const w=words(),b=Q.SETS[saved.set||0].words;$('sets').innerHTML=Q.SETS.map((s,j)=>'<button type="button" data-s="'+j+'" aria-pressed="'+(j===(saved.set||0))+'">'+s.name+'</button>').join('');
  $('words').innerHTML=b.map((_,j)=>'<label>'+Q.NAME[j>>1]+(j%2?'，雙數':'，單數')+'<input maxlength="8" data-j="'+j+'"></label>').join('');[...$('words').querySelectorAll('input')].forEach((e,j)=>{e.value=w[j];e.placeholder=b[j]})}
$('sets').onclick=e=>{const j=e.target.dataset.s;if(j==null)return;saved.set=+j;keep();fields()};
$('words').oninput=e=>{const j=e.target.dataset.j;if(j==null)return;const own=[],b=Q.SETS[saved.set||0].words;[...$('words').querySelectorAll('input')].forEach((x,n)=>{const v=x.value.trim();own[n]=v&&v!==b[n]?v:''});saved.words={...saved.words,[saved.set||0]:own};keep()};
$('edit').addEventListener('toggle',()=>{if($('edit').open)fields()});
const set=(e,k,v)=>{if(e[k]!==v)e[k]=v};
function ui(n,text,c,all){const s=ACTS[n].step;set($('cap'),'textContent',text);set($('cap'),'className',c||'');[...$('dots').children].forEach((d,j)=>set(d,'className',all||j<s?'done':j===s?'on':''))}
const locate=()=>{let r=t;for(let n=0;n<ACTS.length;n++){if(r<DUR[n]||n===ACTS.length-1)return[n,Math.min(1,r/DUR[n])];r-=DUR[n]}};
function tick(dt){now+=dt;
  if(mode==='play'){set(cv,'className',tell?'short':'');if(anim){anim.k+=dt*anim.sp;const k=Math.min(1,anim.k);if(anim.step)anim.step(Math.max(0,k));if(anim.k>=1){const a=anim;anim=null;a.end&&a.end()}}
    if(press){press.k+=dt*2.2;if(press.k>=1)press=null}if(ghost>0&&!anim)ghost=Math.max(0,ghost-dt*.6);
    if(tell)tellTick(dt);
    if(field){const f=field,q=f.st;if(f.ph==='fly'){let on=true;for(let j=0;j<8&&on;j++)on=T.step(q,dt/8);const e=f.trail[f.trail.length-1];if(!e||Math.hypot(q.x-e[0],q.h-e[1])>.12)f.trail.push([q.x,q.h]);if(!on)landed()}
      if(q){const e=1-Math.pow(.001,dt);f.cx+=(Math.max(0,q.x-.25)-f.cx)*e;f.cy+=(Math.max(0,q.h-2.9)-f.cy)*e}}
    const a=act(),left=targets().length,size=a.group?ACTS.filter(b=>b.group===a.group).length:0,end=!!field||!!tell;
    ui(i,tell?tellSay():msg||(left&&left<size?(size===2?'很好，換另一邊':'很好，還有 '+left+' 個角'):a.cap),tell?(tell.ph==='end'?'good big':''):cls,end||(LAST(a)&&open3===1));
    const on=(id,v)=>set($(id),'hidden',!v);on('turn',a.type==='flip'&&!end);on('help',!end&&a.type!=='flip'&&!LAST(a));on('undo',!end&&hist.length);on('throw',field);$('throw').disabled=!field||field.ph==='fly';on('again',!tell);
    on('skip',!end&&!i&&(work==='fortune'||saved.plane));set($('skip'),'textContent',work==='fortune'?'直接玩':'直接丟飛機');$('undo').disabled=!hist.length;
    on('rTell',tell);if(tell){on('dirs',tell.ph!=='num'&&tell.ph!=='go'&&tell.ph!=='end');on('nums',tell.ph==='num'||tell.ph==='go');on('more',tell.ph==='end');$('nums').className='nums'+(tell.ph==='go'?' wait':'')}}
  else if(mode==='watch'){if(on){t+=dt*(slow?.4:1);if(t>=SUM){t=SUM;on=false}}const[n]=locate();ui(n,ACTS[n].cap,'',t>=SUM);set($('pp'),'textContent',on?'暫停':t>=SUM?'再看一次':'播放');$('bar').value=t/SUM*1000}
  else{rt=Math.min(1,rt+dt/DUR[ri]*.75);ui(ri,ACTS[ri].cap,'',ri===ACTS.length-1&&rt===1);$('prev').disabled=!ri;$('next').disabled=ri===ACTS.length-1}}
function draw(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);if(mode==='play')playDraw();else if(mode==='watch')demo(...locate());else demo(ri,rt)}
/* 文字步驟旁邊的小圖：用同一份動畫畫，不會和教學不一致 */
function thumbs(){const old=[g,cw,ch,dpr,cam,now],me=work;still=true;document.querySelectorAll('[data-th]').forEach(c=>{const r=c.getBoundingClientRect();if(!r.width)return;const[id,n,k]=c.dataset.th.split(',').map((v,j)=>j?+v:v);load(id);dpr=Math.min(2,devicePixelRatio||1);cw=r.width;ch=r.height;c.width=cw*dpr;c.height=ch*dpr;g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);demo(n,k)});still=false;load(me);[g,cw,ch,dpr,cam,now]=old}
document.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>{const ft=work==='fortune',u='https://games.knittinghiyori.com/origami-game/?'+(ft?'work=fortune&':'')+'ref=share',t=ft?'東南西北，你要幾下？摺一個來玩':saved.best?'我摺的紙飛機飛了 '+saved.best.toFixed(1)+' 公尺，換你摺一架丟丟看':'一步一步摺紙飛機，摺好還能丟出去',m=b.dataset.share;if(HG())HG().share(m,!ft&&saved.best?'result':'game');
  if(m==='copy_link'){(navigator.clipboard?navigator.clipboard.writeText(t+' '+u):Promise.reject()).then(()=>{b.textContent='已複製'},()=>{b.textContent='複製失敗，請複製網址列'});setTimeout(()=>{b.textContent='複製連結'},2500)}else window.open(m==='line'?'https://line.me/R/msg/text/?'+encodeURIComponent(t+' '+u):'https://www.threads.net/intent/post?text='+encodeURIComponent(t+' '+u),'_blank','noopener')});
$('game').addEventListener('pointerdown',()=>{if(HG())HG().start(ask.get('ref')==='share'?'shared':saved.plane||saved.fortune||saved.told?'saved':'direct')},true);
setWork(work,true);size();cam=fit(ACTS[0],SHEET);thumbs();addEventListener('resize',thumbs);new ResizeObserver(()=>{size();draw()}).observe(cv);
let last=performance.now();(function loop(ts){tick(Math.min(.05,Math.max(0,(ts-last)/1000)));last=ts;draw();requestAnimationFrame(loop)})(last);
window.__og={get s(){return{i,work,tell,id:act().id,done,fails,anim:!!anim,open3,msg,mode,cam,ghost,field,saved,missed:[...missed]}},scr,targets,inv,tick:(n)=>{for(let j=0;j<n;j++)tick(.05);for(let j=0;j<40;j++)draw()},setWork,toTell,pickDir,pickNum,seek(x){on=false;t=x*SUM;for(let j=0;j<60;j++)draw()},get SUM(){return SUM}};
}
