# 串一朵小花：串珠動畫教學

- 網址 /beading/｜`game_id`＝`beading`，前綴 `bead_`（目前沒有專屬事件）｜內容負責人：Alison
- 企劃：alison-agent `100_Todo/projects/craft-games/beading.md`
- `techs.js` 五個技法的資料；`beads.js` 珠子和穿線的畫法；`game.js` 玩法；`/lib/hy-cord/cord.js` 共用的線
- 動畫和「換你穿」對答案用同一份資料（`acts`），改步驟只改 `techs.js`
- 改完跑 `node beading/_build/test.js`，全部要「過」；並把 index.html 的 `?v=` 加 1

## GA4

- 一局＝在「換你穿」做完一個技法；`option`＝`string`／`cross`／`flower`／`knot`／`weave`，`level`＝`l01` 有提示／`l02` 不看提示
- `item_count`＝要決定的次數，`correct_count`＝一次就選對的次數
- 只看動畫不算一局；重來、換技法、換玩法、離開頁面＝`quit`

## 存檔

- localStorage `hy_beading_v1`：`{"string":1,"flower":1}`，做完過哪個技法

## 注意

- 沒有串珠老師審訂；改步驟前先核對頁尾來源
- 小花「第 4 顆花瓣」照 Lima Beads；要用真的珠子確認過
