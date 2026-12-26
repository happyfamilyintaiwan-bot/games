/* 塔羅日和：畫面與玩法。牌義和題目在 content.js（由 _build/build.py 產生，不要直接改） */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'), by=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='hy_tarot_v1';
let canSave=true, S={learned:[],notes:[],rev:{}};
/* 今天複習：S.rev[牌]=[第幾級,上次複習日]。答對升一級，隔 1、3、7、14、30 天再出；答錯回到 0，下次先出。
   練習時答錯的牌日期留空，馬上可以複習。沒有連續簽到，隔多久回來都不會歸零 */
const GAP=[0,1,3,7,14,30];
const cleanRev=r=>Object.fromEntries(Object.entries(r&&typeof r==='object'&&!Array.isArray(r)?r:{}).filter(([k,v])=>by[k]&&Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<GAP.length&&(v[1]===''||/^\d{4}-\d{2}-\d{2}$/.test(v[1]))).map(([k,v])=>[k,[v[0],v[1]>today()?'':v[1]]]));
const missed=ids=>{ids.forEach(i=>S.rev[i]=[0,'']);save()};
const daysAgo=d=>d?Math.round((new Date(today()+'T12:00')-new Date(d+'T12:00'))/864e5):999;
const due=id=>{const v=S.rev[id];return !v||daysAgo(v[1])>=Math.max(1,GAP[v[0]])};
/* 先出答錯的，再出隔最久的；all＝還沒到時間的也可以拿來練，但同一天不重複 */
const pool=all=>{const w=id=>{const v=S.rev[id];return !v?1:v[0]?daysAgo(v[1])/GAP[v[0]]:1000};
 return mix([...new Set([...S.learned,...Object.keys(S.rev)])]).filter(id=>all?!S.rev[id]||daysAgo(S.rev[id][1])>0:due(id)).sort((a,b)=>w(b)-w(a))};
const reviewText=()=>{const n=Math.min(5,pool().length);return n?[`今天複習 ${n} 張`,'答錯的和很久沒看的牌，會先出現。']:S.learned.length||Object.keys(S.rev).length?['今天複習完了','想多練幾張也可以。']:['今天複習 5 張','先到牌桌幫一張牌上色，這裡就會有題目。']};
/* 讀進來的資料一律檢查過才用，匯入別人的檔案也一樣 */
const cleanNote=n=>{
  if(!n||typeof n!=='object')return null;
  const t=(v,m=20000)=>typeof v==='string'?v.slice(0,m):'';
  const cards=(Array.isArray(n.cards)?n.cards:[]).filter(c=>Array.isArray(c)&&by[c[0]]).slice(0,3).map(c=>[c[0],c[1]==='r'?'r':'u',t(c[2],20)]);
  return {id:t(n.id,40)||newId(),date:/^\d{4}-\d{2}-\d{2}$/.test(n.date)?n.date:today(),q:t(n.q,300),cards,mine:t(n.mine),ai:t(n.ai),aiName:t(n.aiName,60),other:t(n.other),later:t(n.later)}};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const reload=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');S.learned=(Array.isArray(d.learned)?d.learned:[]).filter(i=>by[i]);S.notes=(Array.isArray(d.notes)?d.notes:[]).map(cleanNote).filter(Boolean);S.rev=cleanRev(d.rev)}catch(e){canSave=false}};reload();
const saved=(ok,from)=>{if(ok)ga('event','tarot_save',{option:from});return ok};
/* 筆記和上色進度的備份文字 */
const pack=()=>JSON.stringify({app:'tarot-hiyori',v:1,site:'https://games.knittinghiyori.com/tarot/',...S},null,1);
const backup=()=>{ga('event','export',{method:'copy_text'});clip(pack(),'複製好了，貼到備忘錄存起來')};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch(e){canSave=false}return canSave};
let tt;const toast=(m,act,fn)=>{const b=$('#toast');b.innerHTML=`<div class="toast">${esc(m)}${act?`<button>${esc(act)}</button>`:''}</div>`;if(act)$('button',b).onclick=()=>{b.innerHTML='';fn()};clearTimeout(tt);tt=setTimeout(()=>b.innerHTML='',act?12000:2800)};

const src=(id,bw,sm)=>'/tarot/img/'+(sm?'s/':'')+id+(bw?'b':'')+'.webp?v='+VER;
/* on＝彩色；both＝黑白和彩色都載入，給「上色」動畫用；都沒有＝黑白 */
const pic=(id,o={})=>{const alt=o.hide?'':by[id].name+(o.r?'，逆位':''),lz=o.lazy?' loading="lazy"':'';
 return `<div class="card ${o.on?'on':''} ${o.r?'r':''}">${o.on&&!o.both?'':`<img src="${src(id,1,o.sm)}" alt="${alt}" width="560" height="980"${lz}>`}${o.on||o.both?`<img class="c" src="${src(id,0,o.sm)}" alt="${o.both?'':alt}" width="560" height="980"${lz}>`:''}</div>`};
const BACK='<div class="card back"></div>';
/* GA4：只送玩了哪一種、對幾題。問題、筆記、抽到哪張牌都不送 */
const ga=(f,...a)=>{try{hyGame[f](...a)}catch(e){}};
const begin=o=>ga('roundStart',{option:o}), end=(n,ok)=>ga('roundEnd',{result:'complete',item_count:n,correct_count:ok}), quit=()=>ga('roundEnd',{result:'quit'});
const ori=r=>r==='r'?'逆位':'正位';
const cname=c=>by[c[0]].name+'（'+ori(c[1])+'）';
/* 先載入下一題的牌圖，換題時才不會空白 */
const warm=ids=>ids.forEach(i=>{new Image().src=src(i)});
/* 只用鍵盤也能點牌：方向鍵移動準星，Enter 點下去。reversed＝牌是倒的；done()＝已經不用找位置 */
const aim=(el,reversed,done)=>{let x=.5,y=.5;el.tabIndex=0;el.setAttribute('role','application');el.setAttribute('aria-label','牌面。用方向鍵移動準星，按 Enter 選擇');
 el.insertAdjacentHTML('beforebegin','<p class="muted kbd">用方向鍵移動準星，按 Enter 選擇。</p>');
 const cross=()=>{let c=$('.cross',el);if(!c){el.insertAdjacentHTML('beforeend','<i class="cross"></i>');c=$('.cross',el)}c.style.left=(reversed?1-x:x)*100+'%';c.style.top=(reversed?1-y:y)*100+'%'};
 el.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],go=e.key==='Enter'||e.key===' ';if(!d&&!go)return;
  if(done&&done()){if(go){e.preventDefault();el.click()}return}e.preventDefault();if(d){const s=e.shiftKey?.1:.04;x=Math.max(.02,Math.min(.98,x+d[0]*s));y=Math.max(.02,Math.min(.98,y+d[1]*s*.6));return cross()}
  cross();const r=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent('click',{clientX:r.left+x*r.width,clientY:r.top+y*r.height,bubbles:true}))});
 const off=()=>$('.cross',el)?.remove();el.addEventListener('blur',off);el.addEventListener('pointerdown',off)};
