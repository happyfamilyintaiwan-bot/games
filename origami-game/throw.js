/* 丟飛機：縱向滑翔模型（升力、阻力、重力）。單位公尺、秒、弧度。不是真實測量，只是讓手感像真的。 */
(function(root){
const G=9.8,RHO=1.225,S=.017,MASS=.003,AR=.86,AL=.163;
const CLA=Math.PI*AR/(1+Math.sqrt(1+(AR/2)**2)),CL=CLA*AL,CD=.02+CL*CL/(Math.PI*.9*AR);
function start(v,ang,h){return{x:0,h,v,a:ang,t:0,top:h,turn:0}}
function step(s,dt){const q=.5*RHO*s.v*s.v*S/MASS,dv=-q*CD-G*Math.sin(s.a),da=(q*CL-G*Math.cos(s.a))/Math.max(.6,s.v);
  s.v=Math.max(.35,s.v+dv*dt);s.a+=da*dt;s.turn=Math.max(s.turn,s.a);s.x+=s.v*Math.cos(s.a)*dt;s.h+=s.v*Math.sin(s.a)*dt;s.top=Math.max(s.top,s.h);s.t+=dt;return s.h>.04&&s.t<25}
function fly(v,ang,h=1.6){const s=start(v,ang,h);while(step(s,.004));return s}
/* 手指滑的速度（像素／秒）換成丟的力道 */
const power=p=>Math.max(2,Math.min(10,p/220));
const api={start,step,fly,power,HAND:1.6};root.PaperThrow=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
