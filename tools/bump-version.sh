#!/bin/sh
# Gắn số phiên bản mới vào CSS/JS trong index.html để trình duyệt tải lại bản mới sau mỗi lần cập nhật.
cd "$(dirname "$0")/.." || exit 1
V=$(date +%Y%m%d%H%M)
sed -i '' -E "s#(href=\"css/app\.css)(\?v=[0-9]+)?\"#\1?v=$V\"#; s#(src=\"(js|audio)/[a-z-]+\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" index.html
echo "version $V"
