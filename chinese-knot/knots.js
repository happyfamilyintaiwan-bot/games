/* 每個結的資料。改路線或上下順序後，一定要跑 node chinese-knot/_build/test.js。
   strands 順序＝打結的順序；overs 對應 cord.js 的交叉次序，1＝壓（從上面過）、0＝挑（從下面過）。
   steps.gates＝這一步結束時已經過了幾個交叉。來源：承薪 diy-5 直編圖、chineseknotting.org/coin/howto2 */
(function(root){
 const b=[[0,-3.75],[-.36,-3.58],[-.62,-2.7],[-.78,-1.3],[-.62,-.1],[0,.95],[1,1.3],[1.85,.65],[1.8,-.5],[1,-1.12],[.05,-.8],[-.68,.15],[-1.2,1.4],[-1.6,3]];
 const a=b.map(p=>[-p[0],p[1]]);
 /* 拉緊：中間縮小，線尾跟著往上收 */
 const tight=s=>s.map(([x,y],i)=>i<3?[x*(i===2?.62:.8),-3.75+(y+3.75)*(i===2?.93:1)]:i>s.length-3?[x*(i===s.length-1?.72:.66),i===s.length-1?3:y*.68-.62]:[x*.64,y*.64-.62]);
 const KNOTS={coin:{name:'雙錢結',w:.23,strands:[b,a],tight:[tight(b),tight(a)],letters:['b','a'],
  overs:[0,1,1,0,1,0,1,0],
  steps:[{gates:1,cap:'b 線繞一個圈，線尾從自己下面穿過去'},{gates:3,cap:'換 a 線，壓在圈的上面往下走'},{gates:4,cap:'a 線往左，從 b 線尾下面穿過去'},{gates:8,cap:'a 線繞回來，斜斜穿過去：壓、挑、壓、挑'}],
  pull:'兩邊一起慢慢拉，左右調成一樣大'}};
 /* 基本功小動畫：move＝會動的那條線（strands 的第幾段） */
 const BASICS=[{id:'over',name:'壓',cap:'從別條線的上面過',move:1,strands:[[[-1.7,.15],[0,0],[1.7,.15]],[[-.5,-1.3],[-.15,-.5],[.15,.5],[.5,1.3]]],overs:[1]},
  {id:'under',name:'挑',cap:'從別條線的下面過',move:1,strands:[[[-1.7,.15],[0,0],[1.7,.15]],[[-.5,-1.3],[-.15,-.5],[.15,.5],[.5,1.3]]],overs:[0]},
  {id:'loop',name:'繞圈',cap:'轉一圈，線尾從自己下面穿過去',move:0,strands:[[[-.75,-1.35],[-.62,-.4],[0,.6],[.75,.75],[1.05,.1],[.6,-.45],[-.1,-.2],[-.75,.5],[-1.1,1.35]]],overs:[0]}];
 if(typeof module!=='undefined')module.exports={KNOTS,BASICS};else{root.KNOTS=KNOTS;root.BASICS=BASICS}
})(typeof window==='undefined'?globalThis:window);
