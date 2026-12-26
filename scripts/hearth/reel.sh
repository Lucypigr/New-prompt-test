#!/usr/bin/env bash
# Unmodified 60 Hz simulation. One captured frame per three steps.
set -eu
src=${OUT:-../scratch/captures}
for part in towns classes; do
  dir=$(mktemp -d "$src/reel.XXXXXX")
  f=0
  if [[ $part == towns ]]; then first=0; limit=4; length=100; else first=4; limit=10; length=70; fi
  for ((n=first;n<limit;n++));do
    for ((i=0;i<length;i++)); do
      ln -s "$(realpath -e "$src/take-$n-$i.webp")" "$dir/$f.webp"
      f=$((f+1))
    done
  done
  ffmpeg -loglevel error -y -framerate 20 -i "$dir/%d.webp" -threads 3 -pix_fmt yuv420p -c:v libx264 -crf 17 -movflags +faststart public/hearth-$part.mp4
done
