#!/usr/bin/env bash
# Renderiza todos los modelos (se puede interrumpir y reanudar). Uso: lanzar.sh carpeta [procesos]
cd "$(dirname "$0")"; mkdir -p "$1"; N=${2:-$(nproc)}
for i in $(seq 0 $((N-1))); do nice -n 12 blender -b --python render.py -- ../../src/modelos.json "$1" 8 384 "$i" "$N" > "$1/registro$i.txt" 2>&1 & done; wait
grep -hE "FALLO|LISTO" -A6 "$1"/registro*.txt
