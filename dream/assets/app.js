/* 解夢日和：擦霧、分一分、記夢、夢詞典。
   使用者寫的內容只存在 localStorage，不送出去，也不進 GA。 */
(() => {
'use strict';
const D = window.DREAMS, SRC = window.DREAM_SRC, KEY = 'hy_dream_v1', WIP = 'hy_dream_wip';
const by = Object.fromEntries(D.map(d => [d.id, d]));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ga = (m, ...a) => { try { window.hyGame[m](...a); } catch (e) {} };
const FEEL = ['害怕', '難過', '生氣', '丟臉', '著急', '平靜', '開心', '奇怪', '說不上來'];
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const arr = v => Array.isArray(v) ? v : [];

/* 讀進來的資料一律檢查過才用，匯入的備份也一樣 */
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function clean(n) {
  if (!n || typeof n !== 'object') return null;
  const o = {
    id: /^[a-z0-9]{6,24}$/.test(n.id) ? n.id : newId(),
    date: /^\d{4}-\d\d-\d\d$/.test(n.date) ? n.date : today(),
    what: str(n.what, 5000),
    feel: arr(n.feel).filter(f => FEEL.includes(f)),
    things: arr(n.things).slice(0, 3).map(p => [str(p && p[0], 40).trim(), str(p && p[1], 300).trim()]).filter(p => p[0] || p[1]),
    recent: str(n.recent, 3000), end: str(n.end, 3000), others: str(n.others, 8000), later: str(n.later, 3000)
  };
  return [o.what, o.recent, o.end, o.others, o.later].some(x => x.trim()) || o.things.length ? o : null;
}
const norm = d => ({ lit: [...new Set(arr(d.lit).filter(i => typeof i === 'string' && Object.hasOwn(by, i)))], notes: arr(d.notes).map(clean).filter(Boolean) });
let S = { lit: [], notes: [] }, canSave = true;
try {
  S = norm(JSON.parse(localStorage.getItem(KEY) || '{}') || {});
  localStorage.setItem(KEY + '_t', '1'); localStorage.removeItem(KEY + '_t');
} catch (e) { canSave = false; }
/* 別的分頁存了東西，這邊先跟上，才不會用舊資料蓋掉新的夢 */
window.addEventListener('storage', e => { if (e.key !== KEY && e.key !== null) return; try { S = norm(JSON.parse(localStorage.getItem(KEY) || '{}') || {}); } catch (x) {} });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; } return canSave; };
const wip = {
  get(id) { try { const w = JSON.parse(sessionStorage.getItem(WIP + (id || '')) || 'null'); return w && typeof w === 'object' ? w : null; } catch (e) { return null; } },
  set(v, id) { try { sessionStorage.setItem(WIP + (id || ''), JSON.stringify(v)); } catch (e) {} },
  clear(id) { try { sessionStorage.removeItem(WIP + (id || '')); } catch (e) {} },
  clearAll() { try { Object.keys(sessionStorage).filter(k => k.startsWith(WIP)).forEach(k => sessionStorage.removeItem(k)); } catch (e) {} }
};
let tt;
const toast = t => { $('#toast').textContent = t; clearTimeout(tt); tt = setTimeout(() => { $('#toast').textContent = ''; }, 3200); };

