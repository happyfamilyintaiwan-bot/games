# 冬季大三角怎麼找？（測試版）

- 內容：Alison。狀態：測試版，`noindex`，沒有放進遊戲主頁和 sitemap，沒有 GA4、Clarity、AdSense、Drive。
- 玩法：陽台、郊外、合歡山三關，從獵戶座腰帶找到天狼星、參宿四、南河三，最後給今晚任務圖卡。
- 改內容：改 `_build/` 裡的檔案，再跑 `python3 _build/build.py`，會重做 `index.html`。
- 存檔：localStorage `hoshi-trial`（passed、seen、night）。
- 星星資料：d3-celestial（BSD-3，授權文字在 `index.html` 內）。
