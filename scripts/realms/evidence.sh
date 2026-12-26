#!/usr/bin/env bash
# Actual Playwright captures only. No scaling, paint-over or interpolation.
set -eu
wide=${WIDE:-/tmp/inspection}
tall=${TALL_OUT:-/tmp/tall56}
mkdir -p docs/realms/shots
case "$1" in
  screens)
    for i in {0..55}; do
      for id in 1 8; do
        convert "$wide/$i-$id-0.jpg" "$wide/$i-$id-1.jpg" -append -quality 90 "docs/realms/shots/$i-$id.webp"
        convert "$tall/$i-$id-0.jpg" "$tall/$i-$id-1.jpg" +append -quality 90 "docs/realms/shots/$i-$id-tall.webp"
      done
    done
    ;;
  film)
    film=$(mktemp -d)
    j=0
    for i in 0 3 11 14 17 22 29 30 38 47 49 55; do
      for id in 1 8; do
        for f in {0..41}; do
          ln -s "$(realpath -e "$wide/clip-$i-$id-$f.webp")" "$film/$j.webp"
          j=$((j+1))
        done
      done
    done
    ffmpeg -v error -y -framerate 20 -i "$film/%d.webp" -threads 3 -pix_fmt yuv420p -c:v libx264 -crf 17 -movflags +faststart public/voyages.mp4
    ;;
  *) exit 2;;
esac
