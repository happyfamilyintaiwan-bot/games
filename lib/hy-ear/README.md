# hy-ear：聽辨練習共用流程

用在 `/mandarin-tones/`（聲調）和 `/sokuon/`（促音）。中文版在根目錄，英文版在 `en/`，兩版共用一份 `data.js` 和同一份進度。

流程：第一次測驗 → 分次練習（每題馬上看答案）→ 用沒練過的詞重測 → 前後成績。

| 檔案 | 負責什麼 |
|---|---|
| `hy-ear.css` | 版型與配色。`body` 用 `th-fog`（聲調）或 `th-rose`（促音） |
| `hy-ear.js` | 播放、出題流程、計分、存檔、中途續做、成績圖 |
| `/遊戲/data.js` | 題目、音檔檔名、中英文案、答題後的說明，放進 `window.HY_EAR` |

依賴 `/lib/hy-trainer/hy-trainer.js`（常錯的題目多出現）和頁面上的 `hyGame`（GA4）。

## 不能破壞的規則

- 測驗的詞不能放進練習，否則前後測比的就只是記憶。
- 前後測用同一批題目，只換順序。
- 差 3 題以上才說進步或退步。
- 聲音沒載入成功時，不能作答，也不計分。
- 整份 JS 和 HTML 不含「和號」字元。

## 音檔

- `/mandarin-tones/audio/`：Audio-CMN（Chen Wang、Yue Tan、Nicolas Vion、Hugo Pierre Lopez，2015），CC BY-SA 4.0。只改了檔名。詞的檔名是 `w` + 兩個聲調 + 編號，編號 4 只放測驗；單字的 `wu`、`shi` 也只放測驗。`ma` 沒有收：二聲的錄音前段是平的、最後才突然跳高，不適合拿來教。
- `/sokuon/audio/`：VOICEVOX Nemo（AI 語音）。檔名是 `編號-s或g-w或c-聲音`：s 沒有促音、g 有促音；w 單字、c 句子。`t1` 到 `t8` 和聲音 `m3` 不放進練習。
