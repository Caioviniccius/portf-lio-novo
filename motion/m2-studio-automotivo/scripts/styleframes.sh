#!/usr/bin/env bash
# Renderiza os styleframes (frames reais das cenas) em out/styleframes.
# Uso: bash scripts/styleframes.sh [scale]   (scale 1 = 1080×1920, 2 = 4K)
set -e
SCALE=${1:-1}
OUT=out/styleframes
mkdir -p $OUT
FRAMES="S01-Gancho:112 S01-Gancho:224 S02-Apresentacao:180 S03-Limpeza:240 S04-BrilhoProtecao:150 S04-BrilhoProtecao:330 S05-CuidadoCompleto:150 S06-Posicionamento:140 S06-Posicionamento:230 S07-Encerramento:320"
i=0
for spec in $FRAMES; do
  i=$((i+1)); id=${spec%%:*}; fr=${spec##*:}
  n=$(printf "%02d" $i)
  npx remotion still "$id" "$OUT/SF${n}_${id}_f${fr}.png" --frame="$fr" --scale="$SCALE" --log=error
done
