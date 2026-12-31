"""遊戲站共用的外框（Zoe 2026-12-29 上線時加）：圖示、AdSense、GA4、Clarity、og 圖、品牌列、聯盟、分享、下一款、回主頁、廣告、頁尾。
Alison 的 build.py 產生頁面本體，最後呼叫 wrap() 套上這層。規範：core.md、games.md §2。
聯盟連結是 Travelpayouts 後台 Games 專案產的 Klook 固定連結；不寫價格與優惠。"""
import html, re

GAME_ID = 'figure_skating'
NAME = {'zh': '花式滑冰圖鑑', 'en': 'Figure Skating, Animated', 'ja': 'フィギュアスケート図鑑'}
PAGE_TITLE = {'skate': 'games|遊戲|花式滑冰圖鑑|滑冰新手圖解', 'jumps': 'games|遊戲|花式滑冰圖鑑|六種跳躍'}
OG = {'skate': 'og-figure-skating', 'jumps': 'og-figure-skating-jumps'}
K = 'https://klook.tpk.ro/'
RINK = {
    'zh': ('新北土城運動中心：冰刀滑冰體驗', '在台灣的室內冰場試試看。方案內容以 Klook 頁面為準。', '看體驗', K + '4UDsgdxD'),
    'en': ('The Rink at Rockefeller Center, New York', 'A classic outdoor rink in Midtown Manhattan. Check Klook for what the ticket includes.', 'See the rink', K + 'S1vs5Qq6'),
    'ja': ('ニューヨーク・ロックフェラーセンターのスケートリンク', 'マンハッタンの真ん中にある屋外リンク。チケットの内容は Klook のページで確認してください。', 'リンクを見る', K + 'P4zV3DgZ'),
}
AFF_H = {
    'skate': {'zh': '想上冰試試？', 'en': 'Ready to try the ice?', 'ja': '実際に滑ってみるなら'},
    'jumps': {'zh': '看完比賽，想自己上冰試試？', 'en': 'Want to try skating yourself?', 'ja': '観戦のあと、自分でも滑ってみたくなったら'},
}
AFF_P = {
    'skate': {'zh': '第一次上冰，先照這頁學跌倒，也問現場人員初學者在哪一區。想真的學會，請找教練上課。',
              'en': 'On your first time on the ice, learn to fall first and ask the staff where beginners skate. To really learn, take lessons from a coach.',
              'ja': '初めて氷に乗るときは、まずこのページの転び方から。初心者が滑る場所をスタッフに聞いておきましょう。きちんと上達したいなら、コーチのレッスンを受けてください。'},
    'jumps': {'zh': '一般滑行就很好玩。跳躍要跟教練學，請不要看動畫自己試。',
              'en': 'Just gliding around is fun. Learn jumps from a coach, never by copying an animation.',
              'ja': '滑るだけでも楽しいですよ。ジャンプはコーチに習ってください。アニメを見てまねしないでください。'},
}
NOTE = {
    'zh': '這是聯盟連結：你透過連結購買，我會得到一點回饋，你付的價格不會變貴。不是廠商邀稿，廠商也沒有審過內容。',
    'en': 'This is an affiliate link. If you book through it, I get a small commission and you pay the same price. Not sponsored, and Klook didn’t review this page.',
    'ja': 'アフィリエイトリンクです。リンクから予約すると私に紹介料が入りますが、お支払い額は変わりません。依頼を受けた記事ではなく、Klook の確認も受けていません。',
}
T = {
    'zh': dict(sub='・小遊戲', ad='廣告', hub='探索更多互動遊戲 →', foot_hub='← 更多小遊戲', foot_main='回到部落格', newtab='開新分頁',
               legal='本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a>',
               share=[('threads', '分享到 Threads'), ('line', '傳到 LINE'), ('copy_link', '複製連結')], copied='已複製', fail='複製失敗',
               fb='你是教練或會滑冰嗎？幫我看看對不對', fbp='請告訴我是哪個動作、哪裡怪，我確認後會更新這頁。', fbl='寫信到 newsletters@knittinghiyori.com', fbs='花式滑冰圖鑑回饋'),
    'en': dict(sub=' · Games', ad='Advertisement', hub='Explore more games →', foot_hub='← More games', foot_main='Main site', newtab='opens in a new tab',
               legal='This site uses cookies for analytics (Google Analytics) and ads (Google AdSense). Some links are affiliate links. <a href="https://knittinghiyori.com/privacy-policy/">Privacy</a>',
               share=[('x', 'Post on X'), ('copy_link', 'Copy link')], copied='Copied', fail='Couldn’t copy',
               fb='Do you coach or skate? Tell me what’s wrong', fbp='Tell me which move looks off and why. I’ll check it and update the page.', fbl='Email newsletters@knittinghiyori.com', fbs='Figure skating page feedback'),
    'ja': dict(sub='・ミニゲーム', ad='広告', hub='ほかのミニゲームを見る →', foot_hub='← ほかのミニゲーム', foot_main='メインサイト', newtab='新しいタブで開きます',
               legal='当サイトはアクセス解析（Google Analytics）と広告配信（Google AdSense）のためにCookieを使用しています。一部のリンクはアフィリエイトリンクです。<a href="https://knittinghiyori.com/privacy-policy/">プライバシーポリシー</a>',
               share=[('x', 'Xでシェア'), ('copy_link', 'リンクをコピー')], copied='コピーしました', fail='コピーできませんでした',
               fb='コーチの方、滑れる方へ：間違いを教えてください', fbp='どの動きがどうおかしいか教えてください。確認してページを直します。', fbl='newsletters@knittinghiyori.com にメール', fbs='フィギュアスケート図鑑へのご意見'),
}
LANG_ATTR = {'zh': 'zh-Hant', 'en': 'en', 'ja': 'ja'}
SUFFIX = {'zh': '', 'en': '-en', 'ja': '-ja'}

