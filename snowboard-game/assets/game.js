{
const $=i=>document.getElementById(i),DUR=45,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// 文字：中文原文就是 key，英日版在頁面放 window.SG_TX 對照
const TX=globalThis.SG_TX||{},_=(k,...a)=>(TX[k]??k).replace(/\{(\d)\}/g,(m,i)=>a[i]);
// ---- 追蹤（只送模式、分數、鏡頭有沒有開成功；不送任何臉部資料）----
const hy=(f,p)=>{try{window.hyGame&&hyGame[f](p)}catch(e){}},ev=(n,p)=>{try{window.hyGame&&hyGame.event(n,p)}catch(e){}};
let done=null;
const ENTRY=/[?&]ref=share/.test(location.search)?'shared':(()=>{try{return localStorage.getItem('hy_snow_v1')?'saved':'direct'}catch(e){return'direct'}})();
addEventListener('click',e=>{if(e.target.closest?.('#g'))hy('start',ENTRY)},true);
// ---- 規則（和畫面分開，方便測試）----
const WX=[{n:_('晴天'),vis:90,v:1,wind:0},{n:_('下雪'),vis:58,v:.94,wind:0},{n:_('大風雪'),vis:44,v:.88,wind:.42},{n:_('夜滑'),vis:48,v:.95,wind:0}];
const OB={tree:{w:.17,h:9,s:_('抱到樹了')},rock:{w:.15,h:.45,s:_('撞到石頭')},log:{w:.4,h:.4,s:_('絆到倒木')},man:{w:.16,h:1.2,s:_('雪人：我招誰惹誰')},down:{w:.2,h:.55,s:_('撞到坐著休息的人')},kick:{w:.27,h:99}};
const FOOT=[_('固定器有扣好嗎？'),_('板子是不是歪了？'),_('手機在震動'),_('雪跑進鞋子了嗎？'),_('我的腳還在嗎？'),_('剛剛壓到什麼？')];
function fresh(w=4,R=Math.random){const a=w<4?w:Math.floor(R()*4),b=w<4?w:(a+1+Math.floor(R()*3))%4,pool=[...FOOT].sort(()=>R()-.5);
 return{R,w:a,w2:b,t:0,D:0,v:10,x:0,tx:0,vx:0,gy:1,lowT:0,low:false,looks:0,h:0,vh:0,air:false,big:false,rot:0,goal:0,rest:0,face:0,hold:0,grab:0,down:0,fd:1,inv:0,falls:0,pts:0,ob:[],next:118,row:0,
 peak:0,px:0,chain:0,cT:0,maxC:0,nB:0,nA:0,best:[_('還沒有招式'),0],cb:{l:[],p:0,k:0,t:0},maxK:0,banks:0,c:{},miss:0,over:0,gr:0,bf:0,pr:false,nose:false,ol:false,say:'',sT:0,pop:'',pT:0,foot:'',tr:[],fx:[],ev:[9,18.5,28,37].map((q,i)=>({a:q+R()*2,s:pool[i]}))}}
const talk=(s,m,d=1.4)=>{s.say=m;s.sT=d};
function gain(s,m,p,trick=true){p=Math.round(p);s.pts+=p;s.pop=`${m} +${p}`;s.pT=1.3;if(trick&&p>s.best[1])s.best=[m,p]}
// 連段：不同招式接著做就加倍，同一串裡用過的招式只算一半，滿 8 招自動結算
const mult=k=>Math.min(4,1+Math.max(0,k-1)*.5);
function trick(s,n,p){const c=s.cb,same=c.l.includes(n);p=Math.round(same?p/2:p);c.l.push(n);s.spun=false;c.p+=p;if(!same)c.k++;c.t=2;s.maxK=Math.max(s.maxK,c.k);s.pop=same?_('{0} 用過了，減半 +{1}',n,p):`${n} +${p}`;s.pT=1.3;if(c.l.length>=8)bank(s)}
function bank(s){const c=s.cb;if(!c.k)return;const x=mult(c.k),p=Math.round(c.p*x);s.pts+=p;if(c.k>1){s.pop=_('連段完成 +{0}',p);s.pT=1.5}if(c.k>2){s.banks++;talk(s,c.l.length>=8?_('滿 8 招，太會了吧！'):c.k>4?_('太會了吧！'):_('漂亮！'))}
 if(p>s.best[1])s.best=[c.l.slice(0,6).join(_('＋'))+(c.l.length>6?_('…共 {0} 招',c.l.length):'')+(x>1?_('，×{0}',x):''),p];s.cb={l:[],p:0,k:0,t:0}}
function fall(s,m,why){s.c[why]=(s.c[why]||0)+1;if(s.cb.k>1){s.pop=_('連段沒了，少拿 {0} 分',Math.round(s.cb.p*mult(s.cb.k)));s.pT=1.6}s.cb={l:[],p:0,k:0,t:0};s.pr=s.ol=false;s.pts=Math.max(0,s.pts-60);s.down=1.4;s.fd=s.x>0?-1:1;s.falls++;s.fx.push([s.t,s.x]);s.h=s.vh=0;s.air=s.big=false;s.rot=s.goal=s.hold=s.grab=s.chain=0;s.vx=0;s.tx=s.x;talk(s,m,1.6);for(const o of s.ob)if(o.d<s.D+24&&o.k!=='kick')o.done=o.gone=true}
function spawn(s){const R=s.R,x=()=>R()*1.8-.9;while(s.next<s.D+115){const d=s.next;s.row++;
  if(s.row%5===3){s.ob.push({k:'kick',x:x()*.7,d});s.next+=56;continue}
  const k=['tree','rock','tree','log','man','down','rock'][Math.floor(R()*7)],a=k==='log'?x()*.6:x();s.ob.push({k,x:a,d});
  if(k!=='log'&&R()<.25+s.t/90){const b=a>0?a-.75-R()*.5:a+.75+R()*.5;if(Math.abs(b)<1)s.ob.push({k:R()<.5?'tree':'rock',x:b,d:d+R()*3})}
  s.next+=Math.max(17,25-s.t*.18)+R()*7}
 while(s.ob.length&&s.ob[0].d<s.D-6)s.ob.shift()}
function step(s,dt,i){s.t+=dt;s.sT-=dt;s.pT-=dt;s.inv-=dt;s.cT-=dt;if(s.t>DUR/2&&s.w!==s.w2){s.w=s.w2;talk(s,_('天氣變了：{0}',WX[s.w].n),1.8)}
 const W=WX[s.w];s.wind=W.wind*Math.sin(s.t*.8);
 const e=s.ev.find(e=>s.t>=e.a&&s.t<e.a+1.5);s.foot=e&&!s.down?e.s:'';
 if(s.down>0){s.down-=dt;s.v=0;if(s.down<=0){s.down=0;s.v=9;s.inv=1.3;s.gy=1;s.lowT=0}}
 else{
  // 視線
  if(i.gy!=null)s.gy=i.gy;else s.gy=clamp(s.gy+(i.up||0)-(e&&!s.air?.7:0)*dt,0,1);
  if(s.gy<.45){s.lowT+=dt;if(!s.low){s.low=true;s.looks++;talk(s,s.looks<2?_('眼睛看前面！'):_('眼睛看前面！第 {0} 次',s.looks))}}else s.lowT=0;if(s.gy>.8)s.low=false;
  // 方向
  const busy=s.goal>s.rot||s.hold>0,c=s.air?.4:busy?.65:1;
  s.tx=clamp(s.tx+((i.dx||0)+(i.steer||0)*1.9*dt)*c+s.wind*dt*(s.air?.4:1),-1.08,1.08);
  const ox=s.x;s.x+=(s.tx-s.x)*Math.min(1,8*dt);s.vx+=((s.x-ox)/dt-s.vx)*Math.min(1,9*dt);
  s.v+=(Math.min(25,15+s.t*.22)*W.v*(Math.abs(s.x)>1.02?.6:1)-s.v)*1.3*dt;const od=s.D;s.D+=s.v*dt;s.pts+=Math.floor(s.D/3)-Math.floor(od/3);
  // 轉彎
  if(!s.air){if(Math.abs(s.vx)>.35){const q=Math.sign(s.vx);if(q!==s.peak){if(s.peak&&Math.abs(s.x-s.px)>.28){s.chain=s.cT>0?s.chain+1:1;s.cT=1.9;s.maxC=Math.max(s.maxC,s.chain);gain(s,s.chain>1?_('S 轉彎 ×{0}',s.chain):_('C 轉彎'),Math.min(50,10*s.chain))}s.peak=q;s.px=s.x}}}
  // 招式
  if(i.jump&&!s.air&&!s.goal){s.ol=s.hold>.25;endPress(s);s.air=true;s.big=false;s.vh=s.ol?5.2:4.3;s.rot=s.goal=s.grab=0}
  if(i.spin){const m=s.air?(s.big?6:2):4;if(s.goal<m*180){if(!s.air){if(!s.goal)s.pr=s.hold>.15;endPress(s)}s.goal+=180;s.rest=0}}
  if(s.rot<s.goal)s.rot=Math.min(s.goal,s.rot+(s.air?500:380)*dt);
  if(s.air){if(i.hold)s.grab+=dt;s.vh-=10*dt;s.h+=s.vh*dt;if(s.h<=0){s.h=0;s.air=false;
    if(s.goal-s.rot>45)fall(s,_('還沒轉完就落地'),'spin');else{const n=s.goal,g=s.grab>.2;s.face=(s.face+n)%360;if(s.big||n||g||s.ol){s.nA+=s.big?1:0;if(g)s.gr++;trick(s,(s.big?_('跳台'):s.ol?_('翹跳'):_('跳躍'))+(n?' '+n:'')+(g?_(' 抓板'):''),(s.big?50:s.ol?25:10)+n/180*40+Math.min(2,s.grab)*60)}s.rot=s.goal=s.grab=0;s.big=s.ol=false}}}
  else if(s.goal){if(s.rot>=s.goal){s.rest+=dt;if(s.rest>.3){s.nB++;if(s.pr)s.bf++;s.face=(s.face+s.goal)%360;trick(s,_(s.pr?'翹轉 {0}':'平花 {0}',s.goal),(s.goal/180*30+(s.goal>360?30:0))*(s.pr?1.4:1));s.spun=true;s.rot=s.goal=0;s.pr=false}}}
  else if(i.hold){if(!s.hold)s.nose=s.cb.l.length>0&&s.spun;s.hold+=dt;if(s.hold>2.2)fall(s,_('翹太久，翻過去了'),'press')}else endPress(s);
  // 碰撞
  for(const o of s.ob){if(o.done||o.d>s.D)continue;o.done=true;const q=OB[o.k],a=Math.abs(s.x-o.x);
   if(o.k==='kick'){if(a<q.w&&!s.air){endPress(s);s.ol=s.pr=false;s.air=s.big=true;s.vh=8.6;s.rot=s.goal=s.grab=0;talk(s,_('飛起來了！'),1)}}
   else if(a<q.w){if(s.h>q.h)s.over++,gain(s,_('飛越障礙'),20,false);else if(s.inv<=0){fall(s,q.s,o.k);break}}
   else if(a<q.w+.1&&s.inv<=0&&!s.air)s.miss++,gain(s,_('驚險閃過'),10,false)}
  if(!s.down&&s.lowT>2.4)fall(s,_('一直看腳，就摔了'),'low')}
 if(s.cb.k&&!s.air&&!s.goal&&!s.hold){s.cb.t-=dt;if(s.cb.t<=0)bank(s)}if(s.t>=DUR)bank(s);
 spawn(s);if(s.tr.length<s.t*6)s.tr.push(s.x);return s.t>=DUR}
function endPress(s){if(s.hold>.35){s.nB++;trick(s,s.nose?_('板頭翹'):_('板尾翹'),s.hold*35)}s.hold=0}
// 結局：越特別的排越前面。先給沒看過的，都看過就給最久沒出現的，重玩才會有新評語
const ENDS=[
 ['pro',s=>s.pts>=2600&&s.falls<=1,_('教練想跟你學'),_('教練默默拿出手機錄影。')],
 ['rag',s=>s.falls>=5,_('雪面測量員'),_('整條雪道，你用身體量過了。')],
 ['combo',s=>s.maxK>=5,_('平花停不下來'),_('別人在滑雪，你在雪上跳舞。')],
 ['clean',s=>!s.falls&&s.looks<=1,_('真的有看前方'),_('教練眼眶濕了。')],
 ['butter',s=>s.bf>=3,_('人體奶油刀'),_('雪面已經抹得很均勻。')],
 ['grab',s=>s.gr>=2,_('空中握手會'),_('板子想問：抓夠了嗎？')],
 ['tree',s=>s.c.tree>=2,_('抱樹協會會員'),_('你和樹之間，好像有話要說。')],
 ['rock',s=>s.c.rock>=2,_('石頭鑑定師'),_('沒錯，這顆也是石頭。')],
 ['top',s=>s.nB>=6&&s.nB>s.nA*3,_('雪道陀螺'),_('轉了這麼多圈，本人表示沒有頭暈。')],
 ['air',s=>s.nA>=5&&s.falls<=3,_('跳台常客'),_('下次落地前，麻煩先通知膝蓋。')],
 ['carve',s=>s.maxC>=6,_('S 型人生'),_('能繞路，就絕不直走。')],
 ['down',s=>s.c.down,_('人間保齡球'),_('人家只是坐下來休息一下。')],
 ['man',s=>s.c.man,_('雪人的天敵'),_('雪人已經去申訴了。')],
 ['log',s=>s.c.log,_('跨欄預賽淘汰'),_('倒木其實可以跳過去。')],
 ['spin',s=>s.c.spin,_('只差 90 度的人'),_('頭轉完了，板子還沒。')],
 ['low',s=>s.c.low,_('固定器檢查員'),_('有扣好，真的有扣好，可以抬頭了。')],
 ['over',s=>s.over>=2,_('直接飛過去派'),_('能用跳的，就不用繞。')],
 ['miss',s=>s.miss>=4,_('擦身而過大師'),_('樹枝有碰到你的外套嗎？')],
 ['plain',s=>!s.nB&&!s.nA&&!s.over,_('來看風景的人'),_('招式按鈕：那我呢？')],
 ['storm',s=>s.w===2&&s.falls<3,_('風雪無阻的人'),_('天氣這麼差，還是滑完了。')],
 ['looks',s=>s.looks>=5,_('雪地考古學家'),_('全程都在看地上，有挖到什麼嗎？')],
 ['peek',s=>s.looks>=2&&s.looks<5,_('只看一眼派'),_('就看一眼。好，再一眼。')],
 ['home',s=>s.falls<3,_('平安下山的人'),_('纜車還在等你，再一趟？')]];
function verdict(s,seen=[]){const m=ENDS.filter(e=>e[1](s)),q=m.find(e=>!seen.includes(e[0]))||[...m].sort((a,b)=>seen.indexOf(a[0])-seen.indexOf(b[0]))[0]||ENDS[ENDS.length-1];return[q[2],q[3],q[0]]}
// ---- 畫面 ----
const LG=document.documentElement.lang.slice(0,2),PATH='snowboard-game'+(LG==='zh'?'':'/'+LG),VL={en:'en-US',ja:'ja-JP'}[LG]||'zh-TW',FF={en:'"Noto Sans"',ja:'"Noto Sans JP"'}[LG]||'"Noto Sans TC"';
let g=$('c').getContext('2d');const cv=$('c'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=1,H=1,s=fresh(0),play=false,last=0,mode=0,cx=0,inp={dx:0,up:0,jump:0,spin:0,hold:0},first=true;
const ro=new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)});ro.observe(cv);
const F=9,HZ=.27,RY=.64,hw=()=>Math.min(W*.44,H*.34),Q=()=>Math.min(W,H*.62)/520;
const P=(x,rel)=>{const k=F/(F+Math.max(-5.5,rel));return[W/2+(x-cx)*hw()*k,H*HZ+H*(RY-HZ)*k,k]};
const poly=(c,...a)=>{g.fillStyle=c;g.beginPath();a.forEach(p=>g.lineTo(p[0],p[1]));g.fill()};
const line=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();a.forEach(p=>g.lineTo(p[0],p[1]));g.stroke()};
const oval=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const box=(c,x,y,w,h,r)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const TH=[{sky:'#2f9bd6',m1:'#8fcbe8',m2:'#fff',sn:'#f7fbfc',ln:'#d3e3ea',tr:'#1f6b4f',t2:'#2f8a66'},{sky:'#7fa9bf',m1:'#a9c6d4',m2:'#e6eff3',sn:'#dfeaef',ln:'#c5d6de',tr:'#2d6455',t2:'#e9f2f5'},{sky:'#8b9eaa',m1:'#9cb0bb',m2:'#b9c8d0',sn:'#cfdce3',ln:'#b8c9d2',tr:'#40645c',t2:'#dde8ed'},{sky:'#0e2140',m1:'#1d3a63',m2:'#5e7fa8',sn:'#a9c0d8',ln:'#8fa9c6',tr:'#123b3d',t2:'#1f5553'}];
const flakes=Array.from({length:130},()=>[Math.random(),Math.random(),.5+Math.random()]);
function thing(k,col){ // 以 1 公尺約 100 單位畫，原點在雪面
 if(k==='tree'){oval('rgba(16,48,63,.18)',14,2,62,12);box('#6b4630',-8,-34,16,36,3);for(const[y,w,h]of[[-24,64,86],[-76,50,78],[-124,35,70]]){poly(col.tr,[-w,y],[0,y-h],[w,y]);poly(col.t2,[-w*.34,y-h*.66],[0,y-h],[w*.34,y-h*.66],[w*.1,y-h*.56],[-w*.12,y-h*.52])}}
 if(k==='rock'){oval('rgba(16,48,63,.18)',8,2,58,11);poly('#66757e',[-50,2],[-38,-32],[-8,-48],[30,-38],[50,2]);poly('#eef5f8',[-38,-32],[-8,-48],[30,-38],[12,-30],[-14,-34])}
 if(k==='log'){oval('rgba(16,48,63,.18)',0,4,140,12);box('#7d5236',-136,-34,272,36,17);oval('#d9a873',-122,-16,14,17);oval('#7d5236',-122,-16,6,8);box('#f3f9fb',-90,-38,190,10,5)}
 if(k==='man'){oval('rgba(16,48,63,.18)',8,2,48,11);oval('#fff',0,-32,42,38);oval('#c8dbe4',12,-24,26,26);oval('#fff',-4,-34,38,36);oval('#fff',0,-88,29,28);oval('#10303f',-10,-92,3.5,4);oval('#10303f',9,-92,3.5,4);poly('#f4581c',[-3,-86],[22,-80],[-2,-79]);line('#e03a4e',9,[-24,-66],[0,-60],[24,-66]);line('#6b4630',5,[-36,-46],[-66,-70]);line('#6b4630',5,[36,-46],[64,-74])}
 if(k==='down'){oval('rgba(16,48,63,.18)',0,3,66,12);box('#2b7a4b',-58,-10,116,12,6);line('#33505e',20,[-24,-12],[-14,-32],[8,-16]);box('#8a4fbf',-22,-66,44,48,14);line('#8a4fbf',12,[18,-52],[42,-78]);oval('#ffc62b',0,-80,21,20);box('#10303f',-20,-82,40,8,3)}}
