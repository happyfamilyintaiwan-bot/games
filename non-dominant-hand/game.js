/* 線在散步：流程、畫面、10 天進度、每日總結圖。計分在 trace.js */
(function(){
const {route,tracer,result,dist,BX,BY,BW,BH}=LineTrace;
const $=i=>document.getElementById(i),KEY='hy_line_v1',URL_='https://games.knittinghiyori.com/non-dominant-hand/',DAYS=10;
const PLAN=['按電梯','嗶悠遊卡','撕發票','擠牙膏','刷牙，最後用慣用手補刷','用夾子夾麵包','綁垃圾袋','用湯匙挖布丁','夾一顆花生','寫自己的名字'];
const MORE=['拿超商取貨的包裹','開鐵門的鎖','把吸管戳進冷的手搖飲（杯子放桌上）','在便利貼寫自己的名字','摺一個小紙盒裝果皮','剝橘子'];
const fresh=()=>({v:1,side:null,base:null,days:[],runs:[]});
/* days[k]＝第 k+1 天：{date,run,task,did}；run＝那天最高分的一次：{total,acc,smo,spd,trail} */
let S=fresh();try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.v===1)S=Object.assign(fresh(),o)}catch(e){}
const saved=!!S.base;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}};
const pad2=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())};
const flipSide=s=>s==='R'?'L':'R',hand=s=>s==='R'?'右手':'左手',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let role='dom',T=null,finger=null,open=0,shot=null,kind='';
const side=()=>role==='dom'?S.side:flipSide(S.side),who=r=>r==='dom'?'慣用手':'另一隻手';
const pct=r=>Math.round(r.total/Math.max(1,S.base.total)*100);
/* 今天是第幾天（從 0 算）；10 天做完、又過了一天就回傳 -1 */
function dayNow(){const n=S.days.length;if(n&&S.days[n-1].date===today())return n-1;return n<DAYS?n:-1}
const ev=(name,p)=>{try{window.hyGame.event(name,p)}catch(e){}};
const lv=()=>{const d=dayNow();return'l'+pad2(d<0?DAYS:d+1)};

/* ---------- 畫線 ---------- */
function poly(g,p){g.beginPath();let pen=false;for(const q of p){if(!q){pen=false;continue}g[pen?'lineTo':'moveTo'](q[0],q[1]);pen=true}}
function stroke(g,p,c,w,dash){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.setLineDash(dash||[]);poly(g,p);g.stroke();g.setLineDash([])}
function yarn(g,p){
  stroke(g,p,'#b9a98a',10);stroke(g,p,'#fff3da',8);
  g.strokeStyle='rgba(176,143,92,.75)';g.lineWidth=1.6;g.beginPath();let need=3;
  for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k];if(!a||!b)continue;const L=dist(a,b);if(!L)continue;const x=(b[0]-a[0])/L,y=(b[1]-a[1])/L;let s=need;
    for(;s<=L;s+=5){const cx=a[0]+x*s,cy=a[1]+y*s;g.moveTo(cx-x*2.2-y*3,cy-y*2.2+x*3);g.lineTo(cx+x*2.2+y*3,cy+y*2.2-x*3)}need=s-L}
  g.stroke()}
function face(g,flip){
  const X=x=>flip?2*BX+BW-x:x;g.fillStyle=g.strokeStyle='#1c2c50';g.lineWidth=2.4;g.lineCap=g.lineJoin='round';
  for(const x of[94,136]){g.beginPath();g.ellipse(X(x),154,4,5.5,0,0,7);g.fill()}
  g.beginPath();g.moveTo(X(110),167);g.lineTo(X(120),167);g.lineTo(X(115),172);g.closePath();g.fill();
  g.beginPath();g.moveTo(X(115),172);g.quadraticCurveTo(X(110),182,X(103),177);g.moveTo(X(115),172);g.quadraticCurveTo(X(120),182,X(127),177);
  for(const[a,b,c,d]of[[82,170,64,166],[82,176,65,178],[148,170,166,166],[148,176,165,178]]){g.moveTo(X(a),b);g.lineTo(X(c),d)}g.stroke()}
