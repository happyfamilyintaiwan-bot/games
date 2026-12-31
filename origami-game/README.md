# 摺紙飛機、東南西北：摺紙動畫教學

- 網址 /origami-game/｜`game_id`＝`origami_game`，前綴 `fold_`｜內容負責人：Alison
- 企劃：alison-agent `100_Todo/projects/craft-games/origami.md`；之後加紙船，放同一頁
- 網址 `?work=fortune` 直接開東南西北
- `fold.js` 翻折引擎和步驟（`WORKS.plane`／`WORKS.fortune`）；`teller.js` 東南西北的立體開合和 3 組句子；`throw.js` 飛行計算；`game.js` 畫面、拖曳、三種模式、丟飛機
- 動畫、「換你摺」和步驟小圖用同一份步驟，改步驟只改 `fold.js`
- 改完跑 `node origami-game/_build/test.js` 和 `test_fortune.js`，全部要「過」；並把 index.html 的 `?v=` 加 1

## GA4

- 一局＝在「換你摺」摺完一架；`option`＝`plane` 紙飛機／`fortune` 東南西北，`level`＝`l01`
- `item_count`＝要拖的次數（紙飛機 8、東南西北 11），`correct_count`＝一次就對準、也沒按「幫我摺」的次數
- 從頭摺、離開頁面＝`quit`；看動畫、拿真紙摺不算一局
- `fold_throw`：每丟一次送一次，`option`＝`plane`，`score`＝公尺，`result`＝`complete` 停在目標圈／`fail` 沒有
- `fold_tell`：東南西北每抽出一句送一次，`option`＝`fortune`，`result`＝`complete`；不送句子內容

## 存檔

- localStorage `hy_fold_v1`：`{"plane":1,"best":11.4}`，摺完過、最遠幾公尺；東南西北另有 `fortune`、`told` 玩過、`set` 選哪一組、`words` 自己寫的句子（只存在裝置裡）

## 注意

- 沒有摺紙老師審訂；改步驟前先核對頁尾來源。A4 真紙試摺過（2026-12-27，Alison）
- 飛行距離是簡化力學，不是真實測量
