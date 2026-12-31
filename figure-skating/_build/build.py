"""產生六個頁面：index.html（去滑冰）、jumps/index.html（看比賽＋猜跳躍），英文在 en/、日文在 ja/。
來源網址讀 sources.md（研究筆記的來源節），文字翻譯讀 翻譯.txt，避免抄錯。執行：python3 build.py
PUBLISH=False 時不讓搜尋引擎收錄。2026-12-29 Zoe 決定上線（頁面寫明是愛好者整理、不能取代教練），改成 True。
頁面輸出到上一層（games repo 的 figure-skating/），遊戲站外框由 games_chrome.py 套上。"""
import re, html, json, pathlib, sys
PUBLISH=True
BASE='https://games.knittinghiyori.com/figure-skating/'   # registry 登記 game_id figure_skating（2026-12-29）
from games_chrome import wrap
D=pathlib.Path(__file__).parent
note=(D/'sources.md').read_text(encoding='utf8').split('## 六、來源')[1]
SRC={}
for l in note.split('\n'):
    m=re.match(r'\s*(?:- )?(\d+b?)\. (.+?)：(https?://\S+)(?: ；.*)?$',l.replace('- 18b','18b'))
    if m: SRC[m[1]]=(m[2],m[3])
# ---- 翻譯
TR={'en':{},'ja':{}}
rows=[l for l in (D/'翻譯.txt').read_text(encoding='utf8').split('\n') if not l.startswith('#')]
for b in re.split(r'\n{2,}','\n'.join(rows).strip('\n')):
    p=b.split('\n'); assert len(p)==3,('要剛好三行',p[:3])
    if p[0] in TR['en']: sys.exit('重複：'+p[0])
    TR['en'][p[0]],TR['ja'][p[0]]=p[1],p[2]
