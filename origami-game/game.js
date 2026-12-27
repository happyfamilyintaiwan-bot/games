{
const F=window.PaperFold,{ACTS,M,W,H,mix,dist}=F,$=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d');
const INK='#10324a',RED='#e2391f',YEL='#ffd23f',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t),lin=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),PANELS=F.panels();
/* 照順序摺時，每一步之前的樣子 */
const BEFORE=[];{let s=F.SHEET;for(const a of ACTS){BEFORE.push(s);s=F.apply(s,a)}BEFORE.push(s)}
let cw=0,ch=0,dpr=1,cam={x:M,y:H/2,k:1},mode='play',now=0;
/* 換你摺 */
let i=0,done=[],st=F.SHEET,hist=[],drag=null,anim=null,fails=0,helped=new Set(),ghost=0,flights=0,fly=null,open3=0,press=null,msg='',cls='';
/* 看動畫、拿真紙摺 */
const DUR=ACTS.map(a=>({fold:2.6,open:1.3,flip:1.2,wings:2.8})[a.type]),SUM=DUR.reduce((a,b)=>a+b,0);
let t=0,on=true,slow=false,ri=0,rt=0;

const act=()=>ACTS[i];
const targets=()=>{const a=act();if(!a||a.type!=='fold')return[];return a.group?ACTS.filter(b=>b.group===a.group&&!done.includes(b.id)):[a]};
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=cw*dpr;cv.height=ch*dpr}
function fit(a,s){const pts=[];for(const q of s)pts.push(...q.p);if(a){if(a.C)pts.push(a.C,a.T);for(const q of F.apply(s,a))pts.push(...q.p)}
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  return{x:(x0+x1)/2,y:(y0+y1)/2,k:Math.min((cw-56)/(x1-x0),(ch-52)/(y1-y0))}}
function aim(c,fast){const r=fast?1:.14;cam={x:cam.x+(c.x-cam.x)*r,y:cam.y+(c.y-cam.y)*r,k:cam.k+(c.k-cam.k)*r}}
const scr=p=>[cw/2+(p[0]-cam.x)*cam.k,ch/2+(p[1]-cam.y)*cam.k],inv=p=>[(p[0]-cw/2)/cam.k+cam.x,(p[1]-ch/2)/cam.k+cam.y];
const path=ps=>{g.beginPath();ps.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath()};
const line=(a,b)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
/* 整疊紙的外形；翻過面的紙繞的方向相反，要先轉成同一個方向，不然重疊處會被挖空 */
const outline=ls=>{g.beginPath();for(const q of ls){let s=0;q.p.forEach((a,j)=>{const b=q.p[(j+1)%q.p.length];s+=a[0]*b[1]-b[0]*a[1]});(s<0?q.p.slice().reverse():q.p).forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath()}};
const u=()=>1/cam.k; // 1 個螢幕像素＝幾 mm

function paper(ls,a,guide){ls.forEach((q,j)=>{g.save();if(q.moved||!j){g.shadowColor='rgba(8,38,60,.32)';g.shadowBlur=7*dpr;g.shadowOffsetY=2*dpr}
    path(q.p);g.fillStyle=q.f?YEL:'#fff';g.fill();g.restore();g.lineWidth=1.3*u();g.strokeStyle=INK;g.lineJoin='round';g.stroke();
    if(!j&&a&&!a.noCrease&&ACTS.indexOf(a)>1){g.save();path(q.p);g.clip();g.strokeStyle='#8aa3b3';g.lineWidth=1.3*u();line([M,0],[M,H]);g.restore()}});
  if(guide){const L=F.crease(guide.C,guide.T);g.save();outline(ls.filter(q=>guide.who==null||q.h===guide.who));g.clip();dash(L);g.restore()}}
