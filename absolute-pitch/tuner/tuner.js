/* 弦樂音高偵測（1.8.0 測試版）
   1. 用正規化自相關（McLeod 法）找出週期，取第一個夠高的峰，避免八度誤判
   2. 再到好幾個週期之後找同一個峰，誤差除以週期數，才夠準到 1 音分左右 */
function detectPitch(x,sr,lo,hi,pluck){
  if(pluck)x=highpass(lowpass(x,sr,Math.min(2400,hi*4)),sr,lo);   /* 1.7.4：再濾掉最低那條弦以下的低頻（冷氣、碰撞的轟轟聲），輕輕彈也聽得到 */
  var n=x.length,W=n>>1,maxL=Math.min(W-2,Math.ceil(sr/lo)),minL=Math.max(2,Math.floor(sr/hi)),i,l,e=0,mean=0;
  for(i=0;i<n;i++)mean+=x[i];mean/=n;for(i=0;i<n;i++)e+=(x[i]-mean)*(x[i]-mean);
  var rms=Math.sqrt(e/n);if(rms<(pluck?.0012:.003))return null;   /* 1.7.4：撥弦輕輕彈很小聲、又很快變小，門檻放低到約 -58 dB；雜音靠清晰度擋 */
  function nsdf(l){var a=0,m=0,i,p,q,N=n-l;if(N>W)N=W;for(i=0;i<N;i++){p=x[i]-mean;q=x[i+l]-mean;a+=p*q;m+=p*p+q*q}return m?2*a/m:0}
  var d=new Float32Array(maxL+2);for(l=minL-1;l<=maxL+1;l++)d[l]=nsdf(l);
  var pk=[],best=0;for(l=minL;l<=maxL;l++)if(d[l]>.3&&d[l]>=d[l-1]&&d[l]>d[l+1]){pk.push(l);if(d[l]>best)best=d[l]}
  if(!pk.length||best<.8)return null;
  for(i=0;i<pk.length&&d[pk[i]]<best*(pluck?.95:.975);i++);   /* 撥弦（1.7.4）放寬到 .95：小聲時低頻雜音的長週期峰常比琴聲高一點點；認成高八度的話後面有 sub() 修回來 */
  function refine(l){var a=nsdf(l-1),b=nsdf(l),c=nsdf(l+1),k=a-2*b+c;return l+(k?(a-c)/(2*k):0)}
  var T=refine(pk[i]),m=1,q;
  while((m*2)*T<W-3){m*=2;q=Math.round(T*m);var bl=q,bv=-1;for(l=q-3;l<=q+3;l++){var v=nsdf(l);if(v>bv){bv=v;bl=l}}if(bv<.7){break}T=refine(bl)/m}
  var f=sr/T;if(pluck){var h=sub(x,sr,f,lo,mean);if(h)f=h;var g=fund(x,sr,f,mean);if(g)f=g}
  if(!(f>0&&isFinite(f)))return null;   /* 1.7.4：極少數餘音格子會算出不是數字的頻率，直接當成沒聽到 */
  return{f:f,clarity:best,rms:rms}}
/* 1.7.3 撥弦（吉他、烏克麗麗）：撥出來的弦泛音會比整數倍略高（弦有硬度），自相關會被拉高 1～4 音分。
   一般調音器量的是第 1 個泛音（基音），所以這裡再單獨量基音：加 Hann 窗，在 ±35 音分內找頻譜最高點。
   拉弓的弦泛音被弓鎖成整數倍，不需要這一步。基音太弱（被手機麥克風濾掉）就沿用自相關的結果 */
/* 撥弦模式先濾掉高頻：吉他、烏克麗麗的音高資訊在 2 kHz 以下，高頻多半是雜音（嘶嘶聲），濾掉後吵的地方也抓得到。
   兩段二階低通（Butterworth），從頭跑到尾再從尾跑回頭，不會讓波形錯位 */
