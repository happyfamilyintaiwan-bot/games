/* 遊戲規則：不碰畫面，可以用 node 單獨測試。
   進度一律由「每天走了多少公里」重新算出來，所以改小步數時，章和紀念品也會跟著退回，不會重複加。 */
(function (root) {
  var D = typeof module !== 'undefined' ? require('./routes.js') : root.DATA;
  var MAX = 100000, BACK = 7, EPS = 1e-6;
  var r1 = function (x) { return Math.round(x * 1000) / 1000; };

  function route(id) { return D.ROUTES.find(function (r) { return r.id === id; }); }
  function key(id, v) { return id + ':' + v; }
  function variants(r) { return r.short ? ['short', 'full'] : ['full']; }

  var cache = {};
  /* 一趟旅程的站點、紀念品、驚喜位置（公里數從這趟的起點算） */
  function plan(k) {
    if (cache[k]) return cache[k];
    var p = k.split(':'), r = route(p[0]), at = 0, all = r.st.map(function (s) { at += s[2]; return { id: s[0], nat: s[1], at: at, icon: s[3], land: s[4] }; });
    var from = p[1] === 'short' ? all.findIndex(function (s) { return s.id === r.short; }) : 0, base = all[from].at;
    var stops = all.slice(from).map(function (s) { return { id: s.id, nat: s.nat, at: r1(s.at - base), icon: s.icon, land: s.land }; });
    var len = stops[stops.length - 1].at;
    var items = D.ITEMS.filter(function (i) { return i[1] === r.id; }).map(function (i) {
      var s = stops.find(function (x) { return x.id === i[2]; }); return s ? { id: i[0], at: r1(s.at + i[3]) } : null; }).filter(Boolean);
    /* 驚喜：每條路固定，但玩家看不到位置。短路線約 11 公里一個，長路線約 26 公里一個 */
    var seed = 7; for (var i = 0; i < k.length; i++) seed = (seed * 31 + k.charCodeAt(i)) % 2147483647;
    var rnd = function () { seed = seed * 48271 % 2147483647; return seed / 2147483647; };
    var gap = len < 150 ? 11 : 26, ev = [], n = Math.floor(rnd() * D.LAND.length), w = 0, x = gap * .5;
    var port = r.boat ? stops.find(function (s) { return s.id === r.boat; }).at : 0;
    while (x < len - 2) { if (x < port) ev.push({ id: D.SEA[w++ % D.SEA.length], at: r1(x) }); else { ev.push({ id: D.LAND[n % D.LAND.length], at: r1(x) }); n += 5; } x += gap * (.75 + rnd() * .5); }
    return cache[k] = { key: k, route: r, variant: p[1], stops: stops, len: len, items: items, events: ev };
  }

  function fresh() { return { v: 1, name: '', mate: 0, stride: 0.65, active: null, days: {}, trips: {}, diary: {} }; }
  function kmOf(S, k) { var t = 0; for (var d in S.days) t += S.days[d].a[k] || 0; return Math.min(r1(t), plan(k).len); }
  function used(day, except) { var t = 0; for (var k in day.a) if (k !== except) t += day.a[k]; return t; }

  /* 比對公里數，更新這趟的章、紀念品、驚喜；回傳這次新拿到的東西（照路上的順序） */
  function sync(S, k, date) {
    var P = plan(k), T = S.trips[k], km = kmOf(S, k), out = [];
    [['stops', 'stamps', 'stop'], ['items', 'items', 'item'], ['events', 'events', 'event']].forEach(function (g) {
      P[g[0]].forEach(function (x, i) {
        var id = g[2] === 'event' ? String(i) : x.id;
        if (km + EPS >= x.at) { if (!T[g[1]][id]) { T[g[1]][id] = date; out.push({ type: g[2], id: x.id, n: i, at: x.at }); } }
        else delete T[g[1]][id];
      });
    });
    if (km + EPS >= P.len) { if (!T.done) { T.done = date; out.push({ type: 'done', id: k, at: P.len + 1 }); } } else T.done = null;
    return out.sort(function (a, b) { return a.at - b.at; });
  }

  function start(S, id, v, date) {
    var k = key(id, v);
    if (!S.trips[k]) S.trips[k] = { from: date, done: null, stamps: {}, items: {}, events: {} };
    S.active = k;
    var got = sync(S, k, date);
    /* 今天走完上一條之後多出來的公里，接著算在新路線 */
    if (S.days[date] && !S.trips[k].done) got = got.concat(setSteps(S, date, S.days[date].n, date).got || []);
    return got;
  }

  function dayDiff(a, b) { return Math.round((Date.UTC.apply(null, ymd(b)) - Date.UTC.apply(null, ymd(a))) / 864e5); }
  function ymd(s) { var p = s.split('-').map(Number); return [p[0], p[1] - 1, p[2]]; }
  function shift(s, n) { var p = ymd(s), d = new Date(Date.UTC(p[0], p[1], p[2] + n)); return d.toISOString().slice(0, 10); }

  /* 設定某一天的「總步數」。同一天再輸入就是改成新的總數，不是相加 */
  function setSteps(S, date, n, today) {
    if (!S.active) return { err: 'noroute' };
    n = Math.floor(Number(n)); if (!(n >= 0)) return { err: 'nan' };
    if (n > MAX) return { err: 'max' };
    var diff = dayDiff(date, today); if (diff < 0 || diff > BACK) return { err: 'date' };
    var k = S.active, day = S.days[date] || { n: 0, s: S.stride, a: {} };
    var km = n * day.s / 1000, other = used(day, k);
    if (km + EPS < other) return { err: 'other', km: other, min: Math.ceil(other / day.s * 1000) };
    var before = kmOf(S, k), mine = day.a[k] || 0, sum = 0;
    for (var d in S.days) if (d !== date) sum += S.days[d].a[k] || 0;
    var room = Math.max(0, plan(k).len - sum), give = Math.min(km - other, room);
    day.n = n; day.a[k] = r1(give); if (!day.a[k]) delete day.a[k];
    S.days[date] = day;
    return { got: sync(S, k, date), before: before, after: kmOf(S, k), day: km, spare: r1(km - other - give), was: mine };
  }

  /* iPhone 捷徑帶來的步數，格式「1224_6543-1223_8000」（月日_步數）。只傳月日，手機用民國或日本年號也不會錯 */
  function parseSteps(t, today) {
    var o = {};
    try { t = decodeURIComponent(t); } catch (e) { return o; }
    String(t).split('-').forEach(function (x) {
      var m = /^(\d{4})_(\d[\d.,'\s]*)$/.exec(x.trim()); if (!m) return;
      var n = Number(m[2].replace(/[.,'\s](?=\d{3}(\D|$))/g, '').replace(',', '.')); if (!(n >= 0 && n <= MAX)) return;
      for (var i = 0; i <= BACK; i++) { var d = shift(today, -i); if (d.slice(5).replace('-', '') === m[1]) o[d] = Math.max(o[d] || 0, Math.floor(n)); }
    });
    return o;
  }
  /* 從第一次出發那天起，由舊到新登記；只會補多，不會把手動登記的數字改少。走完一條路就停，剩下的等選好下一條路再接 */
  function importSteps(S, days, today) {
    var R = { n: 0, km: 0, got: [], wait: false }, from = Object.keys(S.trips).map(function (k) { return S.trips[k].from; }).sort()[0];
    if (!S.active) { R.wait = true; return R; }
    Object.keys(days).sort().forEach(function (d) {
      if (d < from || R.wait) return;
      if (S.trips[S.active].done) { R.wait = true; return; }
      var r = setSteps(S, d, Math.max(days[d], S.days[d] ? S.days[d].n : 0), today); if (r.err) return;
      R.n++; R.km += r.after - r.before; R.got = R.got.concat(r.got); if (r.spare > 0 && S.trips[S.active].done) R.wait = true;
    });
    R.km = r1(R.km); return R;
  }

  /* 收藏總覽 */
  function book(S) {
    var items = {}, shells = {}, stamps = 0, km = 0;
    for (var k in S.trips) {
      var T = S.trips[k], id = k.split(':')[0], v = k.split(':')[1];
      for (var i in T.items) if (!items[i] || T.items[i] < items[i]) items[i] = T.items[i];
      stamps += Object.keys(T.stamps).length; km += kmOf(S, k);
      if (T.done) shells[id] = v === 'full' || shells[id] === 'gold' ? 'gold' : 'silver';
    }
    return { items: items, shells: shells, stamps: stamps, km: r1(km), routes: Object.keys(shells).length, all: Object.keys(shells).length === D.ROUTES.length };
  }

  function pack(S) { return 'CW1.' + b64(unescape(encodeURIComponent(JSON.stringify(S)))); }
  function unpack(t) {
    try {
      t = String(t).trim(); if (t.slice(0, 4) !== 'CW1.') return null;
      var o = JSON.parse(decodeURIComponent(escape(unb64(t.slice(4))))), S = fresh();
      if (!o || o.v !== 1 || typeof o.days !== 'object' || typeof o.trips !== 'object') return null;
      S.name = String(o.name || '').slice(0, 20); S.mate = [0, 1, 2].indexOf(o.mate) < 0 ? 0 : o.mate;
      S.stride = o.stride >= .3 && o.stride <= 1.2 ? +o.stride : .65;
      var good = function (k) { var p = String(k).split(':'), r = route(p[0]); return r && variants(r).indexOf(p[1]) >= 0; }, dt = /^\d{4}-\d\d-\d\d$/;
      for (var k in o.trips) if (good(k)) S.trips[k] = { from: dt.test(o.trips[k].from) ? o.trips[k].from : '2026-01-01', done: null, stamps: {}, items: {}, events: {} };
      Object.keys(o.days).sort().forEach(function (d) {
        var x = o.days[d]; if (!dt.test(d) || !(x.n >= 0 && x.n <= MAX) || !(x.s >= .3 && x.s <= 1.2)) return;
        var a = {}; for (var k in x.a) if (S.trips[k] && x.a[k] > 0 && x.a[k] <= 130) a[k] = +x.a[k];
        S.days[d] = { n: x.n, s: x.s, a: a }; for (var j in a) sync(S, j, d);
      });
      for (var t2 in S.trips) sync(S, t2, S.trips[t2].from);
      D.EVENTS.forEach(function (e) { var v = o.diary && o.diary[e]; if (v) S.diary[e] = { a: !!v.a, b: !!v.b }; });
      S.active = S.trips[o.active] ? o.active : null;
      return S;
    } catch (e) { return null; }
  }
  function b64(s) { return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'); }
  function unb64(s) { return typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary'); }

  var E = { DATA: D, route: route, key: key, variants: variants, plan: plan, fresh: fresh, kmOf: kmOf, start: start, setSteps: setSteps, parseSteps: parseSteps, importSteps: importSteps, book: book, pack: pack, unpack: unpack, shift: shift, MAX: MAX, BACK: BACK };
  if (typeof module !== 'undefined') module.exports = E; else root.ENGINE = E;
})(this);
