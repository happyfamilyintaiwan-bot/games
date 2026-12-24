/* =====================================================================
   hy-ear v1.0｜編織日和・聽辨練習共用流程（中文聲調、日語促音）
   負責：前測、練習、再測、前後對比、播放、中途離開再回來。
   抽題加權、混淆紀錄、存檔交給 /lib/hy-trainer/hy-trainer.js。
   題目、音檔、文案由各頁的 data.js 提供，寫法見 README.md。
   規則：整份檔案不含「和號」字元（core §3-1 #7），註解只用區塊註解。
   ===================================================================== */
(function (root) {
  'use strict';
  var TRI = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M1 1v22l18-11z"/></svg>';

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function pct(r) { return Math.round(r.c / r.n * 100); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function ic() { return '<span class="ic">' + TRI + '</span>'; }

  function create(C) {
    var T = C.text, el = C.root, tr = HyTrainer.create({ key: C.key, order: C.order, start: C.order.length });
    var audio = new Audio(), token = 0, warm = null;
    audio.preload = 'auto';

    function hy(fn, a) { try { if (root.hyGame) root.hyGame[fn].apply(null, a); } catch (e) {} }
    function get(k) { return tr.get(k, null); }
    function set(k, v) { tr.set(k, v); }
    function done() { return get('done') || 0; }
    function level(n) { return 'l' + (n < 10 ? '0' : '') + n; }
    function $(s) { return el.querySelector(s); }
    function on(s, fn) { var x = $(s); if (x) x.addEventListener('click', fn); }
    function show(html) {
      stop(); el.innerHTML = html;
      var h = $('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    }

    /* ---------- 播放：同一個 audio 元件重複用，iPhone 才能連續播 ---------- */
    function stop() { token++; audio.pause(); el.querySelectorAll('.play').forEach(function (x) { x.classList.remove('play'); }); }
    function play(src, btn, cb) {
      stop(); cb = cb || {};
      var my = token, begun = false, timer;
      function live() { return my === token; }
      function fail() { if (!live()) return; clearTimeout(timer); stop(); if (cb.fail) cb.fail(); }
      audio.onplaying = function () { if (!live()) return; begun = true; clearTimeout(timer); if (btn) btn.classList.add('play'); if (cb.ok) cb.ok(); };
      audio.onended = function () { if (!live()) return; if (btn) btn.classList.remove('play'); if (cb.end) cb.end(); };
      audio.onerror = fail;
      timer = setTimeout(function () { if (!begun) fail(); }, 9000);
      audio.src = C.audio + src + '.mp3';
      var p = audio.play();
      if (p) p.catch(function (e) {
        if (!live()) return;
        if (e.name === 'NotAllowedError') { clearTimeout(timer); if (cb.tap) cb.tap(); return; }   /* 瀏覽器要求先點一下，不算壞掉 */
        if (e.name !== 'AbortError') fail();
      });
    }
    function preload(it) { if (!it) return; warm = new Audio(); warm.preload = 'auto'; warm.src = C.audio + it.s + '.mp3'; }

    /* ---------- 首頁 ---------- */
    function home() {
      var run = get('run'), pre = get('pre'), post = get('post'), k = done() + 1, h;
      if (run) {
        h = '<h2>' + T.back + '</h2><p>' + fill(T.backAt, { i: run.i + 1, n: run.items.length }) + '</p><button class="act" id="go">' + T.cont + '</button><div><button class="lk" id="quit">' + T.drop + '</button></div>';
        show(h); on('#go', function () { begin(run, true); });
        on('#quit', function () { set('run', null); home(); });
        return;
      }
      if (!pre) {
        show('<h2>' + T.introH + '</h2><p>' + T.introP + '</p>' + C.introArt + '<p class="sub">' + T.introHow + '</p><div class="push"></div><button class="act" id="go">' + T.startTest + '</button><p class="fine">' + T.sound + '</p>');
        on('#go', function () { start('test'); }); return;
      }
      if (k > C.sessions) {
        if (!post) { show('<h2>' + T.finalH + '</h2><p>' + T.finalP + '</p><button class="act" id="go">' + T.retest + '</button>'); on('#go', function () { start('retest'); }); return; }
        if (post.after < C.sessions) { show('<h2>' + T.finalH + '</h2><p>' + T.finalP + '</p><button class="act" id="go">' + T.retest + '</button>'); on('#go', function () { start('retest'); }); return; }
        result(); return;
      }
      show(st(fill(T.prac, { k: k, n: C.sessions }), '', C.sessions, k - 1) + '<h2>' + C.sessionTitle(k) + '</h2><p>' + C.sessionNote(k) + '</p>' + (tr.today().n ? '<p class="sub">' + T.already + '</p>' : '') +
        '<button class="act" id="go">' + fill(T.startPrac, { k: k }) + '</button><div>' + (k > 2 ? '<button class="lk" id="re">' + T.retest + '</button>' : '') + (post ? '<button class="lk" id="res">' + T.seeRes + '</button>' : '') + '</div>' +
        '<p class="fine" style="margin-top:20px">' + fill(T.first, { p: pct(pre) }) + '</p>' + resetLink());
      on('#go', function () { start('practice'); }); on('#re', function () { start('retest'); }); on('#res', result); bindReset();
    }
    function resetLink() { return '<div class="push"></div><div><button class="lk fine" id="reset">' + T.reset + '</button></div>'; }
    function bindReset() {
      var armed = false;
      on('#reset', function () {
        if (!armed) { armed = true; $('#reset').textContent = T.resetSure; return; }
        ['pre', 'post', 'done', 'run', 'extra', 'voted'].forEach(function (k) { set(k, null); }); tr.reset(); home();
      });
    }
    function st(a, b, n, d) {
      var s = ''; for (var i = 0; i < n; i++) s += '<i' + (i < d ? ' class="d"' : '') + '></i>';
      return '<div class="st"><span>' + a + '</span><span>' + b + '</span></div><div class="tick" aria-hidden="true">' + s + '</div>';
    }

    /* ---------- 一輪題目 ---------- */
    function start(kind) {
      var k = done() + 1, items = kind === 'practice' ? C.practice(k, tr) : kind === 'extra' ? C.extra() : C.test();
      var run = { kind: kind, k: kind === 'practice' ? k : done(), items: items, i: 0, c: 0, miss: [] };
      set('run', run); begin(run, false);
    }
    function begin(run, resumed) {
      if (tr.hasProgress() || get('pre') || resumed) hy('start', ['saved']);
      else hy('start', [/[?]ref=share/.test(location.search) ? 'shared' : 'direct']);
      hy('roundStart', [{ option: run.kind === 'extra' ? 'new_voice' : run.kind, level: level(run.k) }]);
      if (run.kind === 'practice') tr.roundBegin();
      if (run.i >= run.items.length) finish(run); else ask(run);
    }
    function label(run) { return run.kind === 'practice' ? fill(T.prac, { k: run.k, n: C.sessions }) : run.kind === 'extra' ? T.extra : T.check; }
    function ask(run) {
      var it = run.items[run.i], n = run.items.length, ready = false, answered = false, t0 = 0;
      show(st(label(run), (run.i + 1) + ' / ' + n, n, run.i) + '<h2>' + C.question(it) + '</h2><button class="stone" id="play" aria-label="' + T.play + '">' + TRI + '</button><div class="hear" id="hear" role="status">' + T.loading + '</div>' +
        '<div class="den' + (it.o.length === 4 ? ' four' : '') + '">' + it.o.map(function (o) { return '<button disabled data-o="' + o + '">' + C.option(it, o) + '</button>'; }).join('') + '</div>');
      function go() {
        $('#hear').textContent = T.loading;
        play(it.s, $('#play'), {
          ok: function () { $('#hear').textContent = T.again; if (!ready) { ready = true; t0 = Date.now(); el.querySelectorAll('.den button').forEach(function (b) { b.disabled = false; }); } },
          tap: function () { $('#hear').textContent = T.tap; },
          fail: function () { $('#hear').innerHTML = T.failed + ' <button class="lk" id="retry" style="margin:0">' + T.retry + '</button>'; on('#retry', go); }
        });
      }
      on('#play', go);
      el.querySelectorAll('.den button').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!ready || answered) return;
          answered = true; answer(run, it, b.getAttribute('data-o'), Date.now() - t0);
        });
      });
      go(); preload(run.items[run.i + 1]);
    }
    function answer(run, it, a, rt) {
      var ok = a === it.a;
      if (ok) run.c++; else run.miss.push([it.a, a]);
      run.i++;
      if (run.kind === 'practice') tr.record(it.id, ok, { rt: rt, answer: a });
      set('run', run);
      function next() { if (run.i >= run.items.length) finish(run); else ask(run); }
      if (run.kind !== 'practice') { next(); return; }
      var fb = C.feedback(it, a, ok);
      show(st(label(run), run.i + ' / ' + run.items.length, run.items.length, run.i) + '<h2>' + fb.title + '</h2>' + fb.html +
        '<div class="pair">' + fb.rows.map(function (r, i) { return '<button class="row ' + (r.cls || '') + '" data-r="' + i + '" aria-label="' + T.play + ' ' + r.name + '">' + r.html + ic() + '</button>'; }).join('') + '</div>' +
        (fb.tip ? '<p>' + fb.tip + '</p>' : '') + '<p class="fine" id="snd" role="status"></p><div class="push"></div><button class="act" id="next">' + (run.i >= run.items.length ? T.finish : T.next) + '</button>');
      var rows = el.querySelectorAll('.row');
      function one(i, chain) {
        $('#snd').textContent = '';
        play(fb.rows[i].s, rows[i], { end: function () { if (chain) if (i + 1 < rows.length) one(i + 1, true); }, fail: function () { $('#snd').textContent = T.failed; } });
      }
      rows.forEach(function (r, i) { r.addEventListener('click', function () { one(i, false); }); });
      on('#next', next);
      if (!ok) one(0, true);
    }
    function finish(run) {
      var r = { c: run.c, n: run.items.length, miss: run.miss, after: done() };
      set('run', null);
      hy('roundEnd', [{ result: 'complete', item_count: r.n, correct_count: r.c }]);
      if (run.kind === 'practice') {
        tr.roundEnd({ gate: false }); set('done', run.k);
        var last = run.k >= C.sessions;
        show(st(fill(T.prac, { k: run.k, n: C.sessions }), '', C.sessions, run.k) + '<h2>' + fill(T.pracDone, { k: run.k }) + '</h2><p>' + fill(T.got, { c: r.c, n: r.n }) + '</p>' + trick(r.miss) + '<p class="sub">' + (last ? T.finalP : T.rest) + '</p><div class="push"></div><button class="act" id="go">' + (last ? T.retest : T.stopDay) + '</button><div>' + (last ? '' : '<button class="lk" id="more">' + T.more + '</button>') + '</div>');
        on('#go', function () { if (last) start('retest'); else home(); }); on('#more', function () { start('practice'); });
        return;
      }
      if (run.kind === 'test') {
        set('pre', r);
        var p = pct(r);
        show('<h2>' + fill(T.preH, { c: r.c, n: r.n }) + '</h2>' + '<p style="font-size:56px;line-height:1.2;margin-top:18px">' + p + '%</p><p class="sub">' + T.guess + '</p>' + trick(r.miss) + '<p>' + (p >= 90 ? T.preHigh : T.preP) + '</p><div class="push"></div><button class="act" id="go">' + fill(T.startPrac, { k: 1 }) + '</button><div>' + shareBtns() + '</div>');
        on('#go', function () { start('practice'); }); bindShare(p); return;
      }
      if (run.kind === 'extra') set('extra', r); else set('post', r);
      result();
    }
    function trick(miss) {
      var m = {}, best = null;
      miss.forEach(function (x) { var k = x.slice().sort().join('|'); m[k] = (m[k] || 0) + 1; if (!best || m[k] > m[best]) best = k; });
      var s = best ? C.tricky(best.split('|'), m[best], miss) : '';
      return s ? '<p>' + s + '</p>' : '';
    }

    /* ---------- 前後對比 ---------- */
    function result() {
      var a = get('pre'), b = get('post'), x = get('extra'), d = b.c - a.c, k = done();
      function y(r) { return 206 - pct(r) * 1.5; }
      var gy = 206 - C.guess * 1.5;
      var head = d > 2 ? T.up : d < -2 ? T.down : T.same;
      show('<h2>' + fill(head, { k: b.after }) + '</h2><svg class="chart" viewBox="0 0 323 244" role="img" aria-label="' + T.before + ' ' + pct(a) + '%, ' + T.now + ' ' + pct(b) + '%"><path d="M0 ' + gy + 'H323" stroke="var(--mid)" stroke-dasharray="3 5"/><path d="M66 ' + y(a) + 'L250 ' + y(b) + '" stroke="var(--deep)" stroke-width="2"/><circle cx="66" cy="' + y(a) + '" r="6" fill="var(--paper)" stroke="var(--deep)" stroke-width="2"/><circle cx="250" cy="' + y(b) + '" r="7" fill="var(--deep)"/>' +
        '<text x="66" y="' + (y(a) - 16) + '" text-anchor="middle" font-size="30">' + pct(a) + '%</text><text x="66" y="' + (y(a) + 26) + '" text-anchor="middle" font-size="15">' + T.before + '</text><text x="250" y="' + (y(b) - 18) + '" text-anchor="middle" font-size="42">' + pct(b) + '%</text><text x="250" y="' + (y(b) + 28) + '" text-anchor="middle" font-size="15">' + T.now + '</text></svg><p class="fine">' + T.line + '</p>' +
        '<p>' + T.fresh + '</p>' + trick(b.miss) + (x ? '<p>' + fill(T.extraGot, { c: x.c, n: x.n }) + '</p>' : '') + '<p class="fine">' + T.caution + '</p>' +
        (k < C.sessions ? '<button class="act" id="go">' + fill(T.startPrac, { k: k + 1 }) + '</button>' : (C.extra ? (x ? '' : '<button class="act" id="ex">' + T.tryExtra + '</button>') : '')) +
        '<div>' + shareBtns() + '</div><div class="ask" id="vote">' + (get('voted') ? '<p style="margin:0">' + T.thanks + '</p>' : '<p style="margin:0">' + T.voteQ + '</p><button class="lk" data-v="speak_yes">' + T.yes + '</button><button class="lk" data-v="speak_no">' + T.no + '</button>') + '</div>' + resetLink());
      on('#go', function () { start('practice'); }); on('#ex', function () { start('extra'); });
      bindShare(pct(b)); bindReset();
      el.querySelectorAll('[data-v]').forEach(function (v) {
        v.addEventListener('click', function () { set('voted', 1); hy('event', [C.prefix + 'vote', { option: v.getAttribute('data-v') }]); $('#vote').innerHTML = '<p style="margin:0">' + T.thanks + '</p>'; });
      });
    }

    /* ---------- 分享 ---------- */
    function shareBtns() { return '<button class="lk" id="share">' + T.share + '</button>'; }
    function bindShare(p) {
      on('#share', function () {
        var url = C.url + '?ref=share', text = fill(T.shareText, { p: p });
        if (navigator.share) {
          navigator.share({ text: text, url: url }).then(function () { hy('share', ['native', 'result']); }).catch(function (e) { if (e.name === 'AbortError') hy('event', ['share_cancel', { method: 'native', content_type: 'result' }]); });
        } else copy(text + ' ' + url, $('#share'), 'result');
      });
    }
    function copy(s, btn, type) {
      var old = btn.textContent;
      function ok() { btn.textContent = T.copied; hy('share', ['copy_link', type]); setTimeout(function () { btn.textContent = old; }, 2000); }
      function bad() { root.prompt(T.copyThis, s); }
      if (navigator.clipboard) navigator.clipboard.writeText(s).then(ok, bad); else bad();
    }

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var a = document.activeElement, inEar = a === document.body || el.contains(a);
      if (!inEar) return;
      if (/^[1-4]$/.test(e.key)) { var b = el.querySelectorAll('.den button')[e.key - 1]; if (b) b.click(); }
      else if (e.key === 'r' || e.key === 'R') { var s = $('#play'); if (s) s.click(); }
      else if (e.key === 'Enter') { if (a.tagName !== 'BUTTON') { var n = $('.act'); if (n) n.click(); } }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });

    home();
    return { trainer: tr, home: home, copy: copy };
  }

  root.HyEar = { create: create, shuffle: shuffle, version: '1.0' };
})(window);
