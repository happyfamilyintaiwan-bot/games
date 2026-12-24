/* 看動畫、慢動作、換你拉線、拉緊。線怎麼畫在 /lib/hy-cord/cord.js，結的資料在 knots.js */
(()=>{const C=HyCord,K=KNOTS.coin,$=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d'),BG='#fbf6ee';
 const COL=[{edge:'#8a5a10',main:'#e0a32e',light:'#f6d183'},{edge:'#7d1812',main:'#c93a2e',light:'#ee8a7d'}];
 const R0=C.build(K.strands),X0=C.crossings(R0),END=R0.len,N=X0.length,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* 每一步結束時線走到哪：最後一步和換線前，走到線尾 */
 const stepEnd=K.steps.map((s,i)=>{const n=s.gates,next=X0[n],l=X0[n-1].l2,e=R0.E[C.strandAt(R0,l)].l1;return!next||next.l2>e?e:(l+next.l2)/2});
 const stepOf=h=>{for(let i=0;i<stepEnd.length;i++)if(h<stepEnd[i]-1e-6)return i;return K.steps.length-1};
 /* 看動畫的時間表：[秒, 線走到哪, 拉多緊] */
 const TL=[[0,.6,0]];{let t=.5,h=.6;TL.push([t,h,0]);stepEnd.forEach(e=>{t+=(e-h)/3.6;TL.push([t,e,0]);t+=.7;TL.push([t,e,0]);h=e});t+=2.4;TL.push([t,END,1]);t+=1.8;TL.push([t,END,1])}
 const TT=TL[TL.length-1][0],at=t=>{for(let i=1;i<TL.length;i++)if(t<=TL[i][0]){const p=TL[i-1],q=TL[i],k=(t-p[0])/(q[0]-p[0]||1);return[p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k]}return[END,1]};
 function view(c,g){const W=c.clientWidth,H=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);const u=Math.min(W/5,H/8.1);return{u,x:W/2,y:H/2+.2*u,W,H}}
 const shape=q=>{if(!q)return[R0,X0];const R=C.build(C.mix(K.strands,K.tight,q));return[R,C.crossings(R)]};
 function knob(g,V,p,k){const x=V.x+p[0]*V.u,y=V.y+p[1]*V.u,r=Math.min(13,V.u*.36);g.fillStyle='#fff';g.strokeStyle=COL[k].edge;g.lineWidth=r*.23;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();g.fillStyle=COL[k].edge;g.font='900 '+r*1.25+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(K.letters[k],x,y)}
 function scene(c,g,head,q,o={}){const V=view(c,g),[R,X]=shape(q),h=head>=END-1e-6?R.len:head,s=C.strandAt(R0,head);
  if(o.guide&&h<R.len){g.setLineDash([2,9]);C.stroke(g,V,C.piece(R,s,h,R.E[s].l1),'#b9a58b',.06);g.setLineDash([])}
  /* 還沒輪到的那段線，先露出一小段 */
  if(s<R.E.length-1&&h<R.len){const w=s+1,e=R.E[w].l0;C.rope(g,V,C.piece(R,w,e,e+.75),COL[w],K.w);knob(g,V,C.point(R,e+.75,w),w)}
  C.draw(g,V,R,X,{w:K.w,colors:COL,bg:BG,overs:o.overs||K.overs,head:h});
  if(o.gate!=null){const p=X[o.gate],r=(.42+.05*Math.sin(performance.now()/180))*V.u;g.strokeStyle='#2f7fb5';g.lineWidth=3;g.beginPath();g.arc(V.x+p.x*V.u,V.y+p.y*V.u,r,0,7);g.stroke()}
  if(h>=R.len)R.E.forEach((e,k)=>knob(g,V,C.point(R,e.l1,k),k));else{for(let k=0;k<s;k++)knob(g,V,C.point(R,R.E[k].l1,k),k);knob(g,V,C.point(R,h,s),s)}
  return V}
 let mode='watch',on=!calm,t=0,V=null,P=null,capNow='';
 function cap(s,c=''){if(s+c===capNow)return;capNow=s+c;$('cap').textContent=s;$('cap').className='cap '+c}
 /* 換你拉線：move 拖線、gate 等玩家選、go 穿過去、bad 選錯退回、show 慢動作示範、pull 拉緊、done 完成 */
 const stop=k=>Math.max(k?X0[k-1].l2+.05:0,X0[k].l2-.42);
 function fresh(hint=true){P={ph:'move',h:.6,k:0,errs:{},miss:0,q:0,overs:K.overs.slice(),hint,auto:false,flash:0};drag=null}
 const label=v=>v?'壓：從上面過':'挑：從下面過',other=k=>{const l=X0[k].l1;return K.letters[C.strandAt(R0,l)]+' 線'};
 function pick(v){if(P.ph!=='gate')return P.ph==='move'&&cap('先把線拖到交叉口，再選壓或挑');
  P.v=v;if(v===K.overs[P.k]){P.ph='go';P.overs=K.overs.slice()}
  else{P.overs=K.overs.slice();P.overs[P.k]=v;P.ph='bad';P.w=0;if(!P.errs[P.k])P.miss++;P.errs[P.k]=(P.errs[P.k]||0)+1}}
 function finish(){P.ph='done';P.q=1;P.first=P.first||0;cap(P.miss?`打好了！這次有 ${P.miss} 個交叉重來。`:'打好了！八個交叉一次都對。','good')}
 function play(dt){const s=C.strandAt(R0,P.h+1e-4),e=R0.E[s].l1;
  if(P.ph==='move'){const lim=P.k<N&&X0[P.k].l2<e?stop(P.k):e;
   if(P.auto)P.h=Math.min(lim,P.h+dt*4);
   if(P.h>=lim-1e-4){P.auto=false;drag=null;if(P.k<N&&X0[P.k].l2<e){P.ph='gate'}else if(s<R0.E.length-1){P.h=R0.E[s+1].l0+.6}else P.ph='pull'}
   const st=stepOf(P.h);cap(P.flash>0?'沿著虛線拖，線頭會跟著你的手指走':P.hint?`第 ${st+1} 步：${K.steps[st].cap}`:`拖 ${K.letters[s]} 線往前走`);P.flash-=dt}
  else if(P.ph==='gate')cap(`遇到 ${other(P.k)}，要壓還是挑？`);
  else if(P.ph==='go'){const to=Math.min(e,X0[P.k].l2+.3,P.k+1<N&&X0[P.k+1].l2<e?Math.max(X0[P.k].l2+.05,stop(P.k+1)):e);P.h=Math.min(to,P.h+dt*2.6);cap('對了，'+label(P.v),'good');if(P.h>=to-1e-4){P.k++;P.ph='move';drag=null}}
  else if(P.ph==='bad'){P.w+=dt;const w=P.w,l=X0[P.k].l2,b=stop(P.k);P.h=w<.4?b+(l+.35-b)*w/.4:w<1.1?l+.35+.05*Math.sin(w*45):l+.35-(l+.35-b)*Math.min(1,(w-1.1)/.4);
   cap(`這裡要${K.overs[P.k]?'壓：從':'挑：從'} ${other(P.k)}${K.overs[P.k]?'上面':'下面'}過去`,'bad');
   if(w>2){P.overs=K.overs.slice();P.h=b;P.ph=P.errs[P.k]>=2?'show':'gate';P.w=0}}
  else if(P.ph==='show'){P.w+=dt;const b=stop(P.k),l=X0[P.k].l2+.45;P.h=b+(l-b)*Math.min(1,P.w/2);cap('看一次慢動作：'+label(K.overs[P.k]));if(P.w>2.8){P.h=b;P.ph='gate'}}
  else if(P.ph==='pull'){P.h=END;if(P.auto)P.q=Math.min(1,P.q+dt/1.8);cap('手指往下拉，慢慢拉緊');if(P.q>=1){P.auto=false;finish()}}}
 /* 拖線：不用按在線頭上，手指往哪移，線頭就跟著走，才不會被手指擋住 */
 let drag=null;cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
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
 function setMode(m){mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));$('ctl').hidden=m==='play';$('play').hidden=m!=='play';cv.classList.toggle('play',m==='play');if(m==='play')fresh();else{on=!calm;t=0}dirty=true}
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pick(+b.dataset.pick));
 $('pp').onclick=()=>{if(!on&&t>=TT)t=0;on=!on;dirty=true};$('bar').oninput=()=>{t=$('bar').value*TT;on=false;dirty=true};
 $('walk').onclick=()=>{if(P.ph==='move')P.auto=true};$('again').onclick=()=>fresh(P.ph!=='done');
 $('pull').onclick=()=>{if(P.ph==='pull')P.auto=true;else if(P.ph!=='done'){early=2.2}};
 let early=0,last=0,dirty=true,vis=true;new IntersectionObserver(a=>{vis=a[0].isIntersecting}).observe(cv);addEventListener('resize',()=>{dirty=true;stills();basics()});
 function tick(dt){if(mode==='play'){play(dt);if(early>0){early-=dt;cap(`還有 ${N-P.k} 個交叉沒穿，現在拉會散掉`,'bad')}
   V=scene(cv,g,P.h,P.q,{overs:P.overs,guide:P.hint&&P.ph!=='pull'&&P.ph!=='done',gate:P.ph==='gate'?P.k:null});$('pick').classList.toggle('on',P.ph==='gate');
   $('pick').hidden=P.ph==='pull'||P.ph==='done';$('walk').hidden=P.ph==='pull'||P.ph==='done';$('pull').hidden=P.ph==='done';$('again').textContent=P.ph==='done'?'不看提示，再打一次':'重來';return}
  if(on)t+=dt*(mode==='slow'?.5:1);if(t>TT){t=on?0:TT}if(!on&&!dirty)return;dirty=false;const[h,q]=at(t);V=scene(cv,g,h,q);const st=stepOf(h);cap(h>=END-1e-6?(q>=1?'完成！兩枚銅錢疊在一起':'拉緊：'+K.pull):`第 ${st+1} 步：${K.steps[st].cap}`);$('bar').value=t/TT;$('pp').textContent=on?'暫停':'播放'}
 const list=[...K.steps.map((s,i)=>[stepEnd[i],0,s.cap]),[END,1,'拉緊：'+K.pull]].map(([h,q,c],i)=>{const li=document.createElement('li'),c2=document.createElement('canvas'),p=document.createElement('p');c2.setAttribute('role','img');c2.setAttribute('aria-label','第 '+(i+1)+' 步：'+c);p.textContent=`${i+1}. ${c}`;li.append(c2,p);$('steps').append(li);return[c2,h,q]});
 function stills(){list.forEach(([c,h,q])=>scene(c,c.getContext('2d'),h,q))}
 /* 基本功：三個小動畫，會動的線走完停一下再重播 */
 let bt=0,bon=!calm,bvis=false;const bs=BASICS.map(b=>{const f=document.createElement('figure'),c=document.createElement('canvas'),k=document.createElement('figcaption'),n=document.createElement('b'),R=C.build(b.strands);c.setAttribute('role','img');c.setAttribute('aria-label',b.name+'：'+b.cap);n.textContent=b.name;k.append(n,b.cap);f.append(c,k);$('blist').append(f);return{b,c,R,X:C.crossings(R),e:R.E[b.move]}});
 function basics(){bs.forEach(({b,c,R,X,e})=>{const g=c.getContext('2d'),V=view(c,g);V.u=Math.min(V.W/3.5,V.H/3.2);V.y=V.H/2;const q=Math.min(1,bt/2.4),h=e.l0+.15+(e.l1-e.l0-.15)*q;C.draw(g,V,R,X,{w:.24,colors:b.move?COL:[COL[1]],bg:BG,overs:b.overs,head:h})})}
 $('bpp').onclick=()=>{bon=!bon;$('bpp').textContent=bon?'暫停':'播放'};if(calm){bt=2.4;$('bpp').textContent='播放'}
 new IntersectionObserver(a=>{bvis=a[0].isIntersecting;if(bvis)basics()}).observe($('blist'));
 setMode('watch');stills();
 (function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(vis)tick(dt);if(bvis&&bon){bt=(bt+dt)%3.6;basics()}requestAnimationFrame(frame)})(0);
 window.__t={get P(){return P},K,X0,TT,tick,setMode,pick,seek:x=>{t=x;on=false;dirty=true}}})();
