/* 規則測試：node test.js */
const E = require('../assets/engine.js'), assert = require('assert');
let n = 0; const ok = (name, f) => { f(); n++; console.log('✓', name); };
const T0 = '2027-01-02', near = (a, b, d) => assert(Math.abs(a - b) <= d, `${a} 不接近 ${b}`);

ok('十條路線總長接近查到的里程', () => {
  const want = { 'frances:short': 114, 'frances:full': 782, 'portugues:short': 116, 'portugues:full': 241, 'costa:short': 121, 'costa:full': 277, 'ingles:full': 115, 'norte:short': 119, 'norte:full': 822, 'primitivo:short': 101, 'primitivo:full': 317, 'plata:short': 110, 'plata:full': 976, 'invierno:short': 134, 'invierno:full': 264, 'arousa:full': 86, 'fisterra:full': 115 };
  const keys = E.DATA.ROUTES.flatMap(r => E.variants(r).map(v => E.key(r.id, v)));
  assert.deepStrictEqual(keys.sort(), Object.keys(want).sort());
  for (const k in want) near(E.plan(k).len, want[k], 1.2);
});
ok('每條路的紀念品、驚喜都在路上，而且全程能集滿 30 件', () => {
  const all = new Set();
  for (const r of E.DATA.ROUTES) for (const v of E.variants(r)) { const p = E.plan(E.key(r.id, v));
    p.items.forEach(i => { assert(i.at > 0 && i.at < p.len, i.id); if (v === 'full') all.add(i.id); });
    p.events.forEach(e => assert(e.at > 0 && e.at < p.len)); assert(p.events.length >= 7);
    if (v === 'short') assert(p.items.length >= 2, r.id);
    p.stops.forEach((s, i) => i && assert(s.at > p.stops[i - 1].at)); }
  assert.strictEqual(all.size, 30);
});
ok('坐船時只有海上驚喜，走路時只有陸上驚喜', () => { for (const r of E.DATA.ROUTES) for (const v of E.variants(r)) { const p = E.plan(E.key(r.id, v)), port = r.boat ? p.stops.find(s => s.id === r.boat).at : 0; p.events.forEach(e => assert.strictEqual(E.DATA.SEA.includes(e.id), e.at < port)); } });
ok('同一天輸入兩次是更新，不是相加', () => { const S = E.fresh(); E.start(S, 'frances', 'short', T0);
  E.setSteps(S, T0, 6000, T0); E.setSteps(S, T0, 6000, T0); near(E.kmOf(S, 'frances:short'), 3.9, .001);
  E.setSteps(S, T0, 8000, T0); near(E.kmOf(S, 'frances:short'), 5.2, .001); });
ok('改小步數，章和紀念品會退回；再走回來會重新拿到', () => { const S = E.fresh(); E.start(S, 'frances', 'short', T0);
  let r = E.setSteps(S, T0, 9000, T0); assert(r.got.some(g => g.id === 'barbadelo') && r.got.some(g => g.id === 'shell'));
  E.setSteps(S, T0, 1000, T0); assert(!S.trips['frances:short'].stamps.barbadelo); assert.strictEqual(Object.keys(E.book(S).items).length, 0);
  r = E.setSteps(S, T0, 9000, T0); assert(r.got.some(g => g.id === 'barbadelo')); });
ok('一次走過好幾站，照順序每一站都拿到', () => { const S = E.fresh(); E.start(S, 'frances', 'short', T0);
  const g = E.setSteps(S, T0, 100000, T0).got; assert.deepStrictEqual(g.filter(x => x.type === 'stop').map(x => x.id), ['barbadelo', 'ferreiros', 'portomarin', 'ventas', 'palas', 'melide']);
  assert(g.every((x, i) => !i || x.at >= g[i - 1].at)); });
ok('出發站也有章', () => { const S = E.fresh(); assert.strictEqual(E.start(S, 'ingles', 'full', T0)[0].id, 'ferrol'); });
ok('補登：前 7 天可以，第 8 天和未來不行；跨月跨年正確', () => { const S = E.fresh(); E.start(S, 'ingles', 'full', T0);
  assert(!E.setSteps(S, '2026-12-26', 1000, T0).err); assert.strictEqual(E.setSteps(S, '2026-12-25', 1000, T0).err, 'date'); assert.strictEqual(E.setSteps(S, '2027-01-03', 1000, T0).err, 'date');
  assert.strictEqual(E.shift('2026-12-31', 1), '2027-01-01'); assert.strictEqual(E.shift('2028-03-01', -1), '2028-02-29'); });
