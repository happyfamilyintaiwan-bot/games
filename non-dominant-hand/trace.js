/* 線在散步：路線、描線判定、計分。不碰畫面，測試：node non-dominant-hand/_build/test.js */
var LineTrace=(function(){
const BX=20,BY=62,BW=305,BH=296,STEP=2,NEAR=30,OFF=36;
/* 一筆畫的貓：L＝直線、C＝曲線 */
const CAT=[[205,330],['L',100,330],['C',82,330,82,312,98,308],['C',108,270,104,240,100,214],['C',70,206,52,180,56,150],['L',58,92],['L',92,118],['C',106,113,124,113,138,118],['L',172,92],['L',174,150],['C',177,178,164,198,150,208],['C',205,226,236,272,230,320],['C',262,338,300,318,290,280],['C',284,256,262,258,264,278]];
const BODY=12; /* 走完第幾段時身體剛好圍起來 */
function route(flip){
  let raw=[CAT[0]],ends=[0];
  for(const c of CAT.slice(1)){const a=raw[raw.length-1];
    for(let k=1;k<=60;k++){const t=k/60,u=1-t;
      raw.push(c[0]==='L'?[a[0]+(c[1]-a[0])*t,a[1]+(c[2]-a[1])*t]:[0,1].map(q=>u*u*u*a[q]+3*u*u*t*c[1+q]+3*u*t*t*c[3+q]+t*t*t*c[5+q]))}
    ends.push(raw.length-1)}
  const len=[0];for(let i=1;i<raw.length;i++)len.push(len[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const L=len[len.length-1],n=Math.round(L/STEP),out=[];
  for(let k=0,j=0;k<=n;k++){const s=L*k/n;while(j<raw.length-2&&len[j+1]<s)j++;
    const t=(s-len[j])/((len[j+1]-len[j])||1),x=raw[j][0]+(raw[j+1][0]-raw[j][0])*t,y=raw[j][1]+(raw[j+1][1]-raw[j][1])*t;
    out.push([flip?2*BX+BW-x:x,y])}
  out.body=Math.round(len[ends[BODY-1]]/L*n);return out}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segDist(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],q=x*x+y*y,t=q?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/q)):0;return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)}
function tracer(R){
  const T={R,i:0,dev:[],worst:0,outs:0,off:false,down:false,strokes:[],done:false};
  let prev=null;
  T.start=(p,t)=>{if(T.done||dist(p,R[T.i])>NEAR)return false;T.down=true;prev=null;T.strokes.push([]);T.move(p,t);return true};
  T.move=(p,t)=>{if(!T.down||T.done)return;
    let b=T.i,d=1e9;
    for(let k=Math.max(0,T.i-4);k<=Math.min(R.length-1,T.i+NEAR);k++){const e=dist(p,R[k]);if(e<d){d=e;b=k}}
    T.strokes[T.strokes.length-1].push([p[0],p[1],t,Math.max(b,T.i)]);
    if(d>OFF){if(!T.off)T.outs++;T.off=true;T.worst=Math.max(T.worst,Math.min(d,OFF));prev=p;return}
    T.off=false;
    if(b>T.i){for(let k=T.i+1;k<=b;k++){T.dev[k]=Math.max(T.worst,segDist(R[k],prev||p,p))}T.worst=0;T.i=b}
    else T.worst=Math.max(T.worst,d);
    prev=p;
    if(T.i>=R.length-5||(T.i>=R.length-22&&dist(p,R[R.length-1])<16)){T.done=true;T.down=false}};
  T.lift=()=>{T.down=false;T.off=false;prev=null};
  return T}
/* 頓挫：手的速度忽快忽慢幾次 */
function jerks(st){
  if(st.length<3)return 1;
  const h=[];for(const p of st){const q=h[h.length-1];if(q&&p[2]-q[2]>50)h.push([q[0],q[1],p[2]-16]);h.push(p)}
  const t0=h[0][2],n=Math.floor((h[h.length-1][2]-t0)/10);if(n<10)return 1;
  const P=[];for(let k=0,j=0;k<=n;k++){const t=t0+k*10;while(j<h.length-2&&h[j+1][2]<t)j++;const f=Math.max(0,Math.min(1,(t-h[j][2])/((h[j+1][2]-h[j][2])||1)));P.push([h[j][0]+(h[j+1][0]-h[j][0])*f,h[j][1]+(h[j+1][1]-h[j][1])*f])}
  const G=[];for(let g=-15;g<=15;g++)G.push(Math.exp(-g*g/50));
  const Q=P.map((_,k)=>{let x=0,y=0,w=0;for(let g=-15;g<=15;g++){const p=P[k+g];if(p){const c=G[g+15];x+=p[0]*c;y+=p[1]*c;w+=c}}return[x/w,y/w]});
  const v=[];for(let k=1;k<Q.length;k++)v.push(dist(Q[k],Q[k-1]));
  const gap=.15*v.reduce((a,b)=>a+b,0)/v.length;
  let up=true,hi=0,lo=1e9,c=0;
  for(const s of v){if(up){hi=Math.max(hi,s);if(s<hi-gap){c++;up=false;lo=s}}else{lo=Math.min(lo,s);if(s>lo+gap){up=true;hi=s}}}
  return c+(up?1:0)}
const clamp=x=>Math.max(0,Math.min(100,x));
function result(T){
  let sum=0,n=0;for(let k=1;k<=T.i;k++)if(T.dev[k]!=null){sum+=T.dev[k];n++}
  const d=sum/(n||1),j=T.strokes.reduce((a,s)=>a+jerks(s),0),f=T.strokes[0][0],l=T.strokes[T.strokes.length-1],sec=(l[l.length-1][2]-f[2])/1000;
  const acc=clamp(100-(d-1.5)*7-T.outs*5),smo=clamp(100-(j-15)*.85),spd=clamp(100-(sec-8)*100/52);
  return{acc:Math.round(acc),smo:Math.round(smo),spd:Math.round(spd),total:Math.round(acc*.5+smo*.3+spd*.2),d:+d.toFixed(1),j,sec:+sec.toFixed(1),outs:T.outs}}
return{route,tracer,result,jerks,dist,BX,BY,BW,BH}})();
if(typeof module!=="undefined")module.exports=LineTrace;
