#!/bin/bash
# Inputs are the real UI and combat captures from furnace-play and hordes.
set -eu
work=$(mktemp -d)
for r in save union risk legend-done finished; do
 case "$r" in
 save) title="製作前   /   鹽鐵戒・獅首墜・獄冬    ·    召喚攻速 +15.2%";;
 union) title="合成   /   犧牲副材，移入天然後綴「連擊」";;
 risk) title="侵蝕   /   鹽鐵戒獲得沉寂，永久封存";;
 legend-done) title="傳奇   /   獄冬獲得空鳴，強化光環與自動觸發";;
 finished) title="製作後   /   雙燈語 × 空鳴    ·    召喚攻速 +26.2%";;
 esac
 case "$r" in
 save|finished) input=(-framerate 20 -i "/tmp/$r-reel23/f%04d.jpg");;
 *) input=(-loop 1 -framerate 20 -i "/tmp/farm23/$r.png" -t 3);;
 esac
 ffmpeg -loglevel error "${input[@]}" -vf "pad=844:432:0:0:color=0x09131f,drawbox=x=0:y=390:w=844:h=1:c=0xb49765:t=fill,drawtext=expansion=none:fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='$title':fontcolor=0xffdfa1:fontsize=18:x=18:y=401,drawtext=expansion=none:fontfile=/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc:text='ABYSSFALL    2.3':fontcolor=0x85c9dc:fontsize=15:x=w-tw-16:y=403" -pix_fmt yuv420p -threads 3 -c:v libx264 -crf 18 -preset fast "$work/$r.mp4"
 echo "file '$r.mp4'" >> "$work/list"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$work/list" -c copy -movflags +faststart public/furnace.mp4