function scene(){const T=TH[s.w],y=H*HZ,hw1=hw();
 g.fillStyle=T.sky;g.fillRect(0,0,W,y+2);
 if(s.w===0){oval('#ffe27a',W*.82,y*.42,30,30)}if(s.w===3){oval('#f4efd2',W*.82,y*.42,20,20);oval(T.sky,W*.82-9,y*.42-5,18,18);for(let i=0;i<26;i++)oval('#fff',(i*97%100)/100*W,(i*53%90)/100*y,1.3,1.3)}
 const o=-cx*14;poly(T.m1,[0,y],[0,y*.66],[W*.18+o,y*.3],[W*.4+o,y*.72],[W*.62+o,y*.24],[W*.85+o,y*.66],[W,y*.5],[W,y]);
 poly(T.m2,[W*.105+o,y*.427],[W*.18+o,y*.3],[W*.262+o,y*.457],[W*.21+o,y*.42],[W*.16+o,y*.48]);poly(T.m2,[W*.52+o,y*.462],[W*.62+o,y*.24],[W*.735+o,y*.45],[W*.67+o,y*.4],[W*.6+o,y*.48]);
 g.fillStyle=T.sn;g.fillRect(0,y,W,H);
 for(let i=0;i<26;i++){const d=i*5-(s.D%5)-4,a=P(-1.12,d),b=P(1.12,d);if(a[2]>.075)line(T.ln,Math.max(.6,2.6*a[2]),a,b)}
 for(const q of[-1.16,1.16]){for(let i=0;i<9;i++){const d=i*12-(s.D%12)-4,a=P(q,d);line('#f4581c',Math.max(1,6*a[2]),a,[a[0],a[1]-70*Q()*a[2]])}}
 // 雪道外的樹
 const sp=11,n0=Math.floor(s.D/sp);for(let i=9;i>=0;i--)for(const q of[-1,1]){const n=n0+i,r=Math.abs(Math.sin(n*12.9+q*4.1)),d=n*sp-s.D,a=P(q*(1.5+r*.9),d);if(d<-3)continue;put(a,.95+r*.4,()=>thing('tree',T),clamp((120-d)/30,0,1))}}
