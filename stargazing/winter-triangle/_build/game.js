'use strict';
const D=Math.PI/180, LAT=24, LON=121, $=s=>document.querySelector(s);
const T3=['sirius','betelgeuse','procyon'];
const HIP={sirius:32349,procyon:37279,betelgeuse:27989,b1:26727,b2:26311,b3:25930};
const NAMES={32349:'天狼星',37279:'南河三',27989:'參宿四',26727:'參宿一',26311:'參宿二',25930:'參宿三',24436:'參宿七，獵戶的腳',25336:'參宿五，獵戶的另一邊肩膀',27366:'參宿六，獵戶的另一隻腳',21421:'畢宿五，金牛座的眼睛',24608:'五車二，御夫座最亮的星',37826:'北河三，雙子座的弟弟',36850:'北河二，雙子座的哥哥',30438:'老人星，在天空很南邊',49669:'軒轅十四，獅子座的心臟',11767:'北極星',30324:'軍市一，天狼星旁邊的星'};
const STAGES=[
 {place:'你家陽台',lim:3,lst:78,fov:60,drop:11,scene:'city',title:'第一關：你家陽台',intro:'城市的光把小星星都蓋住了，只剩最亮的幾顆，反而好認。'},
 {place:'郊外',lim:4.4,lst:56,fov:62,scene:'hill',title:'第二關：郊外',intro:'星星變多，連線也拿掉了。獵戶座剛升起不久，整個歪向一邊。'},
 {place:'合歡山',lim:5.5,lst:0,fov:72,scene:'mount',title:'第三關：合歡山',intro:'滿天都是星星，而且你現在面向別的方向。拖動天空，把三顆都找出來，順序不拘。'}];

/* ---------- 星星資料 ---------- */
const stars=[],byHip={};
for(let i=0;i<STARS.length;i+=5){const s={hip:STARS[i],ra:STARS[i+1]/100,dec:STARS[i+2]/100,mag:STARS[i+3]/100,bv:STARS[i+4]/100};stars.push(s);byHip[s.hip]=s;}
const K=k=>byHip[HIP[k]];
const eq2v=(ra,dec,lst)=>{const h=(lst-ra)*D,d=dec*D,p=LAT*D;return[-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.cos(h)*Math.sin(p),Math.sin(d)*Math.sin(p)+Math.cos(d)*Math.cos(h)*Math.cos(p)];};
const altaz=v=>({alt:Math.asin(v[2])/D,az:(Math.atan2(v[0],v[1])/D+360)%360});
const vec=(az,alt)=>[Math.cos(alt*D)*Math.sin(az*D),Math.cos(alt*D)*Math.cos(az*D),Math.sin(alt*D)];
const sep=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))/D;
const mix=(a,b,t)=>{const v=a.map((x,i)=>x+(b[i]-x)*t),l=Math.hypot(...v);return v.map(x=>x/l);};
const lines=Object.values(LINES).flat();
const galaxy=[];
for(let l=0;l<360;l+=4){const b=0,dg=27.128*D,l0=122.932*D;const L=l*D;const sd=Math.sin(b)*Math.sin(dg)+Math.cos(b)*Math.cos(dg)*Math.cos(l0-L);const y=Math.cos(b)*Math.sin(l0-L),x=Math.sin(b)*Math.cos(dg)-Math.cos(b)*Math.sin(dg)*Math.cos(l0-L);galaxy.push([(192.859+Math.atan2(y,x)/D+360)%360,Math.asin(sd)/D]);}

