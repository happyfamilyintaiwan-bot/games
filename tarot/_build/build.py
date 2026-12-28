#!/usr/bin/env python3
"""塔羅日和產生器：python3 tarot/_build/build.py（需要 node）

cards/*.js（牌義、線索、題目）＋crop.json（牌框位置）→ assets/content.js、index.html、cards/index.html。
頁面不要直接改：牌義改 cards/，文字改本檔，樣式與程式改 ../assets/（改完把 V 加 1）。
加 --img <原圖資料夾> 會重新裁切牌圖到 ../img/，並更新 crop.json。
"""
import html
import json
import re
import subprocess
import sys
from pathlib import Path

B = Path(__file__).resolve().parent
R = B.parent
ROOT = R.parent
SITE = 'https://games.knittinghiyori.com/'
URL = SITE + 'tarot/'
OG = SITE + 'assets/og-tarot.jpg'
V = '7'
SPEC = 'core-v1.14/games-v1.11.5'
W, H = 560, 980   # 裁到黑框後的統一大小，彩色和黑白才會對齊


def e(s):
    return html.escape(str(s), quote=True)


# ---------- 牌圖 ----------
def images(src):
    from PIL import Image, ImageOps
    out = R / 'img'
    (out / 's').mkdir(parents=True, exist_ok=True)
    crops = {}

    def frame(im, limit):
        """找出黑色外框：從四邊往內，第一條大半是黑的線"""
        g = im.convert('L')
        px = g.load()
        w, h = g.size
        ys = range(int(h * .06), int(h * .94), 3)
        xs = range(int(w * .08), int(w * .92), 3)
        col = [sum(px[x, y] < limit for y in ys) / len(ys) for x in range(w)]
        row = [sum(px[x, y] < limit for x in xs) / len(xs) for y in range(h)]

        def edge(v, span, n):
            """框線可能有點斜：把相鄰 5 條的黑色比例加起來看"""
            for i in range(int(n * span)):
                if sum(v[i:i + 5]) > .75:
                    return i
            return None
        l, t = edge(col, .16, w), edge(row, .12, h)
        r, b = edge(col[::-1], .16, w), edge(row[::-1], .12, h)
        return l, t, None if r is None else w - r, None if b is None else h - b

    old = json.loads((B / 'crop.json').read_text('utf-8')) if (B / 'crop.json').exists() else {}
    fixed = old.get('_fixed', {})     # 自動抓不準、人工指定的

    def put(im, name, q):
        im.save(out / f'{name}.webp', quality=q, method=5)
        im.resize((300, 525), Image.LANCZOS).save(out / 's' / f'{name}.webp', quality=q - 4, method=5)   # 牌桌、一覽頁用的小圖

    def one(f):
        i = f.stem[:-1]
        c = Image.open(f).convert('RGB')
        k = c.width / 370
        box = fixed.get(i)
        if not box:
            fr = frame(c, 95)
            assert None not in fr, (i, fr)
            box = [round(fr[0] / k), round(fr[1] / k), round(fr[2] / k), round(fr[3] * 636 / c.height)]
            box[1] = round(fr[1] * 636 / c.height)
        crops[i] = box
        l, t, r, b = box
        sy = c.height / 636
        put(c.crop((round(l * k), round(t * sy), round(r * k), round(b * sy))).resize((W, H), Image.LANCZOS), i, 72)
        g = Image.open(Path(src) / f'{i}b.webp').convert('L')
        fr = frame(g, 120)
        fr = (fr[0] or 0, fr[1] or 0, fr[2] or g.width, fr[3] or g.height)
        g = ImageOps.autocontrast(g.crop(fr).resize((W, H), Image.LANCZOS), cutoff=1)
        put(g, i + 'b', 56)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(one, sorted(Path(src).glob('*c.webp'))))
    crops['_fixed'] = fixed
    (B / 'crop.json').write_text(json.dumps(dict(sorted(crops.items())), separators=(',', ':')), 'utf-8')
    print('牌圖', len(crops) - 1, '張', sum(p.stat().st_size for p in out.glob('*.webp')) // 1024, 'KB')


if '--img' in sys.argv:
    images(sys.argv[sys.argv.index('--img') + 1])

# ---------- 牌義 ----------
crop = {k: v for k, v in json.loads((B / 'crop.json').read_text('utf-8')).items() if k != '_fixed'}
HEAD = """/* 由 tarot/_build/build.py 產生，不要直接改。牌義、線索、題目在 tarot/_build/cards/ */
const VER='%s';
const CROP=%s;
""" % (V, json.dumps(crop, separators=(',', ':')))
ADD = """
function add(id,name,en,move,up,rev,upText,revText,clues){CARDS.push({id,name,en,move,up,rev,upText,revText,clues:clues.map(k=>({ask:k[0],name:k[1],hint:k[2],tell:k[3],box:k[4]}))})}
"""
TAIL = """
CARDS.forEach(c=>{c.g=/^\\d/.test(c.id)?'m':c.id[0];c.num=c.g==='m'?0:+c.id.slice(1);c.crop=CROP[c.id]});
const ORDER_G='mwcsp';
CARDS.sort((a,b)=>ORDER_G.indexOf(a.g)-ORDER_G.indexOf(b.g)||(a.id<b.id?-1:1));
const GROUPS=[...ORDER_G].map(k=>({k,...GROUP_INFO[k],cards:CARDS.filter(c=>c.g===k)}));
"""
names = ['core', 'major', 'wands', 'cups', 'swords', 'pentacles', 'quiz', 'quiz2']
src = HEAD + '\n'.join((ADD if n == 'major' else '') + (B / 'cards' / f'{n}.js').read_text('utf-8') for n in names) + TAIL
D = json.loads(subprocess.run(['node', '-e', src + ';console.log(JSON.stringify({CARDS,GROUPS,REV,PAIR,THREE,SUIT,NUMS,COURT}))'],
                              capture_output=True, text=True, check=True).stdout)
C = D['CARDS']
by = {c['id']: c for c in C}
# 內容檢查：張數、欄位、線索位置
assert len(C) == 78 and len(by) == 78, len(C)
for c in C:
    assert c['crop'], c['id']
    assert len(c['clues']) == 3 and len(c['up']) == 3 and len(c['rev']) == 3, c['id']
    assert c['move'] in ('go', 'still', 'hold'), c['id']
    L, T, r_, b_ = c['crop']
    for k in c['clues']:
        assert all(k[x] for x in ('ask', 'name', 'hint', 'tell')), c['id']
        for x in k['box']:
            assert x[0] < x[2] and x[1] < x[3] and x[0] >= L - 12 and x[2] <= r_ + 12 and x[1] >= T - 12 and x[3] <= b_ + 12, (c['id'], k['name'], x, c['crop'])
for q in D['REV']:
    assert q['c'] in by and q['a'] in 'ur' and bool(q.get('kind')) == (q['a'] == 'r'), q
for q in D['PAIR']:
    assert all(i in by for i in q['c']) and sum(1 for o in q['o'] if o.get('ok')) == 1, q
for q in D['THREE']:
    assert all(x[0] in by for x in q['c']), q
used = {q['c'] for q in D['REV']} | {i for q in D['PAIR'] for i in q['c']} | {x[0] for q in D['THREE'] for x in q['c']}
assert used == set(by), ('還沒出題的牌', set(by) - used)
(R / 'assets/content.js').write_text(src, 'utf-8')


# ---------- 頁面 ----------
TPL = (ROOT / '_template/index.html').read_text('utf-8') if (ROOT / '_template/index.html').exists() else ''


def grab(p):
    """共用程式碼直接取自 _template，範本更新後重跑就會跟著更新"""
    m = re.search(p, TPL, re.S)
    assert m or not TPL, p
    return m.group(0) if m else ''


DRIVE = ''  # core v1.15：子網域不放 Travelpayouts Drive
VIG = grab(r'<script>/\* 所有連結.*?</script>')
HYGAME = grab(r'<script>\n/\* ===== 編織日和遊戲.*?</script>').replace("'GAME_ID'", "'tarot'").replace('#GAME_ROOT_ID', '#app')

FAQ = [
    ('塔羅牌可以自己學嗎？', '可以。先不用背牌義，從看圖開始：牌上的人在做什麼、手上拿什麼、往哪裡看。這裡每張牌都有三個線索，找完再看意思，會比硬背好記。'),
    ('逆位一定是不好的意思嗎？', '不一定。逆位常見的讀法有四種：受阻、過頭、往內、鬆開。像月亮逆位，也可能是霧散了，終於看清楚。'),
    ('抽到死神或高塔怎麼辦？', '先別緊張。死神說的是一個階段結束，高塔說的是突然的改變，都不是在預告有人會出事。'),
    ('我寫的問題和筆記，別人看得到嗎？', '看不到。問題和筆記只存在你這台裝置的瀏覽器，不會傳給我們。清除瀏覽資料，或太久沒打開這個網頁，筆記都可能不見，重要的請先備份。'),
]


def page(path, title, desc, gt, body, ld, main):
    """main＝主頁和抽牌頁（body 的 data-page=draw 是抽牌頁）。主頁可以寫下私人問題，所以不放 Clarity、Drive、AdSense；一覽頁只放 Drive。"""
    url = URL + path
    head = [] if main or not DRIVE else [DRIVE]
    head += [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        f'<title>{e(title)}</title>',
        f'<meta name="description" content="{e(desc)}">',
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:url" content="{url}">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="編織日和 Knitting Hiyori">',
        '<meta property="og:locale" content="zh_TW">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:image" content="{OG}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="編織日和小遊戲：塔羅日和，看圖找線索，學會自己解牌">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="theme-color" content="#f3cf3f">',
        '<link rel="icon" href="/icons/favicon.ico?v=2" sizes="any">',
        '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png?v=2">',
        '<link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96.png?v=2">',
        '<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png?v=2">',
        '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=2">',
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@700">',
        f'<link rel="stylesheet" href="/tarot/assets/app.css?v={V}">',
        VIG,
        '<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>',
        "<script>\nwindow.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}\ngtag('js',new Date());\n"
        f"gtag('set',{{content_group:'game',game_id:'tarot',page_lang:'zh-Hant',page_title:'games|遊戲|塔羅日和|{gt}'}});\ngtag('config','G-ZQZHTYTRMQ');\n</script>",
        '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>',
        f'<meta name="spec-version" content="{SPEC}">',
    ]
    legal = ('這一頁不放廣告，只用 Google Analytics 計算使用次數。你寫的問題和筆記只留在這台裝置，不會傳給我們。' if main else
             '本站使用 Cookie 進行流量分析（Google Analytics），部分連結為聯盟連結。')
    right = '<a class="bk" href="/tarot/cards/">78 張牌意思</a>' if main else '<a class="bk" href="/tarot/">回塔羅日和</a>'
    end = '<section class="band more"><div class="in"><div class="share-row" aria-label="分享"><button type="button" class="btn alt" data-share="native">分享</button><button type="button" class="btn alt" data-share="line">LINE</button><button type="button" class="btn alt" data-share="copy_link">複製連結</button></div><section data-hy-next hidden></section><p><a class="btn alt" href="https://games.knittinghiyori.com/" data-cta="about_hub" data-cta-type="game">探索更多互動遊戲 →</a></p></div></section>' if main else '<section class="band"><div class="in"><p class="row"><a class="btn" href="/tarot/">回去玩找線索</a><a class="btn alt" href="/tarot/draw/">線上塔羅抽牌</a><a class="btn alt" href="https://games.knittinghiyori.com/" data-cta="about_hub" data-cta-type="game">探索更多互動遊戲 →</a></p></div></section>'
    scripts = (f'<script src="/tarot/assets/content.js?v={V}"></script>\n<script src="/tarot/assets/app.js?v={V}"></script>\n<script src="/lib/hy-fav.js" defer></script>\n' if main else f'<script src="/tarot/assets/cards.js?v={V}" defer></script>\n') + '<script src="/lib/hy-next.js" defer></script>'
    h = f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
{chr(10).join(x for x in head if x)}
</head>
<body{(' data-v="draw" data-page="draw" data-start="1"' if path == 'draw/' else ' data-v="table"') if main else ''}>
<!-- 由 tarot/_build/build.py 產生，不要直接改 -->
<header class="kh-brand-row"><a class="kh-brand" href="https://games.knittinghiyori.com/" data-cta="brand_hub" data-cta-type="game"><img src="/icons/logo-knitting-120.webp" width="40" height="40" alt=""><span>編織日和<span class="kh-brand-sub">・小遊戲</span></span></a>{right}</header>
{body}
{end}
<footer class="band"><div class="in"><p>內容用來學習和整理想法，不保證結果。健康、法律、投資的決定，請問專業人士。</p><p>牌面是 1909 年 Pamela Colman Smith 畫的牌：彩色圖掃描自 1910 年的印刷版，黑白圖來自 1911 年的書，圖片取自<a href="https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck" rel="noopener">維基共享資源</a>，標示為公共領域。</p><p class="kh-legal">{legal}<a href="https://knittinghiyori.com/privacy-policy/">隱私權政策</a></p></div></footer>
<div id="toast" role="status" aria-live="polite"></div>
{HYGAME}
{scripts}
</body>
</html>
'''
    h = re.sub(r'<a (?![^>]*data-google-vignette)', '<a data-google-vignette="false" ', h)
    p = R / path / 'index.html'
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(h, 'utf-8')


ORG = {'@type': 'Organization', 'name': '編織日和 Knitting Hiyori', 'url': 'https://knittinghiyori.com/'}


def crumbs(*x):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(x)]}


HOME = ('編織日和小遊戲', SITE)
desc = '免費學塔羅牌的小遊戲：看圖找出三個線索，黑白的牌就會變彩色。練正位逆位、兩張合起來怎麼解，也能線上洗牌抽牌、自己解牌、寫筆記。78 張全部免費，不用註冊。'
NAV = '<nav id="nav" aria-label="塔羅日和選單"><button data-go="table">牌桌</button><button data-go="play">練習</button><button data-go="draw">抽牌</button><button data-go="notes">筆記</button></nav>\n'
body = NAV.replace('"table"', '"table" aria-current="page"') + '''<main id="app" tabindex="-1" style="outline:0"><section class="band field"><div class="in stack"><h1>塔羅日和</h1><p>點一張牌，找出三個線索，它就會變成彩色。看圖學 78 張塔羅牌，練到會自己解牌。</p><noscript><p>這個小遊戲要開啟 JavaScript 才能玩。你也可以直接看<a href="/tarot/cards/">78 張牌的意思</a>。</p></noscript></div></section></main>
<section class="band more"><div class="in q"><h2>別人幫你解牌，我們陪你練到會自己解</h2><p>很多網站抽完牌就給答案。這裡剛好相反：先看圖、先想、先寫自己的，再看參考。</p>
<h3>怎麼開始？</h3><ul><li><b>牌桌</b>：看圖找線索，一張牌大約一分鐘。</li><li><b>練習</b>：分清楚四組小牌、正位和逆位、兩張合起來、三張解一題。學過的牌，每天可以複習 5 張。</li><li><b><a href="/tarot/draw/">線上塔羅抽牌</a></b>：自己洗牌、切牌、選牌、翻牌，再看提示慢慢解。</li><li><b>筆記</b>：記下問題、自己的解讀，過一陣子再回來寫後來怎麼了。</li></ul>
<p>想直接查意思，可以看<a href="/tarot/cards/">78 張塔羅牌意思一覽</a>。</p>
<h2>常見問題</h2>''' + ''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in FAQ) + '</div></section>'
page('', '學塔羅牌小遊戲：看圖找線索，練到會自己解牌｜塔羅日和', desc, '學會自己解牌', body, {'@context': 'https://schema.org', '@graph': [
    {'@type': ['Game', 'WebApplication'], 'name': '塔羅日和', 'url': URL, 'applicationCategory': 'GameApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'description': desc, 'publisher': ORG},
    crumbs(HOME, ('塔羅日和', URL)),
    {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]}]}, True)

DFAQ = [
    ('線上抽的塔羅牌準嗎？', '每張牌都是隨機抽出來的，沒辦法預測未來。比較適合拿來換個角度想事情：哪一張讓你停下來，那裡常常就是你在意的地方。'),
    ('牌的順序是什麼時候決定的？', '洗完牌、按下「收牌」的那一刻就定好了。你切哪一疊、挑哪一張，拿到的就是那裡的牌，不會等你選了才換。'),
    ('要抽一張還是三張？', '每天想給自己一個提醒，抽一張就好。心裡有一件具體的事，再抽三張，依序看「現在的樣子」「卡住的地方」「可以試試看」。'),
    ('同一個問題可以一直重抽嗎？', '建議不要。一直抽到喜歡的答案為止，反而更亂。先把第一次抽到的牌寫下來，過幾天再回來看。'),
    ('抽到逆位怎麼看？', '先不要當成壞事。逆位常見的讀法有四種：受阻、過頭、往內、鬆開。放回你的問題裡，看哪一種比較像。'),
    ('我寫的問題，別人看得到嗎？', '看不到。問題和解讀只存在你這台裝置的瀏覽器，不會傳給我們。做成分享圖時，圖上也只有牌、牌名和日期。'),
]
desc = '免費線上塔羅抽牌：用手指洗牌、切牌、自己選牌，單張或三張都可以，22 張大牌或全部 78 張。翻牌後先看圖，再看提示，自己解牌、寫筆記。免註冊，不接 AI。'
body = NAV.replace('"draw"', '"draw" aria-current="page"') + '''<main id="app" tabindex="-1" style="outline:0"><section class="band field"><div class="in q stack"><h1>線上塔羅抽牌</h1><p>自己洗牌、選牌、解牌。有提示，不接 AI。</p><noscript><p>抽牌要開啟 JavaScript。你也可以拿實體牌抽，再來看<a href="/tarot/cards/">78 張牌的意思</a>。</p></noscript></div></section></main>
<section class="band more"><div class="in q"><h2>怎麼抽？</h2><ol><li><b>洗牌</b>：心裡想著問題，用手指把牌攪開。</li><li><b>切牌</b>：分成三疊，選一疊放到最上面。</li><li><b>選牌</b>：左右滑動，挑有感覺的那幾張。</li><li><b>翻牌</b>：先不看牌名，點一下你第一眼看到的地方。</li><li><b>解牌</b>：寫下自己的想法，卡住時再看提示。</li></ol>
<h2>怎麼問比較好解？</h2><p>試著用「我可以怎麼做」來問。例如把「他會不會回來」換成「我可以怎麼照顧現在的自己」。牌沒辦法告訴你別人在想什麼，但可以陪你想自己的下一步。</p>
<h2>抽到的牌看不懂？</h2><p>先看圖上的人在做什麼，再查<a href="/tarot/cards/">78 張塔羅牌的正位和逆位意思</a>。想慢慢學，可以從<a href="/tarot/">看圖找線索的小遊戲</a>開始。</p>
<h2>想換成求籤？</h2><p>也可以到籤詩日和<a href="/fortune-slip/draw/" data-cta="related_game" data-cta-type="game">線上擲筊求籤</a>，抽雷雨師一百籤，每一首都有白話解說。</p>
<h2>常見問題</h2>''' + ''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in DFAQ) + '</div></section>'
page('draw/', '線上塔羅抽牌：自己洗牌、選牌，單張或三張免費抽｜塔羅日和', desc, '線上塔羅抽牌', body, {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebApplication', 'name': '線上塔羅抽牌', 'url': URL + 'draw/', 'applicationCategory': 'LifestyleApplication', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD'}, 'description': desc, 'publisher': ORG},
    crumbs(HOME, ('塔羅日和', URL), ('線上塔羅抽牌', URL + 'draw/')),
    {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in DFAQ]}]}, True)

desc = '78 張塔羅牌意思一次看：22 張大牌和權杖、聖杯、寶劍、星幣 56 張小牌，每張都有正位、逆位的白話說明，還有牌面上看得到的三個線索。'


def art(c):
    keys = lambda k: '、'.join(map(e, k))
    return (f'<article id="{c["id"]}"><div class="card on"><img src="/tarot/img/s/{c["id"]}.webp?v={V}" alt="{e(c["name"])}（{e(c["en"])}）塔羅牌面" width="300" height="525" loading="lazy"></div>'
            f'<div><h3>{e(c["name"])}<small>{e(c["en"])}</small></h3><p><b>正位</b>　{keys(c["up"])}。{e(c["upText"])}</p><p><b>逆位</b>　{keys(c["rev"])}。{e(c["revText"])}</p>'
            '<ul>' + ''.join(f'<li><b>{e(k["name"])}</b>：{e(k["tell"])}</li>' for k in c['clues']) + '</ul></div></article>')


G = D['GROUPS']
full = lambda g: g['name'] if g['k'] == 'm' else g['name'] + '牌'
body = ('<main><section class="band field"><div class="in stack"><h1>78 張塔羅牌意思一覽</h1><p>每張牌先看圖上的線索，再看正位和逆位。關鍵字只是起點，放進你的問題裡，意思會不太一樣。</p></div></section><div class="find field"><div class="in"><div id="fs" hidden><label for="fq"><span class="sr">找一張牌</span><input type="search" id="fq" placeholder="找牌名或一個詞，例如：聖杯五、休息" autocomplete="off" enterkeyhint="search"></label><p id="fm" role="status" hidden></p></div><nav class="jump" aria-label="跳到哪一組">'
        + ''.join(f'<a href="#g-{g["k"]}">{full(g)}</a>' for g in G) + '</nav></div></div>'
        + ''.join(f'<section class="band" id="g-{g["k"]}"><div class="in"><h2>{full(g)}</h2><p>{e(g["note"])}</p><div class="dict">{"".join(art(c) for c in g["cards"])}</div></div></section>' for g in G)
        + '</main>')
page('cards/', '塔羅牌意思一覽：78 張正位、逆位與牌面線索｜塔羅日和', desc, '78張牌意思', body, {'@context': 'https://schema.org', '@graph': [
    {'@type': 'CollectionPage', 'name': '78 張塔羅牌意思一覽', 'url': URL + 'cards/', 'inLanguage': 'zh-Hant', 'description': desc, 'publisher': ORG},
    crumbs(HOME, ('塔羅日和', URL), ('78 張塔羅牌意思一覽', URL + 'cards/'))]}, False)
print('完成：78 張牌、正逆位', len(D['REV']), '題、合牌', len(D['PAIR']), '題、三張', len(D['THREE']), '題、分四組', len(D['SUIT']), '題')
