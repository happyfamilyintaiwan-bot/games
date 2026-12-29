/* 花式滑冰跳躍動畫（試玩版）：立體骨架投影到 canvas。
   只要填「腳、刃、方向」，弧線往哪彎、身體往哪傾就由程式算出來，不用手畫，避免畫反。
   以逆時針選手為準；順時針＝整個畫面鏡射，左右腳的字對調。
   地面座標 (x,y) 是從正上方看的平面，逆時針為正；h 是離冰高度，單位公尺。
   身體座標：[往右, 往上, 往前]。資料依據：../研究筆記.md 的對照表。 */
const DT=.01,AIR=.62,OUT=1.7,TAU=Math.PI*2;
/* segs：[腳, 刃 O外/I內, 方向 F前/B後, 秒數]。最後一段就是起跳刃 */
const JUMPS={
 axel:{name:'Axel',segs:[['R','O','B',.9],['L','O','F',.85]],pick:null,turns:1.5,clueOn:'head',
  cap:[[0,'先用右腳向後滑'],[.8,'轉身，左腳往前踏一步'],[1.15,'面向前方，左腳外刃滑'],['TO',"往前跳起來，六種裡只有它這樣"],['LD','多轉半圈，所以落冰是背向：右腳外刃']]},
 toeloop:{name:'Toe Loop',segs:[['R','I','F',.8],['R','O','B',.95]],pick:'L',turns:1,clueOn:'L',
  cap:[[0,'右腳往前滑'],[.65,'轉身變成向後，踩右腳外刃'],[1.2,'左腳往後伸'],['PK','左腳刀齒點冰，跳起來'],['LD','右腳外刃向後落冰']]},
 salchow:{name:'Salchow',cam:-.75,segs:[['L','O','F',.8],['L','I','B',1]],pick:null,turns:1,clueOn:'feet',
  cap:[[0,'左腳往前滑'],[.65,'轉身變成向後，踩左腳內刃'],[1.25,'右腳從後面繞到前面，沒有碰冰'],['TO','左腳內刃跳起來'],['LD','右腳外刃向後落冰']]},
 loop:{name:'Loop',cam:-.75,segs:[['R','O','B',1.8]],pick:null,turns:1,clueOn:'feet',
  cap:[[0,'右腳外刃向後滑'],[.7,'左腳放在前面，兩腳像交叉'],[1.15,'往下坐，像要坐進椅子'],['TO','右腳直接跳起來，沒有點冰'],['LD','同一隻腳落冰：右腳外刃向後']]},
 flip:{name:'Flip',segs:[['L','O','F',.8],['L','I','B',.95]],pick:'R',turns:1,clueOn:'R',
  cap:[[0,'左腳往前滑'],[.65,'起跳前才轉成向後，踩左腳內刃'],[1.2,'右腳往後伸'],['PK','右腳刀齒點冰，跳起來'],['LD','右腳外刃向後落冰']]},
 lutz:{name:'Lutz',segs:[['L','O','B',2.1]],pick:'R',turns:1,r:4.6,clueOn:'R',
  cap:[[0,'左腳外刃向後滑，滑很長'],[1.1,'右腳往後伸，左腳還是踩外刃'],['PK','右腳刀齒點冰，身體往弧線的反方向轉'],['LD','右腳外刃向後落冰']]}};
/* 刃 → 身體往左或右傾 → 弧線往行進方向的左(+1)或右(-1)彎。這是幾何關係，不是手填 */
const leanSide=(foot,edge)=>(foot==='L')===(edge==='O')?'L':'R';
const curveSign=(foot,edge,dir)=>(leanSide(foot,edge)==='L')===(dir==='F')?1:-1;

