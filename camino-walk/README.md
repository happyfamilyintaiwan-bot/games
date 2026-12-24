# 慢慢走到聖地牙哥（No.16）

- 網址：/camino-walk/｜game_id：`camino_walk`｜前綴：`cwalk_`｜內容負責人：Alison
- 語言：中文、英文 `/en/`（Slowly to Santiago）、日文 `/ja/`（ゆっくりサンティアゴへ）、西文 `/es/`（Despacio a Santiago）。四語共用同一份存檔
- 玩法：玩家自己輸入每天的步數，沿十條朝聖路線前進；到站蓋章、讀小故事，路上有紀念品和驚喜。不抽獎、不賣、不處罰
- 企劃、里程來源與待查事項：alison-agent `100_Todo/projects/camino-walk-game/`

## 改東西

| 要改什麼 | 改哪裡 |
|---|---|
| 遊戲裡的字、站名、故事 | `assets/text.<語言>.js` |
| 標題、玩法說明、常見問題 | `_build/pages.py` |
| 路線、里程、紀念品位置 | `assets/routes.js` |
| 規則 | `assets/engine.js` |

改完跑 `python3 camino-walk/_build/build.py`（產生四個 `index.html`，不要直接改 index.html）和 `node camino-walk/_build/test.js`。改了 js／css 要把 `build.py` 的 `V` 加 1。
本機測試用 `python3 camino-walk/_build/serve.py`：會擋掉 GA4 和廣告，不弄髒報表。分享圖用 `_build/og.sh`。

## 統計（GA4）

**步數、公里數、步長、名字、日期都不送。** 畫面上有步數，所以不放 Clarity。

| 事件 | 何時 | 參數 |
|---|---|---|
| `game_start` | 第一次點遊戲區 | `entry_point` |
| `round_start` | 第一次出發走一條路 | `option`＝路線代號_short／full |
| `cwalk_half` | 走到一半 | `option` |
| `round_end` | 走完一條路 | `option`、`result=complete` |
| `cwalk_return` | 第一次出發後滿 1、7、28 天還回來登錄 | `milestone` |
| `cwalk_shortcut` | 按下載捷徑／第一次成功帶入步數 | `option`＝`get`／`used` |
| `cwalk_app_want` | 點「想要自動計步的 App」 | `result=yes` |

- 一局＝走完一條路線，會跨很多天，所以離開頁面**不送** `result=quit`（games.md §3-3 的例外）。以上除了 `game_start`，每台裝置各送一次。
- 要不要做 App（上線 6 週後看）：200 人 `round_start`、20% `cwalk_return` 7、5% `round_end`、10% `cwalk_app_want`。

## iPhone 捷徑

- 捷徑讀「健康」最近 8 天的每日步數，打開 `/camino-walk/#steps=1224_6543-1223_8000`（月日_步數）。`#` 後面不會送到伺服器；`<head>` 最前面的小程式先收走並從網址拿掉，統計和廣告讀不到。**那一段一定要排在 Drive 和 GA4 前面**
- 只算第一次出發那天以後的日子；只會補多，不會把手動登記的數字改少；重複執行不會重複加
- 產生捷徑檔：`python3 camino-walk/_build/shortcut.py <網址> <名稱> <輸出檔>`（要在登入 iCloud 的 Mac 上簽署）
- 2026-12-24 Alison 用 iPhone 實測中文版通過。安裝說明在每頁遊戲下方 `#shortcut`（文字在 `_build/pages.py`），用 iPhone 玩時走路頁會多一個按鈕
- 四種語言各一個捷徑檔：`shortcut/camino-walk{,-en,-ja,-es}.shortcut`，差別只有打開的網址。**已經有人安裝，網址格式 `#steps=` 不能改**
- 手機測試：`serve.py --lan`，手機和電腦在同一個網路，開 `http://<電腦 IP>:8847/t`。測完就關

## 存檔

- `hy_cwalk_v1`：進度（可用備份碼匯出、匯入）；`hy_cwalk_sent_v1`：哪些統計送過了
