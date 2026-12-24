#!/bin/bash
# 產生分享圖到 /assets/：先在 repo 根目錄開 python3 -m http.server 8846
cd "$(dirname "$0")/../.."; T=$(mktemp -d)
for l in zh en ja es; do s=""; [ $l = zh ] || s="-$l"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$T/p$l" --hide-scrollbars --window-size=1200,630 --virtual-time-budget=9000 --screenshot="$T/$l.png" "http://localhost:8846/camino-walk/_build/og.html?$l" 2>/dev/null
sips -s format jpeg -s formatOptions 88 "$T/$l.png" --out "assets/og-camino-walk$s.jpg" >/dev/null; done; ls -la assets/og-camino-walk*
