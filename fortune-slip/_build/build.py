#!/usr/bin/env python3
"""籤詩日和產生器：python3 fortune-slip/_build/build.py

data.json（P＝100 首原文、L＝已寫解說）＋gist.json（一句話大意，也是猜意思的選項）
→ index.html、guandi/<n>/index.html、draw/index.html（內容在 draw.html、cup.svg）、book/index.html，並更新根目錄 sitemap.xml。
頁面不要直接改：文字改 json 或本檔，樣式與程式改 ../assets/（改完把 V 加 1）。
"""
import html
import json
import re
from pathlib import Path

B = Path(__file__).resolve().parent
R = B.parent
ROOT = R.parent
D = json.loads((B / 'data.json').read_text('utf-8'))
G = {int(k): v for k, v in json.loads((B / 'gist.json').read_text('utf-8')).items()}
P = D['P']
L = {int(k): v for k, v in D['L'].items()}
assert set(G) == set(L), '每首解說都要有一句話大意：%s' % (set(G) ^ set(L))
TPL = (ROOT / '_template/index.html').read_text('utf-8')
TEMPLE = (B / 'temple.svg').read_text('utf-8')
SITE = 'https://games.knittinghiyori.com/'
URL = SITE + 'fortune-slip/'
OG = SITE + 'assets/og-fortune-slip.jpg'
DATE = '2026-12-23'
MOD = '2026-12-26'  # 內容最近一次大改
V = '5'
SPEC = 'core-v1.14/games-v1.11.5'


def e(s):
    return html.escape(str(s), quote=True)


def grab(p):
    """共用程式碼直接取自 _template，範本更新後重跑就會跟著更新"""
    m = re.search(p, TPL, re.S)
    assert m, p
    return m.group(0)


DRIVE = ''  # core v1.15：子網域不放 Travelpayouts Drive
VIG = grab(r'<script>/\* 所有連結.*?</script>')
ADS = grab(r'<script async src="https://pagead2[^>]*></script>')
HYGAME = grab(r'<script>\n/\* ===== 編織日和遊戲.*?</script>').replace("'GAME_ID'", "'fortune_slip'").replace('#GAME_ROOT_ID', '#game')

N = '一二三四五六七八九十'
S = '甲乙丙丁戊己庚辛壬癸'


