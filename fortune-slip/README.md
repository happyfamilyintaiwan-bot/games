# 籤詩日和（fortune-slip）

- 網址：games.knittinghiyori.com/fortune-slip/（首頁）、/fortune-slip/guandi/<籤號>/（單籤頁）、/fortune-slip/book/（我的籤詩帖，noindex）
- game_id：`fortune_slip`｜前綴：`slip_`｜page_title：`games|遊戲|籤詩日和|讀懂關帝籤詩`（單籤頁：`…|關帝第N籤`）
- 規範：core-v1.14／games-v1.11.5｜製作：Alison，2026-12-23

## 改內容

頁面由 `_build/build.py` 產生，不要直接改 HTML。改完跑 `python3 fortune-slip/_build/build.py`（也會更新根目錄 sitemap.xml）。

| 檔案 | 內容 |
|---|---|
| `_build/data.json` | `P` 100 首原文、`L` 已寫好的解說 |
| `_build/gist.json` | 每首一句話大意：單籤頁開頭，也是猜意思的選項。新增解說時一定要加 |
| `_build/og.html` | 分享圖原稿，截成 `/assets/og-fortune-slip.jpg`（1200×630） |
| `assets/slip.css`、`assets/slip.js` | 樣式與程式；改完把 build.py 的 `V` 加 1 |

還沒寫解說的籤只在首頁列原文，不開獨立網址。

## 玩法

- 查籤：輸入 1–100，有解說的開單籤頁，沒有的先看原文。
- 讀詩猜意思：從還沒猜對的籤隨機開一格，三選一。猜對蓋朱印；1／5／10／20／30 枚換稱號。不是線上求籤，頁面有寫明。
- 抽屜拉環：深色＝還沒看、朱色＝看過、朱印＝猜對、沒有拉環＝解說整理中。和籤的好壞無關。
- 籤詩帖：寫下籤號和問的事，選日期回來看，可加入行事曆。

## 追蹤

- 一局＝開一格猜一次。`option=read`；`result` complete（猜對）／fail（猜錯）／quit（中途關上）；`item_count`＝1、`correct_count`＝1 或 0。
- `slip_lookup`（`result`＝full／poem_only）、`slip_save`、`slip_review`、`game_unlock`（`slip_01`／`05`／`10`／`20`／`30`）、`export`（`method=calendar`）。
- **不送**：使用者寫的內容、選了哪個問題分類、事件裡的籤號。

## 隱私與廣告（和其他遊戲不同）

- 籤詩帖不放 AdSense、Drive、Clarity，頁面最前面先把還原連結的 `#` 內容從網址拿掉，再載入 GA4。
- 整款都不放 Clarity。首頁不放 AdSense，單籤頁最下面 1 個。
- 存檔：localStorage `hy_slip_v1`＝`{seen, won, book}`。
