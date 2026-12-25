#!/bin/bash
# Inputs: two OUT directories from tests/campaign-play.mjs and one from tests/court.mjs
set -euo pipefail
before=${1:?before playthrough}
after=${2:?after playthrough}
scenes=${3:?matching rooms}
out=docs/court
mkdir -p "$out"
for spec in '1 0 4' '2 5 10' '3 11 17' '4 18 25'; do
  read -r chapter first last <<< "$spec"
  pairs=()
  crowns=()
  for ((i=first; i<=last; i++));do
    pairs+=("$scenes/before/$i.png" "$scenes/after/$i.png")
    crowns+=("$before/boss$i.png" "$after/boss$i.png")
  done
  montage "${pairs[@]}" -tile 2x -geometry +2+2 -background '#0c1220' -quality 94 "$out/rooms$chapter.webp"
  montage "${crowns[@]}" -tile 2x -geometry +2+2 -background '#0c1220' -quality 94 "$out/boss$chapter.webp"
done
tmp=$(mktemp -d)
n=0
for i in 4 10 17 25; do
  for ((j=0;j<60;j++)); do
    ln -s "$(realpath "$before/film$i/$j.webp")" "$tmp/a$n.webp"
    ln -s "$(realpath "$after/film$i/$j.webp")" "$tmp/b$n.webp"
    n=$((n+1))
  done
done
ffmpeg -v error -framerate 15 -i "$tmp/a%d.webp" -framerate 15 -i "$tmp/b%d.webp" \
  -filter_complex hstack -pix_fmt yuv420p -c:v libx264 -threads 2 -crf 17 -movflags +faststart -y "$out/duel.mp4"
find "$tmp" -type l -delete
rmdir "$tmp"
