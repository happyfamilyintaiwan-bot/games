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

/* ---------- 聲音：合成的拉弦音色。偏高偏低只改頻率，音量和音色完全一樣，不能靠別的線索猜 ---------- */
var ctx=null,master=null,wave=null,live=[];
function audio(){
  if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);
    var amp=[0,1,.72,.55,.5,.32,.22,.2,.12,.09,.07,.05,.035,.025],im=new Float32Array(amp),re=new Float32Array(amp.length);
    wave=ctx.createPeriodicWave(re,im)}
  if(ctx.state!=='running')ctx.resume();return ctx}
function keep(node,g){live.push([node,g]);node.onended=function(){live=live.filter(function(x){return x[0]!==node})}}
function base(){return S.inst==='low'?220:440}
function hz(c){return base()*Math.pow(2,c/1200)}
function tone(f,at,dur,peak){
  var c=audio(),t=c.currentTime+.04+at,o=c.createOscillator(),g=c.createGain();peak=peak||.24;
  o.setPeriodicWave(wave);o.frequency.value=f;o.connect(g);g.connect(master);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.09);g.gain.setValueAtTime(peak,t+dur-.18);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  o.start(t);o.stop(t+dur+.03);keep(o,g)}
function noise(at,sec){
  var c=audio(),n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.04+at;
  for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
  s.buffer=b;s.connect(g);g.connect(master);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.05);g.gain.setValueAtTime(.06,t+sec-.08);g.gain.exponentialRampToValueAtTime(.0001,t+sec);
  s.start(t);keep(s,g)}
function mask(){ /* 四個離 A 至少 1.5 個半音、又不落在十二平均律上的音，再加雜音；回傳秒數 */
  for(var i=0;i<4;i++){var k=(1.5+Math.random()*5)*(Math.random()<.5?-1:1);tone(base()*Math.pow(2,k/12),i*.2,.19,.13)}
  noise(.85,.9);return 2}
function hush(){live.forEach(function(x){try{x[1].gain.cancelScheduledValues(0);x[1].gain.setTargetAtTime(0,ctx.currentTime,.02);x[0].stop(ctx.currentTime+.12)}catch(e){}});live=[]}

/* ---------- 流程 ---------- */
var tok=0,mode=null,q=null,list=[],pos=0,right=0,done=0,open=false;
function later(f,sec){var k=tok;setTimeout(function(){if(k===tok)f()},sec*1000)}
function say(h){$('status').innerHTML=h}
function answers(a){$('answers').innerHTML=a.map(function(x){return '<button type="button" class="da-a" data-a="'+x[0]+'">'+x[1]+'</button>'}).join('');lock(true)}
function lock(v){open=!v;[].forEach.call($('answers').children,function(b){b.disabled=v})}
function dot(c){var d=$('dot');if(c===null){d.hidden=true;return}d.hidden=false;d.style.left=(50+c/60*50)+'%';d.className='da-dot'+(c?'':' on')}
function face(t,on){$('face').textContent=t;$('disc').classList.toggle('on',!!on)}
function show(run){$('room').classList.remove('fin');$('idle').hidden=run;$('play').hidden=!run;$('result').hidden=true}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var THREE=[['-1',T.low],['0',T.ok],['1',T.high]];

function start(){
  audio();tok++;hush();mode='daily';right=done=0;pos=0;
  list=[1,-1];if(Math.random()<.5)list.reverse();
  list=list.concat(shuffle([-1,-1,-1,-1,0,0,1,1,1,1]));
  show(true);answers(THREE);ev('tutorial_begin',{});next()}
function next(){
  if(pos>=list.length)return finish();
  var warm=pos<2,c=list[pos]*CENTS[warm?0:S.lv];q={c:c,warm:warm};dot(null);lock(true);face('?',false);
  $('count').textContent=warm?F(T.warmN,pos+1):F(T.qN,pos-1,N);
  if(warm){say(T.warm);face('A',true);tone(base(),.1,1.3);later(function(){face('?',true)},1.9);tone(hz(c),1.9,1.3);later(function(){say(T.ask);lock(false)},2.2);later(function(){face('?',false)},3.3)}
  else{
    if(pos===2){var h=hg();if(h)h.roundStart({option:'daily_a',level:level()});ev('tutorial_complete',{})}
    say(pos===2?T.memFirst:T.mask);var s=mask();later(function(){say(T.askMem);face('?',true);tone(hz(c),0,1.5)},s);later(function(){lock(false)},s+.25);later(function(){face('?',false)},s+1.6)}}
