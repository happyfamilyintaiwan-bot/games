/* 用模擬的手抖檢查路線、完成判定和計分方向。跑：node non-dominant-hand/_build/test.js */
const {route,tracer,result}=require('../trace.js');
let bad=0;const ok=(n,c,x)=>{console.log((c?'過　':'沒過 ')+n+(x===undefined?'':'　'+x));if(!c)bad++};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function sim(flip,amp,sec,seed,o={}){const R=route(flip),T=tracer(R),r=rnd(seed),n=Math.round(sec*60);let nx=0,ny=0;T.start(R[0],0);
  for(let k=1;k<=n*1.3&&!T.done;k++){nx=nx*.9+(r()-.5)*amp;ny=ny*.9+(r()-.5)*amp;const q=Math.min(R.length-1,Math.round(k/n*(R.length-1)));
    if(o.lift&&k===n>>1){T.lift();T.start(R[T.i],k*16.7)}let p=[R[q][0]+nx,R[q][1]+ny];if(o.out&&k>n/2&&k<n/2+10)p=[p[0]+70,p[1]+70];T.move(p,k*16.7)}
  return Object.assign({done:T.done},result(T))}
const avg=a=>{let t=0;for(let s=1;s<=20;s++)t+=sim(false,a,14,s*7919).total;return t/20};
ok('左右相反的路線同分',sim(false,0,10,1).total===sim(true,0,10,1).total);
const A=[0,2,5,10].map(avg);ok('越抖分數越低',A.every((x,i)=>!i||x<A[i-1]),A.map(x=>x.toFixed(1)).join(' > '));
ok('越慢分數越低',sim(false,2,35,4).total<sim(false,2,12,4).total);
ok('中間放開能接著描完',sim(false,2,12,4,{lift:1}).done);
ok('跑太遠會記一次',sim(false,2,12,4,{out:1}).outs===1);
let un=0;for(let s=1;s<=300;s++)if(!sim(s%2===0,[2,5,10,14][s%4],10,s*7919).done)un++;ok('300 次都描得完',un===0,'沒描完 '+un);
const T=tracer(route(false));ok('不能從別的地方開始',!T.start([300,100],0));T.start(route(false)[0],0);T.move(route(false).at(-1),50);ok('不能直接跳到終點',!T.done);
process.exit(bad?1:0);
