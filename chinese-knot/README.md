# 新年小吊飾：中國結動畫教學

- 網址 /chinese-knot/｜`game_id`＝`chinese_knot`，前綴 `knot_`（目前沒有專屬事件）｜內容負責人：Alison
- 企劃：alison-agent `100_Todo/projects/craft-games/chinese-knot.md`
- `knots.js` 結和基本功的資料；`game.js` 玩法；`/lib/hy-cord/cord.js` 共用的線（鉤針、棒針、串珠也會用）
- 三個分頁：雙錢結、雙聯結、組成吊飾；吊飾只有動畫，沒有拉線玩法
- 改路線或上下順序後，跑 `node chinese-knot/_build/test.js`，全部要「過」

## GA4

- 一局＝在「換你拉線」打完一個結；`option`＝`coin`（雙錢結）／`link`（雙聯結），`level`＝`l01` 有提示／`l02` 不看提示
- `item_count`＝交叉數（8 或 12），`correct_count`＝一次就選對的交叉數
- 只看動畫不算一局；重來、換結、換玩法、離開頁面＝`quit`

## 存檔

- localStorage `hy_knot_v1`：`{"coin":1,"link":1}`，打完過哪個結

## 注意

- 沒有中國結老師審訂；改步驟前先核對頁尾來源
