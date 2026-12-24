#!/usr/bin/env python3
"""單籤頁分享圖：python3 fortune-slip/_build/og_lots.py [籤號 ...]（不寫籤號＝全部 100 張）

讀 data.json、gist.json，用電腦裡的 Chrome 截圖，一次排 10 張再裁開，輸出 ../og/<n>.jpg（1200x630）。
改了原文或一句話大意，要重跑那幾首。需要 Pillow。
"""
import html
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

B = Path(__file__).resolve().parent
OUT = B.parent / 'og'
LOGO = (B.parent.parent / 'icons/logo-knitting-240.webp').as_uri()
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
P = json.loads((B / 'data.json').read_text('utf-8'))['P']
G = json.loads((B / 'gist.json').read_text('utf-8'))
N = '一二三四五六七八九十'
W, H = 1200, 630

CSS = '''*{box-sizing:border-box}body{margin:0;width:1200px;font-family:"Noto Serif TC","Songti TC",serif;font-weight:600;color:#24211e}
.c{width:1200px;height:630px;background:#f9faf8;position:relative;overflow:hidden}
.b{position:absolute;left:56px;top:44px;display:flex;align-items:center;gap:14px;font:700 24px "PingFang TC",sans-serif}.b img{width:56px;height:56px;border-radius:10px}
.l{position:absolute;left:56px;top:150px;width:650px}.k{margin:0;font-size:32px;color:#a63d2b}h1{margin:6px 0 26px;font-size:84px;line-height:1.2;letter-spacing:.04em}
.g{margin:0;font-size:38px;line-height:1.6}.g span{display:inline-block}
.u{position:absolute;left:60px;bottom:44px;margin:0;font:500 24px "PingFang TC",sans-serif;color:#625c55}
.s{position:absolute;right:70px;top:44px;width:400px;height:542px;background:#fffefb;box-shadow:0 6px 26px rgba(36,33,30,.18);padding:12px}
.i{height:100%;border:5px double #24211e;display:flex;flex-direction:row-reverse;justify-content:center;align-items:center;gap:28px}
.i p{margin:0;writing-mode:vertical-rl;font-size:49px;line-height:1.15;letter-spacing:.14em;margin-bottom:-.14em}'''


def cn(n):
    if n == 100:
        return '一百'
    a, b = divmod(n, 10)
    return (('' if a == 1 else N[a - 1]) + '十' if a else '') + (N[b - 1] if b else '')


def card(n):
    gist = ''.join(f'<span>{html.escape(x)}</span>' for x in re.findall('[^，]+，?', G[str(n)]))
    poem = ''.join(f'<p>{html.escape(x)}</p>' for x in P[n - 1])
    return (f'<div class="c"><div class="b"><img src="{LOGO}" alt="">編織日和・籤詩日和</div>'
            f'<div class="l"><p class="k">雷雨師一百籤</p><h1>第{cn(n)}首</h1><p class="g">{gist}</p></div>'
            f'<p class="u">games.knittinghiyori.com/fortune-slip</p><div class="s"><div class="i">{poem}</div></div></div>')


def sheet(ids):
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        page, shot = t / 'p.html', t / 's.png'
        page.write_text('<!DOCTYPE html><html lang="zh-Hant-TW"><meta charset="utf-8">'
                        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600">'
                        f'<style>{CSS}</style>' + ''.join(map(card, ids)), 'utf-8')
        proc = subprocess.Popen([CHROME, '--headless=new', '--no-first-run', '--disable-gpu', '--hide-scrollbars',
                                 '--allow-file-access-from-files', '--force-device-scale-factor=1', '--virtual-time-budget=15000',
                                 f'--user-data-dir={t / "u"}', f'--window-size={W},{H * len(ids)}', f'--screenshot={shot}', page.as_uri()],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            # Chrome 截完圖有時不會自己結束：圖出來就收工
            for _ in range(100):
                if proc.poll() is not None or (shot.exists() and shot.stat().st_size):
                    break
                time.sleep(.5)
            time.sleep(1)
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
        im = Image.open(shot).convert('RGB')
        assert im.size == (W, H * len(ids)), im.size
        for i, n in enumerate(ids):
            im.crop((0, H * i, W, H * (i + 1))).save(OUT / f'{n}.jpg', quality=84, optimize=True, progressive=True)
        time.sleep(.5)
    return ids


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    ids = [int(x) for x in sys.argv[1:]] or list(range(1, 101))
    with ThreadPoolExecutor(3) as ex:
        for done in ex.map(sheet, [ids[i:i + 10] for i in range(0, len(ids), 10)]):
            print('OK', done[0], '–', done[-1], flush=True)
