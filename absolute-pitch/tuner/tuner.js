/* 弦樂音高偵測（1.8.0 測試版）
   1. 用正規化自相關（McLeod 法）找出週期，取第一個夠高的峰，避免八度誤判
   2. 再到好幾個週期之後找同一個峰，誤差除以週期數，才夠準到 1 音分左右 */
function detectPitch(x,sr,lo,hi){
  var n=x.length,W=n>>1,maxL=Math.min(W-2,Math.ceil(sr/lo)),minL=Math.max(2,Math.floor(sr/hi)),i,l,e=0,mean=0;
  for(i=0;i<n;i++)mean+=x[i];mean/=n;for(i=0;i<n;i++)e+=(x[i]-mean)*(x[i]-mean);
  var rms=Math.sqrt(e/n);if(rms<.003)return null;
  function nsdf(l){var a=0,m=0,i,p,q,N=n-l;if(N>W)N=W;for(i=0;i<N;i++){p=x[i]-mean;q=x[i+l]-mean;a+=p*q;m+=p*p+q*q}return m?2*a/m:0}
  var d=new Float32Array(maxL+2);for(l=minL-1;l<=maxL+1;l++)d[l]=nsdf(l);
  var pk=[],best=0;for(l=minL;l<=maxL;l++)if(d[l]>.3&&d[l]>=d[l-1]&&d[l]>d[l+1]){pk.push(l);if(d[l]>best)best=d[l]}
  if(!pk.length||best<.8)return null;
  for(i=0;i<pk.length&&d[pk[i]]<best*.975;i++);
  function refine(l){var a=nsdf(l-1),b=nsdf(l),c=nsdf(l+1),k=a-2*b+c;return l+(k?(a-c)/(2*k):0)}
  var T=refine(pk[i]),m=1,q;
  while((m*2)*T<W-3){m*=2;q=Math.round(T*m);var bl=q,bv=-1;for(l=q-3;l<=q+3;l++){var v=nsdf(l);if(v>bv){bv=v;bl=l}}if(bv<.7){break}T=refine(bl)/m}
  return{f:sr/T,clarity:best,rms:rms}}