const o3=(...a)=>a,lerp=(a,b,q)=>Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],q)):a+(b-a)*q,ss=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),mul=(a,k)=>a.map(x=>x*k);
/* 姿勢：hip、sh（肩膀相對髖）、L／R＝[右,上,前,腳尖往下的角度]、手相對肩膀中心 */
const OPEN={lh:[-.5,-.26,.1],rh:[.5,-.26,.1]},TIGHT={lh:[-.05,-.24,.2],rh:[.06,-.2,.23]};
const mir=p=>({hip:[-p.hip[0],p.hip[1],p.hip[2]],sh:[-p.sh[0],p.sh[1],p.sh[2]],L:[-p.R[0],...p.R.slice(1)],R:[-p.L[0],...p.L.slice(1)],lh:[-p.rh[0],p.rh[1],p.rh[2]],rh:[-p.lh[0],p.lh[1],p.lh[2]]});
const onL={hip:[.05,.86,0],sh:[0,.48,.05],L:[0,0,0,0],R:[.2,.14,-.4,28],...OPEN},onR=mir(onL);
const near={hip:[.04,.9,0],sh:[0,.49,.03],L:[0,0,0,0],R:[.17,.08,-.1,15],lh:[-.45,-.12,.2],rh:[.45,-.12,.2]};
const reachR={hip:[.05,.75,.02],sh:[0,.46,.15],L:[0,0,0,0],R:[.1,.1,-.6,55],lh:[-.4,-.24,.3],rh:[.42,-.3,-.12]},reachL=mir(reachR);
const airP={hip:[0,.95,0],sh:[0,.5,.02],L:[.06,.05,.1,38],R:[-.02,0,0,38],...TIGHT};
const land={hip:[-.04,.72,-.03],sh:[0,.46,.14],L:[-.16,.2,-.5,25],R:[0,0,0,0],...OPEN},out={hip:[-.05,.84,0],sh:[0,.47,.1],L:[-.2,.36,-.6,22],R:[0,0,0,0],...OPEN};
const off=(p,o)=>({...p,...o});
/* 起跳前的姿勢，時間是「離起跳還有幾秒」 */
const PRE={
 axel:[[-1.75,off(onR,{L:[-.16,.12,-.3,25]})],[-1.1,off(onR,{L:[-.12,.05,-.15,10]})],[-.75,off(onL,{hip:[.05,.78,0],R:[.14,.16,-.45,30]})],[-.3,off(onL,{hip:[.04,.7,-.02],sh:[0,.46,.14],R:[.14,.2,-.52,30],lh:[-.35,-.25,-.35],rh:[.35,-.25,-.35]})],[0,off(onL,{hip:[.03,.92,.05],R:[.13,.42,.4,20],lh:[-.3,-.02,.42],rh:[.3,-.02,.42]})]],
 toeloop:[[-1.75,onR],[-1.05,mir(near)],[-.7,onR],[-.25,reachL],[0,off(airP,{hip:[-.03,.9,0],R:[0,.02,0,15],L:[-.1,0,-.15,60],lh:[-.4,-.05,.3],rh:[.4,-.05,.3]})]],
 salchow:[[-1.8,onL],[-1.05,near],[-.6,off(onL,{hip:[.05,.78,0],R:[.3,.12,-.42,28]})],[-.25,off(onL,{hip:[.06,.73,0],sh:[0,.46,.1],R:[.46,.12,-.02,10]})],[0,off(onL,{hip:[.05,.9,.03],R:[.32,.24,.34,10],lh:[-.35,-.05,.4],rh:[.35,-.05,.4]})]],
 loop:[[-1.8,onR],[-1.1,off(onR,{hip:[-.03,.82,0],L:[.07,.05,.22,12]})],[-.35,off(onR,{hip:[-.02,.67,-.12],sh:[0,.45,.22],L:[.09,.04,.26,12],lh:[-.5,-.12,.25],rh:[.5,-.1,.1]})],[0,off(onR,{hip:[-.01,.92,0],L:[.09,.1,.24,20],lh:[-.3,-.05,.35],rh:[.3,-.05,.35]})]],
 flip:[[-1.75,onL],[-1.05,near],[-.7,onL],[-.25,reachR],[0,off(airP,{hip:[.03,.9,0],L:[0,.02,0,15],R:[.1,0,-.15,60],lh:[-.4,-.05,.3],rh:[.4,-.05,.3]})]],
 lutz:[[-2.1,onL],[-1.1,off(onL,{hip:[.05,.8,0]})],[-.75,off(reachR,{R:[.14,.24,-.52,40]})],[-.25,reachR],[0,off(airP,{hip:[.03,.9,0],L:[0,.02,0,15],R:[.1,0,-.15,60],lh:[-.4,-.05,.3],rh:[.4,-.05,.3]})]]};
