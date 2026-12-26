#!/usr/bin/env bash
# Film « Niveau 99 » v2 : remplace la piste son du film et des quatre parties par le mixage du moment. L'image est copiée, jamais réencodée ; elle est comparée paquet par paquet avant de remplacer un fichier.
#   bash scripts/longue/remplacer-son-n99.sh [dossier de travail]
set -euo pipefail
cd "$(dirname "$0")/../.."; R=histoires/sorties/longue-niveau99-v2 O=output/video_LONGUE_niveau99_v2 T=${1:?dossier de travail}; mkdir -p "$T"
# la grosse basse de la funk dépasse à l'encodage AAC (jusqu'à +2,4 dB) : un limiteur à −6,2 dBFS avant d'encoder garde la crête livrée sous −3 dBFS
L="alimiter=limit=0.49:attack=3:release=80:level=false"
un() { # un <fichier> <début (s) ou -> <durée (s) ou ->
  local f=$1 a="$T/$1.m4a" court=""  # le mixage du film dure une demi-seconde de plus que l'image : -shortest ; pas pour les parties, coupées juste
  if [ "$2" = - ]; then ffmpeg -y -v error -i "$R/mixage.wav" -af "$L" -c:a aac -b:a 192k "$a" < /dev/null; court=-shortest
  else ffmpeg -y -v error -ss "$2" -t "$3" -i "$R/mixage.wav" -af "$L,afade=t=in:d=0.01,afade=t=out:st=$(python3 -c "print($3-.02)"):d=0.02" -c:a aac -b:a 192k "$a" < /dev/null; fi
  ffmpeg -y -v error -i "$O/$f" -i "$a" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart $court "$T/$f" < /dev/null
  local x y; x=$(ffmpeg -v error -i "$O/$f" -map 0:v:0 -c copy -f md5 - < /dev/null) y=$(ffmpeg -v error -i "$T/$f" -map 0:v:0 -c copy -f md5 - < /dev/null)
  [ "$x" = "$y" ] || { echo "$f : l'image a changé, rien n'est remplacé" >&2; return 1; }
  [ "$(stat -c %s "$T/$f")" -lt 104857600 ] || { echo "$f : plus de 100 Mo" >&2; return 1; }
  mv "$T/$f" "$O/$f"; echo "$f : image identique, son remplacé, $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$O/$f")"
}
D() { python3 -c "print($1/30)"; }
un video_finale.mp4 - - & A=$!
un partie_1.mp4 0 "$(D 8483)" & B=$!; un partie_2.mp4 "$(D 8483)" "$(D 3944)" & C=$!; wait $A $B $C
un partie_3.mp4 "$(D 12427)" "$(D 3753)" & A=$!; un partie_4.mp4 "$(D 16180)" "$(D 6455)" & B=$!; wait $A $B