/* 點牌放大：先看圖和線索，意思收起來，想看再打開 */
const zoom=(id,r)=>{const c=by[id],d=document.createElement('dialog');d.className='zoom';d.setAttribute('aria-label',c.name);
 d.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h2>${c.name}，${ori(r)}</h2><button class="btn alt" id="zx">關閉</button></div>${pic(id,{on:1,r:r==='r'})}<h3>牌上的線索</h3><ul class="clues">${c.clues.map(k=>`<li><b>${k.name}</b>${k.tell}</li>`).join('')}</ul><details><summary class="link">看正位和逆位的意思</summary><p><b>正位</b>　${c.up.join('、')}。${c.upText}</p><p style="margin-top:8px"><b>逆位</b>　${c.rev.join('、')}。${c.revText}</p></details></div>`;
 document.body.append(d);$('#zx',d).onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();d.showModal()};
const zbtn=(c,o)=>`<button class="zm" data-z="${c[0]}" data-zr="${c[1]}" aria-label="放大看${by[c[0]].name}，${ori(c[1])}">${pic(c[0],{...o,on:1,r:c[1]==='r',hide:1})}</button>`;
let cur='';
const show=(h,tab)=>{app.innerHTML=h;$$('#nav button').forEach(b=>b.dataset.go===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));document.body.dataset.v=tab;delete document.body.dataset.start;scrollTo(0,cur?app.offsetTop-(innerWidth>=760?$('#nav').offsetHeight:0):0);if(cur)app.focus({preventScroll:true});cur=tab};
/* 抽牌在 /tarot/draw/，其他都在 /tarot/ */
const ON=document.body.dataset.page==='draw';
const go=h=>{if(ON)h==='draw'?route():location.href='/tarot/#'+h;else if(h==='draw')location.href='/tarot/draw/';else if(location.hash==='#'+h)route();else location.hash=h};

/* 牌桌 */
let group='m',tableY=0;
const vTable=()=>{const got=g=>g.cards.filter(c=>S.learned.includes(c.id)).length,n=S.learned.length,G=GROUPS.find(g=>g.k===group);
 show(`<section class="band field"><div class="in"><div class="head"><div class="stack" style="gap:6px"><h1>塔羅日和</h1><p>點一張牌，找出三個線索，它就會變成彩色。</p></div><div><div class="count">${n===CARDS.length?'78 張都上色了':`已上色 ${n} / ${CARDS.length}`}</div>${n<5?`<p>${n?`再 ${5-n} 張`:'先學會 5 張'}，就可以去練習看看。</p>`:''}</div></div>
 <div class="tabs" role="group" aria-label="選一組牌">${GROUPS.map(g=>`<button data-g="${g.k}" aria-pressed="${g.k===group}">${g.name}<small>${got(g)}/${g.cards.length}</small></button>`).join('')}</div>
 <p class="gnote">${G.note}</p>
 <div class="table">${G.cards.map(c=>`<button data-c="${c.id}" aria-label="${c.name}${S.learned.includes(c.id)?'，已學會':'，還沒上色'}">${pic(c.id,{on:S.learned.includes(c.id),hide:1,lazy:1,sm:1})}${!n&&c.id==='00'?'<span class="tip">從這張開始</span>':''}${c.name}</button>`).join('')}</div></div></section>
 <section class="band"><div class="in row" style="justify-content:space-between"><div><h2>${n?reviewText()[0]:'不想從頭開始？'}</h2><p>${n?reviewText()[1]:'練習和抽牌都可以直接玩，不用先解鎖。'}</p></div><div class="row">${n?'<button class="btn" data-go="review">去複習</button>':''}<button class="btn ${n?'alt':''}" data-go="play">去練習</button><button class="btn alt" data-go="draw">去抽牌</button></div></div></section>`,'table');
 $$('[data-c]').forEach(b=>b.onclick=()=>{tableY=scrollY;go('card-'+b.dataset.c)});if(tableY){scrollTo(0,tableY);tableY=0}
 $$('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;const y=scrollY;vTable();scrollTo(0,y);$(`[data-g="${group}"]`).focus({preventScroll:true})})};

/* 看圖 */
const vCard=id=>{const c=by[id],[L,T,R,B]=c.crop,mates=GROUPS.find(g=>g.k===c.g).cards;group=c.g;let step=S.learned.includes(id)?3:0,miss=0,rev=false,self=0,playing=false;
 const pos=b=>[(b[0]-L)/(R-L),(b[1]-T)/(B-T),(b[2]-L)/(R-L),(b[3]-T)/(B-T)].map(v=>Math.max(0,Math.min(1,v)));
 const mark=(b,k='')=>{const p=pos(b);return `<i class="mark ${k}" style="left:${p[0]*100}%;top:${p[1]*100}%;width:${(p[2]-p[0])*100}%;height:${(p[3]-p[1])*100}%"></i>`};
 show(`<section class="band tight"><div class="in"><div class="row top2"><button class="link" data-go="table">回牌桌</button><button class="link" id="tell">直接告訴我</button></div><div class="look"><div id="pic">${pic(id,{on:step>2,both:1})}</div><div class="stack" id="side"></div></div><p class="sr" id="live" aria-live="polite"></p></div></section>`,'table');
 const card=$('#pic .card'),side=$('#side'),tell=$('#tell');tell.onclick=()=>found(1);aim(card,false,()=>step>2);
 const clues=n=>`<ul class="clues">${c.clues.slice(0,n).map(k=>`<li><b>${k.name}</b>${k.tell}</li>`).join('')}</ul>`;
 const draw=()=>{const fid=side.contains(document.activeElement)?document.activeElement.id:'';tell.hidden=step>2;
  if(step<3){const k=c.clues[step],was=step?c.clues[step-1]:0;$('#live').textContent=miss?'不是這裡。提示：'+k.hint:(was?'找到'+was.name+'。'+was.tell+' ':'')+k.ask;
   side.innerHTML=`<div class="stack ask" style="gap:8px"><div class="row" style="gap:2px 14px;align-items:baseline"><h1>${c.name}</h1><p class="muted">線索 ${step+1} / 3，直接點牌上的位置</p></div><p class="big">${k.ask}</p></div><p class="got" id="hint">${miss?'不是這裡。提示：'+k.hint+'。':was?`<b>${was.name}</b>：${was.tell}`:'點到以後，這裡會說它代表什麼。'}</p>`}
  else{const nx=[...mates.slice(mates.indexOf(c)+1),...mates,...CARDS].find(x=>!S.learned.includes(x.id));
   card.classList.toggle('r',rev);card.setAttribute('role','button');card.setAttribute('aria-label','放大看'+c.name);$('#live').textContent=c.name+'，'+(rev?'逆位：'+c.rev.join('、'):'正位：'+c.up.join('、'));
   side.innerHTML=`<div class="sum"><h1>${c.name}</h1><div class="seg" role="group" aria-label="切換正逆位"><button aria-pressed="${!rev}" id="u">正位</button><button aria-pressed="${rev}" id="r">逆位</button></div><ul class="keys">${(rev?c.rev:c.up).map(k=>`<li>${k}</li>`).join('')}</ul></div>
   <div class="rest stack"><p class="say">${rev?c.revText:c.upText}</p><div>${nx?`<button class="btn" id="nx">下一張：${nx.name}</button>`:'<button class="btn" data-go="play">78 張都學完了，去練習</button>'}</div>
   <h3>牌上的線索</h3>${clues(3)}<div class="row"><button class="btn alt" id="again">再找一次線索</button></div></div>`;if(nx){warm([nx.id]);new Image().src=src(nx.id,1)}
   $('#u').onclick=()=>{rev=false;draw()};$('#r').onclick=()=>{rev=true;draw()};if(nx)$('#nx').onclick=()=>go('card-'+nx.id);
   $('#again').onclick=()=>{step=0;miss=0;rev=false;card.classList.remove('on','r');$$('.mark',card).forEach(m=>m.remove());card.setAttribute('role','application');card.setAttribute('aria-label','牌面。用方向鍵移動準星，按 Enter 選擇');draw();scrollTo(0,0)}}
  if(fid)$('#'+fid)?.focus({preventScroll:true})};
 const found=told=>{const fresh=!S.learned.includes(id);if(!playing){playing=true;begin('look')}if(!told&&miss<2)self++;$$('.help',card).forEach(m=>m.remove());card.insertAdjacentHTML('beforeend',c.clues[step].box.map(b=>mark(b)).join(''));step++;miss=0;
  if(step===3){end(3,self);playing=false;self=0;if(!S.learned.includes(id)){S.learned.push(id);save();const k=S.learned.length;if([1,10,22,40,78].includes(k))ga('event','game_unlock',{unlock_id:'tarot_'+String(k).padStart(2,'0')})}setTimeout(()=>{$$('.mark',card).forEach(m=>m.remove());card.classList.add('on')},500);S.learned.length===5&&fresh?toast('學會 5 張了，可以去練習看看','去練習',()=>go('play')):toast(c.name+'上色了')}draw();if(step===3&&document.activeElement===card)$('#nx')?.focus({preventScroll:true});if(innerWidth<=700)scrollTo(0,app.offsetTop)};
 card.onclick=e=>{if(step>2)return zoom(id,rev?'r':'u');const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,k=c.clues[step];
  /* 小東西（蝸牛、兔子）也至少有 48px 的可點範圍 */
  if(k.box.some(b=>{const p=pos(b),ex=Math.max(8,24-(p[2]-p[0])*r.width/2)/r.width,ey=Math.max(8,24-(p[3]-p[1])*r.height/2)/r.height;return x>=p[0]-ex&&x<=p[2]+ex&&y>=p[1]-ey&&y<=p[3]+ey}))return found();
  if(!playing){playing=true;begin('look')}miss++;card.insertAdjacentHTML('beforeend',`<i class="miss" style="left:${x*100}%;top:${y*100}%"></i>`);setTimeout(()=>$('.miss',card)?.remove(),750);
  if(miss===2)card.insertAdjacentHTML('beforeend',k.box.map(b=>mark(b,'help')).join(''));draw();$('#hint').scrollIntoView({block:'nearest'})};
 draw()};

/* 練習選單 */
const vPlay=()=>{const RV=['review',...reviewText(),[['14','u']]],G=[['suit','這件事像哪一組','權杖、聖杯、寶劍、星幣，先分清楚四組在說什麼。',[['w01','u'],['c01','u']]],['rev','正位還是逆位','看一個生活情境，選出比較像的那一邊。',[['18','u'],['18','r']]],['pair','兩張合起來','兩張牌放在一起，挑出比較合理的說法。',[['16','u'],['17','u']]],['three','三張解一題','先寫自己的解讀，再看參考想法。',[['09','u'],['18','u'],['01','u']]]];pool().length?G.unshift(RV):G.push(RV);
 show(`<section class="band"><div class="in"><h1>練習解牌</h1><p>第一次接觸小牌？先看 <button class="link" data-go="minor">56 張小牌怎麼記</button></p><div class="games">${G.map(g=>`<button data-go="${g[0]}"><span class="mini">${g[3].map(c=>pic(c[0],{on:1,r:c[1]==='r',hide:1,sm:1})).join('')}</span><span><h3>${g[1]}</h3><span>${g[2]}</span></span><span class="go">開始</span></button>`).join('')}</div>
 <div class="stack" style="margin-top:36px"><h2>解牌前，記得這幾件事</h2><ul style="margin:0;padding-left:1.3em"><li>問「我可以怎麼做」，少問「會不會」。</li><li>不替不在場的人下定論。</li><li>死神和高塔說的是改變，不是預告壞事。</li><li>同一題不要一直重抽。</li></ul></div></div></section>`,'play')};

/* 小牌怎麼記：四組 × 數字 × 人物 */
const vMinor=()=>show(`<section class="band field"><div class="in q stack"><button class="link" data-go="play" style="justify-self:start">回練習</button><h1>56 張小牌怎麼記</h1><p>不用一張一張背。先看是哪一組，再看數字，兩個合起來就是大概的意思。</p></div></section>
 <section class="band"><div class="in q stack"><h2>四組，說四種事</h2><div class="suits">${GROUPS.slice(1).map(g=>`<div>${pic(g.k+'01',{on:1,hide:1,sm:1})}<div><h3>${g.name}</h3><p>${g.about}</p></div></div>`).join('')}</div>
 <h2>數字，像一段過程</h2><ol class="nums">${NUMS.map(n=>`<li>${n}</li>`).join('')}</ol>
 <h2>四種人物，四種做法</h2><dl class="court">${COURT.map(c=>`<dt>${c[0]}</dt><dd>${c[1]}</dd>`).join('')}</dl>
 <div class="say stack"><h3>試一次</h3><p>聖杯是感情，5 是卡住。合起來：心裡有件難過的事，一時走不出來。再去看「聖杯五」的圖，是不是很像？</p><div><button class="btn" data-go="card-c05">看聖杯五</button></div></div>
 <p class="muted">這是幫助記憶的方法，不是死規則。最後還是回到牌面，看圖在說什麼。</p><div><button class="btn alt" data-go="suit">去練習分四組</button></div></div></section>`,'play');

const done=(t,score,total,wrong,again,lab='再玩一次',tip='')=>{end(total,score);show(`<section class="band field"><div class="in q stack"><h1>${t}</h1><p class="big">${total} 題裡，有 ${score} 題和參考想法一樣。</p><p>${score===total?'線索抓得很準。換一種練習看看。':'不一樣的地方，回去看看那張牌的線索。'+tip}</p></div></section>
 <section class="band"><div class="in q stack">${wrong.length?`<h2>可以再看一次的牌</h2><div class="row">${[...new Set(wrong)].map(i=>`<button class="btn alt" data-go="card-${i}">${by[i].name}</button>`).join('')}</div>`:''}<div class="row"><button class="btn" id="again">${lab}</button><button class="btn alt" data-go="play">換一種練習</button></div></div></section>`,'play');$('#again').onclick=again};
const qhead=(i,n)=>`<div class="qh"><button class="link" data-go="play">離開</button><div class="bar" role="progressbar" aria-label="進度" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${i/n*100}%"></i></div><span>第 ${i+1}／${n} 題</span></div>`;

const vSuit=()=>{begin('suit');const Q=mix(SUIT).slice(0,6),N=GROUPS.slice(1);let i=0,sc=0,wr=[];
 const next=()=>{if(i===Q.length)return done('四組練習完成',sc,Q.length,wr,vSuit);const q=Q[i],nm=N.find(g=>g.k===q.a).name;
  show(`<section class="band"><div class="in q stack">${qhead(i,Q.length)}<p class="muted">這件事比較像哪一組？</p><p class="big">${q.s}</p><div class="four">${N.map(g=>`<button data-o="${g.k}">${pic(g.k+'01',{on:1,hide:1,sm:1})}${g.name}</button>`).join('')}</div><div id="ans" aria-live="polite"></div></div></section>`,'play');
  $$('[data-o]').forEach(b=>b.onclick=()=>{const ok=b.dataset.o===q.a;if(ok)sc++;else wr.push(q.a+'01');i++;$$('[data-o]').forEach(x=>{x.disabled=true;x.classList.toggle('pick',x.dataset.o===q.a)});
   $('#ans').innerHTML=`<div class="stack say"><h3>${ok?'對，是':'參考想法是'}${nm}</h3><p>${q.why}</p><div><button class="btn" id="n">${i<Q.length?'下一題':'看結果'}</button></div></div>`;$('#n').onclick=next;$('#n').focus({preventScroll:true});$('#ans').scrollIntoView({block:'nearest'})})};next()};

const keysOf=ids=>`<details class="kw"><summary class="link">不熟${ids.length>1?'這兩張':'這張'}牌？看關鍵字</summary>${ids.map(i=>`<p><b>${by[i].name}</b>　正位：${by[i].up.join('、')}。逆位：${by[i].rev.join('、')}。</p>`).join('')}</details>`;
const vRev=()=>{begin('reverse');const Q=mix(REV).slice(0,5);let i=0,sc=0,wr=[];
 const next=()=>{if(i===Q.length)return done('正逆位練習完成',sc,Q.length,wr,vRev);const q=Q[i],c=by[q.c];if(Q[i+1])warm([Q[i+1].c]);
  show(`<section class="band"><div class="in q stack">${qhead(i,Q.length)}<p class="muted">哪一邊的「${c.name}」比較像？</p><p class="big">${q.s}</p><div class="duo">${['u','r'].map(o=>`<button data-o="${o}">${pic(q.c,{on:1,r:o==='r',hide:1})}${ori(o)}</button>`).join('')}</div>${keysOf([q.c])}<div id="ans" aria-live="polite"></div></div></section>`,'play');
  $$('[data-o]').forEach(b=>b.onclick=()=>{const ok=b.dataset.o===q.a;if(ok)sc++;else{wr.push(q.c);missed([q.c])}i++;$$('[data-o]').forEach(x=>{x.disabled=true;x.classList.toggle('pick',x.dataset.o===q.a)});
   $('#ans').innerHTML=`<div class="stack say"><h3>${ok?'對，比較像':'參考想法是'}${ori(q.a)}${q.kind?'：'+q.kind:''}</h3><p>${q.why}</p>${q.kind?'<p class="muted">逆位常見四種讀法：受阻、過頭、往內、鬆開。不是單純變成相反。</p>':''}<div><button class="btn" id="n">${i<Q.length?'下一題':'看結果'}</button></div></div>`;$('#n').onclick=next;$('#n').focus({preventScroll:true});$('#ans').scrollIntoView({block:'nearest'})})};next()};

/* 選項：同一張牌的另一邊，加上一張關鍵字沒有重複字詞的牌 */
const pairs2=k=>new Set(k.flatMap(t=>[...t].slice(1).map((c,i)=>t[i]+c)));
const vReview=all=>{const Q=pool(all===true).slice(0,5);
 if(!Q.length){const any=S.learned.length||Object.keys(S.rev).length,more=pool(true).length;
  show(`<section class="band field"><div class="in q stack"><h1>${any?'今天複習完了':'還沒有可以複習的牌'}</h1><p>${any?'過幾天再回來，會先出現答錯的和很久沒看的牌。':'到牌桌找出一張牌的三個線索，它就會加進複習。'}</p><div class="row">${more?'<button class="btn" id="more">再複習幾張</button>':''}<button class="btn ${more?'alt':''}" data-go="table">${any?'去看新的牌':'去牌桌'}</button></div></div></section>`,'play');
  if(more)$('#more').onclick=()=>vReview(true);return}
 begin('review');let i=0,sc=0,wr=[];
 const next=()=>{if(i===Q.length)return done('複習完成',sc,Q.length,wr,()=>vReview(true),'再複習幾張','答錯的牌，下次會先出現。');
  if(Q[i+1])warm([Q[i+1]]);const c=by[Q[i]],o=Math.random()<.5?'r':'u',K=(x,s)=>s==='r'?x.rev:x.up,mine=pairs2([...c.up,...c.rev]);
  const x=mix(CARDS).find(x=>x.g!==c.g&&![...pairs2(K(x,o))].some(p=>mine.has(p)));
  const O=mix([{c,o,ok:1},{c,o:o==='r'?'u':'r'},{c:x,o}]);
  show(`<section class="band"><div class="in q stack">${qhead(i,Q.length)}<p class="big">${ori(o)}的「${c.name}」在說什麼？</p><div class="solo" style="max-width:150px"><figure>${pic(c.id,{on:1,r:o==='r'})}</figure></div><div class="opts">${O.map((q,k)=>`<button data-k="${k}">${K(q.c,q.o).join('、')}</button>`).join('')}</div><div id="ans" aria-live="polite"></div></div></section>`,'play');
  $$('[data-k]').forEach(b=>b.onclick=()=>{const ok=!!O[b.dataset.k].ok,was=S.rev[c.id]||[0,''],k=mix(c.clues)[0];
   S.rev[c.id]=[ok?(due(c.id)?Math.min(was[0]+1,GAP.length-1):was[0]):0,today()];save();if(ok)sc++;else wr.push(c.id);i++;
   $$('[data-k]').forEach(y=>{const q=O[y.dataset.k];y.disabled=true;if(q.ok)y.className='ok';else{y.className='no';y.insertAdjacentHTML('beforeend',`<small>這是${ori(q.o)}的「${q.c.name}」。</small>`)}});
   $('#ans').innerHTML=`<div class="stack say"><h3>${ok?'想起來了':'再看一次圖'}</h3><p>${o==='r'?c.revText:c.upText}</p><p><b>${k.name}</b>：${k.tell}</p><div><button class="btn" id="n">${i<Q.length?'下一題':'看結果'}</button></div></div>`;$('#n').onclick=next;$('#n').focus({preventScroll:true});$('#ans').scrollIntoView({block:'nearest'})})};next()};

const vPair=()=>{begin('pair');const Q=mix(PAIR).slice(0,5);let i=0,sc=0,wr=[];
 const next=()=>{if(i===Q.length)return done('合牌練習完成',sc,Q.length,wr,vPair);const q=Q[i],O=mix(q.o);
  show(`<section class="band"><div class="in q stack">${qhead(i,Q.length)}<p class="big">「${by[q.c[0]].name}」接著「${by[q.c[1]].name}」，哪一句比較合理？</p><div class="duo sm">${q.c.map(c=>`<div>${zbtn([c,'u'],{sm:1})}</div>`).join('')}</div><div class="opts">${O.map((o,k)=>`<button data-k="${k}">${o.t}</button>`).join('')}</div>${keysOf(q.c)}<div id="ans" aria-live="polite"></div></div></section>`,'play');
  $$('[data-k]').forEach(b=>b.onclick=()=>{const ok=!!O[b.dataset.k].ok;if(ok)sc++;else{wr.push(...q.c);missed(q.c)}i++;
   $$('[data-k]').forEach(x=>{const o=O[x.dataset.k];x.disabled=true;if(o.ok)x.className='ok';else{x.className='no';x.insertAdjacentHTML('beforeend',`<small>${o.no}</small>`)}});
   $('#ans').innerHTML=`<div class="stack say"><h3>${ok?'抓到了，':'這兩張是'}${ok?'這兩張是':''}${q.rel}</h3><p>${q.why}</p><div><button class="btn" id="n">${i<Q.length?'下一題':'看結果'}</button></div></div>`;$('#n').onclick=next;$('#n').focus({preventScroll:true});$('#ans').scrollIntoView({block:'nearest'})})};next()};

const tri=cs=>`<div class="${cs.length>1?'tri':'solo'}">${cs.map(c=>`<figure>${zbtn(c)}<figcaption>${by[c[0]].name}，${ori(c[1])}<small>${esc(c[2])}</small></figcaption></figure>`).join('')}</div>`;
const CHECK=['每張牌都用到了','說出牌和牌的關係','沒有替別人下定論','最後有一件自己能做的事'];
const vThree=()=>{const T3=mix(THREE);let i=0;const next=()=>{begin('spread');const q=T3[i%T3.length];warm(T3[(i+1)%T3.length].c.map(c=>c[0]));
 show(`<section class="band"><div class="in q stack"><p class="muted">${q.who}</p><h1>${q.q}</h1>${tri(q.c)}<p class="muted" style="text-align:center">點牌可以放大</p><p id="keys" class="muted" hidden>${q.c.map(c=>cname(c)+'：'+(c[1]==='r'?by[c[0]].rev:by[c[0]].up).join('、')).join('<br>')}</p><div><button class="btn alt" id="kw">想不起來，給我關鍵字</button></div>
 <label for="w">你會怎麼說給對方聽？<small>兩三句就好，沒有標準答案。</small><textarea id="w"></textarea></label><div class="row"><button class="btn" id="ref" disabled>寫好了，看參考想法</button><button class="link" id="skip">先看參考</button></div><div id="ans" aria-live="polite"></div></div></section>`,'play');
 $('#kw').onclick=e=>{$('#keys').hidden=false;e.target.hidden=true};$('#w').oninput=e=>$('#ref').disabled=e.target.value.trim().length<5;
 const open=()=>{end(3);$('#ref').hidden=$('#skip').hidden=true;$('#ans').innerHTML=`<div class="stack"><div class="say stack"><h3>參考想法，不是正確答案</h3><p>${q.ref}</p><p>${q.how}</p></div><fieldset class="check" style="border:0;padding:0;margin:0"><legend><h3>回頭看自己寫的</h3></legend>${CHECK.map((t,k)=>`<label><input type="checkbox" id="k${k}">${t}</label>`).join('')}</fieldset><div class="row"><button class="btn" id="sv">存進筆記</button><button class="btn alt" id="n">下一題</button></div></div>`;
  $('#n').onclick=()=>{i++;next()};$('#sv').onclick=e=>{const w=$('#w').value.trim();if(!w)return toast('先寫幾句再存');S.notes.unshift(cleanNote({q:'練習：'+q.q,cards:q.c,mine:w}));const ok=saved(save(),'spread');e.target.disabled=true;toast(ok?'存好了':'這個瀏覽器不能存，請到筆記頁備份')};$('#ans').scrollIntoView({block:'nearest'})};
 $('#ref').onclick=$('#skip').onclick=open};next()};

/* 抽牌：只給提示，不給結論 */
const relate=cs=>{const m=cs.map(c=>by[c[0]].move),r=cs.filter(c=>c[1]==='r').length,o=[];
 GROUPS.forEach(g=>{const k=cs.filter(c=>by[c[0]].g===g.k).length;if(k>1&&(g.k!=='m'||k<cs.length))o.push(g.k==='m'?`有 ${k} 張大牌，這可能是比較大的階段，不只是今天的小事。`:`有 ${k} 張${g.name}，重點可能在${g.focus}。`)});
 const nn=cs.map(c=>by[c[0]].num).filter(Boolean),dup=nn.find((x,i)=>nn.indexOf(x)!==i);if(dup)o.push(dup>10?'有兩張一樣的人物。這兩件事，是不是可以用同一種做法？':`數字 ${dup} 出現兩次，這個感覺可以讀重一點：${NUMS[dup-1]}`);
 const goN=m.filter(x=>x==='go').length,stN=m.filter(x=>x==='still').length;
 if(goN>1)o.push('有 '+goN+' 張偏向「動起來」。這件事是不是正在推著你走？');if(stN>1)o.push('有 '+stN+' 張偏向「慢下來看」。你是不是還缺一點資訊？');
 if(goN&&stN)o.push('有的想動，有的想等。哪一件事可以先做，哪一件可以晚點？');
 if(r===0)o.push('全部是正位，先照牌面最直接的意思讀。');else if(r===cs.length)o.push('全部是逆位，想想是受阻、過頭、往內，還是快要鬆開了？');else o.push('逆位的牌，可能就是卡住或正在變化的地方。');
 o.push('照順序唸一遍，像說故事一樣：先怎樣，然後怎樣，最後可以怎樣？');return o};
const inClue=(id,x,y)=>{const c=by[id],[L,T,R,B]=c.crop,X=L+x*(R-L),Y=T+y*(B-T);return c.clues.find(k=>k.box.some(b=>X>=b[0]-6&&X<=b[2]+6&&Y>=b[1]-8&&Y<=b[3]+8))};
const CALM=matchMedia('(prefers-reduced-motion:reduce)');

/* 掀牌：拖著牌角把牌折過來。摺線是「牌角」和「手指」的中垂線，折過去的那塊就是正面 */
const peel=(box,c,onDone)=>{
 box.innerHTML=`<div class="peel"><div class="bk">${BACK}</div><div class="fl">${pic(c[0],{on:1,r:c[1]==='r',hide:1})}</div></div>`;
 const el=$('.peel',box),bk=$('.bk',box),fl=$('.fl',box);let W=0,H=0,C=[0,0],P=null,from=null,moved=0,over=false;
 const cut=(pts,M,n,keep)=>{const o=[],s=p=>((p[0]-M[0])*n[0]+(p[1]-M[1])*n[1])*keep;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],a=s(p),b=s(q);if(a>=0)o.push(p);if((a>=0)!==(b>=0)){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return o};
 const poly=a=>a.length>2?'polygon('+a.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',')+')':'inset(50%)';
 const paint=p=>{const n=[p[0]-C[0],p[1]-C[1]],l=n[0]*n[0]+n[1]*n[1];if(l<4){bk.style.clipPath='';fl.style.visibility='hidden';return}
  const M=[(C[0]+p[0])/2,(C[1]+p[1])/2],R=[[0,0],[W,0],[W,H],[0,H]],lin=(x,y)=>{const d=2*(x*n[0]+y*n[1])/l;return[x-d*n[0],y-d*n[1]]};
  const a=lin(-1,0),b=lin(0,1),t=lin(W-M[0],-M[1]);
  bk.style.clipPath=poly(cut(R,M,n,1));fl.style.visibility='visible';fl.style.transform=`matrix(${a[0]},${a[1]},${b[0]},${b[1]},${t[0]+M[0]},${t[1]+M[1]})`;
  $('.card',fl).style.clipPath=poly(cut(R,M,n,-1).map(p=>c[1]==='r'?[p[0],H-p[1]]:[W-p[0],p[1]]))};
 const run=(to,ms,shift,end)=>{const s=P||C,t0=performance.now();let ended=false;const fin=()=>{if(ended)return;ended=true;if(el.isConnected)end()};
  if(CALM.matches)return fin();setTimeout(fin,ms+250);
  const f=now=>{if(ended||!el.isConnected)return;const k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-2*(1-k)*(1-k);P=[s[0]+(to[0]-s[0])*e,s[1]+(to[1]-s[1])*e];paint(P);el.style.transform=`translateX(${shift*e}px)`;k<1?requestAnimationFrame(f):fin()};requestAnimationFrame(f)};
 const size=x=>{W=el.offsetWidth;H=el.offsetHeight;C=[x<W/2?0:W,H]};
 const turn=()=>{if(over)return;over=true;const L=C[0]===0;run([L?2*W:-W,H],850,L?-W:W,()=>{box.innerHTML=pic(c[0],{on:1,r:c[1]==='r',hide:1});onDone()})};
 el.onpointerdown=e=>{if(over)return;const r=el.getBoundingClientRect();size(e.clientX-r.left);from=[e.clientX,e.clientY];moved=0;try{el.setPointerCapture(e.pointerId)}catch(x){}};
 el.onpointermove=e=>{if(!from||over)return;const d=[e.clientX-from[0],e.clientY-from[1]];moved=Math.hypot(...d);P=[C[0]+d[0]*1.25,C[1]+d[1]*1.25];paint(P)};
 el.onpointercancel=()=>{if(from&&!over){from=null;P=null;paint(C)}};
 el.onpointerup=()=>{if(!from||over)return;from=null;if(moved<6){P=null;return turn()}
  if(Math.hypot(P[0]-C[0],P[1]-C[1])>W*.95)turn();else run(C,260,0,()=>{P=null;paint(C);el.style.transform=''})};
 box.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!over){e.preventDefault();size(W||1e4);turn()}}};