/* 在 (x,y) 畫一格寬 w 的圖；trail＝[x,y,走到哪]，null 代表中間放開 */
function scene(g,x,y,w,flip,trail,o){
  const k=w/BW,P=route(flip);g.save();g.beginPath();if(g.roundRect)g.roundRect(x,y,w,w*BH/BW,w*.05);else g.rect(x,y,w,w*BH/BW);g.clip();
  g.translate(x-BX*k,y-BY*k);g.scale(k,k);
  g.fillStyle='#34548f';g.fillRect(BX,BY,BW,BH);g.strokeStyle='rgba(255,255,255,.055)';g.lineWidth=1;g.beginPath();
  for(let a=BX;a<BX+BW;a+=4){g.moveTo(a,BY);g.lineTo(a,BY+BH)}for(let b=BY;b<BY+BH;b+=4){g.moveTo(BX,b);g.lineTo(BX+BW,b)}g.stroke();
  if(!o.done){stroke(g,P,'rgba(255,255,255,.22)',26);stroke(g,P,'#dfe8fb',2.4,[9,6])}
  else{const b=trail.filter(q=>q&&q[2]<=P.body);
    if(b.length>2){g.save();poly(g,b);g.closePath();g.clip();g.fillStyle='#f0866f';g.fillRect(BX,BY,BW,BH);g.strokeStyle='#ffb3a1';g.lineWidth=3.2;g.lineCap='round';g.beginPath();
      for(let v=BY;v<BY+BH;v+=8)for(let u=BX;u<BX+BW;u+=11){g.moveTo(u-3.6,v);g.lineTo(u,v+6);g.lineTo(u+3.6,v)}g.stroke();g.restore()}}
  if(trail.length>1)yarn(g,trail);
  if(o.done)face(g,flip);
  if(o.at!=null&&!o.done&&!o.down){
    const a=P[o.at],b=P[Math.min(P.length-1,o.at+16)],c=P[Math.min(P.length-1,o.at+13)];
    g.fillStyle='#ffb3a1';g.beginPath();g.arc(a[0],a[1],11,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
    g.translate(b[0],b[1]);g.rotate(Math.atan2(b[1]-c[1],b[0]-c[0]));g.beginPath();g.moveTo(9,0);g.lineTo(-5,-8);g.lineTo(-5,8);g.fill()}
  g.restore()}
function paint(cv,flip,trail,o){
  const w=cv.clientWidth;if(!w)return;const r=Math.min(3,devicePixelRatio||1),W=Math.round(w*r),H=Math.round(w*BH/BW*r);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cv.style.height=w*BH/BW+'px';
  const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);scene(g,0,0,W,flip,trail,o||{})}
function trailOf(t,gap){const o=[];t.strokes.forEach((s,i)=>{if(i)o.push(null);let l=null;for(const p of s)if(!l||dist(l,p)>gap){o.push([+p[0].toFixed(1),+p[1].toFixed(1),p[3]]);l=p}});return o}
function draw(){if(S.side)paint($('pad'),side()==='L',trailOf(T,1.5),{at:T.i,done:T.done,down:T.down});else paint($('pad'),false,[])}
let queued=false;const later=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw()})}};

/* ---------- 流程 ---------- */
function ready(){
  finger=null;$('ask').hidden=!!S.side;$('next').hidden=$('redo').hidden=true;$('swap').hidden=!(S.side&&!S.base);
  if(!S.side){$('now').textContent='先選你的慣用手';$('tip').textContent='手機或平板平放在桌上，用食指或觸控筆描。';draw();return}
  T=tracer(route(side()==='L'));
  const d=dayNow(),again=S.base&&d>=0&&S.days[d];
  $('now').textContent=(d<0?'自由練習':`第 ${d+1} 天`)+`｜${who(role)}（${hand(side())}）`;
  $('tip').textContent=d<0?'10 天做完了，可以繼續描，但不會改紀錄。':again?'今天描過了，再描會留下比較高分的那次。':'用食指或觸控筆，從圓點出發，沿著路線描。';
  draw()}
