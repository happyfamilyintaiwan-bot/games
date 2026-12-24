#!/usr/bin/env python3
"""分享圖來源頁（1200×630）：python3 dream/_build/og.py 輸出.html，再用瀏覽器截圖存成 /assets/og-dream.jpg"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
sys.dont_write_bytecode = True
from grilles import grille
from scenes import scene


def win(k, lit):
    return f'<div class="w{" on" if lit else ""}"><div class="p">{scene(k)}{"" if lit else "<i></i>"}{"" if lit else grille(k)}</div><s></s></div>'


html = f'''<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&display=block"><style>
*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;overflow:hidden;color:#22313a;font-family:Huninn,"PingFang TC",sans-serif;background-color:#bcd0c8;background-image:repeating-linear-gradient(0deg,#aec5bc 0 1px,transparent 1px 24px),repeating-linear-gradient(90deg,#aec5bc 0 1px,transparent 1px 50px);display:grid;grid-template-columns:500px 1fr;gap:20px;align-items:center;padding:0 56px}}
h1{{font-size:104px;font-weight:400;margin:0;line-height:1.2}}p{{font-size:38px;line-height:1.5;margin:14px 0 0}}small{{display:block;font-size:26px;margin-top:40px}}
.g{{display:grid;grid-template-columns:repeat(2,1fr);gap:44px}}.p{{position:relative;height:334px;border:10px solid #f4f1e6;outline:3px solid #22313a;overflow:hidden}}
.p svg{{position:absolute;inset:0;width:100%;height:100%}}.p i{{position:absolute;inset:0;background:linear-gradient(165deg,rgba(241,245,244,.9),rgba(207,220,220,.86))}}.gr{{fill:none;stroke:currentColor;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(1px 2px 0 rgba(34,49,58,.4))}}.gr .k{{fill:currentColor;stroke:none}}
s{{display:block;height:18px;margin:3px -12px 0;background:#f4f1e6;border:3px solid #22313a}}.on .p{{box-shadow:0 0 60px 18px #ffd27a}}
</style><div><h1>解夢日和</h1><p>擦開起霧的窗，<br>分清楚這句話是誰說的</p><small>編織日和・小遊戲</small></div><div class="g">{win("snake", True)}{win("fly", False)}</div>'''
pathlib.Path(sys.argv[1]).write_text(html, 'utf8')