const put=(a,m,f,al=1)=>{if(al<=0)return;g.save();g.globalAlpha=al;g.translate(a[0],a[1]);const k=a[2]*Q()*m*1.15;g.scale(k,k);f();g.restore()};
const sight=()=>WX[s.w].vis*(s.gy<.6?.32+.68*s.gy/.6:1);
function objects(front){const T=TH[s.w],vis=sight();for(let i=s.ob.length-1;i>=0;i--){const o=s.ob[i],d=o.d-s.D;if(o.gone||(front?d>=0:d<0)||d<-5)continue;const al=clamp((vis-d)/12,0,1);if(al<=0)continue;
  if(o.k==='kick'){const a=P(o.x-.27,d),b=P(o.x+.27,d),c=P(o.x+.23,d+4.5),e=P(o.x-.23,d+4.5),u=95*Q()*c[2];g.globalAlpha=al;poly('#7fa6ba',b,[c[0],c[1]-u],c);poly('#7fa6ba',a,[e[0],e[1]-u],e);poly('#fff',a,b,[c[0],c[1]-u],[e[0],e[1]-u]);line('#f4581c',Math.max(1.5,7*c[2]),a,[e[0],e[1]-u],[c[0],c[1]-u],b);const m=(a[0]+b[0])/2,n=a[1]-(a[1]-e[1]+u)*.35,z=26*Q()*a[2];line('#f4581c',Math.max(1.5,7*a[2]),[m-z,n],[m,n-z*.8],[m+z,n]);g.globalAlpha=1}
  else{const a=P(o.x,d);if(o.k==='log'){const w=OB.log.w*hw()/136/(Q()*1.15);put(a,1,()=>{g.scale(w,1);thing('log',T)},al)}else put(a,1,()=>thing(o.k,T),al)}}}