/* 沒寫就用預設：hd 頭相對肩膀、fc 臉的方向、ax 身體右側的方向（側躺用）、pl 膝蓋朝哪 */
const DEF={hd:[0,.27,.03],fc:[0,0,1],ax:[1,0,0],pl:[0,0,1]},unit=v=>mul(v,1/(len(v)||1));
const PK=.2,REACH=.6,V=2.3;
function build(id){const K=JUMPS[id];if(K.P)return K;K.id=id;K.TO=K.segs.reduce((s,q)=>s+q[3],0);K.LD=K.TO+AIR;K.T=K.LD+OUT;K.PK=K.pick?K.TO-PK:K.TO;
 K.keys=[...PRE[id].map(q=>[q[0]+K.TO,q[1]]),[K.TO+.17,airP],[K.LD-.14,airP],[K.LD+.02,off(land,{hip:[-.04,.84,0]})],[K.LD+.24,land],[K.LD+.75,out],[K.T,out]];
 K.cap=K.cap.map(q=>[typeof q[0]==='string'?K[q[0]]-(q[0]==='TO'?.1:.02):q[0],q[1]]);
 const P=[];let x=0,y=0,a=0,yaw0=K.segs[0][2]==='F'?0:Math.PI,lean=null;const bounds=[];let s=0;for(const g of K.segs){bounds.push([s,s+g[3],g]);s+=g[3]}
 /* 每次換方向都往左（逆時針）轉半圈 */
 const turn=t=>{let r=yaw0;bounds.forEach((b,i)=>{if(i&&b[2][2]!==bounds[i-1][2][2])r+=Math.PI*ss((t-b[0]+.16)/.32)});return r};
 for(let i=0;i*DT<=K.T+1e-6;i++){const t=i*DT,air=t>=K.TO&&t<K.LD,g=t<K.TO?bounds.find(b=>t<b[1]-1e-9)[2]:['R','O','B'],c=curveSign(g[0],g[1],g[2]);
  const k=air?0:c/(t<K.TO?(K.r||3.6):2.9),tl=air?0:c*(t<K.TO?.27:.24);if(lean===null)lean=tl;lean+=(tl-lean)*Math.min(1,DT*(air?14:10));
  const u=Math.max(0,Math.min(1,(t-K.TO)/AIR)),q=.55*u+.45*ss(u),v=t<K.LD?V:V*(1-.45*ss((t-K.LD)/OUT));
  P.push({t,x,y,a,k,lean,air,h:4*.46*u*(1-u),yaw:a+turn(t)+TAU*K.turns*q,foot:air?null:g[0],edge:air?null:g[1],dir:air?null:g[2]});
  a+=k*v*DT;x+=Math.cos(a)*v*DT;y+=Math.sin(a)*v*DT}
 K.P=P;const at=P[Math.round(K.TO/DT)];K.a0=at.a;
 if(K.pick){const p=P[Math.round(K.PK/DT)],s2=K.pick==='R'?1:-1,F=[Math.cos(p.yaw),Math.sin(p.yaw)],R=[F[1],-F[0]];K.toe=[p.x-F[0]*REACH+R[0]*.1*s2,p.y-F[1]*REACH+R[1]*.1*s2,0]}
 return K}