function dash(L,solid){const c=[L.u[0]*L.c,L.u[1]*L.c],d=[-L.u[1]*600,L.u[0]*600];g.strokeStyle=RED;g.lineWidth=(solid?4:2)*u();g.setLineDash(solid?[]:[8*u(),6*u()]);line([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]]);g.setLineDash([])}
function target(a,near){g.lineWidth=3*u();g.strokeStyle=RED;g.fillStyle=near?RED:'rgba(255,255,255,.85)';g.beginPath();g.arc(...a.T,(near?15:12)*u(),0,7);g.fill();g.stroke()}
function handle(p,pulse){const r=(13+(pulse&&!calm?2.5*Math.sin(now*5):0))*u();g.fillStyle='rgba(226,57,31,.25)';g.beginPath();g.arc(...p,r*1.7,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.arc(...p,r,0,7);g.fill();g.lineWidth=3*u();g.strokeStyle='#fff';g.stroke()}
function arrow(a,b){const l=dist(a,b)*cam.k;if(l<70)return;const p=mix(a,b,34/l),q=mix(a,b,1-24/l),v=Math.atan2(b[1]-a[1],b[0]-a[0]),s=11*u();g.strokeStyle=g.fillStyle=RED;g.lineWidth=3*u();line(p,q);g.beginPath();g.moveTo(...q);for(const e of[2.6,-2.6])g.lineTo(q[0]+Math.cos(v+e)*s,q[1]+Math.sin(v+e)*s);g.closePath();g.fill()}
function pressed(s,a,k){if(k<=0||k>=1)return;const L=F.crease(a.C,a.T);g.save();outline(s);g.clip();g.globalAlpha=Math.sin(k*Math.PI);dash(L,true);g.restore()}
function world(fn){g.save();g.translate(cw/2,ch/2);g.scale(cam.k,cam.k);g.translate(-cam.x,-cam.y);fn();g.restore()}
function flipped(s,k){const x=k<.5?Math.cos(k*Math.PI):-Math.cos(k*Math.PI);world(()=>{const m=cam.x;g.translate(m,0);g.scale(Math.max(.02,x),1);g.translate(-m,0);paper(k<.5?s:F.flip(s))})}

/* 立體飛機：k＝0 和攤平時一樣從側面看，k＝1 翅膀打開、從斜後方看 */
function plane(k,c){const om=Math.PI*(1-.03)-(Math.PI*.97-1.52)*ease(lin(k,.12,.85)),e=ease(lin(k,0,1)),ph=Math.PI/2-(Math.PI/2-.3)*e,th=.85*e,ro=.62*e,be=1.5,s0=cam.k*(1-e)+Math.min(cw/250,ch/290)*e,sc=s0*(c?c.s:1);
  const ox=(c?c.x:0)+cw/2,oy=(c?c.y:0)+ch/2,cx=(cam.x-M)*(1-e)+18*e,cy=cam.y*(1-e)+165*e;
  const pr=p=>{const r=p[0]*Math.cos(ph)+p[2]*Math.sin(ph),d=-p[0]*Math.sin(ph)+p[2]*Math.cos(ph),y=(p[1]-cy)*Math.cos(th)-d*Math.sin(th),z=(p[1]-cy)*Math.sin(th)+d*Math.cos(th),x=r-cx,a=ro+(c?c.r:0);return[ox+(x*Math.cos(a)-y*Math.sin(a))*sc,oy+(x*Math.sin(a)+y*Math.cos(a))*sc,z]};
  const P=PANELS.map(pn=>{const q=pn.ls.map(l=>({f:l.f,p:l.p.map(p=>pr(F.lift(p,pn,om,be)))}));const z=q[0].p.reduce((s,p)=>s+p[2],0)/q[0].p.length;
    const ar=(a)=>{let s=0;a.forEach((p,j)=>{const b=a[(j+1)%a.length];s+=p[0]*b[1]-b[0]*p[1]});return s};return{q,z,up:ar(q[0].p)*ar(pn.ls[0].p)>0}}).sort((a,b)=>a.z-b.z);
  g.lineJoin='round';for(const o of P)for(const l of(o.up?o.q:[o.q[0]])){path(l.p);g.fillStyle=(o.up?l.f:1-l.f)?YEL:'#fff';g.fill();g.lineWidth=1.3;g.strokeStyle=INK;g.stroke()}}
function clouds(a){g.save();g.globalAlpha=a;g.fillStyle='#fff';for(const[x,y,r]of[[.16,.2,20],[.8,.14,15],[.86,.78,24],[.12,.84,16]]){const X=((x*cw+now*5)%(cw+160))-60;const Y=y*ch;g.beginPath();for(const[a,b,c]of[[0,0,1],[1.2,-.4,1.25],[2.5,0,.95]]){g.moveTo(X+r*(a+c),Y+r*b);g.arc(X+r*a,Y+r*b,r*c,0,Math.PI*2)}g.rect(X,Y,r*2.5,r*.95);g.fill()}g.restore()}

/* 示範：第 n 個動作的進度 k（0–1） */
function demo(n,k){const a=ACTS[n],s=BEFORE[n];aim(fit(a.type==='wings'?null:a,s),false);
  if(a.type==='wings'){clouds(ease(k*2));return plane(Math.min(1,k*1.25))}
  if(a.type==='flip')return flipped(s,ease(lin(k,.15,.85)));
  world(()=>{if(a.type==='open'){const b=ACTS[0],e=ease(lin(k,.15,.8)),L=F.crease(b.C,mix(b.T,b.C,e));paper(L?F.fold(F.SHEET,L):F.SHEET,e>=1?ACTS[2]:null);return}
    const e=ease(lin(k,.16,.66)),P=F.limit(a,mix(a.C,a.T,e));paper(e?F.fold(s,F.crease(a.C,P),a.who,a.tag):s,a,k<.66?a:null);
    if(k<.7){target(a);if(!e)arrow(a.C,a.T);handle(P)}pressed(F.apply(s,a),a,lin(k,.68,.92))})}

function layersFor(a,P){const L=F.crease(a.C,P);return L?F.fold(st,L,a.who,a.tag):st}
function playDraw(){const a=act();
  if(!a||a.type==='wings'){aim(fit(null,BEFORE[10]));clouds(ease(open3*2));return plane(open3,fly&&fly.c)}
  aim(fit(a.group?{...a,C:[0,a.C[1]]}:a,st));
  if(anim&&anim.flip)return flipped(st,ease(anim.k));
  if(a.type==='flip')return world(()=>paper(st));
  const T=targets(),d=drag||(anim&&anim.a?{a:anim.a,P:anim.P}:null);
  const body=lens=>{if(a.type==='open'){const b=ACTS[0],L=F.crease(b.C,anim?mix(b.T,b.C,ease(anim.k)):b.T);paper(L?F.fold(F.SHEET,L):F.SHEET);return}
    paper(d?layersFor(d.a,d.P):st,a,d?d.a:T[0]);
    if(d){target(d.a,d.near);if(!lens)handle(d.P)}else{g.save();outline(st);g.clip();for(const q of T.slice(1))dash(F.crease(q.C,q.T));g.restore();for(const q of T){target(q);arrow(q.C,q.T);handle(q.C,true)}}
    if(press)pressed(st,press.a,press.k)};
  world(()=>{body();if(ghost>0&&!d&&!press){const q=T[0],e=ease(lin(1-ghost%1,.05,.8)),P=F.limit(q,mix(q.C,q.T,e));g.globalAlpha=.55;if(e)paper(layersFor(q,P).filter(l=>l.moved),null);g.globalAlpha=1;handle(P)}});
  /* 手指會遮住紙角，旁邊放一個放大圈 */
  if(drag&&drag.touch){const p=scr(drag.P),R=52,X=p[0]<cw/2?cw-R-10:R+10,Y=R+10;g.save();g.beginPath();g.arc(X,Y,R,0,7);g.fillStyle='#4fb3e6';g.fill();g.clip();g.translate(X,Y);g.scale(1.7,1.7);g.translate(-p[0],-p[1]);world(()=>body(true));g.restore();
    g.beginPath();g.arc(X,Y,R,0,7);g.lineWidth=4;g.strokeStyle=drag.near?RED:'#fff';g.stroke();g.fillStyle=RED;g.beginPath();g.arc(X,Y,5,0,7);g.fill()}}

const say=(s,c)=>{msg=s;cls=c||''};
const HINT={short:'還差一點，角要碰到圓圈',over:'超過了，往回一點',side:'偏一邊了，對準圓圈再放開'};
function save(){hist.push({i,done:done.slice(),st})}
function finish(a){save();st=F.apply(st,a);done.push(a.id);press={a,k:0};fails=0;ghost=0;while(ACTS[i]&&done.includes(ACTS[i].id))i++;
  if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(12)}catch(e){}
  if(act().type==='open'){say(act().cap,'good');anim={k:-.5,sp:1.1,end(){st=F.SHEET;done.push('open');i++;say('');}}}
  else if(act().type==='wings'){say(act().cap,'good');open3=0;anim={k:-.3,sp:.55,step(k){open3=Math.max(0,k)},end(){open3=1;say('完成！在畫面上往上滑，把飛機射出去','good')}}}
  else say('')}
