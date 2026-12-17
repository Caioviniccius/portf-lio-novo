#!/usr/bin/env bash
# Renderização final: Instagram 1080×1920 e 4K 2160×3840, 60 fps, H.264 + AAC.
# Vídeo renderizado sem áudio em blocos (retomável) e depois unido ao áudio com ffmpeg.
# Uso: bash scripts/render_final.sh [ig|4k|all]
set -euo pipefail
cd "$(dirname "$0")/.."
export REMOTION_BROWSER="${REMOTION_BROWSER:-/opt/pw-browsers/chromium}"
OUT=out/final; mkdir -p "$OUT/blocos"
WHAT="${1:-all}"
TOTAL=2100; CHUNK=350

render_set () {  # $1 nome  $2 escala  $3 crf
  local name=$1 scale=$2 crf=$3 list="$OUT/blocos/${1}.txt"; : > "$list"
  for ((s=0; s<TOTAL; s+=CHUNK)); do
    local e=$((s+CHUNK-1)); local f="$OUT/blocos/${name}_$(printf %04d $s).mp4"
    if [ ! -s "$f" ]; then
      echo "[$(date +%T)] $name quadros $s-$e"
      npx remotion render M2-Master "$f.tmp.mp4" --frames=$s-$e --scale=$scale --codec=h264 --crf=$crf --muted --log=error
      mv "$f.tmp.mp4" "$f"
    fi
    echo "file '$(basename "$f")'" >> "$list"
  done
  ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy "$OUT/${name}_video.mp4"
  for mix in sem_voz:mix_sem_voz narracao_guia_NAO_COMERCIAL:mix; do
    local tag=${mix%%:*} wav=public/audio/${mix##*:}.wav
    ffmpeg -v error -y -i "$OUT/${name}_video.mp4" -i "$wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT/M2_${name}_${tag}.mp4"
  done
  echo "[$(date +%T)] $name pronto"
}

case "$WHAT" in
  ig)  render_set Instagram_1080x1920 1 16 ;;
  4k)  render_set 4K_2160x3840 2 18 ;;
  all) render_set Instagram_1080x1920 1 16; render_set 4K_2160x3840 2 18 ;;
esac