let trail=[];
function rider(){const q=Q(),[px,py]=P(s.x,0),up=Math.min(s.h,5)*62*q,vx=clamp(s.vx,-2,2);
 if(play&&!s.air&&!s.down)trail.push([s.x,s.D]);trail=trail.filter(p=>p[1]>s.D-5.4&&p[1]<=s.D+.1);if(trail.length>2)line(TH[s.w].ln,11*q,...trail.map(p=>P(p[0],p[1]-s.D)));
 oval('rgba(16,48,63,.2)',px,py+4*q,(62-Math.min(30,s.h*8))*q,11*q);
 g.save();g.translate(px,py-up);g.scale(q,q);
 if(s.down){const a=Math.min(1,(1.4-s.down)*5);g.translate(0,-10*a);g.rotate(s.fd*1.4*a)}
 const th=.42+vx*.75+(s.rot+s.face)*Math.PI/180,ax=Math.sin(th),ay=-Math.cos(th)*.38,pr=s.hold>0||s.pr&&s.goal>0,L1=pr&&s.nose?20:0,lift=pr&&!s.nose?20:0,tuck=s.grab>0&&s.air?26:0;
 const e1=[ax*82,ay*82-lift*.1-L1*1.6],e2=[-ax*82,-ay*82-lift*1.6-L1*.1];
 line('#10303f',21,[e1[0],e1[1]+5],[e2[0],e2[1]+5]);line('#f4581c',18,e1,e2);line('#ffc62b',6,[e1[0]*.86,e1[1]*.86],[e1[0]*.7,e1[1]*.7]);
 g.rotate(clamp(vx*.2,-.36,.36)+(pr?.1*Math.sign(ax||1)*(s.nose?-1:1):0));
 const f1=[ax*38,ay*38-7-L1*.7],f2=[-ax*38,-ay*38-7-lift*.7],hx=pr?ax*(s.nose?-20:20):0,hy=-72+tuck,sy=-128+tuck*1.5,d=1-s.gy;
 const legs=[f1,f2].sort((a,b)=>a[1]-b[1]);
 for(const f of legs){line('#274b5c',24,f,[(f[0]+hx)*.62+vx*3,(f[1]+hy)/2-2],[hx,hy]);oval('#26333a',f[0],f[1]+1,17,13)}
 const arm=(k,o)=>{const lx=ax*66*k+Math.cos(th)*10*k,ly=sy+34+ay*46*k;if(s.grab>0&&s.air&&k<0){line('#d94810',17,[hx,sy+8],[hx-ax*30,sy+44],[f2[0]*.6,f2[1]-4]);oval('#10303f',f2[0]*.6,f2[1]-4,10,10)}else{line('#d94810',17,[hx+ax*14*k,sy+8],[hx+lx*.6+8*k,sy+(ly-sy)*.55-4],[hx+lx+12*k,ly-(s.air?26:8)]);oval('#10303f',hx+lx+12*k,ly-(s.air?26:8),10,10)}};
 const fr=ay>0?1:-1;arm(-fr);
 const bw=23+Math.abs(ax)*7;g.fillStyle='#f4581c';g.beginPath();g.moveTo(hx-bw,sy);g.quadraticCurveTo(hx,sy-14,hx+bw,sy);g.lineTo(hx+bw-4,hy+8);g.quadraticCurveTo(hx,hy+17,hx-bw+4,hy+8);g.fill();
 g.fillStyle='#ff8a4c';g.beginPath();g.moveTo(hx-bw,sy);g.quadraticCurveTo(hx-bw*.6,sy-8,hx-bw*.2,sy-7);g.lineTo(hx-bw*.3,hy+11);g.lineTo(hx-bw+4,hy+8);g.fill();
 arm(fr);
 const X=hx+vx*4,Y=sy-28+d*20,look=Math.cos((s.rot)*Math.PI/180);oval('#f2c29c',X,Y+11,15,13);oval('#10303f',X,Y,26.5,25.5);oval('#fff',X,Y,24,23);
 if(look>-.2)box('#10303f',X-24,Y-1,48,8,3);else{box('#10303f',X-19,Y-8,38,16,7);box('#ffc62b',X-15,Y-5,30,8,4)}
 g.restore();
 if(!s.air&&!s.down&&(Math.abs(s.vx)>.6||s.goal)){for(let i=0;i<7;i++){const a=(s.t*9+i*1.7)%1;oval(s.w===0?'#bcd8e5':'#fff',px-Math.sign(s.vx||1)*(20+a*60+i*4)*q,py-(a*(1-a)*90+i%3*5)*q,(7-a*4)*q,(7-a*4)*q)}}
 if(s.down){for(let i=0;i<3;i++){const a=s.t*4+i*2.1;oval('#ffc62b',px+s.fd*135*q+Math.cos(a)*28*q,py-60*q+Math.sin(a)*10*q,6*q,6*q)}}
 else if(s.gy<.85&&!s.air){const hy2=py+(sy-28+d*20)*q,ty=hy2+(py-hy2)*clamp(1.2-s.gy,0,1);g.setLineDash([2,10]);line('#e03a4e',5,[px,hy2],[px,ty]);g.setLineDash([]);oval('#10303f',px,ty,22,15);oval('#fff',px,ty,18,11);oval('#e03a4e',px,ty,8,8);oval('#10303f',px,ty,4,4)}}
