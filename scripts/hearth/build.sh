#!/usr/bin/env bash
# From the repository root with the game dev server available for the light bake.
set -eu
export OPENBLAS_NUM_THREADS=1
export KILN_TMP="${KILN_TMP:-$PWD/../scratch/hearth}"
mkdir -p "$KILN_TMP"
workers=${WORKERS:-3}
[[ $workers =~ ^[1-9][0-9]*$ ]] || exit 2
pids=()
run_blender(){
  blender -b -t 1 --python-exit-code 1 -P "scripts/hearth/$1.py" -- "${@:2}"
}
for ((i=0;i<workers;i++)); do
  run_blender people "$i" "$workers" &
  pids+=("$!")
done
status=0
for pid in "${pids[@]}"; do wait "$pid" || status=1; done
((status==0)) || exit 1
run_blender master 0
run_blender architecture 0 1 2 3
python3 scripts/hearth/weave.py
python3 scripts/settlements.py
TOWNS=1 node scripts/bake-light.mjs