function highpass(x,sr,fc){
  var n=x.length,y=new Float32Array(x),w=Math.tan(Math.PI*fc/sr),q=Math.SQRT1_2,k=1/(1+w/q+w*w),b0=k,b1=-2*k,a1=2*(w*w-1)*k,a2=(1-w/q+w*w)*k,pass,i;
  for(pass=0;pass<2;pass++){var x1=y[0],x2=y[0],y1=0,y2=0;for(i=0;i<n;i++){var v=y[i],o=b0*v+b1*x1+b0*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}y.reverse()}
  return y}
function lowpass(x,sr,fc){
  var n=x.length,y=new Float32Array(x),w=Math.tan(Math.PI*fc/sr),q=Math.SQRT1_2,k=1/(1+w/q+w*w),b0=w*w*k,b1=2*b0,a1=2*(w*w-1)*k,a2=(1-w/q+w*w)*k,pass,i;
  for(pass=0;pass<2;pass++){var x1=y[0],x2=y[0],y1=y[0],y2=y[0];for(i=0;i<n;i++){var v=y[i],o=b0*v+b1*x1+b0*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=o;y[i]=o}y.reverse()}
  return y}
/* 1.7.4 撥弦：低音弦響久了，最低的基音先變弱，自相關可能跳到高八度。
   如果 f/2 還在範圍內，而且 f/2 的地方還有一定的聲音（能量 ≥ f 的 3%），又和 f 剛好是八度關係，就改回 f/2 */
function sub(x,sr,f,lo,mean){
  var g=f/2;if(g<lo)return null;var n=x.length,i,c=new Float32Array(n);
  for(i=0;i<n;i++)c[i]=(x[i]-mean)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));
  function mag(q){var w=2*Math.PI*q/sr,cw=Math.cos(w),sw=Math.sin(w),re=0,im=0,cr=1,ci=0,t;   /* 用旋轉代替每點算 cos、sin，快很多 */
    for(var k=0;k<n;k++){re+=c[k]*cr;im-=c[k]*ci;t=cr*cw-ci*sw;ci=cr*sw+ci*cw;cr=t;if((k&1023)===1023){t=Math.sqrt(cr*cr+ci*ci);cr/=t;ci/=t}}
    return re*re+im*im}
  var a=0,b=0,r;for(r=-20;r<=20;r+=10){a=Math.max(a,mag(g*Math.pow(2,r/1200)));b=Math.max(b,mag(f*Math.pow(2,r/1200)))}
  var mid=mag(g*3);   /* 真的是 g 的話，g 的 3 倍（f 的 1.5 倍）通常也有聲音；只有 f 的泛音系列時這裡是空的 */
  return a>=b*.03&&mid>=b*.01?g:null}
function fund(x,sr,f,mean){
  var n=x.length,i,c=new Float32Array(n),tot=0;
  for(i=0;i<n;i++){c[i]=(x[i]-mean)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));tot+=c[i]*c[i]}
  function mag(g){var w=2*Math.PI*g/sr,cw=Math.cos(w),sw=Math.sin(w),re=0,im=0,cr=1,ci=0,t;
    for(var k=0;k<n;k++){re+=c[k]*cr;im-=c[k]*ci;t=cr*cw-ci*sw;ci=cr*sw+ci*cw;cr=t;if((k&1023)===1023){t=Math.sqrt(cr*cr+ci*ci);cr/=t;ci/=t}}
    return re*re+im*im}
  /* 1.7.4：輕輕彈時自相關可能偏 20～40 音分，只在 ±35 音分內找會找不到。先每 5 音分粗掃 ±60 音分，再在最高點 ±5 音分內細找 */
  var bc=0,bm=-1;for(var cc=-60;cc<=60;cc+=5){var mv=mag(f*Math.pow(2,cc/1200));if(mv>bm){bm=mv;bc=cc}}
  if(Math.abs(bc)>=60)return null;f*=Math.pow(2,bc/1200);
  var r=Math.pow(2,5/1200),a=f/r,b=f*r,gr=(Math.sqrt(5)-1)/2,x1=b-gr*(b-a),x2=a+gr*(b-a),m1=mag(x1),m2=mag(x2);
  for(i=0;i<14;i++){if(m1>m2){b=x2;x2=x1;m2=m1;x1=b-gr*(b-a);m1=mag(x1)}else{a=x1;x1=x2;m1=m2;x2=a+gr*(b-a);m2=mag(x2)}}
  var g=(a+b)/2,pk=mag(g);
  /* 基音能量要夠：Hann 窗下純正弦的峰值約 (n/4)^2·振幅^2，和總能量 n·3/8·振幅^2/2 比較 */
  if(pk<tot*n*.004)return null;   /* 1.7.4：從 .02 降到 .004。輕輕彈時基音能量一格一格忽大忽小（.007～.05），但最高點的位置很穩 */
  if(Math.abs(g-a)<1e-9||Math.abs(g-b)<1e-9)return null;
  return g}
