# 籤詩日和（fortune-slip）

- 網址：games.knittinghiyori.com/fortune-slip/（首頁）、/fortune-slip/guandi/<籤號>/（單籤頁）、/fortune-slip/draw/（線上擲筊求籤）、/fortune-slip/book/（我的籤詩帖，noindex）
- game_id：`fortune_slip`｜前綴：`slip_`｜page_title：`games|遊戲|籤詩日和|讀懂關帝籤詩`（單籤頁：`…|關帝第N籤`）
- 規範：core-v1.14／games-v1.11.5｜製作：Alison，2026-12-23

## 改內容

頁面由 `_build/build.py` 產生，不要直接改 HTML。改完跑 `python3 fortune-slip/_build/build.py`（也會更新根目錄 sitemap.xml）。

| 檔案 | 內容 |
|---|---|
| `_build/data.json` | `P` 100 首原文、`L` 已寫好的解說 |
| `_build/gist.json` | 每首一句話大意：單籤頁開頭，也是猜意思的選項。新增解說時一定要加 |
| `_build/draw.html`、`_build/cup.svg` | 求籤頁的內文和籤筒、筊杯的圖 |
| `_build/og.html` | 分享圖原稿，截成 `/assets/og-fortune-slip.jpg`（1200×630） |
| `assets/slip.css`、`assets/slip.js` | 樣式與程式；改完把 build.py 的 `V` 加 1 |

100 首解說都寫好了（2026-12-24），每首都有獨立網址。

## 玩法

- 分享圖：單籤頁每首一張 `og/<n>.jpg`，改了原文或一句話大意要重跑 `python3 fortune-slip/_build/og_lots.py <n>`。
- 查籤：輸入 1–100，直接開單籤頁。
- 讀詩猜意思：從還沒猜對的籤隨機開一格，三選一。猜對蓋朱印；1／5／10／20／30／60／100 枚換稱號。意思相近的籤不會同時當選項（slip.js `NEAR`）。和運勢無關，頁面有寫明。
- 線上擲筊求籤：寫下問題（可不寫）→ 搖籤筒 → 擲筊 → 看籤。100 支機率相同；聖筊 1/2（看籤）、笑筊 1/4（同一支再擲）、陰筊 1/4（重抽）。同一個問題同一天抽過會提醒，不強制擋。另有「只擲筊」。內文不用任何廟的名義。
- 抽屜拉環：深色＝還沒看、朱色＝看過、朱印＝猜對。和籤的好壞無關。
- 籤詩帖：寫下籤號和問的事，選日期回來看，可加入行事曆。

## 追蹤

- 一局＝開一格猜一次。`option=read`；`result` complete（猜對）／fail（猜錯）／quit（中途關上）；`item_count`＝1、`correct_count`＝1 或 0。
- `slip_lookup`（`result`＝full／poem_only）、`slip_save`、`slip_review`、`game_unlock`（`slip_01`／`05`／`10`／`20`／`30`／`60`／`100`）、`export`（`method=calendar`）。
- 求籤：一局＝抽到擲出聖筊並打開籤詩，`option=draw`；只擲筊一次一局，`option=cup`；`item_count`＝擲筊次數。擲出什麼筊、抽到第幾首都不送。
- **不送**：使用者寫的內容、選了哪個問題分類、事件裡的籤號。

## 隱私與廣告（和其他遊戲不同）

- 求籤頁、籤詩帖都不放 AdSense、Drive。籤詩帖的頁面最前面先把還原連結的 `#` 內容從網址拿掉，再載入 GA4。
- 單籤頁的「我的籤紙字不一樣？」連到 Google 表單（`build.py` 的 `REPORT`），網址帶籤號。照片存在表單擁有者的雲端硬碟，核對完刪除；玩家寫在籤詩帖的內容不會帶過去。
- 整款都不放 Clarity。首頁不放 AdSense，單籤頁最下面 1 個。
- 存檔：localStorage `hy_slip_v1`＝`{seen, won, book, last}`。求籤頁帶到籤詩帖的籤號和問題走 sessionStorage `hy_slip_draw`，讀完就刪，不進網址。求籤頁按返回時用 sessionStorage `hy_slip_view` 放回剛才那一支，同樣只留在這個分頁。
