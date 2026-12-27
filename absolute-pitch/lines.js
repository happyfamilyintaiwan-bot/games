/* 斷句：讓換行停在合理的地方，每行長度相近（2026-12-27 Alison）。網頁和 App 共用，不靠瀏覽器支援 text-wrap。
   做法：量出每個可換行位置的寬度，挑「行寬差最小＋斷點最自然」的組合，插入 <br class="ln">。文字內容不變。 */
(function(){
'use strict';
if(window.hyLines||!window.MutationObserver||!window.WeakMap)return;
var lang=(document.documentElement.lang||'en').slice(0,2),cjk=lang==='zh'||lang==='ja';
var SKIP='svg,canvas,select,textarea,input,script,style,noscript,.key,.kh-brand-row,#startBtn,[data-noln]';
var seg=lang==='zh'&&window.Intl&&Intl.Segmenter?new Intl.Segmenter('zh-Hant',{granularity:'word'}):null;
if(lang==='zh'&&!seg)return;
/* 斷點代價：句尾 0、逗號 .3、一般 N、硬拆 W；null＝不能斷 */
var N=cjk?3.2:1,W=cjk?9:5;
var SMALL={en:'a an the to of in on at by for or and is it if as no your you with this that than from',de:'der die das den dem des ein eine einen einem einer zu im in am an auf ab von vom mit für ob und oder ist es du dein deine deinem deinen nach zum zur als so wie nicht noch kein keine',fr:'le la les un une des du de au aux à et ou en sur par pour avec sans est ce cet cette ces si votre vos se ne pas plus très',es:'el la los las un una de del al a y o en por para con sin es si tu tus se no más muy su que',pt:'o a os as um uma de do da dos das no na nos nas ao à e ou em por para com sem é se seu sua não mais que',it:'il lo la i gli le un uno una di del della dei delle da dal al alla a e o in nel nella su sul per con senza è se tuo tua si non più che'};
var small={};(SMALL[lang]||'').split(' ').forEach(function(x){small[x]=1});
var KO_NEXT=/^(수|것|거|게|때|줄|뿐|중|번|개|분|초|음|문제|있|없|않|해요|주세요|보세요|돼요)/,KO_PREV=/^(안|못|더|한|이|그|저|몇|첫|각|잘|꼭|다시|바로|어느|모든|전체|아직)$/;
var ZH_START='就也都再先請把在和跟從會要你我是按聽用這那又才還不沒看練到與或但可想給讓每當若如',ZH_TAIL='的了嗎呢吧著過地得們';
function zhBreaks(s,out){
  var a=Array.from(seg.segment(s)),i,A,B,c;
  for(i=1;i<a.length;i++){A=a[i-1].segment;B=a[i].segment;c=N;
    if(/^[\s]/.test(B)||/\s$/.test(A))continue;
    if(ZH_TAIL.indexOf(B)>=0)c=W+3;
    else if(/^[個條次題天種些顆首段]/.test(B)&&/[一二兩三四五六七八九十幾半0-9]$/.test(A)||/[一二兩三四五六七八九十幾半0-9][個]$/.test(s.slice(0,a[i].index)))c=W+4;
    else if(/[這那每哪某兩幾一二三四五六七八九十各第0-9}]$/.test(A)||/^(這|那|每|哪|某|幾|一|兩|整|各)[個條次題天種些顆首段]$/.test(A))c=W;
    else if(/[0-9A-Za-z♯%°]$/.test(A)&&/^[0-9A-Za-z♯%°]/.test(B))continue;
    else if(B[0]==='（')c=N+1;
    else if(A.length===1&&ZH_TAIL.indexOf(A)<0&&/[㐀-鿿]/.test(A))c=W;
    else if(B.length===1&&/[㐀-鿿]/.test(B)&&ZH_START.indexOf(B)<0)c=W;
    else if(/^[0-9A-Za-z{]/.test(B)&&/[㐀-鿿]$/.test(A))c=N+1;
    else if(B==='看'&&/[聽試]$/.test(A))c=W;
    out[a[i].index]=c}
}
function jaBreaks(s,out){
  for(var i=1;i<s.length;i++){var p=s[i-1],n=s[i],pre=s.slice(Math.max(0,i-3),i);
    if(/[ぁ-ゖ]/.test(p)&&/[㐀-鿿ァ-ヺA-Za-z0-9「『（{]/.test(n)){
      out[i]=/(この|その|あの|どの|[^ぁ-ゖ]お|^お|[^ぁ-ゖ]ご|^ご)$/.test(pre)?W:/の$/.test(pre)?N+2:N}
    else if(/[㐀-鿿ァ-ヺーA-Za-z0-9]/.test(p)&&/[「『（]/.test(n))out[i]=N+2;
    else if(p==='・'||/[ァ-ヺー]/.test(p)&&/[㐀-鿿]/.test(n))out[i]=N+1;
    else if(/[㐀-鿿]/.test(p)&&/[ァ-ヺ]/.test(n))out[i]=N+3}
}
var OPEN=/[「『（(《〈“‘«„¿¡\[]/,CLOSE=/[」』）)》〉”’»，。、！？：；,.!?:;…%‥・ー\]]/;
function costs(s){
  var out={},marks=[],i,m,re;
  if(lang==='zh')zhBreaks(s,out);if(lang==='ja')jaBreaks(s,out);
  /* 空白 */
  re=/[ \t\n\u3000]+/g;while(m=re.exec(s)){
    var e=m.index+m[0].length,A=(s.slice(0,m.index).match(/[^ \t\n\u3000]+$/)||[''])[0],B=(s.slice(e).match(/^[^ \t\n\u3000]+/)||[''])[0];if(!A||!B)continue;
    var a=A.replace(/^[^\wÀ-ɏ가-힣♯]+/,'').toLowerCase(),c=N;
    if(/^[?!:;»%–—→\/]/.test(B)||/^[«¿¡–—\/]$/.test(A)){if(!/^[–—→]/.test(B)){continue}c=W}
    else if(cjk)c=/\u3000/.test(m[0])?1:W;
    else if(small[a]||/^\d+$/.test(a))c=W;
    else if(lang==='ko'&&(KO_NEXT.test(B)||KO_PREV.test(A)))c=W;
    else if(/^[A-ZÀ-Þ]/.test(A)&&/^[A-ZÀ-Þ]/.test(B)&&lang!=='de')c=2.5;
    out[e]=c}
  /* 標點：句尾最好，逗號次之 */
  re=/[。！？…，、：；]+[」』）]*|[.!?,:;]+[)”’»“]*(?=[ \n])|[」』）](?![。！？…，、：；」』）])/g;while(m=re.exec(s)){
    var k=m.index+m[0].length;while(/[ \n\u3000]/.test(s[k]||''))k++;if(k>=s.length)continue;if(!cjk&&k===m.index+m[0].length)continue;if(lang==='ja'&&/[」』）]$/.test(m[0])&&/[ぁ-ゖ]/.test(s[k]))continue;
    marks.push(k);out[k]=/[。！？…]|[.!?](?=[)”’»“]*$)/.test(m[0])?0:/、/.test(m[0])?1:/^[」』）]$/.test(m[0])?N+1:.3}
  /* 不要一句話剛開頭、或快講完時才換行 */
  marks.forEach(function(k){for(i in out){var d=+i-k,z=cjk||lang==='ko'?4:9;if(marks.indexOf(+i)<0){if(d>0&&d<z)out[i]+=2;if(d<0&&-d<z)out[i]+=1.5}}});
  /* 括號裡盡量不斷 */
  re=/[（(「『“«][^（(「『“«）)」』”»]{1,40}[）)」』”»]/g;while(m=re.exec(s))for(i in out)if(+i>m.index&&+i<m.index+m[0].length)out[i]+=/[（(]/.test(m[0][0])?(m[0].length<13?8:3):1.5;
  for(i in out){i=+i;var q=i;while(q>0&&/[ \n\u3000]/.test(s[q-1]))q--;if(CLOSE.test(s[i])&&!/^[.…]/.test(s[i])||OPEN.test(s[q-1]||''))delete out[i]}
  return out}
function plan(P,avail,para){ /* P=[{x0:下一行起點,x1:這行終點,c}]，頭尾也在內 */
  var n=P.length,total=P[n-1].x1-P[0].x0,L,lo,a=null,a2;
  function run(L){
    var T=para?avail:Math.min(avail,total/L),best=[],from=[],k,i,j;
    for(k=0;k<=L;k++){best[k]=[];from[k]=[]}best[0][0]=0;
    for(k=1;k<=L;k++)for(j=k;j<n;j++){var b=Infinity,f=-1;
      for(i=k-1;i<j;i++){if(best[k-1][i]===undefined||best[k-1][i]===Infinity)continue;var w=P[j].x1-P[i].x0;if(w>avail)continue;
        var d=(T-w)/T,end=j===n-1;d=para&&end?(w<avail*.3?1:0):d*d*11;
        var v=best[k-1][i]+d+(end?0:P[j].c);if(v<b){b=v;f=i}}
      best[k][j]=b;from[k][j]=f}
    if(!(best[L][n-1]<Infinity))return null;
    var r=[],q=n-1;for(k=L;k>1;k--){q=from[k][q];r.unshift(q)}return{v:best[L][n-1],b:r}}
  lo=Math.max(2,Math.ceil(total/avail));for(L=lo;L<=lo+2;L++){a=run(L);if(a)break}
  if(!a)return null;
  if(para||L<=5){a2=run(L+1);if(a2&&a2.v+(L<3?1.6:2.6)<a.v)a=a2}
  return a.b}
var key=new WeakMap(),seen=new WeakSet(),ro=window.ResizeObserver?new ResizeObserver(function(es){batch(es.map(function(e){return e.target}))}):null;
/* 看得到的馬上排（畫面不會閃），其餘每次最多做 8 毫秒，切分頁不會卡住 */
var wait=[],busy=0;
function batch(l,force){
  var h=window.innerHeight*1.1,now=[];
  l.forEach(function(e){if(!e.isConnected||!e.clientWidth)return;var b=e.getBoundingClientRect();if(b.bottom>-50&&b.top<h)now.push(e);else wait.push([e,force])});
  now.forEach(function(e){fit(e,force)});flush();if(wait.length&&!busy){busy=1;setTimeout(work,30)}}
function work(){var t=performance.now(),x;while(wait.length&&performance.now()-t<8){x=wait.shift();fit(x[0],x[1])}flush();if(wait.length)setTimeout(work,16);else busy=0}
function inlineOnly(el){for(var c=el.firstElementChild;c;c=c.nextElementSibling){if(c.tagName==='BR')continue;if(getComputedStyle(c).display!=='inline'||!inlineOnly(c))return false}return true}
function clear(el){var b=el.querySelectorAll('br.ln');if(b.length){b.forEach(function(x){x.remove()});el.normalize()}}
function fit(el,force){
  if(!el.isConnected||!el.clientWidth)return;
  var k=el.textContent+'|'+el.clientWidth+'|'+el.querySelectorAll('br').length;if(!force&&key.get(el)===k)return;
  clear(el);key.set(el,el.textContent+'|'+el.clientWidth+'|'+el.querySelectorAll('br').length);
  var cs=getComputedStyle(el);if(/nowrap|^pre$/.test(cs.whiteSpace))return;
  var box=el,flex=/flex|grid/.test(cs.display);
  if(flex){if(el.firstElementChild&&!(el.children.length===1&&el.firstElementChild.className==='lnw'))return;
    if(!el.firstElementChild){box=document.createElement('span');box.className='lnw';box.style.display='block';while(el.firstChild)box.appendChild(el.firstChild);el.appendChild(box)}else box=el.firstElementChild}
  if(!inlineOnly(box))return;
  var avail=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-.5,pre=/^pre/.test(cs.whiteSpace);
  /* 單行就不用處理 */
  var lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.4,r=document.createRange();r.selectNodeContents(box);var h=r.getBoundingClientRect().height;if(h<lh*1.25)return;
  var parts=[[]],w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),t;
  while(t=w.nextNode()){if(t.nodeType===1){if(t.tagName==='BR')parts.push([]);continue}
    if(pre&&t.data.indexOf('\n')>=0){var o=0;t.data.split('\n').forEach(function(x,i){if(i)parts.push([]);parts[parts.length-1].push([t,o,o+x.length]);o+=x.length+1})}
    else parts[parts.length-1].push([t,0,t.length])}
  var old=box.style.whiteSpace;box.style.setProperty('white-space',pre?'pre':'nowrap','important');var ins=[],bail=false,half=parseFloat(cs.fontSize)*.5,lead=getComputedStyle(el,'::before').content;lead=box===el&&lead&&!/^(none|normal|"")$/.test(lead);
  parts.forEach(function(p){
    var s=p.map(function(x){return x[0].data.slice(x[1],x[2])}).join('');if(!s.trim())return;
    function at(i,end){var q=0,x;for(x=0;x<p.length;x++){var l=p[x][2]-p[x][1];if(i<q+l||end&&i===q+l||x===p.length-1)return[p[x][0],p[x][1]+Math.min(i-q,l)];q+=l}}
    function X(i,right){var g=document.createRange(),a;if(right){a=at(i-1);g.setStart(a[0],a[1]);g.setEnd(a[0],a[1]+1);return g.getBoundingClientRect().right}a=at(i);g.setStart(a[0],a[1]);g.setEnd(a[0],Math.min(a[1]+1,a[0].length));return g.getBoundingClientRect().left}
    var b=s.search(/\S/),e=s.replace(/\s+$/,'').length,c=costs(s),P=[{x0:X(b),x1:0,c:0}];
    Object.keys(c).map(Number).sort(function(x,y){return x-y}).forEach(function(i){if(i<=b||i>=e)return;var q=i;while(/[ \n\t\u3000]/.test(s[q-1]))q--;P.push({x0:X(i)-(cjk&&/[「『（《〈【]/.test(s[i])&&/[。，、！？：；」』）》〉】]/.test(s[q-1])?half:0),x1:X(q,true)+(cjk&&/[「『（《〈【]/.test(s[i])&&/[。，、！？：；」』）》〉】]/.test(s[q-1])?half:0),c:c[i],i:i})});
    P.push({x0:0,x1:X(e,true),c:0});
    if(p===parts[0]&&lead)P[0].x0-=Math.max(0,P[0].x0-(box.getBoundingClientRect().left+parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth)));
    var tot=P[P.length-1].x1-P[0].x0;if(tot<=avail)return;
    var para=tot/avail>3.6;if(tot/avail>16)return;
    var res=plan(P,avail,para);if(!res){bail=true;return}
    res.forEach(function(j){ins.push(at(P[j].i))})});
  box.style.removeProperty('white-space');if(old)box.style.whiteSpace=old;if(!box.getAttribute('style'))box.removeAttribute('style');
  if(!bail||ins.length)ins.reverse().forEach(function(x){var br=document.createElement('br');br.className='ln';var n=x[0],o=x[1];if(o>0&&o<n.length)n=n.splitText(o);if(o>=x[0].length&&n===x[0])n.parentNode.insertBefore(br,n.nextSibling);else n.parentNode.insertBefore(br,n)});
  key.set(el,el.textContent+'|'+el.clientWidth+'|'+el.querySelectorAll('br').length)}
