/* 基礎動作核對：腿不能拉長、身體和手不能穿過冰面、腳不能瞬間跳、轉三和摩合克步的刃和腳要對 */
const vm=require('vm'),fs=require('fs'),x={console,Math,process};vm.createContext(x);vm.runInContext((fs.readFileSync(__dirname+'/skate.js','utf8')+fs.readFileSync(__dirname+'/clips.js','utf8')).replace(/if\(typeof module.*\n?/g,'')+`
let bad=0;const L=q=>Math.hypot(...q);for(const n in CLIPS){const K=buildClip(CLIPS[n]);let mx=0,lo=9,ar=0,j=0,pr,w='';for(let t=0;t<=K.T-.03;t+=.03){const p=pose(K,t);for(const k of['L','R']){mx=Math.max(mx,L(sub(p.J[k],p.feet[k].ank)));ar=Math.max(ar,L(sub(p.S[k],p.H[k])));for(const[b,q]of[['toe',p.feet[k].toe],['heel',p.feet[k].heel],['手',p.H[k]],['膝',p.N[k]],['肘',p.E[k]]])if(q[2]<lo){lo=q[2];w=b+t.toFixed(1)}if(pr)j=Math.max(j,L(sub(p.feet[k].c,pr.feet[k].c)))}if(p.hip[2]<.11||p.head[2]<.12||p.sh[2]<.1){lo=Math.min(lo,-1);w='身體'+t.toFixed(1)}pr=p}
 const e=[];if(mx>.87)e.push('腿 '+mx.toFixed(2));if(ar>.6)e.push('手臂 '+ar.toFixed(2));if(lo<-.07)e.push('穿冰 '+lo.toFixed(2)+w);if(j>.3)e.push('跳動 '+j.toFixed(2));if(K.cap[K.cap.length-1][0]>=K.T)e.push('字幕');
 if(K.segs)for(const g of K.segs)if(curveSign(g[0],g[1],g[2])!==Math.sign(K.k))e.push('刃和弧線不合');
 if(e.length)bad++;console.log(n,e.length?'錯：'+e.join('、'):'可以')}
if(CLIPS.three.segs[0][0]!==CLIPS.three.segs[1][0]||CLIPS.three.segs[0][1]===CLIPS.three.segs[1][1]){bad++;console.log('轉三要同腳換刃')}if(CLIPS.mohawk.segs[0][0]===CLIPS.mohawk.segs[1][0]){bad++;console.log('摩合克要換腳')}
console.log('錯誤',bad)`,x);
