"""中國結教室：由一份資料產生入口頁和每個結的頁面。跑法：python3 chinese-knot/_build/pages.py
加一個結：1. knots.js 加路線並跑 _build/test.js  2. 下面 P 加一筆  3. ORDER 加上它  4. 重跑。
外框（追蹤、廣告、頁尾、樣式）在 template.html；各資料夾的 index.html 都是產生的，不要直接改。"""
import re,json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;T=(R/'_build/template.html').read_text();SITE='https://games.knittinghiyori.com';IMG=lambda k:f'{SITE}/assets/og-knot-{k}.jpg'
V=dict(cord=6,cord3=1,knots=9,draw=1,game=12,hub=1,size=1)
L=lambda u,t:f'<a href="{u}" target="_blank" rel="noopener" data-cta="source_link" data-cta-type="other">{t}</a>'
G=lambda u,t,c='knot_link':f'<a href="{u}" data-cta="{c}" data-cta-type="game">{t}</a>'
MAIL='<a href="mailto:newsletters@knittinghiyori.com?subject=%E4%B8%AD%E5%9C%8B%E7%B5%90%E5%9C%96%E8%A7%A3%E5%9B%9E%E9%A5%8B" data-cta="feedback_email" data-cta-type="other">newsletters@knittinghiyori.com</a>'
PLAY=re.sub(r'\n\s*','\n','''<p><span id="intro"></span><a href="/chinese-knot/#basics">第一次打？先看基本功</a></p>
<div class="modes" role="group" aria-label="玩法"><button type="button" data-mode="watch">看動畫</button><button type="button" data-mode="slow">慢動作</button><button type="button" data-mode="play">換你拉線</button></div>
<div class="stage"><canvas id="cv" role="img" aria-label=""></canvas><p class="cap" id="cap" aria-live="polite"></p></div>
<div class="row" id="ctl"><button type="button" id="pp">暫停</button><input type="range" id="bar" min="0" max="1" step="0.001" value="0" aria-label="動畫進度"></div>
<div id="play" hidden>
<div class="pick" id="pick"><button type="button" data-pick="1">壓<small>從上面過</small></button><button type="button" data-pick="0">挑<small>從下面過</small></button></div>
<div class="more"><button type="button" id="walk">幫我走到交叉口</button><button type="button" id="pull">拉緊</button><button type="button" id="again">重來</button><button type="button" id="next" hidden></button></div>
</div>''')
SHARE_CXE='https://www.cxe.com.tw/tutorials/'
CORD='<ul><li>第一次練習用 4 號韓國絲（粗約 3mm），比較好看清楚；熟了再換 5 號（粗約 2mm）。</li><li>剪刀。</li>%s</ul>'
FOLD='先把線對折，折起來的地方朝上。左邊那段叫 b，右邊那段叫 a。'
TRIED='我照著這頁，用真的線打過。頁面還沒有中國結老師審訂，發現錯誤請寫信到 '+MAIL+'。'
DRAFT='步驟對照過下面的教學。頁面還沒有中國結老師審訂，發現錯誤請寫信到 '+MAIL+'。'
CORDSRC='<li>線材和收尾：'+L('https://www.cxe.com.tw/articles/chinese-knot-cord-guide/','承薪的線材對照')+'、'+L('https://www.cxe.com.tw/articles/chinese-knot-beginner-tools/','新手工具清單')+'</li>'
# 線材連結：Alison 的蝦皮聯盟短網址，要換就改這裡
SHOPEE={'4':('https://s.shopee.tw/5frLb9TFSr','4 號紅線・粗約 3mm'),'5':('https://s.shopee.tw/A00Kkqy6t2','5 號紅線・粗約 2mm'),'72':('https://s.shopee.tw/907nMiwrcH','72 號玉線・粗 0.8mm')}
BUY=lambda n:f'<a href="{SHOPEE[n][0]}" target="_blank" rel="sponsored nofollow noopener" data-cta="material_{n}" data-cta-type="shopee">{SHOPEE[n][1]}（蝦皮）→</a>'
def gear(head,text,ns,more=True):
    return f'''<aside class="gear" aria-label="中國結的線">
<p><b>{head}</b></p>
<p>{text}{'不確定買哪一種，看'+G('/chinese-knot/cord/','線的粗細怎麼選')+'。' if more else ''}</p>
<p class="buy">{''.join(BUY(n) for n in ns)}</p>
<p class="disc">這是蝦皮聯盟連結。透過連結購買，本站會獲得分潤，你付的價格不變。</p>
</aside>
'''
GEAR=gear('還沒有線？','第一次練習買 4 號，看得最清楚；想做小一點，再換 5 號。',['4','5'])
ORDER=['coin','link','button','clover']
P={
'coin':dict(name='雙錢結',lv='入門・從這個開始',card='像兩枚銅錢疊在一起',en='Double coin knot',ja='淡路結び（あわじむすび）',
 title='雙錢結打法圖解｜新年中國結的第一個結',h1='雙錢結：兩枚疊在一起的銅錢',
 desc='雙錢結怎麼打？看動畫和慢動作，再自己拖線選「壓」或「挑」，選錯會告訴你為什麼。只有八個交叉，適合第一次打中國結的人，學會就能做新年小吊飾。免費，手機也能玩。',
 ogd='八個交叉，一上一下，就會變成兩枚相疊的銅錢。',share='雙錢結看起來像兩枚銅錢，過年打一個試試 ',start=FOLD,after='線先放鬆，交叉都對了再拉緊。',
 use='新年小吊飾的主角。也可以單獨打一個，綁在紅包袋或禮物上；學會後，再多兩步就是鈕扣結。',tight='',prep=CORD%'',
 err=['<b>壓和挑弄反。</b>雙錢結的每一條線都是一上一下輪流。連續兩次都在上面，就是那裡錯了。','<b>太早拉緊。</b>還有交叉沒穿完就拉，圈會散掉。先放鬆，全部穿好再拉。','<b>左右不一樣大。</b>不要只拉線尾，從結的中間順著線一點一點推過去。'],
 src=[SHARE_CXE+'diy-5/|承薪串珠中國結圖解','https://chineseknotting.org/coin/howto2/|Chinese Knotting'],check=TRIED),
'link':dict(name='雙聯結',lv='入門',card='小小一顆，讓別的結不會鬆開',en='Double connection knot',ja='双聯結び',
 title='雙聯結打法圖解｜固定中國結吊飾的小結',h1='雙聯結：把結固定住的小幫手',
 desc='雙聯結怎麼打？看動畫了解兩個圈怎麼扣在一起，再自己拖線選「壓」或「挑」，選錯會告訴你為什麼。做中國結吊飾時，用它固定上面和下面。免費，手機也能玩。',
 ogd='兩個小圈扣在一起，別的結就不會鬆開。',share='做中國結吊飾，一定會用到的雙聯結，看動畫就懂 ',start=FOLD,after='線先放鬆，交叉都對了再拉緊。',
 use='放在主要的結上面和下面，讓它不會鬆開。新年小吊飾就用了兩個；要串珠子時，也可以打在珠子兩邊擋住。',tight='',prep=CORD%'',
 err=['<b>兩個圈繞的方向不同。</b>這樣兩個圈扣不攏，從第 3 步開始，照圖重繞 b 線。','<b>太早拉緊。</b>還有交叉沒穿完就拉，圈會散掉。先放鬆，全部穿好再拉。'],
 src=[SHARE_CXE+'diy-3/|承薪串珠中國結圖解','https://chineseknotting.org/connection/howto2x2/|Chinese Knotting'],check=TRIED),
'button':dict(name='鈕扣結',lv='進階・先會雙錢結',card='平平的結，收成一顆圓球',en='Chinese button knot',ja='釈迦結び（しゃかむすび）',
 title='鈕扣結打法圖解｜先打雙錢結，再收成圓球',h1='鈕扣結：平平的結，怎麼收成一顆球？',
 desc='鈕扣結怎麼打？前半段就是雙錢結，後半段兩條線尾各繞半圈，從下面鑽到正中央。看動畫把平面的結收成圓球，再自己拖線選「壓」或「挑」，附步驟圖和常見錯誤。免費，手機也能玩。',
 ogd='前半段就是雙錢結。看它從平平的一片，收成一顆圓球。',share='鈕扣結是怎麼從平平的一片變成圓球的？看動畫，再自己拉一次 ',
 start='線的中間掛在食指背面，兩段線從手指兩側繞到手心這一面。畫面上方那段叫 b，下方那段叫 a。',after='前三步就是'+G('/chinese-knot/coin/','雙錢結')+'，還不熟可以先練那一頁。',
 use='當衣服的布鈕扣，或手環的扣頭：一端打鈕扣結，另一端留一個圈套住它。',
 tight='<h2>收成圓球的訣竅</h2><ol><li>先不要用力拉。確認兩條線尾都從正中央穿出來，掛圈在另一面。</li><li>一手拉住掛圈，一手拉住兩條線尾，同時把結的邊緣往掛圈那邊推，平平的一片就會包起來。</li><li>變成球以後，從掛圈開始，順著線把鬆的地方一段一段推到線尾。不要只拉線尾。</li></ol>',
 prep=CORD%'<li>鑷子或鉤針。收緊時掛圈被拉進球裡，可以用它勾出來。</li>',
 err=['<b>線尾沒有從正中央出來。</b>穿到旁邊的洞，收緊時會歪一邊。','<b>忘了壓過另一條線的起頭。</b>線尾繞半圈時，要先從起頭那段線的上面過，再鑽到結的下面。','<b>一次就拉到底。</b>有的地方會太緊，有的地方太鬆。先收成鬆鬆的球，再慢慢推。','<b>掛圈不見了。</b>掛圈太小會被吃進球裡，一開始留大一點。'],
 src=['https://chineseknotting.org/button/howto1/|Chinese Knotting',SHARE_CXE+'diy-4/|承薪串珠中國結圖解','https://chineseknot.net/zh-hant/tutorials/basic-knots/button-knot/|chineseknot.net'],check=DRAFT),
'clover':dict(name='酢漿草結',lv='進階',card='三個耳朵，像一片酢漿草',en='Cloverleaf knot',ja='几帳結び（きちょうむすび）',srcnote='<li>最後鎖住的那一步，承薪的圖上下相反，打出來是稍微不同的結。這一頁照 Chinese Knotting 的做法。</li>',
 title='酢漿草結打法圖解｜三個耳朵的中國結',h1='酢漿草結：三個圈，長出三片葉子',
 desc='酢漿草結怎麼打？看動畫了解每個圈怎麼穿過前一個圈，再自己拖線選「壓」或「挑」，選錯會告訴你為什麼。附步驟圖、收緊方法和常見錯誤。免費，手機也能玩。',
 ogd='每個圈都穿過前一個圈，最後長出三片圓圓的葉子。',share='酢漿草結的三片葉子是怎麼長出來的？看動畫，再自己拉一次 ',
 start='先把線對折，折起來的地方朝上，它會變成最上面的耳朵。左邊那段叫 a，右邊那段叫 b。',after='這裡是用線尾一路穿完。真的打的時候，也可以先把線折成一個圈，直接塞進前一個圈，結果一樣。',
 use='形狀像花，適合綁在禮物、髮圈或書籤上。',
 tight='<h2>收緊的訣竅</h2><ol><li>先把三個耳朵和兩條線尾，往五個方向各拉一點，讓中間先扣住。</li><li>中間扣緊以後，再調耳朵。從一條線尾開始，順著線把鬆的地方推過去。</li><li>三個耳朵調成一樣大。中間鬆掉的話，先收緊中間，再繼續調。</li></ol>',
 prep=CORD%'<li>珠針和泡棉板（可以不用）。圈容易跑掉的話，用珠針固定。</li>',
 err=['<b>圈沒有真的穿過去。</b>只是疊在上面，一拉就散。穿圈時要一條線壓、一條線挑。','<b>最後的線尾沒有繞回來。</b>b 線尾出去再回來，兩次都要穿過第三個圈，才會把第一個圈鎖住。','<b>先拉耳朵。</b>中間還沒扣住就拉耳朵，圈會被抽掉。','<b>三個耳朵不一樣大。</b>一次只調一個，順著線往線尾推。'],
 src=['https://chineseknotting.org/flower/howto4.html|Chinese Knotting',SHARE_CXE+'diy-6/|承薪串珠中國結圖解','https://chineseknot.net/zh-hant/tutorials/basic-knots/three-loop-clover-knot/|chineseknot.net'],check=DRAFT),
'charm':dict(name='新年小吊飾',lv='會用到：雙錢結、雙聯結',card='一條紅線就能做。掛門把、掛包包，或綁在紅包上',
 title='新年中國結吊飾教學｜兩個結做一個春節小吊飾',h1='新年小吊飾：兩個結，做一個過年的吊飾',
 desc='過年想自己做中國結吊飾？只要會雙錢結和雙聯結，就能用一條紅線做一個新年小吊飾。看動畫照順序打，附步驟圖、要買的線和線頭收尾。免費，手機也能看。',
 ogd='只要會兩個結，就能用一條紅線做過年的小吊飾。',share='過年前自己做一個中國結小吊飾，只要會兩個結 ')}