/* 濾掉停弓後的餘音：真的大提琴停弓後基音先消失，會剩下高八度的聲音，不濾會認錯弦。每 60 毫秒餵一次 */
function makeTracker(){
  var f=0,peak=0,quiet=0;
  return function(r){
    if(!r){if(++quiet>10)f=peak=0;return null}quiet=0;peak*=.99;
    if(f){var c=1200*Math.log(r.f/f)/Math.LN2;
      if(Math.abs(c)>100){
        if(r.rms<peak*.25)return null;
        for(var h=2;h<=4;h++)if(Math.abs(c-1200*Math.log(h)/Math.LN2)<60&&r.rms<peak*.7)return null;
        peak=0}}
    f=r.f;peak=Math.max(peak,r.rms);return r}}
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
/* 弦樂調音器（2026-12-27 Alison）。由 app repo tools/tuner/gen.py 產生：偵測＝detect.js，標準音＝今日 A 音的拉弦聲，畫面＝app.js。文字在 window.TU_TEXT */
(function(){
var T=window.TU_TEXT,KEY='ap-tuner-v1',$=function(i){return document.getElementById(i)};
var COLORS=['#C34F4B','#BB5D00','#A27000','#798300','#33903C','#009575','#0091A4','#0085C5','#4E75D2','#8264C8','#A557AA','#BB4E7F'],NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
if(T.names)NAMES=T.names;   /* App：跟著音名顯示設定 */
/* 音名編號、距離 A4 幾個半音（平均律） */
var SET={vn:[[7,-14],[2,-7],[9,0],[4,7]],va:[[0,-21],[7,-14],[2,-7],[9,0]],vc:[[0,-33],[7,-26],[2,-19],[9,-12]]};
var OK=4,JUST=5,FAR=60,S={inst:'vn',a4:440,mode:'guess'};
try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');if(SET[o.inst])S.inst=o.inst;if(o.a4===442)S.a4=442;if(o.mode==='direct')S.mode='direct'}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function F(s){var a=arguments;return String(s).replace(/\{(\d)\}/g,function(m,i){return a[+i+1]})}
function hg(){return window.hyGame||null}
function ev(n,p){try{if(window.hyGame)window.hyGame.event(n,p)}catch(e){}}
var ctx,out,an,stream,src,buf,wbuf=new Float32Array(2048),timer=0,mute=0,hist=[],cur=-1,phase='idle',cap=0,done=[],hit=0,asked=0,okSince=0,lost=0,track=makeTracker(),raf=0,refUntil=0,refTok=0,hot=0,keys=[];
function strs(){return SET[S.inst].map(function(s){return{pc:s[0],n:NAMES[s[0]],f:S.a4*Math.pow(2,s[1]/12)}})}
function count(){return done.filter(Boolean).length}
function audio(){if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createAnalyser();out.fftSize=2048;out.connect(ctx.destination)}if(ctx.state!=='running')ctx.resume();return ctx}

/* ---------- 音圈：和 App 一樣的 12 個音名，只有這把琴的四條弦會亮 ---------- */
(function(){var ns='http://www.w3.org/2000/svg',R=30.5;for(var i=0;i<12;i++){
  var a=i/12*2*Math.PI-Math.PI/2,d=.201,p=document.createElementNS(ns,'path'),c=function(x){return (50+R*Math.cos(x)).toFixed(2)+' '+(50+R*Math.sin(x)).toFixed(2)};
  p.setAttribute('d','M'+c(a-d)+' A'+R+' '+R+' 0 0 1 '+c(a+d));$('ring').appendChild(p);
  var b=document.createElement('button');b.type='button';b.textContent=NAMES[i];b.style.left=(50+41.5*Math.cos(a))+'%';b.style.top=(50+41.5*Math.sin(a))+'%';b.style.setProperty('--c',COLORS[i]);b.dataset.pc=i;$('wheel').appendChild(b);keys.push(b)}})();
function draw(){
  var all=strs(),segs=$('ring').children;
  keys.forEach(function(b,pc){var i=-1;all.forEach(function(s,k){if(s.pc===pc)i=k});var on=i>=0,ok=on&&done[i];
    b.className='key'+(!on?' locked':ok?' hit':i===cur?' playing':'');b.disabled=!on;
    if(ok)b.dataset.fb='✓';else delete b.dataset.fb;
    if(on)b.setAttribute('aria-label',F(ok?T.keyOk:T.key,NAMES[pc]));else b.setAttribute('aria-hidden','true');if(on)b.removeAttribute('aria-hidden');
    segs[pc].style.stroke=on?COLORS[pc]:'var(--dw-off,#e3e4e9)'})}
function say(t){if($('status').textContent!==t)$('status').textContent=t}
function face(n,c){$('face').textContent=n;$('cents').textContent=c||''}
function needle(c){var d=$('dot');d.hidden=c===null;if(c===null){d.className='da-dot';return}
  d.className='da-dot'+(Math.abs(c)<=OK?' ok':'');d.style.left=(50+Math.max(-48,Math.min(48,c)))+'%';var r=Math.round(c);face(NAMES[strs()[cur].pc],r?F(T.cents,(r>0?'+':'−')+Math.abs(r)):F(T.cents,0))}

/* ---------- 圓形聲波 ---------- */
var cv=$('scope'),g2=cv.getContext('2d'),dpr=1,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){dpr=Math.min(window.devicePixelRatio||1,2);var r=cv.getBoundingClientRect();cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));scope()}
/* 標準音的波形：和絕對音感養成所的類鋼琴同一套公式 */
function petal(u){var s=strs().filter(function(x){return x.pc===refPc})[0],f=s?s.f:440,v=0;for(var n=1;n<=6;n++)v+=Math.sin(2*Math.PI*n*(Math.max(2,Math.round(f/440*8))*u+ctx.currentTime*f%1)+.0025*n*n*n*f*(.12+Math.max(0,2.4-(refUntil-performance.now())/1000)*.25))/Math.pow(n,1.6);return v*.135}
function scope(){
  var w=cv.width,h=cv.height,R=w*.4,N=360,ref=performance.now()<refUntil,s=ref?out:an,live=!!s&&!calm,k=0,i;
  g2.clearRect(0,0,w,h);if(live){s.getFloatTimeDomainData(wbuf);var q=0;for(i=0;i<1024;i++)q+=wbuf[i]*wbuf[i];q=Math.sqrt(q/1024);k=q>.002?Math.min(8,.11/q):0}
  g2.lineWidth=2.2*dpr;g2.lineJoin='round';g2.strokeStyle=k&&(cur>=0||ref)?COLORS[ref?refPc:strs()[cur].pc]:getComputedStyle(cv).getPropertyValue('--dw-idle').trim()||'#c9cbd3';g2.beginPath();
  for(i=0;i<=N;i++){var u=i/N,th=u*Math.PI*2-Math.PI/2,v=!k?0:ref?petal(u):wbuf[Math.floor(u*1000)]*k*Math.min(1,u*14,(1-u)*14)*.6,r=R*(1+Math.max(-.24,Math.min(.24,v)));g2[i?'lineTo':'moveTo'](w/2+r*Math.cos(th),h/2+r*Math.sin(th))}
  g2.stroke()}