ok('超過上限、亂填會擋下，進度不變', () => { const S = E.fresh(); E.start(S, 'ingles', 'full', T0); const a = JSON.stringify(S);
  assert.strictEqual(E.setSteps(S, T0, 100001, T0).err, 'max'); assert.strictEqual(E.setSteps(S, T0, 'abc', T0).err, 'nan'); assert.strictEqual(E.setSteps(S, T0, -5, T0).err, 'nan'); assert.strictEqual(JSON.stringify(S), a); });
ok('走到終點不會超過，多的公里接到下一條路', () => { const S = E.fresh(); E.start(S, 'arousa', 'full', T0);
  E.setSteps(S, T0, 100000, T0); const d = E.shift(T0, 1), r = E.setSteps(S, d, 50000, d);
  assert.strictEqual(r.after, E.plan('arousa:full').len); assert(r.got.some(g => g.type === 'done')); near(r.spare, 97.5 - 86.4, .01);
  E.start(S, 'fisterra', 'full', d); near(E.kmOf(S, 'fisterra:full'), 97.5 - 86.4, .01); });
ok('中途換路線，兩條進度都保留；當天總數不能少於已走的別條路', () => { const S = E.fresh(); E.start(S, 'frances', 'short', T0); E.setSteps(S, T0, 6000, T0);
  E.start(S, 'plata', 'short', T0); near(E.kmOf(S, 'plata:short'), 0, 0); E.setSteps(S, T0, 10000, T0);
  near(E.kmOf(S, 'frances:short'), 3.9, .001); near(E.kmOf(S, 'plata:short'), 2.6, .001); const r = E.setSteps(S, T0, 5000, T0); assert.strictEqual(r.err, 'other'); assert.strictEqual(r.min, 6000);
  E.start(S, 'frances', 'short', T0); near(E.kmOf(S, 'frances:short'), 3.9, .001); near(E.kmOf(S, 'plata:short'), 2.6, .001); });
ok('改步長只影響之後的日子', () => { const S = E.fresh(); E.start(S, 'ingles', 'full', T0); E.setSteps(S, T0, 10000, T0); S.stride = .8; near(E.kmOf(S, 'ingles:full'), 6.5, .001);
  E.setSteps(S, T0, 10000, T0); near(E.kmOf(S, 'ingles:full'), 6.5, .001); const d = E.shift(T0, 1); E.setSteps(S, d, 10000, d); near(E.kmOf(S, 'ingles:full'), 14.5, .001); });
ok('走完十條路，拿到全部貝殼；全程走完集滿紀念品', () => { const S = E.fresh(); let d = T0, days = 0;
  for (const v of ['short', 'full']) for (const r of E.DATA.ROUTES) { if (!E.variants(r).includes(v)) { if (v === 'short') continue; } if (S.trips[E.key(r.id, v)]) continue;
    E.start(S, r.id, v, d); while (!S.trips[E.key(r.id, v)].done) { d = E.shift(d, 1); days++; E.setSteps(S, d, 20000, d); assert(days < 2000); } }
  const b = E.book(S); assert(b.all); assert.strictEqual(Object.keys(b.items).length, 30); assert(Object.values(b.shells).every(x => x === 'gold')); });
ok('短程拿銀貝殼，全程拿金貝殼', () => { const S = E.fresh(); let d = T0; E.start(S, 'primitivo', 'short', d); for (let i = 0; i < 8; i++) { d = E.shift(d, 1); E.setSteps(S, d, 20000, d); } assert.strictEqual(E.book(S).shells.primitivo, 'silver'); });
ok('匯出再匯入，進度一樣；壞掉的內容不會匯入', () => { const S = E.fresh(); S.name = '小麥 Ñ 旅人'; E.start(S, 'frances', 'short', T0); E.setSteps(S, T0, 20000, T0); const d = E.shift(T0, 1); E.start(S, 'norte', 'full', d); E.setSteps(S, d, 40000, d); S.diary.cat = { a: true, b: false };
  const R = E.unpack(E.pack(S)); assert.deepStrictEqual(R, S);
  for (const x of ['', 'hello', 'CW1.xxxx', E.pack(S).slice(0, 80), null]) assert.strictEqual(E.unpack(x), null);
  const bad = JSON.parse(JSON.stringify(S)); bad.name = '<img src=x onerror=alert(1)>'; bad.trips['evil:full'] = { from: 'x' }; bad.active = 'evil:full'; const B = E.unpack(E.pack(bad)); assert(!B.trips['evil:full'] && B.active === null && B.name.length <= 20); });
