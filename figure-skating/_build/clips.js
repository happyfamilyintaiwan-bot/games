/* 第一課和基礎動作的動畫。接在 skate.js 後面，共用骨架、鏡頭和人物。
   姿勢座標 [右, 上, 前]（公尺）；腳是 [右, 上, 前, 腳尖往下角度, 腳尖朝外角度]。
   dr:1 ＝畫面標「示意圖：請跟教練學」（2026-12-29 起；原本標草稿）。字幕不要寫「左右」兩字連用，順時針模式會對調。 */
const kv=(k,t)=>{if(typeof k==='number')return k;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ss((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
const two={hip:[0,.83,-.05],sh:[0,.47,.13],L:[-.1,0,0,0,6],R:[.1,0,0,0,6],lh:[-.42,-.24,.24],rh:[.42,-.24,.24]};
const low={hip:[0,.48,-.2],sh:[0,.42,.22],L:[-.13,0,0,0,8],R:[.13,0,0,0,8],lh:[-.3,-.12,.36],rh:[.3,-.12,.36]};
const chest={lh:[-.04,-.2,.24],rh:[.05,-.16,.26]};
const sitB={hip:[0,.15,-.46],sh:[0,.46,.1],L:[-.13,.01,.06,-8,8],R:[.13,.01,.06,-8,8],hd:[0,.23,.14],fc:[0,-.45,.9],pl:[0,1,.3],...chest};
const lowS={hip:[.12,.46,-.14],sh:[.08,.42,.16],ax:[.94,-.3,0],L:[-.12,0,.02,0,8],R:[.12,0,.04,0,8],lh:[-.2,-.14,.32],rh:[.18,-.1,.34],hd:[-.03,.25,.08]};
const sitS={hip:[.34,.15,-.18],sh:[.14,.44,.06],ax:[.86,-.5,0],L:[-.12,.02,.16,0,8],R:[.02,.01,.24,0,0],lh:[-.04,-.18,.26],rh:[.02,-.1,.28],hd:[-.02,.23,.13],fc:[0,-.35,.95]};
const lieS={hip:[.36,.15,-.16],sh:[.44,.12,.04],ax:[.3,-.95,0],L:[-.12,.12,.34,0,0],R:[-.06,.03,.4,0,0],lh:[-.08,-.02,.27],rh:[-.05,.04,.3],hd:[.12,.17,.14],fc:[-.2,-.1,1],pl:[.1,.3,1]};
const lean={hip:[0,.84,.06],sh:[0,.43,.24],L:[-.1,0,-.04,8,6],R:[.1,0,-.04,8,6],lh:[-.42,-.02,.34],rh:[.42,-.02,.34]};
const kneel={hip:[0,.5,0],sh:[0,.48,.05],L:[-.12,.17,-.5,90,0],R:[.12,.17,-.5,90,0],lh:[-.22,-.42,.2],rh:[.22,-.42,.2],pl:[0,-.6,.8]};
const half={...kneel,R:[.12,0,.24,0,6],rh:[-.02,-.4,.28],lh:[-.02,-.36,.3],pl:[0,-.05,1]};
const fours={...kneel,hip:[0,.5,-.12],sh:[0,.06,.47],lh:[-.02,-.52,.06],rh:[.02,-.52,.06],hd:[0,.15,.22],fc:[0,-.2,1]};
const foursF={...fours,R:[.05,0,.28,0,6],pl:[0,-.05,1],hip:[0,.5,-.08]};
const foursT={...low,hip:[0,.52,-.12],sh:[0,.12,.45],lh:[-.02,-.5,.1],rh:[.02,-.5,.1],L:[-.13,0,.12,0,6],R:[.13,0,.16,0,6],hd:[0,.18,.2]};
const look=(p,s)=>off(p,{fc:[s,.05,.45]});
const lowF={...lowS,hip:[.12,.46,-.06],sh:[.12,.36,.27],lh:[-.12,-.16,.3],rh:[.12,-.14,.3]};
const wob={...two,hip:[0,.84,-.1],sh:[0,.46,-.1],lh:[-.5,.08,.2],rh:[.5,.12,.2]};
const CLIPS={
 fallBS:{dr:1,T:6.4,z:2.5,cam:-1.05,arr:[[.75,1.7,'b','重心往後'],[1.7,3,'s','往側邊倒']],v:[[0,1.1],[1.4,1],[3,0]],keys:[[0,two],[.7,two],[1.15,wob],[1.8,lowS],[2.4,sitS],[3,lieS],[4.6,lieS],[5.4,sitS],[6.4,sitS]],
  cap:[[0,'往前滑，突然重心往後倒'],[1.1,'不要硬撐：膝蓋彎、坐低，身體偏一邊'],[2,'側邊的臀部先著地，避開尾椎'],[2.7,'下巴收緊，手收在胸前，不用手撐'],[4.6,'停下來了，準備起身']]},
 /* 往前：肩膀轉開，讓側邊的臀部朝前；所以整個人多轉一點 */
 fallF:{dr:1,T:6.4,z:2.5,cam:-1.05,arr:[[.75,1.7,'f','重心往前'],[1.7,3,'s','往側邊倒']],yo:t=>.6*ss((t-1.5)/1.1),v:[[0,1.2],[1.4,1.1],[3.1,0]],keys:[[0,two],[.7,two],[1.15,lean],[1.8,lowF],[2.4,sitS],[3,lieS],[4.6,lieS],[5.4,sitS],[6.4,sitS]],
  cap:[[0,'往前滑，突然重心往前衝'],[1.1,'先蹲低，不要直直撲下去'],[1.7,'肩膀轉開，改成往側邊倒'],[2.4,'側邊的臀部和大腿著地，手收回來'],[4.6,'停下來了，準備起身']]},
 upK:{T:8.4,z:2.5,cam:-.75,v:[[0,0],[6.8,0],[7.6,.7]],keys:[[0,lieS],[.5,look(lieS,-.9)],[1.1,look(lieS,-.9)],[1.6,look(lieS,.7)],[2.1,look(lieS,.7)],[3,kneel],[3.7,kneel],[4.4,half],[5.2,half],[6.3,two],[8.4,two]],
  cap:[[0,'先確認沒有劇痛，再看兩邊有沒有人'],[2.2,'側翻，變成跪姿'],[3.8,'一腳先踩穩'],[5.2,'膝蓋彎著，慢慢站起來'],[6.8,'站穩後，離開大家滑行的路線']]},
 upH:{T:8.8,z:2.5,cam:-.6,v:[[0,0],[7.2,0],[8,.7]],keys:[[0,lieS],[.5,look(lieS,-.9)],[1.1,look(lieS,-.9)],[1.6,look(lieS,.7)],[2.1,look(lieS,.7)],[3,fours],[3.8,fours],[4.4,foursF],[5,foursF],[5.6,foursT],[6,foursT],[6.9,two],[8.8,two]],
  cap:[[0,'先確認沒有劇痛，再看兩邊有沒有人'],[2.2,'翻身，雙手和膝蓋撐地'],[3.9,'一腳放到兩手中間踩穩'],[5.1,'另一腳也踩穩，手離開冰面'],[6.1,'膝蓋彎著，慢慢站起來'],[7.4,'站穩後，離開大家滑行的路線']]},
 blades:{T:7,z:2.6,w:2.6,cam:.35,v:0,keys:[[0,off(lieS,{lh:[-.1,.02,.52],rh:[.12,-.06,.52],L:[-.2,.05,.5,0,0],R:[-.02,.03,.5,0,0]})],[1.3,off(lieS,{lh:[-.1,.02,.52],rh:[.12,-.06,.52],L:[-.2,.05,.5,0,0],R:[-.02,.03,.5,0,0]})],[2.1,lieS],[3.4,look(lieS,-.9)],[5,look(lieS,-.9)],[5.6,look(lieS,.7)],[7,look(lieS,.7)]],
  others:[{v:1.7,keys:[[0,onL],[1.2,onL],[1.8,onR],[3,onR],[3.6,onL],[7,onL]],at:[-5.6,1.35]}],
  cap:[[0,'剛跌倒，手指和腿還伸在冰上，很危險'],[1.3,'手和腳馬上收回來，遠離自己和別人的冰刀'],[2.6,'看有沒有人滑過來'],[5,'兩邊都沒人，沒受傷就快點起身離開']]},
 gear:{T:11,z:2.15,v:0,spin:1,cam:0,keys:[[0,off(two,{hip:[0,.86,0],sh:[0,.48,.03],lh:[-.36,-.38,.12],rh:[.36,-.38,.12]})]],gear:t=>t<1?0:t<2.8?1:t<4.4?2:t<6?3:t<7.6?4:t<9.2?5:6,
  cap:[[0,'上冰前，一樣一樣檢查'],[1,'安全帽：戴平、前緣低一點，扣好下巴帶'],[2.8,'手套：保護手指，每次都戴'],[4.4,'護腕：新手建議戴'],[6,'護膝'],[7.6,'護肘'],[9.2,'長袖長褲，減少擦傷。都好了再上冰']]},
 help:{T:11,z:2.5,w:2.5,v:0,keys:[[0,off(sitB,{hip:[0,.15,-.2],lh:[-.1,.26,.12],rh:[.1,.24,.12],hd:[0,.25,.06]})],[2.4,off(sitB,{hip:[0,.15,-.2],lh:[-.1,.26,.12],rh:[.1,.24,.12],hd:[0,.25,.06]})],[3,off(sitB,{hip:[0,.15,-.2],lh:[-.1,.26,.12],rh:[.2,.48,.05],hd:[0,.27,.03],fc:[0,.1,1]})],[11,off(sitB,{hip:[0,.15,-.2],lh:[-.1,.26,.12],rh:[.2,.46,.05],hd:[0,.27,.03],fc:[0,.1,1]})]],
  others:[{v:[[0,0],[3.4,0],[3.8,1.5],[5.2,1.5],[6,0]],keys:[[0,two],[5.6,two],[6.4,off(low,{lh:[-.2,-.1,.45],rh:[.2,-.1,.45]})],[11,off(low,{lh:[-.2,-.1,.45],rh:[.2,-.1,.45]})]],at:[3.65,.25],face:1,c1:'#d98200',c2:'#b86d00'}],phone:7,
  cap:[[0,'撞到頭：當天不要再滑，沒有不舒服也去看醫師'],[2.6,'舉手，馬上告訴冰場人員'],[5,'請人陪著，不要自己開車去醫院'],[7,'叫不醒、抽搐：馬上打 119'],[9,'意識混亂、反覆嘔吐：去急診或打 119']]},
 /* ---- 基礎動作 ---- */
 stance:{tags:1,T:6,z:2.4,v:.8,keys:[[0,off(two,{hip:[0,.96,0],sh:[0,.5,-.02]})],[1.2,off(two,{hip:[0,.96,0],sh:[0,.5,-.02]})],[2.2,two],[4.8,two],[6,off(two,{hip:[0,.96,0],sh:[0,.5,-.02]})]],
  cap:[[0,'膝蓋打直：身體僵硬，容易往後倒'],[1.3,'膝蓋彎，身體微微往前'],[2.6,'手放在身體前面兩側，眼睛看前面']]},
 march:{tags:1,trace:1,T:4.8,z:2.5,cam:-.95,v:.75,pf:t=>{const c=t/1.2,i=Math.floor(c)%2,q=c%1,l=Math.sin(Math.PI*q),k=i?1:-1,F=[[-.1,0,0,0,24],[.1,0,0,0,24]],o=i?0:1;F[o]=[(o?1:-1)*(.1+.06*l),.13*l,-.16*l,12*l,24];return off(two,{hip:[k*-.0+(o?-1:1)*.05*l,.84,-.03],L:F[0],R:F[1]})},
  cap:[[0,'腳尖打開，像字母 V'],[1.2,'小步踏，一次換一隻腳'],[2.4,'踩下去的那隻腳往前滑一點'],[3.6,'膝蓋一直保持彎']]},
 swizzle:{tags:1,trace:1,T:6,z:2.5,cam:-1,v:.8,pf:t=>{const w=TAU/2,x=.155-.075*Math.cos(w*t),a=Math.atan2(.075*w*Math.sin(w*t),.8)*180/Math.PI;return off(two,{hip:[0,.84-.09*(x-.08)/.15,-.06],L:[-x,0,0,0,a],R:[x,0,0,0,a]})},
  cap:[[0,'腳跟靠近、腳尖打開，膝蓋彎，往外滑'],[.9,'大約分開一個腳掌長，腳尖轉向內收回來'],[2,'再打開'],[2.9,'再收回來'],[4,'冰上會留下一節一節的葫蘆形']]},
 plow:{tags:1,trace:1,spray:1,T:5.6,z:2.5,cam:-1.1,v:[[0,1.5],[1.6,1.5],[3.6,0]],keys:[[0,two],[1.2,two],[2.2,off(two,{hip:[0,.7,-.12],sh:[0,.45,.17],L:[-.27,0,.05,0,-26],R:[.27,0,.05,0,-26]})],[4.8,off(two,{hip:[0,.68,-.13],sh:[0,.45,.17],L:[-.29,0,.05,0,-28],R:[.29,0,.05,0,-28]})]],
  cap:[[0,'兩腳平行往前滑'],[1.3,'腳跟往外推，腳尖朝內'],[2.3,'膝蓋彎，用內刃把冰刮成雪'],[3.6,'停住。會停再加速']]},
 onefoot:{tags:1,trace:1,T:6.4,z:2.5,v:1.1,keys:[[0,two],[.8,two],[1.5,off(two,{hip:[-.09,.85,-.02],L:[-.1,0,0,0,0],R:[.12,.16,-.16,12,4]})],[2.7,off(two,{hip:[-.09,.85,-.02],L:[-.1,0,0,0,0],R:[.12,.16,-.16,12,4]})],[3.3,two],[3.9,two],[4.6,off(two,{hip:[.09,.85,-.02],R:[.1,0,0,0,0],L:[-.12,.16,-.16,12,4]})],[5.7,off(two,{hip:[.09,.85,-.02],R:[.1,0,0,0,0],L:[-.12,.16,-.16,12,4]})],[6.4,two]],
  cap:[[0,'先用兩隻腳滑'],[.8,'重心移到左腳，右腳離開冰面'],[2.8,'右腳放回來'],[3.8,'換邊：重心移到右腳，左腳離開冰面'],[5.8,'先試著慢慢數到三，兩邊都要練']]},
 cross:{tags:1,trace:1,mir:1,T:4.8,z:2.6,v:1.6,k:.42,ck:[[0,off(two,{hip:[-.02,.76,-.04],L:[0,0,0,0,0],R:[.34,.03,-.2,8,12],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})],[.55,off(two,{hip:[0,.8,0],L:[0,0,0,0,0],R:[.06,.17,.22,0,0],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})],[1,off(two,{hip:[-.03,.76,0],L:[.02,0,-.08,0,0],R:[-.16,0,.16,0,0],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})],[1.45,off(two,{hip:[-.06,.76,0],L:[.22,.04,-.26,14,0],R:[-.06,0,.06,0,0],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})],[2,off(two,{hip:[-.02,.8,0],L:[-.2,.09,.02,0,0],R:[.02,0,0,0,0],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})],[2.4,off(two,{hip:[-.02,.76,-.04],L:[0,0,0,0,0],R:[.34,.03,-.2,8,12],lh:[-.45,-.2,-.1],rh:[.35,-.16,.4]})]],pf:t=>posAt(CLIPS.cross.ck,t%2.4),
  cap:[[0,'沿著弧線滑，身體往圓心傾'],[.4,'外側的右腳跨過左腳前面'],[1,'右腳踩下，左腳從後面收回來'],[2,'兩腳分開，再跨一次'],[3.4,'另一個方向也要練']]},
 three:{tags:1,trace:1,mir:1,T:4,z:2.6,v:1.5,k:.36,foot1:1,segs:[['L','O','F',2],['L','I','B',2]],yo:t=>Math.PI*ss((t-1.78)/.44),bump:2,keys:[[0,onL],[1.3,onL],[1.75,near],[2.2,near],[2.8,onL],[4,onL]],
  cap:[[0,'左腳外刃，往前滑'],[1.2,'身體準備轉，另一隻腳靠近'],[1.75,'同一隻腳轉身，變成向後'],[2.3,'外刃也換成內刃，冰上留下「3」']]},
 mohawk:{tags:1,trace:1,mir:1,T:4,z:2.6,v:1.5,k:.36,foot1:1,segs:[['R','I','F',2],['L','I','B',2]],yo:t=>Math.PI*ss((t-1.74)/.52),keys:[[0,onR],[1.3,onR],[1.8,off(onR,{L:[-.14,.06,-.08,6,50]})],[2.15,off(onL,{R:[.12,.05,-.06,6,40]})],[2.8,onL],[4,onL]],
  cap:[[0,'右腳內刃，往前滑'],[1.2,'左腳靠過來，腳尖打開'],[1.75,'轉身，換左腳踩下'],[2.3,'左腳內刃向後滑，還在同一條弧線上']]}};
/* 補齊預設值，讓兩個姿勢可以內插 */
function flat(p){const o={};for(const k of['hip','sh','L','R','lh','rh'])o[k]=k==='L'||k==='R'?[...p[k],0].slice(0,5):p[k];return o}
/* 另一側：同一段動作左右鏡射 */
CLIPS.fallBM={...CLIPS.fallBS,flip:1};CLIPS.fallFM={...CLIPS.fallF,flip:1};
const lerpPose=(a,b,q)=>{const o={};for(const k in a)o[k]=lerp(a[k],b[k],q);return o};
function posAt(k,t){let i=0;while(i<k.length-2&&k[i+1][0]<=t)i++;return lerpPose(flat(k[i][1]),flat(k[i+1][1]),ss((t-k[i][0])/(k[i+1][0]-k[i][0])))}
function buildClip(C){if(C.P)return C;C.PK=C.TO=C.LD=9e9;const P=[];let x=0,y=0,a=0;const seg=t=>{if(!C.segs)return null;let s=0;for(const g of C.segs){s+=g[3];if(t<s)return g}return C.segs[C.segs.length-1]};
 for(let i=0;i*DT<=C.T+1e-6;i++){const t=i*DT,v=kv(C.v||0,t),k=kv(C.k||0,t),g=seg(t),b=C.bump?.2*Math.exp(-Math.abs(t-C.bump)/.09):0;P.push({t,x:x-Math.sin(a)*b,y:y+Math.cos(a)*b,a,k,lean:Math.sign(k)*Math.min(.24,Math.abs(k)*.6),air:false,h:0,yaw:a+(C.yo?C.yo(t):0)+(C.spin?-Math.PI/2+.5*Math.sin(t*.9):0),foot:g&&g[0],edge:g&&g[1],dir:g&&g[2]});a+=k*v*DT;x+=Math.cos(a)*v*DT;y+=Math.sin(a)*v*DT}
 C.P=P;C.a0=P[Math.round(P.length/2)].a;
 (C.others||[]).forEach(o=>{o.T=C.T;o.P=[];o.TO=o.PK=9e9;let d=o.at[0];for(let i=0;i<P.length;i++){const s=o.face?-1:1;o.P.push({t:i*DT,x:d,y:o.at[1],a:0,lean:0,h:0,yaw:o.face?Math.PI:0});d+=s*kv(o.v,i*DT)*DT}});
 if(C.trace){C.tr=[];for(let i=0;i<P.length;i+=3){const p=pose(C,i*DT),r={i};for(const k of['L','R']){const f=p.feet[k];r[k]=f.c[2]<.028&&(!C.foot1||P[i].foot===k)?[f.c[0],f.c[1]]:null}r.e=P[i].edge;C.tr.push(r)}}
 return C}
function feetTrail(g,C,t,Pj,w,all,m){const n=all?1e9:t/DT;for(const k of['L','R'])for(let i=1;i<C.tr.length&&C.tr[i].i<=n;i++){const a=C.tr[i-1],b=C.tr[i];if(!a[k]||!b[k])continue;g.strokeStyle=b.e?C_[b.e]:C_[sw(k,m)];g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...Pj(a[k]));g.lineTo(...Pj(b[k]));g.stroke()}}
const C_=C;
function drawClip(g,W,H,K,t,m0){buildClip(K);const m=!!K.flip||m0&&!!K.mir,M=m?-1:1,p=pose(K,t),A=K.a0+(K.cam||0),X=[Math.cos(A),Math.sin(A),0],D=[-X[1],X[0],0],u=Math.min(H/(K.z||2.5),W/(K.w||1.9)),cx=W*(K.trace?.42:K.phone?.36:.5),cy=H*.84,fo=[p.s.x,p.s.y,0],sc=scene(g,W,H,K,fo,X,D,u,cx,cy,M),{Pj,Z,line,ball}=sc;
 const shadow=q=>{const s=Pj([q[0],q[1],0]);g.fillStyle='rgba(31,42,68,.13)';g.beginPath();g.ellipse(s[0],s[1],.36*u,.1*u,0,0,7);g.fill()};
 if(K.trace)feetTrail(g,K,t,q=>Pj([q[0],q[1],0]),.03*u,false,m);
 for(const o of K.others||[]){const q=pose(o,t);shadow(q.hip);figure(g,q,sc,false,{gray:1,c1:o.c1||'#8f9bb0',c2:o.c2||'#a7b2c4',gear:1})}
 shadow(p.hip);
 if(K.spray){const v=kv(K.v,t);if(t>1.7&&v>.05)for(const k of['L','R'])for(let i=0;i<9;i++){const h=Math.abs(Math.sin(i*7.7+Math.floor(t*14)*3.1))%1,f=p.feet[k];ball('#a9c9da',add(add(f.heel,f.d,.28*h),[0,0,1],.02+.1*h*v),.018+.012*h)}}
 const gear=K.gear?K.gear(t):K.tags||K.others&&K.phone?1:1;figure(g,p,sc,m,{gear});
 if(K.tags){const fs=Math.max(12,Math.min(15,W/28));for(const k of['L','R']){const q=Pj(p.feet[k].c),o=Pj(p.feet[k==='L'?'R':'L'].c),d=Math.abs(q[0]-o[0])<.14*u?(q[1]>=o[1]?1:-1):q[0]>o[0]?1:-1;tag(g,q[0]+d*.24*u,q[1]+(q[1]>o[1]?6:-4),sw(k,m)==='L'?'左':'右',C[sw(k,m)],'center',fs)}}
 if(K.gear){const w=[null,['安全帽',p.head],['手套',p.H.R],['護腕',lerp(p.H.R,p.E.R,.4)],['護膝',p.N.R],['護肘',p.E.R],['長袖長褲',lerp(p.hip,p.N.R,.6)]][gear];if(w){const q=Pj(w[1]),x=q[0]>W/2?Math.min(W-62,q[0]+.62*u):Math.max(62,q[0]-.62*u);g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.moveTo(...q);g.lineTo(x,q[1]-14);g.stroke();tag(g,x,q[1]-14,w[0],C.ink,'center',16)}}
 if(K.phone&&t>K.phone){const s=Math.min(1,(t-K.phone)/.25),x=W-74,y=16;g.save();g.translate(x+30,y+48);g.scale(s,s);g.fillStyle='#b3201a';g.beginPath();g.roundRect(-34,-44,68,88,12);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(-27,-34,54,62,5);g.fill();g.fillStyle='#b3201a';g.textAlign='center';g.textBaseline='middle';{const q=tr('119');g.font='900 '+(LANG==='en'?20:26)+'px '+FONT;g.fillText(q,0,-3)};g.restore()}
 if(K.segs){const s=p.s;tag(g,10,24,FN[sw(s.foot,m)]+DOT+EN[s.edge]+DOT+DN[s.dir],C[s.edge],'left',15,W-26-Math.min(128,W*.3))}
 for(const[a,b,k,s]of K.arr||[])if(t>=a&&t<b){const y=p.s.a,f=k==='s'?[Math.sin(y),-Math.cos(y),-.35]:k==='f'?[Math.cos(y),Math.sin(y),0]:[-Math.cos(y),-Math.sin(y),0],o=add(p.hip,[0,0,1],k==='s'?.25:.32),q=Math.min(1,(t-a)/.3),A=Pj(add(o,f,.25)),B0=Pj(add(o,f,.25+.72*q)),lim=B0[0]>W-16?(W-16-A[0])/(B0[0]-A[0]):B0[0]<16?(A[0]-16)/(A[0]-B0[0]):1,B=lerp(A,B0,Math.max(.3,lim)),n=Math.hypot(B[0]-A[0],B[1]-A[1])||1,d=[(B[0]-A[0])/n,(B[1]-A[1])/n],c=k==='s'?'#1d6b43':'#b3201a';for(const[cc,w]of[['#fff',13],[c,7]]){g.strokeStyle=g.fillStyle=cc;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...A);g.lineTo(...B);g.moveTo(B[0]-d[0]*14-d[1]*12,B[1]-d[1]*14+d[0]*12);g.lineTo(...B);g.lineTo(B[0]-d[0]*14+d[1]*12,B[1]-d[1]*14-d[0]*12);g.stroke()}tag(g,Math.max(60,Math.min(W-60,B[0]+Math.sign(d[0])*12)),k==='s'?Math.min(H-14,B[1]+30):Math.max(54,B[1]-(k==='f'?28:40)),s,c,'center',15)}
 if(K.dr)tag(g,10,24,'示意圖：請跟教練學','#8a4b00','left',14);
 if(K.trace&&!K.nomap){const w=Math.min(128,W*.3),h=w*.95;g.save();g.translate(W-w-8,8);g.beginPath();g.roundRect(0,0,w,h,10);g.fillStyle='#fff';g.fill();g.strokeStyle=C.ink;g.lineWidth=2;g.stroke();g.clip();clipMap(g,w,h,K,t,m);g.restore()}}
/* 右上角：從正上方看冰痕 */
function clipMap(g,W,H,K,t,m){const M=m?-1:1,X=[Math.cos(K.a0),Math.sin(K.a0)],r=q=>[-(-q[0]*X[1]+q[1]*X[0])*M,-(q[0]*X[0]+q[1]*X[1])],pts=[];for(const q of K.tr)for(const k of['L','R'])if(q[k])pts.push(r(q[k]));const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 /* 直線動作：橫向放大，冰痕形狀才看得出來 */
 const ky=(H-26)/(y1-y0),kx=K.k?Math.min(ky,(W-26)/(x1-x0)):Math.min(ky*2.2,(W-30)/(x1-x0)),kk=K.k?kx:ky,Pj=q=>{const v=r(q);return[W/2+(v[0]-(x0+x1)/2)*kx,H/2+(v[1]-(y0+y1)/2)*kk]};g.globalAlpha=.28;feetTrail(g,K,t,Pj,3,true,m);g.globalAlpha=1;feetTrail(g,K,t,Pj,3,false,m);const s=K.P[Math.min(K.P.length-1,Math.round(t/DT))],c=Pj([s.x,s.y]);g.fillStyle=C.ink;g.beginPath();g.arc(c[0],c[1],4.5,0,7);g.fill()}
/* ---- 平面動畫：冰場、綁鞋、冰刀構造 ---- */
const FLAT={
 rink:{T:12,cap:[[0,'先看大家往哪個方向滑，再問初學者在哪一區'],[2.2,'等沒人經過再上冰，跟大家同方向'],[4.8,'眼睛看前面，隨時能停下'],[6.4,'前面有人跌倒：先慢下來，再繞開'],[9.6,'不追逐、不逆向、不邊滑邊用手機']]},
 boot:{T:10,cap:[[0,'腳穿進去，腳跟往後坐到底'],[2.6,'從腳尖往上，把鞋帶一格一格拉緊'],[4.8,'腳踝這一段要比較緊'],[6.8,'鞋帶收好，不要垂著，也不要繞在鞋子外面'],[8.6,'貼腳但不能痛。會痛就鬆開重綁']]},
 blade:{T:10,cap:[[0,'刀頭有鋸齒，叫刀齒。跳躍和旋轉會用到，不是拿來推冰'],[3,'刀底不是平的，中間微微凸出'],[5.4,'切開來看：中間一條凹槽，兩邊各有一條刃'],[7.6,'靠身體內側是內刃，外側是外刃']]}};
function loopPt(q,W,H,i){const L=W-2*i,h=H-2*i,r=h/2,s=L-h,per=2*s+TAU*r;q=((q%1)+1)%1*per;if(q<s)return[i+r+q,H-i,0];q-=s;if(q<Math.PI*r){const a=Math.PI/2-q/r;return[W-i-r+Math.cos(a)*r,H/2+Math.sin(a)*r,a-Math.PI/2]}q-=Math.PI*r;if(q<s)return[W-i-r-q,i,Math.PI];q-=s;const a=-Math.PI/2-q/r;return[i+r+Math.cos(a)*r,H/2+Math.sin(a)*r,a-Math.PI/2]}
function drawRink(g,W,H,t){g.fillStyle='#fff';g.fillRect(0,0,W,H);if(H>W*.85){const h=W*.85;g.save();g.translate(0,(H-h)/2);drawRink(g,W,h,t);g.restore();return}const p=12,R=(H-2*p)/2;g.fillStyle=C.ice;g.strokeStyle=C.ink;g.lineWidth=4;g.beginPath();g.roundRect(p,p,W-2*p,H-2*p,R);g.fill();g.stroke();
 const dot=(x,y,a,c,r)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();g.moveTo(r*2,0);g.lineTo(r*.6,-r*.8);g.lineTo(r*.6,r*.8);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();g.restore()},i=48;
 g.strokeStyle='#b9d0dc';g.lineWidth=3;g.setLineDash([10,10]);g.lineDashOffset=-t*26;g.beginPath();for(let k=0;k<=80;k++){const q=loopPt(k/80,W,H,i);g[k?'lineTo':'moveTo'](q[0],q[1])}g.stroke();g.setLineDash([]);
 for(let k=0;k<4;k++){const q=loopPt(.2+k*.18+t*.05,W,H,i-6+k%2*22);dot(q[0],q[1],q[2],'#a7b2c4',9)}
 /* 我：從下方入口進場，速度慢下來再繞開跌倒的人 */
 const at=[[0,.06],[2.4,.06],[4,.12],[6.4,.3],[7.8,.345],[9.6,.45],[12,.6]],u=kv(at,t),f=loopPt(.41,W,H,i),me=loopPt(u,W,H,i+34*(t>6.4?ss((t-6.8)/1)*(1-ss((t-9.4)/1)):0)),k0=ss((t-2.2)/1.2),s0=loopPt(.06,W,H,i),x=s0[0]+(me[0]-s0[0]),y=t<3.4?H-p-2+(me[1]-(H-p-2))*k0:me[1];
 g.fillStyle='#fff';g.fillRect(s0[0]-22,H-p-5,44,10);g.fillStyle=C.ink;g.font='900 13px '+FONT;g.textAlign='center';g.textBaseline='middle';
 if(t>5.4){g.globalAlpha=Math.min(1,(t-5.4)*3)*(t>10.6?Math.max(0,1-(t-10.6)*2):1);g.save();g.translate(f[0],f[1]);g.rotate(.7);g.fillStyle='#ad2f78';g.beginPath();g.roundRect(-15,-6,30,12,6);g.fill();g.beginPath();g.arc(-19,0,7,0,7);g.fill();g.restore();g.globalAlpha=1}
 dot(x,y,t<3?-Math.PI/2:me[2],C.star,12);g.fillStyle=C.ink;g.fillText(tr('你'),x,y+1);tag(g,W/2,H/2,'大家都往逆時針滑',C.ink,'center',W<420?14:16);if(t>6.4&&t<8)tag(g,Math.min(W-60,x+4),Math.max(24,y-30),'慢下來','#1f7a55')}
