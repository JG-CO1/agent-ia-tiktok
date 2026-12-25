#!/usr/bin/env bash
# Ramène un MP4 livré sous la limite de 100 Mo de GitHub : H.264 en 2 passes à débit visé, son recopié tel quel, mêmes couleurs et même nombre d'images.
#   bash scripts/lots/alleger.sh <mp4> [taille visée en Mo, 92 par défaut]     (ne fait rien si le fichier est déjà assez petit)
set -euo pipefail
F=$1 MO=${2:-92}; T=$(mktemp -d /tmp/alleger-XXXXXX); trap 'rm -rf "$T"' EXIT
[ "$(stat -c %s "$F")" -gt 98000000 ] || { echo "$F : déjà sous 98 Mo"; exit 0; }
s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
KB=$(python3 -c "print(int($MO*8000/$s - 330))") # moins la piste son
R=$(ffprobe -v error -select_streams v -show_entries stream=color_range -of csv=p=0 "$F" | tr -d ,); P=$(ffprobe -v error -select_streams v -show_entries stream=pix_fmt -of csv=p=0 "$F" | tr -d ,)
O=(-c:v libx264 -preset medium -profile:v high -pix_fmt "$P" -r 30 -g 60 -b:v ${KB}k -maxrate $((KB*2))k -bufsize $((KB*4))k -passlogfile "$T/x")
[ -z "$R" ] || [ "$R" = unknown ] || O+=(-color_range "$R")
for c in color_space:colorspace color_transfer:color_trc color_primaries:color_primaries; do v=$(ffprobe -v error -select_streams v -show_entries stream=${c%%:*} -of csv=p=0 "$F" | tr -d ,); [ -z "$v" ] || [ "$v" = unknown ] || O+=(-${c##*:} "$v"); done
ffmpeg -y -v error -i "$F" "${O[@]}" -pass 1 -an -f mp4 /dev/null
ffmpeg -y -v error -i "$F" -map 0:v -map 0:a "${O[@]}" -pass 2 -c:a copy -movflags +faststart "$T/s.mp4"
n() { ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -d ,; }
[ "$(n "$F")" = "$(n "$T/s.mp4")" ] || { echo "nombre d'images différent : fichier gardé tel quel" >&2; exit 1; }
SSIM=$(ffmpeg -v info -i "$T/s.mp4" -i "$F" -lavfi "[0:v]select='not(mod(n\,10))'[a];[1:v]select='not(mod(n\,10))'[b];[a][b]ssim" -f null - 2>&1 | grep -o "All:[0-9.]*" | tail -1)
cp "$T/s.mp4" "$F"; echo "$F : $(($(stat -c %s "$F")/1000000)) Mo (vidéo ${KB} kb/s, fidélité SSIM ${SSIM#All:})"
B="${F%.mp4}_SANS_MUSIQUE.mp4" # seconde version sonore : même image que la vidéo allégée
if [ -s "$B" ]; then ffmpeg -y -v error -i "$B" -map 0:a -c copy "$T/b.m4a"; python3 "$(dirname "$0")/version-sans-musique.py" "$F" "$T/b.m4a"; fi