/* 世界座標 [x, y, 高度] */
function pose(K,t){const P=K.P,s=P[Math.max(0,Math.min(P.length-1,Math.round(t/DT)))],ks=K.keys||[[0,two]];let i=0;while(i<ks.length-2&&ks[i+1][0]<=t)i++;
 const A=ks[i],B=ks[i+1]||A,q=ss((t-A[0])/(B[0]-A[0]||1)),Q=K.pf&&K.pf(t),pad=v=>v&&v.length===4?[...v,0]:v,G=(o,k)=>pad(o[k]||DEF[k]),g=k=>Q?G(Q,k):lerp(G(A[1],k),G(B[1],k),q);
 const F=[Math.cos(s.yaw),Math.sin(s.yaw),0],R=[F[1],-F[0],0],T=[Math.cos(s.a),Math.sin(s.a),0],N=[-T[1],T[0],0],cl=Math.cos(s.lean),sl=Math.sin(s.lean),O=[s.x,s.y,s.h];
 const tilt=v=>{const n=dot(v,N),u=v[2],a=dot(v,T);return add(add(mul(T,a),N,n*cl+u*sl),[0,0,1],u*cl-n*sl)},V3=(v)=>tilt(add(add(mul(R,v[0]),F,v[2]),[0,0,1],v[1])),W=v=>add(O,V3(v));
 const hipL=g('hip'),shL=add(hipL,g('sh')),hip=W(hipL),sh=W(shL),up=V3([0,1,0]),r0=V3([1,0,0]),rt=unit(V3(g('ax'))),fw=V3([0,0,1]);
 const foot=(k)=>{const f=g(k),pt=f[3]*Math.PI/180,ot=f[4]*Math.PI/180*(k==='L'?-1:1),ff=add(mul(fw,Math.cos(ot)),r0,Math.sin(ot)),mk=(pit)=>{const d=add(mul(ff,Math.cos(pit)),up,-Math.sin(pit)),u=add(mul(up,Math.cos(pit)),ff,Math.sin(pit));return[d,u]};let[d,u]=mk(pt),c=W(f.slice(0,3));
  if(K.pick===k){const w=t<K.PK?ss((t-K.PK+.16)/.16):t<=K.TO?1:1-ss((t-K.TO)/.16);if(w>0){const[d2,u2]=mk(lerp(pt,1.05,w));d=d2;u=u2;c=lerp(c,add(K.toe,d2,-.15),w)}}
  return{c,d,u,heel:add(c,d,-.13),toe:add(c,d,.15),ank:add(add(c,d,-.04),u,.14)}};
 const ik=(a,b,l1,l2,pole)=>{const v=sub(b,a),D=Math.min(l1+l2-.002,Math.max(.05,len(v))),e=mul(v,1/len(v)),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=sub(pole,mul(e,dot(pole,e)));return add(add(a,e,x),p,h/(len(p)||1))};
 const L=foot('L'),Rr=foot('R'),J={L:add(hip,rt,-.09),R:add(hip,rt,.09)},S={L:add(sh,rt,-.18),R:add(sh,rt,.18)},H={L:add(sh,V3(g('lh'))),R:add(sh,V3(g('rh')))};
 return{s,hip,sh,up,rt,fw,feet:{L,R:Rr},J,S,H,N:{L:ik(J.L,L.ank,.43,.42,add(V3(g('pl')),rt,-.12)),R:ik(J.R,Rr.ank,.43,.42,add(V3(g('pl')),rt,.12))},E:{L:ik(S.L,H.L,.27,.27,add(mul(up,-1),rt,-.6)),R:ik(S.R,H.R,.27,.27,add(mul(up,-1),rt,.6))},head:add(sh,V3(g('hd'))),hf:unit(V3(g('fc'))),hu:unit(V3(g('hd'))),tu:unit(sub(sh,hip))}}

