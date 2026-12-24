/* 畫面。所有看得到的字都從 text.<語言>.js 拿 */
{
  const E = window.ENGINE, A = window.ART;
  /* 語言由各語言頁面設定 window.CWALK_LANG，每頁只載一種文字檔 */
  const lang = window.CWALK_LANG, T = window.TEXT[lang], U = T.ui;
  const NAT = {}; E.DATA.ROUTES.forEach(r => r.st.forEach(s => NAT[s[0]] = s[1]));
  const $ = i => document.getElementById(i), KEY = 'hy_cwalk_v1', SENT = 'hy_cwalk_sent_v1';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, v = {}) => U[k].replace(/\{(\w+)\}/g, (m, x) => v[x] === undefined ? m : v[x]);
  const nf = n => Number(n).toLocaleString(T.lang, { useGrouping: 'always' }), kmf = n => Number(n).toLocaleString(T.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: 'always' }), stn = id => T.st[id][0] || NAT[id];
  const rname = P => T.routes[P.route.id][0] + (P.route.short ? U.sep + U[P.variant] : ''), nat = id => stn(id) === NAT[id] ? '' : `<p class="sm" lang="es">${NAT[id]}</p>`;
  let mem = true;
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); mem = true; } catch (e) { mem = false; } };

  let S = E.unpack(read(KEY) || '') || E.fresh();
  let tab = S.active ? 'walk' : 'map', pick = null, pickV = 'short', pickMate = S.mate, msg = '', bad = false, theDay = null, queue = [], openDlg = null;
  const save = () => put(KEY, E.pack(S));
  /* 今天一律用使用者當地日期 */
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const md = d => { const p = d.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(T.lang, { month: 'short', day: 'numeric' }); };
  const face = i => `<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="${['#cfe3df', '#f3dcae', '#dfe6c4'][i]}"/>${i === 2 ? A.dog(22, 62, 1.15) : A.man(30, 104, .86, i + 1)}</svg>`;
  const mates = sel => `<div class="pal">${T.mates.map((m, i) => `<button type="button" data-mate="${i}" aria-pressed="${i === sel}"><svg viewBox="0 0 120 108" aria-hidden="true"><rect width="120" height="108" fill="${['#cfe3df', '#f3dcae', '#dfe6c4'][i]}"/><path d="M0 82Q50 66 120 78V108H0z" fill="${['#7fae97', '#c9a55c', '#8aa765'][i]}"/>${i === 2 ? A.dog(54, 98, 1.3) : A.man(60, 100, .96, i + 1)}</svg>${m.n}<small>${m.d}</small></button>`).join('')}</div>`;

  /* ---- 統計：只送開始、走到一半、走完、第幾天後回來、想要 App。步數、公里、步長、日期都不送 ---- */
  const ev = (n, p) => { try { window.hyGame.event(n, p); } catch (e) {} };
  const sent = () => { try { return JSON.parse(read(SENT)) || {}; } catch (e) { return {}; } };
  const once = (k, n, p) => { const o = sent(); if (o[k]) return; o[k] = 1; try { localStorage.setItem(SENT, JSON.stringify(o)); } catch (e) {} ev(n, p); };
  const opt = k => k.replace(':', '_');
  function track() {
    const k = S.active, P = E.plan(k), tr = S.trips[k], from = Object.values(S.trips).map(x => x.from).sort()[0], days = Math.round((new Date(today()) - new Date(from)) / 864e5);
    [1, 7, 28].forEach(d => { if (days >= d) once('r' + d, 'cwalk_return', { milestone: d }); });
    if (E.kmOf(S, k) >= P.len / 2) once('h' + k, 'cwalk_half', { option: opt(k) });
    if (tr.done) once('d' + k, 'round_end', { option: opt(k), result: 'complete' });
  }

  /* ---- 路線圖 ---- */
  function state(id) { const tr = Object.keys(S.trips).filter(k => k.startsWith(id + ':')); return { any: tr.length > 0, now: !!S.active && S.active.startsWith(id + ':'), shell: E.book(S).shells[id] || null }; }
  function vMap() {
    const b = E.book(S);
    return `<header class="hero"><h2>${U.title}</h2><p>${U.tag}</p></header>${A.map(E.DATA.ROUTES, state, stn('santiago').split(' ')[0])}
    ${msg && tab === 'map' ? `<p class="ph msg ${bad ? 'bad' : ''}" role="status">${msg}</p>` : ''}<div class="ph"><h2>${U.mapH}</h2><p>${U.mapP}</p></div><div class="rl">${E.DATA.ROUTES.map(r => { const s = state(r.id), P = E.plan(E.key(r.id, r.short ? 'short' : 'full')), F = E.plan(E.key(r.id, 'full'));
      return `<button type="button" data-r="${r.id}">${A.shell(s.shell, r.c)}<span><b>${T.routes[r.id][0]}</b><span class="sm">${t('km', { n: Math.round(P.len) })}${r.short ? '<br>' + U.full + U.sep + t('km', { n: Math.round(F.len) }) : ''}</span></span><span class="tag">${s.now ? U.now : s.shell ? U[s.shell] : !b.routes && !S.active && r.id === 'frances' ? U.newbie : ''}</span></button>`; }).join('')}</div>`;
  }
  function vRoute() {
    const r = E.route(pick), vs = E.variants(r); if (!vs.includes(pickV)) pickV = vs[0];
    const k = E.key(pick, pickV), P = E.plan(k), tr = S.trips[k], first = P.stops[0], lastS = P.stops[P.stops.length - 1], isNow = S.active === k;
    return `${A.scene({ land: first.land, lm: A.lmOf(first.id, first.icon), seed: k, tod: 0, h: 260, alt: stn(first.id) })}<div class="in">
    <div><h2 id="top" tabindex="-1">${T.routes[pick][0]}</h2>${r.nat === T.routes[pick][0] ? '' : `<p class="sm" lang="es">${r.nat}</p>`}</div><p>${T.routes[pick][1]}</p>
    <div class="pick" role="radiogroup" aria-label="${U.mapH}">${vs.map(v => { const Q = E.plan(E.key(pick, v)), d = S.trips[E.key(pick, v)]; return `<label><input type="radio" name="v" value="${v}" ${v === pickV ? 'checked' : ''}><span><b>${vs.length > 1 ? U[v] + U.sep : ''}${t('fromTo', { a: stn(Q.stops[0].id), b: stn(Q.stops[Q.stops.length - 1].id) })}</b><span class="sm">${t('km', { n: Math.round(Q.len) })}<br>${t('days', { n: Math.ceil(Q.len / 3.9) })}${d ? `<br>${d.done ? U.done : t('progress', { b: kmf(E.kmOf(S, E.key(pick, v))), c: kmf(Q.len) })}` : ''}</span></span></label>`; }).join('')}</div>
    <p class="facts"><span>${t('stampN', { n: P.stops.length })}</span><span>${t('itemN', { n: P.items.length })}</span><span>${t('surpriseN', { n: P.events.length })}</span></p>${r.boat ? `<p>${U.boat}</p>` : ''}
    ${S.active ? '' : `<h3>${U.h1}</h3>${mates(pickMate)}<p class="hand">${T.mates[pickMate].hi}</p>`}
    ${tr && tr.done ? `<p class="msg">${U.done}</p>` : `<button class="btn" type="button" data-go="1">${isNow ? U.cont : tr ? U.sw : t('go', { a: stn(first.id) })}</button>`}
    ${S.active && !isNow && !S.trips[S.active].done && !(tr && tr.done) ? `<p class="sm">${U.swNote}</p>` : ''}
    <button class="btn alt" type="button" data-tab="map">${U.back}</button><p class="sm">${U.privacy}</p></div>`;
  }

  /* ---- 走路 ---- */
  function vWalk() {
    if (!S.active) return vMap();
    const P = E.plan(S.active), km = E.kmOf(S, S.active), tr = S.trips[S.active], td = today(), d = theDay && theDay <= td && theDay >= E.shift(td, -E.BACK) ? theDay : td;
    const ni = P.stops.findIndex(s => s.at > km + 1e-6), next = P.stops[ni], prev = P.stops[(ni < 0 ? P.stops.length : ni) - 1], day = S.days[d], pc = x => x / P.len * 100;
    const sea = P.route.boat && ni === P.stops.findIndex(s => s.id === P.route.boat), nearEv = P.events.concat(P.items).some(e => e.at > km && e.at - km < 2);
    const n = Object.keys(S.days).length, days = Array.from({ length: E.BACK + 1 }, (_, i) => E.shift(td, -i)).map((x, i) => `<option value="${x}" ${x === d ? 'selected' : ''}>${i === 0 ? U.today : i === 1 ? U.yest : t('dayago', { n: i })} ${md(x)}</option>`).join('');
    const seg = Math.floor(km / 9);
    return `${A.scene({ land: next ? next.land : 'city', lm: tr.done ? 'cathedral' : '', walk: true, boat: sea, mate: S.mate, seed: S.active + seg, tod: [1, 0, 1, 2][n % 4], h: 270, alt: U.sketch })}<div class="in">
    <div><p class="sm">${rname(P)}</p>${tr.done ? `<h2 class="big" style="font-size:36px">${t('arrivedAt', { a: stn(P.stops[P.stops.length - 1].id) })}</h2>` : `<p>${t('left', { a: `<b>${stn(next.id)}</b>` })}</p><p><span class="big" id="left">${kmf(Math.max(.1, next.at - km))}</span> ${U.unit}</p>`}</div>
    <div class="road ${P.stops.length > 16 ? 'many' : ''}"><i></i><i style="width:${pc(km)}%"></i>${P.stops.map(s => `<s class="${s.at <= km + 1e-6 ? 'on' : ''}" style="left:${pc(s.at)}%"></s>`).join('')}<em style="left:${pc(km)}%"></em><span style="left:-8px">${stn(P.stops[0].id)}</span><span style="right:-8px">${stn(P.stops[P.stops.length - 1].id)}</span></div>
    <div class="say">${face(S.mate)}<p class="hand">${nearEv && !tr.done ? U.near : tr.done ? T.mates[S.mate].end : T.mates[S.mate].say[(n + seg) % 4]}</p></div>
    ${tr.done ? `<p class="msg" role="status">${msg}</p><button class="btn" type="button" data-tab="map">${U.another}</button><button class="btn alt" type="button" data-card="1">${U.card}</button>` : `<form class="form" id="form"><label class="f">${U.which}<select id="day">${days}</select></label>
    <div class="row"><label class="f" for="steps">${d === td ? U.steps : t('stepsD', { d: md(d) })}<input id="steps" inputmode="numeric" autocomplete="off" value="${day ? nf(day.n) : ''}" placeholder="${nf(6000)}"></label><button class="btn" type="submit">${U.upd}</button></div>
    <p class="msg ${bad ? 'bad' : ''}" id="msg" role="status">${msg}</p><p class="sm">${t('calc', { a: kmf((day ? day.n * day.s : 0) / 1000), b: kmf(km), c: kmf(P.len) })} ${U.note}</p></form>${/iPhone/.test(navigator.userAgent) ? `<a class="btn alt" href="#shortcut">${U.scGo}</a>` : ''}`}
    ${prev ? `<p class="sm"><b>${esc(stn(prev.id))}</b><br>${T.st[prev.id][1]}</p>` : ''}${mem ? '' : `<p class="msg bad">${U.noSave}</p>`}${Object.keys(S.days).length ? `<div class="want" id="want">${sent().app ? `<p>${U.appT}</p>` : `<p>${U.appQ}</p><button class="btn alt" type="button" data-app="1">${U.appB}</button>`}</div>` : ''}</div>`;
  }

  /* ---- 護照 ---- */
  function vPass() {
    const ks = Object.keys(S.trips).sort((a, b) => (b === S.active) - (a === S.active) || (S.trips[a].from < S.trips[b].from ? 1 : -1));
    return `<section class="cover">${A.shell('gold', '#7d2c1c')}<div><h2>${U.passH}</h2><p>${U.passP}</p></div><label for="nm">${U.passOwner}<input id="nm" maxlength="20" autocomplete="off" placeholder="${U.passName}" value="${esc(S.name)}"></label></section>
    ${ks.length ? ks.map(k => { const P = E.plan(k), tr = S.trips[k], pages = []; for (let i = 0; i < P.stops.length; i += 6) pages.push(P.stops.slice(i, i + 6));
      return `<section><div class="ph"><h3>${rname(P)}</h3><p class="sm">${U.dep} ${tr.from.replace(/-/g, '.')}${tr.done ? `&emsp;${U.arr} ${tr.done.replace(/-/g, '.')}` : ''}&emsp;${t('slash', { a: Object.keys(tr.stamps).length, b: P.stops.length })}</p></div>
      <div class="fold" tabindex="0" aria-label="${T.routes[P.route.id][0]}">${pages.map((pg, i) => `<div class="pg"><header><span lang="es">${P.route.nat}</span><span>${i + 1}/${pages.length}</span></header><div class="box">${pg.map(s => `<div>${tr.stamps[s.id] ? A.stamp(s.id, s.icon, stn(s.id), tr.stamps[s.id]) : `<span>${stn(s.id)}<br>${t('km', { n: Math.round(s.at) })}</span>`}</div>`).join('')}</div></div>`).join('')}</div></section>`; }).join('') : `<div class="in"><p>${U.passEmpty}</p><button class="btn" type="button" data-tab="map">${U.mapH}</button></div>`}
    <p class="in sm">${U.passNote}</p>`;
  }

  /* ---- 收藏 ---- */
  function vBox() {
    const b = E.book(S), found = Object.keys(b.items).length, ends = Object.values(S.diary).reduce((a, d) => a + !!d.a + !!d.b, 0);
    return `<div class="in"><h2>${U.boxH}</h2>${b.all ? `<div><h3>${U.allH}</h3><p>${U.allP}</p></div>` : ''}
    <div><div class="hd"><h3>${U.shells}</h3><b>${t('slash', { a: b.routes, b: E.DATA.ROUTES.length })}</b></div><p class="sm">${U.shellsP}</p></div>
    <div class="grid g5">${E.DATA.ROUTES.map(r => `<figure>${A.shell(b.shells[r.id], r.c)}${T.routes[r.id][0]}</figure>`).join('')}</div></div>
    <div class="in sec"><div><div class="hd"><h3>${U.items}</h3><b>${t('slash', { a: found, b: E.DATA.ITEMS.length })}</b></div><p class="sm">${U.itemsP}</p></div>
    <div class="grid g3">${E.DATA.ITEMS.map(i => { const r = E.route(i[1]), inShort = r.short && E.plan(E.key(r.id, 'short')).items.some(x => x.id === i[0]), on = b.items[i[0]]; return on ? `<button type="button" data-item="${i[0]}">${A.item(i[0], true)}<b>${T.items[i[0]][0]}</b></button>` : `<figure>${A.item(i[0], false)}<span class="sm">${t(r.short && !inShort ? 'hintF' : 'hintR', { a: T.routes[r.id][0] })}</span></figure>`; }).join('')}</div></div>
    <div class="in sec"><div><div class="hd"><h3>${U.diary}</h3><b>${t('slash', { a: ends, b: E.DATA.EVENTS.length * 2 })}</b></div><p class="sm">${U.diaryP}</p></div>
    <div class="dl">${E.DATA.EVENTS.map(e => { const d = S.diary[e], x = T.events[e]; return d ? `<details><summary>${x[0]}</summary>${d.a ? `<p><b>${x[2]}</b><br>${x[3]}</p>` : ''}${d.b ? `<p><b>${x[4]}</b><br>${x[5]}</p>` : ''}</details>` : `<p>${U.dHidden}</p>`; }).join('')}</div></div>
    <div class="in sec"><h3>${U.setH}</h3><div><b>${U.mate}</b></div>${mates(S.mate)}
    <div class="row"><label class="f" for="stride">${U.stride}<input id="stride" inputmode="decimal" autocomplete="off" value="${S.stride}"></label><button class="btn" type="button" id="stSave">${U.save}</button></div><p class="sm">${U.strideP}</p>
    <label class="f" for="code">${U.imp}<textarea id="code" rows="3" autocomplete="off" spellcheck="false"></textarea></label><p class="sm">${U.expP}</p>
    <button class="btn alt" type="button" id="exp">${U.exp}</button><button class="btn alt" type="button" id="imp">${U.impB}</button><p class="msg" id="setMsg" role="status"></p><p class="sm">${U.privacy}</p><button class="btn alt" type="button" id="reset">${U.tReset}</button></div>`;
  }

  const NAV = [['walk', 'M10 40L18 26L13 16M18 26L30 36M8 24L13 16L24 20M14 8h.1'], ['map', 'M4 12L16 6L28 12L40 6V36L28 42L16 36L4 42zM16 6V36M28 12V42'], ['pass', 'M8 6H36V42H8zM22 30L12 21Q16 12 22 15Q28 12 32 21zM16 36H28'], ['box', 'M8 18H36L33 42H11zM14 18Q14 6 22 6T30 18']];
  const TN = { walk: 'tabWalk', map: 'tabMap', pass: 'tabPass', box: 'tabBox' };
  function draw(top) {
    $('main').innerHTML = pick ? vRoute() : { walk: vWalk, map: vMap, pass: vPass, box: vBox }[tab]();
    $('nav').innerHTML = NAV.map(n => `<button type="button" data-tab="${n[0]}" ${n[0] === (pick ? 'map' : tab) ? 'aria-current="page"' : ''}><svg viewBox="0 0 44 48" aria-hidden="true"><path d="${n[1]}"/></svg>${U[TN[n[0]]]}</button>`).join('');
    if (top) scrollTo(0, Math.min(scrollY, $('app').getBoundingClientRect().top + scrollY));
    if (!pick && tab === 'pass') document.querySelectorAll('.fold').forEach(f => { const e = [...f.querySelectorAll('.pg')].filter(p => p.querySelector('svg')).pop(); if (e) f.scrollLeft = e.offsetLeft - f.offsetLeft - (f.clientWidth - e.clientWidth) / 2; });
  }

  /* ---- 一個一個揭曉 ---- */
  function show() {
    const q = queue[0], D = $('dlg'); if (!q) { openDlg = null; if (D.open) D.close(); draw(); return; }
    openDlg = q; let h = '';
    const more = queue.length - 1, nx = `<button class="btn" type="button" data-next="1">${more ? t('nextN', { n: more }) : q.type === 'stop' ? U.put : q.type === 'item' ? U.keep : U.next}</button>${more > 3 && q.type !== 'done' ? `<button class="btn alt" type="button" data-all="1">${U.all}</button>` : ''}`;
    if (q.type === 'stop') { const P = E.plan(q.k), s = P.stops[q.n], left = Math.round(P.len - s.at);
      h = `${A.scene({ land: s.land, lm: A.lmOf(s.id, s.icon), seed: s.id, tod: q.n % 3, h: 250, alt: stn(s.id), post: [stn(s.id), t('kmExact', { n: Math.round(s.at) })] })}<div class="in"><div><p class="kick">${q.n ? U.stop : U.dep}</p><h2>${stn(s.id)}</h2>${nat(s.id)}</div><p class="hand">${T.st[s.id][1]}</p><div class="st">${A.stamp(s.id, s.icon, stn(s.id), S.trips[q.k].stamps[s.id])}</div><p class="sm" style="text-align:center">${U.stampGot}${left ? '<br>' + t('leftKm', { a: stn(P.stops[P.stops.length - 1].id), n: left }) : ''}</p>${nx}</div>`; }
    if (q.type === 'item') h = `<div class="in"><p class="kick">${U.itemGot}</p><div class="it">${A.item(q.id, true)}</div><h2>${T.items[q.id][0]}</h2><p class="hand">${T.items[q.id][1]}</p>${nx}</div>`;
    if (q.type === 'event') { const x = T.events[q.id], P = E.plan(q.k), nxs = P.stops.find(s => s.at > q.at) || P.stops[0], sea = P.route.boat && nxs.id === P.route.boat;
      h = `${A.scene({ land: nxs.land, walk: true, boat: sea, mate: S.mate, seed: q.id + q.n, tod: q.id === 'stars' ? 2 : q.n % 2, h: 250, alt: x[0] })}<div class="in"><div><p class="kick">${U.evGot}</p><h2>${x[0]}</h2></div>${q.pick ? `<p class="hand">${x[q.pick === 'a' ? 3 : 5]}</p>${nx}` : `<p class="hand">${x[1]}</p><button class="btn" type="button" data-ev="a">${x[2]}</button><button class="btn" type="button" data-ev="b">${x[4]}</button>`}</div>`; }
    if (q.type === 'done') h = card(q.k, nx);
    D.className = q.pick ? '' : 'new'; D.innerHTML = h; if (!D.open) D.showModal(); D.scrollTop = 0; const f = D.querySelector('.btn'); if (f) f.focus({ preventScroll: true });
  }
  function card(k, btn) {
    const P = E.plan(k), tr = S.trips[k]; let st = 0, dn = 0; for (const d in S.days) { const a = S.days[d].a[k]; if (a) { st += a / S.days[d].s * 1000; dn++; } }
    const L = P.stops[P.stops.length - 1];
    return `<div class="card">${A.scene({ land: L.land, lm: A.lmOf(L.id, L.icon), walk: true, mate: S.mate, seed: k + 'end', tod: 2, h: 400, alt: U.card, post: [stn(L.id), tr.done.slice(2).replace(/-/g, '.')] })}</div><div class="in"><div><p class="kick">${U.card}</p><h2>${S.name ? t('nameArrived', { n: esc(S.name), a: stn(L.id) }) : t('arrivedAt', { a: stn(L.id) })}</h2><p class="sm">${rname(P)}<br>${tr.from.replace(/-/g, '.')} – ${tr.done.replace(/-/g, '.')}</p></div>
    <div class="nums"><p><b>${kmf(P.len)}</b>${U.kmU}</p><p><b>${nf(Math.round(st))}</b>${U.stepsU}</p><p><b>${dn}</b>${U.dayU}</p></div><div style="width:96px;margin:auto">${A.shell(P.variant === 'full' ? 'gold' : 'silver', P.route.c)}</div><p class="hand">${T.mates[S.mate].end}<br>${T.mates[S.mate].n}</p><p class="sm">${U.cardP}</p>${btn}<div class="imgs">${canShare ? `<button class="btn alt" type="button" data-img="share">${U.imgS}</button>` : ''}<button class="btn alt" type="button" data-img="save">${U.imgD}</button><button class="btn alt" type="button" data-img="copy">${U.cpy}</button></div><p class="msg" id="imgMsg" role="status"></p></div>`;
  }
  /* ---- 紀念卡圖片：在瀏覽器裡畫，不上傳；圖上不放名字和步數 ---- */
  const PATH = 'games.knittinghiyori.com/camino-walk/' + (lang === 'zh' ? '' : lang + '/'), URL0 = 'https://' + PATH + '?ref=share';
  const canShare = (() => { try { return navigator.canShare({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } })();
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function paint(k) {
    const P = E.plan(k), tr = S.trips[k], L = P.stops[P.stops.length - 1], W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    const cs = getComputedStyle(document.documentElement), serif = cs.getPropertyValue('--serif'), sans = cs.getPropertyValue('--sans'), name = T.routes[P.route.id][0], words = [U.title, name, U[P.variant], t('arrivedAt', { a: stn(L.id) }), U.imgBy, U.kmU, U.dayU, '編織日和'].join('') + '0123456789.,–';
    await Promise.race([Promise.all([document.fonts.load('900 60px ' + serif, words), document.fonts.load('700 30px ' + sans, words)]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    const svg = src => { const d = new DOMParser().parseFromString('<div>' + src + '</div>', 'text/html').querySelector('svg'), v = d.getAttribute('viewBox').split(' '); d.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); d.setAttribute('width', v[2] * 3); d.setAttribute('height', v[3] * 3); return load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(d))); };
    const pic = await svg(A.scene({ land: L.land, lm: A.lmOf(L.id, L.icon), walk: true, mate: S.mate, seed: k + 'end', tod: 2, h: 400, alt: '' })), sh = await svg(A.shell(P.variant === 'full' ? 'gold' : 'silver', P.route.c)), logo = await load('/icons/logo-knitting-240.webp');
    const fit = (s, y, size, w, font, col, max) => { do { x.font = `${w} ${size}px ${font}`; size -= 2; } while (x.measureText(s).width > max && size > 18); x.fillStyle = col; x.fillText(s, W / 2, y); };
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const ph = 700, sc = Math.max(1000 / pic.width, ph / pic.height); x.save(); x.beginPath(); x.rect(40, 40, 1000, ph); x.clip(); x.drawImage(pic, 540 - pic.width * sc / 2, 40 + ph + 36 - pic.height * sc, pic.width * sc, pic.height * sc); x.restore();
    x.drawImage(sh, W / 2 - 80, ph - 45, 160, 160 * sh.height / sh.width); x.textAlign = 'center';
    fit(t('arrivedAt', { a: stn(L.id) }), 940, 72, 900, serif, '#1f2f36', 980);
    fit(name + (P.route.short ? U.sep + U[P.variant] : ''), 1000, 38, 700, sans, '#b4432d', 980);
    const dn = Object.values(S.days).filter(d => d.a[k]).length;
    fit(`${kmf(P.len)} ${U.kmU}　${nf(dn)} ${U.dayU}`, 1078, 50, 900, serif, '#1f2f36', 980);
    fit(`${U.imgBy}　${tr.from.replace(/-/g, '.')} – ${tr.done.replace(/-/g, '.')}`, 1138, 30, 700, sans, '#526469', 980);
    x.save(); x.translate(W / 2, 480); x.rotate(-.35); x.translate(-W / 2, 0); x.globalAlpha = .1; fit('編織日和', 0, 190, 900, serif, '#fff', 1000); fit('games.knittinghiyori.com', 80, 60, 700, sans, '#fff', 1000); x.restore();
    x.fillStyle = '#f4b92b'; x.fillRect(0, 1200, W, 150); x.drawImage(logo, 40, 1225, 100, 100); x.textAlign = 'left'; x.fillStyle = '#1f2f36'; x.font = `700 34px ${sans}`; x.fillText('編織日和｜' + U.title, 164, 1268, 876); x.font = `700 28px ${sans}`; x.fillText(PATH, 164, 1312, 876);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  }
  async function image(how) {
    const k = queue[0] && queue[0].k || S.active, P = E.plan(k), m = s => { const e = $('imgMsg'); if (e) e.textContent = s; }, words = t('shr', { r: T.routes[P.route.id][0], n: nf(Math.round(P.len)) }) + ' ' + URL0;
    if (how === 'copy') { try { await navigator.clipboard.writeText(words); m(U.cpyD); ev('share', { method: 'copy_link', content_type: 'result' }); } catch (e) { m(URL0); } return; }
    try {
      const f = new File([await paint(k)], 'camino-walk-' + today() + '.jpg', { type: 'image/jpeg' });
      if (how === 'share') { await navigator.share({ files: [f], text: words }); ev('share', { method: 'native', content_type: 'result' }); }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); ev('export', { method: 'image', content_type: 'result' }); }
    } catch (e) { if (e && e.name === 'AbortError') ev('share_cancel', { method: 'native', content_type: 'result' }); else m(URL0); }
  }

  function reveal(got, k) { queue = got.map(g => ({ ...g, k })); if (queue.length) show(); else draw(); }

  /* ---- iPhone 捷徑：步數放在網址 # 後面（不會送到伺服器），head 最前面先收進 CWALK_IN 並從網址拿掉 ---- */
  let pend = null;
  function bring(got0) {
    const td = today(), r = E.importSteps(S, pend, td), k = S.active; tab = k ? 'walk' : 'map'; pick = null; theDay = null; bad = false;
    if (!r.wait) pend = null;
    msg = !k ? U.scWait : (r.n ? t('scIn', { d: r.n, n: kmf(r.km) }) : U.same) + (r.wait ? ' ' + U.scNext : '');
    if (k) { save(); track(); } draw(true); reveal((got0 || []).concat(r.got), k);
  }
  function fromShortcut() {
    const m = /^#steps=(.*)$/.exec(location.hash), v = m ? m[1] : window.CWALK_IN; window.CWALK_IN = undefined;
    if (m) history.replaceState(null, '', location.pathname + location.search);
    if (v === undefined || v === null) return false;
    const d = E.parseSteps(v, today()); if (Object.keys(d).length) { pend = d; once('scu', 'cwalk_shortcut', { option: 'used' }); if (!openDlg) bring(); return true; }
    tab = S.active ? 'walk' : 'map'; pick = null; msg = U.scBad; bad = true; draw(); return true;
  }
  addEventListener('hashchange', fromShortcut);

  function log(n) {
    const td = today(), d = theDay || td, r = E.setSteps(S, d, n, td); bad = !!r.err;
    if (r.err) { msg = r.err === 'max' ? U.eMax : r.err === 'date' ? U.eDate : r.err === 'other' ? t('eOther', { km: kmf(r.km), min: nf(r.min) }) : U.eNan; const m = $('msg'); if (m) { m.textContent = msg; m.className = 'msg bad'; $('steps').focus(); } return; }
    const df = r.after - r.before; msg = r.spare > 0 ? t('spare', { n: kmf(r.spare) }) : df > .001 ? t('walked', { n: kmf(df) }) : df < -.001 ? t('less', { n: kmf(-df) }) : U.same;
    save(); track(); draw(); reveal(r.got, S.active);
  }
  const num = v => { v = String(v).normalize('NFKC').replace(/\s/g, '').replace(/[.,'](?=\d{3}(\D|$))/g, ''); return /^\d+$/.test(v) ? +v : NaN; };

  document.addEventListener('click', e => {
    const b = e.target.closest('button,[data-r]'); if (!b) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; pick = null; msg = ''; bad = false; theDay = null; draw(true); }
    else if (d.r) { pick = d.r; const r = E.route(pick), a = S.active && S.active.startsWith(pick + ':') ? S.active.split(':')[1] : null; pickV = a || (r.short ? 'short' : 'full'); draw(true); $('top').focus({ preventScroll: true }); }
    else if (d.mate) { const i = +d.mate; if (pick) { pickMate = i; } else { S.mate = i; save(); } const y = scrollY; draw(); scrollTo(0, y); document.querySelector(`[data-mate="${i}"]`).focus({ preventScroll: true }); }
    else if (d.go) { if (!S.active) S.mate = pickMate; const isNew = !S.trips[E.key(pick, pickV)], got = E.start(S, pick, pickV, today()); save(); if (isNew) once('s' + S.active, 'round_start', { option: opt(S.active) }); track(); tab = 'walk'; pick = null; msg = ''; bad = false; theDay = null; if (pend) bring(got); else { draw(true); reveal(got, S.active); } }
    else if (d.next) { queue.shift(); show(); }
    else if (d.all) { const last = queue.find((q, i) => i && q.type === 'done'); queue = last ? [last] : []; show(); }
    else if (d.ev) { const q = queue[0]; q.pick = d.ev; S.diary[q.id] = Object.assign({ a: false, b: false }, S.diary[q.id], { [d.ev]: true }); save(); show(); }
    else if (d.app) { once('app', 'cwalk_app_want', { result: 'yes' }); $('want').innerHTML = `<p role="status">${U.appT}</p>`; }
    else if (d.img) image(d.img);
    else if (d.item) { queue = [{ type: 'item', id: d.item }]; show(); }
    else if (d.card) { queue = [{ type: 'done', k: S.active }]; show(); }
    else if (b.id === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = U.tAsk; return; } S = E.fresh(); save(); try { localStorage.removeItem(SENT); } catch (x) {} tab = 'map'; pick = null; pickMate = 0; msg = ''; draw(true); }
    else if (b.id === 'stSave') { const v = Number($('stride').value.normalize('NFKC').replace(',', '.')); const ok = v >= .3 && v <= 1.2; if (ok) { S.stride = Math.round(v * 1000) / 1000; save(); } say(ok ? U.saved : U.eStride, !ok); }
    else if (b.id === 'exp') { const c = E.pack(S), fb = () => { $('code').value = c; $('code').focus(); $('code').select(); say(U.copyBy); }; try { navigator.clipboard.writeText(c).then(() => { say(U.copied); ev('export', { method: 'copy_text' }); }, fb); } catch (x) { fb(); } }
    else if (b.id === 'imp') { const N = E.unpack($('code').value); if (!N) { say(U.impBad, true); return; } if (!b.dataset.sure) { b.dataset.sure = 1; say(U.impAsk); return; } S = N; save(); draw(); say(U.impOk); }
  });
  function say(m, isBad) { const x = $('setMsg'); x.textContent = m; x.className = 'msg' + (isBad ? ' bad' : ''); }
  document.addEventListener('submit', e => { e.preventDefault(); log(num($('steps').value)); });
  document.addEventListener('change', e => { if (e.target.name === 'v') { pickV = e.target.value; const y = scrollY; draw(); scrollTo(0, y); document.querySelector('[name=v]:checked').focus({ preventScroll: true }); } if (e.target.id === 'day') { theDay = e.target.value; msg = ''; bad = false; const y = scrollY; draw(); scrollTo(0, y); $('steps').focus({ preventScroll: true }); } });
  document.addEventListener('input', e => { if (e.target.id === 'nm') { S.name = e.target.value.slice(0, 20); save(); } });
  $('dlg').addEventListener('cancel', e => { e.preventDefault(); const q = queue[0]; if (q && q.type === 'event' && !q.pick) return; queue.shift(); show(); });
  /* 開著過夜再回來、或另一個分頁改了進度：重畫，避免把今天的步數記到舊畫面 */
  let shown = today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !openDlg && shown !== today()) { shown = today(); theDay = null; msg = ''; draw(); } });
  addEventListener('storage', e => { if (e.key === KEY && !openDlg) { S = E.unpack(e.newValue || '') || E.fresh(); if (!S.active && tab === 'walk') tab = 'map'; draw(); } });
  /* 遊戲外的按鈕：分享、語言切換 */
  document.querySelectorAll('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const w = U.shr0, how = b.dataset.share, go = u => open(u, '_blank', 'noopener'), q = encodeURIComponent;
    if (how === 'copy_link') { const o = b.textContent; try { await navigator.clipboard.writeText(w + ' ' + URL0); b.textContent = U.cpyD; setTimeout(() => { b.textContent = o; }, 2500); } catch (e) { prompt(o, URL0); } }
    else go({ threads: 'https://www.threads.net/intent/post?text=' + q(w + ' ' + URL0), line: 'https://line.me/R/msg/text/?' + q(w + ' ' + URL0), x: 'https://x.com/intent/post?text=' + q(w + ' ' + URL0), whatsapp: 'https://wa.me/?text=' + q(w + ' ' + URL0) }[how]);
    ev('share', { method: how, content_type: 'game' });
  }));
  document.querySelectorAll('[data-lang-link]').forEach(a => a.addEventListener('click', () => ev('lang_switch', { source: 'header', from_lang: T.lang })));
  $('scGet').addEventListener('click', () => once('scd', 'cwalk_shortcut', { option: 'get' }));
  const entry = /[?&]ref=share/.test(location.search) ? 'shared' : S.active ? 'saved' : 'direct';
  /* 掛在 window，才會比共用追蹤碼先送出正確的 entry_point */
  ['click', 'input', 'keydown'].forEach(n => addEventListener(n, e => { if (e.target.closest && e.target.closest('#app')) try { window.hyGame.start(entry); } catch (x) {} }, true));
  if (!fromShortcut()) draw();
}