/* 分享圖：在瀏覽器裡畫，不經過伺服器。圖上只有牌、牌名、日期，不放問題、解讀和筆記 */
const FF='"LXGW WenKai TC","Klee One","Kaiti TC",serif',DRAWURL='https://games.knittinghiyori.com/tarot/draw/';
const pull=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const drawCard=async cs=>{const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');
 const head='你第一眼看到哪裡？',words=head+'塔羅日和編織日和・小遊戲免費玩→，正逆位0123456789/'+cs.map(x=>by[x[0]].name+x[2]).join('');
 const [imgs,logo]=await Promise.all([Promise.all(cs.map(x=>pull(src(x[0])))),pull('/icons/logo-knitting-240.webp').catch(()=>null),Promise.race([document.fonts.load('700 60px "LXGW WenKai TC"',words).catch(()=>{}),new Promise(r=>setTimeout(r,1500))])]);
 const T=(t,x,y,z,col='#fbf3d8',al='center',max=960)=>{k.font=`700 ${z}px ${FF}`;k.fillStyle=col;k.textAlign=al;k.fillText(t,x,y,max)};
 k.fillStyle='#17343f';k.fillRect(0,0,W,H);
 const n=cs.length;T('塔羅日和',60,96,38,'#f3cf3f','left');T(today().replaceAll('-','/'),W-60,96,32,'#b9c4c2','right');T(head,W/2,n>1?270:238,76);
 const w=n>1?304:440,h=w*1.75,gap=30,x0=(W-n*w-(n-1)*gap)/2,y0=n>1?400:300;
 cs.forEach((x,i)=>{const X=x0+i*(w+gap),tilt=n>1?[-.014,.008,.016][i]:0;k.save();k.translate(X+w/2,y0+h/2);k.rotate(tilt);k.fillStyle='#0b1c23';k.fillRect(-w/2+8,-h/2+10,w,h);if(x[1]==='r')k.rotate(Math.PI);k.drawImage(imgs[i],-w/2,-h/2,w,h);k.restore();
  const m=X+w/2,b=y0+h+(n>1?74:62);if(n>1)T(x[2],m,b,34,'#f3cf3f','center',w);T(by[x[0]].name+'，'+ori(x[1]),m,b+(n>1?54:0),n>1?38:48,'#fbf3d8','center',n>1?w+20:900)});
 k.save();k.globalAlpha=.08;k.translate(W/2,H/2+60);k.rotate(-.3);T('編織日和',0,0,210,'#fff');T('games.knittinghiyori.com',0,90,62,'#fff');k.restore();
 k.fillStyle='#f3cf3f';k.fillRect(0,H-104,W,104);if(logo)k.drawImage(logo,44,H-86,68,68);T('編織日和・小遊戲',130,H-40,34,'#1b1714','left');T('games.knittinghiyori.com/tarot/draw　免費玩 →',W-44,H-40,28,'#1b1714','right',600);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.92))};
