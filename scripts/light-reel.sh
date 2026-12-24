#!/usr/bin/env bash
# Run from the project root with the development server on 5185.
set -eu
dir=${OUT:-/tmp/lightfilm}
mkdir -p "$dir" public/light-evidence
if [[ -z ${ENCODE_ONLY:-} ]]; then
  for q in 0 3; do
    MOVIE=$q OUT="$dir/town$q" node tests/light.mjs
    for role in 4 5 1 3; do
      legion='' king='' rift=-1
      case "$role" in
        4) legion=1 ;;
        5) rift=7 ;;
        1) king=1 ;;
      esac
      RIFT=$rift KING=$king LEGION=$legion MOVIE=$q ZEN=1 VISUAL=1 ROLE=$role LIGHT=$q OUT="$dir/$role$q" node tests/hordes.mjs
    done
  done
fi
: > "$dir/chapters.txt"
for clip in town 4 5 1 3; do
  ffmpeg -loglevel error -y -framerate 20 -i "$dir/${clip}0/f%04d.jpg" -framerate 20 -i "$dir/${clip}3/f%04d.jpg" \
    -filter_complex "[0:v]drawtext=text='ORIGINAL':x=12:y=h-24:fontsize=13:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4[a];[1:v]drawtext=text='HIGH':x=12:y=h-24:fontsize=13:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4[b];[a][b]vstack=shortest=1" \
    -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -an "$dir/$clip.mp4"
  echo "file '$clip.mp4'" >> "$dir/chapters.txt"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$dir/chapters.txt" -c copy -movflags +faststart public/radiance.mp4
for q in 0 3; do
  for name in outfit0 outfit1 outfit2 spell0 spell1 spell2 spell3; do
    cp "$dir/town$q/$name.png" "public/light-evidence/$name-$q.png"
  done
  cp "$dir/4$q/wave76.png" "public/light-evidence/horde-$q.png"
  cp "$dir/5$q/wave38.png" "public/light-evidence/fire-$q.png"
  cp "$dir/1$q/wave76.png" "public/light-evidence/king-$q.png"
  cp "$dir/3$q/wave76.png" "public/light-evidence/ice-$q.png"
done