function weather(n){const t=TH[s.w];
 if(s.gy<.6){const a=(.6-s.gy)/.6;g.globalAlpha=a*.9;g.fillStyle='#10303f';g.fillRect(0,0,W,H*.44);g.globalAlpha=1}
 if(s.w===1||s.w===2){const c=s.w===2?130:70,sp=calm?.15:1,wd=s.w===2?(s.wind||0)*1.4:.05;g.fillStyle='#fff';for(let i=0;i<c;i++){const f=flakes[i],y=((f[1]+n/1000*(s.w===2?.55:.22)*f[2]*sp)%1)*H,x=(((f[0]+n/1000*wd*f[2]*sp*.5+f[1]*.3)%1)+1)%1*W;g.beginPath();g.arc(x,y,1.6+f[2]*2,0,7);g.fill()}}}
// ---- 介面 ----
function show(id,on,m){const e=$(id);if(on&&m&&e.textContent!==m)e.textContent=m;e.classList.toggle('on',!!on)}
const lab=(b,m)=>{if(b.firstChild.data!==m)b.firstChild.data=m};
function hint(){if(!first)return'';const c=mode===1;if(s.t<3.2)return c?_('頭轉左右，控制方向'):_('左右滑動，控制方向');if(s.t<6.2)return c?_('張嘴就會跳，微笑是平花'):_('按「跳」試一次，也可以按「平花」');if(s.t<9)return_('接不同的招式，分數加倍');if(s.foot)return c?_('他低頭了！你要看前面'):_('他低頭了！往上滑，讓他抬頭');return''}
function hud(){$('time').textContent=Math.ceil(Math.max(0,DUR-s.t))+_(' 秒');$('pts').textContent=s.pts+_(' 分');$('wx').textContent=WX[s.w].n+(s.w===2&&play?(s.wind>.12?_(' 風往右'):s.wind<-.12?_(' 風往左'):''):'');
 const h=play?hint():'';show('coach',play&&(h||s.sT>0),h||s.say);show('pop',play&&s.pT>0,s.pop);show('foot',play&&s.foot,s.foot);
 const c=s.cb,cn=play&&c.k>0;$('cmb').classList.toggle('on',cn);if(cn){const m=_('{0} 連段　{1} 分 ×{2}',c.k,Math.round(c.p),mult(c.k));if($('cmT').textContent!==m)$('cmT').textContent=m;$('cmB').style.transform=`scaleX(${clamp(c.t/2,0,1)})`}
 lab($('bJ'),s.hold>.25?_('翹跳'):_('跳'));lab($('bS'),s.air?_('轉體'):s.hold>.15||s.pr?_('翹轉'):_('平花'));lab($('bH'),s.air?_('抓板'):_('翹板'))}
let store={};try{store=JSON.parse(localStorage.getItem('hy_snow_v1')||'{}')}catch(e){}
const seenE=()=>Array.isArray(store.e)?store.e:[];
// 挑戰分數：分享網址帶 c=分數，只收合理的整數
const GOAL=(()=>{const n=/^\d{1,5}$/.exec(new URLSearchParams(location.search).get('c')||'');return n?+n[0]:0})();let beat=false;
if(GOAL){$('chal').textContent=_('朋友拿了 {0} 分，換你超越！',GOAL);$('chal').hidden=false}
function finish(){play=false;first=false;$('g').classList.remove('playing');hy('roundEnd',{result:'complete',score:s.pts,item_count:s.nB+s.nA,correct_count:s.maxK});done={pts:s.pts,w:s.w,D:s.D,best:s.best,v:verdict(s,seenE())};$('pad').hidden=true;hud();const v=done.v;store.e=[...seenE().filter(x=>x!==v[2]),v[2]];$('got').textContent=_('結局收集 {0}／{1}',ENDS.filter(e=>store.e.includes(e[0])).length,ENDS.length);$('vs').hidden=!GOAL;if(GOAL)$('vs').textContent=s.pts>GOAL?_('贏了朋友 {0} 分！換你把挑戰傳回去。',s.pts-GOAL):s.pts===GOAL?_('跟朋友同分，再一趟分勝負？'):_('離朋友還差 {0} 分。',GOAL-s.pts);$('name').textContent=v[0];$('line').textContent=v[1];const k='m'+mode;store[k]=Math.max(store[k]||0,s.pts);try{localStorage.setItem('hy_snow_v1',JSON.stringify(store))}catch(e){}
 $('r1').textContent=s.pts;$('r2').textContent=s.falls+_(' 次');$('r3').textContent=store[k];$('best').textContent=_('最佳連段：{0}。下面是你的滑行路線，橘點是摔倒。',s.best[0]+(s.best[1]?_('（{0} 分）',s.best[1]):''));
 const n=s.tr.length-1;$('tr').innerHTML=`<svg viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="${_('滑行路線')}"><polyline points="${s.tr.map((x,i)=>`${(i/n*300).toFixed(1)},${(32+x*26).toFixed(1)}`).join(' ')}" fill="none" stroke="#10303f" stroke-width="3" vector-effect="non-scaling-stroke"/>${s.fx.map(f=>`<ellipse cx="${(f[0]/DUR*300).toFixed(1)}" cy="${(32+f[1]*26).toFixed(1)}" rx="4" ry="5" fill="#f4581c"/>`).join('')}</svg>`;
 $('log').textContent=mode?_('鏡頭數據：每秒辨識 {0} 次，每次 {1} 毫秒；低頭相差 {2} 度，轉頭相差 {3} 度。',(hits/((performance.now()-t0)/1000)).toFixed(0),ms.length?med(ms).toFixed(0):'-',Math.abs(rng.p).toFixed(0),Math.abs(rng.y).toFixed(0)):'';
 $('end').hidden=false;$('end').scrollTop=0;$('again').focus({preventScroll:true})}