function finish(){
  const r=result(T),run={total:r.total,acc:r.acc,smo:r.smo,spd:r.spd,trail:trailOf(T,2.5)};
  S.runs.push([role==='dom'?1:2,S.side,r.total,r.d,r.j,r.sec,r.outs,T.input||'']);if(S.runs.length>60)S.runs.shift();
  const level=lv();$('redo').hidden=false;$('next').hidden=false;$('swap').hidden=true;
  if(role==='dom'){S.base=run;$('now').textContent='慣用手描好了，拿它當標準';$('tip').textContent='換另一隻手，這次貓咪會左右相反。';$('next').textContent=`換${hand(flipSide(S.side))}描`}
  else{
    const d=dayNow(),p=pct(run);let note='下面可以下載今天的總結。';
    if(d<0)note='10 天做完了，這次不會改紀錄。';
    else if(!S.days[d])S.days[d]={date:today(),run,task:PLAN[d],did:false};
    else if(run.total>S.days[d].run.total){S.days[d].run=run;note='比今天前一次高，已經換成這次。'}
    else note='今天最好的那次還留著。';
    if(d>=0)open=d;
    $('now').textContent=`另一隻手追上了 ${p}%`;$('tip').textContent=note;$('next').textContent='看今天的總結'}
  try{window.hyGame.roundEnd({result:'complete',score:r.total})}catch(e){}
  if(role!=='dom'&&S.days.length===DAYS&&S.days[DAYS-1].date===today())ev('ndh_ten_days',{level});
  $('warn').hidden=save();draw();board()}

/* ---------- 10 天紀錄 ---------- */
const word=p=>p>=100?'今天是另一隻手的主場。':p>=90?'兩隻手快要分不出來了。':p>=60?'有點歪，但看得出來是貓。':'歪得很有個性，明天再來。';
function board(){
  const n=S.days.length;$('board').hidden=!n;if(!n)return;open=Math.min(open,n-1);
  const D=S.days[open],p=pct(D.run),top=Math.max(100,...S.days.map(x=>pct(x.run)));
  $('bars10').innerHTML=Array.from({length:DAYS},(_,k)=>{const x=S.days[k];
    return x?`<button data-d="${k}" aria-pressed="${k===open}" aria-label="第 ${k+1} 天，追上 ${pct(x.run)}%"><b>${pct(x.run)}</b><i style="height:${Math.max(6,pct(x.run)/top*64)}px"></i><span>${k+1}</span></button>`:`<div><i></i><span>${k+1}</span></div>`}).join('');
  $('left').textContent=n<DAYS?`完成 ${n} 天，還有 ${DAYS-n} 天。漏掉一天沒關係，下次接著做。`:'10 天都完成了！';
  $('title').textContent=`第 ${open+1} 天，另一隻手追上了`;$('big').textContent=p+'%';$('say').textContent=word(p);
  $('f1').textContent=`慣用手 ${S.base.total} 分`;$('f2').textContent=`另一隻手 ${D.run.total} 分`;
  paint($('c1'),S.side==='L',S.base.trail,{done:true});paint($('c2'),S.side==='R',D.run.trail,{done:true});
  $('bars').innerHTML=[['準','acc'],['順','smo'],['快','spd']].map(([t,k])=>`<div><span>${t}</span><i style="width:${Math.max(2,+D.run[k])}%"></i><span>${+D.run[k]}</span></div>`).join('');
  $('task').textContent=D.task;$('did').checked=!!D.did;
  $('mkday').textContent=`下載第 ${open+1} 天總結`;
  $('mkcmp').hidden=n<2;$('mkcmp').textContent=`下載第 1 天和第 ${n} 天對照`;
  if(shot&&shot.key!==kind+open+n+D.run.total+D.did+D.task)hideShot()}
function hideShot(){if(shot){URL.revokeObjectURL(shot.url);shot=null}$('shot').hidden=true}

/* ---------- 總結圖 1080×1350（games 規範 6-1） ---------- */
const FF='"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
const logo=new Image();logo.src='/icons/logo-knitting-240.webp';
function text(g,s,x,y,size,o){o=o||{};g.font=(o.w||700)+' '+size+'px '+FF;while(o.max&&g.measureText(s).width>o.max&&size>20)g.font=(o.w||700)+' '+(size-=2)+'px '+FF;g.textAlign=o.a||'center';g.fillStyle=o.c||'#fff';g.fillText(s,x,y)}
function frame(g,date){
  g.fillStyle='#27437a';g.fillRect(0,0,1080,1350);
  g.save();g.translate(540,640);g.rotate(-.42);g.globalAlpha=.08;text(g,'編織日和',0,0,250);text(g,'games.knittinghiyori.com',0,90,62);g.restore();
  text(g,'線在散步',64,100,46,{a:'left'});text(g,date,1016,100,34,{a:'right',w:500,c:'#dfe8fb'});
  g.fillStyle='#e9c46a';g.fillRect(0,1230,1080,120);
  if(logo.complete&&logo.naturalWidth)g.drawImage(logo,48,1246,88,88);
  text(g,'編織日和・小遊戲',156,1284,32,{a:'left',c:'#1c2c50'});text(g,'games.knittinghiyori.com/non-dominant-hand',156,1322,26,{a:'left',w:500,c:'#1c2c50'});
  text(g,'免費玩 →',1032,1302,34,{a:'right',c:'#1c2c50'})}