/* 濾掉停弓後的餘音：真的大提琴停弓後基音先消失，會剩下高八度的聲音，不濾會認錯弦。每 60 毫秒餵一次 */
/* pluck（1.7.4）：撥弦的聲音會慢慢變小。峰值改成很慢才忘記（每格 ×.998），
   餘音很小時自相關跳到高八度（或其他泛音）就不會被當成新的音 */
function makeTracker(pluck){
  var f=0,peak=0,quiet=0;
  return function(r){
    var pk=typeof pluck==='function'?pluck():pluck;
    if(!r){if(++quiet>(pk?40:10))f=peak=0;return null}quiet=0;peak*=pk?.998:.99;   /* 撥弦：餘音常斷斷續續，記得上一個音久一點（約 2.4 秒） */
    if(f){var c=1200*Math.log(r.f/f)/Math.LN2;
      if(Math.abs(c)>100){
        if(r.rms<peak*.25)return null;
        for(var h=2;h<=4;h++)if(Math.abs(c-1200*Math.log(h)/Math.LN2)<60&&r.rms<peak*.7)return null;
        peak=0}}
    f=r.f;peak=Math.max(peak,r.rms);return r}}
/* 1.7.3 撥弦：偶爾會把音認成高（低）八度。這個音離每條弦都超過 150 音分，但除以 2（乘以 2）後
   離某條弦不到 60 音分時，就當成八度誤判，改回那條弦的八度。fs＝這個樂器每條弦的標準頻率 */
