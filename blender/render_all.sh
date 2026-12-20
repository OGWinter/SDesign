#!/bin/sh
# Renders the hero sequences (landscape + portrait). Run from the blender/ folder with Blender's Python.
PY=${PY:-python}
$PY hero.py --aspect land --frames 80 --samples 40 && $PY hero.py --aspect port --frames 80 --samples 40