const C={ink:'#1f2a44',ice:'#f3f8fb',scuff:'#d5e4ec',wall:'#e3edf3',wall2:'#c9dbe5',body:'#56627f',body2:'#71809f',skin:'#efc3a0',L:'#1f7a55',R:'#ad2f78',O:'#0b5cad',I:'#c03a00',blade:'#8b9aa8',star:'#ffc62b',air:'#8a97a6'};
/* 語言：頁面會先放 I18N 對照表；沒有就用中文原文。「|」後面只是給翻譯看的備註，不會顯示 */
const LANG=typeof document==='undefined'?'zh':document.documentElement.lang.slice(0,2),DIC=typeof I18N==='undefined'?{}:I18N,tr=s=>DIC[s]||s.split('|')[0],DOT=tr('・'),GAP=LANG==='en'?' ':'';
const FONT=LANG==='ja'?'"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif':LANG==='en'?'system-ui,"Segoe UI",Roboto,sans-serif':'"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',FN={L:tr('左腳|短'),R:tr('右腳|短')},EN={O:tr('外刃|短'),I:tr('內刃|短')},DN={F:tr('向前|短'),B:tr('向後|短')},sw=(k,m)=>m?(k==='L'?'R':'L'):k;
/* mw＝最多可以多寬。字太長會自動縮小，也不會超出畫面 */
function tag(g,x,y,s,c,al='center',fs=14,mw){s=tr(s);const CW=g.canvas.clientWidth||999,mx=mw||CW-8;let w;for(;;fs-=.5){g.font='900 '+fs+'px '+FONT;w=g.measureText(s).width+12;if(w<=mx||fs<=10)break}const h=fs+10,x0=Math.max(4,Math.min(CW-w-4,al==='left'?x:x-w/2));g.fillStyle=c;g.beginPath();g.roundRect(x0,y-h/2,w,h,7);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x0+w/2,y+1);return w}
function pill(g,K,t,m,mw){const s=K.P[Math.min(K.P.length-1,Math.round(t/DT))];if(s.air)tag(g,10,24,m?'空中：往右轉（順時針）':'空中：往左轉（逆時針）','#5a6675','left',15,mw);else{const pk=K.pick&&t>=K.PK-.03;tag(g,10,24,FN[sw(s.foot,m)]+DOT+EN[s.edge]+DOT+DN[s.dir]+(pk&&t<K.TO&&g.canvas.clientWidth>(LANG==='zh'?300:520)?tr('＋')+FN[sw(K.pick,m)]+GAP+tr('點冰|短'):''),C[s.edge],'left',15,mw)}}
function star(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=C.star;g.fill();g.strokeStyle=C.ink;g.lineWidth=1.5;g.stroke()}
/* 鏡頭和冰場背景 */
function scene(g,W,H,K,fo,X,D,u,cx,cy,M){const pt=.25,cp=Math.cos(pt),sp=Math.sin(pt);
 const Pj=q=>{const v=sub(q,fo);return[cx+M*dot(v,X)*u,cy-(v[2]*cp+dot(v,D)*sp)*u]},Z=q=>-dot(sub(q,fo),D)*cp+q[2]*sp;
 const line=(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w*u;g.lineCap=g.lineJoin='round';g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](...Pj(q)));g.stroke()},ball=(c,q,r)=>{const s=Pj(q);g.fillStyle=c;g.beginPath();g.arc(s[0],s[1],r*u,0,7);g.fill()};
 g.fillStyle=C.ice;g.fillRect(0,0,W,H);
 const at=(a,d,h=0)=>[X[0]*a+D[0]*d,X[1]*a+D[1]*d,h],fa=dot(fo,X),fd=dot(fo,D),bd=(K.bd=K.bd||Math.max(...K.P.map(q=>dot([q.x,q.y,0],D)))+2.2),span=W/u;
 {const b=Pj(at(fa,bd,0))[1],tp=Pj(at(fa,bd,1.05))[1];g.fillStyle='#fff';g.fillRect(0,0,W,tp);g.fillStyle=C.wall;g.fillRect(0,tp,W,b-tp);g.fillStyle='#e9b949';g.fillRect(0,b-.12*u,W,.12*u);g.fillStyle=C.wall2;g.fillRect(0,tp,W,.05*u);for(let i=Math.floor((fa-span)/1.6);i<=(fa+span)/1.6;i++)line(C.wall2,.02,at(i*1.6,bd,0),at(i*1.6,bd,1.05))}
 for(let i=Math.floor(fa-span);i<fa+span;i++)for(let j=-3;j<7;j++){const h=Math.abs(Math.sin(i*12.9+j*78.2)*43758)%1,d=j*.6+h*.4;if(d<bd-.3)line(C.scuff,.012,at(i+h,d),at(i+h+.25+.3*h,d+.08*(h-.5)))}
 return{Pj,Z,line,ball}}