const dot=d=>d.replace(/-/g,'.');
function dayCard(g,k){
  const D=S.days[k],p=pct(D.run);frame(g,dot(D.date));
  text(g,`第 ${k+1} 天｜我的另一隻手，追上了`,540,206,46,{max:960});text(g,p+'%',540,420,220,{w:800});text(g,word(p),540,494,40,{w:500,c:'#dfe8fb'});
  scene(g,64,540,460,S.side==='L',S.base.trail,{done:true});scene(g,556,540,460,S.side==='R',D.run.trail,{done:true});
  text(g,`慣用手（${hand(S.side)}）`,294,1036,34);text(g,`另一隻手（${hand(flipSide(S.side))}）`,786,1036,34);
  text(g,`準 ${D.run.acc}　順 ${D.run.smo}　快 ${D.run.spd}`,540,1110,38);
  text(g,(D.did?'今天也換手做了：':'今天的換手任務：')+D.task,540,1176,34,{w:500,c:'#ffd0c4',max:960})}
function cmpCard(g){
  const n=S.days.length,A=S.days[0],B=S.days[n-1],a=pct(A.run),b=pct(B.run);frame(g,dot(A.date)+' → '+dot(B.date).slice(5));
  text(g,`另一隻手，第 1 天和第 ${n} 天`,540,216,52,{max:960});
  text(g,a+'%',294,400,136,{w:800});text(g,'→',540,384,72);text(g,b+'%',786,400,136,{w:800});
  scene(g,64,460,460,S.side==='R',A.run.trail,{done:true});scene(g,556,460,460,S.side==='R',B.run.trail,{done:true});
  text(g,'第 1 天',294,960,38);text(g,`第 ${n} 天`,786,960,38);
  text(g,b>a?`多追上了 ${b-a}%`:b===a?'一樣穩，線還在散步':'今天繞了點路，還是走完了',540,1062,56,{c:'#ffd0c4',max:960});
  text(g,`準 ${A.run.acc} → ${B.run.acc}　順 ${A.run.smo} → ${B.run.smo}　快 ${A.run.spd} → ${B.run.spd}`,540,1146,36,{w:500,max:960})}
function make(which){
  hideShot();kind=which;const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const g=cv.getContext('2d'),n=S.days.length,k=open,D=S.days[k];
  which==='day'?dayCard(g,k):cmpCard(g);
  const name=which==='day'?`non-dominant-hand-day${pad2(k+1)}-${D.date}.jpg`:`non-dominant-hand-day01-vs-day${pad2(n)}-${S.days[n-1].date}.jpg`;
  cv.toBlob(b=>{
    if(!b){$('shottip').textContent='這個瀏覽器做不出圖片，請直接截圖。';$('shot').hidden=false;return}
    shot={url:URL.createObjectURL(b),name,file:null,key:which+k+n+D.run.total+D.did+D.task};
    try{shot.file=new File([b],name,{type:'image/jpeg'})}catch(e){}
    $('pic').src=shot.url;$('pic').alt=which==='day'?`第 ${k+1} 天總結圖`:`第 1 天和第 ${n} 天對照圖`;
    $('dl').href=shot.url;$('dl').download=name;
    let can=false;try{can=!!(shot.file&&navigator.canShare&&navigator.canShare({files:[shot.file]}))}catch(e){}$('sharepic').hidden=!can;
    $('shottip').textContent=can?'按「儲存或分享」就能存到相簿。沒反應時，長按圖片儲存。':'如果沒有開始下載，按一次「下載圖片」，或長按圖片儲存。';
    $('shot').hidden=false;$('shot').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});
    if(!can){$('dl').click()}
  },'image/jpeg',.92)}

