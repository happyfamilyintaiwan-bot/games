#!/usr/bin/env python3
"""固定作息燈塔：從中文版 index.html 產生英文版 en/index.html、日文版 ja/index.html。

用法（在 games repo 根目錄或任何地方都可以）：
    python3 sleep-rhythm/_i18n/build.py

- 只改中文版 ../index.html 和對照表 en.py、ja.py，不要直接改 en/、ja/ 的 index.html。
- 對照表裡每一組中文都必須在 index.html 找得到（找不到就是中文版改過了，要跟著改對照表）。
- 產生後檢查：英文版不能留中文字；日文版不能留沒翻到的中文句子。
- 手記 33 頁來自 App 的 diary.en.json／diary.ja.json（~/Apps/sleep-rhythm/App/Resources/），DIARY_FIX 是網頁版和 App 不同的地方。
- `_i18n` 開頭是底線，GitHub Pages（Jekyll）不會發布這個資料夾。
"""
import importlib.util
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
GAME = HERE.parent
SRC = GAME / 'index.html'
BASE = 'https://games.knittinghiyori.com/sleep-rhythm/'
CJK = re.compile(r'[぀-ヿ㐀-鿿！-～「」『』、。・～（）【】]+')


def load(lang):
    spec = importlib.util.spec_from_file_location(lang, HERE / f'{lang}.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def js(s):
    return json.dumps(s, ensure_ascii=False)


def diary_js(m):
    pages = json.load(open(HERE / f'diary.{m.LANG}.json', encoding='utf-8'))
    out = []
    for p in pages:
        fix = m.DIARY_FIX.get(p['id'], {})
        body = fix.get('body', p['body'])
        parts = [f"id:'{p['id']}'", f"g:'{p['group']}'", f"at:{p['at']}", 't:' + js(p['title']), 'b:' + js(body),
                 'tip:' + js(p['tip']), 'q:' + js(p['question'])]
        if p['options']:
            opts = []
            for i, o in enumerate(p['options']):
                opts.append('[' + js(o['label']) + ',' + js(fix.get(f'reply{i}', o['reply'])) + ']')
            parts.append('o:[' + ','.join(opts) + ']')
        if p['nameField']:
            parts.append(f"nm:'{p['nameField']}'")
            parts.append('r:' + js(p['nameReply']))
        if p['signal']:
            parts.append('sig:1')
        out.append('{' + ','.join(parts) + '}')
    return 'var DIARY=[\n' + ',\n'.join(out) + '\n];'


def must(s, a, b, count=None):
    n = s.count(a)
    if n == 0 or (count is not None and n != count):
        sys.exit(f'找不到或次數不對（{n}）：{a[:80]}')
    return s.replace(a, b)


def build(lang):
    m = load(lang)
    s = SRC.read_text(encoding='utf-8')
    url = BASE + lang + '/'

    # 手記整段換掉
    s, n = re.subn(r'var DIARY=\[\n.*?\n\];', lambda _: diary_js(m), s, flags=re.S)
    assert n == 1, 'DIARY 區塊'

    # 中文才有的段落
    for start, end in m.DROP:
        i = s.index(start)
        j = s.index(end, i) + len(end)
        s = s[:i] + s[j:]

    # 英日版才有的「下一款玩什麼」位置（中文版沒有這一段）
    s = must(s, '    </section>\n  </div>\n\n  <div class="kh-ad kh-ad--game">',
             '    </section>\n\n    <!-- 下一款玩什麼（2026-12-19 zoe）：/lib/hy-next.js 依頁面語言，只推有同語言版本的遊戲；cta_id next_game -->\n'
             '    <section data-hy-next hidden></section>\n  </div>\n\n  <div class="kh-ad kh-ad--game">', 1)

    # 語言、網址、字體
    s = must(s, '<html lang="zh-Hant-TW">', f'<html lang="{m.HTML_LANG}">', 1)
    s = must(s, f'<link rel="canonical" href="{BASE}">', f'<link rel="canonical" href="{url}">', 1)
    s = must(s, f'<meta property="og:url" content="{BASE}">', f'<meta property="og:url" content="{url}">', 1)
    s = must(s, '<meta property="og:locale" content="zh_TW">', f'<meta property="og:locale" content="{m.OG_LOCALE}">', 1)
    s = must(s, f'"url":"{BASE}","applicationCategory"', f'"url":"{url}","applicationCategory"', 1)
    s = must(s, '"inLanguage":"zh-Hant"', f'"inLanguage":"{m.PAGE_LANG}"', 1)
    s = must(s, "page_lang:'zh-Hant'", f"page_lang:'{m.PAGE_LANG}'", 1)
    s = must(s, f"var URL_BASE='{BASE}';", f"var URL_BASE='{url}';", 1)
    s = must(s, 'data-lang-link="zh" aria-current="page">', 'data-lang-link="zh">', 1)
    s = must(s, f'data-lang-link="{lang}">', f'data-lang-link="{lang}" aria-current="page">', 1)
    s = must(s, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700">\n'
                '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700">', m.FONTS, 1)
    s = must(s, '--serif:"LXGW WenKai TC","Noto Serif TC","Songti TC",serif;', f'--serif:{m.SERIF};', 1)
    s = must(s, '--sans:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;', f'--sans:{m.SANS};', 1)
    s = must(s, 'src="img/', 'src="../img/')
    s = must(s, 'href="https://knittinghiyori.com/apps/sleep-rhythm/"', f'href="{m.APP_INTRO}"')

    # 城市（整個引號字串）
    for zh, tr in m.CITY.items():
        s = must(s, f"'{zh}',", f"'{tr}',")

    # 對照表：長的先換
    for zh, tr in sorted(m.PAIRS, key=lambda p: -len(p[0])):
        s = must(s, zh, tr)

    # 檢查：去掉註解後還有沒翻到的中文
    body = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    body = re.sub(r'/\*.*?\*/', '', body, flags=re.S)
    allowed = ''.join(tr for _, tr in m.PAIRS) + ''.join(m.CITY.values()) + json.dumps(
        json.load(open(HERE / f'diary.{lang}.json', encoding='utf-8')), ensure_ascii=False) + ''.join(
        str(v) for v in m.DIARY_FIX.values())
    left = sorted({r for r in CJK.findall(body) if r not in m.KEEP and r not in allowed and not re.fullmatch(r'[・、。～（）「」]+', r)})
    if left:
        ctx = []
        for r in left[:60]:
            i = body.find(r)
            ctx.append(f'{r}　…{body[max(0, i - 50):i + len(r) + 20]}…'.replace('\n', ' '))
        sys.exit(f'[{lang}] 還有沒翻到的中文：\n  ' + '\n  '.join(ctx))

    out = GAME / lang / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(s, encoding='utf-8')
    print(f'{lang}: {out.relative_to(GAME.parent)}（{len(s):,} 字元）')


if __name__ == '__main__':
    for lang in (sys.argv[1:] or ['en', 'ja']):
        build(lang)
