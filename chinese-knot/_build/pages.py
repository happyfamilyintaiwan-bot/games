"""用 chinese-knot/index.html 的外框，產生單一個結的頁面。改正式頁的外框或樣式後要重跑：python3 chinese-knot/_build/pages.py"""
import re,json,pathlib,html
R=pathlib.Path(__file__).resolve().parent.parent;BASE=(R/'index.html').read_text();SITE='https://games.knittinghiyori.com'
L=lambda u,t:f'<a href="{u}" target="_blank" rel="noopener" data-cta="source_link" data-cta-type="other">{t}</a>'
CORD='<ul><li>第一次練習用 4 號韓國絲（粗約 3mm），比較好看清楚；熟了再換 5 號（粗約 2mm）。</li><li>剪刀。</li>%s</ul>'
ORDER=['button','clover']
P={
'button':dict(name='鈕扣結',gid='knot_button',en='Chinese button knot',ja='釈迦結び（しゃかむすび）',
 title='鈕扣結打法圖解｜先打雙錢結，再收成圓球',h1='鈕扣結：平平的結，怎麼收成一顆球？',
 desc='鈕扣結怎麼打？前半段就是雙錢結，後半段兩條線尾各繞半圈，從下面鑽到正中央。看動畫把平面的結收成圓球，再自己拖線選「壓」或「挑」，附步驟圖和常見錯誤。免費，手機也能玩。',
 ogd='前半段就是雙錢結。看它從平平的一片，收成一顆圓球。',
 share='鈕扣結是怎麼從平平的一片變成圓球的？看動畫，再自己拉一次 ',
 start='線的中間掛在食指背面，兩段線從手指兩側繞到手心這一面。畫面上方那段叫 b，下方那段叫 a。',
 after='前三步就是雙錢結。還不熟的話，先到 <a href="/chinese-knot/" data-cta="knot_main" data-cta-type="game">新年小吊飾</a> 那一頁練習。',
 prep=CORD%'<li>鑷子或鉤針。收緊時掛圈被拉進球裡，可以用它勾出來。</li>',
 tight='<h2>收成圓球的訣竅</h2><ol><li>先不要用力拉。確認兩條線尾都從正中央穿出來，掛圈在另一面。</li><li>一手拉住掛圈，一手拉住兩條線尾，同時把結的邊緣往掛圈那邊推，平平的一片就會包起來。</li><li>變成球以後，從掛圈開始，順著線把鬆的地方一段一段推到線尾。不要只拉線尾。</li></ol>',
 err=['<b>線尾沒有從正中央出來。</b>穿到旁邊的洞，收緊時會歪一邊。','<b>忘了壓過另一條線的起頭。</b>線尾繞半圈時，要先從起頭那段線的上面過，再鑽到結的下面。','<b>一次就拉到底。</b>有的地方會太緊，有的地方太鬆。先收成鬆鬆的球，再慢慢推。','<b>掛圈不見了。</b>掛圈太小會被吃進球裡，一開始留大一點。'],
 src=['https://chineseknotting.org/button/howto1/|Chinese Knotting','https://www.cxe.com.tw/tutorials/diy-4/|承薪串珠中國結圖解','https://chineseknot.net/zh-hant/tutorials/basic-knots/button-knot/|chineseknot.net']),
'clover':dict(srcnote='<li>最後鎖住的那一步，承薪的圖上下相反，打出來是稍微不同的結。這一頁照 Chinese Knotting 的做法。</li>',name='酢漿草結',gid='knot_clover',en='Cloverleaf knot',ja='几帳結び（きちょうむすび）',
 title='酢漿草結打法圖解｜三個耳朵的中國結',h1='酢漿草結：三個圈，長出三片葉子',
 desc='酢漿草結怎麼打？看動畫了解每個圈怎麼穿過前一個圈，再自己拖線選「壓」或「挑」，選錯會告訴你為什麼。附步驟圖、收緊方法和常見錯誤。免費，手機也能玩。',
 ogd='每個圈都穿過前一個圈，最後長出三片圓圓的葉子。',
 share='酢漿草結的三片葉子是怎麼長出來的？看動畫，再自己拉一次 ',
 start='先把線對折，折起來的地方朝上，它會變成最上面的耳朵。左邊那段叫 a，右邊那段叫 b。',
 after='這裡是用線尾一路穿完。真的打的時候，也可以先把線折成一個圈，直接塞進前一個圈，結果一樣。',
 prep=CORD%'<li>珠針和泡棉板（可以不用）。圈容易跑掉的話，用珠針固定。</li>',
 tight='<h2>收緊的訣竅</h2><ol><li>先把三個耳朵和兩條線尾，往五個方向各拉一點，讓中間先扣住。</li><li>中間扣緊以後，再調耳朵。從一條線尾開始，順著線把鬆的地方推過去。</li><li>三個耳朵調成一樣大。中間鬆掉的話，先收緊中間，再繼續調。</li></ol>',
 err=['<b>圈沒有真的穿過去。</b>只是疊在上面，一拉就散。穿圈時要一條線壓、一條線挑。','<b>最後的線尾沒有繞回來。</b>b 線尾出去再回來，兩次都要穿過第三個圈，才會把第一個圈鎖住。','<b>先拉耳朵。</b>中間還沒扣住就拉耳朵，圈會被抽掉。','<b>三個耳朵不一樣大。</b>一次只調一個，順著線往線尾推。'],
 src=['https://chineseknotting.org/flower/howto4.html|Chinese Knotting','https://www.cxe.com.tw/tutorials/diy-6/|承薪串珠中國結圖解','https://chineseknot.net/zh-hant/tutorials/basic-knots/three-loop-clover-knot/|chineseknot.net'])}
