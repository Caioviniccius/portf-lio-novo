#!/usr/bin/env bash
# Converte o vídeo mudo do Remotion (yuvj420p, faixa cheia) para yuv420p faixa TV (padrão de redes/players)
# e monta as duas versões de áudio.  Uso: bash scripts/to_yuv420p.sh <nome>   (ex.: Instagram_1080x1920)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out/final; name=$1; crf=${2:-15}
ffmpeg -v error -y -i "$OUT/${name}_video.mp4" -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf "$crf" -profile:v high -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  "$OUT/${name}_video_tv.mp4"
for mix in sem_voz:mix_sem_voz narracao_guia_NAO_COMERCIAL:mix; do
  tag=${mix%%:*}; wav=public/audio/${mix##*:}.wav
  ffmpeg -v error -y -i "$OUT/${name}_video_tv.mp4" -i "$wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT/M2_${name}_${tag}.mp4"
done
echo "$name ok"