function ride(){const w=+document.querySelector('[name=wt]:checked').value;s=fresh(w);trail=[];inp={dx:0,up:0,jump:0,spin:0,hold:0};held.clear();for(const i of['start','end','cal'])$(i).hidden=true;$('pad').hidden=false;$('pad').classList.toggle('c',mode===1);for(const e of document.querySelectorAll('#pad small'))e.hidden=mode!==1;last=0;spoke=0;told='';if(!first)voice(_('出發'));play=true;beat=false;$('g').classList.add('playing');$('g').scrollIntoView({block:'start'});hy('roundStart',{option:mode?'camera':'finger',level:'l0'+w})}
let told='';
function pick(){$('msg').textContent='';$('go').textContent=_('出發');$('goC').textContent=_('開鏡頭，用臉滑')}
function home(m=''){if(play)hy('roundEnd',{result:'quit'});play=false;$('g').classList.remove('playing');$('pad').hidden=true;$('go').disabled=$('goC').disabled=false;for(const i of['end','cal'])$(i).hidden=true;$('start').hidden=false;s=fresh(0);pick();$('msg').textContent=m;hud()}
const go=()=>{if(mode)return beginCam();wake();ride()};
$('go').onclick=()=>{off();mode=0;go()};$('goC').onclick=()=>{mode=1;go()};$('again').onclick=go;$('menu').onclick=()=>{off();home()};
let pt=null;cv.onpointerdown=e=>{pt=[e.pointerId,e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch(_){}};
cv.onpointermove=e=>{if(!pt||pt[0]!==e.pointerId)return;if(mode===0)inp.dx+=(e.clientX-pt[1])/(hw()*.8);inp.up+=Math.max(0,pt[2]-e.clientY)/(H*.16);pt=[e.pointerId,e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=e=>{if(pt&&pt[0]===e.pointerId)pt=null};
const held=new Set();
$('bJ').onpointerdown=()=>{inp.jump=1};$('bS').onpointerdown=()=>{inp.spin=1};$('bH').onpointerdown=()=>held.add('b');for(const n of['pointerup','pointercancel','pointerleave'])$('bH').addEventListener(n,()=>held.delete('b'));
$('pad').oncontextmenu=e=>e.preventDefault();
const keys={};onkeydown=e=>{if(!play)return;if(/^Arrow|^ $|^[zxZX]$/.test(e.key)){e.preventDefault();if(!e.repeat){if(e.key===' ')inp.jump=1;if(/z/i.test(e.key))inp.spin=1;if(/x/i.test(e.key))held.add('k')}keys[e.key]=1}};
onkeyup=e=>{delete keys[e.key];if(/x/i.test(e.key))held.delete('k')};onblur=()=>{for(const k in keys)delete keys[k];held.clear()};
// ---- 鏡頭 ----
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14',MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const v=$('v'),wait=q=>new Promise(r=>setTimeout(r,q)),med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],AX=['p','y','jaw','smile','brow'];
let lm=null,stream=null,ac=null,ang=null,seen=0,base={},rng={p:-15,y:15},vt=-1,ms=[],hits=0,t0=0,mock=null,runId=0,spoke=0,was={};
async function load(){if(lm)return;const m=await import(LIB+'/vision_bundle.mjs'),f=await m.FilesetResolver.forVisionTasks(LIB+'/wasm');
 const mk=d=>m.FaceLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:MODEL,delegate:d},runningMode:'VIDEO',numFaces:1,outputFacialTransformationMatrixes:true,outputFaceBlendshapes:true});
 try{lm=await mk('GPU')}catch(e){lm=await mk('CPU')}}
// 角度與表情。正負號由校正決定，所以不怕鏡頭左右相反
function read(r){const m=r.facialTransformationMatrixes[0]?.data;if(!m)return null;const L=Math.hypot(m[8],m[9],m[10]),A=q=>Math.asin(clamp(q/L,-1,1))*180/Math.PI,b={};for(const c of r.faceBlendshapes[0]?.categories||[])b[c.categoryName]=c.score;const B=n=>b[n]||0;
 return{p:A(m[9]),y:A(m[8])+14*(B('eyeLookOutLeft')+B('eyeLookInRight')-B('eyeLookInLeft')-B('eyeLookOutRight'))/2,jaw:B('jawOpen'),smile:(B('mouthSmileLeft')+B('mouthSmileRight'))/2,brow:B('browInnerUp')}}
function look(){let p=null;if(mock)p=mock();else{if(!lm||!stream||v.readyState<2||v.currentTime===vt)return;vt=v.currentTime;const a=performance.now();p=read(lm.detectForVideo(v,a));ms.push(performance.now()-a);if(ms.length>400)ms.shift()}
 hits++;if(!p)return;if(!ang)ang={...p};else for(const k of AX)ang[k]+=(p[k]-ang[k])*.5;seen=performance.now()}