const shareBox=(box,cs)=>{const msg=(cs.length>1?'我抽到這三張塔羅牌':'我抽到這張塔羅牌')+'，你第一眼看到哪裡？',link=DRAWURL+'?ref=share';
 $('#mk').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='正在畫圖';
  try{const blob=await drawCard(cs);if(!box.isConnected)return;const name='tarot-'+today()+'.jpg',file=new File([blob],name,{type:'image/jpeg'}),u=URL.createObjectURL(blob);let can=false;try{can=!!navigator.canShare?.({files:[file]})}catch(x){}
   box.innerHTML=`<h3>分享圖做好了</h3><img class="shot" src="${u}" alt="分享圖：${cs.map(cname).join('、')}" width="1080" height="1350"><div class="row">${can?'<button class="btn" id="s1">分享圖片</button>':''}<button class="btn ${can?'alt':''}" id="s2">下載圖片</button><button class="btn alt" id="s3">複製連結</button></div>`;
   if(can)$('#s1').onclick=()=>navigator.share({files:[file],text:msg+' '+link}).then(()=>ga('share','native','result'),x=>{if(x?.name==='AbortError')ga('event','share_cancel',{method:'native',content_type:'result'});else toast('這裡不能直接分享，請先下載圖片')});
   $('#s2').onclick=()=>{const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();ga('event','export',{method:'image',content_type:'result'})};
   $('#s3').onclick=()=>{clip(msg+' '+link,'複製好了');ga('share','copy_link','result')};box.scrollIntoView({block:'nearest'})}
  catch(x){b.disabled=false;b.textContent='再試一次';toast('圖沒有畫好，請再試一次')}}};

