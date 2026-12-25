#!/bin/bash
# Read the four 20 fps gameplay captures from tests/hordes.mjs MOVIE=1.
set -eu
work=$(mktemp -d)
for r in 4 3 2 0; do
 case "$r" in
 4) title="渡魂師   /   空心王座 × 不眠獵犬     ·     九靈軍勢";;
 3) title="潮星使   /   破雲列星 × 歸海潮     ·     折返星雨";;
 2) title="霧獵手   /   狹谷弦 × 飛矢隨行     ·     鏡羽雙臺";;
 0) title="沉鐘衛   /   斷層之握 × 隕星步     ·     盾擊地裂";;
 esac
 ffmpeg -loglevel error -framerate 20 -i "${1:-/tmp}/reel$r/f%04d.jpg" -vf "pad=844:432:0:0:color=0x09131f,drawbox=x=0:y=390:w=844:h=1:c=0xb49765:t=fill,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='$title':fontcolor=0xffdfa1:fontsize=18:x=18:y=401,drawtext=fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='ABYSSFALL    2.2':fontcolor=0x85c9dc:fontsize=15:x=w-tw-16:y=403" -pix_fmt yuv420p -threads 3 -c:v libx264 -crf 18 -preset fast "$work/$r.mp4"
 echo "file '$r.mp4'" >> "$work/list"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$work/list" -c copy -movflags +faststart public/oaths.mp4
