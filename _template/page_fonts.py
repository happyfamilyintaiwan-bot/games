"""遊戲內頁的輕量字型：把 Google 中文字型換成「只放這一頁用得到的字」的小檔，放在 /assets/fonts/p/。

- 內文黑體（Noto Sans TC／JP，粗細 700 以下）改用手機／電腦內建的字，不下載
- 標題、手寫、特粗字型保留：把這一頁原始碼（HTML＋它載入的 js／json）裡出現過的字全部放進去，
  所以遊戲進行中才出現的文字也有
- 一頁超過 LIMIT 個字（例：單字量很大的 JLPT）不做小檔，改成「不擋畫面」的載入方式
- 只處理有中日文 Google 字型的頁面；原本的字型設定記在標記裡，可以重複執行

什麼時候跑：新增遊戲、改了遊戲文字、或重跑某款遊戲的 _build 之後，在 games 資料夾執行（需要網路）
    python3 _template/page_fonts.py            全部頁面
    python3 _template/page_fonts.py morse-code 只做某個資料夾
只檢查有沒有缺字、有沒有漏做（不改檔案、不用網路）：
    python3 _template/page_fonts.py --check
"""
import hashlib, json, re, sys, urllib.error, urllib.parse, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'fonts' / 'p'
REC = OUT / 'files.json'      # 檔名 → 放了哪些字
LIMIT = 1700
CHUNK = 500      # 一次要太多字，Google 會改給整套字型；分成小份，瀏覽器用 unicode-range 只下載畫面用到的
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
CJK = re.compile(r'(?:Noto\+(?:Sans|Serif)\+(?:TC|JP)|LXGW|Zen\+|Iansui|Klee|Shippori|Chiron|Huninn|M\+PLUS|Dela)')
SHARED = {'fortune-slip'}   # 頁數很多、字大多重複的資料夾：整個資料夾共用一份，CSS 另外存成一個檔
SANS = re.compile(r'Noto\+Sans\+(?:TC|JP)(?::|$)')
PRE = r'(?:<link rel="preconnect" href="https://fonts\.(?:googleapis|gstatic)\.com"(?: crossorigin)?>\s*)*'
LINK = r'<link[^>]*href="https://fonts\.googleapis\.com/css2?\?[^"]*"[^>]*>'
BLOCK = re.compile(PRE + LINK + r'(?:\s*(?:' + LINK + r'|<link rel="preconnect" href="https://fonts\.(?:googleapis|gstatic)\.com"(?: crossorigin)?>))*')
REGION = re.compile(r'<!--HY-FONTS (.*?)-->.*?<!--/HY-FONTS-->', re.S)
ok = lambda c: c.isprintable() and not c.isspace() and ord(c) < 0x1f000   # 表情符號不在這些字型裡


def families(html):
    """這一頁原本的 Google 字型，例：['LXGW+WenKai+TC:wght@400;700', …]"""
    m = REGION.search(html)
    if m: return m.group(1).split('|')
    return [f for u in re.findall(r'href="https://fonts\.googleapis\.com/css2?\?([^"]*)"', html)
            for f in re.findall(r'family=([^&"]+)', u)]


def weights(fam):
    return [int(w) for w in re.findall(r'\d{3}', fam.split('@')[-1])] if '@' in fam else [400]


def drop(fam):
    return bool(SANS.match(fam)) and max(weights(fam)) <= 700


def page_chars(page, html):
    src = REGION.sub('', html)
    for s in re.findall(r'["\'(]([^"\'()\s<>]+?\.(?:js|json))(?:\?[^"\'()]*)?["\')]', html):
        if s.startswith('http'): continue
        p = (ROOT / s.lstrip('/')) if s.startswith('/') else (page.parent / s)
        if p.is_file(): src += p.read_text(encoding='utf-8', errors='ignore')
    src = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)) if not 0xd800 <= int(m.group(1), 16) < 0xe000 else '', src)
    return {c for c in src if ok(c)} | {chr(c) for c in range(0x21, 0x7f)}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()


