/* 籤詩日和｜查籤、讀詩猜意思、線上擲筊求籤、籤詩帖
   存檔 localStorage hy_slip_v1：{seen:[籤號], won:[籤號], book:[{id,n,q,d,r,o,s}], last:{d,q,n}}
   s＝1 是線上抽的；last＝最近一次線上抽籤，用來提醒同一件事今天抽過了
   使用者寫的內容只留在瀏覽器：不送 GA4，籤號也不當事件參數 */
(function(){
var K = 'hy_slip_v1', PAGE = document.body.getAttribute('data-page');
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
document.documentElement.classList.add('js');

var N = '一二三四五六七八九十';
function cn(n){ return n === 100 ? '一百' : (n > 9 ? (n > 19 ? N[(n / 10 | 0) - 1] : '') + '十' : '') + (n % 10 ? N[n % 10 - 1] : ''); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
function track(f){ try { if (window.hyGame) f(window.hyGame); } catch(e) {} }
/* 籤號：收數字、全形數字和籤紙上的國字（七十五、第七十五首、廿五、一百），看不懂回 0 */
function num(v){
  v = String(v).replace(/[０-９]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/[\s第首籤號]/g, '');
  if (/^\d+$/.test(v)) return +v;
  v = v.replace('廿', '二十').replace('卅', '三十').replace(/^一十/, '十').replace(/^百$/, '一百');
  for (var i = 1; i <= 100; i++) if (cn(i) === v) return i;
  return /^[一二三四五六七八九][〇零一二三四五六七八九]$/.test(v) ? (N.indexOf(v[0]) + 1) * 10 + (N.indexOf(v[1]) + 1) : 0;
}
function okN(n){ return typeof n === 'number' && n % 1 === 0 && n >= 1 && n <= 100; }

/* 存檔 */
var mem = null, hadSave = false;
try { hadSave = localStorage.getItem(K) !== null; } catch(e) {}
function cleanRec(x){
  var dt = /^\d{4}-\d{2}-\d{2}$/;
  if (!x || !okN(x.n) || !dt.test(x.d) || !dt.test(x.r)) return null;
  return { id: Number(x.id) || Date.now(), n: x.n, q: String(x.q || '').slice(0, 300), d: x.d, r: x.r, o: String(x.o || '').slice(0, 1000), s: x.s === 1 ? 1 : 0 };
}
function load(){
  if (mem) return mem;
  var a = null;
  try { a = JSON.parse(localStorage.getItem(K)); } catch(e) {}
  a = a || {};
  mem = { seen: (a.seen || []).filter(okN), won: (a.won || []).filter(okN), book: (a.book || []).map(cleanRec).filter(Boolean),
    last: a.last && okN(a.last.n) ? { d: String(a.last.d), q: String(a.last.q || ''), n: a.last.n } : null };
  return mem;
}
function save(){ try { localStorage.setItem(K, JSON.stringify(mem)); return true; } catch(e) { return false; } }
function p2(n){ return ('0' + n).slice(-2); }
function iso(d){ return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
function add(k, n){ var a = load()[k]; if (a.indexOf(n) > -1) return false; a.push(n); save(); return true; }

var ENTRY = /[?&]ref=share/.test(location.search) ? 'shared' : (hadSave ? 'saved' : 'direct');
/* 比 hyGame 的自動 game_start 早一步送出，entry_point 才會對（window 的 capture 先於 document） */
window.addEventListener('click', function(e){
  var t = e.target;
  if (t && t.closest && t.closest('#game') && !t.closest('[data-cta]')) track(function(g){ g.start(ENTRY); });
}, true);

/* 分享 */
$$('[data-share]').forEach(function(b){
  var m = b.getAttribute('data-share');
  if (m === 'native' && !navigator.share) { b.hidden = true; return; }
  b.addEventListener('click', function(){
    var u = $('link[rel=canonical]').href + '?ref=share', t = document.title.split('｜')[0];
    function sent(){ track(function(g){ g.share(m, 'game'); }); }
    if (m === 'native') {
      navigator.share({ title: t, url: u }).then(sent, function(){ track(function(g){ g.event('share_cancel', { method: m, content_type: 'game' }); }); });
      return;
    }
    if (m === 'line') { sent(); window.open('https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(u), '_blank', 'noopener'); return; }
    function done(){ var o = b.textContent; b.textContent = '已複製'; setTimeout(function(){ b.textContent = o; }, 1600); sent(); }
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function(){ prompt('複製這個網址', u); });
    else prompt('複製這個網址', u);
  });
});

if (PAGE === 'home') home();
if (PAGE === 'lot') lot();
if (PAGE === 'draw') drawLot();
if (PAGE === 'book') book();

/* ===== 首頁：查籤、籤櫃、讀詩猜意思 ===== */
function home(){
  var GIST = JSON.parse($('#gist').textContent), IDS = Object.keys(GIST).map(Number);
  var dlg = $('#dlg'), box = $('.dg', dlg), open = false, last = 0;
  var RANK = [[100, '百籤全讀懂'], [60, '廟裡的活字典'], [30, '籤櫃管理員'], [20, '讀詩的人'], [10, '籤櫃小幫手'], [5, '廟裡的常客'], [1, '初訪的香客'], [0, '還沒蓋朱印']];
  /* 意思相近的籤不同時出現在選項裡，免得兩個答案都說得通 */
  var NEAR = [[26, 70, 93], [9, 35, 38, 71, 73], [43, 48, 53, 71, 72, 74], [16, 17, 47, 77], [5, 24, 25, 31, 65, 92, 98], [8, 12, 19, 88, 95, 97], [37, 67], [60, 64, 75, 82, 99], [55, 66], [3, 68, 78, 83], [13, 28, 36, 54], [10, 32, 90]];
  function near(a, b){ return NEAR.some(function(g){ return g.indexOf(a) > -1 && g.indexOf(b) > -1; }); }
  function rank(c){ for (var i = 0; i < RANK.length; i++) if (c >= RANK[i][0]) return RANK[i]; }
  function wins(){ return load().won.filter(function(n){ return GIST[n]; }).length; }

  function paint(){
    var s = load(), w = wins(), o = IDS.filter(function(n){ return s.seen.indexOf(n) > -1; }).length;
    $$('.dr').forEach(function(d){
      var n = +d.dataset.n, won = s.won.indexOf(n) > -1, seen = s.seen.indexOf(n) > -1;
      d.classList.toggle('won', won);
      d.classList.toggle('seen', seen && !won);
      d.setAttribute('aria-label', '第' + cn(n) + '首' + (GIST[n] ? (won ? '，已蓋朱印' : seen ? '，看過了' : '') : '，解說整理中，可先看原文'));
    });
    $('#cnt').textContent = '看過 ' + o + '／' + IDS.length + ' 首，朱印 ' + w + ' 枚';
    $('#rank').textContent = rank(w)[1];
    $('.pb i').style.transform = 'scaleX(' + w / IDS.length + ')';
    $('#playb').textContent = w >= IDS.length ? '再讀一次' : '開一格來猜';
  }
  function slip(n){
    var p = $('#p' + n + ' span').textContent.split('／').map(function(x){ return '<p>' + esc(x) + '</p>'; }).join('');
    return '<div class="slip"><div class="in"><div class="no">第' + cn(n) + '首</div><div class="poem">' + p + '</div></div></div>';
  }
  function show(h){
    box.innerHTML = '<button type="button" class="x" data-x>關上抽屜</button>' + h;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  function pull(n, f){
    var d = $('.dr[data-n="' + n + '"]');
    d.classList.add('pull');
    setTimeout(function(){ d.classList.remove('pull'); f(); }, 180);
  }
  function peek(n){ show(slip(n) + '<h2>第' + cn(n) + '首的解說還在寫</h2><p>先看原文。這是流傳版本，用字請以你手上的籤紙為準。</p>'); }
  function shuffle(a){ for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function quiz(){
    var s = load(), left = IDS.filter(function(n){ return s.won.indexOf(n) < 0 && n !== last; });
    if (!left.length) left = IDS.filter(function(n){ return n !== last; });
    var n = left[Math.random() * left.length | 0];
    last = n;
    var opts = shuffle([n].concat(shuffle(IDS.filter(function(x){ return x !== n && !near(x, n); })).slice(0, 2)));
    pull(n, function(){
      open = true;
      track(function(g){ g.start(ENTRY); g.roundStart({ option: 'read' }); });
      show(slip(n) + '<h2>這首詩在說什麼？</h2><div class="opts">' + opts.map(function(x){
        return '<button type="button" data-o="' + x + '">' + esc(GIST[x]) + '</button>';
      }).join('') + '</div><div id="fb" role="status"></div>');
      $$('[data-o]', box).forEach(function(b){ b.onclick = function(){ answer(n, +b.dataset.o); }; });
    });
  }
  function answer(n, pick){
    if (!open) return;
    open = false;
    var right = pick === n, before = rank(wins())[0], fresh = right && add('won', n);
    add('seen', n);
    var after = rank(wins()), up = after[0] > before;
    $$('[data-o]', box).forEach(function(b){
      var x = +b.dataset.o;
      b.disabled = true;
      if (x === n) b.classList.add('ok'); else if (x === pick) b.classList.add('no');
    });
    if (right) {
      var se = document.createElement('div');
      se.className = 'seal stamp'; se.textContent = '讀懂'; se.setAttribute('aria-hidden', 'true');
      $('.slip .in', box).appendChild(se);
    }
    $('#fb').innerHTML = '<p>' + (right ? (fresh ? '讀懂了，蓋上一枚朱印。' : '又讀懂一次。') : '這首不好猜，綠框那句才是它的意思。') + (up ? '<br>你現在是「' + after[1] + '」。' : '') + '</p>';
    var a = document.createElement('div');
    a.className = 'act';
    a.innerHTML = '<a class="go alt" href="guandi/' + n + '/">看這首的解說</a><button type="button" class="go" data-next>再開一格</button>';
    box.appendChild(a);
    $('[data-next]', a).onclick = quiz;
    $('[data-next]', a).focus({ preventScroll: true });
    a.scrollIntoView({ block: 'nearest' });
    track(function(g){
      g.roundEnd({ result: right ? 'complete' : 'fail', item_count: 1, correct_count: right ? 1 : 0 });
      if (up) g.event('game_unlock', { unlock_id: 'slip_' + (after[0] < 10 ? '0' : '') + after[0] });
    });
    paint();
  }

  dlg.addEventListener('click', function(e){ if (e.target === dlg || e.target.closest('[data-x]')) dlg.close(); });
  dlg.addEventListener('close', function(){
    if (!open) return;
    open = false;
    track(function(g){ g.roundEnd({ result: 'quit', item_count: 0, correct_count: 0 }); });
  });
  $('#playb').onclick = quiz;
  $$('.dr').forEach(function(d){
    d.addEventListener('click', function(e){
      var n = +d.dataset.n;
      if (GIST[n]) return;
      e.preventDefault();
      pull(n, function(){ peek(n); });
    });
  });
  $('.find').onsubmit = function(e){
    e.preventDefault();
    var n = num($('#n').value);
    if (!okN(n)) { $('.err').textContent = '請輸入 1 到 100，例如 75 或七十五，籤紙上會寫第幾首。'; return; }
    $('.err').textContent = '';
    track(function(g){ g.start(ENTRY); g.event('slip_lookup', { result: GIST[n] ? 'full' : 'poem_only' }); });
    pull(n, function(){ if (GIST[n]) location.href = 'guandi/' + n + '/'; else peek(n); });
  };
  paint();
  window.addEventListener('pageshow', function(e){ if (e.persisted) { mem = null; paint(); } });
}

/* ===== 單籤頁：六個問題改成分頁（沒有 JS 時全部展開） ===== */
function lot(){
  add('seen', +document.body.getAttribute('data-n'));
  var sec = $$('.ans section'), bar = $('.ask');
  bar.innerHTML = sec.map(function(s, i){
    return '<button type="button" role="tab" id="t' + i + '" aria-controls="a' + i + '" aria-selected="' + !i + '">' + $('h3', s).textContent + '</button>';
  }).join('');
  bar.hidden = false;
  sec.forEach(function(s, i){ s.id = 'a' + i; s.setAttribute('role', 'tabpanel'); s.setAttribute('aria-labelledby', 't' + i); s.hidden = i > 0; });
  $$('button', bar).forEach(function(b, i, all){
    b.onclick = function(){ all.forEach(function(x, j){ x.setAttribute('aria-selected', i === j); sec[j].hidden = i !== j; }); };
  });
}

/* ===== 線上擲筊求籤 =====
   抽籤：100 支機率相同。擲筊：每個筊平面、凸面各半，所以聖筊 1/2、笑筊 1/4、陰筊 1/4。
   聖筊→看籤；笑筊→同一支再擲；陰筊→放回去重抽（這一輪不再抽到同一支）。 */
function drawLot(){
  var LOTS = JSON.parse($('#lots').textContent), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var act = $('#act'), alt = $('#alt'), q = $('#w-q'), stage = $('.stage'), out = $('#out'), cups = $$('.cup');
  var mode = 'draw', step = 'ask', n = 0, tried = [], throws = 0, busy = false, live = false;
  function rnd(k){
    if (!window.crypto || !crypto.getRandomValues) return Math.random() * k | 0;
    var a = new Uint32Array(1), top = Math.floor(4294967296 / k) * k;
    do crypto.getRandomValues(a); while (a[0] >= top);
    return a[0] % k;
  }
  function say(b, t){ $('.say b').textContent = b; $('.say span').textContent = t || ''; }
  function button(t, t2){ act.textContent = t; alt.hidden = !t2; alt.textContent = t2 || ''; }
  function wait(ms, f){ busy = true; setTimeout(function(){ busy = false; f(); }, calm ? 250 : ms); }
  function face(c, flat){ c.classList.toggle('is-flat', !!flat); }
  function lock(on){
    var t = q.value.trim(), p = $('.play-d .asked');
    $('.wish').hidden = on;
    p.hidden = !on || !t;
    p.textContent = '你問的是：' + t;
  }
  function reset(m){
    if (live) { live = false; track(function(g){ g.roundEnd({ result: 'quit', item_count: throws }); }); }
    mode = m || mode; step = 'ask'; n = throws = 0; tried = [];
    $$('[data-m]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.m === mode); });
    $('#w-t').textContent = mode === 'cup' ? '問可不可以的事，不寫也可以' : '一次問一件，不寫也可以';
    out.hidden = true; out.innerHTML = ''; $('.play-d').hidden = false; $('.dh').hidden = false;
    lock(false); stage.dataset.s = mode === 'cup' ? 'cup' : 'tube'; stage.classList.remove('up');
    cups.forEach(function(c, i){ face(c, i === 0); c.style.setProperty('--r', (i ? 14 : -14) + 'deg'); });
    say('', ''); button(mode === 'cup' ? '想好了，擲筊' : '想好了，搖籤筒');
  }

  function begin(sure){
    var l = load().last, t = q.value.trim();
    if (!sure && l && l.d === iso(new Date()) && l.q === t) {
      step = 'again'; n = l.n;
      say(t ? '這件事今天抽過了' : '今天已經抽過一支', '是第' + cn(n) + '首。先照著想一想，過幾天再問也不遲。');
      button('看那一首', '還是想再抽');
      return;
    }
    live = true; throws = 0; tried = [];
    track(function(g){ g.start(ENTRY); g.roundStart({ option: 'draw' }); });
    lock(true); shake();
  }
  function shake(){
    stage.dataset.s = 'tube'; stage.classList.remove('up'); stage.classList.add('shake');
    step = 'shake'; say('搖籤筒中…', ''); alt.hidden = true;
    wait(1100, function(){
      do n = rnd(100) + 1; while (tried.indexOf(n) > -1);
      tried.push(n);
      stage.classList.remove('shake'); stage.classList.add('up');
      step = 'cup'; say('第' + cn(n) + '首', '擲筊問問看，是不是這一支。'); button('擲筊');
    });
  }
  function toss(done){
    var a = rnd(2), b = rnd(2), t;
    stage.dataset.s = 'cup';
    say('擲筊中…', ''); alt.hidden = true;
    cups.forEach(function(c, i){
      c.style.setProperty('--r', (rnd(61) - 30 + (i ? 8 : -8)) + 'deg');
      c.classList.remove('fly'); void c.offsetWidth; c.classList.add('fly');
    });
    if (!calm) t = setInterval(function(){ cups.forEach(function(c){ c.classList.toggle('is-flat'); }); }, 95);
    wait(850, function(){
      clearInterval(t);
      face(cups[0], a); face(cups[1], b);
      cups.forEach(function(c){ c.classList.remove('fly'); });
      throws++;
      done(a !== b ? 'yes' : a ? 'smile' : 'no');
    });
  }
  function ask(){
    step = 'toss';
    toss(function(r){
      if (r === 'yes') { step = 'open'; say('聖筊，就是這一支', '第' + cn(n) + '首，打開來看看。'); button('看籤詩'); }
      else if (r === 'smile') { step = 'cup'; say('笑筊，再問一次', '把想問的事在心裡說清楚一點，同一支再擲一次。'); button('再擲一次'); }
      else { step = 'redraw'; say('陰筊，不是這一支', '把第' + cn(n) + '首放回去，重新抽。'); button('再搖一次籤筒'); }
    });
  }
  function only(){
    step = 'toss'; lock(true);
    live = true; throws = 0;
    track(function(g){ g.start(ENTRY); g.roundStart({ option: 'cup' }); });
    toss(function(r){
      live = false; step = 'only';
      track(function(g){ g.roundEnd({ result: 'complete', item_count: 1 }); });
      if (r === 'yes') say('聖筊', '一平一凸，表示同意。');
      else if (r === 'smile') say('笑筊', '兩個平面朝上，笑而不答。換個更清楚的問法試試。');
      else say('陰筊', '兩個凸面朝上，表示不同意。先放一放，或想想別的做法。');
      button('再擲一次', '換一件事問');
    });
  }
  function show(){
    var x = LOTS[n - 1], t = q.value.trim(), s = load();
    if (live) {
      live = false;
      s.last = { d: iso(new Date()), q: t, n: n }; save();
      try { sessionStorage.setItem('hy_slip_view', JSON.stringify({ n: n, q: t })); } catch(e) {}
      track(function(g){ g.roundEnd({ result: 'complete', item_count: throws }); });
    }
    step = 'done';
    $('.play-d').hidden = true; $('.dh').hidden = true; out.hidden = false;
    out.innerHTML = '<div class="slip"><div class="in"><div class="seal" aria-hidden="true">日和</div><div class="no">第' + cn(n) + '首</div><div class="poem">' +
      x[0].map(function(l){ return '<p>' + esc(l) + '</p>'; }).join('') + '</div></div></div>' +
      '<div class="res"><h1 tabindex="-1">你抽到第' + cn(n) + '首</h1>' + (t ? '<p class="asked">你問的是：' + esc(t) + '</p>' : '') +
      (x[1] ? '<p class="gist">這首在說：' + esc(x[1]) + '。</p>' : '<p>這首的白話解說還在寫，先讀讀四句原文，看哪一句最像你現在的心情。</p>') +
      '<div class="act">' + (x[1] ? '<a class="go" data-google-vignette="false" href="/fortune-slip/guandi/' + n + '/">看白話解籤</a>' : '') +
      '<button type="button" class="go' + (x[1] ? ' alt' : '') + '" id="keep">收進籤詩帖</button><button type="button" class="txt" id="more">問另一件事</button></div>' +
      '<p class="tiny">隨機抽出的流傳版本，供你整理想法。</p></div>';
    $('#keep').onclick = function(){
      try { sessionStorage.setItem('hy_slip_draw', JSON.stringify({ n: n, q: t })); } catch(e) {}
      location.href = '/fortune-slip/book/';
    };
    $('#more').onclick = function(){ unview(); q.value = ''; reset(); q.focus(); };
    $('.res h1').focus({ preventScroll: true });
    out.scrollIntoView({ block: 'start' });
  }

  function unview(){ try { sessionStorage.removeItem('hy_slip_view'); } catch(e) {} }
  /* 看完解籤按返回：瀏覽器重新載入這一頁時，直接放回剛才那一支 */
  function back(){
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], v = null;
    if (!nav || nav.type !== 'back_forward') return unview();
    try { v = JSON.parse(sessionStorage.getItem('hy_slip_view')); } catch(e) {}
    if (!v || !okN(v.n)) return;
    q.value = String(v.q || '').slice(0, 300); n = v.n; show();
  }
  act.onclick = function(){
    if (busy) return;
    if (mode === 'cup') only();
    else if (step === 'ask') begin(false);
    else if (step === 'cup') ask();
    else if (step === 'redraw') shake();
    else if (step === 'open' || step === 'again') show();
  };
  alt.onclick = function(){
    if (busy) return;
    if (mode === 'cup') { q.value = ''; reset(); q.focus(); }
    else if (step === 'again') { begin(true); act.focus(); }
  };
  q.addEventListener('input', function(){ if (step === 'again') { step = 'ask'; say('', ''); button('想好了，搖籤筒'); } });
  $$('[data-m]').forEach(function(b){ b.onclick = function(){ if (!busy && b.dataset.m !== mode) reset(b.dataset.m); }; });
  reset();
  back();
}

/* ===== 籤詩帖 ===== */
function book(){
  var h = window.__slipHash || '', box = $('#book'), s = load(), cur = null, msg = '', pre = '', preQ = '', online = 0, adding = false, m;
  var LOTS = JSON.parse($('#lots').textContent);
  function zh(t){ var p = t.split('-'); return +p[0] + ' 年 ' + (+p[1]) + ' 月 ' + (+p[2]) + ' 日'; }
  function bytes(t){ return new TextEncoder().encode(t); }
  function enc(x){
    var t = '';
    bytes(JSON.stringify([x.id, x.n, x.q, x.d, x.r, x.o, x.s])).forEach(function(c){ t += String.fromCharCode(c); });
    return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(t){
    var r = atob(t.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
    var a = JSON.parse(new TextDecoder().decode(b));
    return cleanRec({ id: a[0], n: a[1], q: a[2], d: a[3], r: a[4], o: a[5], s: a[6] });
  }
  /* 籤詩帖已經開著時，點行事曆的還原連結只會換 # 後面，要重新載入才會還原 */
  window.addEventListener('hashchange', function(){ if (/^#[nr]=/.test(location.hash)) location.reload(); });
  if ((m = /^#n=(\d{1,3})$/.exec(h)) && okN(+m[1])) { pre = +m[1]; adding = true; }
  /* 從求籤頁帶過來的籤號和問題：只經過 sessionStorage，讀完就刪，不放進網址 */
  try {
    var c = JSON.parse(sessionStorage.getItem('hy_slip_draw'));
    sessionStorage.removeItem('hy_slip_draw');
    if (c && okN(c.n)) { pre = online = c.n; preQ = String(c.q || '').slice(0, 300); adding = true; }
  } catch(e) {}
  /* 抽完籤先去看解籤，再按「記下這首籤」：把今天抽這一支時寫的問題帶回來 */
  if (pre && !online && s.last && s.last.n === pre && s.last.d === iso(new Date())) { online = pre; preQ = s.last.q; }
  if (online && preQ) s.book.forEach(function(y){
    if (y.n === online && y.q === preQ && y.d === iso(new Date())) { cur = y.id; adding = false; msg = '這一支今天已經收好了。'; }
  });
  if (!adding) { pre = preQ = ''; online = 0; }
  if ((m = /^#r=([\w-]+)$/.exec(h))) {
    var got = null;
    try { got = dec(m[1]); } catch(e) {}
    if (got) {
      if (!s.book.some(function(y){ return y.id === got.id; })) { s.book.push(got); save(); msg = '這一頁已經放回籤詩帖。'; }
      cur = got.id;
    } else msg = '這個連結不完整，沒辦法還原。';
  }

  function fold(l){
    var out = '', n = 0;
    Array.from(l).forEach(function(c){ var w = bytes(c).length; if (n + w > 73) { out += '\r\n '; n = 1; } out += c; n += w; });
    return out;
  }
  function ics(x){
    var end = new Date(x.r + 'T12:00:00');
    end.setDate(end.getDate() + 1);
    var u = 'https://games.knittinghiyori.com/fortune-slip/book/#r=' + enc(x);
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Knitting Hiyori//Fortune Slip//ZH', 'BEGIN:VEVENT',
      'UID:slip-' + x.id + '@knittinghiyori.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      'DTSTART;VALUE=DATE:' + x.r.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + iso(end).replace(/-/g, ''),
      'SUMMARY:回顧籤詩', 'DESCRIPTION:打開連結，看看當時記下的事：\\n' + u, 'URL:' + u,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:回顧籤詩', 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'fortune-slip-' + x.r + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 30000);
    track(function(g){ g.event('export', { method: 'calendar', content_type: 'result' }); });
  }

  function formHTML(){
    return '<form class="memo" id="new" novalidate><div class="sp" aria-hidden="true"><span>籤詩帖</span></div><div class="fc"><h2>記下一首籤</h2>' +
      '<label for="bn">第幾首？</label><input id="bn" inputmode="numeric" maxlength="6" autocomplete="off" value="' + pre + '">' +
      '<label for="q">你問了什麼？</label><textarea id="q" maxlength="300">' + esc(preQ) + '</textarea>' +
      '<label for="w">什麼時候回來看？</label><select id="w"><option value="1">1 個月後</option><option value="3" selected>3 個月後</option><option value="6">半年後</option></select>' +
      '<button class="go">收進籤詩帖</button><p class="err" role="alert"></p></div></form>';
  }
  function pageHTML(y){
    return '<button type="button" class="page" data-id="' + y.id + '" aria-expanded="' + (y.id === cur) + '"><b>第' + cn(y.n) + '首</b><em>' + esc(y.q) + '</em><em>' +
      (y.o ? '已回顧' : zh(y.r) + '見') + '</em>' + (y.o ? '<span class="dn" aria-hidden="true">回顧</span>' : '') + '</button>';
  }
  function lotHTML(k){
    var l = LOTS[k - 1], p = l[0].map(esc);
    return '<div class="mine"><p class="v">' + p[0] + '，' + p[1] + '。<br>' + p[2] + '，' + p[3] + '。</p><p>這首在說：' + esc(l[1]) + '。</p><a href="/fortune-slip/guandi/' + k + '/">看白話解籤</a></div>';
  }
  function recHTML(x){
    return '<form class="rec" id="rec"><dl><dt>第' + cn(x.n) + '首，' + zh(x.d) + (x.s ? '線上抽的' : '記下') + '</dt><dd>' + esc(x.q) + '</dd></dl>' + lotHTML(x.n) + '<dl><dt>約好回來看的日子</dt><dd>' + zh(x.r) + '</dd></dl>' +
      '<button type="button" class="go alt" id="cal">加入行事曆</button><small>iPhone 的 Safari 可能會清掉 7 天以上沒開的紀錄，其他瀏覽器也可能清掉。加入行事曆後，點裡面的連結就能把這一頁找回來。連結裡有你寫的內容，請不要放進和別人共用的行事曆。</small>' +
      '<label for="o">後來怎麼了？</label><textarea id="o" maxlength="1000">' + esc(x.o) + '</textarea>' +
      '<div class="act"><button class="go">存起來</button><button type="button" class="txt" id="del">刪掉這一頁</button></div></form>';
  }
  function draw(){
    var x = s.book.filter(function(y){ return y.id === cur; })[0], full = adding || !s.book.length;
    box.innerHTML = '<p role="status" id="msg">' + esc(msg) + '</p>' +
      (full ? formHTML() : '<p><button type="button" class="go" id="addb">記下一首籤</button></p>') +
      (s.book.length ? '<div class="rack">' + s.book.map(pageHTML).join('') + '</div>' : '') + (x ? recHTML(x) : '');
    if (full) $('#new').onsubmit = create;
    else $('#addb').onclick = function(){ adding = true; pre = preQ = ''; online = 0; msg = ''; draw(); $('#bn').focus(); };
    $$('.page').forEach(function(b){ b.onclick = function(){ cur = +b.dataset.id; msg = ''; draw(); $('#rec').scrollIntoView({ block: 'nearest' }); }; });
    if (!x) return;
    $('#cal').onclick = function(){ ics(x); };
    $('#rec').onsubmit = function(e){
      e.preventDefault();
      x.o = $('#o').value.trim();
      msg = save() ? (x.o ? '存好了，這一頁蓋上「回顧」章。' : '存好了。') : '這個瀏覽器不讓網頁存檔。';
      if (x.o) track(function(g){ g.start(ENTRY); g.event('slip_review', {}); });
      draw(); $('#msg').scrollIntoView({ block: 'nearest' });
    };
    var d = $('#del');
    d.onclick = function(){
      if (!d.dataset.sure) { d.dataset.sure = '1'; d.textContent = '確定刪掉？刪了找不回來'; return; }
      s.book = s.book.filter(function(y){ return y !== x; });
      save(); cur = null; msg = '已經刪掉。'; draw();
    };
  }
  function create(e){
    e.preventDefault();
    var n = num($('#bn').value), q = $('#q').value.trim(), er = $('#new .err');
    if (!okN(n)) { er.textContent = '籤號請輸入 1 到 100，例如 75 或七十五。'; $('#bn').focus(); return; }
    if (!q) { er.textContent = '寫一句你問的事就好。'; $('#q').focus(); return; }
    var t = new Date(), k = +$('#w').value, max = new Date(t.getFullYear(), t.getMonth() + k + 1, 0).getDate();
    var y = { id: +t, n: n, q: q, d: iso(t), r: iso(new Date(t.getFullYear(), t.getMonth() + k, Math.min(t.getDate(), max))), o: '', s: n === online ? 1 : 0 };
    s.book.push(y); cur = y.id; pre = preQ = ''; online = 0; adding = false;
    msg = save() ? '收好了。記得加入行事曆，到時候才找得到。' : '這個瀏覽器不讓網頁存檔，關掉就會不見。請先加入行事曆。';
    track(function(g){ g.start(ENTRY); g.event('slip_save', {}); });
    draw(); $('#msg').scrollIntoView({ block: 'nearest' });
  }
  draw();
}
})();
