/* 雪具推薦（蝦皮聯盟，只放中文頁）。連結都集中在 GEAR；頁面放 <section data-gear="頁面代碼"> 就會出現。
   不寫價格與優惠。順序：單價高的在前；基本功頁把防摔褲提前，因為和內容最合。 */
(function(){
  var S='https://s.shopee.tw/';
  var GEAR={
    snb900:{t:'女款三合一滑雪外套 SNB900',d:'保暖、防水，接縫全壓膠。',l:[['看外套',S+'4B2XBop4KW']]},
    boots:{t:'女款雪地健行靴 NH500',d:'到雪場、在雪地走路時穿。滑雪時要換單板雪靴，初學者可以跟雪板一起租，真的喜歡再購入。',l:[['看健行靴',S+'5Av4NOsY8X']]},
    snb100:{t:'成人款單板滑雪外套 100',d:'單板用，男女都能穿，尺寸 S 到 2XL。',l:[['看外套',S+'9ARD92I1kR']]},
    men:{t:'男款滑雪底層衣褲 BL500',d:'穿在最裡面的無縫內搭，上衣和長褲分開買。',l:[['看上衣',S+'7fcPM3LHRn'],['看長褲',S+'A00K8RRuss']]},
    pads:{t:'單雙板滑雪防摔褲 DSH100',d:'穿在滑雪褲裡，摔倒時多一層緩衝。',l:[['看防摔褲',S+'4B2XBmUZ6V']]},
    women:{t:'女款滑雪底層衣褲 BL500',d:'穿在最裡面的保暖內搭，上衣和長褲分開買。',l:[['看上衣',S+'5frKyQQmxu'],['看長褲',S+'qm5DZnfsq']]},
    socks:{t:'羊毛保暖高筒襪 NH500（2 雙入）',d:'雪地走路、健行時保暖，不是滑雪專用襪。',l:[['看襪子',S+'2BHSnqwBZm']]}
  };
  var PAGES={
    game:{cta:'below_game',h:'去雪場前，先看看雪具',k:['snb900','boots','snb100','socks']},
    basics:{cta:'below_guide',h:'練基本功，先準備這些',k:['pads','snb900','snb100','women']},
    butter:{cta:'below_guide',h:'練平花，可以準備這些',k:['snb900','snb100','men','pads']}
  };
  var css='.gear{max-width:760px;box-sizing:border-box;margin:28px auto;color:#10303f;font-size:16px;line-height:1.6}'
    +'.gear h2{margin:0 0 4px;font-size:22px;line-height:1.4}.gear>p{margin:0 0 12px}'
    +'.gear ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}'
    +'.gear li{margin:0;padding:14px 16px;border:2px solid #d6e2e8;border-radius:14px;background:#fff;display:flex;flex-direction:column}'
    +'.gear li b{font-weight:900;line-height:1.45}.gear li span{flex:1;margin:4px 0 10px;font-size:15px}'
    +'.gear li div{display:flex;flex-wrap:wrap;gap:8px}'
    +'.gear a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 16px;border:2px solid #10303f;border-radius:12px;background:#fff;color:#10303f;font-weight:700;text-decoration:none}'
    +'.gear a:hover{background:#eaf4f8}.gear a:focus-visible{outline:3px solid #f4581c;outline-offset:2px}'
    +'.gear small{display:block;margin-top:10px;font-size:13px;line-height:1.6;color:#46606c}';
  document.querySelectorAll('[data-gear]').forEach(function(box){
    var p=PAGES[box.getAttribute('data-gear')];
    if(!p)return;
    if(!document.getElementById('gear-css')){var st=document.createElement('style');st.id='gear-css';st.textContent=css;document.head.appendChild(st)}
    box.className='gear';
    box.innerHTML='<h2>'+p.h+'</h2><p>都是迪卡儂在蝦皮官方店的商品。</p><ul>'+p.k.map(function(k){
      var g=GEAR[k];
      return '<li><b>'+g.t+'</b><span>'+g.d+'</span><div>'+g.l.map(function(x){
        return '<a href="'+x[1]+'" target="_blank" rel="sponsored nofollow noopener" data-cta="'+p.cta+'" data-cta-type="shopee" aria-label="'+x[0]+'：'+g.t+'（蝦皮，開新分頁）">'+x[0]+'（蝦皮）→</a>'}).join('')+'</div></li>'}).join('')
      +'</ul><small>這是聯盟連結：你透過連結購買，我會得到一點回饋，你付的價格不會變貴。不是廠商邀稿，廠商也沒有審過內容。商品介紹依蝦皮頁面整理，尺寸、規格和價格以蝦皮為準。</small>';
    box.hidden=false;
  });
})();