def ranges(chars):
    """unicode-range：把連續的字合併成一段"""
    out = []
    for n in sorted(map(ord, chars)):
        if out and out[-1][1] == n - 1: out[-1][1] = n
        else: out.append([n, n])
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in out)


def fetch(fam, parts):
    """回傳 [(font-family, weight, style, 檔名, 這一份的字)]，字型檔寫進 OUT"""
    faces = []
    if not CJK.match(fam):   # 英文字型只要英文
        parts = [[c for p in parts for c in p if ord(c) < 0x2c00]]
    for part in parts:
        css = get(f'https://fonts.googleapis.com/css2?family={fam}&text={urllib.parse.quote("".join(sorted(part)))}').decode()
        blocks, seen = re.findall(r'@font-face \{(.*?)\}', css, re.S), {}
        if not blocks: continue   # 這個字型沒有這一份的字
        if len(blocks) > len(weights(fam)): raise ValueError(f'{fam}：Google 給了整套字型，請調小 CHUNK')
        for b in blocks:
            v = lambda k: re.search(k + r': ([^;]+);', b).group(1)
            url = re.search(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', b).group(1)
            if url not in seen:
                try:
                    data = get(url)
                except urllib.error.HTTPError as e:
                    raise ValueError(f'{fam}：字型檔拿不到（{e.code}），這一份開頭是 {"".join(part[:20])}，網址長 {len(url)}')
                if data[:4] != b'wOF2': raise ValueError(f'{fam}：不是 woff2')
                slug = re.sub(r'[^a-z0-9]+', '-', fam.split(':')[0].lower()).strip('-')
                seen[url] = f'{slug}-{hashlib.md5(data).hexdigest()[:8]}.woff2'
                (OUT / seen[url]).write_bytes(data)
            faces.append((v('font-family').strip("'\""), v('font-weight'), v('font-style'), seen[url], part))
    if not faces: raise ValueError(f'{fam}：沒有拿到字型')
    return faces


def split(html, chars):
    """拉丁字母和頁面上直接看得到的字放前面幾份，程式裡才有的字放後面"""
    seen = re.sub(r'<(script|style)[\s\S]*?</\1>|<!--[\s\S]*?-->|<[^>]+>', '', html)
    first = sorted(c for c in chars if c in seen or ord(c) < 0x2000)
    rest = sorted(set(chars) - set(first))
    return [g[i:i + CHUNK] for g in (first, rest) for i in range(0, len(g), CHUNK)]


def pages(only):
    for p in sorted(ROOT.glob('**/index.html')):
        rel = p.relative_to(ROOT)
        if rel.parts[0].startswith('_') or '_build' in rel.parts or '.git' in rel.parts or len(rel.parts) == 1: continue
        if only and rel.parts[0] not in only: continue
        html = p.read_text(encoding='utf-8')
        if any(CJK.match(f) for f in families(html)): yield rel, p, html


def face(name, w, style, file, part):
    return (f'@font-face{{font-family:"{name}";font-weight:{w};font-style:{style};font-display:swap;'
            f'src:url("/assets/fonts/p/{file}") format("woff2");unicode-range:{ranges(part)}}}')


def build_shared(folder, group):
    """整個資料夾共用：出現在越多頁的字放越前面，一般頁面只會下載前幾份"""
    count, fams = Counter(), []
    for rel, p, html in group:
        count.update(page_chars(p, html))
        fams += [f for f in families(html) if f not in fams]
    chars = [c for c, _ in sorted(count.items(), key=lambda x: (-x[1], x[0]))]
    parts, css, files = [chars[i:i + CHUNK] for i in range(0, len(chars), CHUNK)], [], {}
    for f in fams:
        if drop(f): continue
        for name, w, style, file, part in fetch(f, parts):
            css.append(face(name, w, style, file, part)); files[file] = ''.join(part)
    text = '\n'.join(css) + '\n'; (OUT / f'{folder}.css').write_text(text, encoding='utf-8')
    files[f'{folder}.css'] = ''.join(sorted(chars))
    link = f'<link rel="stylesheet" href="/assets/fonts/p/{folder}.css?v={hashlib.md5(text.encode()).hexdigest()[:8]}">'
    for rel, p, html in group:
        tag = f'<!--HY-FONTS {"|".join(families(html))}-->'
        new, n = (REGION if REGION.search(html) else BLOCK).subn(lambda m: f'{tag}\n{link}\n<!--/HY-FONTS-->', html, count=1)
        if n != 1: raise ValueError(f'{rel}：找不到字型設定')
        p.write_text(new, encoding='utf-8')
    return folder, files, len(chars)


def build(rel, p, html):
    fams, chars = families(html), page_chars(p, html)
    tag = f'<!--HY-FONTS {"|".join(fams)}-->'
    keep = [f for f in fams if not drop(f)]
    if len(chars) > LIMIT:
        u = [f'https://fonts.googleapis.com/css2?family={f}&amp;display=swap' for f in keep]
        body = ('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
                + '\n'.join(f'<link rel="stylesheet" href="{x}" media="print" onload="this.media=\'all\'">' for x in u)
                + '\n<noscript>' + ''.join(f'<link rel="stylesheet" href="{x}">' for x in u) + '</noscript>')
        files = {}
    else:
        css, files, parts = [], {}, split(REGION.sub('', html), chars)
        for f in keep:
            for name, w, style, file, part in fetch(f, parts):
                css.append(face(name, w, style, file, part))
                files[file] = ''.join(part)
        body = '<style>\n' + '\n'.join(css) + '\n</style>' if css else ''
    new, n = (REGION if REGION.search(html) else BLOCK).subn(lambda m: f'{tag}\n{body}\n<!--/HY-FONTS-->', html, count=1)
    if n != 1 or len(re.findall(r'(?<!<noscript>)<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>(?!</noscript>|<link)', REGION.sub('', new))):
        raise ValueError(f'{rel}：字型設定分散在好幾個地方，請手動處理')
    p.write_text(new, encoding='utf-8')
    return rel, files, len(chars)


def main():
    only = {a for a in sys.argv[1:] if not a.startswith('-')}
    rec = json.loads(REC.read_text(encoding='utf-8')) if REC.exists() else {}
    todo = list(pages(only))
    if '--check' in sys.argv:
        bad = 0
        for rel, p, html in todo:
            m = REGION.search(html)
            if not m: print(f'❌ {rel}　還在用整套 Google 字型'); bad += 1; continue
            need = page_chars(p, html)
            used = set(re.findall(r'/assets/fonts/p/([\w-]+\.(?:woff2|css))', m.group(0)))
            lack = need - {c for f in used for c in rec.get(f, '')}
            if used and (lack or not all((OUT / f).exists() for f in used)):
                print(f'❌ {rel}　缺字：{"".join(sorted(lack))[:40]}'); bad += 1
        print(f'共 {len(todo)} 頁，{bad} 頁要重跑' + ('：python3 _template/page_fonts.py' if bad else ''))
        sys.exit(bool(bad))
    OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(6) as ex:
        done = list(ex.map(lambda t: build(*t), [x for x in todo if x[0].parts[0] not in SHARED]))
    done += [build_shared(s, [x for x in todo if x[0].parts[0] == s]) for s in sorted(SHARED) if any(x[0].parts[0] == s for x in todo)]
    for _, files, _n in done: rec.update(files)
    used = {f for p in ROOT.glob('**/index.html') for f in re.findall(r'/assets/fonts/p/([\w-]+\.(?:woff2|css))', p.read_text(encoding='utf-8'))}
    used |= {f for c in OUT.glob('*.css') if c.name in used for f in re.findall(r'/assets/fonts/p/([\w-]+\.woff2)', c.read_text(encoding='utf-8'))}
    rec = {k: rec[k] for k in sorted(rec) if k in used}
    REC.write_text(json.dumps(rec, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    stale = [f.name for f in OUT.glob('*.woff2') if f.name not in used]
    for rel, files, n in done:
        print(f'✅ {rel}　{n} 字　{sum((OUT / f).stat().st_size for f in files) / 1024:.0f} KB' + ('' if files else '（不下載或不擋畫面）'))
    if stale: print('沒有用到的舊字型檔（可以丟垃圾桶）：', ' '.join(stale))


main()