function loop(){scope();raf=an||performance.now()<refUntil?requestAnimationFrame(loop):0;if(!raf)scope()}
function kick(){if(!raf)raf=requestAnimationFrame(loop)}
var refPc=9;

/* ---------- 標準音：點一條弦就播 ---------- */
$('wheel').addEventListener('click',function(e){var b=e.target.closest('.key');if(!b||b.disabled||phase==='ask'||phase==='wait')return;
  var pc=+b.dataset.pc,s=strs().filter(function(x){return x.pc===pc})[0],c=audio(),x=bow(SR,s.f,s.f,2.2),bf=c.createBuffer(1,x.length,SR),n=c.createBufferSource(),t=++refTok;
  if(src)try{src.stop()}catch(e){}src=n;bf.getChannelData(0).set(x);n.buffer=bf;n.connect(out);n.start();
  refPc=pc;refUntil=performance.now()+2400;mute=refUntil+250;hist=[];okSince=0;kick();b.classList.add('ringing');setTimeout(function(){b.classList.remove('ringing')},2300);
  ev('ap_tuner_ref',{option:S.inst});
  if(phase==='idle'||phase==='end'||phase==='listen'){say(F(T.ref,s.n,s.f.toFixed(1)));setTimeout(function(){if(t===refTok){if(phase==='listen')say(count()?T.next:T.first);else if(phase==='idle')say(T.ready)}},2700)}});

/* ---------- 麥克風 ---------- */
function show(v){$('inst').hidden=v;$('idle').hidden=v;$('play').hidden=!v;$('fin').hidden=true;$('line').hidden=!v}
function start(){
  audio();if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){say(T.noApi);return}
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
  phase='wait';$('go').disabled=true;say(T.allow);
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(m){
    stream=m;$('go').disabled=false;if(document.hidden){off();phase='idle';say(T.ready);return}
    an=ctx.createAnalyser();an.fftSize=8192;buf=new Float32Array(8192);ctx.createMediaStreamSource(m).connect(an);
    done=[];hit=asked=0;cur=-1;track=makeTracker();mute=0;show(true);$('room').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});listen();kick();timer=setInterval(tick,60);
    var h=hg();if(h)h.roundStart({option:'tuner_'+S.mode,level:S.inst});
  }).catch(function(e){off();$('go').disabled=false;phase='idle';var no=e&&(e.name==='NotAllowedError'||e.name==='SecurityError');say(no?T.denied:T.noMic);ev('ap_tuner_mic_error',{reason:no?'denied':'other'})})}
