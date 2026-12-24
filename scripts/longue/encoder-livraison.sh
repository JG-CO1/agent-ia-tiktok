#!/usr/bin/env bash
# Encodage de livraison (≤ 95 Mo pour tenir dans la limite de 100 Mo de GitHub) : H.264 en 2 passes, 1920×1080, 30 i/s, + AAC 192 kb/s déjà mixé.
#   bash scripts/longue/encoder-livraison.sh [id] [débit vidéo en kb/s] [dossier de livraison]
set -euo pipefail
ID="${1:-longue-dimanche}"; KB="${2:-1200}"
D="histoires/sorties/$ID"; OUT="${3:-videos/lot13/VIDEO_LONGUE_DIMANCHE}/video_finale.mp4"
# Reprise : la passe 1 déjà faite (statistiques complètes, plus récentes que la vidéo muette, même débit) n'est pas refaite.
if [ "$D/x264-0.log" -nt "$D/video-muette.mp4" ] && [ "$(cat "$D/x264-debit.txt" 2>/dev/null)" = "$KB" ]; then echo "passe 1 déjà faite"
else
  ffmpeg -y -v error -i "$D/video-muette.mp4" -c:v libx264 -preset slow -tune animation -profile:v high -pix_fmt yuv420p -r 30 -g 60 -b:v ${KB}k -maxrate $((KB*14/10))k -bufsize $((KB*3))k -pass 1 -passlogfile "$D/x264" -an -f mp4 /dev/null
  echo "$KB" > "$D/x264-debit.txt"
fi
ffmpeg -y -v error -i "$D/video-muette.mp4" -c:v libx264 -preset slow -tune animation -profile:v high -pix_fmt yuv420p -r 30 -g 60 -b:v ${KB}k -maxrate $((KB*14/10))k -bufsize $((KB*3))k -pass 2 -passlogfile "$D/x264" -an "$D/video-livraison-muette.mp4"
ffmpeg -y -v error -i "$D/video-livraison-muette.mp4" -i "$D/mixage.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart -shortest "$OUT"
ls -la "$OUT"
