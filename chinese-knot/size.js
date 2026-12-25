/* 選線頁：同一個雙錢結，用不同粗細的線打，照比例畫在一起 */
(()=>{const {BG,GOLD,RED,share}=KnotDraw,C=HyCord,K=KNOTS.coin,c=document.getElementById('sizes'),L=[['3 號',4],['4 號',3],['5 號',2],['6 號',1.8],['7 號',1],['72 號',.8]];
 const R=C.build(K.tight),X=C.crossings(R),x0=Math.min(...R.P.map(p=>p[0])),x1=Math.max(...R.P.map(p=>p[0])),y1=Math.max(...R.P.map(p=>p[1])),y0=Math.min(...R.P.map(p=>p[1])),w=x1-x0+K.w,h=y1-y0+K.w;
 function paint(){const g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,d=Math.min(3,devicePixelRatio||1);c.width=Math.round(W*d);c.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);
  const slot=L.map(l=>Math.max(l[1]*w,0)),min=44,k=Math.min((H-64)/(4*h),(W-16-min*2.2)/(slot.reduce((a,b)=>a+b)));const sp=slot.map(s=>Math.max(s*k,min)),gap=(W-sp.reduce((a,b)=>a+b))/(L.length+1);let x=gap;
  L.forEach(([n,mm],i)=>{const u=mm*k,cx=x+sp[i]/2,base=H-50;C.draw(g,{u,x:cx-(x0+x1)/2*u,y:base-(y1+K.w/2)*u},R,X,{w:K.w,colors:[GOLD,RED],bg:BG,overs:K.overs});g.fillStyle='#3a2a26';g.textAlign='center';g.font='700 14px system-ui,sans-serif';g.fillText(n,cx,H-28);g.font='12px system-ui,sans-serif';g.fillText(mm+'mm',cx,H-10);x+=sp[i]+gap})}
 addEventListener('resize',paint);paint();share(window.KNOT_PAGE,()=>'game')})();
