"""把星星資料和程式合成一個 index.html。
用法：python3 build.py [星圖資料夾]（有給資料夾才重做 stars.js）
資料：github.com/ofrohn/d3-celestial 的 stars.6.json、constellations.lines.json（BSD-3）"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(here, p), encoding='utf8').read()
if len(sys.argv) > 1:
    d = sys.argv[1]
    out = []
    for f in json.load(open(os.path.join(d, 'stars.6.json')))['features']:
        ra, dec = f['geometry']['coordinates']; m = f['properties']['mag']
        if m <= 5.5 and dec > -66:
            bv = f['properties']['bv']
            out.append((m, [f['id'], round((ra % 360) * 100), round(dec * 100), round(m * 100), round(float(bv or 0) * 100)]))
    out.sort(key=lambda x: x[0])
    lines = {f['id']: f['geometry']['coordinates'] for f in json.load(open(os.path.join(d, 'constellations.lines.json')))['features'] if f['id'] in ('Ori', 'CMa', 'CMi')}
    js = 'const STARS=' + json.dumps([v for _, r in out for v in r], separators=(',', ':')) + ';\nconst LINES=' + json.dumps(lines, separators=(',', ':')) + ';\n'
    open(os.path.join(here, 'stars.js'), 'w').write(js)
    print('stars', len(out))
lic = '/* Star data: d3-celestial\n' + rd('LICENSE-d3-celestial.txt') + '\n*/\n'
html = rd('page.html').replace('/*CSS*/', rd('style.css')).replace('/*JS*/', lic + rd('stars.js') + rd('game.js'))
open(os.path.join(here, '..', 'index.html'), 'w', encoding='utf8').write(html)
print('index.html', len(html))