function snapOct(f,fs){
  function d(g){var b=1e9;for(var i=0;i<fs.length;i++){var c=Math.abs(1200*Math.log(g/fs[i])/Math.LN2);if(c<b)b=c}return b}
  if(d(f)<=150)return f;var a=f/2,b=f*2;if(d(a)<60)return a;if(d(b)<60)return b;return f}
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
/* 弦樂調音器（2026-12-27 Alison）。由 app repo tools/tuner/gen.py 產生：偵測＝detect.js，標準音＝今日 A 音的拉弦聲，畫面＝app.js。文字在 window.TU_TEXT */
(function(){
var T=window.TU_TEXT,KEY='ap-tuner-v1',$=function(i){return document.getElementById(i)};
var COLORS=['#C34F4B','#BB5D00','#A27000','#798300','#33903C','#009575','#0091A4','#0085C5','#4E75D2','#8264C8','#A557AA','#BB4E7F'],NAMES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
if(T.names)NAMES=T.names;   /* App：跟著音名顯示設定 */
/* 音名編號、距離 A4 幾個半音（平均律） */
var SET={vn:[[7,-14],[2,-7],[9,0],[4,7]],va:[[0,-21],[7,-14],[2,-7],[9,0]],vc:[[0,-33],[7,-26],[2,-19],[9,-12]],
  gt:[[4,-29],[9,-24],[2,-19],[7,-14],[11,-10],[4,-5]],   /* 1.7.3 吉他 E2 A2 D3 G3 B3 E4 */
  uk:[[7,-2],[0,-9],[4,-5],[9,0]]};                         /* 1.7.3 烏克麗麗 G4 C4 E4 A4（第 4 弦 G 比 C 高） */
var PLUCK={gt:1,uk:1};   /* 撥弦：聲音很快變小，判斷要寬一點、標準音用撥弦聲 */
var OK=4,JUST=5,FAR=60,S={inst:'vn',a4:440,mode:'guess'};
try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');if(SET[o.inst])S.inst=o.inst;if(o.a4===442)S.a4=442;if(o.mode==='direct')S.mode='direct'}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function F(s){var a=arguments;return String(s).replace(/\{(\d)\}/g,function(m,i){return a[+i+1]})}
function hg(){return window.hyGame||null}
function ev(n,p){try{if(window.hyGame)window.hyGame.event(n,p)}catch(e){}}
var quiet=0,awayAt=0,micSrc=null,heard=false,V=null,dead=0,tries=0,job=0,lvl=0,read=0,ctx,out,an,stream,src,buf,wbuf=new Float32Array(2048),timer=0,mute=0,hist=[],cur=-1,phase='idle',cap=0,done=[],hit=0,asked=0,okSince=0,lost=0,track=makeTracker(),raf=0,refUntil=0,refTok=0,hot=0,keys=[];
function strs(){var set=SET[S.inst];return set.map(function(s){var dup=set.filter(function(x){return x[0]===s[0]}).length>1,oct=4+Math.floor((s[1]+9)/12);return{pc:s[0],n:NAMES[s[0]]+(dup?oct:''),f:S.a4*Math.pow(2,s[1]/12)}})}
function pl(){return !!PLUCK[S.inst]}
function tx(k){return (strs().length===6&&T[k+'6'])||(pl()&&T[k+'P'])||T[k]}   /* 撥弦／六條弦用的句子 */
/* 撥弦聲（Karplus–Strong）：標準音用，吉他、烏克麗麗才用 */
function pluck(sr,f,dur){var n=Math.round(sr*dur),x=new Float32Array(n),p=Math.max(2,Math.round(sr/f)),b=new Float32Array(p),i,j=0,lp=f<200?.996:.992;
  for(i=0;i<p;i++)b[i]=Math.random()*2-1;
  for(i=0;i<n;i++){var a=b[j],c=b[(j+1)%p];x[i]=a*.5;b[j]=lp*.5*(a+c);j=(j+1)%p}
  for(i=0;i<Math.min(n,200);i++)x[i]*=i/200;for(i=0;i<2000;i++)x[n-1-i]*=i/2000;return x}
function count(){return done.filter(Boolean).length}
function total(){return SET[S.inst].length}
/* 聲音類別：App 裡調音器在 iframe，外層也要一起切，不然 iPhone 會停在「只播放」，麥克風收不到 */
function session(k){[window,window.parent].forEach(function(w){try{if(w.navigator.audioSession)w.navigator.audioSession.type=k}catch(e){}})}
function audio(){if(!ctx||ctx.state==='closed'){ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.connect(ctx.destination);V=makeWave(ctx)}if(ctx.state!=='running')ctx.resume().catch(function(){});return ctx}
/* 切到背景、換功能、來電之後，舊的聲音引擎可能停在「中斷」叫不醒，所以每次都換新的 */
function drop(){if(V)V.stop();if(ctx)try{ctx.close()}catch(e){}ctx=out=src=V=null;refUntil=0}

/* ---------- 音圈：和 App 一樣的 12 個音名，只有這把琴的四條弦會亮 ---------- */
(function(){var ns='http://www.w3.org/2000/svg',R=30.5;for(var i=0;i<12;i++){
  var a=i/12*2*Math.PI-Math.PI/2,d=.201,p=document.createElementNS(ns,'path'),c=function(x){return (50+R*Math.cos(x)).toFixed(2)+' '+(50+R*Math.sin(x)).toFixed(2)};
  p.setAttribute('d','M'+c(a-d)+' A'+R+' '+R+' 0 0 1 '+c(a+d));$('ring').appendChild(p);
  var b=document.createElement('button');b.type='button';b.textContent=NAMES[i];b.style.left=(50+41.5*Math.cos(a))+'%';b.style.top=(50+41.5*Math.sin(a))+'%';b.style.setProperty('--c',COLORS[i]);b.dataset.pc=i;$('wheel').appendChild(b);keys.push(b)}})();
function draw(){
  var all=strs(),segs=$('ring').children;
  keys.forEach(function(b,pc){var idx=[];all.forEach(function(s,k){if(s.pc===pc)idx.push(k)});var i=idx.length?idx[0]:-1,on=i>=0,ok=on&&idx.every(function(k){return done[k]}),play=idx.indexOf(cur)>=0;
    if(play)i=cur;
    b.className='key'+(!on?' locked':ok?' hit':play?' playing':'');b.disabled=!on;
    if(ok)b.dataset.fb='✓';else delete b.dataset.fb;
    b.textContent=NAMES[pc];if(idx.length>1){b.dataset.n=idx.length;var sm=document.createElement('small');sm.textContent='×'+idx.length;/* 1.7.3：×2 做成左上角小標籤，不擠到按鈕第二行（右上角留給 ✓） */sm.style.cssText='position:absolute;top:-7px;left:-7px;min-width:20px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:999px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);font:700 10px/16px var(--sans,sans-serif);text-align:center;white-space:nowrap;pointer-events:none';b.appendChild(sm)}else delete b.dataset.n;
    if(on)b.setAttribute('aria-label',F(ok?T.keyOk:T.key,idx.map(function(k){return all[k].n}).join(' / ')));else b.setAttribute('aria-hidden','true');if(on)b.removeAttribute('aria-hidden');
    segs[pc].style.stroke=on?COLORS[pc]:'var(--dw-off,#e3e4e9)'})}
function say(t){if($('status').textContent!==t)$('status').textContent=t}
function face(n,c){$('face').textContent=n;$('cents').textContent=c||''}
function needle(c){var d=$('dot');d.hidden=c===null;if(c===null){d.className='da-dot';return}
  d.className='da-dot'+(Math.abs(c)<=OK?' ok':'');d.style.left=(50+Math.max(-48,Math.min(48,c)))+'%';var r=Math.round(c);face(strs()[cur].n,r?F(T.cents,(r>0?'+':'−')+Math.abs(r)):F(T.cents,0))}

/* ---------- 圓形聲波 ---------- */
var cv=$('scope'),g2=cv.getContext('2d'),dpr=1,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){dpr=Math.min(window.devicePixelRatio||1,2);var r=cv.getBoundingClientRect();cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));scope()}
/* 形狀和絕對音感養成所一樣；拉弦時大小跟著麥克風收到的音量 */
function scope(){
  var ref=performance.now()<refUntil,hear=!!an&&!ref&&cur>=0,now=performance.now(),s=null,k=1,i,q=0;
  if(V&&ref)s=V.an;
  else if(V&&hear){an.getFloatTimeDomainData(wbuf);for(i=0;i<1024;i++)q+=wbuf[i]*wbuf[i];q=Math.sqrt(q/1024);lvl+=((q>.002?Math.min(1,q*14+.35):0)-lvl)*.25;k=lvl;if(k>.03){V.hold(strs()[cur].f);s=V.an}}
  else lvl=0;
  if(s&&(!calm||now-read>900)){s.getFloatTimeDomainData(wbuf);read=now}
  ringWave(g2,cv.width,cv.height,s?wbuf:null,k,2.2*dpr,s?COLORS[ref?refPc:strs()[cur].pc]:getComputedStyle(cv).getPropertyValue('--dw-idle').trim()||'#c9cbd3')}
