#!/bin/sh
# usage: shot.sh <out.png> <page?query> <w> <h> [scale]
D="$(cd "$(dirname "$0")" && pwd)"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
  --enable-unsafe-swiftshader --hide-scrollbars --window-size=$3,$4 --virtual-time-budget=4000 \
  --force-device-scale-factor=${5:-1} --screenshot="$D/shots/$1" "http://localhost:8000/artlab/b2d/$2" 2>&1 | grep -v -E "^$|DevTools|bytes written|ERROR:|WARNING" | head -5
exit 0