JS={n:(D/n).read_text(encoding='utf8') for n in('skate.js','clips.js','page.js')}
code=re.sub(r'/\*.*?\*/','',''.join(JS.values()),flags=re.S)
code=re.sub(r"'\"[^']*'",'',code)   # 字型名稱不是要翻的字
jskeys={a or b for a,b in re.findall(r"'([^'\n]*)'|\"([^\"\n]*)\"",code) if re.search(r'[\u3000-\u9fff・＋（]',a or b)}|{'・','119'}
jskeys-={'　'}
LOC={'zh':('zh-Hant','zh_TW',''),'en':('en','en_US','en/'),'ja':('ja','ja_JP','ja/')}
seen=set(jskeys)
def page(lang,kind):
    miss=[]; jp=kind=='jumps'
    depth=(lang!='zh')+jp; ix='' if PUBLISH else 'index.html'
    link=lambda l,k:('../'*depth+LOC[l][2]+('jumps/' if k=='jumps' else '')+ix) or './'
    def t(s):
        seen.add(s)
        if lang=='zh': return s.split('|')[0]
        if s not in TR[lang]: miss.append(s); return s
        return TR[lang][s]
    def foot(s):   # 會跟著旋轉方向對調的左右腳
        pat={'zh':r'左腳|右腳','ja':r'左足|右足','en':r'\b(?:left|right|Left|Right)\b(?= (?:foot|toe)|\.|,|$)'}[lang]
        return re.sub(pat,lambda m:f'<span data-foot="{m[0]}">{m[0]}</span>',s)
    used=[]
    def ref(*n):
        for x in map(str,n):
            assert x in SRC,x
            if x not in used: used.append(x)
        return f'<details class="ref"><summary>{t("來源 {n} 筆").replace("{n}",str(len(n)))}</summary><ul>'+''.join(f'<li><a href="{html.escape(SRC[x][1])}" target="_blank" rel="noopener"{"" if lang=="zh" else " lang=zh-Hant"}>{html.escape(SRC[x][0])}</a></li>' for x in map(str,n))+'</ul></details>'
    li=lambda a,g='ul':f'<{g}>'+''.join(f'<li>{t(x)}</li>' for x in a)+f'</{g}>'
    P=lambda s:f'<p>{t(s)}</p>'
    esc=lambda s:html.escape(re.sub('<.*?>','',s),quote=True)
    CTL=f'''<div class="ctl"><button type="button" class="pp">{t('暫停')}</button><button type="button" class="st" data-step="-1" aria-label="{t('上一格')}">‹</button><input type="range" min="0" step="0.01" value="0" aria-label="{t('動畫進度')}"><button type="button" class="st" data-step="1" aria-label="{t('下一格')}">›</button></div>'''
    VIEWS=[('side',t('側面')),('top',t('冰痕|按鈕')),('edge',t('刀刃|按鈕'))]
    views=lambda on:f'<div class="vw" role="group" aria-label="{t("從哪裡看")}">'+''.join(f'<button type="button" data-view="{a}" aria-pressed="{str(a==on).lower()}">{b}</button>' for a,b in VIEWS)+'</div>'
    def clip(k,title,text,src=(),var=None,hid='',turn=False):
        v=''
        if var: v=f'<div class="vw" role="group" aria-label="{t("選一種方法")}">'+''.join(f'<button type="button" data-var="{a}" aria-pressed="{str(i==0).lower()}">{t(b)}</button>' for i,(a,b) in enumerate(var))+'</div>'
        T=t(title)
        return f'''<section class="clip" id="{hid or 'm-'+k}" data-clip="{k}"{' data-turn' if turn else ''}><h3>{T}</h3>{v}<canvas role="img" aria-label="{esc(T)}{t('動畫')}"></canvas><p class="cap"></p>
{CTL}{foot(text) if turn else text}{ref(*src) if src else ''}</section>'''
    SIDE=lambda a,b:[(a,'往右倒'),(b,'往左倒')]
    fall=f'''<section id="fall" class="first"><h2>{t('第一課：先學怎麼跌')}</h2>
{P('上冰之前先學這個。快失去平衡時不要硬撐，<b>膝蓋彎、蹲低，往側邊倒</b>。先在家裡的軟墊上練，上冰後請老師在旁邊看。')}
{clip('fallBS','往後快跌倒',li(['<b>收下巴</b>，後腦才不會撞到冰。','膝蓋彎、坐低，往一邊的臀部倒，<b>不要直直坐到尾椎</b>。','手收在胸前，不要用手撐。'],'ol'),(52,18,19,29,34),SIDE('fallBS','fallBM'))}
{clip('fallF','往前快跌倒',li(['先蹲低，<b>不要往前撲</b>。','肩膀轉開，改成往側邊的臀部倒。','手收回來，不要打直去撐。'],'ol')+'<p class="wait">'+t('<b>說明：</b>美國 Learn to Skate USA 的教材寫一律往側邊倒。日本也有冰場教「手不撐冰、從臀部倒」。上課時照你的老師教的做。')+'</p>',(52,54,18,19,34),SIDE('fallF','fallFM'))}
{clip('upH','起身',li(['先確認沒有哪裡劇痛，再看兩邊有沒有人滑過來。','翻身，雙手和膝蓋撐地。也有人教先變成跪姿。','一腳踩到兩手中間，另一腳跟上，膝蓋彎著慢慢站起來。'],'ol'),(52,16,19,29,30,34),[('upH','雙手撐地'),('upK','單膝起身')],'getup')}
{clip('blades','跌倒後，避開別人的冰刀',P('手腳收回來，遠離自己和別人的冰刀。沒受傷就快點離開大家滑行的路線。'),(16,19,29,30,34,41))}</section>'''
    protect=f'''<section id="protect"><h2>{t('在冰上怎麼保護自己')}</h2>
{clip('gear','上冰前：穿好護具',P('安全帽和手套每次都戴，新手再加護腕、護膝、護肘，穿長袖長褲。有些冰場規定要戴，例如臺北小巨蛋規定安全帽和手套。'),(53,18,19,29,30,34,36,38,39))}
{clip('boot','上冰前：綁好冰鞋',P('腳跟先往後敲到底。貼腳但不能痛，腳踝那一段綁緊，<b>最上面兩個鞋鉤可以鬆一點</b>，腳踝才彎得下去。')+P('試一下：靴子後面和小腿之間，塞得進一根手指就可以。'),(53,19,29,30,36,40))}
{clip('rink','在冰上：看方向和人群',li(['<b>跟大家同一個方向滑。</b>動畫示範的是逆時針，每個冰場不一定一樣，先看現場規定。','控制速度，要隨時能停下或避開別人。','眼睛看前面，不邊滑邊用手機，不追逐。','先問現場人員，初學者在哪一區。']),(29,30,36,37,39,41,42,43))}
{clip('help','這些情況要停下來求助',li(['<b>馬上打 119：</b>撞到頭後昏倒叫不醒，或抽搐。','<b>去急診或打 119：</b>撞到頭後意識混亂、反覆嘔吐、看東西有問題、手腳麻或沒力。','<b>撞到頭但沒有不舒服：</b>當天也不要再滑，去給醫師檢查。','<b>手腳變形：</b>不要動它，去急診。','<b>腳不能踩、手腕痛到不能用：</b>停止滑冰，盡快就醫。'])+P('受傷要馬上告訴冰場人員。這一段是整理資料，不能代替醫師判斷。'),(34,36,41,44,45,46,47,48,49,50))}</section>'''
    lean=f'''<section class="clip" id="m-lean"><h3>{t('腳往哪邊倒，就踩到哪條刃')}</h3>
<canvas id="edgecv" role="img" aria-label="{esc(t('腳往哪邊倒，就踩到哪條刃'))}{t('動畫')}"></canvas>
<div class="vw"><button type="button" id="edgepp">{t('暫停')}</button><span role="group" aria-label="{t('哪隻腳')}"><button type="button" data-ef="L" aria-pressed="true">{t('左腳')}</button><button type="button" data-ef="R" aria-pressed="false">{t('右腳')}</button></span><span role="group" aria-label="{t('哪條刃')}"><button type="button" data-ee="I" aria-pressed="false">{t('內刃')}</button><button type="button" data-ee="" aria-pressed="false">{t('平刃')}</button><button type="button" data-ee="O" aria-pressed="true">{t('外刃')}</button></span></div>
<p class="mini">{t('你站在滑冰的人正後方看。傾斜的角度畫得比較誇張，方便看清楚。')}</p>
{ref(2,3,13)}</section>'''
    edge=f'''<section id="edge"><h2>{t('第二課：看懂冰刀、內刃和外刃')}</h2>
{clip('blade','冰刀長什麼樣子',P('冰刀底下中間有一條凹槽，左右各有一條邊。靠身體內側的是<b class="i">內刃</b>，外側的是<b class="o">外刃</b>。'),(2,3,13,14,15))}
{lean}</section>'''
    basics=f'''<section id="basics"><h2>{t('第三課：基礎動作')}</h2>
{P('照這個順序練，<b>會停再加速</b>。右上角的小圖是從上面看，冰刀留下的痕跡。上冰練習時請老師在旁邊。')}
{clip('stance','1. 站姿',P('膝蓋和腳踝微彎，手放在斜前方，抬頭看前面。腳踝不要往內倒。'),(52,54,16,17))}
{clip('march','2. 往前踏步',P('腳尖微微打開，小步小步踏。踏三、四步後，兩腳平行滑一下。'),(52,54,16))}
{clip('swizzle','3. 葫蘆步',P('兩腳一開一合往前滑，冰上會畫出葫蘆的形狀。兩腳不用分太開，大約一個腳掌長就好。'),(52,54,3,16))}
{clip('plow','4. 犁式停止',P('膝蓋彎，腳跟往外推，用<b class="i">內刃</b>把冰刮成雪，慢慢停下來。先扶著牆練刮冰。'),(52,54,17))}
{clip('onefoot','5. 單足滑行',P('一隻腳滑，另一隻腳抬起來，靠近滑行的腳。先試著慢慢數到三。'),(52,54,20,21,22))}
{clip('cross','6. 壓步（剪冰）',P('在弧線上，外側的腳跨過內側的腳。用來轉彎，也用來加速。動畫示範逆時針，另一個方向也要練。'),(52,54,3,'18b'))}
{clip('three','7. 轉三（3 字轉）',P('用同一隻腳轉身：往前變往後，外刃也換成內刃。動畫示範左腳外刃開始。'),(2,3,54),turn=True)}
{clip('mohawk','8. 摩合克步',P('換腳轉身：往前變往後，刃不變，還在同一條弧線上。動畫示範右腳內刃換到左腳內刃。'),(2,3,54),turn=True)}</section>'''
    mini=lambda k,s,plain='':f'<div><canvas data-mini="{k}"{plain} role="img" aria-label="{esc(t(s))}"></canvas><p>{foot(t(s))}</p></div>'
    J=[ # 代號 方向 滑行腳 刃 點冰腳
     ('axel','艾克索跳','Axel','A','向前','左腳','外刃','沒有','新聞也會寫：阿克塞爾跳　日文：<span lang="ja">アクセル</span>','<b>怎麼認：</b>面向前方跳起來，六種裡只有它這樣。落冰是背向，所以會多轉半圈。','<b>容易搞混：</b>華爾滋跳。起跳和落冰一樣，但只轉半圈。',(1,2,3,4,5,6,7,8)),
     ('toeloop','托路普跳','Toe Loop','T','向後','右腳','外刃','左腳','新聞也會寫：後外點冰跳　日文：<span lang="ja">トウループ</span>','<b>怎麼認：</b>六種裡只有它用左腳點冰。','<b>容易搞混：</b>Flip。也有點冰，但是用右腳點。先看是哪隻腳往後伸。',(1,2,3,5,6,7,8)),
     ('salchow','沙克跳','Salchow','S','向後','左腳','內刃','沒有','新聞也會寫：後內跳　日文：<span lang="ja">サルコウ</span>','<b>怎麼認：</b>沒有點冰。起跳時兩腳張開，像「八」字，另一隻腳從後面繞到前面。','<b>容易搞混：</b>Loop。也沒有點冰，但是兩腳像交叉。',(1,2,3,5,6,7,8)),
     ('loop','路普跳','Loop','Lo','向後','右腳','外刃','沒有','新聞也會寫：後外跳　日文：<span lang="ja">ループ</span>','<b>怎麼認：</b>沒有點冰。起跳前兩腳像交叉，身體像要坐進椅子。','<b>容易搞混：</b>Salchow。也沒有點冰，但是兩腳張開。',(1,2,3,5,6,7,8)),
     ('flip','菲力普跳','Flip','F','向後','左腳','內刃','右腳','新聞也會寫：後內點冰跳　日文：<span lang="ja">フリップ</span>','<b>怎麼認：</b>常常先往前滑，起跳前才突然轉成背向，再用右腳點冰。','<b>容易搞混：</b>Lutz。同樣左腳滑、右腳點冰，只差踩哪條刃。',(1,2,3,5,6,7,8,9)),
     ('lutz','勒茲跳','Lutz','Lz','向後','左腳','外刃','右腳','新聞也會寫：勾手跳　日文：<span lang="ja">ルッツ</span>','<b>怎麼認：</b>起跳前常會背向滑很長一段。弧線往一邊彎，跳起來卻往另一邊轉。','<b>容易搞混：</b>Flip。同樣左腳滑、右腳點冰，只差踩哪條刃。原本要跳 Lutz 卻倒向內刃，俗稱 flutz。',(1,2,3,5,6,7,8,9,11))]
    short=lambda e:t(e+'|短')
    cls=lambda e:'o' if e=='外刃' else 'i'
    table=f'''<h3 id="table">{t('一張表看六種跳躍')}</h3><div class="tw"><table><thead><tr><th scope="col">{t('跳躍')}</th><th scope="col">{t('起跳方向')}</th><th scope="col">{t('滑行腳和刃')}</th><th scope="col">{t('點冰')}</th></tr></thead><tbody>'''+''.join(f'<tr><th scope="row"><a href="#{j[0]}">{j[2] if lang=="zh" else t(j[1])}</a> <small>{j[3]}</small></th><td>{t(j[4])}</td><td>{foot(t(j[5]))}<br><b class="{cls(j[6])}">{short(j[6])}</b></td><td>{foot(t(j[7]))}</td></tr>' for j in J)+f'''</tbody></table></div><p class="mini">{t('代號會出現在轉播的計分畫面，前面的數字是圈數。例如 3Lz 是三圈 Lutz。')}</p>{ref(1,5,7,9)}'''
    ask=f'''<section id="ask" data-turn><h2>{t('用三個問題分出六種跳躍')}</h2>
<p>{foot(t('這一頁教你看比賽，不是教你跳。落冰都一樣：右腳外刃、向後。差別都在<b>起跳那一刻</b>，問三件事就能分出來。'))}</p>
<p><a href="{link(lang,'skate')}#fall">{t('要上冰的話，先學怎麼跌倒')}</a></p>
<p class="mini">{t('這裡以往左轉（逆時針）的選手為例。往右轉的選手，左腳和右腳全部相反，用畫面最上面的按鈕切換。')}</p>
<p class="mini"><button type="button" id="minipp" aria-describedby="minilb">{t('暫停')}</button> <span id="minilb">{t('小動畫')}</span></p>
<ol class="tree"><li><b>{t('起跳時是向前，還是向後？')}</b><div class="pair">{mini('axel','向前 → <a href="#axel">Axel</a>')}{mini('flip','向後 → <a href="#q2">看第 2 題</a>',' data-plain')}</div></li>
<li id="q2"><b>{t('另一隻腳有沒有點冰？')}</b><div class="pair">{mini('salchow','沒有，兩腳張開 → <a href="#salchow">Salchow</a>')}{mini('loop','沒有，兩腳像交叉 → <a href="#loop">Loop</a>')}</div>{P('有點冰 → <a href="#q3">看第 3 題</a>')}</li>
<li id="q3"><b>{t('哪隻腳點冰？滑行的腳踩哪條刃？')}</b><div class="pair three">{mini('toeloop','左腳點冰 → <a href="#toeloop">Toe Loop</a>')}{mini('flip','右腳點冰，踩內刃 → <a href="#flip">Flip</a>')}{mini('lutz','右腳點冰，踩外刃 → <a href="#lutz">Lutz</a>')}</div></li></ol>
{table}</section>'''
    def card(j):
        k,zh,en,code,dr,ft,ed,pk,names,see,mix,src=j; N=t(zh)
        h=f'{N}<span lang="en">{en}</span>' if lang=='zh' else N
        return f'''<section class="card" id="{k}" data-jump="{k}" data-turn><h3>{h}</h3><p class="nm">{t(names)}</p>
{views('side')}<canvas role="img" aria-label="{esc(N)}{t('動畫')}"></canvas><p class="cap"></p>{CTL}<button type="button" class="key">{t('停在起跳瞬間')}</button>
<dl><div><dt>{t('方向')}</dt><dd>{t(dr)}</dd></div><div><dt>{t('滑行腳')}</dt><dd>{foot(t(ft))}</dd></div><div><dt>{t('踩哪條刃')}</dt><dd class="{cls(ed)}">{t(ed)}</dd></div><div><dt>{t('點冰')}</dt><dd>{foot(t(pk))}</dd></div></dl>
<p>{foot(t(see))}</p><p>{foot(t(mix))}</p>
{ref(*src)}<p class="back"><a href="#ask">{t('回到三個問題')}</a><a href="#quiz">{t('猜跳躍')}</a></p></section>'''
    cmp_=f'''<section class="card" id="compare" data-jump="flip" data-two="lutz" data-turn><h2>{t('最難分的兩個：Flip 和 Lutz')}</h2>
<p>{foot(t('兩個都是左腳滑、右腳點冰。左右兩邊會在同一刻起跳，看弧線往哪邊彎。'))}</p>{views('top')}
<div class="two"><div><b class="i">{t('Flip：內刃')}</b><canvas role="img" aria-label="{esc(t('最難分的兩個：Flip 和 Lutz'))}"></canvas></div><div><b class="o">{t('Lutz：外刃')}</b><canvas aria-hidden="true"></canvas></div></div>
<p class="cap"></p>{CTL}<button type="button" class="key">{t('停在起跳瞬間')}</button>
{P('<b>冰痕：</b>Flip 的弧線和身體往同一個方向轉；Lutz 的弧線和身體方向相反。')}{ref(1,7,9,11)}</section>'''
    qz=lambda j:(f'{j[2]}<small>{j[1]}</small>' if lang=='zh' else t(j[1]))
    quiz=f'''<section id="quiz" data-turn><h2>{t('小遊戲：這是哪一種跳躍？')}</h2>
<p>{t('看動畫選答案。不計時，可以一直重播。選完會再播一次，圈出線索。')}</p>
<div class="qh"><b id="qn"></b><button type="button" id="qre">{t('重播')}</button></div><canvas id="qcv" role="img" aria-label="{t('猜跳躍')}{t('動畫')}"></canvas>
<div class="ans" role="group" aria-label="{t('猜跳躍')}">'''+''.join(f'<button type="button" data-ans="{j[0]}" data-name="{esc(j[2] if lang=="zh" else t(j[1]))}">{qz(j)}</button>' for j in J)+'''</div>
<div id="qres" role="status"></div>'''+''.join(f'<p data-why="{j[0]}" hidden>{foot(t(j[9]))}</p>' for j in J)+f'''<p><button type="button" id="qnext" class="key" hidden></button></p></section>'''
    season=f'''<section id="season"><h2>{t('接下來看哪場比賽')}</h2>
{P('花式滑冰每年 10 月開季，隔年 3 月的世界錦標賽收尾。冬季奧運四年一次，下一屆在 2030 年。')}
<ul class="cal">'''+''.join(f'<li><b>{t(d)}</b><span>{t(e)}</span></li>' for d,e in(('10～12 月','大獎賽：一季六站，成績最好的六位選手進總決賽。'),('2027/2/9～14','四大洲錦標賽（哈薩克阿斯塔納）：歐洲以外的選手參加，台灣也在這一區。'),('2027/3/17～21','世界錦標賽（芬蘭坦佩雷）：一季最重要的比賽。'),('2030 年','冬季奧運。')))+f'''</ul>
<p class="mini">{t('日期以國際滑冰總會（ISU）公告為準，每季更新。轉播時間請看各地的轉播單位。')}</p>{ref(55,56,57)}</section>'''
    watch=f'''<section id="watch"><h2>{t('看比賽，一次只看一件事')}</h2>
{P('比賽分兩天：短曲（短節目）約 2 分 40 秒，長曲（自由滑）約 4 分鐘，兩場分數加起來排名。動作很快，第一次看，挑一件事盯著看就好。')}
{li(['<b>起跳那一刻：</b>用下面的三個問題，猜這是哪一種跳躍。','<b>落冰乾不乾淨：</b>單腳落冰、順順滑出去，是好的落冰。晃動、手扶冰、兩腳落地，都會被扣執行分。','<b>計分字卡：</b>每做完一個動作，畫面角落的技術分會跳動。節目結束後，選手在等分區（kiss and cry）看總分。','<b>重播慢動作：</b>轉播常會重播跳躍，這時最好認。這一頁的動畫也可以按「停在起跳瞬間」練習。'],'ol')}{ref(58)}</section>'''
    SYM=[('q','差四分之一圈落冰','執行分會被扣'),('&lt;','轉不足：差超過四分之一圈','基礎分剩八成'),('&lt;&lt;','降級：差半圈以上','當成少一圈的跳躍計分'),('e','用錯刃','基礎分和執行分都會被扣'),('!','刃不清楚','執行分可能被扣'),('F','摔倒（單獨的 F）','執行分扣很多，總分也扣'),('x','節目後半段的跳躍','基礎分乘 1.1')]
    score=f'''<section id="score"><h2>{t('看懂計分板')}</h2>
<p class="board"><b>{t('總分')}</b> {'=' if lang=='en' else '＝'} {t('技術分（TES）')} {'+' if lang=='en' else '＋'} {t('節目內容分（PCS）')} {'−' if lang=='en' else '－'} {t('扣分')}</p>
<dl class="pts"><div><dt>{t('技術分（TES）')}</dt><dd>{t('每個跳躍、旋轉、步法都有基礎分，越難分數越高。裁判再打執行分（GOE），從 -5 到 +5，做得漂亮加分，失誤扣分。')}</dd></div><div><dt>{t('節目內容分（PCS）')}</dt><dd>{t('看整套節目，分三項：構成（編排）、表現、滑行技術。')}</dd></div><div><dt>{t('扣分')}</dt><dd>{t('摔倒、超時這類違規，直接從總分扣掉。')}</dd></div></dl>
<h3>{t('計分表上的符號')}</h3><div class="tw"><table class="sym"><thead><tr><th scope="col">{t('符號')}</th><th scope="col">{t('意思')}</th><th scope="col">{t('分數')}</th></tr></thead><tbody>'''+''.join(f'<tr><th scope="row"><code>{a}</code></th><td>{t(b)}</td><td>{t(c)}</td></tr>' for a,b,c in SYM)+f'''</tbody></table></div>
<div class="eg"><div><p class="sheet"><span>4Lz</span> <em>F</em></p><h4>{t('F 要看位置')}</h4>{P('連在數字後面的 F 是 Flip，例如 3F。<b>旁邊單獨的 F 是 fall，摔倒的意思。</b>執行分會扣很多，第一次摔倒還會從總分再扣 1 分。')}</div>
<div><p class="sheet"><span>3F</span> <em>x</em></p><h4>{t('x 是加成，不是打叉')}</h4>{P('排在節目後半段的跳躍比較累，<b>基礎分乘 1.1</b>。例如三圈 Flip 從 5.30 變成 5.83。短曲最多一個跳躍動作有加成，長曲最多三個。')}</div></div>
{P('還記得 Flip 和 Lutz 嗎？Lutz 起跳時倒向內刃（俗稱 flutz），計分表就會寫 <b>3Lz e</b>，意思是技術裁判判定用錯刃。')}
{P('代號怎麼讀：3Lz 是三圈 Lutz，3Lz+3T 是三圈 Lutz 接三圈 Toe Loop 的連跳。')}
<p class="mini">{t('計分細則每一季都會微調，這裡只整理看比賽用得到的基本概念。')}</p>{ref(58,59,60,61)}<p class="back"><a href="#symquiz">{t('做 10 題猜符號')}</a></p></section>'''
    SQ=[ # 計分表片段 答案 題目 選項 解說（查證見 PR 說明；規則依 2026-27 賽季）
     ('3Lz', 1, '這是哪一種跳躍？', ['三圈 Loop', '三圈 Lutz', '三圈 Flip'], '數字是圈數，Lz 是 Lutz。Loop 寫成 Lo，Flip 寫成 F。'),
     ('3Lz+3T', 0, '中間的加號是什麼意思？', ['接連跳了兩個跳躍', '同一個跳躍跳了兩次', '裁判多給了 3 分'], '這是連跳：三圈 Lutz 落冰後，馬上接三圈 Toe Loop。'),
     ('3F q', 2, '旁邊的 q 是什麼意思？', ['起跳時用錯刃', '落冰時手扶冰', '剛好差四分之一圈'], 'q 是 quarter，四分之一的意思。基礎分照算，執行分會被扣。'),
     ('3A&lt;', 0, '旁邊的 &lt; 是什麼意思？', ['轉不足，差超過四分之一圈', '跳得不夠高', '比上一位選手低分'], '差超過四分之一圈、但不到半圈，就會標 &lt;。基礎分只剩八成。'),
     ('3Lz&lt;&lt;', 1, '這一跳的基礎分怎麼算？', ['完全不給分', '當成兩圈 Lutz', '當成三圈 Flip'], '&lt;&lt; 代表差半圈以上，叫做降級。基礎分用少一圈的跳躍來算。'),
     ('3Lz e', 2, '旁邊的 e 是什麼意思？', ['落冰時兩腳著地', '圈數不夠', '起跳時用錯刃'], 'e 是 edge，刀刃的意思。Lutz 要踩外刃起跳，這一跳踩成內刃，基礎分和執行分都會被扣。'),
     ('3F!', 0, '旁邊的 ! 是什麼意思？', ['起跳的刃不夠清楚', '跳得特別漂亮', '這一跳不算分'], '驚嘆號不是稱讚。基礎分不變，但裁判打執行分時會扣。'),
     ('4Lz F', 1, '旁邊單獨的 F 是什麼意思？', ['後面又接了一個 Flip', '摔倒了', '拿到滿分'], '單獨的 F 是 fall，摔倒的意思。執行分會扣很多，第一次摔倒還會從總分再扣 1 分。'),
     ('3F x', 2, '旁邊的 x 是什麼意思？', ['跳錯了，不算分', '同一種跳躍重複了', '排在後半段，分數有加成'], '後半段體力比較差，所以基礎分乘 1.1。短曲最多一個跳躍動作有加成，長曲最多三個。'),
     ('3Lz&lt;\u30003Lz q\u30003Lz&lt;&lt;', 1, '同樣是三圈 Lutz，哪一個基礎分最高？', ['3Lz&lt;', '3Lz q', '3Lz&lt;&lt;'], 'q 的基礎分不變，&lt; 剩八成，&lt;&lt; 只算兩圈 Lutz 的分數。')]
    symquiz=f'''<section id="symquiz"><h2>{t('小測驗：計分表上的符號是什麼意思？')}</h2>
<p>{t('看計分表選答案，一共 10 題，不計時。例子是編的，不是真實選手的成績。')}</p><p class="qh"><b id="sn"></b></p>'''+''.join(f'''<div class="sq" data-ok="{a}"{' hidden' if i else ''}><p class="sheet">{c}</p><p class="sqq"><b>{t(q)}</b></p>
<div class="ans" role="group" aria-label="{t(q)}">'''+''.join(f'<button type="button">{o if re.match("[0-9]",o) else t(o)}</button>' for o in os_)+f'''</div><p class="sqw" hidden>{t(x)}</p></div>''' for i,(c,a,q,os_,x) in enumerate(SQ))+f'''<div id="sres" role="status"></div><p><button type="button" id="snext" class="key" hidden></button></p><p class="back"><a href="#score">{t('回到符號表')}</a></p></section>'''
    more=lambda k,s:f'<p class="more"><a href="{link(lang,k)}">{t(s)} →</a></p>'
    if jp: body=season+watch+ask+f'<section id="edge">{lean}</section>'+''.join(map(card,J))+cmp_+score+symquiz+quiz+more('skate','要上冰的話，先學怎麼跌倒')
    else: body=fall+protect+edge+basics+more('jumps','接著看：六種跳躍怎麼分')
    if lang!='zh': body+=f'<p class="mini">{t("來源名稱以中文整理，連結會開到原網頁。")}</p>'
    used=[x for x in used if html.escape(SRC[x][1]) in body]   # 只留這一頁真的有列出的來源
    # ---- 頁首
    title=t('花式滑冰六種跳躍怎麼分？Axel、Lutz、Flip 動畫圖解' if jp else '滑冰新手圖解｜怎麼跌倒、起身、停下來（動畫）')
    desc=t('用三個問題分出 Axel、Lutz、Flip、Loop、Salchow、Toe Loop。每種跳躍都有動畫，可以放慢、停在起跳瞬間，最後用小遊戲測試自己看不看得出來。' if jp else '第一次滑冰先看這頁：快跌倒時怎麼倒、怎麼起身、冰鞋怎麼綁、怎麼停。每個動作都有動畫，可以暫停、放慢、一格一格看，附資料來源。')
    tag,og,sub=LOC[lang]; tail='jumps/' if jp else ''; url=BASE+sub+tail
    ld={'@context':'https://schema.org','@type':'Article','headline':title,'description':desc,'inLanguage':tag,'url':url,'mainEntityOfPage':url,'isAccessibleForFree':True,'author':{'@type':'Organization','name':'編織日和 Knitting Hiyori','url':'https://knittinghiyori.com/'},'publisher':{'@type':'Organization','name':'編織日和 Knitting Hiyori','url':'https://knittinghiyori.com/'},'citation':[SRC[x][1] for x in used]}
    head=('' if PUBLISH else '<meta name="robots" content="noindex">\n')+f'<title>{html.escape(title)}</title>\n<meta name="description" content="{esc(desc)}">\n<link rel="canonical" href="{url}">\n'+''.join(f'<link rel="alternate" hreflang="{LOC[l][0]}" href="{BASE+LOC[l][2]+tail}">\n' for l in LOC)+f'<link rel="alternate" hreflang="x-default" href="{BASE+tail}">\n<meta property="og:type" content="article">\n<meta property="og:url" content="{url}">\n<meta property="og:locale" content="{og}">\n<meta property="og:site_name" content="編織日和 Knitting Hiyori">\n<meta property="og:title" content="{esc(title)}">\n<meta property="og:description" content="{esc(desc)}">\n<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>'
    toc=[('season','賽事'),('watch','看什麼'),('ask','三個問題'),('table','總表'),('edge','內刃外刃'),('axel','六種跳躍'),('compare','Flip 和 Lutz'),('score','計分板'),('symquiz','猜符號'),('quiz','猜跳躍')] if jp else [('fall','先學跌倒'),('getup','起身'),('protect','保護自己'),('edge','內刃外刃'),('basics','基礎動作')]
    names={'zh':'中文','en':'English','ja':'日本語'}
    items=''.join(f'<li><a href="#{a}">{t(b)}</a></li>' for a,b in toc)
    tabs=''.join(f'<a href="{link(lang,k)}"{" aria-current=page" if k==kind else ""}>{t(s)}</a>' for k,s in(('jumps','我在看比賽'),('skate','我要去滑冰')))
    header=f'''<nav class="langs" aria-label="{t('語言')}">'''+''.join(f'<a href="{link(l,kind)}" lang="{LOC[l][0]}" hreflang="{LOC[l][0]}"{" aria-current=page" if l==lang else ""}>{names[l]}</a>' for l in LOC)+f'''</nav>
<nav class="go" aria-label="{t('兩個頁面')}">{tabs}</nav>
<h1>{t('看懂六種跳躍' if jp else '滑冰新手圖解')}<span>{t('用三個問題，看比賽就分得出來' if jp else '先學怎麼跌倒，再學怎麼滑')}</span></h1>
<p class="mini">{t('這是滑冰愛好者整理的圖解，<b>不能取代教練。</b>要上冰學滑冰，請找教練上課。動畫是示意圖，整理自滑冰協會教材、研究和醫療網站。')}</p>
<nav aria-label="{t('目錄')}"><ul class="toc">{items}</ul></nav>'''
    setb=f'''<details id="menu"><summary>{t('目錄|按鈕')}</summary><ul>{items}</ul></details><button type="button" id="slow" data-on="1">{t('慢動作：開')}</button><div id="dir" role="group" aria-label="{t('旋轉方向')}"><button type="button" data-mir="0" aria-pressed="true">{t('往左轉')}</button><button type="button" data-mir="1" aria-pressed="false">{t('往右轉')}</button></div>'''
    i18n='' if lang=='zh' else 'const I18N='+json.dumps({k:TR[lang][k] for k in sorted(jskeys) if k in TR[lang]},ensure_ascii=False,separators=(',',':'))+';'
    miss+=[k for k in jskeys if lang!='zh' and k not in TR[lang]]
    if miss: sys.exit(lang+' 少翻：\n'+'\n'.join(dict.fromkeys(miss)))
    out=(D/'template.html').read_text(encoding='utf8')
    for a,b in (('<!--LANG-->',tag),('<!--HEAD-->',head),('<!--HEADER-->',header),('<!--SET-->',setb),('<!--BODY-->',body),('/*I18N*/',i18n),('/*SKATE*/',JS['skate.js']),('/*CLIPS*/',JS['clips.js']),('/*PAGE*/',JS['page.js'])): out=out.replace(a,b)
    if jp: out=out.replace('<body>','<body class="watch">',1)
    out=wrap(out,lang,'jumps' if jp else 'skate',url,title,desc)
    f=D.parent/sub/tail/'index.html'; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(out,encoding='utf8')
    print(lang,kind,'來源',len(used),'個；',round(len(out.encode())/1024),'KB')
for l in LOC:
    for k in('skate','jumps'): page(l,k)
un=[k for k in TR['en'] if k not in seen]
if un: print('沒用到的翻譯：',un)
