"""首頁標題字型：只取首頁標題用到的字，做成小字型檔放在 /assets/fonts/。

什麼時候跑：首頁加卡片、改標題之後，在 games 資料夾執行
    python3 _template/home_fonts.py
只想檢查有沒有缺字（不改檔案）：
    python3 _template/home_fonts.py --check
忘了跑也不會壞：缺的字會用手機內建的字型顯示，只是看起來不一樣。
"""
import json, re, sys, urllib.parse, urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE, OUT = ROOT / 'index.html', ROOT / 'assets' / 'fonts'
FAMILY, WEIGHTS = 'Zen Maru Gothic', (500, 700)
TAGS = {'h1', 'h2', 'h3'}
CLASSES = {'stamp', 'kana', 'no', 'blog__title'}   # CSS 裡用 var(--jp) 的 class，新增時補在這裡
VOID = {'img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'path', 'rect', 'circle', 'line', 'use'}
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'


class Titles(HTMLParser):
    def __init__(self):
        super().__init__(); self.stack, self.chars = [], set()

    def handle_starttag(self, tag, attrs):
        if tag in VOID: return
        a = dict(attrs); cls = set((a.get('class') or '').split())
        hit = (tag in TAGS or bool(cls & CLASSES) or FAMILY in (a.get('font-family') or '')
               or {'card', 'soon'} <= cls)
        self.stack.append((tag, hit or bool(self.stack and self.stack[-1][1])))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag: del self.stack[i:]; break

    def handle_data(self, data):
        if self.stack and self.stack[-1][1] and self.stack[-1][0] not in ('script', 'style'):
            self.chars |= {c for c in data if c.isprintable() and not c.isspace()}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30).read()


def main():
    p = Titles(); p.feed(PAGE.read_text(encoding='utf-8'))
    text = ''.join(sorted(p.chars)); rec = OUT / 'home-title-chars.json'
    if '--check' in sys.argv:
        have = set(json.loads(rec.read_text(encoding='utf-8'))) if rec.exists() else set()
        lack = ''.join(c for c in text if c not in have)
        print('✅ 首頁標題字型不缺字' if not lack else f'❌ 缺字：{lack}，請跑 python3 _template/home_fonts.py')
        sys.exit(bool(lack))
    OUT.mkdir(parents=True, exist_ok=True)
    for w in WEIGHTS:
        css = get(f'https://fonts.googleapis.com/css2?family={FAMILY.replace(" ", "+")}:wght@{w}&text={urllib.parse.quote(text)}').decode()
        urls = re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css)
        assert len(urls) == 1, f'{w}：預期 1 個字型檔，拿到 {len(urls)} 個'
        data = get(urls[0]); assert data[:4] == b'wOF2', '不是 woff2'
        f = OUT / f'zen-maru-gothic-home-{w}.woff2'; f.write_bytes(data)
        print(f'✅ {f.relative_to(ROOT)}　{len(data) / 1024:.1f} KB')
    rec.write_text(json.dumps(text, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'共 {len(text)} 個字')


main()