function move(a,from,ok){anim={a,k:0,sp:ok?5:4,P:from,step(k){this.P=ok?mix(from,a.T,ease(k)):mix(from,a.C,ease(k))},end(){if(ok)finish(a)}}}
function help(){if(anim)return;const a=act();if(!a||a.type==='wings')return;if(a.type==='flip')return turn();const q=targets()[0];helped.add(q.step);ghost=0;anim={a:q,k:0,sp:.9,P:q.C,step(k){this.P=F.limit(q,mix(q.C,q.T,ease(k)))},end(){finish(q)}}}
function turn(){if(anim||act().type!=='flip')return;anim={flip:1,k:0,sp:1.5,end(){save();st=F.flip(st);done.push('flip');i++;say('')}}}
function reset(){i=0;done=[];st=F.SHEET;hist=[];drag=anim=press=fly=null;fails=0;ghost=0;helped.clear();open3=0;say('')}
function undo(){if(anim||fly)return;const h=hist.pop();if(!h)return;({i,done,st}=h);if(done.length===1&&done[0]==='half'){reset()}open3=0;press=null;ghost=0;fails=0;say('')}

const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const grab=p=>{if(mode!=='play'||anim||fly)return null;return targets().map(a=>({a,d:dist(scr(a.C),p)})).filter(q=>q.d<40).sort((a,b)=>a.d-b.d)[0]||null};
const flying=()=>mode==='play'&&act()&&act().type==='wings'&&open3===1&&!fly;
/* 只有按到紅點（或準備射飛機）才鎖住捲動 */
cv.addEventListener('touchstart',e=>{const q=e.changedTouches[0];if(grab(pos(q))||flying())e.preventDefault()},{passive:false});
let down=null;
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;const p=pos(e),h=grab(p);down={p,t:performance.now(),id:e.pointerId};if(!h)return;
  ghost=0;const c=scr(h.a.C);drag={a:h.a,P:h.a.C,off:[c[0]-p[0],c[1]-p[1]],touch:e.pointerType==='touch',near:false};say('');cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||!down||e.pointerId!==down.id)return;const p=pos(e);let P=F.limit(drag.a,inv([p[0]+drag.off[0],p[1]+drag.off[1]]));
  const tol=Math.max(F.TOL,20/cam.k);drag.near=dist(P,drag.a.T)<=tol;drag.raw=P;drag.P=drag.near?mix(P,drag.a.T,.75):P});