function owner(n){var e=n.nodeType===1?n:n.parentElement;while(e&&e!==document.body&&(getComputedStyle(e).display==='inline'||e.className==='lnw'))e=e.parentElement;return e&&e!==document.body?e:null}
function add(n){var e=owner(n);if(!e||e.closest(SKIP))return;if(!seen.has(e)){seen.add(e);if(ro){ro.observe(e);return}}fit(e)}
function scan(root){if(root.nodeType===3){if(root.data.trim())add(root);return}if(root.nodeType!==1||root.closest(SKIP))return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),t,l=[];while(t=w.nextNode())if(t.data.trim().length>3)l.push(t);l.forEach(function(x){if(x.isConnected)add(x)})}
var mo=new MutationObserver(function(rs){var done=new Set();rs.forEach(function(r){var t=r.target;if(done.has(t))return;done.add(t);if(!t.isConnected)return;if(r.type==='characterData'||t.childNodes.length<3&&t.textContent.length<400)scan(t);else r.addedNodes.forEach(function(n){if(n.isConnected)scan(n)})});flush()});
function flush(){mo.takeRecords()}
function known(){return[].filter.call(document.querySelectorAll('*'),function(e){return seen.has(e)})}
function again(){wait=[];batch(known(),true)}
function all(){wait=[];known().forEach(function(e){fit(e,true)});flush()}
var tm;window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(again,120)});
function start(){scan(document.body);flush();mo.observe(document.body,{childList:true,characterData:true,subtree:true});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again)}
window.hyLines={all:all,costs:costs,fit:fit,plan:plan};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
