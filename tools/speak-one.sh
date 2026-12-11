#!/bin/bash
# $1 = tên file mp3, $2 = câu đọc. Bỏ qua nếu đã có.
out="$AUDIO_DIR/$1"
[ -s "$out" ] && exit 0
tmp="$(mktemp -t muop).aiff"
say -v Linh -r 158 -o "$tmp" -- "$2" && ffmpeg -y -loglevel error -i "$tmp" -af "adelay=120,apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5" -ac 1 -ar 24000 -b:a 40k "$out"
rm -f "$tmp"
