# 解夢日和 `/dream/`

擦開起霧的窗，看見八種常見的夢，再分辨每句話是傳統說法、研究發現，還是個人聯想。也能記下自己的夢，慢慢長成自己的夢詞典。

**現況：2026-12-24 上線。** Alison 負責內容。

## 檔案

| 檔案 | 用途 |
| :-- | :-- |
| `_build/dreams.json` | 八種夢的題目、解說、提問 |
| `_build/sources.json` | 出處名稱和網址 |
| `_build/scenes.py` | 插圖和窗框線條（自己畫的 SVG） |
| `_build/build.py` | 產生兩個頁面和 `assets/content.js` |
| `_build/og.py` | 產生分享圖的來源頁 |
| `assets/app.js`、`assets/app.css` | 遊戲程式和樣式 |

`index.html`、`common/index.html`、`assets/content.js` 是產生的，不要直接改。

```bash
python3 dream/_build/build.py
```

要一份點兩下就能開的試玩檔（不含 Google Analytics）：

```bash
python3 dream/_build/build.py --preview 資料夾
```

改了 `app.css`、`app.js` 或題目，把 `build.py` 的 `V` 加 1。

## 內容規則

- 「傳統說法」和「研究發現」一定要有出處，沒有出處 `build.py` 會停下來。
- 三種句子用同樣的口氣，不能看字眼就猜到。題目不寫「研究」「古書」「我想到」這類提示。
- 「個人聯想」是舉例，解說一定要寫明「這是個人聯想的例子」，不能讓人以為是調查結果。
- 不說預言會成真、不嚇人、不做心理或醫療診斷。
- 研究的「有關聯」不能寫成「造成」。西安調查不能當成台灣人的比例。
- 不放 AI 解夢、吉凶、幸運號碼。

## 返回鍵

離開窗邊時放一格瀏覽紀錄，按返回先回到窗邊，在窗邊再按才離開。`build.py` 裡那段程式要放在 GA 前面，不然 GA 會多算瀏覽次數。

## 擦霧判定

`dreams.json` 的 `frag`：名稱、中心 x、中心 y（百分比），第四格可放別的看得出來的部位，例如蛇頭。任何一處擦開 45% 就算找到。

## 隱私

- 夢只存在 `localStorage` 的 `hy_dream_v1`；寫到一半的草稿在 `localStorage` 的 `hy_dream_wip`（改舊的夢是 `hy_dream_wip`＋那則的 id），關掉分頁還在，存好或清掉就刪除。
- GA 不送夢的內容、感覺和夢詞典，自訂事件也不送選了哪一扇窗。
- 這個遊戲會記私人內容，不放廣告和 Clarity。

## GA4

| 事件 | 說明 |
| :-- | :-- |
| `game_start`、`round_start`、`round_end` | 一扇窗是一局，`option=window`；完成時送 `item_count`、`correct_count` |
| `game_unlock` | `dream_01`、`dream_04`、`dream_08`：亮 1、4、8 扇 |
| `dream_save` | 新存一則夢，不帶內容 |
| `export` | `method=file` 或 `copy_text` |
| `share`、`share_cancel` | 共用分享列 |

## 還沒做

- iPhone 和 Android 實機各擦一次、按一次返回、存一次。
- 智慧財產局商標查詢。
- 找沒看過的人試玩，確認題目不會太好猜。