/* 一個人 */
function figure(g,p,{Pj,Z,line,ball},m,o={}){
 const L=[],push=(z,f)=>L.push([z,f]);
 for(const k of['L','R']){const f=p.feet[k];push((Z(p.N[k])+Z(f.c))/2,()=>{line(C.ink,.165,p.J[k],p.N[k],f.ank);line(o.gray?C.air:C[sw(k,m)],.135,p.J[k],p.N[k],f.ank);if(o.gear>3)ball(C.star,p.N[k],.09);line(C.blade,.028,f.heel,f.toe);line(C.blade,.022,add(f.heel,f.d,.04),add(add(f.heel,f.d,.04),f.u,.05));line(C.blade,.022,add(f.toe,f.d,-.06),add(add(f.toe,f.d,-.06),f.u,.05));line(C.ink,.125,add(add(f.heel,f.d,.05),f.u,.09),add(add(f.toe,f.d,-.05),f.u,.08));line('#fff',.09,add(f.ank,f.u,.03),add(add(f.heel,f.d,.05),f.u,.09),add(add(f.toe,f.d,-.05),f.u,.08))});
  push(Z(p.E[k])+(Z(p.S[k])>Z(p.sh)?.12:-.12),()=>{line(C.ink,.115,p.S[k],p.E[k],p.H[k]);line((o.c2||C.body2),.088,p.S[k],p.E[k],p.H[k]);ball(o.gear>1?C.ink:C.skin,p.H[k],o.gear>1?.06:.05);if(o.gear>2){const w=lerp(p.H[k],p.E[k],.3);line(C.star,.1,w,lerp(p.H[k],p.E[k],.45))}if(o.gear>4)ball(C.star,p.E[k],.07)})}
 push(Z(p.sh)*.5+Z(p.hip)*.5,()=>{line(C.ink,.27,add(p.hip,p.tu,.03),add(p.sh,p.tu,-.06));line(C.ink,.19,p.S.L,p.S.R);line((o.c1||C.body),.24,add(p.hip,p.tu,.03),add(p.sh,p.tu,-.06));line((o.c1||C.body),.16,p.S.L,p.S.R)});
 push(Z(p.head)+.12,()=>{line(C.skin,.08,p.sh,p.head);const f=Z(add(p.head,p.hf))-Z(p.head),c=add(p.head,p.hf,.035);if(f<0){ball(C.skin,c,.115);ball(C.ink,p.head,.128)}else{ball(C.ink,p.head,.128);ball(C.skin,add(c,p.hu,-.02),.105)}ball(C.ink,add(add(p.head,p.hf,-.12),p.hu,.08),.06);if(f>-.55)for(const e of[-.04,.04])if(Z(add(add(p.head,p.hf,.12),p.rt,e))>Z(p.head)-.03)ball(C.ink,add(add(p.head,p.hf,.125),p.rt,e),.014);line(C.skin,.035,add(p.head,p.hf,.12),add(p.head,p.hf,.155));if(o.gear>0){ball(C.ink,add(p.head,p.hu,.035),.152);ball('#f4f6fa',add(p.head,p.hu,.04),.132);if(f>-.4)ball(C.skin,add(add(p.head,p.hf,.06),p.hu,-.05),.085);line(C.ink,.02,add(add(p.head,p.rt,.1),p.hu,-.02),add(add(p.head,p.hu,-.13),p.hf,.05),add(add(p.head,p.rt,-.1),p.hu,-.02))}});
 L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());}
/* 側面全身 */
function drawSide(g,W,H,K,t,m,o={}){const p=pose(K,t),M=m?-1:1,X=[Math.cos(K.a0+(K.cam||0)),Math.sin(K.a0+(K.cam||0)),0],D=[-X[1],X[0],0],pt=.25,cp=Math.cos(pt),sp=Math.sin(pt),u=Math.min(H/3.05,W/1.75),cx=W*(o.cx||.46),cy=H*.88,fo=[p.s.x,p.s.y,0]; const sc=scene(g,W,H,K,fo,X,D,u,cx,cy,M),{Pj,line}=sc;
 trail(g,K,t,q=>Pj([q.x,q.y,0]),Math.max(2,.035*u));if(K.toe&&t>=K.PK)star(g,...Pj(K.toe),.08*u);
 {const q=Pj([p.s.x,p.s.y,0]);g.fillStyle='rgba(31,42,68,.13)';g.beginPath();g.ellipse(q[0],q[1],.34*u,.09*u,0,0,7);g.fill()}
 figure(g,p,sc,m,o);
 if(clueNow(K,t)&&!o.plain){const c=K.clueOn==='head'?p.head:K.clueOn==='feet'?mul(add(p.feet.L.c,p.feet.R.c),.5):p.feet[K.clueOn].c,q=Pj(c);for(const[c2,w2]of[[C.ink,7],[C.star,4]]){g.strokeStyle=c2;g.lineWidth=w2;g.beginPath();g.arc(q[0],q[1],(K.clueOn==='feet'?.35:.27)*u,0,7);g.stroke()}}
 /* 左右腳的字：不能只靠顏色 */
 const fs=Math.max(12,Math.min(15,W/28));for(const k of['L','R']){const q=Pj(p.feet[k].c),other=Pj(p.feet[k==='L'?'R':'L'].c),d=q[0]>=other[0]?1:-1;tag(g,q[0]+d*(K.clueOn===k&&clueNow(K,t)&&!o.plain?.4:.24)*u,q[1]+(q[1]>other[1]?6:-4),sw(k,m)==='L'?'左':'右',C[sw(k,m)],'center',fs)}
 if(!o.nopill)pill(g,K,t,m,o.inset!==false?W-26-Math.min(128,W*.3):0);if(o.inset!==false){const w=Math.min(128,W*.3),h=w*.86;g.save();g.translate(W-w-8,8);g.beginPath();g.roundRect(0,0,w,h,10);g.fillStyle='#fff';g.fill();g.strokeStyle=C.ink;g.lineWidth=2;g.stroke();g.clip();topMap(g,w,h,K,t,m,true);g.restore()}}