function show(h, nav, wins) {
  app.innerHTML = h;
  $$('#nav button').forEach(b => b.dataset.go === nav ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#about').hidden = !wins;
  window.scrollTo(0, 0); app.focus({ preventScroll: true });
}
let playing = false;
const quit = () => { if (playing) { playing = false; ga('roundEnd', { result: 'quit' }); } };

const svg = p => `<svg viewBox="0 0 40 40" fill="none" stroke="#22313a" stroke-width="2.5" aria-hidden="true">${p}</svg>`;
const ICON = {
  old: svg('<path d="M8 6h20l4 4v24H12l-4-4z" fill="#ffe7b0"/><path d="M26 12v16M20 12v12M14 12v14"/>'),
  sci: svg('<circle cx="17" cy="17" r="11" fill="#cfe3ee"/><path d="M25 25l10 10M12 20v-4M17 20v-8M22 20v-5"/>'),
  me: svg('<path d="M9 23q-6-8 3-12q7-8 15-1q9 3 4 12q-8 7-22 1z" fill="#f6d5c8"/><circle cx="12" cy="31" r="2.5"/><circle cx="6" cy="36" r="1"/>')
};
const KIND = { old: ['傳統說法', '古書或民間流傳'], sci: ['研究發現', '有人調查過'], me: ['個人聯想', '說的人自己想到'] };
const links = s => arr(s).map(k => `<a href="${esc(SRC[k][1])}" target="_blank" rel="noopener" data-google-vignette="false" data-cta="source_link" data-cta-type="other">${esc(SRC[k][0])}</a>`).join('、');

/* ---------- 窗邊 ---------- */
function home() {
  const n = S.lit.length;
  const line = n === D.length ? '八扇窗都亮了。換你記下自己的夢。' : n ? `亮了 ${n} 扇，還有 ${D.length - n} 扇起著霧。` : '天剛亮，窗戶還起著霧。選一扇擦開，看看是什麼夢。';
  show(`<section class="wall band"><div class="in"><h1>解夢日和</h1><p>${line}</p>
<ul class="wins">${D.map(d => { const on = S.lit.includes(d.id); return `<li><button class="win${on ? ' on' : ''}" data-w="${d.id}" aria-label="夢到${esc(d.name)}${on ? '，已亮燈' : ''}"><span class="pane">${d.svg}<span class="fog"></span>${d.gr}</span><span class="sill"></span><b>${esc(d.name)}</b></button></li>`; }).join('')}</ul></div></section>`, 'home', true);
  $$('[data-w]').forEach(b => { b.onclick = () => wipe(by[b.dataset.w]); });
}

/* ---------- 第 1 步：擦霧 ---------- */
function wipe(d) {
  quit(); playing = true; ga('roundStart', { option: 'window' });
  show(`<section class="band"><div class="in narrow stack" style="text-align:center">
<div class="row ends"><button class="link" id="bk">回到窗邊</button><span class="muted">第 1 步，共 2 步</span></div>
<h1 class="sm">把霧擦開，找出三樣東西</h1>${d.care ? `<p class="care">${esc(d.care)}</p>` : ''}
<div class="glass"><span class="pane">${d.svg}<canvas role="img" aria-label="起霧的玻璃。不方便擦的話，用下面的按鈕也可以"></canvas></span></div>
<ul class="chips" aria-live="polite">${d.frag.map(() => '<li>？</li>').join('')}</ul>
<div class="row mid"><button class="btn alt" id="help">幫我擦一塊</button><button class="btn" id="nx" hidden>看看大家怎麼說</button></div></div></section>`, 'home');
  $('#bk').onclick = () => { quit(); home(); };
  const cv = $('canvas', app), pane = $('.pane', app), W = 300, H = 380, U = 5, GX = W / U, GY = H / U;
  const mask = new Uint8Array(GX * GY), got = new Set(), c = cv.getContext('2d');
  cv.width = W * 2; cv.height = H * 2; c.scale(2, 2);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#eef3f2'); g.addColorStop(1, '#c6d5d6');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(255,255,255,${.1 + Math.random() * .25})`; c.beginPath(); c.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 4, 0, 7); c.fill(); }
  /* 海棠花壓花玻璃的紋路 */
  const f = (x, y) => `M${x - 5} ${y - 5}a7 7 0 1 1 10 0a7 7 0 1 1 0 10a7 7 0 1 1-10 0a7 7 0 1 1 0-10z`;
  const pat = new Path2D(Array.from({ length: 8 * 20 }, (_, i) => { const row = Math.floor(i / 8); return f((i % 8) * 40 + (row % 2 ? 20 : 0), row * 20); }).join(''));
  c.save(); c.translate(1, 1); c.strokeStyle = 'rgba(110,142,146,.45)'; c.lineWidth = 1.2; c.stroke(pat); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; c.stroke(pat);
  c.globalCompositeOperation = 'destination-out';
  /* 逐格走過圓內的格子；擦過的格子記在 mask */
  const cells = (x, y, r, f) => {
    for (let j = Math.max(0, Math.floor((y - r) / U)); j < Math.min(GY, (y + r) / U); j++)
      for (let i = Math.max(0, Math.floor((x - r) / U)); i < Math.min(GX, (x + r) / U); i++)
        if (((i + .5) * U - x) ** 2 + ((j + .5) * U - y) ** 2 < r * r) f(j * GX + i);
  };
  const rub = (x, y, r) => {
    const q = c.createRadialGradient(x, y, r * .55, x, y, r); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    cells(x, y, r * .8, k => { mask[k] = 1; });
  };
  const check = () => {
    d.frag.forEach(([t, px, py], k) => {
      if (got.has(k)) return;
      let a = 0, b = 0; cells(px * 3, py * 3.8, 30, m => { b++; a += mask[m]; });
      if (a / b < .6) return;
      got.add(k);
      const li = $$('.chips li', app)[k]; li.textContent = t; li.className = 'got';
      const s = document.createElement('span'); s.className = 'tag'; s.textContent = t;
      s.style.left = Math.min(74, Math.max(26, px)) + '%'; s.style.top = (py > 75 ? py - 13 : py + 13) + '%'; pane.append(s);
    });
    if (got.size === d.frag.length && $('#nx').hidden) { cv.classList.add('off'); $('#help').hidden = true;
      /* 新按鈕和「幫我擦一塊」同一個位置，先停一下，免得連按時沒看到圖就跳走 */
      const nx = $('#nx'); nx.hidden = false; nx.disabled = true;
      setTimeout(() => { nx.disabled = false; if (nx.isConnected) nx.focus({ preventScroll: true }); }, 900);
    }
  };
  let last = null;
  const go = e => {
    const r = cv.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H], a = last || p;
    const n = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 9));
    for (let i = 1; i <= n; i++) rub(a[0] + (p[0] - a[0]) * i / n, a[1] + (p[1] - a[1]) * i / n, 30);
    last = p; check();
  };
  cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} last = null; go(e); };
  cv.onpointermove = e => { if (last) go(e); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
  $('#help').onclick = () => { const k = d.frag.findIndex((_, i) => !got.has(i)); if (k < 0) return; rub(d.frag[k][1] * 3, d.frag[k][2] * 3.8, 52); check(); };
  $('#nx').onclick = () => sort(d);
}

