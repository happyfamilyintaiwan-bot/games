/* 聯盟推薦：Klook 行程（中英日）＋迪卡儂雪具（蝦皮，只放中文頁）。連結都集中在 TRIP、GEAR；頁面放 <section data-gear="頁面代碼"> 就會出現。
   語言看 <html lang>。不寫價格與優惠。Klook 連結是 Travelpayouts 後台 Games 專案產的固定連結（SubID＝snow_<頁>_<語言>）。
   順序：Klook 行程在最前面，雪具照單價高的在前；基本功頁把防摔褲提前，因為和內容最合。 */
(function(){
  var S='https://s.shopee.tw/',K='https://klook.tpk.ro/';
  var TRIP={
    tour:{
      zh:{t:'東京出發：富士山 Yeti 滑雪場一日遊',d:'從東京、新宿坐巴士來回。有含雪具租借的方案，也有只坐車的方案，訂之前看清楚選哪一種。',b:'看行程',u:K+'C1xZnlpY'},
      en:{t:'Day trip from Tokyo: Fujiyama Snow Resort Yeti',d:'Round-trip bus from Tokyo or Shinjuku. Some packages include gear rental, others are the bus only, so check which one you pick.',b:'See the tour',u:K+'N5jsDrs9'},
      ja:{t:'東京発：富士山スノーリゾートYeti 日帰りツアー',d:'東京・新宿から往復バス。レンタル付きのプランと、バスだけのプランがあります。予約の前にプランの内容を確認してください。',b:'ツアーを見る',u:K+'XSuUvW94'}
    },
    lesson:{
      zh:{t:'北海道札幌手稻：中文教練滑雪一日課',d:'單板、雙板都能選，含接駁巴士、雪具和中文教練。第一次上雪場，有教練在旁邊比較安心。',b:'看課程',u:K+'RngE6zpu'},
      en:{t:'Ski or snowboard lesson in Yuzawa, Niigata',d:'Lessons in English or Chinese at the Yuzawa ski resorts, an easy trip from Tokyo. Pick snowboard when you book. A first day on snow goes better with an instructor.',b:'See the lesson',u:K+'sauLzE64'},
      ja:{t:'GALA湯沢：スキー・スノーボードレッスン（日本語）',d:'東京から新幹線で行けるGALA湯沢で、日本語のレッスン。初めての雪山は、インストラクターと一緒だと安心です。',b:'レッスンを見る',u:K+'nichDPfW'}
    },
    teine:{
      zh:{t:'札幌手稻滑雪場：全包一日遊',d:'札幌出發，交通和雪具可以一起訂。會基本轉彎之後，找一段平緩的坡練平花。方案內容以 Klook 頁面為準。',b:'看行程',u:K+'BHCIbJkw'},
      en:{t:'Sapporo Teine Ski Resort: all-inclusive day tour',d:'From Sapporo, with transport and gear in one booking. Once you can link turns, find a gentle slope to practice butters. Check Klook for what each package includes.',b:'See the tour',u:K+'wRdvFlSY'},
      ja:{t:'札幌手稲スキー場：オールインワン日帰りツアー',d:'札幌発、交通とレンタルをまとめて予約できます。ターンができるようになったら、ゆるい斜面でグラトリの練習を。プランの内容は Klook のページで確認してください。',b:'ツアーを見る',u:K+'wG1v5vX1'}
    }
  };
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
    game:{cta:'below_game',trip:'tour',k:['snb900','boots','snb100','socks'],
      h:{zh:'想真的去滑雪？行程和雪具',en:'Want to ride real snow?',ja:'本物の雪で滑ってみたいなら'}},
    basics:{cta:'below_guide',trip:'lesson',k:['pads','snb900','snb100','women'],
      h:{zh:'練基本功：找教練上課，準備雪具',en:'Learn the basics with an instructor',ja:'基本はレッスンで習うのが近道'}},
    butter:{cta:'below_guide',trip:'teine',k:['snb900','snb100','men','pads'],
      h:{zh:'練平花：去雪場，準備雪具',en:'Take it to the mountain',ja:'雪山でグラトリを練習するなら'}}
  };
  var TX={
    zh:{sub:'行程在 Klook，雪具是迪卡儂在蝦皮官方店的商品。',k:'Klook',s:'蝦皮',tab:'開新分頁',
      note:'這是聯盟連結：你透過連結購買，我會得到一點回饋，你付的價格不會變貴。不是廠商邀稿，廠商也沒有審過內容。行程、商品的內容、尺寸和價格以 Klook、蝦皮頁面為準。'},
    en:{sub:'',k:'Klook',tab:'opens in a new tab',
      note:'This is an affiliate link. If you book through it, I get a small commission and you pay the same price. Not sponsored, and Klook didn’t review this page. Check Klook for current details and prices.'},
    ja:{sub:'',k:'Klook',tab:'新しいタブで開きます',
      note:'アフィリエイトリンクです。リンクから予約すると私に紹介料が入りますが、お支払い額は変わりません。依頼を受けた記事ではなく、Klook の確認も受けていません。内容と料金は Klook のページでご確認ください。'}
  };
  var lang=(document.documentElement.lang||'zh').slice(0,2);if(!TX[lang])lang='zh';
  var x=TX[lang];
  var css='.gear{max-width:760px;box-sizing:border-box;margin:28px auto;color:#10303f;font-size:16px;line-height:1.6}'
    +'.gear h2{margin:0 0 4px;font-size:22px;line-height:1.4}.gear>p{margin:0 0 12px}'
    +'.gear ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}'
    +'.gear li{margin:0;padding:14px 16px;border:2px solid #d6e2e8;border-radius:14px;background:#fff;display:flex;flex-direction:column}'
    +'.gear li.trip{border-color:#1d6c93}'
    +'.gear li b{font-weight:900;line-height:1.45}.gear li span{flex:1;margin:4px 0 10px;font-size:15px}'
    +'.gear li div{display:flex;flex-wrap:wrap;gap:8px}'
    +'.gear a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:0 16px;border:2px solid #10303f;border-radius:12px;background:#fff;color:#10303f;font-weight:700;text-decoration:none}'
    +'.gear a:hover{background:#eaf4f8}.gear a:focus-visible{outline:3px solid #f4581c;outline-offset:2px}'
    +'.gear small{display:block;margin-top:10px;font-size:13px;line-height:1.6;color:#46606c}';
  function link(label,url,title,cta,type,plat){
    return '<a href="'+url+'" target="_blank" rel="sponsored nofollow noopener" data-cta="'+cta+'" data-cta-type="'+type+'" data-google-vignette="false" aria-label="'+label+'：'+title+'（'+plat+'，'+x.tab+'）">'+label+'（'+plat+'）→</a>';
  }
  document.querySelectorAll('[data-gear]').forEach(function(box){
    var p=PAGES[box.getAttribute('data-gear')];
    if(!p)return;
    var tr=TRIP[p.trip]&&TRIP[p.trip][lang];
    var items=(tr?['<li class="trip"><b>'+tr.t+'</b><span>'+tr.d+'</span><div>'+link(tr.b,tr.u,tr.t,p.cta,'klook',x.k)+'</div></li>']:[])
      .concat(lang==='zh'?p.k.map(function(k){var g=GEAR[k];
        return '<li><b>'+g.t+'</b><span>'+g.d+'</span><div>'+g.l.map(function(l){return link(l[0],l[1],g.t,p.cta,'shopee',x.s)}).join('')+'</div></li>'}):[]);
    if(!items.length)return;
    if(!document.getElementById('gear-css')){var st=document.createElement('style');st.id='gear-css';st.textContent=css;document.head.appendChild(st)}
    box.className='gear';
    box.innerHTML='<h2>'+p.h[lang]+'</h2>'+(x.sub?'<p>'+x.sub+'</p>':'')+'<ul>'+items.join('')+'</ul><small>'+x.note+'</small>';
    box.hidden=false;
  });
})();