function off(){clearInterval(timer);timer=0;if(stream)stream.getTracks().forEach(function(t){t.stop()});stream=null;an=null;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
function stop(){off();var h=hg();if(h)h.roundEnd({result:'quit',item_count:asked,correct_count:hit});phase='idle';done=[];cur=-1;show(false);needle(null);face('♪');draw();say(T.ready)}
function finish(){off();phase='end';cur=-1;needle(null);face('♪');ask(false);$('play').hidden=true;$('fin').hidden=false;$('line').hidden=true;draw();say(T.allOk+(asked?'\n'+F(T.ear,hit,asked):''));$('fin').focus();var h=hg();if(h)h.roundEnd({result:'complete',item_count:asked,correct_count:hit})}
function ask(v){$('answers').hidden=!v}
function listen(){phase='listen';hist=[];okSince=0;cur=-1;ask(false);needle(null);face('♪');say(count()?T.next:T.first);draw()}
function near(f){var b=0,d=1e9;strs().forEach(function(s,i){var c=1200*Math.log(f/s.f)/Math.LN2;if(Math.abs(c)<Math.abs(d)){d=c;b=i}});return{i:b,c:d}}
function med(a){a=a.slice().sort(function(x,y){return x-y});return a[a.length>>1]}
function tick(){
  if(!an||performance.now()<mute)return;an.getFloatTimeDomainData(buf);
  var all=strs(),r=detectPitch(buf,ctx.sampleRate,all[0].f*.75,all[3].f*1.35);r=track(r&&r.clarity>=.88?r:null);
  if(!r){lost++;if(lost>5){hist=[];okSince=0;if(phase==='tune')$('dot').hidden=true}return}
  lost=0;if(phase==='ask'||phase==='show'||phase==='pause')return;var k=near(r.f);
  if(hist.length&&hist[hist.length-1].i!==k.i)hist=[];hist.push(k);if(hist.length>12)hist.shift();
  var c=med(hist.slice(-5).map(function(h){return h.c})),n=all[k.i].n;
  if(phase==='listen'){
    if(hist.length<3)return;if(cur!==k.i){cur=k.i;draw();face(n)}
    if(Math.abs(c)>150&&hist.length>5){say(F(c<0?T.farLow:T.farHigh,n));hist=hist.slice(-6);return}
    if(hist.length<12)return;
    var v=hist.map(function(h){return h.c}),m=med(v),sp=med(v.map(function(x){return Math.abs(x-m)}));if(sp>6)return;
    if(done[cur])return say(F(T.already,n));
    if(S.mode==='guess'&&Math.abs(m)<=FAR){cap=m;phase='ask';say(F(T.ask,n));ask(true)}else tune();return}
  if(k.i!==cur){if(hist.length>=6)listen();return}
  needle(c);if(Math.abs(c)<=OK){if(!okSince)okSince=performance.now();if(performance.now()-okSince>700){done[cur]=1;draw();if(count()===4)return finish();say(F(T.ok,n));phase='pause';setTimeout(function(){if(phase==='pause')listen()},1300)}}
  else{okSince=0;say(F(c<0?T.low:T.high,n))}}
function tune(){phase='tune';hist=[];okSince=0;ask(false)}
$('answers').onclick=function(e){var b=e.target.closest('button');if(!b||phase!=='ask')return;var w=Math.abs(cap)<=JUST?0:cap<0?-1:1,g=+b.dataset.a,n=Math.round(Math.abs(cap));asked++;if(g===w)hit++;
  phase='show';[].forEach.call(this.children,function(x){if(+x.dataset.a===w)x.classList.add('good');else if(x===b)x.classList.add('bad')});needle(cap);say((g===w?T.right:T.wrong)+(T.sep||'')+(w?F(w<0?T.wasLow:T.wasHigh,n):T.wasOk));var me=this;
  setTimeout(function(){[].forEach.call(me.children,function(x){x.classList.remove('good','bad')});if(phase==='show')tune()},2000)};
function paintSet(){[].forEach.call($('inst').children,function(b){b.setAttribute('aria-pressed',b.dataset.v===S.inst)});$('a4').value=S.a4;$('mode').value=S.mode}
$('inst').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.inst=b.dataset.v;done=[];cur=-1;save();paintSet();draw();ev('game_settings',{setting:'tuner_'+S.inst})};
$('a4').onchange=function(){S.a4=+this.value;save();ev('game_settings',{setting:'tuner_'+S.a4})};
$('mode').onchange=function(){S.mode=this.value;save();ev('game_settings',{setting:'tuner_'+S.mode})};
$('go').onclick=start;$('stopBtn').onclick=stop;$('again').onclick=function(){done=[];phase='idle';show(false);draw();say(T.ready)};
document.addEventListener('visibilitychange',function(){if(document.hidden&&an)stop()});
window.addEventListener('resize',size);
document.querySelectorAll('[data-share]').forEach(function(b){b.onclick=function(){
  var m=b.dataset.share,url=T.url+'?ref=share',E=encodeURIComponent,h=hg();if(h)h.share(m,'game');
  if(m==='copy_link'){var ok=function(){var o=b.textContent;b.textContent=T.copied;setTimeout(function(){b.textContent=o},1800)};if(navigator.clipboard)navigator.clipboard.writeText(T.share+' '+url).then(ok,function(){prompt(T.copy,url)});else prompt(T.copy,url);return}
  var u={line:'https://line.me/R/share?text='+E(T.share+' '+url),facebook:'https://www.facebook.com/sharer/sharer.php?u='+E(url),threads:'https://www.threads.net/intent/post?text='+E(T.share+' '+url),x:'https://twitter.com/intent/tweet?text='+E(T.share)+'&url='+E(url),telegram:'https://t.me/share/url?url='+E(url)+'&text='+E(T.share)}[m];
  if(u)window.open(u,'_blank','noopener')}});
paintSet();draw();face('♪');say(T.ready);size();
})();