/* ---------- 第 2 步：分一分 ---------- */
function sort(d) {
  const cs = d.cards.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let i = 0, ok = 0;
  const step = () => {
    const q = cs[i];
    show(`<section class="band"><div class="in narrow stack">
<div class="row ends"><button class="link" id="bk">回到窗邊</button><span class="muted">第 ${i + 1} 句，共 ${cs.length} 句</span></div>
<p class="muted">夢到「${esc(d.name)}」，有人這樣說：</p><p class="say">${esc(q.t)}</p><h1 class="sm">這句話是哪一種？</h1>
<div class="kinds">${Object.keys(KIND).map(k => `<button data-k="${k}">${ICON[k]}<span><b>${KIND[k][0]}</b><small>${KIND[k][1]}</small></span></button>`).join('')}</div>
<div class="why stack" id="why" aria-live="polite" hidden></div></div></section>`, 'home');
    $('#bk').onclick = () => { quit(); home(); };
    $$('.kinds button').forEach(b => { b.onclick = () => {
      const yes = b.dataset.k === q.k, w = $('#why'); if (yes) ok++;
      $$('.kinds button').forEach(x => { x.disabled = true; if (x.dataset.k === q.k) x.classList.add('yes'); });
      if (!yes) b.classList.add('no');
      w.hidden = false;
      w.innerHTML = `<h2>${yes ? '對，是' : '這句是'}${KIND[q.k][0]}</h2><p>${esc(q.why)}</p>${q.s ? `<p class="muted">出處：${links(q.s)}</p>` : ''}<div><button class="btn" id="nx">${i < cs.length - 1 ? '下一句' : '看最後一句'}</button></div>`;
      $('#nx').onclick = () => { i++; if (i < cs.length) step(); else end(d, ok, cs.length); };
      $('#nx').focus({ preventScroll: true }); w.scrollIntoView({ block: 'nearest' });
    }; });
  };
  step();
}

