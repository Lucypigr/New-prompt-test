#!/bin/bash
set -eu
export KILN_TMP="${KILN_TMP:-/tmp/deeps}"
export OPENBLAS_NUM_THREADS=1
mkdir -p "$KILN_TMP"
blender -b -t 1 --python-exit-code 1 -P scripts/deeps/sites.py -- $(seq 0 69)
for family in $(seq 0 9);do
 blender -b -t 1 --python-exit-code 1 -P scripts/deeps/rig.py -- "$family"
 python3 scripts/deeps/compile.py $(seq $((family*7)) $((family*7+6)))
done
python3 scripts/deeps/compile.py gallery 70
