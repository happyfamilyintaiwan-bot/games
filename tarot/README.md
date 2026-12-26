# 塔羅日和（tarot）

- 網址：games.knittinghiyori.com/tarot/（遊戲）、/tarot/draw/（線上塔羅抽牌）、/tarot/cards/（78 張牌意思一覽）
- game_id：`tarot`｜前綴：`tarot_`｜page_title：`games|遊戲|塔羅日和|學會自己解牌`、`…|78張牌意思`
- 規範：core-v1.14／games-v1.11.5｜製作：Alison，2026-12-24（公開測試）

## 改內容

`index.html`、`draw/index.html`、`cards/index.html`、`assets/content.js` 由 `_build/build.py` 產生，不要直接改。改完跑 `python3 tarot/_build/build.py`（需要 node）。

| 檔案 | 內容 |
|---|---|
| `_build/cards/core.js` | 最早的 10 張大牌，和正逆位、兩張、三張的題目 |
| `_build/cards/major.js`、`wands.js`、`cups.js`、`swords.js`、`pentacles.js` | 其他 68 張牌 |
| `_build/cards/quiz.js` | 四組小牌、數字、人物的記法，和後來加的題目 |
| `_build/cards/quiz2.js` | 第二批題目；78 張牌都要至少出現在一題，build 會檢查 |
| `_build/crop.json` | 每張牌黑框的位置（線索座標是整張牌圖 370×636） |
| `_build/og.html` | 分享圖原稿，截成 `/assets/og-tarot.jpg`（1200×630） |
| `assets/app.css`、`assets/app.js`、`assets/cards.js` | 樣式與程式；改完把 build.py 的 `V` 加 1 |

## 玩法

- 牌桌：看圖找三個線索，牌從黑白變彩色，再看正位、逆位。
- 練習：分四組、正位或逆位、兩張合起來、三張解一題。
- 今天複習：上過色或答錯過的牌，一次最多 5 張。答對隔 1、3、7、14、30 天再出，答錯的下次先出。不做連續簽到，沒來也不歸零。
- 抽牌：洗牌、切牌、選牌、掀牌、第一眼，再看提示自己解。不接 AI。牌的順序在洗完那一刻就決定。
- 抽牌頁和遊戲共用 app.js、同一份存檔；舊網址 `/tarot/#draw` 會轉到 `/tarot/draw/`。
- 易用性（2026-12-26）：找線索時牌的位置固定，說明和提示都放在牌下面；點牌可以放大；只用鍵盤也能用方向鍵和 Enter 點牌；「換一個問題」可以復原。改版面時要保住這幾點。
- 查牌頁搜尋在 `assets/cards.js`，只在瀏覽器裡找，不送出打了什麼字。
- 分享圖：解牌時可以做 1080×1350 的圖，只有牌、牌名、日期，**不放問題、解讀和筆記**。
- 筆記：問題、牌、自己的解讀、和 AI 的對話、別人怎麼說、後來怎麼了。只存在這台裝置。

## 追蹤

- 一局：`option`＝`look`（找完一張牌的三個線索）、`suit`／`reverse`／`pair`／`review`（做完一組題目）、`spread`（解完一題三張牌）、`draw`（從開始洗牌到開始解牌）。中途離開送 `quit`。
- `item_count`＝線索、題目或牌的張數；`correct_count`＝答對的題數（`look`＝沒看答案就找到的線索數）。
- `game_unlock`：`tarot_01`／`10`／`22`／`40`／`78`（上色張數）。`export`：`method`＝`file`／`copy_text`（備份）、`image`（下載分享圖）。`share`：`content_type`＝`game`（分享網頁）／`result`（分享圖）。
- 解到一半的牌暫存在 sessionStorage `hy_tarot_wip`，存進筆記或換問題就清掉。
- `tarot_save`：新存一則筆記時送一次，`option`＝`draw`（抽牌）／`spread`（三張題）／`manual`（實體牌自己記）。
- **不送**：使用者寫的內容、抽到哪張牌。
- 合牌題寫選項時：三個選項長度和語氣要差不多，錯的不要用「一定」「什麼都」，不然不看牌也猜得到。

## 隱私與廣告（和其他遊戲不同）

- 遊戲頁可以寫私人筆記：不放 Clarity、Drive、AdSense。
- 測試期整款都不放 AdSense。之後要放，先確認有裸體人物的牌（戀人、惡魔、星星、審判、太陽、世界）符不符合 Google 的規定。
- 存檔：localStorage `hy_tarot_v1`。

## 牌圖

1909 年 Pamela Colman Smith 畫的牌。彩色掃描自 1910 年印刷版，黑白來自 1911 年的書，取自維基共享資源，標示為公共領域。每張的來源網頁在 `_build/圖片來源.csv`。
