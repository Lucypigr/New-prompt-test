#!/bin/bash
set -eu
dir=${OUT:-../scratch/check}
for track in wear combat;do
 ffmpeg -v error -y -framerate 20 -i "$dir/$track%d.webp" -c:v libx264 -threads 2 -crf 16 -pix_fmt yuv420p -movflags +faststart public/regalia-$track.mp4
done
cp "$dir/wear190.webp" public/wear.webp
cp "$dir/combat130.webp" public/combat.webp