const clueNow=(K,t)=>t>K.TO-.32&&t<K.TO+.04;
function trail(g,K,t,Pj,w,all){const P=K.P,n=all?P.length-1:Math.min(P.length-1,Math.round(t/DT));g.lineCap='butt';for(let i=4;i<=n;i+=4){const a=P[i-4],b=P[i];if(a.air||b.air){if(i%16<8){g.strokeStyle=C.air;g.lineWidth=w*.6}else continue}else{g.strokeStyle=C[b.edge];g.lineWidth=w}g.beginPath();g.moveTo(...Pj(a));g.lineTo(...Pj(b));g.stroke()}}
/* 正上方冰痕。整條路線先淡淡畫出來，滑過的變實 */
function topMap(g,W,H,K,t,m,small){const P=K.P,M=m?-1:1,X=[Math.cos(K.a0),Math.sin(K.a0)],nar=!small&&W<260,r=q=>{const a=q.x*X[0]+q.y*X[1],b=(-q.x*X[1]+q.y*X[0]);return nar?[-b*M,-a]:[a*M,-b]},pts=P.map(r),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),pad=small?13:nar?50:58,k=Math.min((W-pad*2)/(x1-x0),(H-pad*(small?2:2.1))/(y1-y0)),ox=W/2-(x0+x1)/2*k,oy=H/2-(y0+y1)/2*k+(small?4:nar?-10:8),Pj=q=>{const v=r(q);return[ox+v[0]*k,oy+v[1]*k]};
 if(!small){g.fillStyle=C.ice;g.fillRect(0,0,W,H)}
 g.globalAlpha=.28;trail(g,K,t,Pj,small?3:6,true);g.globalAlpha=1;trail(g,K,t,Pj,small?3:6);
 if(K.toe){g.globalAlpha=t>=K.PK?1:.35;star(g,...Pj({x:K.toe[0],y:K.toe[1]}),small?6:12);g.globalAlpha=1}
 const s=P[Math.min(P.length-1,Math.round(t/DT))],c=Pj(s),R=small?5.5:nar?9:13,f=r({x:s.x+Math.cos(s.yaw),y:s.y+Math.sin(s.yaw)}),v=r(s),d=[f[0]-v[0],f[1]-v[1]],n=[-d[1],d[0]];
 g.strokeStyle=C.ink;g.lineCap='round';g.lineWidth=R*.8;g.beginPath();g.moveTo(c[0]-n[0]*R*1.3,c[1]-n[1]*R*1.3);g.lineTo(c[0]+n[0]*R*1.3,c[1]+n[1]*R*1.3);g.stroke();g.fillStyle=C.star;g.beginPath();g.moveTo(c[0]+d[0]*R*2,c[1]+d[1]*R*2);g.lineTo(c[0]+n[0]*R*.75,c[1]+n[1]*R*.75);g.lineTo(c[0]-n[0]*R*.75,c[1]-n[1]*R*.75);g.closePath();g.fill();g.stroke;g.lineWidth=1.5;g.stroke();g.fillStyle=C.ink;g.beginPath();g.arc(c[0],c[1],R*.85,0,7);g.fill();
 if(small)return;
 const i0=Math.round((K.TO-.62)/DT),q=Pj(P[i0]),cs=curveSign(...K.segs[K.segs.length-1]),side=v2=>{const a=P[v2],b=Pj({x:a.x-Math.sin(a.a)*curveSign(a.foot,a.edge,a.dir)*-1*30/k,y:a.y+Math.cos(a.a)*curveSign(a.foot,a.edge,a.dir)*-1*30/k});return b},last=K.segs[K.segs.length-1],q1=side(i0),q2=side(Math.round((K.LD+.95)/DT));
 const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));if(!nar)tag(g,cl(q1[0],50,W-50),cl(q1[1],50,H-16),FN[sw(last[0],m)]+GAP+EN[last[1]],C[last[1]]);if(!nar)tag(g,cl(q2[0],50,W-50),cl(q2[1],50,H-16),FN[sw('R',m)]+GAP+EN.O,C.O);
 pill(g,K,t,m);const cc=(cs>0)!==m;g.font='900 14px '+FONT;g.textAlign='left';g.fillStyle=C.ink;const l1=tr('弧線：')+tr(cc?'逆時針|短':'順時針|短'),l0=tr('身體：')+tr(m?'順時針|短':'逆時針|短'),l3=tr(cs>0?'（同方向）':'（反方向）'),l2=l0+l3;if(nar&&g.measureText(l2).width>W-16){for(let f=14;f>10&&g.measureText(l0).width>W-16;)g.font='900 '+(--f)+'px '+FONT;g.fillText(l1,8,H-50);g.fillText(l0,8,H-32);g.fillText(l3.trim(),8,H-14)}else if(nar||g.measureText(l1+l2).width>W-90){g.fillText(l1,10,H-36);g.fillText(l2,10,H-15)}else g.fillText(tr('起跳前')+l1+'　'+l2,12,H-16)}
