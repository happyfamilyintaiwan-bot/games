#!/usr/bin/env python3
"""產生 dream/index.html、dream/common/index.html、dream/assets/content.js。
改完內容重跑：python3 dream/_build/build.py"""
import html, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
sys.dont_write_bytecode = True
from grilles import GRILLES, grille
from scenes import scene

V = 2          # 改了 app.css、app.js 或題目就加 1
TRIAL = True   # 試玩版：noindex。上線時改 False，其他上線步驟看 README
B = pathlib.Path(__file__).resolve().parent
ROOT, REPO = B.parent, B.parent.parent
BASE = 'https://games.knittinghiyori.com'
D = json.loads((B / 'dreams.json').read_text('utf8'))
SRC = json.loads((B / 'sources.json').read_text('utf8'))
KIND = {'old': '傳統說法', 'sci': '研究發現'}
e = html.escape

for d in D:
    assert len(d['frag']) == 3 and len(d['cards']) == 4, d['id']
    assert {c['k'] for c in d['cards']} == {'old', 'sci', 'me'}, d['id']
    for c in d['cards']:
        assert c['k'] == 'me' or c.get('s'), '缺出處：' + c['t']
        assert all(s in SRC for s in c.get('s', [])), c['t']


def dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


content = [{**d, 'svg': scene(d['id']), 'gr': grille(d['id']), 'gn': GRILLES[d['id']][0]} for d in D]
(ROOT / 'assets/content.js').write_text('/* 由 dream/_build/build.py 產生，不要直接改 */\nwindow.DREAMS=' + dump(content) + ';\nwindow.DREAM_SRC=' + dump(SRC) + ';\n', 'utf8')

# 追蹤碼跟 _template 同一份，只換遊戲代號和容器
tpl = (REPO / '_template/index.html').read_text('utf8')
GA = re.search(r'/\* ===== 編織日和遊戲.*?/\* ===== /GA4[^\n]*', tpl, re.S)[0]
GA, n1 = re.subn(r"(HY_GAME_ID\s*=\s*)'[^']*'", r"\1'dream'", GA, count=1)
GA, n2 = re.subn(r"(HY_GAME_ROOT\s*=\s*)'[^']*'", r"\1'#app'", GA, count=1)
assert n1 == n2 == 1 and '&' not in GA


def page(path, title, desc, ptitle, ogalt, ld, body, scripts):
    url = BASE + path
    out = f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">{'<meta name="robots" content="noindex">' if TRIAL else ''}