const lowness=()=>clamp((ang.p-base.p)/rng.p,0,1);
const turn=()=>{const q=clamp((ang.y-base.y)/rng.y,-1.2,1.2),a=Math.abs(q);return a<.18?0:-Math.sign(q)*(a-.18)/.82};
const edge=(k,on)=>{const q=ang[k]-base[k],now=was[k]?q>on*.6:q>on,up=now&&!was[k];was[k]=now;return up};
function beep(f=880,d=.18){if(!ac||!snd)return;const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;a.gain.setValueAtTime(.18,ac.currentTime);a.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(a).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function voice(m){if(!snd)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m);u.lang=VL;u.rate=1.15;speechSynthesis.speak(u)}catch(e){}}
let snd=store.snd!==0;
function wake(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume?.()}catch(e){}}
function sndUI(){$('sndT').innerHTML=snd?_('<b>請打開聲音</b>，教練會用說的提醒你。'):_('<b>聲音已關閉</b>，教練的提醒只會顯示成文字。');$('mute').textContent=snd?_('關閉聲音'):_('打開聲音');$('hear').disabled=!snd;$('hear').style.opacity=snd?1:.4}
$('hear').onclick=()=>{wake();beep();voice(_('聽得到嗎？眼睛看前面！'))};
$('mute').onclick=()=>{snd=!snd;store.snd=snd?1:0;try{localStorage.setItem('hy_snow_v1',JSON.stringify(store));}catch(e){}if(!snd)try{speechSynthesis.cancel()}catch(e){}ev('game_settings',{option:snd?'sound_on':'sound_off'});sndUI()};sndUI();
function off(){runId++;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null;ang=null;play=false;try{speechSynthesis.cancel()}catch(e){}$('cam').hidden=true}
async function sample(id,skip,len){await wait(skip);const a=[],end=performance.now()+len;while(performance.now()<end){if(id!==runId)return null;if(ang&&performance.now()-seen<300)a.push({...ang});await wait(30)}if(a.length<8)return undefined;const o={};for(const k of AX)o[k]=med(a.map(q=>q[k]));return o}
async function beginCam(){const id=++runId;$('msg').textContent='';$('go').disabled=$('goC').disabled=true;$('end').hidden=true;$('start').hidden=false;
 wake();voice(_('準備開始'));
 try{if(!mock){$('goC').textContent=_('請按「允許」使用鏡頭');if(!stream){if(!navigator.mediaDevices?.getUserMedia)throw{name:'NoApi'};const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});if(id!==runId){st.getTracks().forEach(t=>t.stop());return}stream=st;v.srcObject=st;await v.play()}
  $('goC').textContent=_('正在載入辨識工具…');await load();if(id!==runId)return;$('goC').textContent=_('快好了，第一次約 10 秒…');ms=[];const lim=performance.now()+40000;while(ms.length<6){if(id!==runId)return;if(performance.now()>lim)throw{name:'Slow'};await wait(60)}}}
 catch(e){off();ev('snow_camera',{result:({NotAllowedError:'denied',NotFoundError:'no_camera',NotReadableError:'busy',NoApi:'unsupported',Slow:'slow'})[e?.name]||'load_fail'});home(({NotAllowedError:_('鏡頭沒有開啟。如果你是從 Threads、IG 或 LINE 點進來，請改用 Safari 或 Chrome 打開，再按「允許」。也可以先用手指玩。'),NotFoundError:_('找不到鏡頭，請確認有接上鏡頭。'),NotReadableError:_('鏡頭可能正被別的程式使用，請先關掉視訊軟體。'),Slow:_('這台裝置啟動辨識太慢，請關掉其他分頁再試一次。'),NoApi:_('這個瀏覽器不能使用鏡頭，請改用 Safari 或 Chrome，或先用手指玩。')})[e?.name]||_('辨識工具載入失敗，請檢查網路，或先用手指玩。'));return}
 $('start').hidden=true;$('cam').hidden=!!mock;$('cal').hidden=false;s=fresh(0);hud();
 const C=m=>{$('say2').textContent=m;voice(m)},lost=_('看不到你的臉。請讓臉在鏡頭正中間，燈光亮一點。');
 C(_('坐好，看著小人，嘴巴放輕鬆'));const up=await sample(id,1600,1300);if(up===null)return;if(!up)return home(lost);
 C(_('看向左邊'));const le=await sample(id,1500,1100);if(le===null)return;if(!le)return home(lost);beep();
 C(_('低頭看鍵盤或手，聽到兩聲嗶再抬頭'));const dn=await sample(id,2300,1100);if(dn===null)return;beep();setTimeout(beep,220);if(!dn)return home(_('低頭時看不到你的臉。頭不要低那麼多，再試一次。'));
 base=up;rng={p:dn.p-up.p,y:le.y-up.y};if(Math.abs(rng.p)<5)return home(_('低頭和抬頭只差 {0} 度，分不清楚。請低頭多一點再試。',Math.abs(rng.p).toFixed(0)));if(Math.abs(rng.y)<5)return home(_('看左邊和看前面只差 {0} 度，分不清楚。請轉頭多一點再試。',Math.abs(rng.y).toFixed(0)));
 C(_('好，抬頭看前面'));const lim=performance.now()+8000;while(lowness()>.35||Math.abs(turn())>.3){if(id!==runId)return;if(performance.now()>lim)return home(_('偵測不到你看前面，請重新校正一次。'));await wait(40)}
 await wait(700);if(id!==runId)return;ev('snow_camera',{result:'ok'});ms=[];hits=0;spoke=0;was={};t0=performance.now();ride()}
