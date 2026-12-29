/* 產生 6 張 og 圖（1200×630）：左上品牌列（正式 logo＋編織日和・小遊戲），標題、副標、網址；右邊放頁面裡的跳躍動畫截圖。
   需要本機伺服器開在 games repo 根目錄：python3 -m http.server 8765，再執行：
   NODE_PATH=<有 playwright-core 的 node_modules> node og.js */
const {chromium}=require('playwright-core'),path=require('path');
const OUT=path.join(__dirname,'..','..','assets');
const B='http://localhost:8765';
const P=[
 ['skate','zh','og-figure-skating','滑冰新手圖解','先學怎麼跌倒，再學怎麼滑','編織日和・小遊戲','games.knittinghiyori.com/figure-skating','','#m-stance'],
 ['jumps','zh','og-figure-skating-jumps','看懂六種跳躍','Axel、Lutz、Flip⋯三個問題分出來','編織日和・小遊戲','games.knittinghiyori.com/figure-skating/jumps','jumps/','#lutz'],
 ['skate','en','og-figure-skating-en','Learn to Skate, Animated','Learn to fall first, then glide','編織日和 · Games','games.knittinghiyori.com/figure-skating/en','en/','#m-stance'],
 ['jumps','en','og-figure-skating-jumps-en','Tell the 6 Jumps Apart','Axel, Lutz, Flip… in three questions','編織日和 · Games','games.knittinghiyori.com/figure-skating/en/jumps','en/jumps/','#lutz'],
 ['skate','ja','og-figure-skating-ja','スケート初心者の図解','まず転び方、それから滑り方','編織日和・ミニゲーム','games.knittinghiyori.com/figure-skating/ja','ja/','#m-stance'],
 ['jumps','ja','og-figure-skating-jumps-ja','6種類のジャンプを見分ける','アクセル、ルッツ、フリップ…3つの質問で','編織日和・ミニゲーム','games.knittinghiyori.com/figure-skating/ja/jumps','ja/jumps/','#lutz'],
];
(async()=>{
 const br=await chromium.launch();
 for(const [k,l,file,h,sub,brand,url,p,sel] of P){
  const pg=await br.newPage({viewport:{width:760,height:900},deviceScaleFactor:1});
  await pg.goto(B+'/figure-skating/'+p,{waitUntil:'networkidle'}).catch(()=>{});
  const cv=await pg.$(sel+' canvas');await cv.scrollIntoViewIfNeeded();await pg.waitForTimeout(2600);
  const shot=(await cv.screenshot()).toString('base64');await pg.close();
  const fam=l==='ja'?"'Hiragino Sans','Noto Sans JP'":l==='en'?"'Helvetica Neue',Arial":"'PingFang TC','Noto Sans TC'";
  const card=await br.newPage({viewport:{width:1200,height:630}});
  await card.goto(B+'/figure-skating/');
  await card.setContent(`<html><body style="margin:0;width:1200px;height:630px;background:#f3f8fb;font-family:${fam},sans-serif;color:#1f2a44;position:relative;overflow:hidden">
   <img src="data:image/png;base64,${shot}" style="position:absolute;right:40px;top:168px;width:560px;height:auto;border-radius:24px;box-shadow:0 0 0 2px #d3dde8">
   <div style="position:absolute;left:60px;top:50px;display:flex;align-items:center;gap:16px;font-weight:700;font-size:28px"><img src="${B}/icons/logo-knitting-240.webp" style="width:60px;height:60px;border-radius:12px">${brand}</div>
   <div style="position:absolute;left:60px;top:190px;width:540px"><div style="font-size:${l==='en'?58:64}px;font-weight:900;line-height:1.15">${h}</div>
   <div style="font-size:30px;font-weight:700;margin-top:24px;line-height:1.4;color:#d61f5c">${sub}</div></div>
   <div style="position:absolute;left:60px;bottom:48px;font-size:22px;color:#4d5a75">${url}</div></body></html>`,{waitUntil:'networkidle'});
  await card.screenshot({path:path.join(OUT,file+'.jpg'),type:'jpeg',quality:90});await card.close();console.log('ok',file);
 }
 await br.close();
})();
