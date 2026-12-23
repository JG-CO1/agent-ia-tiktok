#!/usr/bin/env bash
# Réassemble une vidéo d'un lot après le remplacement de quelques tranches (/tmp/lot<N>-tranches/<id>/t-*.mp4), sans prendre la file des rendus.
# Usage : scripts/recoller-lot.sh <lot> <id>
set -euo pipefail
cd "$(dirname "$0")/.."; d=${TMP_RENDU:-/tmp/lot$1-tranches}/$2; id=$2
n=$(python3 -c "import json,math,sys; print(math.ceil(round(json.load(open(f'histoires/sorties/{sys.argv[1]}/minutage.json'))['duree']*30, 3)))" "$id")
mkdir -p "$d/vseul"; total=0
for f in "$d"/t-*.mp4; do
  s0=$((10#$(basename "$f" .mp4 | cut -c3-))); m=$((s0 + 300 < n ? 300 : n - s0))
  k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,)
  [ "$k" -eq "$m" ] || { echo "ÉCHEC : $(basename "$f") a $k images au lieu de $m"; exit 1; }
  ffmpeg -v error -y -i "$f" -map 0:v -c copy "$d/vseul/$(basename "$f")"; total=$((total + k))
done
[ "$total" -eq "$n" ] || { echo "ÉCHEC : $total images au lieu de $n"; exit 1; }
ls "$d"/vseul/t-*.mp4 | sed "s/^/file '/;s/$/'/" > "$d/vseul/liste.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$d/vseul/liste.txt" -i "$d/audio.m4a" -map 0:v -map 1:a -c copy "histoires/sorties/$id/$id.mp4"
echo "$id : $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "histoires/sorties/$id/$id.mp4") images (attendu $n)"
npx tsx scripts/assembler-videos.ts "$id"
npx tsx scripts/sortie-lot.ts "$id" || echo "sortie-lot de $id : à relancer après le découpage"