function loop(){scope();raf=an||performance.now()<refUntil?requestAnimationFrame(loop):0;if(!raf)scope()}
function kick(){if(!raf)raf=requestAnimationFrame(loop)}
var refPc=9;

/* ---------- 標準音：點一條弦就播 ---------- */
$('wheel').addEventListener('click',function(e){var b=e.target.closest('.key');if(!b||b.disabled||phase==='ask'||phase==='wait')return;
  var pc=+b.dataset.pc,same=strs().filter(function(x){return x.pc===pc}),k2=b._alt=(b._alt==null?0:b._alt+1)%same.length,s=same[k2],c=(an||session('playback'),audio()),x=pl()?pluck(SR,s.f,2.4):bow(SR,s.f,s.f,2.2),bf=c.createBuffer(1,x.length,SR),n=c.createBufferSource(),t=++refTok;
  if(src)try{src.stop()}catch(e){}src=n;bf.getChannelData(0).set(x);n.buffer=bf;n.connect(out);n.start();V.voice(s.f,0,1.9);
  refPc=pc;refUntil=performance.now()+2400;mute=refUntil+250;hist=[];okSince=0;kick();b.classList.add('ringing');setTimeout(function(){b.classList.remove('ringing')},2300);
  ev('ap_tuner_ref',{option:S.inst});
  if(phase==='idle'||phase==='end'||phase==='listen'){say(F(T.ref,s.n,s.f.toFixed(1)));setTimeout(function(){if(t===refTok){if(phase==='listen')say(count()?tx('next'):tx('first'));else if(phase==='idle')say(tx('ready'))}},2700)}});

