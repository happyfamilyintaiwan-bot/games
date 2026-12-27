# 線在散步：非慣用手訓練小遊戲

- 網址 /non-dominant-hand/｜`game_id`＝`non_dominant_hand`，前綴 `ndh_`｜內容負責人：Alison｜只有中文
- 企劃：alison-agent `100_Todo/projects/2026-12-27_另一隻手養成遊戲企劃.md`
- `trace.js` 路線、描線判定、計分；`game.js` 流程、10 天紀錄、總結圖
- 改完跑 `node non-dominant-hand/_build/test.js`，全部要「過」；並把 index.html 的 `?v=` 加 1
- 網址加 `?test=1` 會出現「複製每次描線的數字」，用來調整計分

## 規則

- 第一次先用慣用手描，當固定標準；之後每天用另一隻手描左右相反的同一條線
- 一個日期算一天，漏掉不歸零；同一天重描，留下分數較高的那次
- 總分＝準 50%、順 30%、快 20%。門檻是暫定值，還沒用真人資料校正。**上線後改計分，會讓玩家前後幾天不能比較**，要改就要連舊紀錄一起處理

## GA4

- 一局＝描完一次；`option`＝`dominant` 慣用手／`other` 另一隻手，`level`＝`l01`～`l10` 第幾天，`score`＝總分
- 重新描、離開頁面＝`quit`
- `ndh_task_done` 換手任務打勾；`ndh_ten_days` 完成第 10 天；下載圖 `export`，`option`＝`day` 當天總結／`cmp` 第 1 天對照

## 存檔

- localStorage `hy_line_v1`：`{v:1, side, base, days:[{date,run,task,did}], runs}`；描的線只存在玩家的瀏覽器

## 注意

- 健康說法只寫有來源的；不寫變聰明、防失智。改「好處」段落前先核對頁尾來源
- 沒有職能治療師審訂，不能寫成復健工具
