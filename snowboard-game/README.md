# 眼睛看前方（No.14）

- 網址：/snowboard-game/｜game_id：`snowboard_game`｜前綴：`snow_`｜中文、英文 `/en/`（Eyes Up!）、日文 `/ja/`（目線は前！）
- 一局＝一趟 45 秒。`option`＝finger／camera；`level`＝天氣 l00 晴天、l01 下雪、l02 大風雪、l03 夜滑、l04 隨機
- `round_end`：score＝分數、item_count＝平花加跳台次數、correct_count＝最長連段（不同招式數）
- 專屬事件 `snow_camera`：result＝ok／denied／no_camera／busy／unsupported／slow／load_fail
- 存檔：localStorage `hy_snow_v1`（最高分、聲音開關）
- 鏡頭：MediaPipe Face Landmarker 0.10.14（Apache-2.0），玩家選「鏡頭追蹤」才從 jsDelivr 和 Google 下載。畫面只在裝置上處理，**不送任何臉部資料到 GA4**
- 例外：會開鏡頭，所以不放 Clarity
- 三語共用 `assets/game.js`、`assets/game.css`；中文原文就是 key，英日文字放各頁的 `window.SG_TX`。改中文字串時，英日頁的 key 要一起改；改 js／css 要把 `?v=` 加 1
- 英日版依當地雪場說法重寫，不是逐字翻譯；三語共用同一份存檔
- 規則（step、trick、bank）和畫面分開寫，改難度可以直接用 node 模擬
- 結局在 `ENDS`（23 種），先給沒看過的，都看過就給最久沒出現的；看過的存 `store.e`。改結局要同步補英日 `SG_TX`
- 挑戰連結：成績分享網址帶 `?ref=share&c=分數`，朋友打開會看到要超越的分數（只收 1～5 位數字）
- `butter-tricks/`：平花招式圖解（說明頁）。動畫在 `tricks.js`，每招用關鍵影格寫重心、壓板、高度和轉角；改動作先核對頁尾的資料來源，改 js 要把 `?v=` 加 1
- `basics/`：單板基本功圖解（說明頁）。動畫在 `basics.js`，和平花頁各自獨立；每招寫板頭朝向、前進方向、速度和立刃，板痕自動算出來
- `basics/en/`、`basics/ja/`：英文、日文版，共用 `basics.js`，文字放在頁內 `window.BASICS_TX`。改 `basics.js` 要把三頁的 `?v=` 一起加 1；字幕句數要和中文版相同
- 打勾進度存在 localStorage `sg_basics`（三語共用）；英日頁不放蝦皮聯盟
- `butter-tricks/` 共 18 招：卡片的 `data-lv` 是難度（1 入門、2 初級、3 中級），`yaw` 是橫滑招式的鏡頭角度。真人影片連回原作者的 YouTube，清單參考らくスノ，頁面要保留出處
- `butter-tricks/en/`、`butter-tricks/ja/` 是依當地說法重寫的版本，共用上一層的 `tricks.js`；字幕和按鈕文字放在頁面裡的 `window.TRICKS_TX`，字幕數量要和中文版一樣