/* ---------- 亮燈 ---------- */
function end(d, ok, n) {
  if (!S.lit.includes(d.id)) {
    S.lit.push(d.id); save();
    const m = { 1: 'dream_01', 4: 'dream_04', 8: 'dream_08' }[S.lit.length];
    if (m) ga('event', 'game_unlock', { unlock_id: m });
  }
  playing = false; ga('roundEnd', { result: 'complete', item_count: n, correct_count: ok });
  const nxt = D.find(x => !S.lit.includes(x.id));
  show(`<section class="band"><div class="in narrow stack">
<div class="row lit"><span class="win on"><span class="pane">${d.svg}</span></span><div><h1 class="sm">這扇窗亮了</h1><p>${n} 句裡，你分對 ${ok} 句。</p></div></div>
<div class="myth stack"><p class="muted">常聽到，但要小心的一句</p><h2>「${esc(d.myth[0])}」</h2><p>${esc(d.myth[1])}</p>${d.ms ? `<p class="muted">出處：${links(d.ms)}</p>` : ''}</div>
<div class="stack"><h2>如果你也夢過</h2><p class="ask">${esc(d.ask)}</p><p class="muted">這題沒有標準答案，想到什麼就是什麼。</p></div>
<div class="row"><button class="btn" id="mine">記下我的夢</button>${nxt ? `<button class="btn alt" id="nx">擦下一扇：${esc(nxt.name)}</button>` : ''}<button class="link" id="bk">回到窗邊</button></div>
<div class="got-gr"><span class="pane"><span class="fog"></span>${d.gr}</span><p><span class="muted">這扇窗的鐵窗花</span><br><b>${esc(d.gn)}</b></p></div></div></section>`, 'home');
  $('#mine').onclick = () => write();
  if (nxt) $('#nx').onclick = () => wipe(nxt);
  $('#bk').onclick = home;
}

/* ---------- 記夢 ---------- */
const area = (k, label, max, v, hint) => `<label>${label}${hint ? `<small>${hint}</small>` : ''}<textarea name="${k}" maxlength="${max}">${esc(v)}</textarea></label>`;
function form(n) {
  const t = [0, 1, 2].map(i => arr(n.things[i])), eg = ['例如：樓梯', '例如：雨', '例如：老師'];
  return `<label>哪一天的夢<input type="date" name="date" value="${esc(n.date)}" max="${today()}"></label>
${area('what', '夢到什麼', 5000, n.what, '先寫再說，錯字和片段都沒關係。')}
<fieldset class="feel"><legend>醒來的感覺，可以選很多個</legend>${FEEL.map(f => `<label><input type="checkbox" name="feel" value="${f}"${n.feel.includes(f) ? ' checked' : ''}>${f}</label>`).join('')}</fieldset>
<div class="lb">我的夢詞典<small>挑夢裡最記得的東西，寫下它讓你想到什麼。最多三樣。</small>${t.map((p, i) => `<div class="pair"><input type="text" name="k${i}" maxlength="40" aria-label="夢裡的東西 ${i + 1}" placeholder="${eg[i]}" value="${esc(p[0])}"><input type="text" name="v${i}" maxlength="300" aria-label="讓我想到 ${i + 1}" placeholder="讓我想到……" value="${esc(p[1])}"></div>`).join('')}</div>
<details${n.recent || n.end || n.others || n.later ? ' open' : ''}><summary>想多寫一點</summary><div class="stack">
${area('recent', '最近有沒有哪件事，感覺很像？', 3000, n.recent)}
${area('end', '如果可以換一個結局', 3000, n.end, '純粹好玩，不想寫就跳過。')}
${area('others', '別人或 AI 怎麼說', 8000, n.others, '想留的內容自己貼上。貼之前，先刪掉別人的姓名和個資。')}
${area('later', '後來想到的事', 3000, n.later)}</div></details>`;
}
function read(r) {
  const v = k => $(`[name=${k}]`, r).value;
  return { date: v('date'), what: v('what'), feel: $$('[name=feel]:checked', r).map(x => x.value), things: [0, 1, 2].map(i => [v('k' + i), v('v' + i)]), recent: v('recent'), end: v('end'), others: v('others'), later: v('later') };
}
const byDate = (a, b) => b.date.localeCompare(a.date);
function write(id) {
  const old = id ? S.notes.find(n => n.id === id) : null, blank = { date: today(), what: '', feel: [], things: [], recent: '', end: '', others: '', later: '' };
  const key = old ? old.id : '', w = wip.get(key), base = old || blank, n = w ? { ...base, ...w, feel: arr(w.feel), things: arr(w.things) } : base;
  show(`<section class="band"><form class="in narrow stack" style="gap:24px"><div class="stack" style="gap:6px"><h1>${old ? '修改這個夢' : '趁還記得，寫下來'}</h1><p class="muted">只存在這台裝置，不會傳給我們。</p>${canSave ? '' : '<p class="care">這個瀏覽器現在不能存東西。寫完請到「夢帖」複製備份文字。</p>'}</div>${form(n)}
<div class="row"><button class="btn" type="submit">存進夢帖</button>${old ? '<button class="link" type="button" id="cx">不改了</button>' : ''}</div>
<p class="care">惡夢常常出現，讓你不敢睡，或白天很累的話，可以找睡眠門診或身心科聊聊。</p></form></section>`, old ? 'book' : 'write');
  const f = $('form', app);
  f.oninput = () => wip.set(read(f), key);
  if (old) $('#cx').onclick = () => { wip.clear(key); book(); };
  f.onsubmit = e => {
    e.preventDefault();
    const c = clean({ ...read(f), id: old ? old.id : newId() });
    if (!c) { toast('先寫幾個字再存'); $('[name=what]', f).focus(); return; }
    S.notes = [c, ...S.notes.filter(x => x.id !== c.id)];
    S.notes.sort(byDate);
    const ok = save();
    wip.clear(key);
    if (!old) ga('event', 'dream_save');
    book(); toast(ok ? '存好了' : '這個瀏覽器不能存，請馬上複製備份文字');
  };
}