function reply(a){
  if(!open)return;lock(true);tok++;hush();
  if(mode==='ch')return chReply(a);
  var want=q.c?(q.c>0?1:-1):0,ok=a===want;
  [].forEach.call($('answers').children,function(b){if(+b.dataset.a===want)b.classList.add('good');else if(+b.dataset.a===a)b.classList.add('bad')});
  dot(q.c);say('<b>'+(ok?T.right:T.wrong)+'</b> '+(q.c?F(q.c>0?T.wasHigh:T.wasLow,Math.abs(q.c)):T.wasOk));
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
  $('rScore').textContent=right+' / '+N;
  $('rLv').innerHTML=F(T.now,CENTS[S.lv])+(prev?' '+(S.lv>prev.lv?T.up:S.lv<prev.lv?T.down:T.same):'');
  $('rNote').textContent=S.lv>=CH_LV?T.noteFine:T.note;paint();$('result').focus()}
function stop(){tok++;hush();var h=hg();if(mode==='daily'&&pos>=2&&h)h.roundEnd({result:'quit',item_count:done,correct_count:right});if(mode==='ch'&&h)h.roundEnd({result:'quit',item_count:done,correct_count:right});mode=null;save();show(false);say2(T.stopped);paint()}
function say2(t){$('idleMsg').textContent=t}

/* ---------- 440／442 挑戰：練到差 10 音分才出現 ---------- */
function chStart(){audio();tok++;hush();mode='ch';pos=right=done=0;show(true);answers([['1',T.first],['2',T.second]]);var h=hg();if(h)h.roundStart({option:'a_442',level:level()});chNext()}
function chNext(){
  if(pos>=CH_N){tok++;mode=null;var win=right>=CH_PASS;S.ch=Math.max(S.ch,right);save();var h=hg();if(h)h.roundEnd({result:win?'complete':'fail',item_count:CH_N,correct_count:right});
    show(false);say2(F(win?T.chWin:T.chLose,right,CH_N));paint();return}
  q={w:Math.random()<.5?1:2};dot(null);lock(true);$('count').textContent=F(T.qN,pos+1,CH_N);say(T.chAsk);var k=S.inst==='low'?.5:1;
  face('1',true);tone((q.w===1?442:440)*k,.2,1.3);later(function(){face('2',true)},1.9);tone((q.w===2?442:440)*k,1.9,1.3);later(function(){lock(false)},2.2);later(function(){face('?',false)},3.3)}
function chReply(a){var ok=a===q.w;done++;if(ok)right++;[].forEach.call($('answers').children,function(b){if(+b.dataset.a===q.w)b.classList.add('good');else if(+b.dataset.a===a)b.classList.add('bad')});
  say('<b>'+(ok?T.right:T.wrong)+'</b> '+F(T.chWas,q.w===1?T.first:T.second));later(function(){[].forEach.call($('answers').children,function(b){b.classList.remove('good','bad')});pos++;chNext()},1.6)}

/* ---------- 畫面 ---------- */
function paint(){
  var st=streak(),today=S.log[dkey()];
  $('streak').textContent=F(T.streak,st);$('streak').hidden=!st;$('nowLv').textContent=F(T.now,CENTS[S.lv]);
  $('startBtn').firstChild.textContent=today?T.again:T.start;
  $('days').innerHTML=[13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(function(i){var x=S.log[back(i)];return '<i class="'+(x?'on':'')+(i?'':' now')+'" title="'+back(i)+(x?' '+x.c+'/'+x.n:'')+'"></i>'}).join('');
  $('chBtn').hidden=S.lv<CH_LV&&!S.ch}
$('startBtn').onclick=start;$('againBtn').onclick=start;$('stopBtn').onclick=stop;$('chBtn').onclick=chStart;
$('answers').addEventListener('click',function(e){var b=e.target.closest('button');if(b)reply(+b.dataset.a)});
$('hearBtn').onclick=function(){audio();hush();tone(base(),0,2);say2(F(T.heard,base()));ev('ap_daily_a_listen',{option:S.inst})};
$('inst').value=S.inst;$('inst').onchange=function(){S.inst=this.value;save();ev('game_settings',{setting:'daily_a_'+S.inst})};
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
window.__daTest={S:S,get q(){return q},get open(){return open},get pos(){return pos},CENTS:CENTS};
paint();
})();
