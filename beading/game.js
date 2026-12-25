/* 看動畫、慢動作、換你穿。技法資料在 techs.js，畫法在 beads.js，線在 /lib/hy-cord/cord.js */
(()=>{const C=HyCord,B=Beads,$=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d'),BG='#f7f5ef',RING='#c2415c';
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const PAL=[['櫻花','#f0a9b8','#f2c94c'],['雛菊','#fbf7ee','#f0b429'],['天空','#9cc4e4','#fdf3d6'],['葡萄','#b9a3d6','#f4d06f']];let pal=0;
 let id='string',K,S,mode='watch',on=!calm,t=0,TT=0,starts=[],V=null,P=null,capNow='',list=[],dirty=true,vis=true,last=0;
 const color=b=>{const c=K.beads[b].c;return c==='petal'?PAL[pal][1]:c==='core'?PAL[pal][2]:c};
 function view(c,g,s={cam:0,zoom:1}){const W=c.clientWidth,H=c.clientHeight,d=Math.min(2,devicePixelRatio||1),w=K.view;if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);const u=Math.min(W/(w.w*s.zoom),H/(w.h*s.zoom),92);return{u,x:W/2-(w.cx+s.cam)*u,y:H/2-w.cy*u,W,H}}
 /* ---- 珠子的畫面 ---- */
 function scene(c,g,f,o={}){const s=f.S,v=view(c,g,s),tips=[];
  for(const k in s.th){const T=K.threads[k],h=s.th[k],w=B.path(K,s,k),end=w.at(h.passes.length-1),col=B.COL[T.c];if(!h.passes.length&&!T.start)continue;
   let l=f.head&&f.head[k]!=null?f.head[k]:h.passes.length?end-.12+(w.R.len-end+.12)*h.len:.6;if(f.slip&&f.slip[0]===k)l-=f.slip[1];
   C.rope(g,v,C.piece(w.R,0,0,l),col,.12);if(!T.still&&h.len>.3)tips.push([C.point(w.R,l,0),col,K.label?T.name[0]:''])}
  for(const b in s.pos){const see=b===f.now||b===o.sel?.38:o.see||1;B.bead(g,v,s.pos[b],color(b),{fade:f.fade&&f.fade[b],see,n:K.beads[b].n,ring:o.sel===b?RING:o.glow===b&&Math.sin(performance.now()/160)>-.3?'#d9a520':null})}
  /* 穿錯的線畫在珠子上面，看得到它跨過去 */
  if(f.wrong){const{R,a,l,col}=f.wrong,q=C.piece(R,0,a,l);g.setLineDash([7,7]);C.stroke(g,v,q,col.main,.075);g.setLineDash([]);tips.push([C.point(R,l,0),col,''])}
  tips.forEach(([p,col,x])=>B.tip(g,v,p,col,x));
  if(o.sel&&s.pos[o.sel]&&o.sides)[0,1].forEach(i=>{const a=arrow(s.pos[o.sel],i),x=v.x+a[0]*v.u,y=v.y+a[1]*v.u;g.fillStyle=RING;g.beginPath();g.arc(x,y,17,0,7);g.fill();g.save();g.translate(x,y);g.rotate(Math.atan2(-a[3],-a[2]));g.strokeStyle='#fff';g.lineWidth=3.5;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.moveTo(1,-6);g.lineTo(7,0);g.lineTo(1,6);g.stroke();g.restore()});
  if(f.A&&f.A.cut)scissors(g,v,(()=>{const h=s.th[f.A.cut],l=h.passes[h.passes.length-1],q=B.ports(s.pos[l.b],l.s).out;return[q[0]+.12,q[1]-.1]})(),f.q);return v}
 const arrow=(q,s)=>{const o=B.ports(q,s),d=Math.hypot(o.ax[0],o.ax[1]),x=-o.ax[0]/d,y=-o.ax[1]/d;return[o.in[0]+x*.3,o.in[1]+y*.3,x,y]};
 function scissors(g,v,p,q){const x=v.x+p[0]*v.u,y=v.y+p[1]*v.u,a=.5*Math.abs(Math.cos(q*Math.PI*2)),u=v.u;if(q>.75)return;g.save();g.translate(x,y);g.strokeStyle='#5b5f73';g.lineWidth=.07*u;g.lineCap='round';for(const s of[-1,1]){g.save();g.rotate(-.5+s*a*.6);g.beginPath();g.moveTo(-.35*u,0);g.lineTo(.5*u,0);g.stroke();g.strokeStyle=RING;g.beginPath();g.arc(.66*u,s*.07*u,.15*u,0,7);g.stroke();g.restore()}g.restore()}
 /* ---- 外科結的畫面。p：n1 第一次的交叉數、h1 h2 線走到哪、t1 t2 拉緊、glue、hid、cut ---- */
 const KN={cross:{h1:.1},one:{h1:1},pull1:{t1:1},two:{h2:1},pull2:{t2:1},glue:{glue:1},hide:{hid:1},cut:{cut:1},end:{}},K0={n1:5,h1:0,h2:0,t1:0,t2:0,glue:0,hid:0,cut:0,open:0};
 const knotAt=i=>K.acts.slice(0,i).reduce((p,a)=>({...p,...KN[a.k]}),{...K0});
 function knotScene(c,g,p,o={}){const v=view(c,g),st=B.knot(p.n1,3,p.t1,p.t2,p.hid);if(p.open)st.forEach((s,k)=>s.forEach((q,i)=>{if(i>1)q[1]-=p.open*.25;q[0]+=(k?1:-1)*p.open*.5}));const R=C.build(st),X=p.hid>.15?[]:C.crossings(R),cut=B.split(p.t1,p.t2),ov=B.knotOvers(R,X,p.open?-9:cut);
  const n=p.n1*4+9,heads=R.E.map(e=>{const a=R.L[e.i0+14*4],m=R.L[e.i0+14*(n-1)],z=e.l1;return p.h2>0?m+(z-m)*p.h2:a+(m-a)*p.h1});
  const e=p.hid,arc=(x,y,a)=>[x,y,a],L=[arc(-1.98+.95*e,.98-.72*e,-48+30*e),arc(-2.35+.45*e,1.9-.55*e,-85+25*e)],Rr=[arc(2.02-2.02*e,1.02-.94*e,48-48*e),arc(2.4-1.37*e,2.02-1.72*e,86-62*e),arc(2.4-.5*e,3-1.66*e,100-32*e)];
  L.push(arc(-2.3,2.9-.5*e,-100));const col=[B.COL.blue,B.COL.orange],hd=heads.map((h,k)=>h-p.cut*(h-R.E[k].l0)*.999);
  [[L,0,[-1.3,.42]],[Rr,1,[1.3,.42]]].forEach(([q,k,s])=>C.rope(g,v,C.spline([[s[0]*(1-e),s[1]*(1-e)+.08*e],...q],10),col[k],.12));
  if(p.hid>.15&&p.cut<1){R.E.forEach((q,k)=>C.rope(g,v,C.piece(R,k,q.l0,hd[k]),col[k],.12))}else if(p.cut<1)C.draw(g,v,R,X,{w:.12,colors:col,bg:BG,overs:ov,head:hd});
  if(p.glue&&e<.6){g.fillStyle='rgba(150,205,225,.55)';g.strokeStyle='rgba(70,130,155,.8)';g.lineWidth=1.5;g.beginPath();g.ellipse(v.x,v.y-.22*v.u,.62*v.u*p.glue,.4*v.u*p.glue,0,0,7);g.fill();g.stroke()}
  L.forEach((q,i)=>B.bead(g,v,q,i%2?'#f1e4c8':'#e58fa0',{hole:i?.13:.09}));Rr.slice().reverse().forEach((q,i)=>{const big=i===2;B.bead(g,v,q,big?'#8fb4cf':i%2?'#f1e4c8':'#e58fa0',{k:big?1.25:1,hole:big?.26:.13,see:big&&e>0&&p.cut<1?.5:1})});
  if(p.cut===0&&!e&&p.h1>0)heads.forEach((h,k)=>B.tip(g,v,C.point(R,h,k),col[k],''));if(o.cutting)scissors(g,v,[.8,-.5],o.cutting);return v}
 function knotBetween(i,q){const a=knotAt(i),b=knotAt(i+1),e=B.ease(q),o={};for(const k in a)o[k]=B.lerp(a[k],b[k],e);o.n1=a.n1;return o}
 /* ---- 任何一個時間點的畫面 ---- */
 function shot(c,g,i,q,o){if(K.knot)return knotScene(c,g,knotBetween(i,q),{cutting:K.acts[i].k==='cut'?q:0});return scene(c,g,B.between(K,S[i],K.acts[i],S[i+1],q),o)}
 function rest(c,g,i,o={}){if(K.knot)return knotScene(c,g,knotAt(i),o);return scene(c,g,{S:S[i],...o.f},o)}
 function load(x){id=x;K=TECHS[x];S=K.knot?null:B.states(K);TT=0;starts=K.acts.map(a=>{const s=TT;TT+=a.d+.45;return s});TT+=1}
 const at=t=>{let i=starts.length-1;while(i&&t<starts[i])i--;return[i,Math.min(1,(t-starts[i])/K.acts[i].d)]};
 function cap(s,c=''){if(s+c===capNow)return;capNow=s+c;$('cap').textContent=s;$('cap').className='cap '+c}
 /* ---- GA4 和存檔。一局＝自己穿完一個技法 ---- */
 const HG=()=>window.hyGame,KEY='hy_beading_v1',SHARED=new URLSearchParams(location.search).get('ref')==='share';let open=false,done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(_){}
 const hadSave=Object.keys(done).length>0,begin=e=>{if(e.target.closest&&e.target.closest('#game')&&HG())HG().start(SHARED?'shared':hadSave?'saved':'direct')};addEventListener('pointerdown',begin,true);addEventListener('keydown',begin,true);
 function roundOn(){if(open||mode!=='play'||P.ph==='done')return;open=true;if(HG())HG().roundStart({option:id,level:P.hint?'l01':'l02'})}
 function quit(){if(open&&HG())HG().roundEnd({result:'quit'});open=false}
 const marks=()=>document.querySelectorAll('[data-tech]').forEach(b=>b.classList.toggle('ok',!!done[b.dataset.tech]));
 /* ---- 換你穿：run 自動演、gate 等玩家、bad 演出穿錯、show 慢動作示範、done ---- */
 function fresh(hint=true){quit();P={ph:'run',i:0,q:0,sel:null,errs:0,miss:0,hint,w:0};gateUI()}
 const gate=()=>P.ph==='gate'?K.acts[P.i].gate:null,DIRS=['右邊','右下','下面','左下','左邊','左上','上面','右上'];
 const sideName=(b,s)=>{const a=arrow(ground().pos[b],s);return DIRS[(Math.round(Math.atan2(a[3],a[2])/(Math.PI/4))+8)%8]};
 /* 等玩家選的時候，新珠子已經擺出來，線還沒穿 */
 function ground(){const s=B.clone(S[P.i]),A=K.acts[P.i];Object.assign(s.pos,A.show||{});if(A.cam!=null)s.cam=A.cam;return s}
 const choices=()=>{const G=gate();return G.from||Object.keys(ground().pos)};
 function gateUI(){const G=gate(),b=[...document.querySelectorAll('[data-pick]')],side=G&&!G.kind;$('pick').hidden=!G||G.kind==='bead';$('cycle').hidden=!G||G.kind==='choose';$('use').hidden=!G||G.kind!=='bead';
  if(!G)return;if(G.kind==='choose')b.forEach((x,i)=>{x.dataset.pick=i;x.disabled=false;x.textContent=G.opts[i]});
  else if(side){const s=P.sel&&[0,1].map(i=>sideName(P.sel,i));/* 按鈕左右照畫面上的位置排，上下的孔則是上面的排前面 */const a=P.sel&&[0,1].map(i=>arrow(ground().pos[P.sel],i)),f=a&&(Math.abs(a[0][0]-a[1][0])>.2?a[1][0]<a[0][0]:a[1][1]<a[0][1])?1:0;b.forEach((x,i)=>{const k=i^f;x.dataset.pick=k;x.disabled=!P.sel;x.textContent=P.sel?'從'+s[k]+'穿進去':'先點一顆珠子'})}
  $('use').disabled=!P.sel;$('use').textContent=K.acts[P.i].drop?'拿掉這顆':'穿這顆'}
 function select(b){if(!gate()||gate().kind==='choose')return;roundOn();P.sel=b;gateUI();if(!gate().kind)cap('選好珠子了。線要從哪一邊穿進去？')}
 function answer(v){const G=gate(),A=K.acts[P.i];if(!G)return;roundOn();let msg='',b=P.sel;
  if(G.kind==='choose')msg=v===G.ok?'':G.why;
  else if(!b)return;
  else if(G.kind==='bead')msg=b===(A.drop||A.pass[1])?'':G.bead;
  else msg=b!==A.pass[1]?(G.beads&&G.beads[b]||G.bead):v!==A.pass[2]?G.side:'';
  if(!msg){P.ph='run';P.q=0;P.ok=true;P.sel=null;P.errs=0;return gateUI()}
  if(!P.errs)P.miss++;P.errs++;P.ph='bad';P.w=0;P.msg=msg;P.bad={b,v,kind:G.kind};gateUI()}
 function wrongPath(){const A=K.acts[P.i],s=ground(),k=A.pass[0],n=s.th[k].passes.length;B.apply(s,{});const z=B.clone(s),q=z.pos[P.bad.b];const d=P.bad.v?-1:1,ax=B.ports(q,P.bad.v).ax;z.th[k].passes.push({b:P.bad.b,s:P.bad.v});z.th[k].end=[ax[0]*1.3,ax[1]*1.3];const w=B.path(K,z,k);return{R:w.R,a:n?w.at(n-1):.6,col:B.COL[K.threads[k].c]}}
 function finish(){P.ph='done';if(open&&HG()){const n=K.acts.filter(a=>a.gate).length;HG().roundEnd({result:'complete',item_count:n,correct_count:n-P.miss})}open=false;done[id]=1;try{localStorage.setItem(KEY,JSON.stringify(done))}catch(_){}marks();gateUI();cap((P.miss?`完成了！這次有 ${P.miss} 個地方重來。`:'完成了，每一步都一次選對！')+K.done+'。','good')}
 function play(dt){const A=K.acts[P.i];$('next').hidden=$('again2').hidden=P.ph!=='done';$('again').hidden=P.ph==='done';
  if(P.ph==='done'){rest(cv,g,K.acts.length);return}
  if(P.ph==='run'){if(A.gate&&!P.ok){P.ph='gate';P.sel=null;gateUI()}else{P.q+=dt/A.d;V=shot(cv,g,P.i,Math.min(1,P.q));cap((P.ok?'對了！':'')+(A.cap||A.step),P.ok?'good':'');if(P.q>=1+.35/A.d){P.i++;P.q=0;P.ok=false;if(P.i>=K.acts.length){P.i--;finish()}}return}}
  const G=A.gate,want=A.drop||A.pass&&A.pass[1],glow=P.errs>=2?want:null;
  if(P.ph==='gate'){if(!P.sel||G.kind)cap(P.hint?G.q:G.free||G.q);V=K.knot?rest(cv,g,P.i):scene(cv,g,{S:ground()},{sel:P.sel,sides:!G.kind,glow});return}
  P.w+=dt;const w=P.w;
  if(P.ph==='bad'){cap(P.msg,'bad');const hold=3.2;
   if(K.knot){const p=knotAt(P.i);if(G.fx==='loose'){p.n1=3;p.h1=B.ease(Math.min(1,w/1.2));p.open=B.ease(Math.max(0,Math.min(1,(w-1.6)/.9)));V=knotScene(cv,g,p)}else{V=knotScene(cv,g,{...p,...(A.k==='hide'?{hid:0}:{})});cv.style.transform=w<.4?`translateX(${Math.sin(w*50)*4}px)`:''}}
   else{const s=ground(),f={S:s};if(P.bad.kind==='choose')f.slip=['a',B.ease(Math.min(1,w/1.6))*1.9];else if(P.bad.kind==='bead'){const q=s.pos[P.bad.b];if(w<.5)q[0]+=Math.sin(w*45)*.07}else{const r=wrongPath();r.l=r.a+(r.R.len-r.a)*B.ease(Math.min(1,w/1.3));f.wrong=r;f.now=P.bad.b}V=scene(cv,g,f)}
   if(w>hold){cv.style.transform='';P.sel=null;P.w=0;P.ph=P.errs>=2&&G.kind!=='choose'?'show':'gate';gateUI()}}
  else if(P.ph==='show'){const q=Math.min(1,w/(A.d*1.8));cap('看一次慢動作：'+(A.step||A.cap));V=shot(cv,g,P.i,q);if(w>A.d*1.8+.8){P.ph='gate';P.w=0;gateUI()}}}
 cv.addEventListener('click',e=>{if(mode!=='play'||!gate()||!V||gate().kind==='choose')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-V.x)/V.u,y=(e.clientY-r.top-V.y)/V.u,pos=ground().pos;
  if(P.sel&&!gate().kind)for(const s of[0,1]){const a=arrow(pos[P.sel],s);if(Math.hypot(a[0]-x,a[1]-y)*V.u<24)return answer(s)}
  let best=null,bd=.72;for(const b of choices()){const d=Math.hypot(pos[b][0]-x,pos[b][1]-y);if(d<bd){bd=d;best=b}}if(best)select(best)});
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>answer(+b.dataset.pick));$('use').onclick=()=>answer(0);
 $('cycle').onclick=()=>{const c=choices();select(c[(c.indexOf(P.sel)+1)%c.length])};
 function setMode(m){quit();mode=m;cv.style.transform='';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));$('ctl').hidden=m==='play';$('play').hidden=m!=='play';if(m==='play')fresh();else{on=!calm;t=0}dirty=true}
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);if(mode==='play')$('board').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})});
 $('pp').onclick=()=>{if(!on&&t>=TT)t=0;on=!on;dirty=true};$('bar').oninput=()=>{t=$('bar').value*TT;on=false;dirty=true};$('again').onclick=()=>fresh();$('again2').onclick=()=>fresh(false);
 function tick(dt){if(mode==='play')return play(dt);if(on)t+=dt*(mode==='slow'?.5:1);if(t>TT)t=on?0:TT;if(!on&&!dirty)return;dirty=false;const[i,q]=at(t),A=K.acts[i];V=shot(cv,g,i,q,{see:mode==='slow'?.5:1});cap(t>TT-1?'完成！'+K.done:A.cap||A.step);$('bar').value=t/TT;$('pp').textContent=on?'暫停':'播放'}
 /* ---- 步驟圖：每個有 step 的動作，畫做完的樣子 ---- */
 function buildList(){$('steps').replaceChildren();list=K.acts.map((a,i)=>[a,i]).filter(([a])=>a.step).map(([a,i],n)=>{const li=document.createElement('li'),c=document.createElement('canvas'),p=document.createElement('p');c.setAttribute('role','img');c.setAttribute('aria-label',`第 ${n+1} 步：${a.step}`);p.textContent=`${n+1}. ${a.step}`;li.append(c,p);$('steps').append(li);return[c,i]})}
 function stills(){list.forEach(([c,i])=>{const A=K.acts[i],x=c.getContext('2d');if(K.knot)knotScene(c,x,knotAt(i+1));else scene(c,x,{S:S[i+1]},{see:A.pass&&!A.more?.62:1})})}
 function setTech(x){quit();load(x);buildList();$('intro').textContent=K.intro;$('sname').textContent=K.name;cv.setAttribute('aria-label',K.name+'：'+K.intro);const n=ORDER.indexOf(x)+1;$('next').textContent=n<ORDER.length?'下一個：'+TECHS[ORDER[n]].name:'回到第一個技法';$('pal').hidden=!K.colors;
  document.querySelectorAll('[data-tech]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tech===x));document.querySelectorAll('[data-for]').forEach(e=>{e.hidden=!e.dataset.for.split(' ').includes(x)});setMode(mode);stills()}
 document.querySelectorAll('[data-tech]').forEach(b=>b.onclick=()=>setTech(b.dataset.tech));$('next').onclick=()=>{setTech(ORDER[(ORDER.indexOf(id)+1)%ORDER.length]);$('top').scrollIntoView()};
 PAL.forEach(([n,a,c],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<i style="background:${a}"></i><i style="background:${c}"></i>${n}`;b.setAttribute('aria-pressed',i===0);b.onclick=()=>{pal=i;[...$('pal').querySelectorAll('button')].forEach((x,k)=>x.setAttribute('aria-pressed',k===i));dirty=true;stills()};$('pal').append(b)});
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const m=b.dataset.share,q=encodeURIComponent,u='https://games.knittinghiyori.com/beading/?ref=share',w='來串一朵小花：看動畫，再自己選線要穿哪顆珠子 ',o=b.textContent;let ok=true;
  if(m==='copy_link'){try{await navigator.clipboard.writeText(w+u);b.textContent='已複製'}catch(_){ok=false;b.textContent='複製失敗'}setTimeout(()=>{b.textContent=o},1600)}
  else window.open(m==='line'?'https://social-plugins.line.me/lineit/share?url='+q(u)+'&text='+q(w):'https://www.threads.net/intent/post?text='+q(w+u),'_blank','noopener');
  if(ok&&HG())HG().share(m,Object.keys(done).length?'result':'game')});
 new IntersectionObserver(a=>{vis=a[0].isIntersecting}).observe(cv);addEventListener('resize',()=>{dirty=true;stills()});
 const h=location.hash.slice(1);marks();setTech(TECHS[h]?h:'string');
 (function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;if(vis)tick(dt);requestAnimationFrame(frame)})(0);
 window.__t={get P(){return P},get K(){return K},get S(){return S},get TT(){return TT},get V(){return V},starts:()=>starts,tick,setMode,setTech,select,answer,seek:x=>{t=x;on=false;dirty=true}}})();
