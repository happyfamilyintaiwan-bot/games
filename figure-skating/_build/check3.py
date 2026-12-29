"""核對翻譯：左右、內外刃、前後，中英日要一致。刻意寫得不同的句子列在 OK。執行：python3 check3.py"""
import re,pathlib
rows=[l for l in (pathlib.Path(__file__).parent/'翻譯.txt').read_text(encoding='utf8').split('\n') if not l.startswith('#')]
G={'左':(r'左(?!右)',r'\bleft\b',r'左(?!右)'),'右':(r'(?<!左)右',r'\bright\b(?! away)',r'(?<!左)右'),'外刃':('外刃',r'\boutside\b',r'アウト'),'內刃':('內刃',r'\binside\b',r'イン(?!ト)')}
n=bad=0
for b in re.split(r'\n{2,}','\n'.join(rows).strip('\n')):
    z,e,j=[re.sub('<[^>]*>','',x) for x in b.split('\n')]; n+=1
    for k,(a,c,d) in G.items():
        v=[bool(re.search(a,z)),bool(re.search(c,e,re.I)),bool(re.search(d,j))]
        if len(set(v))>1: bad+=1; print(k,v,'｜',z,'｜',e,'｜',j)
print(n,'組，要看一眼的',bad)
