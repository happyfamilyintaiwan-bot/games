# 解夢日和 `/dream/`

擦開起霧的窗，看見八種常見的夢，再分辨每句話是傳統說法、研究發現，還是個人聯想。也能記下自己的夢，慢慢長成自己的夢詞典。

**現況：試玩版，還沒上線。** 頁面有 `noindex`，主頁、sitemap 都還沒放連結。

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

## 隱私

- 夢只存在 `localStorage` 的 `hy_dream_v1`；寫到一半的草稿在 `sessionStorage` 的 `hy_dream_wip`。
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

## 上線前要做（Alison 同意後）

1. `build.py` 的 `TRIAL` 改成 `False`，重新產生。
2. 主頁加卡片，`sitemap.xml`、`llms.txt` 加 `/dream/` 和 `/dream/common/`。
3. `lib/hy-next.js` 的 `SAVE_KEYS` 加 `hy_dream_v1`。
4. 規範的遊戲登記表加一列：game_id `dream`、解鎖前綴 `dream_`、存檔 `hy_dream_v1`、事件 `dream_save`。
5. 用 iPhone 和 Android 實機各擦一次、存一次。
