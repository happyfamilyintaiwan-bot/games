# 眼睛看前方（No.14）

- 網址：/snowboard-game/｜game_id：`snowboard_game`｜前綴：`snow_`｜只有中文
- 一局＝一趟 45 秒。`option`＝finger／camera；`level`＝天氣 l00 晴天、l01 下雪、l02 大風雪、l03 夜滑、l04 隨機
- `round_end`：score＝分數、item_count＝平花加跳台次數、correct_count＝最長連段（不同招式數）
- 專屬事件 `snow_camera`：result＝ok／denied／no_camera／busy／unsupported／slow／load_fail
- 存檔：localStorage `hy_snow_v1`（最高分、聲音開關）
- 鏡頭：MediaPipe Face Landmarker 0.10.14（Apache-2.0），玩家選「鏡頭追蹤」才從 jsDelivr 和 Google 下載。畫面只在裝置上處理，**不送任何臉部資料到 GA4**
- 例外：會開鏡頭，所以不放 Clarity
- 規則（step、trick、bank）和畫面分開寫，改難度可以直接用 node 模擬