/* ---------- 麥克風 ---------- */
function show(v){$('instBox').hidden=v;$('idle').hidden=v;$('play').hidden=!v;$('fin').hidden=true;$('line').hidden=!v}
function start(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){say(T.noApi);return}
  phase='wait';$('go').disabled=true;say(T.allow);tries=0;
  open(function(){
    done=[];hit=asked=0;cur=-1;track=makeTracker(pl);mute=0;show(true);$('room').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});listen();kick();timer=setInterval(tick,60);
    var h=hg();if(h)h.roundStart({option:'tuner_'+S.mode,level:S.inst});
  },function(e){off();$('go').disabled=false;phase='idle';var no=e&&(e.name==='NotAllowedError'||e.name==='SecurityError');say(no?T.denied:T.noMic);ev('ap_tuner_mic_error',{reason:no?'denied':'other'})})}
/* 打開麥克風。job：只認最後一次，途中離開就把麥克風關掉 */
function open(yes,no){
  var id=++job;drop();session('play-and-record');dead=performance.now();
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(m){got(m)}).catch(function(e){if(id===job)no(e)});
  function got(m,late){
    if(id===job&&document.hidden&&!late){setTimeout(function(){got(m,1)},800);return} /* 授權視窗剛關掉的瞬間不算離開 */
    if(id===job&&document.hidden&&phase==='away'){m.getTracks().forEach(function(t){t.stop()});job++;return} /* 又離開了，等下次回來 */
    if(id!==job||document.hidden){m.getTracks().forEach(function(t){t.stop()});if(id===job){off();$('go').disabled=false;phase='idle';say(tx('ready'))}return}
    stream=m;heard=false;$('go').disabled=false;audio();an=ctx.createAnalyser();an.fftSize=8192;buf=new Float32Array(8192);micSrc=ctx.createMediaStreamSource(m);micSrc.connect(an);dead=performance.now();
    m.getTracks()[0].onended=function(){if(stream===m)again()};yes()}}
/* 收不到聲音（一直完全是 0、引擎停住、麥克風被系統收走）就自動重接，最多 3 次；還是不行就回到開始畫面說明 */
function again(){
  function fail(){off();phase='idle';done=[];cur=-1;show(false);needle(null);face('♪');draw();say(T.noMic)}
  if(tries>=3)return fail();
  tries++;if(stream)stream.getTracks().forEach(function(t){t.onended=null;t.stop()});stream=null;an=null;hist=[];
  open(kick,fail)}
function alive(){
  var n=performance.now(),run=ctx.state==='running',tr=stream&&stream.getAudioTracks()[0],m=0,i;
  if(!heard){for(i=0;i<buf.length;i+=4)m=Math.max(m,Math.abs(buf[i]));if(m>1e-7&&run)heard=true}
  if(heard&&run&&tr&&!tr.muted){dead=n;return true}
  if(!run&&ctx.state!=='closed')ctx.resume().catch(function(){});
  if(n-dead>1800)again();return false}