NEXT={'coin':'link','link':'charm','button':'clover','clover':None,'charm':'button'}
def card(k,wide=False):
    d=P[k];return f'<li><a href="/chinese-knot/{k}/" data-card="{k}" data-cta="{"make" if k=="charm" else "knot"}_card" data-cta-type="game"><canvas aria-hidden="true"></canvas><b>{d["name"]}</b><span>{d["card"]}</span><span class="lv">{d["lv"]}</span></a></li>'
def write(path,main,page,scripts,d,name,img_alt,body='',crumb=None):
    url=SITE+path;t=T
    s=''.join(f'<script src="{"/lib/hy-cord" if n in ("cord","cord3") else "/chinese-knot"}/{n}.js?v={V[n]}"></script>\n' for n in scripts[:-1])+f'<script>window.KNOT_PAGE={json.dumps(page,ensure_ascii=False)}</script>\n<script src="/chinese-knot/{scripts[-1]}.js?v={V[scripts[-1]]}"></script>'
    c='' if not crumb else '<script type="application/ld+json">\n'+json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":n+1,"name":a,"item":b} for n,(a,b) in enumerate(crumb)]},ensure_ascii=False)+'\n</script>\n'
    for a,b in dict(TITLE=d['title'],DESC=d['desc'],H1=d['h1'],OGD=d['ogd'],ALT=img_alt,URL=url,IMG=IMG(page.get('id') or 'hub'),NAME=name,CRUMB=c,BODY=body,MAIN=main,SCRIPTS=s).items():t=t.replace('{{'+a+'}}',b)
    assert '{{' not in t; f=R/path.replace('/chinese-knot/','',1)/'index.html';f.parent.mkdir(exist_ok=True);f.write_text(t);print(path,len(t))