<link rel="canonical" href="{url}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="編織日和 Knitting Hiyori">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{BASE}/assets/og-dream.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(ogalt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fffefa">
<link rel="icon" href="/icons/favicon.ico?v=2" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=2">
<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png?v=2">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png?v=2">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&amp;display=swap">
<link rel="stylesheet" href="/dream/assets/app.css?v={V}">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>
window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}
gtag('js',new Date());
gtag('set',{{content_group:'game',game_id:'dream',page_lang:'zh-Hant',page_title:'{ptitle}'}});
gtag('config','G-ZQZHTYTRMQ');
</script>
<script type="application/ld+json">{dump({"@context": "https://schema.org", "@graph": ld})}</script>
<meta name="spec-version" content="core-v1.14/games-v1.11.5">
</head>
<body>
<!-- 由 dream/_build/build.py 產生，不要直接改 -->
{body}
<footer class="band"><div class="in"><p>內容用來認識夢和整理想法，不預測未來，也不是心理或醫療診斷。</p><p>插圖由編織日和自己畫。古書原文取自維基文庫，標示為公有領域；白話是我們自己寫的。</p><p class="kh-legal">這一頁不放廣告，只用 Google Analytics 計算使用次數。你寫的夢只留在這台裝置，不會傳給我們。<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p></div></footer>
<div id="toast" role="status" aria-live="polite"></div>
<script>
{GA}
</script>
{scripts}<script src="/lib/hy-fav.js" defer></script>
<script src="/lib/hy-next.js" defer></script>
</body>
</html>
'''
    return out.replace('<a ', '<a data-google-vignette="false" ')


def brand(href, text):
    return f'<header class="kh-brand-row"><a class="kh-brand" href="{BASE}/" data-cta="brand_hub" data-cta-type="game"><img src="/icons/logo-knitting-120.webp" width="40" height="40" alt=""><span>編織日和<span class="kh-brand-sub">・小遊戲</span></span></a><a class="bk" href="{href}">{text}</a></header>'


def crumbs(*x):
    x = (('編織日和小遊戲', '/'),) + x
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + u} for i, (n, u) in enumerate(x)]}


def link(s):
    return '、'.join(f'<a href="{e(SRC[k][1])}" rel="noopener" data-cta="source_link" data-cta-type="other">{e(SRC[k][0])}</a>' for k in s)


ORG = {"@type": "Organization", "name": "編織日和 Knitting Hiyori", "url": "https://knittinghiyori.com/"}
FAQ_SRC = [('watt',), ('dunhuang', 'zg'), ('review',), (), ()]
FAQ = [
    ('夢真的能預測未來嗎？', '目前沒有可靠的證據。有研究發現，應驗的夢比較容易被記住，沒應驗的很快就忘了，所以會覺得夢很準。'),
    ('《周公解夢》是周公寫的嗎？', '不是，是後人借用周公的名字。目前找到最早的完整本是敦煌的《新集周公解夢書》，推測抄寫於唐代，和現在網路上流傳的版本差很多。'),
    ('夢和白天的事有關係嗎？', '有。研究發現，白天在意的人、擔心的事和強烈的情緒，比較容易出現在夢裡。不過沒辦法倒過來，用一個夢準確猜出現實發生了什麼。'),
    ('一直做惡夢怎麼辦？', '偶爾做惡夢很常見。如果常常出現，讓你不敢睡、驚醒後睡不著，或白天很累，可以找睡眠門診或身心科聊聊。'),
    ('我寫的夢，別人看得到嗎？', '我們看不到。夢只存在這台裝置的瀏覽器，不會傳出去；不過和你共用這台裝置的人可能會看到。清除瀏覽資料，或太久沒打開這個網頁，夢都可能不見，重要的請先備份。'),
]
HUB = f'<p><a class="btn alt" href="{BASE}/" data-cta="about_hub" data-cta-type="game">探索更多互動遊戲 →</a></p>'
MORE = '<div class="share-row" role="group" aria-label="分享"><button type="button" class="btn alt" data-share="native">分享</button><button type="button" class="btn alt" data-share="line">LINE</button><button type="button" class="btn alt" data-share="copy_link">複製連結</button></div><section data-hy-next hidden></section>'

desc = '免費的解夢小遊戲：擦開起霧的窗，看見蛇、掉牙齒、被追、地震等八種常見的夢，再分清楚哪句是古書寫的、哪句有人研究過、哪句是自己的聯想。也能記下自己的夢，不用註冊。'
body = brand('/dream/common/', '八種常見的夢') + '''
<nav id="nav" aria-label="解夢日和選單"><button data-go="home" aria-current="page">窗邊</button><button data-go="write">記夢</button><button data-go="book">夢帖</button></nav>
<main id="app" tabindex="-1"><section class="wall band"><div class="in stack"><h1>解夢日和</h1><p>天剛亮，窗戶還起著霧。選一扇擦開，看看是什麼夢。</p><noscript><p>這個小遊戲要開啟 JavaScript 才能玩。你也可以直接看<a href="/dream/common/">八種常見的夢</a>。</p></noscript></div></section></main>
<div id="about"><section class="band"><div class="in stack"><h2>先分清楚，這句話是誰說的</h2><p>同一個夢，上網查常常查到相反的答案，因為古書、研究和個人想法全混在一起。這裡陪你一句一句分開，再回頭想自己的夢。</p>
<ul><li><b>窗邊</b>：擦開霧，找到夢裡的三樣東西，再分四句話。一扇大約兩分鐘。</li><li><b>記夢</b>：趁還記得，寫下夢和醒來的感覺。</li><li><b>夢帖</b>：把夢裡的東西和你想到的事排在一起，變成你自己的夢詞典。</li></ul><p>這裡不算吉凶、不給號碼，也不用 AI 幫你解夢。</p></div></section>
<section class="band"><div class="in stack"><h2>八扇窗，八種鐵窗花</h2><p>窗上的花樣來自台灣老屋的鐵窗花。這種做法在 1920 年代隨西洋建築傳入，1950、60 年代蓋房子的人多，師傅就在防盜的鐵條上彎出花瓶、山、音符和海浪。起霧的玻璃，用的是老屋常見的海棠花壓花玻璃。</p><p class="muted">八款都是我們自己畫的。參考：<a href="https://www.cna.com.tw/culture/article/20180316w004" rel="noopener" data-cta="source_link" data-cta-type="other">中央社〈鐵窗花的時代美學〉</a>、<a href="https://smiletaiwan.cw.com.tw/article/758" rel="noopener" data-cta="source_link" data-cta-type="other">微笑台灣〈壓花玻璃〉</a></p></div></section>
<section class="band"><div class="in stack"><h2>常見問題</h2>''' + ''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' + (f'<p class="muted">出處：{link(s)}</p>' if s else '') for (q, a), s in zip(FAQ, FAQ_SRC)) + '</div></section></div>\n<section class="band"><div class="in stack">' + MORE + HUB + '</div></section>'
ld = [
    {"@type": ["Game", "WebApplication"], "name": "解夢日和", "url": BASE + "/dream/", "applicationCategory": "GameApplication", "operatingSystem": "Any", "inLanguage": "zh-Hant", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "TWD"}, "description": desc, "publisher": ORG},
    crumbs(('解夢日和', '/dream/')),
    {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
]
(ROOT / 'index.html').write_text(page('/dream/', '解夢小遊戲：擦開霧窗，分清古書和研究怎麼說｜解夢日和', desc, 'games|遊戲|解夢日和|分清夢的說法', '編織日和小遊戲：解夢日和，擦開起霧的窗，看見夢', ld, body,
    f'<script src="/dream/assets/content.js?v={V}"></script>\n<script src="/dream/assets/app.js?v={V}"></script>\n'), 'utf8')


secs = ''
for i, d in enumerate(D):
    li = ''.join(f'<p><span class="{c["k"]}">{KIND[c["k"]]}：</span>{e(c["t"])}<br>{e(c["why"])}<span class="muted">（{link(c["s"])}）</span></p>' for c in d['cards'] if c['k'] != 'me')
    ms = f'<span class="muted">（{link(d["ms"])}）</span>' if d.get('ms') else ''
    care = f'<p class="care">{e(d["care"].replace("這扇窗", "這一段"))}</p>' if d.get('care') else ''
    secs += f'<section class="dream" id="{d["id"]}"><div><div class="pane">{scene(d["id"])}</div></div><div class="stack"><h2>{e(d["head"])}</h2>{care}{li}<p><b>小心這句：「{e(d["myth"][0])}」</b><br>{e(d["myth"][1])}{ms}</p><p><b>問問自己：</b>{e(d["ask"])}</p></div></section>\n'
cdesc = '夢到蛇、掉牙齒、從高處掉下來、被追、考試、飛、過世的人、地震，代表什麼？把《周公解夢》原文、民間說法和研究發現分開寫，每句都附出處。'
cbody = brand('/dream/', '玩解夢日和') + f'''
<main id="app"><section class="wall band"><div class="in stack"><h1>八種常見的夢，古書和研究怎麼說</h1><p>沒有一張對照表能查出夢的正確答案。這裡把不同來源分開寫，讓你自己判斷。</p><p><a class="btn" href="/dream/">玩玩看：擦開霧窗</a></p></div></section>
<div class="band" style="padding-block:0"><div class="in">{secs}<section class="dream one"><h2>怎麼讀這些數字</h2><p>「西安調查」問的是 1,190 位住在西安的人，平均約 20 歲，不能當成台灣人的比例。台灣的調查我們還沒查到。「有關聯」也不等於「誰造成誰」。資料查核日期：2026 年 12 月 24 日。</p></section></div></div></main>
<section class="band"><div class="in stack">{HUB}</div></section>'''
cld = [{"@type": "WebPage", "name": "八種常見的夢，古書和研究怎麼說", "url": BASE + "/dream/common/", "inLanguage": "zh-Hant", "description": cdesc, "publisher": ORG}, crumbs(('解夢日和', '/dream/'), ('八種常見的夢', '/dream/common/'))]
(ROOT / 'common').mkdir(exist_ok=True)
(ROOT / 'common/index.html').write_text(page('/dream/common/', '夢到蛇、掉牙齒、被追代表什麼？八種常見的夢｜解夢日和', cdesc, 'games|遊戲|解夢日和|八種常見的夢', '編織日和小遊戲：解夢日和，八種常見的夢', cld, cbody, ''), 'utf8')
print('ok', len(D), '種夢', '（試玩版 noindex）' if TRIAL else '')

# 本機試玩檔：python3 dream/_build/build.py --preview 資料夾
# 樣式和程式都放進同一個 HTML，點兩下就能開；拿掉 Google Analytics，測試不會算進正式數字
if '--preview' in sys.argv:
    import base64
    out = pathlib.Path(sys.argv[sys.argv.index('--preview') + 1])
    out.mkdir(parents=True, exist_ok=True)
    logo = 'data:image/webp;base64,' + base64.b64encode((REPO / 'icons/logo-knitting-120.webp').read_bytes()).decode()

    def inline(m):
        return '<script>' + (REPO / m[1].split('?')[0].lstrip('/')).read_text('utf8').replace('</script', '<\\/script') + '</script>'
    for src, name in (('index.html', '解夢日和_試玩.html'), ('common/index.html', '八種常見的夢.html')):
        h = (ROOT / src).read_text('utf8')
        h = re.sub(r'<script async src="https://www\.googletagmanager[^>]*></script>\n', '', h)
        h = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n', '', h)
        h = re.sub(r'<link rel="stylesheet" href="/dream/assets/app\.css[^>]*>', lambda m: '<style>' + (ROOT / 'assets/app.css').read_text('utf8') + '</style>', h)
        h = re.sub(r'<script src="(/(?:dream|lib)/[^"]+)"(?: defer)?></script>', inline, h)
        h = h.replace('/icons/logo-knitting-120.webp', logo).replace('href="/dream/common/"', 'href="八種常見的夢.html"').replace('href="/dream/"', 'href="解夢日和_試玩.html"')
        (out / name).write_text(h, 'utf8')
    print('試玩檔', out)