function drawBoot(g,W,H,t){g.fillStyle='#fff';g.fillRect(0,0,W,H);const S=Math.min(W/330,H/300);g.save();g.translate(W/2-165*S,H/2-150*S);g.scale(S,S);g.lineJoin=g.lineCap='round';
 const tap=t<2.4?Math.abs(Math.sin(t*4.2))*5*(t>1?1:0):0;g.translate(0,-tap);
 const boot=()=>{g.beginPath();g.moveTo(92,34);g.lineTo(176,34);g.lineTo(184,120);g.quadraticCurveTo(230,150,268,166);g.quadraticCurveTo(292,180,288,214);g.lineTo(82,214);g.quadraticCurveTo(72,190,86,150);g.closePath()};
 boot();g.fillStyle='#eef3f8';g.fill();const d=22*(1-ss((t-.6)/1.6));g.save();boot();g.clip();g.fillStyle=C.skin;g.beginPath();g.moveTo(108+d,0);g.lineTo(164+d,0);g.lineTo(168+d,126);g.quadraticCurveTo(210+d,160,246+d,176);g.quadraticCurveTo(268+d,190,256+d,206);g.lineTo(100+d,206);g.quadraticCurveTo(84+d,186,102+d,156);g.closePath();g.fill();g.restore();g.strokeStyle=C.ink;g.lineWidth=5;boot();g.stroke();
 g.fillStyle=C.ink;g.beginPath();g.moveTo(80,214);g.lineTo(290,214);g.lineTo(288,226);g.lineTo(140,226);g.lineTo(134,244);g.lineTo(86,244);g.closePath();g.fill();g.fillStyle=C.blade;g.beginPath();g.moveTo(66,258);g.lineTo(290,254);g.quadraticCurveTo(306,254,300,272);g.quadraticCurveTo(190,282,66,274);g.closePath();g.fill();g.stroke();g.fillRect(100,244,18,14);g.fillRect(238,226,18,30);
 const n=8,pt=i=>{const q=i/(n-1);return q<.42?[lerp(250,190,q/.42),lerp(160,126,q/.42)]:[lerp(186,172,(q-.42)/.58),lerp(108,42,(q-.42)/.58)]};
 for(let i=0;i<n;i++){const [x,y]=pt(i),k=ss((t-2.6-i*.38)/.4),hot=i>2&&i<6&&t>4.8&&t<6.8,l=lerp(30,17,k),b=lerp(9,0,k);g.strokeStyle=hot?'#d61f5c':C.ink;g.lineWidth=hot?7:5;g.beginPath();const v=i<3.4?[-.45,.9]:[-1,.12];g.moveTo(x,y);g.quadraticCurveTo(x+v[0]*l/2+b,y+v[1]*l/2-b*1.4,x+v[0]*l*1.5,y+v[1]*l*1.5);g.stroke()}
 const h=1-ss((t-7)/.9);g.strokeStyle='#d61f5c';g.lineWidth=5;if(h>.02){g.beginPath();g.moveTo(176,42);g.bezierCurveTo(226,40,214+10*Math.sin(t*3),90*h+40,226+10*Math.sin(t*3),44+120*h);g.stroke()}g.restore();
 const L=(x,y,s,c)=>tag(g,W/2+(x-165)*S,H/2+(y-150)*S,s,c,'center',W<420?14:16);if(t<2.6)L(66,120,'腳跟往後',C.ink);else if(t>4.8&&t<6.8)L(258,104,'這段綁緊','#d61f5c');else if(t>=6.8&&t<8.6)L(250,30,h>.4?'不要垂著':'收好了',h>.4?'#d61f5c':'#1f7a55')}