function off(){job++;clearInterval(timer);timer=0;if(stream)stream.getTracks().forEach(function(t){t.onended=null;t.stop()});stream=null;an=null;micSrc=null;drop();session('auto');session('playback')}
window.tunerOff=function(){if(an||phase==='wait')off()};
function stop(){off();var h=hg();if(h)h.roundEnd({result:'quit',item_count:asked,correct_count:hit});phase='idle';done=[];cur=-1;show(false);needle(null);face('♪');draw();say(tx('ready'))}
function finish(){off();phase='end';cur=-1;needle(null);face('♪');ask(false);$('play').hidden=true;$('fin').hidden=false;$('line').hidden=true;draw();say(tx('allOk')+(asked?'\n'+F(T.ear,hit,asked):''));$('fin').focus();var h=hg();if(h)h.roundEnd({result:'complete',item_count:asked,correct_count:hit})}
function ask(v){$('answers').hidden=!v}
function listen(){phase='listen';quiet=performance.now();hist=[];okSince=0;cur=-1;ask(false);needle(null);face('♪');say(count()?tx('next'):tx('first'));draw()}
function near(f){var b=0,d=1e9;strs().forEach(function(s,i){var c=1200*Math.log(f/s.f)/Math.LN2;if(Math.abs(c)<Math.abs(d)){d=c;b=i}});return{i:b,c:d}}
function med(a){a=a.slice().sort(function(x,y){return x-y});return a[a.length>>1]}
function tick(){
  if(!an)return;an.getFloatTimeDomainData(buf);if(!alive()||performance.now()<mute)return;
  var all=strs(),fs=all.map(function(x){return x.f}),r=detectPitch(buf,ctx.sampleRate,Math.min.apply(0,fs)*.75,Math.max.apply(0,fs)*1.35,pl());if(r&&pl())r.f=snapOct(r.f,fs);r=track(r&&r.clarity>=.88?r:null);
  if(!r){lost++;if(lost>5){hist=[];okSince=0;if(phase==='tune')$('dot').hidden=true}
    if((phase==='listen'||phase==='tune')&&performance.now()-quiet>5000){quiet=Infinity;say(T.closer)} /* 5 秒聽不到穩定的音，提示一次；再聽到音才重新計時 */
    return}
  lost=0;quiet=performance.now();if(phase==='ask'||phase==='show'||phase==='pause')return;var k=near(r.f);
  if(hist.length&&hist[hist.length-1].i!==k.i)hist=[];hist.push(k);if(hist.length>12)hist.shift();
  var c=med(hist.slice(-5).map(function(h){return h.c})),n=all[k.i].n;
  if(phase==='listen'){
    if(hist.length<3)return;if(cur!==k.i){cur=k.i;draw();face(n)}
    if(Math.abs(c)>150&&hist.length>5){say(F(c<0?T.farLow:T.farHigh,n));hist=hist.slice(-6);return}
    if(hist.length<(pl()?6:12))return;   /* 1.7.4：撥弦聲音短，6 格（約 0.36 秒）就認定是哪條弦 */
    var v=hist.map(function(h){return h.c}),m=med(v),sp=med(v.map(function(x){return Math.abs(x-m)}));if(sp>6)return;
    if(done[cur])return say(F(T.already,n));
    if(S.mode==='guess'&&Math.abs(m)<=FAR){cap=m;phase='ask';say(F(T.ask,n));ask(true)}else tune();return}
  if(k.i!==cur){if(hist.length>=6)listen();return}
  needle(c);if(Math.abs(c)<=OK){if(!okSince)okSince=performance.now();if(performance.now()-okSince>(pl()?300:700)){done[cur]=1;draw();if(count()===total())return finish();say(F(T.ok,n));phase='pause';setTimeout(function(){if(phase==='pause')listen()},1300)}}
  else{okSince=0;say(F(c<0?T.low:T.high,n))}}
