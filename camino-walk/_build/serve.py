#!/usr/bin/env python3
"""本機測試用伺服器：把 GA4、廣告、Travelpayouts 換成不連線，測試不會弄髒報表。
用法：python3 camino-walk/_build/serve.py，再開 http://localhost:8846/camino-walk/"""
import sys, http.server, pathlib, functools
ROOT = pathlib.Path(__file__).resolve().parents[2]
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_GET(self):
        if self.path == '/t': self.send_response(302); self.send_header('Location', '/camino-walk/_build/phone/'); self.end_headers(); return
        f = pathlib.Path(self.translate_path(self.path)); f = f / 'index.html' if f.is_dir() else f
        if f.suffix != '.html' or not f.is_file(): return super().do_GET()
        b = f.read_text()
        for h in ['https://www.googletagmanager.com', 'https://pagead2.googlesyndication.com', 'https://emrld.ltd', 'https://www.clarity.ms']: b = b.replace(h, '/blocked')
        b = b.encode(); self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
LAN = '--lan' in sys.argv  # 加 --lan 才讓同一個網路的手機連進來，測完就關
http.server.ThreadingHTTPServer(('0.0.0.0' if LAN else '127.0.0.1', 8847 if LAN else 8846), functools.partial(H, directory=str(ROOT))).serve_forever()
