#!/usr/bin/env bash
# Refait seulement le DÉBUT d'un Short déjà rendu (ouverture trop posée) et la piste son, puis recolle : le reste de l'image est copié sans réencodage.
# Usage : scripts/lots/retouche-debut.sh <id> <nombre d'images à refaire>   (l'image suivante doit être une image clé : c'est le cas à chaque coupe franche)
# Reprenable. Écrit histoires/sorties/<id>/<id>.mp4 ; relancer ensuite assembler-videos.ts et sortie-lot.ts.
set -euo pipefail
cd "$(dirname "$0")/../.."; id=$1; n=$2; d=/tmp/retouche-debut/$id; v=histoires/sorties/$id/$id.mp4; mkdir -p "$d"
t=$(python3 -c "print(f'{$n/30:.6f}')")
ffprobe -v error -select_streams v -skip_frame nokey -read_intervals "%+$(python3 -c "print($n/30+1)")" -show_entries frame=pts_time -of csv=p=0 "$v" | tr -d , | python3 -c "
import sys; assert any(abs(float(l)-$n/30)<0.002 for l in sys.stdin if l.strip()), 'pas d image cle a l image $n'"
total=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$v" | tr -d ,)
bash scripts/figer-code.sh "$d/code"; export RENDER_PAQUET="$d/paquet" RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1
[ -s "$RENDER_PAQUET/index.html" ] || (cd "$d/code" && RENDER_PAQUET_SEUL=1 npx tsx scripts/histoire.ts rendu "$id")
[ -s "$d/debut.mp4" ] || (cd "$d/code" && RENDER_RANGE="0,$((n - 1))" RENDER_SORTIE="$d/debut.mp4" npx tsx scripts/histoire.ts rendu "$id") & a=$!
[ -s "$d/audio.m4a" ] || (cd "$d/code" && RENDER_AUDIO_SEUL="$d/audio.m4a" npx tsx scripts/histoire.ts rendu "$id") & b=$!
wait $a; wait $b
k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$d/debut.mp4" | tr -d ,); [ "$k" -eq "$n" ] || { echo "ÉCHEC : $k images au lieu de $n"; exit 1; }
ffmpeg -v error -y -i "$d/debut.mp4" -an -c copy "$d/a.mp4"; ffmpeg -v error -y -ss "$t" -i "$v" -an -c copy "$d/b.mp4"
printf "file '%s'\nfile '%s'\n" "$d/a.mp4" "$d/b.mp4" > "$d/liste.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$d/liste.txt" -i "$d/audio.m4a" -map 0:v -map 1:a -c copy "$d/final.mp4"
m=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$d/final.mp4" | tr -d ,); [ "$m" -eq "$total" ] || { echo "ÉCHEC : $m images au lieu de $total"; exit 1; }
mv "$v" "$d/avant.mp4"; mv "$d/final.mp4" "$v"; echo "$id : début refait ($n images), $m images au total, ancien film dans $d/avant.mp4"