def one(t,a,b,n=1):
    assert t.count(a)>=1,a[:80]; return t.replace(a,b) if n==0 else t.replace(a,b,n)
for i,k in enumerate(ORDER):
    d=P[k];url=f'{SITE}/chinese-knot/{k}/';img=f'{SITE}/assets/og-knot-{k}.jpg';t=BASE
    nxt=ORDER[(i+1)%len(ORDER)] if len(ORDER)>1 else None
    old_desc=re.search(r'name="description" content="([^"]+)"',t).group(1);t=t.replace(old_desc,d['desc'])
    t=re.sub(r'<title>.*?</title>',f"<title>{d['title']}</title>",t)
    t=re.sub(r'(og:description" content=")[^"]+',lambda m:m[1]+d['ogd'],t);t=re.sub(r'(og:image:alt" content=")[^"]+',lambda m:m[1]+f"編織日和：中國結{d['name']}的打法",t)
    head,body=t.split('</head>',1)
    head=head.replace(f'{SITE}/chinese-knot/',url).replace(f'{SITE}/assets/og-chinese-knot.jpg',img).replace('新年小吊飾：換你打中國結',d['h1']).replace("'chinese_knot'",f"'{d['gid']}'").replace('games|遊戲|新年小吊飾|雙錢結與雙聯結教學',f"games|遊戲|{d['name']}|打法圖解")
    crumb={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":n+1,"name":a,"item":b} for n,(a,b) in enumerate([('編織日和小遊戲',SITE+'/'),('新年小吊飾',SITE+'/chinese-knot/'),(d['name'],url)])]}
    head+='<script type="application/ld+json">\n'+json.dumps(crumb,ensure_ascii=False)+'\n</script>\n'
    a=body.index('<h1 id="top">');z=body.index('<div class="share">')
    game=body[body.index('<p><span id="intro">'):body.index('<h2 id="basics">')]
    others=''.join(f'<li><a href="{u}" data-cta="knot_link" data-cta-type="game">{n}</a></li>' for u,n in [('/chinese-knot/','新年小吊飾：雙錢結和雙聯結')]+[(f'/chinese-knot/{o}/',P[o]['name']) for o in ORDER if o!=k])
    mail=re.search(r'<a href="mailto:.*?</a>',body).group(0);src='、'.join(L(*s.split('|')) for s in d['src'])
    main=f'''<h1 id="top">{d['h1']}</h1>
<div id="game">
{game}<h2 id="basics">先會這四個基本功</h2>
<p>點一格，看一次動畫。</p>
<div class="basics" id="blist"></div>
<h2>拿真的線，照著打一次：<span id="sname"></span></h2>
<p>{d['start']}</p>
<ol class="steps" id="steps"></ol>
<p class="note">「壓」是從別條線上面過，「挑」是從下面過。{d['after']}</p>
{d['tight']}
<h2>要準備什麼</h2>
{d['prep']}
<h2>常見錯誤</h2>
<ul>{''.join('<li>'+e+'</li>' for e in d['err'])}</ul>
<h2>中文、英文、日文名稱</h2>
<table class="names"><thead><tr><th scope="col">中文</th><th scope="col">英文</th><th scope="col">日文</th></tr></thead><tbody>
<tr><td>{d['name']}</td><td lang="en">{d['en']}</td><td lang="ja">{d['ja']}</td></tr></tbody></table>
<h2>其他的結</h2>
<ul>{others}</ul>
<h2>資料來源</h2>
<p>步驟對照過下面的教學。我還沒用真的線打過這一頁，也還沒有中國結老師審訂，發現錯誤請寫信到 {mail}。</p>
<ul><li>{d['name']}：{src}</li>{d.get('srcnote','')}</ul>
'''
    body=body[:a]+main+body[z:]
    body=one(body,"var HY_GAME_ID = 'chinese_knot';",f"var HY_GAME_ID = '{d['gid']}';")
    page=dict(ids=[k],path=f'/chinese-knot/{k}/',share=d['share'])
    page['next']=[f"下一個：{P[nxt]['name']}",f'/chinese-knot/{nxt}/'] if nxt else ['回到新年小吊飾','/chinese-knot/']
    body=one(body,'<script src="knots.js',f'<script src="/lib/hy-cord/cord3.js?v=1"></script>\n<script>window.KNOT_PAGE={json.dumps(page,ensure_ascii=False)}</script>\n<script src="knots.js')
    body=body.replace('src="knots.js','src="../knots.js').replace('src="game.js','src="../game.js')
    (R/k).mkdir(exist_ok=True);(R/k/'index.html').write_text(head+'</head>'+body);print(k,len(head+body))
