#!/usr/bin/env python3
"""產生四種語言的 index.html。用法：python3 camino-walk/_build/build.py
改 assets 裡的 js／css 後，把 V 加 1 再跑一次，瀏覽器才會抓新檔。"""
import json, subprocess, html, re, pathlib
from pages import P
V = 3
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent; BASE = 'https://games.knittinghiyori.com/camino-walk/'
tpl = (ROOT.parent / '_template/index.html').read_text()
cut = lambda a, b, s=tpl: s[s.index(a):s.index(b, s.index(a)) + len(b)]
icons = cut('<link rel="icon" href="/icons/favicon.ico', 'apple-touch-icon.png?v=2">')
drive = cut('<script nowprocket', '</script>')
ads = cut('<script async src="https://pagead2', '</script>'); vig = cut('<script>/* 所有連結', '</script>')
track = cut('/* ===== 編織日和遊戲｜GA4', '/* ===== /GA4 統一追蹤 ===== */')
rows = json.loads(subprocess.check_output(['node', '-e', '''
const E=require("./assets/engine.js"),fs=require("fs"),o={};for(const l of ["zh","en","ja","es"]){require("./assets/text."+l+".js");const X=TEXT[l],nm=s=>X.st[s.id][0]||s.nat;
o[l]=E.DATA.ROUTES.map(r=>{const F=E.plan(r.id+":full"),S=r.short?E.plan(r.id+":short"):null,ft=P=>X.ui.fromTo.replace("{a}",nm(P.stops[0])).replace("{b}",nm(P.stops[P.stops.length-1]));return [X.routes[r.id][0],ft(F),S?Math.round(S.len):0,Math.round(F.len)]})}
console.log(JSON.stringify(o))'''], cwd=ROOT))
e = html.escape; SUF = {'zh': '', 'en': '-en', 'ja': '-ja', 'es': '-es'}; cur = ' aria-current="page"'
for L, p in P.items():
    url = BASE + p['path']; img = f'https://games.knittinghiyori.com/assets/og-camino-walk{SUF[L]}.jpg'
    km = lambda n: p['km'].format(n=n) if n else p['none']
    trk = track.replace("'GAME_ID'", "'camino_walk'").replace("'#GAME_ROOT_ID'", "'#app, #dlg'").replace("return 'zh'", f"return '{L}'").replace("ja:'ja' }", "ja:'ja', es:'es' }")
    alts = ''.join(f'<link rel="alternate" hreflang="{h}" href="{BASE}{P[l]["path"]}">\n' for h, l in [('zh-Hant', 'zh'), ('en', 'en'), ('ja', 'ja'), ('es', 'es'), ('x-default', 'zh')])
    langs = ''.join(f'<a href="{BASE}{P[l]["path"]}" hreflang="{h}" lang="{h}" data-lang-link="{l}"{cur if l == L else str()}>{n}</a>' for l, h, n in [('zh', 'zh-Hant', '中文'), ('en', 'en', 'EN'), ('ja', 'ja', '日本語'), ('es', 'es', 'ES')])
    ld = {'@context': 'https://schema.org', '@type': ['VideoGame', 'WebApplication'], 'name': p['name'], 'alternateName': p['alt'], 'url': url, 'image': img, 'applicationCategory': 'GameApplication', 'gamePlatform': 'Web Browser', 'playMode': 'SinglePlayer', 'operatingSystem': 'Any', 'inLanguage': 'zh-Hant' if L == 'zh' else L, 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': p['cur']}, 'description': p['desc'], 'publisher': {'@type': 'Organization', 'name': '編織日和 Knitting Hiyori', 'url': 'https://knittinghiyori.com/'}}
    page_lang = 'zh-Hant' if L == 'zh' else L
    out = f'''<!doctype html>
<!-- 這個檔案由 camino-walk/_build/build.py 產生，要改文字請改 _build/pages.py 再重跑 -->
<html lang="{p['html']}">
<head>
<script>/* iPhone 捷徑把步數放在 # 後面。一定要排在統計和廣告前面：先收起來、從網址拿掉，別的程式就讀不到 */
(function(){{var m=/^#steps=(.*)$/.exec(location.hash);if(m){{window.CWALK_IN=m[1];history.replaceState(null,'',location.pathname+location.search)}}}})();</script>
<!-- Travelpayouts Drive（放在 head 最前面） -->
{drive}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="spec-version" content="core-v1.14/games-v1.11.5">
{icons}
<title>{e(p['title'])}</title>
<meta name="description" content="{e(p['desc'])}">
<link rel="canonical" href="{url}">
{alts}<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="編織日和 Knitting Hiyori">
<meta property="og:locale" content="{p['og_locale']}">
<meta property="og:title" content="{e(p['og_title'])}">
<meta property="og:description" content="{e(p['og_desc'])}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(p['og_alt'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{img}">
<meta name="theme-color" content="#1d5566">
<!-- Google AdSense（只有手動廣告） -->
{ads}
{vig}
<!-- GA4｜畫面上有步數，刻意不放 Clarity -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ZQZHTYTRMQ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('set', {{ content_group: 'game', game_id: 'camino_walk', page_lang: '{page_lang}', page_title: 'games|遊戲|慢慢走到聖地牙哥|用每天的步數走朝聖之路' }});
  gtag('config', 'G-ZQZHTYTRMQ');
</script>
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False)}
</script>
{chr(10).join(f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={f}">' for f in p['font'])}
<link rel="stylesheet" href="/camino-walk/assets/game.css?v={V}">
</head>
<body>
<div class="kh-brand-row"><a class="kh-brand" href="https://games.knittinghiyori.com/" data-cta="brand_hub" data-cta-type="game"><img src="/icons/logo-knitting-120.webp" width="40" height="40" alt=""><span>編織日和<span class="kh-brand-sub">{p['brand']}</span></span></a><nav class="langs" aria-label="{p['langs']}">{langs}</nav></div>
<!-- 遊戲本體 -->
<div id="app"><main id="main"></main><nav id="nav" aria-label="{p['nav']}"></nav></div>
<dialog id="dlg" aria-live="polite"></dialog>
<div class="share" role="group" aria-label="{p['share_h']}">{''.join(f'<button type="button" data-share="{k}">{v}</button>' for k, v in p['share'])}</div>
<section data-hy-next hidden></section>
<section class="about">
<h1>{p['h1']}</h1>
<p>{p['lead']}</p>
<h2>{p['how']}</h2>
<ul>{''.join(f'<li>{x}</li>' for x in p['how_li'])}</ul>
<h2 id="shortcut">{p['sc_h']}</h2>
<p>{p['sc_p']}</p>
<ol>{''.join(f'<li>{x}</li>' for x in p['sc_li'])}</ol>
<p><a class="btn" id="scGet" href="/camino-walk/shortcut/camino-walk{SUF[L]}.shortcut" download="{e(p['name'])}.shortcut">{p['sc_dl']}</a></p>
<p class="sm">{p['sc_n']}</p>
<h2>{p['table']}</h2>
<table><thead><tr>{''.join(f'<th>{x}</th>' for x in p['th'])}</tr></thead><tbody>{''.join(f'<tr><td>{a}<small>{b}</small></td><td>{km(c)}</td><td>{km(d)}</td></tr>' for a, b, c, d in rows[L])}</tbody></table>
<p class="sm">{p['table_note']}</p>
{p['more']}
<h2>{p['faq']}</h2>
<div>{''.join(f'<details data-q="{k}"><summary>{q}</summary><p>{a}</p></details>' for k, q, a in p['qs'])}</div>
</section>
<p class="hub"><a href="https://games.knittinghiyori.com/" data-cta="about_hub" data-cta-type="game">{p['hub']}</a></p>
<div class="kh-ad kh-ad--game" aria-label="{p['ad']}">
  <span class="kh-ad__label">{p['ad']}</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-2022028565680247" data-ad-slot="5316670118" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({{}});</script>
</div>
<p class="kh-legal">{p['legal']} <a href="https://knittinghiyori.com/privacy-policy/">{p['priv']}</a></p>
<footer class="foot"><a href="/" data-cta="footer_hub" data-cta-type="game">{p['f1']}</a>｜© 編織日和 Knitting Hiyori｜<a href="https://knittinghiyori.com/" data-cta="footer_main" data-cta-type="article">{p['f2']}</a></footer>
<script>
{trk}
document.querySelectorAll('.about details').forEach(function(d){{ d.addEventListener('toggle', function(){{ if (d.open) hyGame.event('faq_open', {{ option: d.dataset.q }}); }}); }});
window.CWALK_LANG = '{L}';
</script>
{chr(10).join(f'<script src="/camino-walk/assets/{f}.js?v={V}"></script>' for f in ['routes', 'engine', 'text.' + L, 'art', 'ui'])}
<script src="/lib/hy-fav.js" defer></script>
<script src="/lib/hy-next.js" defer></script>
</body>
</html>
'''
    d = ROOT / p['path']; d.mkdir(exist_ok=True); (d / 'index.html').write_text(out); print(L, len(out))
