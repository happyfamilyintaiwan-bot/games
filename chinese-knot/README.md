# 中國結教室：動畫教學

- 網址 /chinese-knot/｜`game_id`＝`chinese_knot`，前綴 `knot_`（目前沒有專屬事件）｜內容負責人：Alison
- 企劃：alison-agent `100_Todo/projects/craft-games/chinese-knot.md`
- 入口 `/chinese-knot/`（主打新年、春節）；每個結一頁：`coin` 雙錢結、`link` 雙聯結、`button` 鈕扣結、`clover` 酢漿草結；`cord` 線的粗細怎麼選；作品：`charm` 新年小吊飾（只有動畫）
- **每個 `index.html` 都是產生的，不要直接改。** 文字在 `_build/pages.py`，外框（追蹤、廣告、樣式）在 `_build/template.html`，改完跑 `python3 chinese-knot/_build/pages.py`
- `knots.js` 結和基本功的資料；`game.js` 玩法；`size.js` 選線頁的大小比較圖；`hub.js` 入口頁；`draw.js` 共用畫圖和分享；`/lib/hy-cord/cord.js` 平面的線、`cord3.js` 收成立體（鉤針、棒針、串珠也能用）
- 加一個結：`knots.js` 加路線和上下 → 跑檢查 → `pages.py` 的 `P`、`ORDER`、`NEXT` 各加一筆 → 重跑
- 改路線或上下順序後，跑 `node chinese-knot/_build/test.js`，全部要「過」

## GA4

- 一局＝在「換你拉線」打完一個結；`option`＝結的代號（`coin`／`link`／`button`／`clover`），`level`＝`l01` 有提示／`l02` 不看提示
- `item_count`＝交叉數（8、12 或 16），`correct_count`＝一次就選對的交叉數
- 只看動畫不算一局；重來、換結、換玩法、離開頁面＝`quit`

- 蝦皮線材 cta_id：`material_4`、`material_5`、`material_72`（取代 `material_card`）；網址集中在 `pages.py` 的 `SHOPEE`

## 存檔

- localStorage `hy_knot_v1`：`{"coin":1,"link":1}`，打完過哪個結

## 注意

- 沒有中國結老師審訂；改步驟前先核對頁尾來源
