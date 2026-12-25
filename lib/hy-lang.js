/* 語言切換＋一行邀請（2026-12-26，先用在絕對音感頁）
   - 頁面裡要有 <nav class="langs"><details class="lang-menu">…<a data-lang-link="de" href="…">Deutsch</a></details></nav>
   - 不自動轉址：手機語言和頁面不同、而且這一頁有那個語言時，最上面出現一行邀請；按 ✕ 或選過語言就不再出現
   - 連結都寫在 HTML 裡，搜尋引擎看得到；這支只負責開關選單與邀請 */
(function(){
  var KEY='hy-lang-choice',nav=document.querySelector('.langs');if(!nav)return;
  var TXT={
    zh:['這一頁有繁體中文版。','看中文版','關閉'],en:['This page is also available in English.','Read in English','Close'],
    ja:['このページには日本語版があります。','日本語で見る','閉じる'],ko:['이 페이지는 한국어로도 볼 수 있어요.','한국어로 보기','닫기'],
    es:['Esta página también está en español.','Ver en español','Cerrar'],de:['Diese Seite gibt es auch auf Deutsch.','Auf Deutsch lesen','Schließen'],
    fr:['Cette page existe aussi en français.','Lire en français','Fermer'],pt:['Esta página também está em português.','Ler em português','Fechar'],
    it:['Questa pagina è disponibile anche in italiano.','Leggi in italiano','Chiudi']};
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}
  function code(l){l=String(l||'').toLowerCase().split('-')[0];return TXT[l]?l:''}
  var here=code(document.documentElement.lang)||'zh',menu=nav.querySelector('details');
  nav.addEventListener('click',function(e){var a=e.target.closest('[data-lang-link]');if(a)put(a.getAttribute('data-lang-link'))});
  if(menu){
    document.addEventListener('click',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
  }
  if(get())return;
  var list=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language],want='';
  for(var i=0;i<list.length&&!want;i++)want=code(list[i]);   /* 使用者最想看的、我們有的語言 */
  for(i=0;i<list.length;i++)if(code(list[i])===here)return;   /* 手機語言清單裡有這一頁的語言，看得懂，不打擾 */
  if(!want||want===here)return;
  var to=nav.querySelector('[data-lang-link="'+want+'"]');if(!to)return;
  var t=TXT[want],bar=document.createElement('div');
  bar.className='lang-invite';bar.lang=to.lang||want;bar.setAttribute('role','region');bar.setAttribute('aria-label',t[0]);
  bar.innerHTML='<p>'+t[0]+' <a href="'+to.getAttribute('href')+'">'+t[1]+'</a></p><button type="button" aria-label="'+t[2]+'">✕</button>';
  bar.querySelector('a').addEventListener('click',function(){put(want);try{if(window.hyGame)window.hyGame.event('lang_switch',{source:'invite',from_lang:here},true)}catch(e){}});
  bar.querySelector('button').addEventListener('click',function(){put(here);bar.remove()});
  document.body.insertBefore(bar,document.body.firstChild);
})();