function tune(){phase='tune';hist=[];okSince=0;ask(false)}
$('answers').onclick=function(e){var b=e.target.closest('button');if(!b||phase!=='ask')return;var w=Math.abs(cap)<=JUST?0:cap<0?-1:1,g=+b.dataset.a,n=Math.round(Math.abs(cap));asked++;if(g===w)hit++;
  phase='show';[].forEach.call(this.children,function(x){if(+x.dataset.a===w)x.classList.add('good');else if(x===b)x.classList.add('bad')});needle(cap);say((g===w?T.right:T.wrong)+(T.sep||'')+(w?F(w<0?T.wasLow:T.wasHigh,n):T.wasOk));var me=this;
  setTimeout(function(){[].forEach.call(me.children,function(x){x.classList.remove('good','bad')});if(phase==='show')tune()},2000)};
function paintSet(){$('inst').value=S.inst;$('a4').value=S.a4;$('mode').value=S.mode}
$('inst').onchange=function(){if(!SET[this.value])return;S.inst=this.value;done=[];cur=-1;save();paintSet();draw();say(tx('ready'));ev('game_settings',{setting:'tuner_'+S.inst})};
$('a4').onchange=function(){S.a4=+this.value;save();ev('game_settings',{setting:'tuner_'+S.a4})};
$('mode').onchange=function(){S.mode=this.value;save();ev('game_settings',{setting:'tuner_'+S.mode})};
$('go').onclick=start;$('stopBtn').onclick=stop;$('again').onclick=function(){done=[];phase='idle';show(false);draw();say(tx('ready'))};
/* 離開：麥克風馬上關掉，已調好的弦留著；10 分鐘內回來自動繼續，更久就回到開始畫面 */
function leave(){off();phase='away';awayAt=Date.now();cur=-1;hist=[];ask(false);needle(null);face('♪');draw()}
function back(){
  if(Date.now()-awayAt>6e5)return stop();
  tries=0;say(count()?tx('next'):tx('first'));var n=0;
  (function go(){if(document.hidden||phase!=='away')return;
    open(function(){track=makeTracker(pl);mute=0;tries=0;listen();kick();timer=setInterval(tick,60)},function(){if(phase==='away'&&++n<3)setTimeout(go,900);else if(phase==='away'){stop();say(T.noMic)}})})()}
document.addEventListener('visibilitychange',function(){
  if(document.hidden){if(timer)leave();else if(phase==='away')job++}
  else if(phase==='away')setTimeout(function(){if(!document.hidden&&phase==='away')back()},300)});
window.addEventListener('resize',size);
/* iPhone 從背景回來，canvas 可能變成灰塊：換一個新的重畫 */
document.addEventListener('visibilitychange',function(){if(document.hidden)return;setTimeout(function(){var n=cv.cloneNode(false);cv.parentNode.replaceChild(n,cv);cv=n;g2=cv.getContext('2d');size()},60)});
document.querySelectorAll('[data-share]').forEach(function(b){b.onclick=function(){
  var m=b.dataset.share,url=T.url+'?ref=share',E=encodeURIComponent,h=hg();if(h)h.share(m,'game');
  if(m==='copy_link'){var ok=function(){var o=b.textContent;b.textContent=T.copied;setTimeout(function(){b.textContent=o},1800)};if(navigator.clipboard)navigator.clipboard.writeText(T.share+' '+url).then(ok,function(){prompt(T.copy,url)});else prompt(T.copy,url);return}
  var u={line:'https://line.me/R/share?text='+E(T.share+' '+url),facebook:'https://www.facebook.com/sharer/sharer.php?u='+E(url),threads:'https://www.threads.net/intent/post?text='+E(T.share+' '+url),x:'https://twitter.com/intent/tweet?text='+E(T.share)+'&url='+E(url),telegram:'https://t.me/share/url?url='+E(url)+'&text='+E(T.share)}[m];
  if(u)window.open(u,'_blank','noopener')}});
paintSet();draw();face('♪');say(tx('ready'));size();
})();