$('off').onclick=()=>{if(play)hy('roundEnd',{result:'quit'});off();home(_('鏡頭已關閉。'))};addEventListener('pagehide',off);
// ---- 成績圖片（在瀏覽器裡畫，不經過伺服器）----
const link=()=>'https://games.knittinghiyori.com/'+PATH+'/?ref=share'+(done?'&c='+done.pts:''),words=()=>done?_('我在雪道上拿了 {0} 分，被封為「{1}」。換你超越：',done.pts,done.v[0]):_('45 秒單板平花小遊戲，看你能接幾招：');
const logo=new Image();logo.src='/icons/logo-knitting-240.webp';
async function drawCard(){const d=done||{pts:0,w:0,D:40,best:[_('還沒有招式'),0],v:[_('平安下山的人'),_('纜車還在等你，再一趟？')]};
 try{await Promise.race([Promise.all([document.fonts.load('900 60px '+FF,d.v[0]+d.best[0]),document.fonts.load('500 30px '+FF,d.v[1]),logo.decode()]),wait(1500)])}catch(e){}
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const k=c.getContext('2d'),keep=[g,W,H,s,cx,trail];
 try{g=k;W=1080;H=1350;cx=0;trail=[];s=Object.assign(fresh(d.w),{air:true,h:1.7,grab:.6,vx:.9,x:-.05,D:d.D,t:1});scene();rider()}finally{[g,W,H,s,cx,trail]=keep}
 const T=(m,x,y,z,w=900,col='#10303f',al='left')=>{k.font=`${w} ${z}px ${FF},"PingFang TC",sans-serif`;k.fillStyle=col;k.textAlign=al;k.fillText(m,x,y)};
 k.fillStyle='#fff';k.beginPath();k.roundRect(0,850,1080,520,[48,48,0,0]);k.fill();
 k.save();k.globalAlpha=.07;k.translate(540,1080);k.rotate(-.2);T(_('編織日和'),0,40,LG==='en'?150:230,900,'#10303f','center');k.restore();
 k.fillStyle='#10303f';k.beginPath();k.font=`900 36px ${FF},sans-serif`;const nm=_('眼睛看前方・單板平花');k.roundRect(48,44,k.measureText(nm).width+44,72,18);k.fill();T(nm,70,92,36,900,'#fff');
 T(d.v[0],56,952,d.v[0].length>(LG==='en'?22:12)?60:76,900,'#c93f0b');T(d.v[1],56,1008,34,500);
 T(String(d.pts),56,1130,112);const nw=k.measureText(String(d.pts)).width;T(_('分'),72+nw,1130,44);
 let m=_('最佳連段：')+d.best[0],y=1186;k.font=`500 32px ${FF},"PingFang TC",sans-serif`;let ln='';const rows=[];for(const ch of LG==='en'?m.split(/(?<= )/):m){if(k.measureText(ln+ch).width>960){rows.push(ln);ln=''}ln+=ch}rows.push(ln);rows.slice(0,2).forEach((r,i)=>T(i===1&&rows.length>2?r.slice(0,-1)+'…':r,56,y+i*42,32,500));
 k.fillStyle='#ffc62b';k.fillRect(0,1256,1080,94);if(logo.complete&&logo.naturalWidth)k.drawImage(logo,48,1271,64,64);T(_('編織日和・小遊戲'),130,1315,32);T('games.knittinghiyori.com/'+PATH,1036,1314,27,500,'#10303f','right');
 return c}
const blob=async()=>{const c=await drawCard();return new Promise(r=>c.toBlob(r,'image/jpeg',.92))},fname=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`snowboard-game-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.jpg`};
try{if(navigator.canShare?.({files:[new File(['x'],'a.jpg',{type:'image/jpeg'})]}))$('imgS').hidden=false}catch(e){}
$('imgS').onclick=async()=>{try{await navigator.share({files:[new File([await blob()],fname(),{type:'image/jpeg'})],text:words()+' '+link()});ev('share',{method:'native',content_type:'result'})}catch(e){if(e?.name==='AbortError')ev('share_cancel',{method:'native',content_type:'result'})}};
$('imgD').onclick=async()=>{const a=document.createElement('a'),u=URL.createObjectURL(await blob());a.href=u;a.download=fname();a.click();setTimeout(()=>URL.revokeObjectURL(u),9000);ev('export',{method:'image',content_type:'result'})};
const copy=async(b,type)=>{const o=b.textContent;try{await navigator.clipboard.writeText(words()+' '+link());b.textContent=_('已複製');ev('share',{method:'copy_link',content_type:type})}catch(e){b.textContent=_('複製失敗')}setTimeout(()=>{b.textContent=o},1600)};
$('cpy').onclick=()=>copy($('cpy'),'result');
document.querySelectorAll('.sg-share [data-share]').forEach(b=>b.onclick=()=>{const m=b.dataset.share,q=encodeURIComponent;if(m==='copy_link')return copy(b,done?'result':'game');open(m==='x'?'https://twitter.com/intent/tweet?text='+q(words())+'&url='+q(link()):m==='line'?'https://social-plugins.line.me/lineit/share?url='+q(link())+'&text='+q(words()):'https://www.threads.net/intent/post?text='+q(words()+' '+link()),'_blank','noopener');ev('share',{method:m,content_type:done?'result':'game'})});
let seenG=true;new IntersectionObserver(e=>{seenG=e[0].isIntersecting}).observe($('g'));
document.querySelectorAll('[data-lang-link]').forEach(a=>a.addEventListener('click',()=>ev('lang_switch',{source:'header',from_lang:{en:'en',ja:'ja'}[LG]||'zh-Hant'})));
document.querySelectorAll('.page-about details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)ev('faq_open',{option:d.dataset.q})}));
// ---- 主迴圈 ----
function frame(n){const dt=last?Math.min(.05,(n-last)/1000):0;last=n;if(mode===1)look();const lost=mode===1&&performance.now()-seen>700;
 if(mode===1&&ang&&!$('cam').hidden){const q=play?turn():0;$('deg').textContent=lost?_('看不到臉'):!play?_('偵測中'):lowness()>.5?_('低頭'):q<-.15?_('往左'):q>.15?_('往右'):_('看前方')}
 if(play&&dt){if(lost)show('coach',true,_('看不到你的臉，先暫停'));else{
   const i={dx:inp.dx,up:inp.up+(keys.ArrowUp?2.2*dt:0),steer:(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),jump:inp.jump,spin:inp.spin,hold:held.size>0};
   if(mode===1){i.steer+=turn();i.gy=1-lowness();if(edge('jaw',.3))i.jump=1;if(edge('smile',.35))i.spin=1;edge('brow',.3);if(was.brow)i.hold=true}
   inp.dx=inp.up=inp.jump=inp.spin=0;const f=s.falls,bk=s.banks,done=step(s,dt,i);
   const tip=s.t<9?hint():'';if(s.falls>f){spoke=s.looks;voice(s.say)}else if(s.banks>bk)voice(s.say);else if(s.looks>spoke){spoke=s.looks;beep(300,.25);voice(_('眼睛看前面'))}else if(tip&&tip!==told){told=tip;voice(tip)}
   if(GOAL&&!beat&&s.pts>GOAL){beat=true;talk(s,_('超越朋友了！'),1.6)}$('bJ').classList.toggle('hit',s.air);$('bS').classList.toggle('hit',s.goal>0);$('bH').classList.toggle('hit',s.hold>0||s.grab>0&&s.air);hud();if(done)finish()}}
 else if(!play&&!calm)s.D+=dt*5;
 if(!play&&!seenG){requestAnimationFrame(frame);return}cx+=(s.x*.45-cx)*.12;scene();objects(false);rider();objects(true);weather(n);requestAnimationFrame(frame)}
pick();
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__t={card:()=>drawCard(),fresh,step,verdict,OB,WX,get s(){return s},set s(q){s=q},set mock(f){mock=f},load,read,get lm(){return lm}};
requestAnimationFrame(frame);
}