def ul(x):return '<ul>'+''.join('<li>'+e+'</li>' for e in x)+'</ul>'
for k in ORDER+['charm']:
    d=P[k];nx=NEXT[k];page=dict(id=k,path=f'/chinese-knot/{k}/',share=d['share'],next=[('做新年小吊飾' if nx=='charm' else '下一個：'+P[nx]['name']),f'/chinese-knot/{nx}/'] if nx else ['看所有的結','/chinese-knot/'])
    after='<h2>接下來</h2>\n<p>'+(G(f'/chinese-knot/{nx}/',page['next'][0])+'，或' if nx else '')+G('/chinese-knot/','看所有的結')+'。</p>\n'
    head=f'<a class="back" href="/chinese-knot/" data-cta="knot_hub" data-cta-type="game">← 所有的中國結</a>\n<h1 id="top">{d["h1"]}</h1>\n'
    if k=='charm':
        need='、'.join(G(f'/chinese-knot/{n}/',P[n]['name']) for n in ('coin','link'))
        main=head+f'''<p class="note">還不會打？先學這兩個結：{need}。</p>
<div id="game">
{PLAY}
</div>
<h2>照著打一次：<span id="sname"></span></h2>
<p>真的做的時候，只用一條線對折，所以整個吊飾是同一個顏色。</p>
<ol class="steps" id="steps"></ol>
<h2>要準備什麼</h2>
<ul><li>5 號韓國絲（粗約 2mm），適合小吊飾；第一次練習可以改用 4 號（粗約 3mm），比較好看清楚。</li><li>剪刀。</li><li>打火機，或中國結用縫針。</li></ul>
{gear('還沒有線？','做小吊飾買 5 號，第一次練習買 4 號。',['5','4'])}<h2>線頭怎麼收尾</h2>
<ol><li>確認兩個雙聯結都拉緊了，線尾留一小段，剪齊。</li><li>用打火機在剪口旁邊輕輕烤一下，線頭熔掉一點就不會散開。只適用合成纖維的線。</li><li>不想用火，可以用縫針把線頭穿回結裡藏起來。</li></ol>
<p class="note">用火請由大人來做，離紙和布遠一點。剛烤過的線頭很燙，等涼了再摸。</p>
<h2>過年可以怎麼用</h2>
<ul><li>掛在門把、鑰匙圈或包包上。</li><li>綁在紅包袋或禮物上，收到的人可以留下來當吊飾。</li><li>多做幾個不同顏色，當過年送人的小禮物。</li></ul>
{after}<h2>資料來源</h2>
<p>{TRIED}</p>
<ul><li>兩個結的步驟來源，寫在各自的頁面。</li>{CORDSRC}</ul>
'''
    else:
        src='、'.join(L(*s.split('|')) for s in d['src'])
        main=head+f'''<div id="game">
{PLAY}
</div>
<h2>拿真的線，照著打一次：<span id="sname"></span></h2>
<p>{d['start']}</p>
<ol class="steps" id="steps"></ol>
<p class="note">「壓」是從別條線上面過，「挑」是從下面過。{d['after']}</p>
{d['tight']}
<h2>可以用在哪</h2>
<p>{d['use']}</p>
{after}<h2>要準備什麼</h2>
{d['prep']}
{GEAR}<h2>常見錯誤</h2>
{ul(d['err'])}
<h2>中文、英文、日文名稱</h2>
<table class="names"><thead><tr><th scope="col">中文</th><th scope="col">英文</th><th scope="col">日文</th></tr></thead><tbody>
<tr><td>{d['name']}</td><td lang="en">{d['en']}</td><td lang="ja">{d['ja']}</td></tr></tbody></table>
<h2>資料來源</h2>
<p>{d['check']}</p>
<ul><li>{d['name']}：{src}</li>{d.get('srcnote','')}{CORDSRC}</ul>
'''
    write(page['path'],main,page,['cord','cord3','knots','draw','game'],d,d['name'],f'編織日和：中國結{d["name"]}的完成圖',crumb=[('編織日和小遊戲',SITE+'/'),('中國結教室',SITE+'/chinese-knot/'),(d['name'],SITE+page['path'])])