def cn(n):
    if n == 100:
        return '一百'
    t = ((N[n // 10 - 1] if n > 19 else '') + '十') if n > 9 else ''
    return t + (N[n % 10 - 1] if n % 10 else '')


def gz(n):
    return S[(n - 1) // 10] + S[(n - 1) % 10]


def lot_og(n):
    """單籤頁的分享圖，由 og_lots.py 產生"""
    assert (R / 'og' / f'{n}.jpg').exists(), f'缺分享圖：python3 fortune-slip/_build/og_lots.py {n}'
    return f'{URL}og/{n}.jpg'


def page(kind, path, title, desc, body, gt, ld=None, n=None):
    """kind：home／lot／draw／book。draw、book 會寫下私人內容：不放 Drive、AdSense；book 另加 noindex。全遊戲都不放 Clarity。"""
    private = kind == 'book'
    ad = kind == 'lot'
    url = URL + path
    config = "gtag('config','G-ZQZHTYTRMQ',{page_location:'%s'});" % url if private else "gtag('config','G-ZQZHTYTRMQ');"
    head = []
    if private:
        head.append("<script>/* 還原連結帶有使用者寫的內容：先收起來、從網址拿掉，再載入其他程式 */window.__slipHash=location.hash;if(location.hash)history.replaceState(null,'',location.pathname);</script>")
    elif kind != 'draw' and DRIVE:
        head.append(DRIVE)
    head += [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        f'<title>{e(title)}</title>',
        f'<meta name="description" content="{e(desc)}">',
    ]
    if private:
        head.append('<meta name="robots" content="noindex, follow">')
    head += [
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:type" content="{"article" if n else "website"}">',
        '<meta property="og:site_name" content="編織日和 Knitting Hiyori">',
        '<meta property="og:locale" content="zh_TW">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:image" content="{lot_og(n) if n else OG}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(f"雷雨師一百籤第{cn(n)}首：" + "，".join(P[n - 1])) if n else "編織日和小遊戲：籤詩日和，關帝靈籤 100 首白話解籤"}">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="theme-color" content="#c23a22">',
        '<link rel="icon" href="/icons/favicon.ico?v=2" sizes="any">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=2">',
        '<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png?v=2">',
        '<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png?v=2">',
        '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2">',
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600">',
        f'<link rel="stylesheet" href="/fortune-slip/assets/slip.css?v={V}">',
    ]
    if ad:
        head.append(ADS)
    head += [
        VIG,
        '<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>',
        "<script>\nwindow.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}\ngtag('js',new Date());\n"
        f"gtag('set',{{content_group:'game',game_id:'fortune_slip',page_lang:'zh-Hant',page_title:'games|遊戲|籤詩日和|{gt}'}});\n{config}\n</script>",
    ]
    if ld:
        head.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    head.append(f'<meta name="spec-version" content="{SPEC}">')

    if private:
        right = '<a class="bk" href="/fortune-slip/">回籤櫃</a>'
        share = libs = ''
        legal = '這一頁不放廣告，只用 Google Analytics 計算使用次數。你寫的內容只存在這台裝置，不會傳給我們。'
    else:
        right = '<a class="bk" href="/fortune-slip/book/">我的籤詩帖</a>'
        share = ('<div class="share-row" aria-label="分享"><button type="button" data-share="native">分享</button>'
                 '<button type="button" data-share="line">LINE</button><button type="button" data-share="copy_link">複製連結</button></div>\n'
                 '<section data-hy-next hidden></section>')
        libs = '<script src="/lib/hy-fav.js" defer></script>\n<script src="/lib/hy-next.js" defer></script>\n'
        legal = '本站使用 Cookie 進行流量分析（Google Analytics）與顯示廣告（Google AdSense），部分連結為聯盟連結。'
    if kind == 'draw':
        legal = '這一頁不放廣告，只用 Google Analytics 計算使用次數。你寫的問題只留在這台裝置，不會傳給我們。'
    adhtml = ('<div class="kh-ad kh-ad--game" aria-label="廣告"><span class="kh-ad__label">廣告</span>'
              '<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="5316670118" data-ad-format="auto" data-full-width-responsive="true"></ins>'
              '<script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>') if ad else ''
    attr = f' data-n="{n}"' if n else ''
    nl = '\n'
    out = f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
{nl.join(head)}
</head>
<body data-page="{kind}"{attr}>
<!-- 由 fortune-slip/_build/build.py 產生，不要直接改 -->
<header class="kh-brand-row"><a class="kh-brand" href="{SITE}" data-cta="brand_hub" data-cta-type="game"><img src="/icons/logo-knitting-120.webp" width="40" height="40" alt=""><span>編織日和<span class="kh-brand-sub">・小遊戲</span></span></a>{right}</header>
<main>
{body}
{share}
<p class="hub"><a class="go alt" href="{SITE}" data-cta="about_hub" data-cta-type="game">探索更多互動遊戲 →</a></p>
</main>
{adhtml}
<p class="disc">本站不是行天宮官方網站，解說供參考，正式解籤請洽廟方人員。健康、法律與投資問題，請找專業人士。</p>
<p class="kh-legal">{legal}<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p>
{HYGAME}
<script src="/fortune-slip/assets/slip.js?v={V}"></script>
{libs}</body>
</html>
'''
    out = out.replace('<a ', '<a data-google-vignette="false" ')
    f = R / path / 'index.html'
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(out, 'utf-8')


PUB = {'@type': 'Organization', 'name': '編織日和 Knitting Hiyori', 'url': 'https://knittinghiyori.com/'}


def crumbs(*extra):
    it = [('編織日和小遊戲', SITE), ('籤詩日和', URL), *extra]
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': a, 'item': b} for i, (a, b) in enumerate(it)]}


def build_home():
    drawers, poems = [], []
    for n in range(1, 101):
        done = n in L
        href = f'guandi/{n}/' if done else f'#p{n}'
        cls = 'dr' if done else 'dr raw'
        drawers.append(f'<li><a class="{cls}" data-n="{n}" href="{href}" aria-label="第{cn(n)}首"><span>{cn(n)}</span><i></i></a></li>')
        link = f'　<a href="guandi/{n}/">雷雨師第 {n} 籤白話與典故</a>' if done else ''
        poems.append(f'<li id="p{n}"><b>第{cn(n)}首</b>{link}<span>{"／".join(P[n - 1])}</span></li>')
    gist = json.dumps({str(n): G[n] for n in sorted(L)}, ensure_ascii=False)
    desc = f'雷雨師一百籤（關帝靈籤）解籤：輸入第幾首，看 100 首籤詩的原文、白話解釋、典故，以及感情、工作、錢、健康怎麼看。還能玩讀詩猜意思，幫籤櫃蓋朱印。'
    body = f'''<div id="game">
<section class="hero"><div class="temple">{TEMPLE}<h1>籤詩日和</h1></div>
<p class="lead">在廟裡求到籤了嗎？輸入第幾首，看籤詩的原文、白話解籤和典故。</p>
<form class="find" novalidate><label for="n">第</label><input id="n" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="75"><span>首</span><button class="go">看這首籤</button></form><p class="err" role="alert"></p><p class="away">人不在廟裡？<a href="/fortune-slip/draw/">線上擲筊求籤</a></p></section>
<section class="play"><div><h2>讀詩猜意思</h2><p>抽屜會隨機開一格，讀完四句詩，猜猜它在說什麼。猜對就蓋一枚朱印。</p></div><button type="button" class="go" id="playb">開一格來猜</button></section>
<div class="prog"><b id="rank">還沒蓋朱印</b>　<span id="cnt">看過 0／{len(L)} 首，朱印 0 枚</span><div class="pb"><i></i></div></div>
<div class="cab"><ol>{''.join(drawers)}</ol></div>
<ul class="key"><li><i></i>還沒看</li><li><i class="seen"></i>你看過了</li><li><i class="won"></i>猜對，蓋了朱印</li></ul>
<dialog id="dlg" aria-label="打開的抽屜"><div class="dg"></div></dialog>
</div>
<section class="about"><h2>這裡查的是哪一種籤？</h2><p>是雷雨師一百籤，也叫關帝靈籤、關聖帝君一百籤，台灣許多主祀關聖帝君的廟都用這一套，行天宮的籤詩也是。各廟用字可能不同，請以你手上的籤紙為準。</p>
<h2>「讀詩猜意思」是線上求籤嗎？</h2><p>不是。它是認識籤詩的小遊戲，開到哪一格是隨機的，和你的運勢沒有關係。拉環和朱印的顏色只記錄你讀過哪些，不分好籤壞籤。想抽籤問事情，可以到<a href="/fortune-slip/draw/">線上擲筊求籤</a>，或到廟裡好好說給神明聽。喜歡看圖想事情，也可以試試<a href="/tarot/draw/" data-cta="related_game" data-cta-type="game">線上塔羅抽牌</a>。</p>
<h2>求到的籤可以記下來嗎？</h2><p>可以。<a href="/fortune-slip/book/">我的籤詩帖</a>可以寫下當時問的事，約好一個日子回來看。內容只存在你的裝置裡。</p>
<h2>第一次到行天宮求籤，要注意什麼？</h2><p>先稟告、擲到聖筊再抽籤，抽到後再擲筊確認。台北本宮農曆初一、十五暫停求籤，2027 年的暫停日期整理在<a href="https://knittinghiyori.com/hsing-tian-kong-fortune-slip-guide/">行天宮求籤流程與時間</a>。</p></section>
<section class="all"><h2>雷雨師一百籤 100 首原文</h2><p>100 首都有白話解釋和典故，點籤號就能看。</p><ol>{''.join(poems)}</ol></section>
<script type="application/json" id="gist">{gist}</script>'''
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': '籤詩日和', 'url': URL, 'applicationCategory': 'GameApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant',
         'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'description': desc, 'publisher': PUB}, crumbs()]}
    page('home', '', '雷雨師一百籤解籤：關帝籤詩 100 首原文、白話與典故｜籤詩日和', desc, body, '讀懂關帝籤詩', ld)


# 籤紙用字回報（Google 表單，最後接籤號會自動帶入「第幾首」）
REPORT = 'https://docs.google.com/forms/d/e/1FAIpQLSfH41lG1G78XmpplxP3UDtGvnHi-x73r5dq5D4mbIQiHOV3pA/viewform?usp=pp_url&amp;entry.761741839='


def build_lots():
    ids = sorted(L)
    for i, n in enumerate(ids):
        a, p, u = L[n], P[n - 1], f'{URL}guandi/{n}/'
        topics = '、'.join(x[0] for x in a['ask'])
        desc = f'雷雨師一百籤第 {n} 籤（關帝靈籤第{cn(n)}首）「{p[0]}」在說什麼？{G[n]}。附四句原文、白話解釋、{topics}怎麼看，還有典故〈{a["storyT"]}〉。'
        sub = f'<small>{gz(n)}</small>{a["grade"]}' if a.get('grade') else gz(n)
        prev = f'<a href="/fortune-slip/guandi/{ids[i - 1]}/">第 {ids[i - 1]} 首</a>' if i else ''
        nxt = f'<a href="/fortune-slip/guandi/{ids[i + 1]}/">第 {ids[i + 1]} 首</a>' if i + 1 < len(ids) else ''
        note = f'<p class="note">{a["note"]}</p>' if a['note'] else ''
        src = '已對照行天宮籤紙。' if n == 75 else '流傳版本，用字請以你手上的籤紙為準。'
        poem = ''.join(f'<p>{x}</p>' for x in p)
        three = ''.join(f'<li>{x}</li>' for x in a['three'])
        ask = ''.join(f'<section><h3>{x}</h3><p>{y}</p></section>' for x, y in a['ask'])
        body = f'''<nav class="crumb" aria-label="目前位置"><a href="/">小遊戲</a> › <a href="/fortune-slip/">籤詩日和</a> › 第 {n} 首</nav>
<div class="lot" id="game"><div class="slipw"><div class="slip"><div class="in"><div class="seal" aria-hidden="true">日和</div><div class="no">第{cn(n)}首</div><div class="sub">{sub}</div><hr><div class="poem">{poem}</div></div></div>
<p class="gist">這首在說：{G[n]}。</p><p class="src">{src}</p></div>
<article class="read"><h1 class="lot-h">第{cn(n)}首（第 {n} 籤）{p[0]}</h1>
<p>這是雷雨師一百籤（關帝靈籤）的第 {n} 籤。</p>
<h2>先看這三句</h2><ul class="three">{three}</ul>{note}
<h2>這首詩在說什麼</h2><p>{a['mean']}</p>
<h2>你問的是</h2><div class="ask" role="tablist" aria-label="你問的是" hidden></div><div class="ans">{ask}</div>
<h2>典故：{a['storyT']}</h2><p>{a['story']}</p>
<h2>今天可以做的一件事</h2><p>{a['act']}</p>
<div class="tie"><h2>這是你求到的籤嗎？</h2><p>把問的事寫進籤詩帖，過一陣子再回來看走到哪了。</p><a class="go" href="/fortune-slip/book/#n={n}">記下這首籤</a><p class="away">還想問別的事？<a href="/fortune-slip/draw/">線上擲筊求籤</a><br>要到廟裡求籤，先看<a href="https://knittinghiyori.com/hsing-tian-kong-fortune-slip-guide/">行天宮求籤流程與時間</a></p></div>
<p class="src rep"><a href="{REPORT}{n}" target="_blank" rel="noopener" data-cta="slip_report" data-cta-type="other">我的籤紙字不一樣？拍給我們看</a><br>需登入 Google，會記錄帳號姓名和 Email。照片只用來核對，不公開，核對完刪除。</p><nav class="nav" aria-label="其他籤">{prev}<a href="/fortune-slip/">回籤櫃</a>{nxt}</nav></article></div>'''
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'Article', 'headline': f'雷雨師第 {n} 籤解籤：{p[0]}', 'description': desc, 'url': u, 'mainEntityOfPage': u, 'image': lot_og(n), 'inLanguage': 'zh-Hant',
             'datePublished': DATE, 'dateModified': MOD, 'author': PUB, 'publisher': PUB}, crumbs((f'第 {n} 首', u))]}
        page('lot', f'guandi/{n}/', f'雷雨師第 {n} 籤解籤：{p[0]}｜關帝靈籤白話與典故', desc, body, f'關帝第{n}籤', ld, n)
    return ids


LOTS = json.dumps([[P[n - 1], G.get(n, '')] for n in range(1, 101)], ensure_ascii=False, separators=(',', ':'))


def build_draw():
    body = (B / 'draw.html').read_text('utf-8').strip()
    for k, v in (('__CUP__', (B / 'cup.svg').read_text('utf-8').strip()), ('__LOTS__', LOTS), ('__DONE__', str(len(L)))):
        body = body.replace(k, v)
    u = URL + 'draw/'
    desc = '免費線上求籤：想好一件事，搖籤筒抽一支雷雨師一百籤（關帝靈籤），再線上擲筊確認。附籤詩原文與白話解籤，也可以只擲筊。不用註冊，寫下的問題只留在你的裝置。'
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': '線上擲筊求籤', 'url': u, 'applicationCategory': 'GameApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant',
         'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'description': desc, 'publisher': PUB}, crumbs(('線上擲筊求籤', u))]}
    page('draw', 'draw/', '線上求籤：線上擲筊抽雷雨師一百籤，附白話解籤｜籤詩日和', desc, body, '線上擲筊求籤', ld)


def build_sitemap(ids):
    f = ROOT / 'sitemap.xml'
    s = re.sub(r'  <url><loc>[^<]*/fortune-slip/[^\n]*\n', '', f.read_text('utf-8'))
    rows = ''.join(f'  <url><loc>{u}</loc><lastmod>{MOD}</lastmod></url>\n' for u in [URL, URL + 'draw/'] + [f'{URL}guandi/{n}/' for n in ids])
    f.write_text(s.replace('</urlset>', rows + '</urlset>'), 'utf-8')


build_home()
done = build_lots()
build_draw()
page('book', 'book/', '我的籤詩帖｜籤詩日和', '寫下求籤時問的事，約好一個日子回來看。內容只存在你的裝置。',
     '<div class="book" id="game"><h1>我的籤詩帖</h1><p>寫下當時問的事，約好一個日子回來看。內容只存在這台裝置的瀏覽器，我們看不到。</p>'
     '<div id="book"></div><noscript><p>這一頁需要開啟 JavaScript 才能記錄。</p></noscript></div>'
     f'<script type="application/json" id="lots">{LOTS}</script>', '我的籤詩帖')
build_sitemap(done)
print('OK：首頁、求籤頁、籤詩帖、單籤頁', len(done), '首')
