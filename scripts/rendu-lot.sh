#!/usr/bin/env bash
# Rendu complet d'un lot (à partir du 33), puis assemblage et livraison dans output/.
# Usage : scripts/rendu-lot.sh <lot> [id …]   (sans id : toutes les vidéos de scripts/lots/lot<N>.json, dans l'ordre)
# Méthode réellement utilisée : rendu PAR TRANCHES de 300 images (un seul rendu à la fois, concurrence 1),
# piste son rendue à part, recollage de l'IMAGE SEULE des tranches puis ajout du son.
# (Recoller les tranches avec leurs pistes son vides faisait perdre des images : ne pas le faire.)
set -euo pipefail
cd "$(dirname "$0")/.."
LOT=$1; shift
TMP=${TMP_RENDU:-/tmp/lot$LOT-tranches}

rendre() { # rendre <id> <nombre_d_images>
  local id=$1 n=$2 d=$TMP/$1; mkdir -p "$d/vseul"
  bash scripts/figer-code.sh "$d/code" # toutes les tranches partent du même code, même si d'autres mondes sont en travaux (pour repartir du code neuf : effacer "$d")
  for ((a = 0; a < n; a += 300)); do
    local b=$((a + 300 < n ? a + 300 : n)) f; f=$(printf "%s/t-%05d.mp4" "$d" "$a")
    [ -s "$f" ] && continue
    flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 RENDER_RANGE=$a,$((b - 1)) RENDER_SORTIE="$f" \
      sh -c 'cd "$2"; export TMPDIR=$(mktemp -d /tmp/rendu-XXXXXX); npx tsx scripts/histoire.ts rendu "$1"; r=$?; rm -rf "$TMPDIR"; exit $r' _ "$id" "$d/code" # dossier temporaire privé, effacé sous le verrou
  done
  [ -s "$d/audio.m4a" ] || flock /tmp/rendu.lock env NODE_USE_ENV_PROXY=1 RENDER_AUDIO_SEUL="$d/audio.m4a" \
    sh -c 'cd "$2"; npx tsx scripts/histoire.ts rendu "$1"' _ "$id" "$d/code"
  # frameRange de Remotion est INCLUSIF : chaque tranche fait exactement b - a images (fin exclusive ci-dessus).
  # Une tranche au mauvais compte est réencodée à m images, sinon simple copie de l'image.
  for f in "$d"/t-*.mp4; do
    local s0 e0 m k; s0=$((10#$(basename "$f" .mp4 | cut -c3-))); e0=$((s0 + 300 < n ? s0 + 300 : n)); m=$((e0 - s0))
    k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,)
    if [ "$k" -eq "$m" ]; then ffmpeg -v error -y -i "$f" -an -c copy "$d/vseul/$(basename "$f")"
    else ffmpeg -v error -y -i "$f" -an -frames:v "$m" -c:v libx264 -crf 16 -preset medium -pix_fmt yuvj420p -color_range pc -r 30 -video_track_timescale 90000 "$d/vseul/$(basename "$f")"; fi
  done
  ls "$d"/vseul/t-*.mp4 | sed "s/^/file '/;s/$/'/" > "$d/vseul/liste.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$d/vseul/liste.txt" -i "$d/audio.m4a" -map 0:v -map 1:a -c copy \
    "histoires/sorties/$id/$id.mp4"
  echo "$id : $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 \
    "histoires/sorties/$id/$id.mp4") images (attendu $n)"
  npx tsx scripts/assembler-videos.ts "$id"
  npx tsx scripts/sortie-lot.ts "$id"
}

# Nombre d'images = arrondi supérieur de (durée du minutage × 30).
nb() { python3 -c "import json,math,sys; print(math.ceil(round(json.load(open(f'histoires/sorties/{sys.argv[1]}/minutage.json'))['duree']*30, 3)))" "$1"; }
[ $# -gt 0 ] || set -- $(python3 -c "import json; print(*json.load(open('scripts/lots/lot$LOT.json'))['videos'])")
for id in "$@"; do rendre "$id" "$(nb "$id")"; done
[ -f "scripts/miniatures/lot$LOT.py" ] && python3 "scripts/miniatures/lot$LOT.py" || true