/* ---------- 操作 ---------- */
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#app')&&!e.target.closest('[data-cta]'))try{window.hyGame.start(/[?&]ref=share/.test(location.search)?'shared':saved?'saved':'direct')}catch(x){}},true);
const pad=$('pad'),at=e=>{const b=pad.getBoundingClientRect();return[BX+(e.clientX-b.left)/b.width*BW,BY+(e.clientY-b.top)/b.height*BH]};
const STEADY='穩穩地描，不要出線。';
pad.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
pad.addEventListener('pointerdown',e=>{
  if(!S.side||finger!==null||T.done||e.button>0)return;e.preventDefault();
  const first=!T.strokes.length;
  if(!T.start(at(e),e.timeStamp)){$('tip').textContent='先按住圓點，再開始描。';return}
  if(first)try{window.hyGame.roundStart({option:role==='dom'?'dominant':'other',level:lv()})}catch(x){}
  T.input=e.pointerType;finger=e.pointerId;try{pad.setPointerCapture(finger)}catch(x){}
  $('redo').hidden=false;$('swap').hidden=true;$('tip').textContent=STEADY;later()});
pad.addEventListener('pointermove',e=>{
  if(e.pointerId!==finger)return;
  const l=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of l.length?l:[e])T.move(at(q),q.timeStamp);
  if(T.done){finger=null;finish();return}
  const m=T.off?'跑太遠了，回到剛剛的線上。':STEADY;if($('tip').textContent!==m)$('tip').textContent=m;later()});
const up=e=>{if(e.pointerId!==finger)return;finger=null;T.lift();$('tip').textContent='手放開了，按住圓點接著描。';later()};
pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);

const pick=s=>{S.side=s;role='dom';save();ready()};
$('pickL').onclick=()=>pick('L');$('pickR').onclick=()=>pick('R');
$('swap').onclick=()=>{S.side=null;save();ready()};
$('redo').onclick=ready;
$('next').onclick=()=>{if(role==='dom'){role='oth';ready();return}$('board').scrollIntoView({behavior:calm()?'auto':'smooth'})};
$('bars10').onclick=e=>{const b=e.target.closest('[data-d]');if(b){open=+b.dataset.d;board();$('bars10').querySelector(`[data-d="${open}"]`).focus()}};
$('did').onchange=e=>{const D=S.days[open];D.did=e.target.checked;save();if(D.did)ev('ndh_task_done',{level:'l'+pad2(open+1)});board()};
$('other').onclick=()=>{const D=S.days[open],a=PLAN.concat(MORE);D.task=a[(a.indexOf(D.task)+1+Math.floor(Math.random()*(a.length-1)))%a.length];D.did=false;save();board()};
$('mkday').onclick=()=>make('day');$('mkcmp').onclick=()=>make('cmp');
$('dl').onclick=()=>ev('export',{method:'image',content_type:'result',option:kind});
$('sharepic').onclick=async()=>{try{await navigator.share({files:[shot.file],text:'我的另一隻手在練習散步。你的呢？ '+URL_+'?ref=share'});window.hyGame.share('native','result')}catch(e){if(e&&e.name==='AbortError')ev('share_cancel',{method:'native',content_type:'result'})}};
document.querySelectorAll('[data-share="copy_link"]').forEach(b=>b.onclick=async()=>{const t=b.textContent;try{await navigator.clipboard.writeText(URL_+'?ref=share');b.textContent='已複製連結';window.hyGame.share('copy_link',S.days.length?'result':'game')}catch(e){b.textContent='請複製上方網址'}setTimeout(()=>b.textContent=t,2000)});
$('reset').onclick=()=>{$('sure').hidden=false;$('yes').focus()};$('no').onclick=()=>{$('sure').hidden=true;$('reset').focus()};
$('yes').onclick=()=>{S=fresh();role='dom';open=0;hideShot();save();$('sure').hidden=true;$('settings').open=false;board();ready();scrollTo(0,0)};
$('play').onclick=()=>scrollTo({top:0,behavior:calm()?'auto':'smooth'});
/* ?test=1：給我們調整計分用，玩家看不到 */
if(/[?&]test=1/.test(location.search)){$('test').hidden=false;$('copytest').onclick=async()=>{const t=['手\t慣用\t總分\t偏離\t頓挫\t秒\t出線\t輸入',...S.runs.map(r=>[r[0]===1?'慣用手':'另一隻手',r[1],...r.slice(2)].join('\t'))].join('\n');$('testlog').textContent=t;try{await navigator.clipboard.writeText(t);$('copytest').textContent='已複製'}catch(e){}}}

role=S.base?'oth':'dom';open=Math.max(0,S.days.length-1);ready();board();
/* 開著過夜：回到頁面時重算今天是第幾天 */
let opened=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==opened){opened=today();if(finger===null&&T&&!T.strokes.length||T&&T.done)ready()}});
new ResizeObserver(()=>{later();board()}).observe($('stage'));
})();