/* 從正後方看滑行腳：刀往哪邊倒 */
function drawEdge(g,W,H,foot,edge,o={}){const m=o.m,k=sw(foot,m),side=edge?leanSide(foot,edge):null,sg=(side==='L'?-1:side==='R'?1:0)*(m?-1:1),a=sg*(o.lean??.27),S=Math.min(H/285,W/250),cx=W*(W>300?.56:.5),gy=H*.8;
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#dcebf3';g.fillRect(0,gy,W,H-gy);g.strokeStyle='#9fc0d0';g.lineWidth=2;g.beginPath();g.moveTo(0,gy);g.lineTo(W,gy);g.stroke();
 g.save();g.translate(cx,gy);g.scale(S,S);g.rotate(a);g.translate(-sg*9*Math.min(1,Math.abs(a)/.07),0);g.lineJoin='round';g.strokeStyle=C.ink;g.lineWidth=4;
 g.fillStyle=C[k];g.beginPath();g.roundRect(-27,-190,54,80,16);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(-30,-128);g.lineTo(30,-128);g.lineTo(27,-78);g.quadraticCurveTo(36,-60,33,-44);g.lineTo(-33,-44);g.quadraticCurveTo(-36,-60,-27,-78);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(0,-124);g.lineTo(0,-50);g.stroke();g.fillStyle=C.ink;g.fillRect(-35,-46,70,9);
 g.fillStyle=C.blade;g.beginPath();g.moveTo(-9,-37);g.lineTo(9,-37);g.lineTo(9,0);g.quadraticCurveTo(0,-11,-9,0);g.closePath();g.fill();g.stroke();
 if(sg&&!o.flat){g.fillStyle=C[edge];g.beginPath();g.arc(sg*9,-1,7,0,7);g.fill()}else{g.fillStyle='#5a6675';for(const x of[-9,9]){g.beginPath();g.arc(x,-1,6,0,7);g.fill()}}g.restore();
 const inR=(k==='L');g.font='900 14px '+FONT;g.textBaseline='middle';g.fillStyle=C.ink;g.textAlign='left';g.fillText(tr(inR?'← 外側':'← 內側'),10,gy+22);g.textAlign='right';g.fillText(tr(inR?'內側 →':'外側 →'),W-10,gy+22);
 const fl=!edge||o.flat;if(!o.nopill)tag(g,10,24,FN[k]+DOT+(fl?tr('平刃|短'):EN[edge]),fl?'#5a6675':C[edge],'left',15)}
function drawView(g,W,H,K,t,m,view,o={}){if(view==='top')return topMap(g,W,H,K,t,m,false);
 if(view==='edge'){const s=K.P[Math.min(K.P.length-1,Math.round(t/DT))];if(s.air){const l=K.segs[K.segs.length-1];g.globalAlpha=.3;drawEdge(g,W,H,l[0],l[1],{m,nopill:1});g.globalAlpha=1;pill(g,K,t,m)}else{drawEdge(g,W,H,s.foot,s.edge,{m,lean:Math.abs(s.lean),nopill:1});pill(g,K,t,m)}return}
 drawSide(g,W,H,K,t,m,o)}
if(typeof module!=='undefined')module.exports={PRE,OPEN,JUMPS,build,pose,curveSign,leanSide,DT,AIR};