function up(e){if(!down||e.pointerId!==down.id)return;const p=pos(e),v=[p[0]-down.p[0],p[1]-down.p[1]],dt=(performance.now()-down.t)/1000;down=null;
  if(drag){const d=drag;drag=null;if(e.type==='pointercancel')return move(d.a,d.P,false);const tol=Math.max(F.TOL,20/cam.k),r=d.raw||d.P;
    if(dist(d.a.C,r)*cam.k<12){say('按住紅點不放，拖到圓圈','bad');return move(d.a,d.P,false)}
    const j=F.judge(d.a,r,tol);if(j==='ok')return move(d.a,d.P,true);
    fails++;say(fails>=3?'沒關係，可以按下面的「幫我摺這一步」':HINT[j],'bad');if(fails===2){ghost=2;helped.add(d.a.step)}return move(d.a,d.P,false)}
  if(e.type==='pointercancel')return;const l=Math.hypot(...v);
  if(flying()){if(l<30)return say('手指按住，往上滑快一點','bad');const sp=Math.min(1.6,Math.max(.6,l/Math.max(.08,dt)/900));fly={k:0,sp:.62,v:[v[0]/l,Math.min(-.35,v[1]/l)],p:sp,c:{x:0,y:0,s:1,r:0}};flights++;return}
  if(mode==='play'&&l<10&&!anim){if(act().type==='flip')return turn();if(targets().length)say('先按住紅色圓點，再拖到圓圈','bad')}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

$('dots').innerHTML=F.STEPS.map(()=>'<li></li>').join('');
function setMode(m){mode=m;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('rPlay').hidden=m!=='play';$('rWatch').hidden=m!=='watch';$('rReal').hidden=m!=='real';if(m==='watch'){t=0;on=true}if(m==='real'){ri=0;rt=0}drag=null;cam=fit(ACTS[0],F.SHEET)}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('help').onclick=help;$('turn').onclick=turn;$('undo').onclick=undo;$('again').onclick=reset;
$('pp').onclick=()=>{if(t>=SUM)t=0;on=!on};$('slow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};$('bar').oninput=e=>{on=false;t=e.target.value/1000*SUM};
$('prev').onclick=()=>{ri=Math.max(0,ri-1);rt=0};$('rep').onclick=()=>{rt=0};$('next').onclick=()=>{if(ri<ACTS.length-1){ri++;rt=0}};
const set=(e,k,v)=>{if(e[k]!==v)e[k]=v};
function ui(n,text,c,all){const s=ACTS[n].step;set($('cap'),'textContent',text);set($('cap'),'className',c||'');[...$('dots').children].forEach((d,j)=>set(d,'className',all||j<s?'done':j===s?'on':''))}
const locate=()=>{let r=t;for(let n=0;n<ACTS.length;n++){if(r<DUR[n]||n===ACTS.length-1)return[n,Math.min(1,r/DUR[n])];r-=DUR[n]}};
function tick(dt){now+=dt;
  if(mode==='play'){if(anim){anim.k+=dt*anim.sp;const k=Math.min(1,anim.k);if(anim.step)anim.step(Math.max(0,k));if(anim.k>=1){const a=anim;anim=null;a.end&&a.end()}}
    if(press){press.k+=dt*2.2;if(press.k>=1)press=null}if(ghost>0&&!anim)ghost=Math.max(0,ghost-dt*.6);
    if(fly){fly.k+=dt*fly.sp;const k=fly.k,d=k*Math.max(cw,ch)*1.5*fly.p;fly.c={x:fly.v[0]*d,y:fly.v[1]*d+Math.sin(k*9)*12*k,s:Math.max(.12,1-k*.8),r:Math.atan2(fly.v[0],-fly.v[1])*.7*Math.min(1,k*4)+Math.sin(k*8)*.08};if(k>=1){fly=null;const n=F.STEPS.length-1-helped.size;say('飛了 '+flights+' 次！'+(n===5?'每一步都自己摺好，':'')+'再滑一次可以再射','good')}}
    const a=act();ui(i,msg||(a.group&&targets().length===1?'很好，換另一邊':a.cap),cls,a.type==='wings'&&open3===1);$('turn').hidden=a.type!=='flip';$('help').hidden=a.type==='flip'||a.type==='wings';$('undo').disabled=!hist.length}
  else if(mode==='watch'){if(on){t+=dt*(slow?.4:1);if(t>=SUM){t=SUM;on=false}}const[n]=locate();ui(n,ACTS[n].cap,'',t>=SUM);set($('pp'),'textContent',on?'暫停':t>=SUM?'再看一次':'播放');$('bar').value=t/SUM*1000}
  else{rt=Math.min(1,rt+dt/DUR[ri]*.75);ui(ri,ACTS[ri].cap,'',ri===ACTS.length-1&&rt===1);$('prev').disabled=!ri;$('next').disabled=ri===ACTS.length-1}}
function draw(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);if(mode==='play')playDraw();else if(mode==='watch')demo(...locate());else demo(ri,rt)}
size();cam=fit(ACTS[0],F.SHEET);new ResizeObserver(()=>{size();draw()}).observe(cv);
let last=performance.now();(function loop(ts){tick(Math.min(.05,Math.max(0,(ts-last)/1000)));last=ts;draw();requestAnimationFrame(loop)})(last);
window.__og={get s(){return{i,id:act().id,done,fails,anim:!!anim,open3,flights,msg,mode,cam,ghost,fly:!!fly}},scr,targets,inv,tick:(n)=>{for(let j=0;j<n;j++)tick(.05);for(let j=0;j<40;j++)draw()},seek(x){on=false;t=x*SUM;for(let j=0;j<60;j++)draw()},SUM,DUR};
}