/* 解到一半去查牌義、切到 AI 再回來，寫的字還在。只放在這個分頁，存進筆記或換問題就清掉 */
const WIP='hy_tarot_wip';
const wip={get(){try{const d=cleanNote(JSON.parse(sessionStorage.getItem(WIP)));return d&&d.cards.length?d:null}catch(e){return null}},set(d){try{sessionStorage.setItem(WIP,JSON.stringify(d))}catch(e){}},clear(){try{sessionStorage.removeItem(WIP)}catch(e){}}};
const vDraw=()=>{let n=3,q='',D=[],full=false;const DECK=()=>full?CARDS:GROUPS[0].cards;const P=()=>n===1?['給我的提醒']:['現在的樣子','卡住的地方','可以試試看'];
 const stage=(h,p,body)=>show(`<section class="band field desk"><div class="in q stack"><div class="stack" style="gap:4px"><h1>${h}</h1><p id="say" aria-live="polite">${p}</p></div>${body}</div></section>`,'draw');
 const start=()=>{show(`<section class="band field slim"><div class="in q stack" style="gap:6px"><h1>線上塔羅抽牌</h1><p>自己洗牌、選牌、解牌。有提示，不接 AI。</p></div></section><section class="band slim"><div class="in q stack" style="gap:12px"><label for="q">你想問什麼？<small>試試看用「我可以怎麼做」來問。</small><input type="text" id="q" maxlength="300" placeholder="例如：面對新工作，我可以怎麼準備？" autocomplete="off"></label><div class="seg" role="group" aria-label="張數"><button data-n="1">一張</button><button data-n="3">三張</button></div><p id="why" class="muted"></p><div class="seg" role="group" aria-label="用哪些牌"><button data-d="0">22 張大牌</button><button data-d="1">全部 78 張</button></div><p id="why2" class="muted"></p><div class="row"><button class="btn" id="go">開始洗牌</button><button class="link" id="fast">不洗牌，直接抽</button></div></div></section>`,'draw');document.body.dataset.start='1';
  const p=()=>{$$('[data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));$('#why').textContent=n===1?'一張適合每天的小提醒。':'依序看：現在的樣子、卡住的地方、可以試試看。'};$$('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;p()});p();
  const p2=()=>{$$('[data-d]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.d==='1')===full));$('#why2').textContent=full?'大牌加小牌，會抽到更多日常小事。':'張數少，比較好上手。'};$$('[data-d]').forEach(b=>b.onclick=()=>{full=b.dataset.d==='1';p2()});p2();
  $('#q').value=q;const keep=f=>()=>{q=$('#q').value.trim();begin('draw');f()};$('#go').onclick=keep(wash);
  $('#fast').onclick=keep(()=>{D=mix(DECK()).map(c=>({id:c.id,r:Math.random()<.5}));flip(D.slice(0,n))})};

 /* 1 洗牌：手指推牌，推到牌的邊邊會轉。收牌時頭朝下的，就是逆位 */
 const wash=()=>{stage('洗牌','心裡想著問題，用手指在桌上把牌攪開。','<div class="mat" id="mat"></div><div class="row"><button class="btn" id="ok" disabled>洗好了，收牌</button><button class="btn alt" id="auto">幫我洗</button></div>');
  const m=$('#mat'),W=m.clientWidth,H=m.clientHeight,cw=Math.min(92,W*(full?.17:.2)),ch=cw*1.75;let far=0,last=null;
  const N=DECK().length,K=DECK().map((c,i)=>{const e=document.createElement('div');e.className='chip';e.style.width=cw+'px';e.innerHTML=BACK;m.append(e);return{id:c.id,e,x:W/2+i/N*9,y:H/2-i/N*9,a:0}});
  const put=k=>k.e.style.transform=`translate(${k.x-cw/2}px,${k.y-ch/2}px) rotate(${k.a}deg)`;K.forEach(put);
  const ready=()=>{$('#ok').disabled=false;$('#say').textContent='覺得可以了，就收牌。想多洗一下也沒關係。'};
  const at=e=>{const r=m.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  m.onpointerdown=e=>{last=at(e);K.forEach(k=>k.e.style.transition='none');try{m.setPointerCapture(e.pointerId)}catch(x){}};
  m.onpointermove=e=>{if(!last)return;const p=at(e),dx=p[0]-last[0],dy=p[1]-last[1];far+=Math.hypot(dx,dy);
   K.forEach((k,i)=>{const rx=p[0]-k.x,ry=p[1]-k.y,w=Math.max(0,1-Math.hypot(rx,ry)/(ch*.85))*(.55+(i*7%10)/20);if(!w)return;k.x=Math.max(cw/2,Math.min(W-cw/2,k.x+dx*w));k.y=Math.max(ch/3,Math.min(H-ch/3,k.y+dy*w));k.a+=(rx*dy-ry*dx)*w*.055;put(k)});last=p;if(far>900)ready()};
  m.onpointerup=m.onpointercancel=()=>last=null;
  $('#auto').onclick=()=>{K.forEach(k=>{k.e.style.transition='';k.x=cw/2+Math.random()*(W-cw);k.y=ch/2+Math.random()*(H-ch);k.a+=(Math.random()-.5)*720;put(k)});ready()};
  /* 上下順序在收牌這一刻就定好，後面只會照你切的、挑的來 */
  $('#ok').onclick=()=>{$('#ok').disabled=$('#auto').disabled=true;D=mix(K).map(k=>{const a=((k.a%360)+360)%360;return{id:k.id,r:a>90&&a<270}});K.forEach((k,i)=>{k.e.style.transition='';k.x=W/2+i/N*9;k.y=H/2-i/N*9;k.a=Math.round(k.a/180)*180;put(k)});setTimeout(()=>{if(m.isConnected)cutting()},CALM.matches?0:650)}};

 /* 2 切牌：選到的那疊放到最上面 */
 const cutting=()=>{const a=Math.round(D.length*.3),b1=Math.round(D.length*.68),p=[D.slice(0,a),D.slice(a,b1),D.slice(b1)];stage('切牌','牌分成三疊，選一疊放到最上面。',`<div class="piles">${p.map((x,i)=>`<button data-p="${i}" aria-label="第 ${i+1} 疊，${x.length} 張">${x.slice(0,Math.ceil(x.length/3)+1).map((_,j)=>`<span style="transform:translate(${j}px,${-j*1.6}px) rotate(${(i-1)*1.5+(j%2?.8:-.6)}deg)">${BACK}</span>`).join('')}</button>`).join('')}</div>`);
  $$('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;D=[...p[i],...p.filter((_,j)=>j!==i).flat()];b.classList.add('up');$$('[data-p]').forEach(x=>x.disabled=true);setTimeout(()=>{if(b.isConnected)pickUp()},CALM.matches?0:450)})};

 /* 3 選牌：可以放回去重挑 */
 const pickUp=()=>{const S3=[],word=n===1?'挑一張':'挑三張';stage(word,'左右滑動，挑有感覺的。再點一次可以放回去。',`<div class="strip" id="strip"><div>${D.map((c,i)=>`<button data-f="${i}" aria-pressed="false" aria-label="左邊數來第 ${i+1} 張">${BACK}<b></b></button>`).join('')}</div></div><div class="row"><button class="btn" id="ok" disabled>${n===1?'就這張':'就這三張'}</button><button class="btn alt" id="lf" aria-label="往左看">←</button><button class="btn alt" id="rt" aria-label="往右看">→</button></div>`);
  const sp=$('#strip');sp.scrollLeft=(sp.scrollWidth-sp.clientWidth)/2;const mv=d=>sp.scrollBy({left:d*sp.clientWidth*.7,behavior:CALM.matches?'auto':'smooth'});$('#lf').onclick=()=>mv(-1);$('#rt').onclick=()=>mv(1);$('#lf').hidden=$('#rt').hidden=sp.scrollWidth<=sp.clientWidth;
  const upd=()=>{$$('[data-f]').forEach((b,i)=>{const k=S3.indexOf(i);b.setAttribute('aria-pressed',k>=0);$('b',b).textContent=k>=0&&n>1?k+1:''});$('#ok').disabled=S3.length<n;$('#say').textContent=S3.length<n?(S3.length?`還要挑 ${n-S3.length} 張。`:'左右滑動，挑有感覺的。再點一次可以放回去。'):'挑好了。想換的話，點一下放回去。'};
  $$('[data-f]').forEach((b,i)=>b.onclick=()=>{const k=S3.indexOf(i);if(k>=0)S3.splice(k,1);else if(S3.length<n)S3.push(i);else if(n===1)S3[0]=i;else return toast('已經三張了，先放回一張');upd()});$('#ok').onclick=()=>flip(S3.map(i=>D[i]))};

 /* 4 翻牌 */
 const flip=pick=>{const cs=pick.map((c,i)=>[c.id,c.r?'r':'u',P()[i]]);cs.forEach(c=>{new Image().src=src(c[0])});let open=0;
  stage(q?esc(q):'翻牌','拖著牌角慢慢掀開，或點一下翻面。',`<div class="${n>1?'tri':'solo'}">${cs.map((c,i)=>`<figure><div class="slot" data-i="${i}" role="button" tabindex="0" aria-label="翻開：${c[2]}" style="--t:${[-1.2,.7,1.4][i]}deg"></div><figcaption>${c[2]}</figcaption></figure>`).join('')}</div><div id="nx" style="min-height:48px;text-align:center"></div>`);
  $$('.slot').forEach((s,i)=>peel(s,cs[i],()=>{s.removeAttribute('role');s.removeAttribute('tabindex');s.setAttribute('aria-label',c0(cs[i])+'，已翻開');s.onkeydown=null;if(++open===n){$('#say').textContent='先不要急著想牌義。';$('#nx').innerHTML='<button class="btn" id="lk">先看看圖</button>';$('#lk').onclick=()=>first(cs)}}))};
 const c0=c=>c[2];

 /* 5 第一眼：先看圖，不看牌名 */
 const first=cs=>{const seen=[];let i=0;
  const step=()=>{if(i===cs.length)return after(cs,seen);const c=cs[i];let hit=null;const up=c[1]!=='r';
   show(`<section class="band"><div class="in"><div class="look"><div><div class="card on eye ${up?'':'r'}" id="eye"><img src="${src(c[0])}" alt="牌面，${up?'正':'倒'}著"><i class="cover"></i></div></div><div class="stack"><p class="muted">${esc(c[2])}${n>1?`，第 ${i+1} 張`:''}</p><h1>你第一眼看到哪裡？</h1><p id="how">先不管這張牌叫什麼，點一下最先吸引你的地方。</p><div id="ask" class="stack" aria-live="polite"></div><div><button class="link" id="skip">跳過這張</button></div></div></div></div></section>`,'draw');
   const e=$('#eye'),nx=()=>{i++;step()};aim(e,!up);if(cs[i+1])warm([cs[i+1][0]]);$('#skip').onclick=()=>{seen.push('');nx()};
   e.onclick=ev=>{const r=e.getBoundingClientRect();let x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;if(!up){x=1-x;y=1-y}if(y>.925)return;const old=$('#say1')?.value||'';hit=inClue(c[0],x,y);$('.dot',e)?.remove();$('#how').hidden=true;e.insertAdjacentHTML('beforeend',`<i class="dot" style="left:${x*100}%;top:${y*100}%"></i>`);
    $('#ask').innerHTML=`<label for="say1"><span class="big">${hit?`是「${hit.name}」。在你的問題裡，它像誰，或像什麼？`:'這裡讓你想到什麼？'}</span><input type="text" id="say1" maxlength="200" autocomplete="off" placeholder="想到什麼就寫什麼"></label><div><button class="btn" id="n1">${i+1<cs.length?'下一張':'開始解牌'}</button></div>`;$('#say1').value=old;
    $('#n1').onclick=()=>{const t=$('#say1').value.trim();seen.push(hit||t?`${by[c[0]].name}：${hit?'第一眼看到'+hit.name:'第一眼的感覺'}${t?'，'+t:''}`:'');nx()};if(innerWidth<=700)$('#ask').scrollIntoView({block:'nearest'})}};step()};

 const after=(cs,seen,old)=>{if(!old)end(cs.length);let h=0,kept=false;const H=[['看圖上的線索',cs.map(c=>`<b>${by[c[0]].name}</b>：${by[c[0]].clues.map(k=>k.name).join('、')}。剛才漏看了哪一個？`)],['看關鍵字',cs.map(c=>`<b>${cname(c)}</b>：${(c[1]==='r'?by[c[0]].rev:by[c[0]].up).join('、')}`)],[n>1?'合起來看':'放回問題裡',n>1?relate(cs):['把關鍵字放進你的問題，唸唸看哪一個最有感覺。','想一件今天就能做的小事。']]];
  show(`<section class="band"><div class="in q stack"><h1 style="font-size:clamp(25px,4vw,34px)">${esc(q)||'自己解解看'}</h1>${tri(cs)}<p class="muted" style="text-align:center">點牌可以放大，看線索和意思</p><div id="after" class="stack"><div id="hs" class="stack" aria-live="polite"></div><div><button class="btn alt" id="hb">給我提示：看圖上的線索</button></div>${form(old||{mine:seen.filter(Boolean).join('\n')+(seen.some(Boolean)?'\n\n合起來，我覺得：':'')})}<div class="row"><button class="btn" id="sv">存進筆記</button><button class="btn alt" id="cp">複製問題和牌</button><button class="link" id="re">換一個問題</button></div><div class="say stack" id="bk" hidden><p id="bkt">這則筆記只在這台裝置。太久沒打開，iPhone 的 Safari 可能會把它清掉。想留久一點，可以複製起來貼到備忘錄。</p><div class="row"><button class="btn alt" id="bkb">複製備份文字</button><button class="link" data-go="notes">看我的筆記</button></div></div><p class="muted">「複製問題和牌」可以拿去貼給你自己用的 AI，再把對話貼回來。這個網頁不會連到任何 AI。</p><div class="say stack" id="pic1"><h3>想給朋友看牌？</h3><p>圖上只有牌、牌名和日期，沒有你的問題、解讀和筆記。</p><div><button class="btn alt" id="mk">做分享圖</button></div></div></div></div></section>`,'draw');
  const keep=()=>wip.set({q,cards:cs,...read($('#after'))});keep();$('#after').oninput=keep;
  $('#hb').onclick=e=>{const x=H[h++];$('#hs').insertAdjacentHTML('beforeend',`<div class="say"><h3>${x[0]}</h3>${x[1].map(t=>`<p>${t}</p>`).join('')}</div>`);if(h<H.length)e.target.textContent='下一個提示：'+H[h][0];else e.target.hidden=true};
  $('#sv').onclick=e=>{const f=read($('#after'));S.notes.unshift(cleanNote({q:q||'沒有寫下問題',cards:cs,...f}));const ok=saved(save(),'draw');e.target.disabled=true;$('#after').oninput=null;$('#bk').hidden=false;$('#bkb').onclick=backup;if(ok){kept=true;wip.clear();toast('存好了','看筆記',()=>go('notes'))}else{$('#bkt').textContent='這個瀏覽器不能存筆記，離開這一頁就會不見。請先複製起來，貼到備忘錄。';$('#bk [data-go]').hidden=true;toast('這個瀏覽器不能存')}};
  shareBox($('#pic1'),cs);
  $('#cp').onclick=()=>copy({q,cards:cs,mine:$('[name=mine]',$('#after')).value});$('#re').onclick=()=>{const w={q,cards:cs,...read($('#after'))},lost=!kept&&(w.mine||w.ai||w.other||'').trim();wip.clear();q='';start();if(lost)toast('剛才的解讀還沒存','復原',()=>{quit();q=w.q;n=cs.length;after(cs,[],w)})}};
 const w=wip.get();if(w){q=w.q;n=w.cards.length;after(w.cards,[],w);toast('接著上次解到一半的牌')}else start()};
const copy=async n=>{const t=`我在練習自己解塔羅牌。\n問題：${n.q||'（沒有寫）'}\n${n.cards.map(c=>(c[2]?c[2]+'：':'')+cname(c)).join('\n')}${n.mine?.trim()?'\n我的解讀：'+n.mine.trim():''}\n請不要直接告訴我結論，先問我問題，幫我把自己的解讀想得更完整。`;
 clip(t,'複製好了')};
const clip=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();toast(ok?m:'這個瀏覽器不能複製')}};

/* 筆記 */
const form=n=>{const u=newId();return `<label for="m${u}">我的解讀<textarea id="m${u}" name="mine" placeholder="先寫自己看到的">${esc(n.mine)}</textarea></label>
<details ${n.ai||n.other?'open':''}><summary class="link">加上和 AI 的對話，或別人怎麼說</summary><div class="stack" style="padding-top:8px"><p class="warn">貼上之前，先刪掉別人的姓名、電話這些個人資料。</p><label for="a${u}">用哪個 AI<input type="text" id="a${u}" name="aiName" maxlength="60" value="${esc(n.aiName)}" autocomplete="off"></label><label for="b${u}">和 AI 的對話<textarea id="b${u}" name="ai">${esc(n.ai)}</textarea></label><label for="c${u}">老師或朋友怎麼說<textarea id="c${u}" name="other">${esc(n.other)}</textarea></label></div></details>`};
const read=r=>Object.fromEntries($$('[name]',r).map(e=>[e.name,e.value]));
const vNotes=()=>{const opt=GROUPS.map(g=>`<optgroup label="${g.name}">${g.cards.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</optgroup>`).join(''),none=S.notes.length||S.learned.length?'':'disabled';
 show(`<section class="band"><div class="in q stack"><h1>我的筆記</h1>${canSave?'<p>只存在這台裝置的瀏覽器，不會傳出去。</p><p class="warn">如果 7 天以上沒打開，iPhone 的 Safari 可能會清掉筆記。寫完記得備份。</p>':'<p class="warn">這個瀏覽器現在不能保存。離開前請先複製備份文字。</p>'}
 <div class="row"><button class="btn" id="ex" ${none}>下載備份</button><button class="btn alt" id="cb" ${none}>複製備份文字</button></div>
 <details><summary class="link">匯入備份</summary><div class="stack" style="padding:8px 0 20px"><label for="bt">把備份文字貼在這裡<textarea id="bt"></textarea></label><div class="row"><button class="btn" id="bi">匯入</button><button class="btn alt" id="im">選備份檔</button><input type="file" id="fi" accept=".json,application/json" hidden></div></div></details>
 <details><summary class="link">用實體牌抽的？在這裡記一筆</summary><div class="stack" id="add" style="padding:8px 0 20px"><label for="nq">問題<input type="text" id="nq" maxlength="300" autocomplete="off"></label>${[0,1,2].map(i=>`<div class="row" style="flex-wrap:nowrap"><label for="nc${i}" style="flex:1">第 ${i+1} 張<select id="nc${i}"><option value="">${i?'沒有':'選一張'}</option>${opt}</select></label><label for="no${i}">方向<select id="no${i}"><option value="u">正位</option><option value="r">逆位</option></select></label></div>`).join('')}${form({})}<div><button class="btn" id="ad">存進筆記</button></div></div></details>
 <div id="list">${S.notes.length?S.notes.map(n=>`<details class="note" data-id="${esc(n.id)}"><summary><b>${esc(n.q)||'沒有寫下問題'}</b><br><span class="muted">${esc(n.date)}　${n.cards.map(c=>esc(cname(c))).join('、')}${n.later?'　已回來補寫':''}</span></summary><div class="stack">${n.cards.length?tri(n.cards):''}${form(n)}<label for="l${esc(n.id)}">後來怎麼了<small>過一陣子再回來寫，不用算準不準。</small><textarea id="l${esc(n.id)}" name="later">${esc(n.later)}</textarea></label><div class="row"><button class="btn" data-a="sv">存起來</button><button class="btn alt" data-a="cp">複製問題和牌</button><button class="link" data-a="rm">刪除</button></div></div></details>`).join(''):`<div class="say stack"><h3>還沒有筆記</h3><p>抽一次牌，寫下你怎麼解，就會出現在這裡。</p><div><button class="btn" data-go="draw">去抽牌</button></div></div>`}</div></div></section>`,'notes');
 $$('.note').forEach(d=>{const id=d.dataset.id,f=()=>S.notes.find(n=>n.id===id);d.oninput=()=>{const n=f();if(n){Object.assign(n,read(d));save()}};d.onclick=e=>{const a=e.target.dataset.a;if(!a)return;const n=f();
  if(a==='sv'){Object.assign(n,read(d));toast(save()?'存好了':'這個瀏覽器不能存，請複製備份文字')}
  if(a==='cp')copy({...n,mine:$('[name=mine]',d).value});
  if(a==='rm'){const i=S.notes.indexOf(n);S.notes.splice(i,1);save();vNotes();toast('刪掉了','復原',()=>{S.notes.splice(i,0,n);save();if(cur==='notes')vNotes()})}}});
 $('#ad').onclick=()=>{const cs=[0,1,2].map(i=>[$('#nc'+i).value,$('#no'+i).value,'第 '+(i+1)+' 張']).filter(c=>c[0]);if(!cs.length)return toast('先選一張牌');S.notes.unshift(cleanNote({q:$('#nq').value.trim(),cards:cs,...read($('#add'))}));const ok=saved(save(),'manual');vNotes();toast(ok?'存好了':'這個瀏覽器不能存，請複製備份文字')};
 $('#cb').onclick=backup;
 $('#ex').onclick=()=>{ga('event','export',{method:'file'});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.download='塔羅日和備份_'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('備份檔開始下載')};
 const load=t=>{try{const d=JSON.parse(t);if(d.app!=='tarot-hiyori'||!Array.isArray(d.notes))throw 0;const has=new Set(S.notes.map(n=>n.id)),add=d.notes.map(cleanNote).filter(n=>n&&!has.has(n.id));S.notes=[...S.notes,...add].sort((a,b)=>b.date.localeCompare(a.date));S.learned=[...new Set([...S.learned,...(Array.isArray(d.learned)?d.learned:[]).filter(i=>by[i])])];Object.entries(cleanRev(d.rev)).forEach(([k,v])=>{if(!S.rev[k]||v[1]>S.rev[k][1])S.rev[k]=v});save();vNotes();toast('加進 '+add.length+' 筆筆記')}catch(x){toast('這不是塔羅日和的備份')}};
 $('#bi').onclick=()=>load($('#bt').value);$('#im').onclick=()=>$('#fi').click();$('#fi').onchange=async e=>{const f=e.target.files[0];if(f)load(await f.text())}};

const V={table:vTable,play:vPlay,review:vReview,suit:vSuit,minor:vMinor,rev:vRev,pair:vPair,three:vThree,notes:vNotes};
const route=()=>{if(ON)return vDraw();const h=location.hash.slice(1);if(h==='draw')return location.replace('/tarot/draw/'+location.search);if(h.startsWith('card-')&&by[h.slice(5)])return vCard(h.slice(5));(V[h]||vTable)()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go);const z=e.target.closest('[data-z]');if(z)zoom(z.dataset.z,z.dataset.zr)});
addEventListener('pageshow',e=>{if(e.persisted){reload();if(cur==='notes'||cur==='table'||cur==='play')route()}});
addEventListener('storage',e=>{if(e.key===KEY)reload()});
addEventListener('hashchange',()=>{if(ON)return;$('#toast').innerHTML='';quit();route()});route();
if(/[?\x26]ref=share/.test(location.search))document.addEventListener('pointerdown',()=>ga('start','shared'),{once:true,capture:true});
else if(S.learned.length||S.notes.length)document.addEventListener('pointerdown',()=>ga('start','saved'),{once:true,capture:true});
$$('[data-share]').forEach(b=>{const m=b.dataset.share,u=$('link[rel=canonical]').href+'?ref=share',t=ON?'線上塔羅抽牌：自己洗牌、選牌，自己解':'塔羅日和：看圖找線索，學會自己解牌';if(m==='native'&&!navigator.share){b.hidden=true;return}
 b.onclick=()=>{const sent=()=>ga('share',m,'game');if(m==='native')return navigator.share({title:t,url:u}).then(sent,()=>ga('event','share_cancel',{method:m,content_type:'game'}));
  if(m==='line'){sent();return open('https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(u),'_blank','noopener')}
  clip(t+' '+u,'複製好了');sent()}});
}
