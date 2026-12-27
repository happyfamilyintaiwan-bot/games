/* 今日 A 音（2026-12-26 Alison）：九語共用。文字在各頁的 window.DA_TEXT。
   一局＝2 題暖身（不計分）＋10 題。計分題不給標準音，題目之間用雜音和不相干的音打斷短期記憶。 */
(function(){
var T=window.DA_TEXT, KEY='ap-daily-a-v1', CENTS=[50,35,25,15,10,6], N=10, CH_N=8, CH_PASS=7, CH_LV=4;
var $=function(i){return document.getElementById(i)};
function F(s){var a=arguments;return String(s).replace(/\{(\d)\}/g,function(m,i){return a[+i+1]})}
function ev(n,p){try{if(window.hyGame)window.hyGame.event(n,p)}catch(e){}}
function hg(){return window.hyGame||null}
function pad(n){return String(n).padStart(2,'0')}
function dkey(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function back(n){var d=new Date();d.setDate(d.getDate()-n);return dkey(d)}
function fresh(){return{lv:0,run:0,miss:0,log:{},inst:'high',ch:0}}
var S=fresh();try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function level(){return 'l'+pad(S.lv+1)}
window.addEventListener('click',function(e){if(Object.keys(S.log).length&&e.target.closest&&e.target.closest('#room')){var h=hg();if(h)h.start('saved')}},true);
try{if(/[?&]ref=share/.test(location.search)&&hg())hg().start('shared')}catch(e){}

/* ---------- 聲音：合成的拉弦聲。偏高偏低只改頻率，音量和音色完全一樣，不能靠別的線索猜 ---------- */
var ctx=null,master=null,wave=null,live=[],an=null;
function audio(){
  if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();if(ctx.createAnalyser){an=ctx.createAnalyser();an.fftSize=4096;master.connect(an);an.connect(ctx.destination)}else master.connect(ctx.destination);
    var amp=[0,1,.72,.55,.5,.32,.22,.2,.12,.09,.07,.05,.035,.025],im=new Float32Array(amp),re=new Float32Array(amp.length);
    wave=ctx.createPeriodicWave(re,im)}
  if(ctx.state!=='running')ctx.resume();return ctx}
function keep(node,g){live.push([node,g]);node.onended=function(){live=live.filter(function(x){return x[0]!==node})}}
function base(){return S.inst==='low'?220:440}
function hz(c){return base()*Math.pow(2,c/1200)}
/* 拉弦聲（2026-12-27 Alison 真機試聽選定）：先算好整段波形再播。
   泛音大小照「標準 A」的位置算，題目偏高偏低時音色和音量都一樣，不會變成線索；
   音高只有 ±2 音分以內的自然晃動，而且扣掉平均，整段的平均音高就是目標音高。 */
var SR=24000,SIN=null; /* 琴聲在 6 kHz 以上幾乎沒有能量，用 24 kHz 算就夠，舊手機才不會卡 */
function bow(sr,f,nominal,sec){
  if(!SIN){SIN=new Float32Array(8192);for(var q0=0;q0<8192;q0++)SIN[q0]=Math.sin(q0/8192*Math.PI*2)}
  var n=Math.floor(sr*sec),out=new Float32Array(n),low=nominal<330,TAU=Math.PI*2,i,h,k;
  var body=low?[[98,14,2.2],[185,22,2.4],[230,30,1.5],[420,90,1.1],[700,160,.8],[1500,600,1],[2300,700,.5]]
             :[[275,22,1.6],[460,40,2.1],[560,45,1.7],[900,140,.9],[1250,260,.9],[2500,750,1.5],[3400,900,.6]];
  function res(x){var s=.32;for(k=0;k<body.length;k++){var b=body[k],d=(x-b[0])/b[1];s+=b[2]/(1+d*d)}return s/(1+Math.pow(x/3000,4))}
  function walk(step){var m=Math.ceil((n+64)/step)+3,a=new Float32Array(m),s=0,j;for(j=0;j<m;j++){s=s*.9+(Math.random()*2-1)*.44;a[j]=s}
    var c=new Float32Array((n>>5)+2);for(j=0;j<c.length;j++){var p=j*32/step,q=p|0,u=p-q;u=u*u*(3-2*u);c[j]=a[q]*(1-u)+a[q+1]*u}return c} /* 每 32 個取樣更新一次 */
  var w=walk(sr*.035),dev=new Float32Array(n),mean=0,ph=new Float32Array(n),p=0;
  for(i=0;i<n;i++){dev[i]=Math.max(-2,Math.min(2,w[i>>5]*1.2));mean+=dev[i]}mean/=n;
  for(i=0;i<n;i++){p+=f*Math.pow(2,(dev[i]-mean)/1200)/sr;if(p>=1)p-=1;ph[i]=p}
  var H=Math.min(low?46:30,Math.floor(sr*.45/(f*1.05)));
  for(h=1;h<=H;h++){
    var A=Math.abs(Math.sin(Math.PI*h*.16))/(h*Math.sin(Math.PI*.16))*res(h*nominal);if(A<.0015)continue;
    var fl=walk(sr*.05),dk=Math.exp(-2.2/(sr*(.045+.012*Math.min(h,12)))),e=1,dep=.07*(1+h*.12),off=h&1?0:4096,am=0;
    for(i=0;i<n;i++){if(!(i&31))am=A*(1+dep*fl[i>>5]);out[i]+=am*(1-e)*SIN[(h*ph[i]*8192+off+.5|0)&8191];e*=dk}}
  /* 弓毛擦弦的雜音 */
  var x1=0,x2=0,y1=0,y2=0,W=TAU*(low?1300:2600)/sr,al=Math.sin(W)/1.8,a0=1+al,b0=al/a0,a1=-2*Math.cos(W)/a0,a2=(1-al)/a0;
  for(i=0;i<n;i++){var x=Math.random()*2-1,y=b0*x-b0*x2-a1*y1-a2*y2,t=i/sr;x2=x1;x1=x;y2=y1;y1=y;
    out[i]+=y*(.45+.55*Math.pow(1-ph[i],3))*.28*(1+2.6*Math.exp(-t/.05))*(1-Math.exp(-t/.012))}
  /* 廳堂殘響：延遲跟著音高等比例縮放，不然偏高偏低時明暗不同，會洩漏答案 */
  var wet=new Float32Array(n);
  [[.0297,.76],[.0371,.74],[.0411,.72],[.0437,.7]].forEach(function(c){var L=Math.round(c[0]*sr*nominal/f),b=new Float32Array(L),z=0,s=0;
    for(i=0;i<n;i++){var v=b[z];s=v*.65+s*.35;b[z]=out[i]+s*c[1];z=(z+1)%L;wet[i]+=v}});
  var L2=Math.round(.0053*sr*nominal/f),b2=new Float32Array(L2),z2=0;
  for(i=0;i<n;i++){var v2=b2[z2],v1=wet[i]*.25,v3=v2-.6*v1;b2[z2]=v1+.6*v3;z2=(z2+1)%L2;out[i]+=v3*.55}
  /* 音量統一、頭尾漸進 */
  var s2=0,a=Math.floor(n*.25),z=Math.floor(n*.8);for(i=a;i<z;i++)s2+=out[i]*out[i];
  var g=.15/Math.sqrt(s2/(z-a)),at=.13*sr,rel=.2*sr;
  for(i=0;i<n;i++){var u=Math.min(1,i/at),r=Math.min(1,(n-1-i)/rel);out[i]*=g*u*u*(3-2*u)*r*r*(3-2*r)}
  return out}
function prep(f,dur){var x=bow(SR,f,base(),dur),b=audio().createBuffer(1,x.length,SR);b.getChannelData(0).set(x);return b}
function tone(f,at,dur){play(prep(f,dur),at)}
function play(b,at){glow(at,b.duration);var c=audio(),s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.connect(g);g.connect(master);s.start(c.currentTime+.04+at);keep(s,g)}
/* 干擾用的短音 */
function blip(f,at,dur,peak){
  var c=audio(),t=c.currentTime+.04+at,o=c.createOscillator(),g=c.createGain();
  o.setPeriodicWave(wave);o.frequency.value=f;o.connect(g);g.connect(master);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.09);g.gain.setValueAtTime(peak,t+dur-.18);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  o.start(t);o.stop(t+dur+.03);keep(o,g)}
function noise(at,sec){
  var c=audio(),n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.04+at;
  for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
  s.buffer=b;s.connect(g);g.connect(master);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.05);g.gain.setValueAtTime(.06,t+sec-.08);g.gain.exponentialRampToValueAtTime(.0001,t+sec);
  s.start(t);keep(s,g)}