ok('捷徑步數：讀得懂月日、千分位；跨年對到正確的年；亂填和太舊的丟掉', () => {
  assert.deepStrictEqual(E.parseSteps('0102_6543-1231_8%2C000-1230_7.250', '2027-01-02'), { '2027-01-02': 6543, '2026-12-31': 8000, '2026-12-30': 7250 });
  for (const x of ['', 'abc', '0102_', '0102_-5', '0102_999999', '1201_5000', '%E0%A4%A', '<img>']) assert.deepStrictEqual(E.parseSteps(x, '2027-01-02'), {}); });
ok('捷徑步數：出發前的日子不算；同一批再帶一次不會重複；不會改少手動的數字', () => { const S = E.fresh(), d = E.shift(T0, 1), old = E.shift(T0, -1); E.start(S, 'frances', 'short', T0); E.setSteps(S, T0, 9000, T0);
  const b = { [old]: 20000, [T0]: 5000, [d]: 4000 }; const r = E.importSteps(S, b, d); assert.strictEqual(r.n, 2); assert(!S.days[old]); assert.strictEqual(S.days[T0].n, 9000); near(E.kmOf(S, 'frances:short'), 8.45, .06);
  const a = JSON.stringify(S), r2 = E.importSteps(S, b, d); assert.strictEqual(JSON.stringify(S), a); assert.strictEqual(r2.got.length, 0); near(r2.km, 0, 0); });
ok('捷徑步數：中途走完會停下來，選下一條路後接著算，不會漏', () => { const S = E.fresh(), b = {}; let d = T0; E.start(S, 'arousa', 'full', T0); const e = E.shift(T0, 3); for (let i = 0; i < 4; i++) b[E.shift(T0, i)] = 60000;
  assert(E.importSteps(S, b, e).wait); assert(S.trips['arousa:full'].done); E.start(S, 'frances', 'full', e); assert(!E.importSteps(S, b, e).wait); near(E.kmOf(S, 'arousa:full') + E.kmOf(S, 'frances:full'), 156, .2); });
ok('捷徑步數：還沒選路線就先等著', () => { const S = E.fresh(); assert(E.importSteps(S, { [T0]: 100 }, T0).wait); assert.deepStrictEqual(S, E.fresh()); });
console.log(`\n${n} 項全部通過`);
/* 文字檔：每種語言都不能缺字 */
const fs = require('fs');
for (const f of fs.readdirSync(__dirname + '/../assets').filter(x => /^text\..+\.js$/.test(x)).sort((a, b) => (b === 'text.zh.js') - (a === 'text.zh.js'))) { require('../assets/' + f); const L = f.split('.')[1], X = globalThis.TEXT[L], miss = [];
  for (const r of E.DATA.ROUTES) { if (!X.routes[r.id]) miss.push('路線 ' + r.id); r.st.forEach(s => { if (!X.st[s[0]] || !X.st[s[0]][1]) miss.push('站 ' + s[0]); }); }
  E.DATA.ITEMS.forEach(i => { if (!X.items[i[0]]) miss.push('紀念品 ' + i[0]); }); E.DATA.EVENTS.forEach(e => { if (!X.events[e] || X.events[e].length !== 6) miss.push('驚喜 ' + e); });
  if (globalThis.TEXT.zh !== X) for (const k in globalThis.TEXT.zh.ui) if (!X.ui[k]) miss.push('介面 ' + k);
  const Z = globalThis.TEXT.zh; if (Z) { const ph = v => (v.match(/\{\w+\}/g) || []).sort().join(); for (const k in Z.ui) if (X.ui[k] && ph(X.ui[k]) !== ph(Z.ui[k])) miss.push('括號不同 ' + k); for (const k in X.ui) if (!(k in Z.ui)) miss.push('多出 ' + k); if (X.mates.length !== 3 || X.mates.some(m => m.say.length !== 4)) miss.push('旅伴'); }
  assert.deepStrictEqual([...new Set(miss)], []); console.log('✓ 文字齊全：' + f); }
