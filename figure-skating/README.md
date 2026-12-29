# 花式滑冰圖鑑（figure_skating）

- 內容：Alison 製作（研究、動畫、三語文字），Zoe 2026-12-29 套上遊戲站外框後上線。
- 網址：`/figure-skating/`（去滑冰：跌倒、起身、護具、基礎動作）、`/figure-skating/jumps/`（看比賽：六種跳躍＋猜跳躍）；英日在 `en/`、`ja/`。
- 頁面寫明「滑冰愛好者整理的圖解，不能取代教練」；跌倒動畫上標「示意圖：請跟教練學」。
- 改內容：改 `_build/翻譯.txt`（中英日三行一組）或 `_build/*.js`，再執行 `cd _build && python3 build.py`。產生的 `index.html` 不要手改。
- 遊戲站外框（品牌列、GA4、AdSense、聯盟、分享、下一款、頁尾）在 `_build/games_chrome.py`。
- 核對：`node check.js`（六種跳躍對 sources.md 對照表）、`node check2.js`（基礎動作姿勢）、`python3 check3.py`（三語左右腳、內外刃）。
- og 圖：`_build/og.js`（要先在 repo 根目錄開 `python3 -m http.server 8765`）。換圖要改新檔名。
- GA4：game_id `figure_skating`；事件 page_view、`cta_click`、`share`（content_type＝article）。沒有存檔。
- 聯盟：Klook（Travelpayouts 後台 Games 專案的固定連結），兩頁 `cta_id=below_guide`、`cta_type=klook`；中文土城運動中心冰刀滑冰體驗、英日紐約洛克菲勒中心溜冰場。
