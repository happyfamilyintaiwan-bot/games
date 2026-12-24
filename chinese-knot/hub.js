/* 中國結教室入口：四個基本功、每個結的完成圖、打過的打勾 */
(()=>{const C=HyCord,$=id=>document.getElementById(id),{BG,GOLD,RED,fit,final,share}=KnotDraw;let done={};try{done=JSON.parse(localStorage.getItem('hy_knot_v1'))||{}}catch(_){}
 /* 基本功：平常停在做好的樣子，點一下才播一次 */
 const bs=BASICS.map(b=>{const f=document.createElement('button'),c=document.createElement('canvas'),k=document.createElement('span'),n=document.createElement('b'),p=document.createElement('span'),R=C.build(b.strands),o={b,c,R,X:C.crossings(R),e:R.E[b.move],t:9,p};
  f.type='button';f.className='basic';c.setAttribute('aria-hidden','true');n.textContent=b.name;k.className='bcap';k.append(n,b.cap);p.className='bplay';p.textContent='▶ 點一下看';f.append(c,k,p);f.onclick=()=>{o.t=0;p.textContent='播放中'};$('blist').append(f);return o});
 const BT=2.4;
 function basic({b,c,R,X,e,t}){const[g,W,H]=fit(c),u=Math.min(W/(b.to?4.6:3.5),H/3.2),V={u,x:W/2,y:H/2-(b.cy||0)*u};const q=Math.min(1,t/BT);
  if(b.to){const R=C.build(C.mix(b.strands,b.to,q));C.draw(g,V,R,C.crossings(R),{w:.23,colors:[GOLD,RED],bg:BG,overs:b.overs});return}
  C.draw(g,V,R,X,{w:.24,colors:[b.move?GOLD:RED,RED],bg:BG,overs:b.overs,head:e.l0+.15+(e.l1-e.l0-.15)*q})}
 function basics(){bs.forEach(basic)}
 function basicsTick(dt){bs.forEach(o=>{if(o.t>BT)return;o.t+=dt;basic(o);if(o.t>BT)o.p.textContent='↻ 再看一次'})}
 const cards=[...document.querySelectorAll('[data-card]')];
 function paint(){cards.forEach(a=>{final(a.querySelector('canvas'),a.dataset.card);a.classList.toggle('ok',!!done[a.dataset.card])});basics()}
 addEventListener('resize',paint);paint();share(window.KNOT_PAGE,()=>'game');
 let last=0;(function frame(n){basicsTick(Math.min(.05,(n-last)/1000||0));last=n;requestAnimationFrame(frame)})(0)})();
