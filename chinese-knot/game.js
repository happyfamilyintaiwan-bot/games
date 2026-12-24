/* 看動畫、慢動作、換你拉線、拉緊。線怎麼畫在 /lib/hy-cord/cord.js，結的資料在 knots.js */
(()=>{const C=HyCord,$=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d'),BG='#fbf6ee';
 /* a 線一律紅、b 線一律金；吊飾是一條線打成的，兩段都紅 */
 const GOLD={edge:'#8a5a10',main:'#e0a32e',light:'#f6d183'},RED={edge:'#7d1812',main:'#c93a2e',light:'#ee8a7d'};
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,NUM={8:'八',12:'十二',16:'十六'},PAGE=window.KNOT_PAGE||{ids:['coin','link','charm']};
 let K,COL,R0,X0,END,N,stepEnd,TL,TT,charm,B3,list=[];
 const cont=k=>K.letters.indexOf(K.letters[k])<k; /* 這一段是接著前面同一條線走，不是新的線 */
 function load(id){K=KNOTS[id];charm=!!K.parts;COL=K.letters.map(l=>charm||l==='a'?RED:GOLD);R0=C.build(K.strands);X0=C.crossings(R0);END=R0.len;N=X0.length;B3=K.ball?HyCord3.wrap(K.strands,K.overs,K.w,K.ball):null;
 /* 每一步結束時線走到哪：最後一步和換線前，走到線尾 */
 if(charm)loadCharm();else{stepEnd=K.steps.map((s,i)=>{const n=s.gates,next=X0[n],l=X0[n-1].l2,e=R0.E[C.strandAt(R0,l)].l1;return!next||next.l2>e?e:(l+next.l2)/2});
 /* 看動畫的時間表：[秒, 線走到哪, 拉多緊]；吊飾是 [秒, b 走到哪, a 走到哪] */
  TL=[[0,.6,0]];let t=.5,h=.6;TL.push([t,h,0]);stepEnd.forEach(e=>{t+=(e-h)/3.6;TL.push([t,e,0]);t+=.7;TL.push([t,e,0]);h=e});t+=2.4;TL.push([t,END,1]);t+=1.8;TL.push([t,END,1])}
  TT=TL[TL.length-1][0]}
 const stepOf=h=>{for(let i=0;i<stepEnd.length;i++)if(h<stepEnd[i]-1e-6)return i;return K.steps.length-1};
 const at=t=>{for(let i=1;i<TL.length;i++)if(t<=TL[i][0]){const p=TL[i-1],q=TL[i],k=(t-p[0])/(q[0]-p[0]||1);return[p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k]}return TL[TL.length-1].slice(1)};
 /* 吊飾：每一段結束時，兩條線各走到哪。雙錢結那段先走 b 再走 a，和前面教的順序一樣 */
 let ends=[];
 function loadCharm(){const down=(k,y)=>{const e=R0.E[k];let l=e.l0;for(let i=e.i0;i<=e.i1;i++)if(R0.P[i][1]<=y)l=R0.L[i];return l};
  ends=K.parts.map(p=>[down(0,p[0]),down(1,p[0])]);TL=[[0,R0.E[0].l0+.1,R0.E[1].l0+.1]];let t=0,o=TL[0].slice(1);
  ends.forEach((e,i)=>{if(i===2){t+=2.6;TL.push([t,e[0],o[1]]);t+=2.6;TL.push([t,...e])}else{t+=1.2;TL.push([t,...e])}t+=i===4?2.4:1.3;TL.push([t,...e]);o=e})}
 const partOf=h=>{const i=ends.findIndex(e=>h[0]<e[0]-1e-6||h[1]<e[1]-1e-6);return i<0?ends.length:i};
 /* 拉緊後的雙聯結：小小一顆，中間看得到一圈斜的線 */
 function ball(g,V,y){const u=V.u,c=COL[0],X=V.x,Y=V.y+y*u;g.save();g.beginPath();g.ellipse(X,Y,.36*u,.27*u,0,0,7);g.fillStyle=c.main;g.fill();g.strokeStyle=c.edge;g.lineWidth=.05*u;g.stroke();g.clip();
  g.beginPath();g.moveTo(X-.4*u,Y+.1*u);g.quadraticCurveTo(X,Y-.02*u,X+.4*u,Y-.12*u);g.stroke();g.strokeStyle=c.light;g.lineWidth=.045*u;g.beginPath();g.moveTo(X-.2*u,Y-.1*u);g.lineTo(X+.12*u,Y-.15*u);g.moveTo(X-.12*u,Y+.15*u);g.lineTo(X+.2*u,Y+.07*u);g.stroke();g.restore()}
 function charmScene(c,g,h){const V=view(c,g);C.draw(g,V,R0,X0,{w:K.w,colors:COL,bg:BG,overs:K.overs,head:h});K.links.forEach((y,i)=>{if(partOf(h)>(i?3:1))ball(g,V,y)});return V}
 function view(c,g){const W=c.clientWidth,H=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);const s=K&&K.view||[5,8.1],u=Math.min(W/s[0],H/s[1]);return{u,x:W/2,y:H/2+(K&&K.view?0:.2*u),W,H}}
 const shape=q=>{if(!q)return[R0,X0];const R=C.build(C.mix(K.strands,K.tight,q));return[R,C.crossings(R)]};
 function knob(g,V,p,k){const x=V.x+p[0]*V.u,y=V.y+p[1]*V.u,r=Math.min(13,V.u*.36);g.fillStyle='#fff';g.strokeStyle=COL[k].edge;g.lineWidth=r*.23;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle=COL[k].edge;g.font='900 '+r*1.25+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(K.letters[k],x,y)}
 /* 收成圓球：後面的掛圈一開始淡淡的，慢慢變清楚 */
 function ballScene(V,g,q){const A=B3.at(q),hex=(c,t)=>'rgb('+[1,3,5].map(i=>{const a=parseInt(c.substr(i,2),16),b=parseInt(BG.substr(i,2),16);return Math.round(b+(a-b)*t)})+')',f=Math.min(1,q*3),pale=c=>({edge:hex(c.edge,f),main:hex(c.main,f),light:hex(c.light,f)});
  HyCord3.draw3(g,{x:V.x,y:V.y,u:V.u*(1+.35*q)},[...A.heads,...A.lines],{w:K.w,colors:[pale(COL[0]),pale(COL[1]),COL[0],COL[1]]});return V}
 function scene(c,g,head,q,o={}){const V=view(c,g);if(B3&&q>0)return ballScene(V,g,q);const [R,X]=shape(q),h=head>=END-1e-6?R.len:head,s=C.strandAt(R0,head);
  if(o.guide&&h<R.len){g.setLineDash([2,9]);C.stroke(g,V,C.piece(R,s,h,R.E[s].l1),'#b9a58b',.06);g.setLineDash([])}
  /* 還沒輪到的那段線，先露出一小段 */
  if(s<R.E.length-1&&h<R.len&&!cont(s+1)){const w=s+1,e=R.E[w].l0;C.rope(g,V,C.piece(R,w,e,e+.75),COL[w],K.w);knob(g,V,C.point(R,e+.75,w),w)}
  C.draw(g,V,R,X,{w:K.w,colors:COL,bg:BG,overs:o.overs||K.overs,head:h});
  if(o.gate!=null){const p=X[o.gate],r=(.42+.05*Math.sin(performance.now()/180))*V.u;g.strokeStyle='#2f7fb5';g.lineWidth=3;g.beginPath();g.arc(V.x+p.x*V.u,V.y+p.y*V.u,r,0,7);g.stroke()}
  const last=k=>!K.letters.some((l,j)=>j>k&&j<=s&&l===K.letters[k]);if(h>=R.len)R.E.forEach((e,k)=>last(k)&&knob(g,V,C.point(R,e.l1,k),k));else{for(let k=0;k<s;k++)if(last(k))knob(g,V,C.point(R,R.E[k].l1,k),k);knob(g,V,C.point(R,h,s),s)}
  return V}
 let mode='watch',on=!calm,t=0,V=null,P=null,knot='coin',capNow='';
 function cap(s,c=''){s=s.replace(/(從|遇到) 自己/,'$1自己');if(s+c===capNow)return;capNow=s+c;$('cap').textContent=s;$('cap').className='cap '+c}
 /* 換你拉線：move 拖線、gate 等玩家選、go 穿過去、bad 選錯退回、show 慢動作示範、pull 拉緊、done 完成 */
 const stop=k=>Math.max(k?X0[k-1].l2+.05:0,X0[k].l2-.42);
 /* GA4：一局＝自己拉線打完一個結；option＝coin／link，level＝l01 有提示、l02 不看提示。看動畫不算一局 */
 const HG=()=>window.hyGame,KEY='hy_knot_v1',SHARED=new URLSearchParams(location.search).get('ref')==='share';let open=false,done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(_){}
 const hadSave=Object.keys(done).length>0;addEventListener('pointerdown',begin,true);addEventListener('keydown',begin,true);
 function begin(e){if(e.target.closest&&e.target.closest('#game')&&HG())HG().start(SHARED?'shared':hadSave?'saved':'direct')}
 function roundOn(){if(open||mode!=='play'||P.ph==='done')return;open=true;if(HG())HG().roundStart({option:knot,level:P.hint?'l01':'l02'})}
 function quit(){if(open&&HG())HG().roundEnd({result:'quit'});open=false}
 function marks(){document.querySelectorAll('[data-knot]').forEach(b=>b.classList.toggle('ok',!!done[b.dataset.knot]))}
 function fresh(hint=true){quit();P={ph:'move',h:.6,k:0,errs:{},miss:0,q:0,overs:K.overs.slice(),hint,auto:false,flash:0};drag=null}
 const label=v=>v?'壓：從上面過':'挑：從下面過',other=k=>{const s=C.strandAt(R0,X0[k].l1);return K.letters[s]===K.letters[C.strandAt(R0,X0[k].l2)]?'自己':K.letters[s]+' 線'};
 function pick(v){roundOn();if(P.ph!=='gate')return P.ph==='move'&&cap('先把線拖到交叉口，再選壓或挑');
  P.v=v;if(v===K.overs[P.k]){P.ph='go';P.overs=K.overs.slice()}
  else{P.overs=K.overs.slice();P.overs[P.k]=v;P.ph='bad';P.w=0;if(!P.errs[P.k])P.miss++;P.errs[P.k]=(P.errs[P.k]||0)+1}}
 function finish(){P.ph='done';P.q=1;if(open&&HG())HG().roundEnd({result:'complete',item_count:N,correct_count:N-P.miss});open=false;done[knot]=1;try{localStorage.setItem(KEY,JSON.stringify(done))}catch(_){}marks();cap(P.miss?`打好了！這次有 ${P.miss} 個交叉重來。`:`打好了！${NUM[N]}個交叉一次都對。`,'good')}
 function play(dt){const s=C.strandAt(R0,P.h+1e-4),e=R0.E[s].l1;
  if(P.ph==='move'){const lim=P.k<N&&X0[P.k].l2<e?stop(P.k):e;
   if(P.auto)P.h=Math.min(lim,P.h+dt*4);
   if(P.h>=lim-1e-4){P.auto=false;drag=null;if(P.k<N&&X0[P.k].l2<e){P.ph='gate'}else if(s<R0.E.length-1){P.h=R0.E[s+1].l0+(cont(s+1)?.05:.6)}else P.ph='pull'}
   const st=stepOf(P.h);cap(P.flash>0?'沿著虛線拖，線頭會跟著你的手指走':P.hint?`第 ${st+1} 步：${K.steps[st].cap}`:`拖 ${K.letters[s]} 線往前走`);P.flash-=dt}
  else if(P.ph==='gate')cap(`遇到 ${other(P.k)}，要壓還是挑？`);
  else if(P.ph==='go'){const to=Math.min(e,X0[P.k].l2+.3,P.k+1<N&&X0[P.k+1].l2<e?Math.max(X0[P.k].l2+.05,stop(P.k+1)):e);P.h=Math.min(to,P.h+dt*2.6);cap('對了，'+label(P.v),'good');if(P.h>=to-1e-4){P.k++;P.ph='move';drag=null}}
  else if(P.ph==='bad'){P.w+=dt;const w=P.w,l=X0[P.k].l2,b=stop(P.k);P.h=w<.4?b+(l+.35-b)*w/.4:w<1.1?l+.35+.05*Math.sin(w*45):l+.35-(l+.35-b)*Math.min(1,(w-1.1)/.4);
   cap(`這裡要${K.overs[P.k]?'壓：從':'挑：從'} ${other(P.k)}${K.overs[P.k]?'上面':'下面'}過去`,'bad');
   if(w>2){P.overs=K.overs.slice();P.h=b;P.ph=P.errs[P.k]>=2?'show':'gate';P.w=0}}
  else if(P.ph==='show'){P.w+=dt;const b=stop(P.k),l=X0[P.k].l2+.45;P.h=b+(l-b)*Math.min(1,P.w/2);cap('看一次慢動作：'+label(K.overs[P.k]));if(P.w>2.8){P.h=b;P.ph='gate'}}
  else if(P.ph==='pull'){P.h=END;if(P.auto)P.q=Math.min(1,P.q+dt/1.8);cap('手指往下拉，慢慢拉緊');if(P.q>=1){P.auto=false;finish()}}}
 /* 拖線：不用按在線頭上，手指往哪移，線頭就跟著走，才不會被手指擋住 */
 let drag=null;cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;roundOn();drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointermove',e=>{if(mode!=='play'||!e.buttons&&e.pointerType==='mouse'||!V)return;if(!drag)drag={x:e.clientX,y:e.clientY,off:0};
  const dx=(e.clientX-drag.x)/V.u,dy=(e.clientY-drag.y)/V.u;
  if(P.ph==='pull'){P.q=Math.max(P.q,Math.min(1,P.q+Math.max(0,dy)/2.2));drag={x:e.clientX,y:e.clientY};return}
  if(P.ph!=='move'||Math.hypot(dx,dy)<.03)return;
  const s=C.strandAt(R0,P.h+1e-4),p=C.point(R0,P.h,s),v=[p[0]+dx,p[1]+dy],e1=R0.E[s].l1,lim=P.k<N&&X0[P.k].l2<e1?stop(P.k):e1;let best=P.h,bd=Math.hypot(dx,dy);
  for(let l=P.h;l<=Math.min(lim,P.h+1.2);l+=.03){const q=C.point(R0,l,s),d=Math.hypot(q[0]-v[0],q[1]-v[1]);if(d<bd){bd=d;best=l}}
  if(lim-best<.05)best=lim;
  if(best>P.h){P.h=best;const q=C.point(R0,best,s);
   /* 手指偏離一點沒關係，只留小小的差距 */const rx=v[0]-q[0],ry=v[1]-q[1],m=Math.min(1,.35/(Math.hypot(rx,ry)||1));drag={x:e.clientX-rx*m*V.u,y:e.clientY-ry*m*V.u,off:0}}
  else if(Math.hypot(dx,dy)>.6){P.flash=1.6;drag={x:e.clientX,y:e.clientY,off:0}}});
 function setMode(m){quit();mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));$('ctl').hidden=m==='play';$('play').hidden=m!=='play';cv.classList.toggle('play',m==='play');if(m==='play')fresh();else{on=!calm;t=0}dirty=true}
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pick(+b.dataset.pick));
 $('pp').onclick=()=>{if(!on&&t>=TT)t=0;on=!on;dirty=true};$('bar').oninput=()=>{t=$('bar').value*TT;on=false;dirty=true};
 $('walk').onclick=()=>{roundOn();if(P.ph==='move')P.auto=true};$('again').onclick=()=>fresh(P.ph!=='done');
 $('pull').onclick=()=>{if(P.ph==='pull')P.auto=true;else if(P.ph!=='done'){early=2.2}};
 let early=0,last=0,dirty=true,vis=true;new IntersectionObserver(a=>{vis=a[0].isIntersecting}).observe(cv);addEventListener('resize',()=>{dirty=true;stills();basics()});
 function tick(dt){if(mode==='play'){play(dt);if(early>0){early-=dt;cap(`還有 ${N-P.k} 個交叉沒穿，現在拉會散掉`,'bad')}
   V=scene(cv,g,P.h,P.q,{overs:P.overs,guide:P.hint&&P.ph!=='pull'&&P.ph!=='done',gate:P.ph==='gate'?P.k:null});$('pick').classList.toggle('on',P.ph==='gate');
   $('pick').hidden=P.ph==='pull'||P.ph==='done';$('walk').hidden=P.ph==='pull'||P.ph==='done';$('pull').hidden=P.ph==='done';$('next').hidden=P.ph!=='done';$('again').textContent=P.ph==='done'?'不看提示，再打一次':'重來';return}
  if(on)t+=dt*(mode==='slow'?.5:1);if(t>TT){t=on?0:TT}if(!on&&!dirty)return;dirty=false;const[h,q]=at(t);if(charm){V=charmScene(cv,g,[h,q]);const i=ends.findIndex((e,i)=>h<=e[0]+1e-6&&q<=e[1]+1e-6);cap(t>=TT-1.2?'完成！'+K.done:`第 ${i+1} 步：${K.parts[i][1]}`);$('bar').value=t/TT;$('pp').textContent=on?'暫停':'播放';return}V=scene(cv,g,h,q);const st=stepOf(h);cap(h>=END-1e-6?(q>=1?'完成！'+K.done:'拉緊：'+K.pull):`第 ${st+1} 步：${K.steps[st].cap}`);$('bar').value=t/TT;$('pp').textContent=on?'暫停':'播放'}
 function buildList(){$('steps').replaceChildren();list=(charm?K.parts.map((p,i)=>[ends[i],0,p[1]]):[...K.steps.map((s,i)=>[stepEnd[i],0,s.cap]),[END,1,'拉緊：'+K.pull]]).map(([h,q,c],i)=>{const li=document.createElement('li'),c2=document.createElement('canvas'),p=document.createElement('p');c2.setAttribute('role','img');c2.setAttribute('aria-label','第 '+(i+1)+' 步：'+c);p.textContent=`${i+1}. ${c}`;li.append(c2,p);$('steps').append(li);return[c2,h,q]})}
 function stills(){list.forEach(([c,h,q])=>(charm?charmScene:scene)(c,c.getContext('2d'),h,q))}
 /* 基本功：平常停在做好的樣子，點一下才播一次 */
 const bs=BASICS.map(b=>{const f=document.createElement('button'),c=document.createElement('canvas'),k=document.createElement('span'),n=document.createElement('b'),p=document.createElement('span'),R=C.build(b.strands),o={b,c,R,X:C.crossings(R),e:R.E[b.move],t:9,p};
  f.type='button';f.className='basic';c.setAttribute('aria-hidden','true');n.textContent=b.name;k.className='bcap';k.append(n,b.cap);p.className='bplay';p.textContent='▶ 點一下看';f.append(c,k,p);f.onclick=()=>{o.t=0;p.textContent='播放中'};$('blist').append(f);return o});
 const BT=2.4;
 function basic({b,c,R,X,e,t}){const g=c.getContext('2d'),V=view(c,g);V.u=Math.min(V.W/(b.to?4.6:3.5),V.H/3.2);V.y=V.H/2-(b.cy||0)*V.u;const q=Math.min(1,t/BT);
  if(b.to){const R=C.build(C.mix(b.strands,b.to,q));C.draw(g,V,R,C.crossings(R),{w:.23,colors:[GOLD,RED],bg:BG,overs:b.overs});return}
  C.draw(g,V,R,X,{w:.24,colors:[b.move?GOLD:RED,RED],bg:BG,overs:b.overs,head:e.l0+.15+(e.l1-e.l0-.15)*q})}
 function basics(){bs.forEach(basic)}
 function basicsTick(dt){bs.forEach(o=>{if(o.t>BT)return;o.t+=dt;basic(o);if(o.t>BT)o.p.textContent='↻ 再看一次'})}
 /* 換一個結：資料、文字和步驟圖一起換 */
 function setKnot(id){quit();knot=id;load(id);buildList();$('intro').textContent=K.intro;$('next').textContent=PAGE.next?PAGE.next[0]:id==='coin'?'下一個：雙聯結':'把它們組成吊飾';$('sname').textContent=K.name;cv.setAttribute('aria-label',K.name+'：'+K.intro);
  document.querySelectorAll('[data-knot]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.knot===id));document.querySelectorAll('[data-for]').forEach(e=>{e.hidden=!e.dataset.for.split(' ').includes(id)});
  document.querySelector('[data-mode=play]').disabled=charm;setMode(charm?'watch':mode);stills()}
 document.querySelectorAll('[data-knot]').forEach(b=>b.onclick=()=>setKnot(b.dataset.knot));
 $('next').onclick=()=>{if(PAGE.next){location.href=PAGE.next[1];return}setKnot(knot==='coin'?'link':'charm');$('top').scrollIntoView()};
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const m=b.dataset.share,q=encodeURIComponent,u='https://games.knittinghiyori.com'+(PAGE.path||'/chinese-knot/')+'?ref=share',w=PAGE.share||'過年前來打中國結：看動畫、選壓或挑，做一個新年小吊飾 ',o=b.textContent;let ok=true;
  if(m==='copy_link'){try{await navigator.clipboard.writeText(w+u);b.textContent='已複製'}catch(_){ok=false;b.textContent='複製失敗'}setTimeout(()=>{b.textContent=o},1600)}
  else window.open(m==='line'?'https://social-plugins.line.me/lineit/share?url='+q(u)+'&text='+q(w):'https://www.threads.net/intent/post?text='+q(w+u),'_blank','noopener');
  if(ok&&HG())HG().share(m,Object.keys(done).length?'result':'game')});
 marks();setKnot(PAGE.ids[0]);
 (function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(vis)tick(dt);basicsTick(dt);requestAnimationFrame(frame)})(0);
 window.__t={get P(){return P},get K(){return K},get X0(){return X0},get TT(){return TT},tick,setMode,setKnot,pick,seek:x=>{t=x;on=false;dirty=true}}})();