HEAD = '''<meta name="spec-version" content="core-v1.15/games-v1.11.16">
<link rel="icon" href="/icons/favicon.ico?v=2" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=2">
<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png?v=2">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png?v=2">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2">
<!-- Google AdSense（只有手動廣告，不跑 Auto ads，不會有插頁式廣告） -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" crossorigin="anonymous"></script>
<script>/* 所有連結（含之後由程式產生的）加 vignette 標記，避免點連結跳插頁廣告 */(function(){function tag(r){r.querySelectorAll('a[href]').forEach(function(a){a.setAttribute('data-google-vignette','false')})}document.addEventListener('DOMContentLoaded',function(){tag(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){if(n.matches('a[href]'))n.setAttribute('data-google-vignette','false');tag(n)}})})}).observe(document.body,{childList:true,subtree:true})})})();</script>
<style>
.kh-ad{display:block;width:100%;max-width:728px;margin:48px auto;padding:0 16px;text-align:center;clear:both;box-sizing:border-box}
.kh-ad--game{margin-top:150px}
.kh-ad__label{display:block;font-size:12px;letter-spacing:.08em;opacity:.6;margin-bottom:6px;line-height:1.4}
.kh-ad ins[data-ad-status="unfilled"]{display:none!important}
.kh-legal{display:block;max-width:640px;font-size:12px;line-height:1.8;opacity:.7;text-align:center;margin:16px auto 24px;padding:0 16px;box-sizing:border-box}
.kh-legal a{color:inherit;text-decoration:underline;text-underline-offset:3px}
/* 編織日和品牌列（所有遊戲頁共用寫法）；max-width 對齊本體寬度；語言切換放同一列右側 */
.kh-brand-row{display:flex;align-items:center;justify-content:space-between;gap:12px;box-sizing:border-box;padding:4px 0 8px;border-bottom:1px solid #e7e8ed;max-width:760px;margin:0 auto}
.kh-brand{display:inline-flex;align-items:center;gap:10px;min-height:44px;color:#16161a;text-decoration:none;font-size:14.4px;font-weight:700;letter-spacing:.04em;line-height:1.2;white-space:nowrap}
.kh-brand img{width:40px;height:40px;border-radius:8px;flex:none}
.kh-brand:hover{text-decoration:underline;text-underline-offset:4px}
.kh-brand-row .langs{padding-top:0}
@media(max-width:400px){.kh-brand-sub{display:none}.kh-brand-row .langs a{padding:0 6px}}
.aff,.fb{max-width:760px;margin:28px auto 0}
.aff h2,.fb h2{font-size:22px;margin:0 0 6px}
.aff ul{list-style:none;padding:0;margin:10px 0 0}.aff li{margin:0;padding:14px 16px;border:2px solid #0b5cad;border-radius:14px;background:#fff;display:flex;flex-direction:column}
.aff li b{font-weight:900;line-height:1.45}.aff li span{margin:4px 0 10px;font-size:15px}
.aff li a,.fs-share button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:0 16px;border:2px solid #1f2a44;border-radius:12px;background:#fff;color:#1f2a44;font-weight:700;text-decoration:none;align-self:flex-start}
.aff small{display:block;margin-top:10px;font-size:13px;line-height:1.6;color:#4d5a75}
.fs-share{max-width:760px;margin:24px auto 0;display:flex;flex-wrap:wrap;gap:8px}
.kh-hubbtn{text-align:center;margin:32px 16px}.kh-hubbtn a{display:inline-block;background:#d61f5c;color:#fff;font-weight:700;text-decoration:none;border-radius:14px;padding:14px 26px}
.page-foot{max-width:760px;margin:28px auto 0;font-size:13px;color:#4d5a75;border-top:1px solid #d3dde8;padding-top:12px}
[data-hy-next]{max-width:760px;margin-left:auto;margin-right:auto}
header>p.mini{background:#fff3cc;border:2px solid #1f2a44;border-radius:12px;padding:10px 14px;color:#1f2a44;font-size:16px}
</style>
<meta name="theme-color" content="#1f2a44">
<script>(function(c,l,a,r,i,t,y){if(!/(^|\\.)knittinghiyori\\.com$/.test(location.hostname))return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","zwkk7wkdvq");</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>
  window.HY_GAME_ID = '@GID@';
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('set', { content_group: 'game', game_id: '@GID@', page_lang: '@PL@', page_title: '@PT@' });
  gtag('config', 'G-ZQZHTYTRMQ');
</script>
'''