/* ---------- 投影 ---------- */
function makeView(w,h,az,alt,fov){
 const s=Math.min(w,h*.74)/2/(2*Math.tan(fov*D/4)),A=az*D,H=alt*D;
 const f=vec(az,alt),r=[Math.cos(A),-Math.sin(A),0],u=[-Math.sin(H)*Math.sin(A),-Math.sin(H)*Math.cos(A),Math.cos(H)];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 return{w,h,s,fov,az,p(v){const z=dot(v,f);if(z<-.5)return null;const k=2/(1+z);return[w/2+s*k*dot(v,r),h/2-s*k*dot(v,u)];}};
}
const colour=bv=>bv>1.3?'#ffb27a':bv>.9?'#ffd3a1':bv>.5?'#fff0d2':bv>.1?'#fbfcff':'#cfe0ff';
const SKY={city:['#16223f','#2c3557','#6d5a63'],hill:['#0f1a35','#1c2c4e','#3f4a66'],mount:['#0a1226','#101f3d','#22365a']};
const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};
function ridge(scene,az){
 if(scene==='city'){const i=Math.floor(az/4);return 2+rnd(i)*7;}
 const w=a=>Math.sin(az*D*a);
 return scene==='hill'?3+1.6*w(3)+1*w(7):5+2.6*w(4)+1.5*w(9)+.6*w(23);
}
function drawSky(c,V,o){
 const{w,h}=V,pal=SKY[o.scene],hz=V.p(vec(V.az,0)),hy=hz?hz[1]:h*2;
 const g=c.createLinearGradient(0,hy-Math.max(w,h)*1.1,0,hy);g.addColorStop(0,pal[0]);g.addColorStop(.6,pal[1]);g.addColorStop(1,pal[2]);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 if(o.scene==='mount')for(const q of galaxy){const v=eq2v(q[0],q[1],o.lst);if(v[2]<-.1)continue;const p=V.p(v);if(!p)continue;const R=V.s*.17;if(p[0]<-R||p[0]>w+R||p[1]<-R||p[1]>h+R)continue;const m=c.createRadialGradient(p[0],p[1],0,p[0],p[1],R);m.addColorStop(0,'rgba(170,195,240,.055)');m.addColorStop(1,'rgba(170,195,240,0)');c.fillStyle=m;c.fillRect(p[0]-R,p[1]-R,R*2,R*2);}
 const u=o.unit||1;
 if(o.lines){c.strokeStyle='rgba(190,210,245,.42)';c.lineWidth=1.2*u;for(const L of lines){c.beginPath();let on=false;for(const q of L){const p=V.p(eq2v(q[0],q[1],o.lst));if(!p){on=false;continue;}on?c.lineTo(...p):c.moveTo(...p);on=true;}c.stroke();}}
 for(const s of stars){if(s.mag>o.lim)break;const v=eq2v(s.ra,s.dec,o.lst);if(v[2]<0)continue;const p=V.p(v);if(!p||p[0]<-9||p[0]>w+9||p[1]<-9||p[1]>h+9)continue;
  const r=Math.max(.65,3.9-.68*(s.mag+.3))*u*(s.mag<1.6?1.08:1);c.globalAlpha=Math.min(1,1.12-.12*Math.max(0,s.mag));c.fillStyle=colour(s.bv);
  if(s.mag<1.7){const q=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r*4);q.addColorStop(0,colour(s.bv)+'77');q.addColorStop(1,colour(s.bv)+'00');c.fillStyle=q;c.beginPath();c.arc(p[0],p[1],r*4,0,7);c.fill();c.fillStyle=colour(s.bv);}
  c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill();}
 c.globalAlpha=1;
 /* 地面 */
 c.beginPath();let first=true;const step=o.scene==='city'?.5:1.5;
 for(let a=-88;a<=88;a+=step){const az=(V.az+a+360)%360,p=V.p(vec(az,ridge(o.scene,az)));if(!p)continue;first?c.moveTo(...p):c.lineTo(...p);first=false;}
 const e=V.p(vec(V.az+88,-20)),b=V.p(vec(V.az-88,-20)),low=Math.max(h,e?e[1]:h,b?b[1]:h)+h;
 c.lineTo(w*3,low);c.lineTo(-w*2,low);c.closePath();c.fillStyle=o.scene==='city'?'#0d1526':o.scene==='hill'?'#0b1520':'#060c18';c.fill();
 if(o.scene==='city'){c.fillStyle='#ffd89a';for(let i=0;i<90;i++)for(let n=0;n<3;n++){if(rnd(i*7+n)<.5)continue;const az=i*4+.8+n*1.1,t=ridge('city',i*4+1),al=.8+rnd(i*3+n)*(t-1.6);if(al<.6)continue;const p=V.p(vec(az,al));if(p&&Math.abs(((az-V.az+540)%360)-180)<85){c.globalAlpha=.75;c.fillRect(p[0],p[1],V.s*.007,V.s*.009);}}c.globalAlpha=1;}
 c.font=`${15*u}px Huninn,"PingFang TC",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3e6c8';
 ['北','東北','東','東南','南','西南','西','西北'].forEach((n,i)=>{if(Math.abs(((i*45-V.az+540)%360)-180)>85)return;const p=V.p(vec(i*45,o.scene==='mount'?1:.9));if(p){c.lineWidth=4*u;c.strokeStyle='#0a1220';c.strokeText(n,...p);c.fillText(n,...p);}});
}
function dash(c,a,b,col,u=1,d=[6,6]){if(!a||!b)return;c.save();c.strokeStyle=col;c.lineWidth=2*u;c.setLineDash(d.map(x=>x*u));c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore();}
function label(c,p,t,u=1){c.font=`${16*u}px Huninn,"PingFang TC",sans-serif`;c.textAlign='left';c.textBaseline='middle';c.lineWidth=4*u;c.strokeStyle='#0b1424';c.strokeText(t,p[0]+15*u,p[1]);c.fillStyle='#ffe3a8';c.fillText(t,p[0]+15*u,p[1]);}

/* ---------- 狀態 ---------- */
const cv=$('#sky'),cx=cv.getContext('2d'),panel=$('#panel');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=1,H=1,view={az:130,alt:38,fov:70},G={screen:'home',stage:2,lst:75,found:[],belt:false,say:'',lv:0,hints:0,miss:0},anim=null,pulse=false,cross=false;
const store={get(){try{return JSON.parse(localStorage.getItem('hoshi-trial')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('hoshi-trial',JSON.stringify({...this.get(),...o}))}catch(e){}}};
const hv=k=>{const s=K(k);return eq2v(s.ra,s.dec,G.lst);};
const V=()=>makeView(W,H,view.az,view.alt,view.fov);
const target=()=>G.screen!=='play'?null:G.stage===0&&!G.belt?'b2':T3.find(k=>!G.found.includes(k))||null;

function draw(){
 const st=STAGES[G.stage],v=V();drawSky(cx,v,{scene:st.scene,lim:st.lim,lst:G.lst,lines:G.screen==='play'&&G.stage===0||G.screen==='clear'});
 const P=k=>v.p(hv(k)),t=target();
 const guide=G.screen==='play'&&t&&(G.stage===0||G.stage===1&&G.lv>=1||G.stage===2&&G.lv>=2);
 if(guide&&t!=='b2'){
  if(t==='sirius'){dash(cx,P('b3'),P('b1'),'#ffe3a8',1,[1,0]);dash(cx,P('b1'),v.p(mix(hv('b1'),hv('sirius'),.78)),'#ffe3a8');}
  if(t==='betelgeuse')dash(cx,P('b2'),v.p(mix(hv('b2'),hv('betelgeuse'),.7)),'#ffe3a8');
  if(t==='procyon'){dash(cx,P('betelgeuse'),P('sirius'),'#ffe3a8',1,[1,0]);dash(cx,P('betelgeuse'),v.p(mix(hv('betelgeuse'),hv('procyon'),.72)),'#ffe3a8');dash(cx,P('sirius'),v.p(mix(hv('sirius'),hv('procyon'),.72)),'#ffe3a8');}
 }
 if(G.found.length===3){const q=T3.map(P);if(q.every(Boolean)){cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(...p):cx.moveTo(...p));cx.closePath();cx.fillStyle='rgba(255,210,122,.13)';cx.fill();cx.strokeStyle='#ffd27a';cx.lineWidth=2.5;cx.stroke();}}
 pulse=G.screen==='play'&&!!t&&((G.stage===0&&(t==='b2'||G.lv>=1))||G.stage===1&&G.lv>=2||G.stage===2&&G.lv>=3);
 if(pulse){const p=P(t);if(p){const k=calm?.5:(Math.sin(performance.now()/320)+1)/2;cx.strokeStyle='#ffd27a';cx.lineWidth=2.5;cx.beginPath();cx.arc(p[0],p[1],(t==='b2'?v.s*.055+8:17)+k*6,0,7);cx.stroke();}}
 for(const k of G.found){const p=P(k);if(!p)continue;cx.strokeStyle='#ffd27a';cx.lineWidth=2;cx.beginPath();cx.arc(p[0],p[1],11,0,7);cx.stroke();label(cx,p,NAMES[HIP[k]]);}
 if(G.wrong){const p=v.p(eq2v(G.wrong.ra,G.wrong.dec,G.lst));if(p){cx.strokeStyle='#e8edf8';cx.lineWidth=1.5;cx.setLineDash([3,4]);cx.beginPath();cx.arc(p[0],p[1],13,0,7);cx.stroke();cx.setLineDash([]);}}
 if(cross){cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(W/2-14,H/2);cx.lineTo(W/2+14,H/2);cx.moveTo(W/2,H/2-14);cx.lineTo(W/2,H/2+14);cx.stroke();}
}
let queued=false;
function paint(){if(queued)return;queued=true;requestAnimationFrame(now=>{queued=false;
 if(anim){const t=Math.min(1,(now-anim.t)/anim.ms),e=1-Math.pow(1-t,3);for(const k of['az','alt','fov'])view[k]=anim.a[k]+(anim.b[k]-anim.a[k])*e;if(t>=1)anim=null;}
 draw();if(anim||(pulse&&!calm))paint();});}
function go(az,alt,fov,ms=900){const d=((az-view.az+540)%360)-180;const b={az:view.az+d,alt:clamp(alt,4,82),fov};if(calm||!ms){Object.assign(view,b);anim=null;}else anim={t:performance.now(),ms,a:{...view},b};paint();}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function centre(ks){let v=ks.map(hv).reduce((a,b)=>a.map((x,i)=>x+b[i]));const l=Math.hypot(...v);return altaz(v.map(x=>x/l));}
const ALL=['sirius','procyon','betelgeuse','b2'];

/* ---------- 文字 ---------- */
const DIR=['右','右上','上','左上','左','左下','下','右下'];
/* 方向以地平線在下、面向那片天空時為準 */
function dirWord(a,b){const m=centre(ALL),v=makeView(400,400,m.az,m.alt,70),p=v.p(a),q=v.p(b);return DIR[(Math.round(Math.atan2(p[1]-q[1],q[0]-p[0])/D/45)+8)%8];}
const fists=d=>{const n=Math.round(d/5)/2;return n<1?'不到一個拳頭':n%1?`${Math.floor(n)} 個半拳頭`:`${n} 個拳頭`;};
function clue(t){
 if(t==='b2')return'先找三顆排成一直線、靠得很近的星星。那是獵戶座的腰帶，點其中一顆。';
 if(t==='sirius')return`順著腰帶那條線往${dirWord(hv('b2'),hv('sirius'))}方看，大約 ${fists(sep(hv('b2'),hv('sirius')))}遠，最亮的那顆就是天狼星。`;
 if(t==='betelgeuse')return`回到腰帶，往${dirWord(hv('b2'),hv('betelgeuse'))}方看，大約 ${fists(sep(hv('b2'),hv('betelgeuse')))}遠，有一顆橘紅色的星。那是獵戶的肩膀，參宿四。`;
 return`把參宿四和天狼星連起來當一邊，往${dirWord(mix(hv('betelgeuse'),hv('sirius'),.5),hv('procyon'))}方找第三個角，三邊差不多長。那顆是南河三。`;
}
const PRAISE={b2:'對，這就是獵戶座的腰帶。以後找冬天的星星，都從這裡開始。',sirius:'找到天狼星了。它是整個夜空最亮的恆星。',betelgeuse:'對，參宿四。橘紅色是它最好認的地方。',procyon:'找到南河三了，它在小犬座。'};
const esc=s=>s;
function got(){return`<ul class="got">${T3.map(k=>`<li class="${G.found.includes(k)?'on':''}">${NAMES[HIP[k]]}</li>`).join('')}</ul>`;}
function render(focus){
 const st=STAGES[G.stage];$('#place').textContent=G.screen==='play'||G.screen==='clear'?st.place:'';
 if(G.screen==='home'){const s=store.get();panel.innerHTML=`<h1>冬季大三角怎麼找？</h1><p>星星的位置都是真的。玩三關，學會從獵戶座的腰帶出發，找到天狼星、參宿四和南河三。</p>${s.seen?`<p class="say">你在 ${s.seen} 找到過真正的冬季大三角。</p>`:''}<div class="row"><button class="btn" data-a="start">從陽台開始</button>${s.passed?'<button class="btn alt" data-a="last">直接考合歡山</button><button class="text" data-a="task">看今晚任務</button>':''}</div><p class="kh-legal">測試版。過關與找到的紀錄只存在這台裝置。星星資料：<a href="https://github.com/ofrohn/d3-celestial" rel="noopener">d3-celestial</a>。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p>`;}
 if(G.screen==='play'){const t=target(),show=G.stage<2||G.lv>=1;panel.innerHTML=`<h2>${st.title}</h2>${G.say?`<p class="say">${G.say}</p>`:`<p>${st.intro}</p>`}${show?`<p>${clue(t)}</p>`:''}${got()}${t==='b2'?'':`<div class="row"><button class="btn alt" data-a="hint">${G.stage===0?'圈給我看':'給我提示'}</button></div>`}`;}
 if(G.screen==='clear'){const last=G.stage===2;panel.innerHTML=`<h2>${last?(G.hints?'三顆都找到了':'滿天星星也難不倒你'):'三顆連起來，就是冬季大三角'}</h2><p>${last?(G.hints?`這關看了 ${G.hints} 次提示。再考一次，天空會換一個時間。`:'一次提示都沒看。你已經可以到外面找真的了。'):G.stage===0?'三邊差不多長，很接近正三角形。記住順序：腰帶、天狼星、參宿四、南河三。':'天空會隨時間轉動，圖形會歪，但星星之間的位置不會變。'}</p><div class="row">${last?'<button class="btn" data-a="task">看今晚任務</button><button class="btn alt" data-a="last">再考一次</button>':`<button class="btn" data-a="next">${G.stage===0?'去郊外':'上合歡山'}</button>`}</div>`;}
 if(G.screen==='task')renderTask();
 panel.scrollTop=0;if(focus){const h=panel.querySelector('h1,h2');h.tabIndex=-1;h.style.outline='0';h.focus({preventScroll:true});}
}

/* ---------- 玩法 ---------- */
function start(i){G={screen:'play',stage:i,lst:STAGES[i].lst,found:[],belt:i>0,say:'',lv:0,hints:0,miss:0};
 if(i===2)G.lst=54+Math.random()*68;
 const c=centre(ALL);
 if(i===2){view.fov=STAGES[2].fov;view.alt=42;view.az=(c.az+(Math.random()<.5?-1:1)*(95+Math.random()*50)+360)%360;anim=null;paint();}
 else go(c.az,c.alt-(STAGES[i].drop||0),STAGES[i].fov);
 render(true);paint();}
function hint(){G.hints++;G.lv++;G.wrong=null;const t=target();
 if(G.stage===2&&G.lv===2||G.stage<2){const c=centre(ALL);go(c.az,c.alt-(STAGES[G.stage].drop||0),STAGES[G.stage].fov);}
 if(G.stage===2)G.say=G.lv===1?'先拖動天空，找到三顆排成一直線的腰帶。':G.lv===2?'帶你轉到對的方向了。':'就是圈起來的這一顆。';
 else G.say=G.stage===1&&G.lv===1?'畫了一條線給你，順著看過去。':'就是圈起來的這一顆。';
 render();paint();}
function tap(x,y){
 if(G.screen!=='play')return;const v=V(),st=STAGES[G.stage];let best=null,bs=1e9;
 for(const s of stars){if(s.mag>st.lim)break;const h=eq2v(s.ra,s.dec,G.lst);if(h[2]<0)continue;const p=v.p(h);if(!p)continue;const d=Math.hypot(p[0]-x,p[1]-y);if(d>30)continue;const sc=d+s.mag*5;if(sc<bs){bs=sc;best=s;}}
 if(!best)return;
 const key=Object.keys(HIP).find(k=>HIP[k]===best.hip),t=target();G.wrong=null;
 if(t==='b2'&&['b1','b2','b3'].includes(key)){G.belt=true;G.lv=0;G.say=PRAISE.b2;}
 else if(T3.includes(key)&&!G.found.includes(key)&&(G.stage>0||key===t)){G.found.push(key);G.lv=0;G.say=PRAISE[key];
  if(G.found.length===3){G.screen='clear';if(G.stage===2)store.set({passed:1});const c=centre(ALL);go(c.az,c.alt,Math.max(52,Math.min(view.fov,62)));render(true);return;}}
 else if(['b1','b2','b3'].includes(key)&&G.stage>0)G.say='對，這是獵戶座的腰帶，就從這裡出發。';
 else if(G.found.includes(key))G.say=`${NAMES[best.hip]}已經找到了，再找下一顆。`;
 else{G.miss++;G.wrong=best;const n=NAMES[best.hip],a=eq2v(best.ra,best.dec,G.lst),d=sep(a,hv(t));
  const who=['b1','b2','b3'].includes(key)?'這顆在腰帶上，已經找到了':n?`這顆是${n}`:best.mag<2.6?'這顆也算亮，但不是要找的':'這顆太暗了，要找的都是很亮的星';
  G.say=`${who}。${t==='b2'?'要找的是三顆排成一直線的星':G.stage===2?`離${NAMES[HIP[t]]}還有${fists(d)}遠`:`${NAMES[HIP[t]]}在它的${dirWord(a,hv(t))}方，大約 ${fists(d)}遠`}。`;}
 render();paint();}

/* ---------- 今晚任務 ---------- */
const jd=ms=>ms/864e5+2440587.5, lstOf=j=>(((280.46061837+360.98564736629*(j-2451545)+LON)%360)+360)%360;
function moon(j){const d=j-2451545,s=x=>Math.sin(x*D),M=134.963+13.064993*d,E=297.85+12.190749*d,F=93.272+13.22935*d,g=357.528+.9856003*d;
 const lo=218.316+13.176396*d+6.289*s(M)+1.274*s(2*E-M)+.658*s(2*E)-.186*s(g),la=5.128*s(F),sun=280.466+.98564736*d+1.915*s(g),e=23.437;
 const L=lo*D,B=la*D,ra=Math.atan2(Math.sin(L)*Math.cos(e*D)-Math.tan(B)*Math.sin(e*D),Math.cos(L))/D,dec=Math.asin(Math.sin(B)*Math.cos(e*D)+Math.cos(B)*Math.sin(e*D)*Math.sin(L))/D;
 return{ra:(ra+360)%360,dec,lit:(1-Math.cos(B)*Math.cos((lo-sun)*D))/2};}
/* 找今晚 19:00–24:00 三顆都高過 25 度的最早時間；now 可帶入測試 */
function tonight(now=Date.now()){const tw=new Date(now+288e5),y=tw.getUTCFullYear(),m=tw.getUTCMonth(),d=tw.getUTCDate(),nowMin=tw.getUTCHours()*60+tw.getUTCMinutes();
 const base=Date.UTC(y,m,d)-288e5;
 const up=Math.ceil(nowMin/30)*30,qs=[];if(nowMin<300)for(let q=up;q<=300;q+=30)qs.push(q);for(let q=Math.max(1140,up);q<=1440;q+=30)qs.push(q);
 for(const q of qs){const j=jd(base+q*6e4),lst=lstOf(j),a=T3.map(k=>altaz(eq2v(K(k).ra,K(k).dec,lst)));
  if(Math.min(...a.map(x=>x.alt))>25){const mo=moon(j),mv=eq2v(mo.ra,mo.dec,lst);return{date:`${m+1} 月 ${d} 日`,time:q%1440===0?'午夜 12:00':q<=300?`凌晨 ${Math.floor(q/60)||12}:${String(q%60).padStart(2,'0')}`:`晚上 ${Math.floor(q/60)-12}:${String(q%60).padStart(2,'0')}`,lst,moonUp:mv[2]>0,lit:mo.lit,jup:base<Date.UTC(2027,4,1)};}}
 return null;}
const compass=az=>['北','東北','東','東南','南','西南','西','西北'][Math.round(az/45)%8];
function taskInfo(){const t=tonight(),x=t||{lst:75};const keep=G.lst;G.lst=x.lst;
 const b=altaz(hv('b2')),r={t,where:`面向${compass(b.az)}方，抬高大約 ${fists(b.alt)}`,s:dirWord(hv('b2'),hv('sirius')),b:dirWord(hv('b2'),hv('betelgeuse')),p:dirWord(mix(hv('betelgeuse'),hv('sirius'),.5),hv('procyon'))};
 r.c=centre(ALL);r.lst=x.lst;G.lst=keep;return r;}
let cardUrl='';
function renderTask(){const r=taskInfo(),t=r.t;
 panel.innerHTML=`<h2>${t?'今晚任務：找到真的':'下次任務：找到真的'}</h2>${t?'':'<p>今晚剩下的時間看不到完整的冬季大三角。最好找的時候是 12 月到 4 月的晚上。下面是一月晚上的樣子。</p>'}
 <dl>${t?`<dt>時間</dt><dd>${t.date}，${t.time} 以後</dd>`:''}<dt>腰帶</dt><dd>${r.where}</dd><dt>天狼星</dt><dd>腰帶的${r.s}方</dd><dt>參宿四</dt><dd>腰帶的${r.b}方，橘紅色</dd><dt>南河三</dt><dd>前兩顆連線的${r.p}方</dd></dl>
 <p class="muted">手伸直，一個拳頭大約 10 度。方位以台灣中部計算，沒有考慮天氣。星星會移動，出門前再打開這頁，方向會更新。${t&&t.moonUp&&t.lit>.6?'今晚月亮很亮，小星星會看不到，找最亮的就好。':''}${t&&t.jup?'這個冬天木星也很亮，在大三角的東邊，它不太閃爍，別認錯。':''}</p>
 <img class="card" alt="任務圖卡"><div class="row"><a class="btn" id="save" download="冬季大三角任務.png">存成圖片</a><button class="btn alt" data-a="seen">我在外面找到了</button><button class="text" data-a="home">回到開始</button></div><p class="muted">按「存成圖片」沒反應時，長按上面的圖也可以存。</p>`;
 makeCard(r);}
function makeCard(r){const c=document.createElement('canvas');c.width=1080;c.height=1350;const k=c.getContext('2d'),keep=G.lst;G.lst=r.lst;
 const v=makeView(1080,860,r.c.az,r.c.alt-4,60);k.save();k.beginPath();k.rect(0,0,1080,860);k.clip();drawSky(k,v,{scene:'hill',lim:3.6,lst:r.lst,lines:true,unit:2.4});
 const q=T3.map(n=>v.p(hv(n)));k.beginPath();q.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));k.closePath();k.strokeStyle='#ffd27a';k.lineWidth=5;k.stroke();T3.forEach((n,i)=>label(k,q[i],NAMES[HIP[n]],2.3));k.restore();G.lst=keep;
 k.fillStyle='#fffefa';k.fillRect(0,860,1080,490);k.fillStyle='#1d2a3d';k.textAlign='left';k.textBaseline='alphabetic';const F='Huninn,"PingFang TC",sans-serif';
 k.font=`64px ${F}`;k.fillText('去找冬季大三角',70,965);k.font=`38px ${F}`;
 [r.t?`${r.t.date}，${r.t.time} 以後`:'12 月到 4 月的晚上',r.where,`腰帶往${r.s}找天狼星，往${r.b}找參宿四`,'最後補上第三個角：南河三'].forEach((s,i)=>k.fillText(s,70,1045+i*66));
 k.fillStyle='#53607a';k.font=`28px ${F}`;k.fillText('一個拳頭大約 10 度',70,1312);k.textAlign='right';k.fillText('games.knittinghiyori.com/stargazing/winter-triangle',1010,1312);
 c.toBlob(b=>{if(!b||G.screen!=='task')return;URL.revokeObjectURL(cardUrl);cardUrl=URL.createObjectURL(b);const i=panel.querySelector('.card'),a=$('#save');if(i){i.src=cardUrl;a.href=cardUrl;}});}
function showTask(){const r=taskInfo();G={screen:'task',stage:1,lst:r.lst,found:[...T3],belt:true,say:'',lv:0,hints:0,miss:0};go(r.c.az,r.c.alt,58);render(true);paint();}
panel.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
 if(a==='start')start(0);if(a==='last')start(2);if(a==='next')start(G.stage+1);if(a==='hint')hint();if(a==='task')showTask();
 if(a==='seen'){const n=new Date(Date.now()+288e5);store.set({seen:`${n.getUTCFullYear()} 年 ${n.getUTCMonth()+1} 月 ${n.getUTCDate()} 日`});home();}
 if(a==='home')home();});
function home(){G={screen:'home',stage:2,lst:75,found:[],belt:false,say:'',lv:0,hints:0,miss:0};const c=centre(ALL);go(c.az,c.alt-6,74,0);render(true);paint();}

/* ---------- 操作 ---------- */
const pts=new Map();let moved=0,pinch=0;
const pan=(dx,dy)=>{const s=V().s;view.az=(view.az-dx/s/D/Math.max(.35,Math.cos(view.alt*D))+360)%360;view.alt=clamp(view.alt+dy/s/D,4,82);anim=null;paint();};
const zoom=f=>{view.fov=clamp(view.fov*f,28,100);anim=null;paint();};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(!pts.size)moved=0;pts.set(e.pointerId,[e.clientX,e.clientY]);cross=false;pinch=0;});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];pts.set(e.pointerId,n);
 if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;moved=99;return;}
 moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved>7)pan(n[0]-o[0],n[1]-o[1]);});
const up=e=>{if(!pts.delete(e.pointerId))return;pinch=0;if(e.type==='pointerup'&&!pts.size&&moved<=7){const r=cv.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top);}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.07:.935);},{passive:false});
cv.addEventListener('keydown',e=>{const m={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(m)pan(...m);else if(e.key==='+'||e.key==='=')zoom(.9);else if(e.key==='-')zoom(1.1);else if(e.key==='Enter'||e.key===' ')tap(W/2,H/2);else return;e.preventDefault();cross=true;paint();});
cv.addEventListener('blur',()=>{cross=false;paint();});
$('#zin').onclick=()=>zoom(.85);$('#zout').onclick=()=>zoom(1.18);
const night=on=>{document.documentElement.classList.toggle('night',on);$('#night').setAttribute('aria-pressed',on);$('#night').textContent=on?'關閉紅光':'夜間紅光';store.set({night:on?1:0});};
$('#night').onclick=()=>night(!document.documentElement.classList.contains('night'));if(store.get().night)night(true);
function size(){const r=cv.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*q);cv.height=Math.round(H*q);cx.setTransform(q,0,0,q,0,0);draw();if(pulse)paint();}
new ResizeObserver(size).observe(cv);
document.fonts?.ready.then(paint);
home();
