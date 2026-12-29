/* ===== 編織日和遊戲｜「下一款玩什麼」與「繼續上次的遊戲」（全部遊戲共用） =====
   用法：頁面結尾加一行 <script src="/lib/hy-next.js" defer></script>
   1. 每個遊戲頁：記下「最近來過哪一款」（localStorage hy_recent，只存 game_id 和時間）
   2. 遊戲頁有 <section data-hy-next></section> 時：讀遊戲主頁的卡片，挑同主題的 3 款放進去
      英日版頁面（html lang 是 en、ja）只推有同語言版本的遊戲，標題、按鈕也換成該語言；其他語言不顯示
      點擊送 cta_click，cta_id=next_game，cta_type=game（link_url 就是哪一款）
   3. 遊戲主頁有 <section data-hy-continue></section> 時：列出最近玩過的遊戲（最多 3 款）
      點擊送 cta_click，cta_id=continue_game，cta_type=game
   注意：整份不含「和號」字元，新增程式時請維持 */
(function(){
  if (window.hyNext) return;
  var RECENT_KEY = 'hy_recent';
  /* 舊玩家沒有 hy_recent 時，用各遊戲自己的存檔判斷「玩過」 */
  var SAVE_KEYS = {
    sokuon: ['hy_sokuon_v1'], mandarin_tones: ['hy_tones_v2'],
    absolute_pitch: ['ap-dojo-v1', 'ap-daily-a-v1'], morse_code: ['hy_morse_v1'], jlpt_mishitsu: ['jlpt-mishitsu-v1'],
    katsuyo_escape: ['ke_cleared', 'ke_best'], sql_detective: ['sqldet'], swiftui_detective: ['swiftui-noir-v2', 'swiftui-noir-v1'],
    tozai_dojo: ['tozai-best2'], sleep_rhythm: ['hy_sleep_v1'], hiyori_pet: ['hiyori-pet:save', 'hiyori-pet'], zhuyin_spellbook: ['zhuyin-quest-v1'], fortune_slip: ['hy_slip_v1'], snowboard_game: ['hy_snow_v1'], tarot: ['hy_tarot_v1'], dream: ['hy_dream_v1'], camino_walk: ['hy_cwalk_v1'], chinese_knot: ['hy_knot_v1'], beading: ['hy_beading_v1'], origami_game: ['hy_fold_v1'], non_dominant_hand: ['hy_line_v1'], classical_key: ['hy_classical_key_v1', 'hy_classical_key_v1_en', 'hy_classical_key_v1_ja']
  };
  var GAME = window.HY_GAME_ID || '';

  /* 英日版：「下一款」只推有同語言版本的遊戲，連到同語言網址（2026-12-19 zoe）
     新增英日版遊戲時，在這裡加一筆（404.html 的 LANG_GAMES 也要加） */
  var PAGE_LANG = (document.documentElement.getAttribute('lang') || 'zh').toLowerCase().split('-')[0];
  var LANG_GAMES = {
    sokuon: {
      en: { url: '/sokuon/en/', name: 'Japanese Small Tsu Listening Test', desc: 'Can you hear the small っ in Japanese? A 20-question listening test, 5 short practices, then a retest with new words.' }
    },
    mandarin_tones: {
      en: { url: '/mandarin-tones/en/', name: 'Mandarin Tone Test', desc: 'Free Mandarin tone test with real recordings: 20 questions, 8 short practices, then a retest with new words.' }
    },
    camino_walk: {
      en: { url: '/camino-walk/en/', name: 'Slowly to Santiago', desc: 'Type in your daily steps and walk ten Camino de Santiago routes, one passport stamp at a time. Free, no location tracking.' },
      ja: { url: '/camino-walk/ja/', name: 'ゆっくりサンティアゴへ', desc: '毎日の歩数を入力して、サンティアゴ巡礼路10本を歩くゲーム。町に着くたび、手帳にスタンプがひとつ増えます。' }
    },
    figure_skating: {
      en: { url: '/figure-skating/en/', name: 'Figure Skating, Animated', desc: 'Learn to fall and get up first, then tell the six jumps apart in three questions. Pause and slow down every animation.' },
      ja: { url: '/figure-skating/ja/', name: 'フィギュアスケート図鑑', desc: 'まず転び方と起き上がり方。観戦用に、6種類のジャンプを3つの質問で見分けます。アニメは止めて見られます。' }
    },
    snowboard_game: {
      en: { url: '/snowboard-game/en/', name: 'Eyes Up!', desc: 'Free browser snowboard game. Dodge trees and snowmen, then link butters, presses and spins before your 45-second run is up.' },
      ja: { url: '/snowboard-game/ja/', name: '目線は前！', desc: '45秒のグラトリゲーム。木や雪だるまをよけながら、プレスやスピンをつないでコンボを狙おう。顔でも操作できます。' }
    },
    classical_key: {
      en: { url: '/classical-key-quiz/en/', name: 'Classical Key Challenge', desc: 'Hear the opening of a famous classical piece and name its key. One puzzle a day with 3 tries, plus three practice levels.' },
      ja: { url: '/classical-key-quiz/ja/', name: '名曲の調当てチャレンジ', desc: 'クラシック名曲の冒頭を聴いて何調かを当てる。毎日1問・3回まで、練習モードは3段階。' }
    },
    sleep_rhythm: {
      en: { url: '/sleep-rhythm/en/', name: 'Sleep Lighthouse', desc: 'Light the lamp when you wake and put it out at bedtime, at the same times every day. The steadier your times, the more boats come home.' },
      ja: { url: '/sleep-rhythm/ja/', name: 'リズム灯台', desc: '毎日同じ時間に起きて灯をともし、同じ時間に消灯。時刻がそろうほど、港に帰る船が増えていきます。' }
    },
    morse_code: {
      en: { url: '/morse-code/en/', name: 'Lighthouse Morse', desc: 'Learn Morse code by ear with the Koch method: start with K and M, light one lamp per character, 41 in all.' },
      ja: { url: '/morse-code/ja/', name: '灯台守のモールス日誌', desc: '欧文モールスを耳だけで覚える練習ゲーム。KとMから始めて、1文字覚えるごとに灯りがひとつ、全41文字。' }
    },
    absolute_pitch: {
      en: { url: '/absolute-pitch/en/', name: 'Absolute Pitch Training Lab', desc: 'Can adults learn perfect pitch? Train one note at a time, 10 minutes a day, with a 12-note test and your own mistake log.' },
      ja: { url: '/absolute-pitch/ja/', name: '絶対音感養成所', desc: '大人でも絶対音感は身につく？研究と同じ方法で1音ずつ、1日10分。12音の判定テストと苦手リスト付き。' }
    }
  };
  var LANG_TX = {
    en: { h: 'Try one of these next', play: 'Play →', font: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif' },
    ja: { h: '次はこちらもどうぞ', play: '遊ぶ →', font: '"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN",Meiryo,system-ui,sans-serif' }
  };
  var TX = LANG_TX[PAGE_LANG] || null;

  /* 同主題的圖解頁：排在「下一款」最前面（不是遊戲，cta_id 用 next_guide、cta_type 用 article） */
  var GUIDES = {
    snowboard_game: {
      zh: [
        { href: '/snowboard-game/basics/', title: '單板滑雪基本功圖解', desc: '先看怎麼跌倒、怎麼起身，再看煞車、落葉飄到刻滑，動畫可以放慢看。' },
        { href: '/snowboard-game/butter-tricks/', title: '滑雪平花招式圖解：18 招', desc: '遊戲裡的平花、翹板是怎麼做的？一招一段動畫，附中英日名稱。' }
      ],
      en: [
        { href: '/snowboard-game/basics/en/', title: 'Snowboard basics, animated', desc: 'How to fall, get up, stop and turn. Pause or slow down every move.' },
        { href: '/snowboard-game/butter-tricks/en/', title: '18 butter tricks, animated', desc: 'See how the presses and spins from the game work, one trick at a time.' }
      ],
      ja: [
        { href: '/snowboard-game/basics/ja/', title: 'スノボの基本の滑り方', desc: '転び方、起き上がり方、止まり方からカービングまで。アニメを止めて見られます。' },
        { href: '/snowboard-game/butter-tricks/ja/', title: 'グラトリの技18種', desc: 'ゲームに出てくるプレスやスピンを、ひとつずつアニメで解説。' }
      ]
    }
  };
  var GUIDE_PLAY = { zh: '看動畫 →', en: 'Watch →', ja: 'アニメを見る →' };
  function guides(){ return (GUIDES[GAME] || {})[PAGE_LANG] || []; }
  function guideHtml(){
    return guides().map(function(c){
      return '<a href="' + esc(c.href) + '" data-cta="next_guide" data-cta-type="article"><b>' + esc(c.title) + '</b><span>' + esc(c.desc) + '</span><em>' + esc(GUIDE_PLAY[PAGE_LANG]) + '</em></a>';
    }).join('');
  }

  function readRecent(){
    try { var o = JSON.parse(localStorage.getItem(RECENT_KEY) || '{}'); return (o ? typeof o === 'object' : false) ? o : {}; } catch(e) { return {}; }
  }
  function remember(){
    if (!GAME) return;
    if (GAME === 'hub') return;
    try { var o = readRecent(); o[GAME] = Date.now(); localStorage.setItem(RECENT_KEY, JSON.stringify(o)); } catch(e) {}
  }
  function hasSave(id){
    var ks = SAVE_KEYS[id] || [], i;
    for (i = 0; i < ks.length; i++) { try { if (localStorage.getItem(ks[i]) !== null) return true; } catch(e) {} }
    return false;
  }
  function ago(t){
    if (!t) return '玩過';
    var d = Math.floor((Date.now() - t) / 86400000);
    if (d < 1) return '今天';
    if (d === 1) return '昨天';
    if (d < 7) return d + ' 天前';
    if (d < 30) return Math.floor(d / 7) + ' 週前';
    return '一個月以上';
  }
  function esc(x){ var d = document.createElement('div'); d.textContent = x == null ? '' : String(x); return d.innerHTML; }

  /* 讀遊戲主頁的卡片：主頁就是遊戲清單的唯一來源，新增遊戲時這裡自動跟上 */
  var hubCache = null;
  function hubCards(){
    if (hubCache) return hubCache;
    hubCache = fetch('/').then(function(r){ return r.ok ? r.text() : ''; }).then(function(t){
      if (!t) return [];
      var doc = new DOMParser().parseFromString(t, 'text/html'), out = [];
      doc.querySelectorAll('a.card').forEach(function(c, i){
        var h = c.getAttribute('href'), g = c.getAttribute('data-game') || '', h3 = c.querySelector('h3'), p = c.querySelector('p');
        if (!h) return;
        if (!h3) return;
        out.push({ href: h, id: g, idx: i, title: h3.textContent.trim(), desc: p ? p.textContent.trim() : '',
          topic: (c.getAttribute('data-topic') || '').split(' ').filter(Boolean),
          skill: (c.getAttribute('data-skill') || '').split(' ').filter(Boolean) });
      });
      return out;
    }).catch(function(){ return []; });
    return hubCache;
  }

  function css(){
    if (document.getElementById('hy-next-css')) return;
    var st = document.createElement('style');
    st.id = 'hy-next-css';
    st.textContent =
      '.hy-next{max-width:960px;margin:28px auto;padding:0 16px;box-sizing:border-box;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#16161a}' +
      '.hy-next h2{font-size:18px;line-height:1.4;margin:0 0 12px;font-weight:700;letter-spacing:.02em;color:#16161a}' +
      '.hy-next h2 small{display:block;font-size:12px;font-weight:500;color:#5f5f66;letter-spacing:.12em}' +
      '.hy-next-list{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}' +
      '.hy-next a{display:grid;gap:4px;align-content:start;padding:14px 16px;border:1.5px solid #e2e2e6;border-radius:14px;background:#fff;color:#16161a;text-decoration:none;min-height:44px;box-sizing:border-box}' +
      '.hy-next a:hover{border-color:#16161a}' +
      '.hy-next a:focus-visible{outline:3px solid #16161a;outline-offset:2px}' +
      '.hy-next a b{font-size:15px;line-height:1.45}' +
      '.hy-next a span{font-size:13px;line-height:1.6;color:#5f5f66;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
      '.hy-next a em{font-style:normal;font-size:13px;font-weight:700;color:#16161a}' +
      '.hy-cont{display:flex;flex-wrap:wrap;gap:8px}' +
      '.hy-cont a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border-radius:999px;border:1.5px solid #e2e2e6;background:#fff;color:#16161a;text-decoration:none;font-size:14px;font-weight:700}' +
      '.hy-cont a small{font-weight:500;font-size:12px;color:#5f5f66}';
    document.head.appendChild(st);
  }

  /* 下一款：同主題＋同練習重點的優先，分數相同時主頁排前面（較新）的優先，不足 3 款用最新的補；有 GUIDES 的遊戲，圖解先排、剩下的位子才放遊戲 */
  /* 英日版：清單來自 LANG_GAMES，主頁卡片只用來排序（同主題優先）；主頁讀不到也照樣顯示 */
  function renderNextLang(box){
    hubCards().then(function(cards){
      var info = {}, i;
      for (i = 0; i < cards.length; i++) { if (cards[i].id) info[cards[i].id] = cards[i]; }
      var mine = info[GAME] || null, n = 0, list = [];
      Object.keys(LANG_GAMES).forEach(function(id){
        var L = LANG_GAMES[id][PAGE_LANG];
        n = n + 1;
        if (!L) return;
        if (id === GAME) return;
        var c = info[id], s = 0;
        if (mine) {
          if (c) {
            c.topic.forEach(function(t){ if (mine.topic.indexOf(t) > -1) s = s + 3; });
            c.skill.forEach(function(t){ if (mine.skill.indexOf(t) > -1) s = s + 2; });
          }
        }
        list.push({ id: id, href: L.url, title: L.name, desc: L.desc, score: s, idx: c ? c.idx : 100 + n });
      });
      list.sort(function(a, b){ return (b.score - a.score) || (a.idx - b.idx); });
      var pick = list.slice(0, 3 - guides().length);
      if (!pick.length) { box.hidden = true; return; }
      css();
      box.classList.add('hy-next');
      box.style.fontFamily = TX.font;
      box.setAttribute('aria-labelledby', 'hyNextH');
      box.innerHTML = '<h2 id="hyNextH"><small>NEXT</small>' + esc(TX.h) + '</h2><div class="hy-next-list">' + guideHtml() +
        pick.map(function(c){
          return '<a href="' + esc(c.href) + '" data-cta="next_game" data-cta-type="game" data-game="' + esc(c.id) + '"><b>' + esc(c.title) + '</b><span>' + esc(c.desc) + '</span><em>' + esc(TX.play) + '</em></a>';
        }).join('') + '</div>';
      box.hidden = false;
    });
  }

  function renderNext(box){
    if (PAGE_LANG !== 'zh') {
      if (TX) renderNextLang(box);
      else box.hidden = true;
      return;
    }
    var me = location.pathname.replace(/[^/]*$/, '');
    hubCards().then(function(cards){
      var mine = null, i;
      for (i = 0; i < cards.length; i++) { if (cards[i].id === GAME) mine = cards[i]; }
      var list = cards.filter(function(c){ return c.id !== GAME; }).filter(function(c){ return me.indexOf(c.href) !== 0; });
      list.forEach(function(c){
        var s = 0;
        if (mine) {
          c.topic.forEach(function(t){ if (mine.topic.indexOf(t) > -1) s = s + 3; });
          c.skill.forEach(function(t){ if (mine.skill.indexOf(t) > -1) s = s + 2; });
        }
        c.score = s;
      });
      list.sort(function(a, b){ return (b.score - a.score) || (a.idx - b.idx); });
      var pick = list.slice(0, 3 - guides().length);
      if (!pick.length) { box.hidden = true; return; }
      css();
      box.classList.add('hy-next');
      box.setAttribute('aria-labelledby', 'hyNextH');
      box.innerHTML = '<h2 id="hyNextH"><small>NEXT</small>玩完這款，接著試試</h2><div class="hy-next-list">' + guideHtml() +
        pick.map(function(c){
          return '<a href="' + esc(c.href) + '" data-cta="next_game" data-cta-type="game"><b>' + esc(c.title) + '</b><span>' + esc(c.desc) + '</span><em>開始玩 →</em></a>';
        }).join('') + '</div>';
      box.hidden = false;
    });
  }

  /* 繼續玩（遊戲主頁）：hy_recent 有時間的照時間排，沒有的（舊存檔）排在後面 */
  function renderContinue(box){
    var rec = readRecent();
    hubCards().then(function(cards){
      var played = cards.filter(function(c){ return c.id ? (rec[c.id] ? true : hasSave(c.id)) : false; });
      played.sort(function(a, b){ return (rec[b.id] || 0) - (rec[a.id] || 0) || (a.idx - b.idx); });
      var pick = played.slice(0, 3);
      if (!pick.length) { box.hidden = true; return; }
      css();
      box.classList.add('hy-next');
      box.setAttribute('aria-labelledby', 'hyContH');
      box.innerHTML = '<h2 id="hyContH"><small>CONTINUE</small>繼續上次的遊戲</h2><div class="hy-cont">' +
        pick.map(function(c){
          return '<a href="' + esc(c.href) + '" data-cta="continue_game" data-cta-type="game">▶ ' + esc(c.title.split('：')[0]) + ' <small>' + ago(rec[c.id]) + '</small></a>';
        }).join('') + '</div>';
      box.hidden = false;
    });
  }

  function init(){
    remember();
    var n = document.querySelector('[data-hy-next]');
    if (n) renderNext(n);
    var c = document.querySelector('[data-hy-continue]');
    if (c) renderContinue(c);
  }
  window.hyNext = { recent: readRecent };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