/* ---------- 夢帖 ---------- */
const pack = () => JSON.stringify({ app: 'dream-hiyori', v: 1, lit: S.lit, notes: S.notes });
function dict() {
  const m = new Map();
  S.notes.forEach(n => n.things.forEach(([k, v]) => { if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push([v, n.date]); }));
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
function noteHtml(n) {
  const more = [['最近很像的事', 'recent'], ['換一個結局', 'end'], ['別人或 AI 怎麼說', 'others'], ['後來想到的事', 'later']].filter(x => n[x[1]]);
  const head = (n.what.trim() || n.things.map(t => t[0] || t[1]).join('、') || '沒有標題').slice(0, 18);
  return `<details class="note" data-id="${n.id}"><summary>${esc(n.date)}　${esc(head)}</summary><div class="stack">${n.what ? `<p>${esc(n.what)}</p>` : ''}${n.feel.length ? `<p>醒來的感覺：${n.feel.join('、')}</p>` : ''}${n.things.map(t => `<p>${esc(t[0] || '沒寫是什麼')}，讓我想到：${esc(t[1] || '還沒寫')}</p>`).join('')}${more.map(x => `<div><b>${x[0]}</b><p>${esc(n[x[1]])}</p></div>`).join('')}<div class="row"><button class="btn alt" data-a="ed">修改</button><button class="link" data-a="rm">刪除這則</button></div></div></details>`;
}
function book() {
  const w = dict(), has = S.notes.length, none = has || S.lit.length ? '' : ' disabled';
  show(`<section class="band"><div class="in narrow stack" style="gap:30px"><div class="stack" style="gap:6px"><h1>夢帖</h1><p>只存在這台裝置的瀏覽器。${has ? '太久沒打開，手機可能會清掉，重要的記得備份。' : ''}</p></div>
${has ? '' : '<div class="stack"><p>還沒有記下任何夢。寫一個片段就可以開始。</p><div><button class="btn" id="new">記下我的夢</button></div></div>'}
${w.length ? `<div class="stack"><h2>我的夢詞典</h2><p class="muted">同一樣東西，每次讓你想到的都排在一起。</p><dl class="dict">${w.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v.map(x => `<div>${esc(x[0] || '還沒寫')}<time>${esc(x[1])}</time></div>`).join('')}</dd></div>`).join('')}</dl></div>` : ''}
${has ? `<div><h2>我的夢，${has} 則</h2>${S.notes.map(noteHtml).join('')}</div>` : ''}
<div class="stack"><h2>備份和找回</h2><div class="row"><button class="btn alt" id="ex"${none}>下載備份</button><button class="btn alt" id="cb"${none}>複製備份文字</button></div>
<p class="muted">備份裡有你寫的夢，存在自己信任的地方就好。</p>
<details><summary>匯入備份</summary><div class="stack"><label>把備份文字貼在這裡<textarea id="bt"></textarea></label><div class="row"><button class="btn" id="bi">匯入</button><button class="btn alt" id="bf">選備份檔</button><input type="file" id="fi" accept=".json,application/json" hidden></div></div></details>
${has ? '<div><button class="link" id="all">刪除全部的夢</button></div>' : ''}</div></div></section>`, 'book');
  const on = (s, f) => { const e = $(s, app); if (e) e.onclick = () => f(e); };
  const twice = (b, f) => { if (b.dataset.ok) return f(); b.dataset.ok = '1'; b.textContent = '再按一次就刪除，刪了找不回來'; };
  on('#new', () => write());
  $$('.note button', app).forEach(b => { b.onclick = () => {
    const id = b.closest('.note').dataset.id;
    if (b.dataset.a === 'ed') return write(id);
    twice(b, () => { S.notes = S.notes.filter(n => n.id !== id); wip.clear(id); const ok = save(); book(); toast(ok ? '刪掉了' : '這個瀏覽器不能存，重新整理後可能還在'); });
  }; });
  on('#all', b => twice(b, () => { S.notes = []; const ok = save(); wip.clearAll(); book(); toast(ok ? '全部刪掉了' : '這個瀏覽器不能存，重新整理後可能還在'); }));
  on('#cb', () => {
    const t = pack(), no = () => { const a = $('#bt'); a.closest('details').open = true; a.value = t; a.select(); toast('請手動複製框裡的文字'); };
    if (!navigator.clipboard) return no();
    navigator.clipboard.writeText(t).then(() => { ga('event', 'export', { method: 'copy_text' }); toast('複製好了，貼到備忘錄存起來'); }, no);
  });
  on('#ex', () => {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([pack()], { type: 'application/json' }));
    a.href = u; a.download = '解夢日和備份_' + today() + '.json'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000); ga('event', 'export', { method: 'file' });
  });
  const load = t => {
    let d; try { d = JSON.parse(t); } catch (e) {}
    if (!d || d.app !== 'dream-hiyori' || !Array.isArray(d.notes)) return toast('這不是解夢日和的備份，請再檢查一次');
    const x = norm(d), ids = new Set(S.notes.map(n => n.id)), add = x.notes.filter(n => !ids.has(n.id) && ids.add(n.id));
    S.notes = [...S.notes, ...add].sort(byDate); S.lit = [...new Set([...S.lit, ...x.lit])];
    const ok = save(); book(); toast(ok ? `加回 ${add.length} 則夢` : '這個瀏覽器不能存，關掉就會不見');
  };
  on('#bi', () => load($('#bt').value));
  on('#bf', () => $('#fi').click());
  $('#fi').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(load, () => toast('讀不到這個檔案')); };
}

/* ---------- 選單、分享 ---------- */
$$('#nav button').forEach(b => { b.onclick = () => { quit(); ({ home, write: () => write(), book })[b.dataset.go](); }; });
try {
  const u = 'https://games.knittinghiyori.com/dream/?ref=share', t = '解夢日和：擦開起霧的窗，分清楚哪句是古書、哪句是研究';
  $$('[data-share]').forEach(b => {
    const m = b.dataset.share, sent = () => ga('share', m, 'game'), bad = () => toast('複製不了，請從網址列複製');
    if (m === 'native' && !navigator.share) { b.hidden = true; return; }
    b.onclick = () => {
      if (m === 'native') return navigator.share({ title: t, url: u }).then(sent, () => ga('event', 'share_cancel', { method: m, content_type: 'game' }));
      if (m === 'line') { sent(); window.open('https://line.me/R/msg/text/?' + encodeURIComponent(t + '\n' + u), '_blank', 'noopener'); return; }
      if (!navigator.clipboard) return bad();
      navigator.clipboard.writeText(u).then(() => { sent(); toast('連結複製好了'); }, bad);
    };
  });
} catch (e) {}
document.addEventListener('pointerdown', function f(e) {
  if (!e.target.closest('#app')) return;
  document.removeEventListener('pointerdown', f, true);
  ga('start', /[?&]ref=share/.test(location.search) ? 'shared' : S.lit.length || S.notes.length ? 'saved' : 'direct');
}, true);
home();
})();
