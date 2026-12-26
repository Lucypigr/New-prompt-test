#!/usr/bin/env bash
# Run in repo root. Isolate geometry buffers from the kiln reference project.
set -eu
export KILN_TMP="${KILN_TMP:-/tmp/realms}" OPENBLAS_NUM_THREADS=1
workers="${WORKERS:-3}"
[[ $workers =~ ^[1-9][0-9]*$ ]] || exit 2
mkdir -p "$KILN_TMP"
batch() {
    local pids=() i status=0
    for ((i=0;i<workers;i++));do
        "$@" "$i" "$workers" &
        pids+=("$!")
    done
    for i in "${pids[@]}"; do wait "$i" || status=1; done
    return "$status"
}
batch blender -b -t 1 --python-exit-code 1 -P scripts/realms/actors.py --
blender -b -t 1 --python-exit-code 1 -P scripts/realms/monuments.py
batch python3 scripts/realms/paint.py
batch python3 scripts/realms/pack.py
python3 scripts/realms/pack.py gallery
node scripts/atlas.mjs
python3 scripts/check_court.py