H=dict(title='新年中國結教學｜看動畫學打法，做春節吊飾',h1='中國結教室：過年自己打一個',
 desc='新年中國結怎麼打？看動畫學雙錢結、雙聯結、鈕扣結和酢漿草結，自己拖線選「壓」或「挑」，選錯會告訴你為什麼。學會就能做春節吊飾、裝飾紅包，也介紹中國結的來歷和用途。免費，手機也能玩。',ogd='看動畫、自己拉線，從第一個結學到過年的小吊飾。')
main=f'''<h1 id="top">{H['h1']}</h1>
<p>紅紅的中國結很喜氣，掛在門上、綁在紅包上都好看。看動畫，再自己拉線練習，學會兩個結就能做一個新年吊飾。</p>
<nav class="jump" aria-label="快速前往"><a href="#make">做過年吊飾</a><a href="#knots">學一個結</a><a href="/chinese-knot/cord/" data-cta="knot_cord" data-cta-type="game">線怎麼選</a><a href="#basics">第一次打</a></nav>
<h2 id="make">過年做這個</h2>
<ul class="cards wide">{card('charm')}</ul>
<h2 id="knots">學一個結</h2>
<p>不知道名字沒關係，看圖選。由簡單排到難，第一次打請從雙錢結開始。</p>
<ul class="cards">{''.join(card(k) for k in ORDER)}</ul>
<div id="game">
<h2 id="basics">第一次打？先會這四個基本功</h2>
<p>每個結都是這幾個動作組成的。點一格，看一次動畫。</p>
<div class="basics" id="blist"></div>
</div>
<h2 id="use">學會以後，可以用在哪</h2>
<table class="names"><thead><tr><th scope="col">用在哪</th><th scope="col">適合的結</th></tr></thead><tbody>
<tr><td>門把、包包、鑰匙圈</td><td>{G('/chinese-knot/charm/','新年小吊飾')}</td></tr>
<tr><td>紅包袋、禮物包裝</td><td>{G('/chinese-knot/coin/','雙錢結')}、{G('/chinese-knot/clover/','酢漿草結')}</td></tr>
<tr><td>髮圈、書籤</td><td>{G('/chinese-knot/clover/','酢漿草結')}</td></tr>
<tr><td>衣服的布鈕扣、手環扣頭</td><td>{G('/chinese-knot/button/','鈕扣結')}</td></tr>
<tr><td>固定珠子和其他的結</td><td>{G('/chinese-knot/link/','雙聯結')}</td></tr></tbody></table>
{GEAR}<h2 id="story">中國結的來歷</h2>
<p><b>以前是身邊用品的裝飾。</b>扇子的墜子、床帳的掛鉤、刀劍的握把，還有衣服上，都看得到裝飾用的繩結。清朝帽子頂上的「紅絨結頂」，就是從鈕扣結變化來的。</p>
<p><b>「中國結」這個名字其實很新。</b>1981 年，陳夏生和漢聲出版社在台灣出版《中國結》，把打法整理成書，這個名字才變成大家熟悉的說法。陳夏生最早學會的兩個結，其中一個就是鈕扣結。</p>
<p><b>為什麼過年會想到它？</b>紅色在節慶裡代表喜氣，所以紅色的中國結很適合當新年裝飾。雙錢結像兩枚銅錢，過年打它也很應景。</p>
<p class="note">繩子容易爛掉，很難保存，所以最早的繩結長什麼樣子，現在留下的紀錄很少。</p>
<h2>資料來源</h2>
<ul><li>來歷：{L('https://www.ctee.com.tw/news/20230220700312-430907','工商時報〈中國結之母 陳夏生的半生緣〉')}、{L('https://chineseknotting.org/about.html','Chinese Knotting 的歷史介紹')}</li><li>紅色和喜慶：{L('https://chineseknot.net/zh-hant/culture/','chineseknot.net 文化與寓意')}</li><li>每個結的步驟來源，寫在各自的頁面。</li></ul>
<p>發現錯誤請寫信到 {MAIL}。</p>
'''
write('/chinese-knot/',main,dict(path='/chinese-knot/',share='過年自己打一個中國結：看動畫、選壓或挑，學會兩個結就能做吊飾 '),['cord','cord3','knots','draw','hub'],H,'入口','編織日和中國結教室：新年小吊飾、鈕扣結和酢漿草結',body=' class="wide-page"')