function drawBlade(g,W,H,t){g.fillStyle='#fff';g.fillRect(0,0,W,H);const fs=W<420?14:16;
 if(t<5.4){const S=Math.min(W/340,H/210),gy=H*.68;g.save();g.translate(W/2-165*S,gy-170*S);g.scale(S,S);g.lineJoin='round';g.strokeStyle=C.ink;g.lineWidth=5;g.fillStyle='#eef3f8';g.beginPath();g.moveTo(60,0);g.lineTo(150,0);g.lineTo(156,20);g.quadraticCurveTo(250,40,268,84);g.lineTo(52,84);g.closePath();g.fill();g.stroke();g.fillStyle=C.blade;g.fillRect(76,86,20,36);g.fillRect(214,86,20,36);g.strokeRect(76,86,20,36);g.strokeRect(214,86,20,36);
  g.beginPath();g.moveTo(34,120);g.lineTo(288,120);g.quadraticCurveTo(306,122,304,136);for(const q of[[296,140],[300,147],[289,148],[290,157],[278,155]])g.lineTo(...q);g.quadraticCurveTo(160,184,34,157);g.closePath();g.fill();g.stroke();
  if(t<3){g.strokeStyle='#d61f5c';g.lineWidth=5;g.beginPath();g.arc(293,146,22+2*Math.sin(t*6),0,7);g.stroke()}else{g.strokeStyle='#d61f5c';g.lineWidth=6;const q=ss((t-3)/1.2);g.beginPath();for(let i=0;i<=30*q;i++){const s=i/30,x=(1-s)**2*278+2*s*(1-s)*160+s*s*34,y=(1-s)**2*155+2*s*(1-s)*184+s*s*157;g[i?'lineTo':'moveTo'](x,y+2)}g.stroke()}g.restore();
  g.strokeStyle='#9fc0d0';g.lineWidth=3;g.beginPath();g.moveTo(0,gy+4);g.lineTo(W,gy+4);g.stroke();tag(g,t<3?W/2+(W<420?100:128)*S:W/2,gy+34,t<3?'刀齒':'中間微微凸出，兩頭翹起','#d61f5c','center',fs)}
 else{const S=Math.min(W/300,H/260),cx=W/2,y=H*.16;g.save();g.translate(cx,y);g.scale(S,S);g.fillStyle=C.blade;g.strokeStyle=C.ink;g.lineWidth=5;g.beginPath();g.moveTo(-48,0);g.lineTo(48,0);g.lineTo(48,130);g.quadraticCurveTo(0,80,-48,130);g.closePath();g.fill();g.stroke();if(t>7.6){g.fillStyle=C.O;g.beginPath();g.arc(-48,129,11,0,7);g.fill();g.fillStyle=C.I;g.beginPath();g.arc(48,129,11,0,7);g.fill()}g.restore();
  const by=y+130*S;g.strokeStyle='#9fc0d0';g.lineWidth=3;g.beginPath();g.moveTo(0,by);g.lineTo(W,by);g.stroke();if(t<7.6){tag(g,cx,by+26,'凹槽','#d61f5c','center',fs)}else{tag(g,cx-48*S-20,by+28,'外刃',C.O,'center',fs);tag(g,cx+48*S+20,by+28,'內刃',C.I,'center',fs);tag(g,cx,H-20,'左腳，從後面看',C.ink,'center',fs)}}}
FLAT.rink.draw=drawRink;FLAT.boot.draw=drawBoot;FLAT.blade.draw=drawBlade;
if(typeof module!=='undefined')module.exports={CLIPS,buildClip,FLAT};
