/* 5 個技法的資料：線依序穿哪顆珠子、從哪一邊進。動畫和「換你穿」對答案用同一份。改完要跑 node beading/_build/test.js
   座標：x 往右、y 往下，一顆珠子大約 1。layout＝珠子 id → [x, y, 孔的方向（度）]；side 0＝順著方向進、1＝反方向進。
   act：pass 穿珠（gate＝要玩家決定）、move 珠子移動（拉緊）、choose 二選一、off 拿掉珠子、cut 剪線、hold 停一下。
   來源見頁尾。小花照 Lima Beads 的 6 顆花瓣寫法，雙線交叉照 All About 的 8 字編 */
(function(root){
 const PINK='petal',CORE='core',G='#7fa87a',CREAM='#f1e4c8',BLUEB='#8fb4cf',STOP='#5b5f73';
 const T={};
 /* 1 單線穿珠：止珠穿兩次，方向相同 */
 {const L=(i)=>[-.95+i*.92,0,0];
 T.string={name:'單線穿珠',intro:'先放一顆止珠擋住線尾，後面的珠子就不會掉。',view:{cx:.15,cy:.25,w:6.7,h:4.3},
  beads:{s:{c:STOP},b1:{c:'#e58fa0'},b2:{c:CREAM},b3:{c:'#e58fa0'},b4:{c:CREAM},b5:{c:'#e58fa0'}},
  threads:{a:{c:'blue',name:'線',start:[-3.25,0]}},layout:{s:[-2.1,0,0]},
  acts:[
   {pass:['a','s',0],d:1.5,step:'線尾留約 15 公分，穿一顆不同顏色的止珠'},
   {pass:['a','s',0],off:.14,via:[[.85,-.2],[.75,-.95],[0,-1.2],[-.8,-.95],[-.95,-.2]],d:2.6,step:'線繞回來，從同一邊再穿一次止珠',gate:{q:'線要再穿一次止珠。從哪一邊進去？',free:'下一步，線要穿哪裡？',side:'從右邊回頭穿，一拉線就跑出來，卡不住。要繞回左邊再進去。',bead:'先把止珠固定好，再穿別的珠子。'}},
   {tight:.72,d:1,cap:'拉緊，止珠就卡住了'},
   {to:{b1:L(0)},pass:['a','b1',0],d:1,cap:'開始穿珠子：粉紅、米白，輪流穿'},
   {to:{b2:L(1)},pass:['a','b2',0],d:1,cap:'開始穿珠子：粉紅、米白，輪流穿'},
   {show:{b3:[-.6,1.6,0],b4:[.7,1.6,0]},to:{b3:L(2)},pass:['a','b3',0],d:1.5,step:'照順序穿珠子：粉紅、米白、粉紅、米白',gate:{kind:'bead',from:['b3','b4'],q:'粉紅、米白，下一顆是哪一顆？',bead:'剛剛穿的是米白，接下來換粉紅。'}},
   {show:{b5:[-.6,1.6,0]},to:{b4:L(3)},pass:['a','b4',0],d:1.5,cap:'粉紅的後面換米白',gate:{kind:'bead',from:['b4','b5'],q:'再下一顆呢？',bead:'剛剛穿的是粉紅，接下來換米白。'}},
   {to:{b5:L(4)},pass:['a','b5',0],d:1,cap:'最後一顆粉紅'},
   {drop:'s',d:1.6,step:'要收尾時，捏住線，把止珠拿掉',gate:{kind:'bead',from:['s','b1','b2','b3','b4','b5'],q:'穿好了，要收尾。先拿掉哪一顆？',bead:'這顆是作品的一部分。要拿掉的是擋線用的止珠。'}},
   {d:1.4,cap:'止珠可以留著，下次再用'}],
  done:'止珠只負責擋線，不會留在作品上'}}
 /* 2 雙線交叉：每一格兩條線從同一顆珠子的兩邊進去 */
 const S=.74,Y=k=>-1.48*k;
 const cell=k=>({['l'+k]:[-S,Y(k)+S,-90],['r'+k]:[S,Y(k)+S,-90],['c'+k]:[0,Y(k),0]});
 {const acts=[],beads={c0:{c:CREAM}};
 for(let k=1;k<=3;k++){beads['l'+k]=beads['r'+k]={c:BLUEB};beads['c'+k]={c:k===3?CREAM:'#e58fa0'};if(k<3)beads['c'+k]={c:CREAM};
  /* 每交叉一次，兩條線就左右對調 */
  const odd=k%2===1,L=odd?'a':'b',R=odd?'b':'a',nL=odd?'藍線':'橘線',nR=odd?'橘線':'藍線',loose={['l'+k]:[-S-.12,Y(k)+S-.12,-90],['r'+k]:[S+.12,Y(k)+S-.12,-90]};
  acts.push({show:{['l'+k]:loose['l'+k]},pass:[L,'l'+k,0],end:[0,-.5],d:1,step:k===1?'左右兩條線，各穿一顆珠子':0,cap:'左右兩條線，各穿一顆珠子'},{show:{['r'+k]:loose['r'+k]},pass:[R,'r'+k,0],end:[0,-.5],d:1,cap:'左右兩條線，各穿一顆珠子'});
  acts.push({show:{['c'+k]:[0,Y(k)-.4,0]},pass:[L,'c'+k,0],tilt:.1,end:[.3,-.55],d:1.4,step:k===1?'拿一顆新珠子，左邊的線從左邊進去':0,cap:nL+'在左邊，就從左邊進去',gate:k>1&&{q:'拿一顆新珠子。'+nL+'要從哪一邊進去？',free:nL+'下一步穿哪裡？',side:nL+'在左邊，繞去右邊會拉歪。從左邊進去。',bead:'要穿的是最上面那顆新珠子。'}});
  acts.push({pass:[R,'c'+k,1],tilt:.1,end:[-.3,-.55],d:1.6,step:k===1?'右邊的線從右邊進去，兩條線在珠子裡交叉':0,cap:nR+'從右邊進去，在珠子裡交叉',gate:{q:nL+'已經穿好了。'+nR+'要從哪一邊進去？',free:nR+'下一步穿哪裡？',side:'兩條線走同一邊了，圈合不起來。'+nR+'要從對面進去。',bead:'要和'+nL+'穿同一顆珠子，才會交叉。'}});
  acts.push({to:cell(k),d:1.1,step:k===1?'兩條線一起拉緊，一格就完成了':0,cap:k===3?'兩條線一起拉緊，三格都完成了':'兩條線一起拉緊。這時兩條線左右對調了'})}
 acts.push({d:1.4,step:'重複同樣的動作，一格一格往上接',cap:'一格一格往上接，就是戒指和手鍊的底'});
 T.cross={name:'雙線交叉',intro:'兩條線從同一顆珠子的兩邊進去，在裡面交叉。',view:{cx:0,cy:-2.65,w:4.4,h:6.9},beads,label:true,
  threads:{a:{c:'blue',name:'藍線',init:[['c0',1,1]],end:[-.15,-.5]},b:{c:'orange',name:'橘線',init:[['c0',0,1]],end:[.15,-.5]}},layout:{c0:[0,0,0]},acts,done:'每一格都在新珠子裡交叉一次'}}
 /* 3 六瓣小花：圍圈穿第 1 顆（同方向）→ 花蕊 → 第 4 顆（反方向） */
 {const ring=(p,x,r)=>Object.fromEntries([0,1,2,3,4,5].map(i=>{const a=(210+60*i)*Math.PI/180;return[p+(i+1),[x+r*Math.cos(a),r*Math.sin(a),210+60*i+90]]}));
 const beads={v1:{c:G},v2:{c:G},v3:{c:G},v4:{c:G}},acts=[{to:{v1:[-2.45,0,0],v2:[-1.55,0,0]},pass:['a','v1',0],more:[['v2',0]],d:1.2,cap:'先穿兩顆綠色的珠子當花莖'}];
 ['p','q'].forEach((p,n)=>{const X=n*3.1,x0=X+.3;for(let i=1;i<7;i++)beads[p+i]={c:PINK,n:i};beads[p+'0']={c:CORE};const z=(x)=>({[p+'0']:[x,0,60]}),first=!n,st=(s)=>first?s:0;
  acts.push({show:ring(p,x0,1.34),pass:['a',p+'1',0],more:[2,3,4,5,6].map(i=>[p+i,0]),end:[-.6,.3],d:3,step:st('穿 6 顆花瓣'),cap:first?'穿 6 顆花瓣':'第二朵小花，也是先穿 6 顆花瓣',cam:n?2.75:0});
  acts.push({pass:['a',p+'1',0],off:.12,end:[-.1,-.75],d:1.6,step:st('再穿一次第 1 顆花瓣，方向和剛才一樣，圍成一圈'),cap:'再穿一次第 1 顆花瓣，方向和剛才一樣',gate:{q:'要圍成一圈。線要再穿哪一顆花瓣？從哪一邊？',free:'6 顆都穿好了，下一步？',side:'花瓣選對了，方向反了。照剛才穿的方向再走一次。',bead:'這樣圍不成一整圈。找最早穿的第 1 顆。'}});
  acts.push({to:ring(p,X+.1,1.1),d:1,cap:'拉緊，圍成一圈'});
  acts.push({show:z(X+.1),pass:['a',p+'0',0],end:[.42,.73],d:1.5,step:st('穿一顆花蕊，放在圈的中間'),cap:'穿一顆花蕊，放在圈的中間'});
  acts.push({pass:['a',p+'4',1],off:.12,end:[.75,.05],d:1.8,step:st('從對面穿第 4 顆花瓣，方向和原本相反'),cap:'從對面穿第 4 顆花瓣，方向和原本相反',gate:{q:'要固定花蕊。線要穿哪一顆花瓣？從哪一邊？',free:'花蕊放好了，下一步？',side:'花瓣選對了。線在第 4、5 顆中間，從靠近它的那一邊進去。',bead:'線要從右邊出去，才能接下一朵。數一數，找第 4 顆花瓣。',beads:{[p+'5']:'差一點。穿第 5 顆，線會往左下跑，接不到下一朵。'}}});
  acts.push({to:{...ring(p,X,1),...z(X)},d:1.1,step:st('拉緊，花蕊就固定在中間'),cap:n?'拉緊，第二朵也完成了':'拉緊，花蕊就固定在中間'});
  acts.push({show:{['v'+(3+n)]:[X+1.55,0,0]},pass:['a','v'+(3+n),0],d:1,cap:n?'再接一顆，就能一直串下去':'穿一顆綠色的珠子，接下一朵'})});
 acts.push({cam:1.55,zoom:1.5,d:1.8,cap:'兩朵小花接在一起了'});
 T.flower={name:'六瓣小花',intro:'先圍成一圈，再放花蕊，最後從對面固定。',view:{cx:-.2,cy:0,w:5.2,h:4.3},beads,colors:true,threads:{a:{c:'blue',name:'線',start:[-3.6,0]}},layout:{},acts,done:'小花可以一朵一朵接下去'}}
 /* 4 外科結：第一次繞兩圈（5 個交叉），第二次反方向繞一圈（3 個交叉） */
 T.knot={name:'打結收尾',intro:'彈力線手鍊用外科結：第一次繞兩圈，第二次繞一圈。',view:{cx:0,cy:.15,w:4.9,h:4.6},knot:true,
  acts:[
   {k:'cross',d:1.2,step:'線先拉幾下，再把兩端拉到中間交疊。孔最大的珠子放在旁邊',cap:'兩端拉到中間。右邊那顆孔比較大，等一下要藏結'},
   {k:'one',d:3,step:'兩端互相繞兩圈',cap:'第一次，互相繞兩圈',gate:{kind:'choose',q:'第一次要繞幾圈？',opts:['繞一圈','繞兩圈'],ok:1,fx:'loose',why:'只繞一圈，換手時很容易鬆開。先繞兩圈。'}},
   {k:'pull1',d:1.2,step:'往兩邊拉，讓結貼近珠子',cap:'往兩邊拉，讓結貼近珠子'},
   {k:'two',d:2.4,step:'反方向再繞一圈',cap:'第二次，反方向再繞一圈'},
   {k:'pull2',d:1.3,step:'兩端拉緊',cap:'兩端拉緊，外科結完成'},
   {k:'glue',d:1.3,step:'結上點一小滴乾了還有彈性的飾品膠',cap:'點一小滴飾品膠'},
   {k:'hide',d:1.8,step:'趁膠還沒乾，把結拉進孔最大的珠子',cap:'趁膠還沒乾，把結拉進孔比較大的珠子',gate:{kind:'choose',q:'結要藏到哪一顆珠子裡？',opts:['左邊，孔比較小','右邊，孔比較大'],ok:1,fx:'shake',why:'孔太小，結塞不進去。穿珠時就要把孔最大的放旁邊。'}},
   {k:'cut',d:1.4,step:'等膠乾了，再剪掉線頭',cap:'等膠乾了，再剪掉線頭',gate:{kind:'choose',q:'結藏好了。線頭什麼時候剪？',opts:['現在就剪','等膠乾再剪'],ok:1,fx:'shake',why:'膠還沒乾就剪，結可能會鬆。先等膠乾。'}},
   {k:'end',d:1.4,cap:'看不到結，手鍊就完成了'}],
  done:'結藏在珠子裡，從外面看不到'};
 /* 5 藏線：沿著原本的線路往回穿，中途換方向 */
 {const beads={c0:{c:CREAM}},layout={c0:[0,0,0]};for(let k=1;k<=3;k++){beads['l'+k]=beads['r'+k]={c:BLUEB};beads['c'+k]={c:CREAM};Object.assign(layout,cell(k))}
 const old=(first)=>[['c0',first?1:0,1],...[1,2,3].flatMap(k=>{const left=(k%2===1)===first;return[[(left?'l':'r')+k,0],['c'+k,left?0:1]]})];
 const out='這樣線會跨在珠子外面。從線頭旁邊的那個孔進去。',far='那顆離線頭太遠。找線頭旁邊、原本就有線的那一顆。';
 T.weave={name:'藏線',intro:'線頭沿著原本的線路穿回去，中途換方向，再剪掉。',view:{cx:0,cy:-2.3,w:4.4,h:6.1},beads,layout,
  threads:{o1:{c:'old',init:old(true),end:[.02,0],still:true},a:{c:'blue',name:'線頭',init:[['c3',0,1]],end:[.55,-.35]},o2:{c:'old',init:old(false),end:[-.02,0],still:true}},
  acts:[
   {d:1,step:'編完了，線尾留 15 到 20 公分',cap:'編完了，藍色是多出來的線尾'},
   {pass:['a','r3',1],off:.12,end:[-.1,.45],d:1.6,step:'往回穿：先穿旁邊那顆珠子',cap:'沿著原本的線路，往回穿旁邊那顆',gate:{q:'線頭在右上角。先穿哪一顆？從哪一邊進去？',free:'線頭要往回穿哪裡？',side:out,bead:far}},
   {pass:['a','c2',1],off:.14,end:[-.5,.15],d:1.6,step:'再穿下面橫的那顆',cap:'再穿下面橫的那顆',gate:{q:'接著穿下面橫的那顆。從哪一邊進去？',free:'再來呢？',side:out,bead:far}},
   {d:1.4,cap:'只穿兩顆還不夠，再換方向穿幾顆',gate:{kind:'choose',q:'輕輕拉，線還會動。可以剪了嗎？',opts:['可以剪了','再穿幾顆'],ok:1,fx:'slip',why:'現在剪，線頭會滑出來。再換方向多穿幾顆。'}},
   {pass:['a','l2',1],off:.12,end:[.1,.45],d:1.6,step:'往左下轉，繼續穿',cap:'往左下轉，繼續穿',gate:{q:'往下走。穿哪一顆？從哪一邊進去？',free:'再來呢？',side:out,bead:far}},
   {pass:['a','c1',0],off:.14,end:[.5,-.15],d:1.6,step:'換方向，往右穿',cap:'換方向，往右穿',gate:{q:'換方向往右走。穿哪一顆？從哪一邊進去？',free:'再來呢？',side:out,bead:far}},
   {pass:['a','r2',0],off:.12,end:[.25,-.45],d:1.6,step:'再往上穿一顆，輕拉確認不會動',cap:'再往上穿一顆，輕拉確認不會動',gate:{q:'最後往上走。穿哪一顆？從哪一邊進去？',free:'最後一顆呢？',side:out,bead:far}},
   {cut:'a',d:1.5,step:'貼著珠子，把線頭剪掉',cap:'貼著珠子，把線頭剪掉'},
   {d:1.4,cap:'線頭藏在珠子裡，看不到了'}],
  done:'線轉過彎，就不容易滑出來'}}
 const api={TECHS:T,ORDER:['string','cross','flower','knot','weave']};
 if(typeof module!=='undefined')module.exports=api;else Object.assign(root,api);
})(typeof window==='undefined'?globalThis:window);