"""選線頁"""
Z=dict(title='中國結線粗細怎麼選？4 號、5 號、72 號比較',h1='中國結的線，粗細怎麼選？',
 desc='中國結線要買幾號？新手先買 4 號（約 3mm），小吊飾用 5 號（約 2mm），手鍊和串珠用玉線。用圖比較不同粗細打出來的大小，並整理門掛、吊飾、耳環、手鍊適合的線。',ogd='新手先買 4 號。同一個結，線細一點，作品就小一點。')
main=f'''<a class="back" href="/chinese-knot/" data-cta="knot_hub" data-cta-type="game">← 所有的中國結</a>
<h1 id="top">{Z['h1']}</h1>
<p><b>第一次買，選 4 號（粗約 3mm）。</b>韓國絲就是一般說的中國結線，<b>號數越小，線越粗</b>。</p>
<div id="game">
<h2>線的粗細，會讓作品差多少？</h2>
<figure class="sizes"><canvas id="sizes" role="img" aria-label="同一個雙錢結用六種粗細的線打出來的大小：3 號最大，接著是 4 號、5 號、6 號、7 號，72 號玉線最小"></canvas><figcaption>同一個雙錢結，拉得一樣緊，照比例畫的大小。</figcaption></figure>
<p>同一個結、拉得一樣緊，<b>線細一半，結就大約小一半，用掉的線也大約短一半</b>。把 4 號打出來的大小當成 100%：</p>
<table class="names"><thead><tr><th scope="col">線</th><th scope="col">粗細</th><th scope="col">作品大約</th></tr></thead><tbody>
<tr><td>2 號</td><td>約 7mm</td><td>230%</td></tr><tr><td>3 號</td><td>約 4mm</td><td>130%</td></tr><tr><td><b>4 號</b></td><td>約 3mm</td><td><b>100%</b></td></tr><tr><td>5 號</td><td>約 2mm</td><td>70%</td></tr><tr><td>6 號</td><td>約 1.8mm</td><td>60%</td></tr><tr><td>7 號</td><td>約 1mm</td><td>30%</td></tr><tr><td>72 號玉線</td><td>約 0.7～0.8mm</td><td>25%</td></tr></tbody></table>
<p class="note">「作品大約」是用線的粗細換算的估計，不是實際量的。拉得鬆一點、耳朵留大一點，作品就會更大。</p>
</div>
<h2>新手和熟手，怎麼選？</h2>
<table class="names"><thead><tr><th scope="col">你現在</th><th scope="col">建議</th><th scope="col">原因</th></tr></thead><tbody>
<tr><td>第一次打</td><td>4 號</td><td>線的走向看得清楚，拆掉重打也比較不會起毛</td></tr>
<tr><td>會打兩、三個結</td><td>5 號</td><td>作品比較小巧，拉緊時要更有耐心</td></tr>
<tr><td>閉著眼睛都會打</td><td>6 號、7 號、玉線</td><td>線很細，打錯不容易看出來，也不好拆</td></tr></tbody></table>
<p>第一次練習選紅色、黃色這種淺一點或鮮豔的顏色，比深色好看清楚。</p>
<h2>想做什麼，用什麼線？</h2>
<table class="names"><thead><tr><th scope="col">作品</th><th scope="col">適合的線</th></tr></thead><tbody>
<tr><td>大型門掛、壁飾</td><td>2 號、3 號</td></tr>
<tr><td>一般吊飾、車用吊飾</td><td>4 號、5 號</td></tr>
<tr><td>{G('/chinese-knot/charm/','新年小吊飾')}、綁在紅包上</td><td>5 號</td></tr>
<tr><td>耳環、很小的吊飾</td><td>6 號、7 號</td></tr>
<tr><td>編手鍊</td><td>A 玉線（約 1mm）、B 玉線（約 1.6mm）</td></tr>
<tr><td>穿珠子的手鍊、項鍊</td><td>71 號、72 號玉線</td></tr></tbody></table>
<p>要穿珠子的話，先量珠子的洞。線要穿得過去，才能用。</p>
{gear('這三種，照用途選','第一次練習買 4 號；做小吊飾買 5 號；做手鍊、穿珠子買 72 號玉線。',['4','5','72'],False)}
<h2>想做大一點，有三個方法</h2>
<ol><li><b>換粗一號的線。</b>打法一樣，直接變大，要剪的線也會變長。</li><li><b>多打幾個結。</b>同一條線接著打，作品會變長。</li><li><b>耳朵留大一點。</b>{G('/chinese-knot/clover/','酢漿草結')}的耳朵可以調大小。留太大會軟軟垂下來。</li></ol>
<h2>買之前，先看三件事</h2>
<ul><li>看商品頁寫的 mm，不要只看號數。每家標的粗細可能差一點，像 72 號玉線，有的寫 0.7mm，有的寫 0.8mm。</li><li>同一個作品要用的線，一次買足。不同批的顏色可能差一點點。</li><li>不知道要剪多長，先用便宜的線打一個，拆開量長度，再剪正式的線。</li></ul>
<h2>接下來</h2>
<p>線準備好了，從{G('/chinese-knot/coin/','雙錢結')}開始，或{G('/chinese-knot/','看所有的結')}。</p>
<h2>資料來源</h2>
<ul>{CORDSRC}</ul>
<p>發現錯誤請寫信到 {MAIL}。</p>
'''
write('/chinese-knot/cord/',main,dict(id='cord',path='/chinese-knot/cord/',share='中國結的線要買幾號？同一個結用不同粗細打出來差這麼多 '),['cord','knots','draw','size'],Z,'線的粗細怎麼選','編織日和：同一個中國結用三種粗細的線打出來的大小',crumb=[('編織日和小遊戲',SITE+'/'),('中國結教室',SITE+'/chinese-knot/'),('線的粗細怎麼選',SITE+'/chinese-knot/cord/')])
