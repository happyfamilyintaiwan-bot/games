/* 入口頁和每個結的頁面共用：顏色、雙聯結小球、完成圖、分享按鈕 */
window.KnotDraw=(()=>{const C=HyCord,BG='#fbf6ee';
 /* a 線一律紅、b 線一律金；吊飾是一條線打成的，兩段都紅 */
 const GOLD={edge:'#8a5a10',main:'#e0a32e',light:'#f6d183'},RED={edge:'#7d1812',main:'#c93a2e',light:'#ee8a7d'};
 function fit(c){const g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,d=Math.min(2,devicePixelRatio||1);c.width=Math.round(W*d);c.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);return[g,W,H]}
 /* 拉緊後的雙聯結：小小一顆，中間看得到一圈斜的線 */
 function ball(g,V,y){const u=V.u,c=RED,X=V.x,Y=V.y+y*u;g.save();g.beginPath();g.ellipse(X,Y,.36*u,.27*u,0,0,7);g.fillStyle=c.main;g.fill();g.strokeStyle=c.edge;g.lineWidth=.05*u;g.stroke();g.clip();
  g.beginPath();g.moveTo(X-.4*u,Y+.1*u);g.quadraticCurveTo(X,Y-.02*u,X+.4*u,Y-.12*u);g.stroke();g.strokeStyle=c.light;g.lineWidth=.045*u;g.beginPath();g.moveTo(X-.2*u,Y-.1*u);g.lineTo(X+.12*u,Y-.15*u);g.moveTo(X-.12*u,Y+.15*u);g.lineTo(X+.2*u,Y+.07*u);g.stroke();g.restore()}
 /* 完成的樣子，剛好放滿格子 */
 function final(c,id){const K=KNOTS[id],[g,W,H]=fit(c),col=K.letters.map(l=>K.parts||l==='a'?RED:GOLD);let P,V;
  const box=P=>{const x=P.map(p=>p[0]),y=P.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),e=Math.min(...y),f=Math.max(...y),u=Math.min(W*.86/(b-a+.3),H*.9/(f-e+.3));return{u,x:W/2-(a+b)/2*u,y:H/2-(e+f)/2*u}};
  if(K.ball){const A=HyCord3.wrap(K.strands,K.overs,K.w,K.ball).at(1),L=[...A.heads,...A.lines];V=box(L.flat());HyCord3.draw3(g,V,L,{w:K.w,colors:[col[0],col[1],col[0],col[1]]});return}
  const R=C.build(K.tight||K.strands);V=box(R.P);C.draw(g,V,R,C.crossings(R),{w:K.w,colors:col,bg:BG,overs:K.overs});if(K.links)K.links.forEach(y=>ball(g,V,y))}
 function share(PAGE,type){
 document.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const m=b.dataset.share,q=encodeURIComponent,u='https://games.knittinghiyori.com'+PAGE.path+'?ref=share',w=PAGE.share,o=b.textContent;let ok=true;
  if(m==='copy_link'){try{await navigator.clipboard.writeText(w+u);b.textContent='已複製'}catch(_){ok=false;b.textContent='複製失敗'}setTimeout(()=>{b.textContent=o},1600)}
  else window.open(m==='line'?'https://social-plugins.line.me/lineit/share?url='+q(u)+'&text='+q(w):'https://www.threads.net/intent/post?text='+q(w+u),'_blank','noopener');
  if(ok&&window.hyGame)hyGame.share(m,type())});
 }
 return{BG,GOLD,RED,ball,fit,final,share}})();