def wrap(out, lang, kind, url, title, desc):
    t = T[lang]
    og = f'https://games.knittinghiyori.com/assets/{OG[kind]}{SUFFIX[lang]}.jpg'
    head = HEAD.replace('@GID@', GAME_ID).replace('@PL@', LANG_ATTR[lang]).replace('@PT@', PAGE_TITLE[kind])
    head += (f'<meta property="og:image" content="{og}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
             f'<meta property="og:image:alt" content="編織日和 Knitting Hiyori：{html.escape(title, quote=True)}">\n'
             f'<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="{og}">\n')
    assert out.count('</head>') == 1
    out = out.replace('</head>', head + '</head>')
    # JSON-LD 加 og 圖
    out = out.replace('"isAccessibleForFree": true', f'"isAccessibleForFree": true, "image": "{og}"', 1)
    # 品牌列：把 Alison 的語言切換包進同一列
    brand = (f'<div class="kh-brand-row"><a class="kh-brand" href="https://games.knittinghiyori.com/" data-cta="brand_hub" data-cta-type="game">'
             f'<img src="/icons/logo-knitting-120.webp" width="40" height="40" alt="">編織日和<span class="kh-brand-sub">{t["sub"]}</span></a>')
    i = out.index('<header><nav class="langs"')
    j = out.index('</nav>', i) + len('</nav>')
    out = out[:i] + '<header>' + brand + out[i + len('<header>'):j] + '</div>' + out[j:]
    # 頁尾：回饋、聯盟、分享、下一款、回主頁、廣告、cookie、footer
    nm, d, b, u = RINK[lang]
    aff = (f'<section class="aff"><h2>{AFF_H[kind][lang]}</h2><p>{AFF_P[kind][lang]}</p><ul><li><b>{nm}</b><span>{d}</span>'
           f'<a href="{u}" target="_blank" rel="sponsored nofollow noopener" data-cta="below_guide" data-cta-type="klook" aria-label="{b}：{nm}（Klook，{t["newtab"]}）">{b}（Klook）→</a></li></ul>'
           f'<small>{NOTE[lang]}</small></section>')
    from urllib.parse import quote
    fb = (f'<section class="fb"><h2>{t["fb"]}</h2><p>{t["fbp"]}</p><p><a href="mailto:newsletters@knittinghiyori.com?subject={quote(t["fbs"])}" '
          f'data-cta="feedback_email" data-cta-type="other">{t["fbl"]}</a></p></section>')
    share = '<div class="fs-share">' + ''.join(f'<button type="button" data-share="{m}">{s}</button>' for m, s in t['share']) + '</div>'
    # 介紹文（主站部落格，2026-12-31 上線；英文版還沒有）
    ART = {'zh': ('https://knittinghiyori.com/figure-skating-how-to-watch/', '看比賽小抄：2027 四大洲、世錦賽賽程和計分怎麼看'),
           'ja': ('https://knittinghiyori.com/figure-skating-how-to-watch-ja/', '観戦ガイド2027：世界選手権・四大陸の日程と採点の見方')}
    art = (f'<p class="more"><a href="{ART[lang][0]}" data-cta="about_article" data-cta-type="article">{ART[lang][1]} →</a></p>' if lang in ART else '')
    bottom = (art + fb + aff + share + '\n<section data-hy-next hidden></section>\n'
              f'<!-- 回遊戲主頁（GA4 cta_click：about_hub／game） -->\n<p class="kh-hubbtn"><a href="https://games.knittinghiyori.com/" data-cta="about_hub" data-cta-type="game">{t["hub"]}</a></p>\n'
              f'<div class="kh-ad kh-ad--game" aria-label="{t["ad"]}">\n  <span class="kh-ad__label">{t["ad"]}</span>\n'
              '  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="5316670118" data-ad-format="auto" data-full-width-responsive="true"></ins>\n'
              '  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>\n</div>\n'
              f'<p class="kh-legal">{t["legal"]}</p>\n'
              f'<footer class="page-foot"><a href="/" style="color:inherit" data-cta="footer_hub" data-cta-type="game">{t["foot_hub"]}</a>｜© 編織日和 Knitting Hiyori｜'
              f'<a href="https://knittinghiyori.com/" style="color:inherit" data-cta="footer_main" data-cta-type="article">{t["foot_main"]}</a></footer>\n')
    assert out.count('</main>') == 1
    out = out.replace('</main>', '</main>\n' + bottom)
    share_url = url + '?ref=share'
    js = ('<script>/* GA4：cta_click、share（遊戲站共用事件，game_id＝%s） */(function(){var L=%r;'
          'function ev(n,p){if(window.gtag)gtag("event",n,Object.assign({game_id:%r,page_lang:L,content_group:"game"},p))}'
          'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-cta]");if(a)ev("cta_click",{cta_id:a.dataset.cta,cta_type:a.dataset.ctaType||"other",link_url:(a.href||"").split("?")[0]})},true);'
          'var u=%r,w=%r,A=String.fromCharCode(38);'
          'document.querySelectorAll("[data-share]").forEach(function(b){b.onclick=async function(){var m=b.dataset.share,q=encodeURIComponent;'
          'if(m==="copy_link"){var o=b.textContent;try{await navigator.clipboard.writeText(w+" "+u);b.textContent=%r}catch(e){b.textContent=%r}setTimeout(function(){b.textContent=o},1600)}'
          'else open(m==="line"?"https://social-plugins.line.me/lineit/share?url="+q(u)+A+"text="+q(w):m==="x"?"https://x.com/intent/post?text="+q(w)+A+"url="+q(u):"https://www.threads.net/intent/post?text="+q(w+" "+u),"_blank","noopener");'
          'ev("share",{method:m,content_type:"article"})}})})();</script>\n'
          '<script src="/lib/hy-fav.js" defer></script>\n<script src="/lib/hy-next.js" defer></script>\n') % (
        GAME_ID, LANG_ATTR[lang], GAME_ID, share_url, re.sub('<.*?>', '', title), t['copied'], t['fail'])
    assert out.count('</body>') == 1
    out = out.replace('</body>', js + '</body>')
    return out