function mask(){ /* 四個離 A 至少 1.5 個半音、又不落在十二平均律上的音，再加雜音；回傳秒數 */
  for(var i=0;i<4;i++){var k=(1.5+Math.random()*5)*(Math.random()<.5?-1:1);blip(base()*Math.pow(2,k/12),i*.2,.19,.13)}
  noise(.85,.9);glow(0,1.75,1);return 2}
function hush(){glowOff();live.forEach(function(x){try{x[1].gain.cancelScheduledValues(0);x[1].gain.setTargetAtTime(0,ctx.currentTime,.02);x[0].stop(ctx.currentTime+.12)}catch(e){}});live=[]}

/* ---------- 流程 ---------- */
var tok=0,mode=null,q=null,list=[],pos=0,right=0,done=0,open=false;
function later(f,sec){var k=tok;setTimeout(function(){if(k===tok)f()},sec*1000)}
function say(h){$('status').innerHTML=h}
function answers(a){$('answers').innerHTML=a.map(function(x){return '<button type="button" class="da-a" data-a="'+x[0]+'">'+x[1]+'</button>'}).join('');lock(true)}
function lock(v){open=!v;[].forEach.call($('answers').children,function(b){b.disabled=v})}
function dot(c){var d=$('dot');if(c===null){d.hidden=true;return}d.hidden=false;d.style.left=(50+c/60*50)+'%';d.className='da-dot'+(c?'':' on')}
function face(t,on){$('face').textContent=t;key(on&&t==='A'?'playing':'')}
function key(c){$('keyA').className='key'+(c?' '+c:'')}
function sub(t){$('count').textContent=t}
function rest(){face('A');sub(base()+' Hz')}
function show(run){$('room').classList.remove('fin');$('pick').hidden=$('idle').hidden=$('more').hidden=run;$('play').hidden=!run;$('result').hidden=true;if(!run)rest();else if($('room').scrollIntoView)$('room').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var THREE=[['-1',T.low],['0',T.ok],['1',T.high]];

function start(){
  audio();tok++;hush();mode='daily';right=done=0;pos=0;
  list=[1,-1];if(Math.random()<.5)list.reverse();
  list=list.concat(shuffle([-1,-1,-1,-1,0,0,1,1,1,1]));
  show(true);$('line').hidden=false;answers(THREE);ev('tutorial_begin',{});next()}
function next(){
  if(pos>=list.length)return finish();
  var warm=pos<2,c=list[pos]*CENTS[warm?0:S.lv];q={c:c,warm:warm};dot(null);lock(true);face('?',false);
  sub(warm?F(T.warmN,pos+1):F(T.qN,pos-1,N));
  if(warm){say(T.warm);var w1=prep(base(),1.3),w2=prep(hz(c),1.3);face('A',true);play(w1,.1);later(function(){face('?',true)},1.9);play(w2,1.9);later(function(){say(T.ask);lock(false)},2.2);later(function(){face('?',false)},3.3)}
  else{
    if(pos===2){var h=hg();if(h)h.roundStart({option:'daily_a',level:level()});ev('tutorial_complete',{})}
    say(pos===2?T.memFirst:T.mask);var s=mask(),b=prep(hz(c),1.5);later(function(){say(T.askMem);face('?',true);play(b,0)},s);later(function(){lock(false)},s+.25);later(function(){face('?',false)},s+1.6)}}
function reply(a){
  if(!open)return;lock(true);tok++;hush();
  if(mode==='ch')return chReply(a);
  var want=q.c?(q.c>0?1:-1):0,ok=a===want;
  [].forEach.call($('answers').children,function(b){if(+b.dataset.a===want)b.classList.add('good');else if(+b.dataset.a===a)b.classList.add('bad')});
  dot(q.c);key(ok?'right':'wrong');say('<b>'+(ok?T.right:T.wrong)+'</b> '+(q.c?F(q.c>0?T.wasHigh:T.wasLow,Math.abs(q.c)):T.wasOk));
  if(!q.warm){done++;if(ok){right++;S.run++;if(S.run>=3){S.lv=Math.min(CENTS.length-1,S.lv+1);S.run=S.miss=0}}
    else{S.run=0;S.miss++;if(S.miss>=2){S.lv=Math.max(0,S.lv-1);S.miss=0}}}
  var wait=1.5;
  if(!ok){ /* 答錯：再聽一次剛才的音，接著聽標準 A */
    if(q.c){later(function(){face('?',true)},.7);tone(hz(q.c),.7,1.1);later(function(){face('A',true);dot(0)},2);tone(base(),2,1.3);wait=4}
    else{later(function(){face('A',true)},.7);tone(base(),.7,1.3);wait=2.7}}
  later(function(){[].forEach.call($('answers').children,function(b){b.classList.remove('good','bad')});pos++;next()},wait)}
function streak(){var n=0,i=S.log[dkey()]?0:1;while(S.log[back(i)]){n++;i++}return n}
function finish(){
  tok++;hush();mode=null;var d=dkey(),old=S.log[d],first=!old,prev=null;
  for(var i=1;i<60&&!prev;i++)prev=S.log[back(i)];
  if(old)prev=old;
  S.log[d]={n:(old?old.n:0)+N,c:(old?old.c:0)+right,lv:S.lv};save();
  var h=hg();if(h)h.roundEnd({result:'complete',item_count:N,correct_count:right});
  show(false);$('result').hidden=false;$('room').classList.add('fin');
  $('rScore').textContent=right+' / '+N;$('face').textContent=right;sub('/ '+N);key('right');
  $('rLv').innerHTML=F(T.now,CENTS[S.lv])+(prev?' '+(S.lv>prev.lv?T.up:S.lv<prev.lv?T.down:T.same):'');
  $('rNote').textContent=S.lv>=CH_LV?T.noteFine:T.note;paint();$('result').focus()}
function stop(){tok++;hush();var h=hg();if(mode==='daily'&&pos>=2&&h)h.roundEnd({result:'quit',item_count:done,correct_count:right});if(mode==='ch'&&h)h.roundEnd({result:'quit',item_count:done,correct_count:right});mode=null;save();show(false);say2(T.stopped);paint()}
function say2(t){$('idleMsg').textContent=t}

/* ---------- 440／442 挑戰：練到差 10 音分才出現 ---------- */
function chStart(){audio();tok++;hush();mode='ch';pos=right=done=0;show(true);answers([['1',T.first],['2',T.second]]);var h=hg();if(h)h.roundStart({option:'a_442',level:level()});chNext()}
function chNext(){
  if(pos>=CH_N){tok++;mode=null;var win=right>=CH_PASS;S.ch=Math.max(S.ch,right);save();var h=hg();if(h)h.roundEnd({result:win?'complete':'fail',item_count:CH_N,correct_count:right});
    show(false);say2(F(win?T.chWin:T.chLose,right,CH_N));paint();return}
  q={w:Math.random()<.5?1:2};dot(null);lock(true);sub(F(T.qN,pos+1,CH_N));$('line').hidden=true;say(T.chAsk);var k=S.inst==='low'?.5:1;
  face('1',true);tone((q.w===1?442:440)*k,.2,1.3);later(function(){face('2',true)},1.9);tone((q.w===2?442:440)*k,1.9,1.3);later(function(){lock(false)},2.2);later(function(){face('?',false)},3.3)}
function chReply(a){var ok=a===q.w;done++;if(ok)right++;[].forEach.call($('answers').children,function(b){if(+b.dataset.a===q.w)b.classList.add('good');else if(+b.dataset.a===a)b.classList.add('bad')});
  say('<b>'+(ok?T.right:T.wrong)+'</b> '+F(T.chWas,q.w===1?T.first:T.second));later(function(){[].forEach.call($('answers').children,function(b){b.classList.remove('good','bad')});pos++;chNext()},1.6)}

/* ---------- 畫面 ---------- */
function paint(){
  var st=streak(),today=S.log[dkey()];
  $('streak').textContent=F(T.streak,st);$('streak').hidden=!st;$('nowLv').textContent=F(T.now,CENTS[S.lv]);$('nowLv').hidden=!Object.keys(S.log).length;
  $('startBtn').firstChild.textContent=today?T.again:T.start;
  $('days').innerHTML=[13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(function(i){var x=S.log[back(i)];return '<i class="'+(x?'on':'')+(i?'':' now')+'" title="'+back(i)+(x?' '+x.c+'/'+x.n:'')+'"></i>'}).join('');
  $('chBtn').hidden=S.lv<CH_LV&&!S.ch}
$('startBtn').onclick=start;$('againBtn').onclick=start;$('stopBtn').onclick=stop;$('chBtn').onclick=chStart;
$('answers').addEventListener('click',function(e){var b=e.target.closest('button');if(b)reply(+b.dataset.a)});
$('keyA').onclick=function(){if(!mode)$('hearBtn').onclick()};
$('hearBtn').onclick=function(){audio();hush();if(!$('room').classList.contains('fin'))rest();key('playing');var k=++tok;setTimeout(function(){if(k===tok)key($('room').classList.contains('fin')?'right':'')},2050);tone(base(),0,2);say2(F(T.heard,base()));ev('ap_daily_a_listen',{option:S.inst})};
function paintPick(){[].forEach.call($('pick').children,function(b){b.setAttribute('aria-pressed',String(b.dataset.v===S.inst))})}
$('pick').onclick=function(e){var b=e.target.closest('button');if(!b||b.dataset.v===S.inst)return;S.inst=b.dataset.v;save();hush();paintPick();rest();say2(T.ready);ev('game_settings',{setting:'daily_a_'+S.inst})};
document.addEventListener('visibilitychange',function(){if(document.hidden&&mode)stop()});
document.addEventListener('keydown',function(e){if(!open||e.metaKey||e.ctrlKey||e.altKey)return;var i=['1','2','3'].indexOf(e.key),b=$('answers').children[i];if(b)b.click()});
document.querySelectorAll('[data-lang-link]').forEach(function(a){a.addEventListener('click',function(){ev('lang_switch',{source:'header',from_lang:T.lang})})});
/* 分享 */
document.querySelectorAll('[data-share]').forEach(function(b){b.onclick=function(){
  var m=b.dataset.share,done=!!S.log[dkey()],txt=done?F(T.shareDone,CENTS[S.lv]):T.share,url=T.url+'?ref=share',E=encodeURIComponent,h=hg();
  if(h)h.share(m,done?'result':'game');
  if(m==='copy_link'){var ok=function(){var o=b.textContent;b.textContent=T.copied;setTimeout(function(){b.textContent=o},1800)};if(navigator.clipboard)navigator.clipboard.writeText(txt+' '+url).then(ok,function(){prompt(T.copy,url)});else prompt(T.copy,url);return}
  var u={line:'https://line.me/R/share?text='+E(txt+' '+url),facebook:'https://www.facebook.com/sharer/sharer.php?u='+E(url),threads:'https://www.threads.net/intent/post?text='+E(txt+' '+url),x:'https://twitter.com/intent/tweet?text='+E(txt)+'&url='+E(url),telegram:'https://t.me/share/url?url='+E(url)+'&text='+E(txt)}[m];
  if(u)window.open(u,'_blank','noopener')}});

/* ---------- 圓形聲波：和絕對音感養成所的 tone()＋drawScope() 同一套訊號、同一套畫法（調音器的 gen.py 也從這裡拿） ---------- */
/*WAVE*/
function makeWave(c){
  var an=c.createAnalyser(),z=c.createGain(),on=[];an.fftSize=2048;z.gain.value=0;an.connect(z);z.connect(c.destination); /* 只拿來畫，不出聲 */
  function stop(){on.forEach(function(o){try{o.stop()}catch(e){}});on=[]}
  function voice(f,at,dur){stop();var t=c.currentTime+.03+at,out=c.createGain(),k=['piano','triangle','sine'][Math.floor(Math.random()*3)],end=t+dur+.5;out.connect(an);
    function osc(ty,q,v){var o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=q;g.gain.value=v;o.connect(g);g.connect(out);o.start(t);o.stop(end);on.push(o)}
    out.gain.setValueAtTime(.0001,t);
    if(k==='piano'){out.gain.exponentialRampToValueAtTime(.32,t+.01);out.gain.exponentialRampToValueAtTime(.14,t+dur);out.gain.exponentialRampToValueAtTime(.0008,t+dur+.4); /* 音比練 12 音長，衰減放慢，才不會後半段變平 */for(var n=1;n<=6;n++)osc('sine',f*n*(1+.0004*n*n),1/Math.pow(n,1.6))}
    else{osc(k,f,1);if(f<350){osc('sine',f*2,.35);osc('sine',f*3,.2)}var p=k==='sine'?.3:.28;out.gain.exponentialRampToValueAtTime(p,t+.03);out.gain.setValueAtTime(p,t+dur-.15);out.gain.exponentialRampToValueAtTime(.0008,t+dur+.1)}}
  function hold(f){if(hold.f===f&&on.length)return;stop();hold.f=f;var o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=.28;o.connect(g);g.connect(an);o.start();on.push(o)}
  return{an:an,voice:voice,hold:hold,stop:stop}}
function ringWave(g2,w,h,buf,k,lw,color){ /* buf＝null 是平靜的圓；k＝大小 */
  var R=Math.min(w,h)*.4,N=360,i;g2.clearRect(0,0,w,h);g2.lineWidth=lw;g2.lineJoin='round';g2.strokeStyle=color;g2.beginPath();
  for(i=0;i<=N;i++){var th=i/N*Math.PI*2-Math.PI/2,v=buf?buf[Math.floor(i/N*900)%buf.length]*.6*k:0,r=R*(1+Math.max(-.3,Math.min(.3,v)));g2[i?'lineTo':'moveTo'](w/2+r*Math.cos(th),h/2+r*Math.sin(th))}
  g2.stroke()}
/*END WAVE*/
/* 題目的聲波一律用標準 A 的頻率畫，看波形猜不出偏高偏低 */
var cv=$('scope'),g2=cv.getContext?cv.getContext('2d'):null,wb=new Float32Array(2048),ends=0,grey=0,frame=0,V=null,read=0,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function glow(at,sec,mask){if(!g2)return;var e=performance.now()+(at+sec+.1)*1000;ends=Math.max(ends,e);if(mask)grey=e;else if(ctx){V=V||makeWave(ctx);later(function(){V.voice(base(),0,sec-.3)},at)}if(!frame)frame=requestAnimationFrame(loop)}
function glowOff(){ends=grey=0;if(V)V.stop()}
function loop(){var on=performance.now()<ends;scope(on);frame=on?requestAnimationFrame(loop):0}
function size(){if(!g2)return;var r=cv.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);cv.dpr=d;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));scope(false)}
function scope(on){
  var t=performance.now(),raw=on&&t<grey,s=on?(raw?an:V&&V.an):null,css=getComputedStyle(cv);
  if(s&&(!calm||t-read>900)){s.getFloatTimeDomainData(wb);read=t}
  ringWave(g2,cv.width,cv.height,s?wb:null,1,(raw?1.5:2.2)*(cv.dpr||1),s&&!raw&&$('face').textContent!=='?'?'#8264C8':css.getPropertyValue(s&&!raw?'--ink':'--dw-idle').trim()||'#c9cbd3')}
window.addEventListener('resize',size);
/* iPhone 從背景回來，canvas 可能變成灰塊：換一個新的重畫（和練 12 音一樣） */
document.addEventListener('visibilitychange',function(){if(document.hidden||!g2)return;setTimeout(function(){var n=cv.cloneNode(false);cv.parentNode.replaceChild(n,cv);cv=n;g2=cv.getContext('2d');size()},60)});
window.__daTest={S:S,get q(){return q},get open(){return open},get pos(){return pos},CENTS:CENTS};
paintPick();rest();paint();size();
})();
