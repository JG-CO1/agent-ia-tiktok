#!/usr/bin/env bash
# Réencode un passage refait pour qu'il se colle SANS réencodage dans une longue déjà livrée : mêmes couleurs (vidéo limitée, sans étiquette), même en-tête H.264.
# Usage : scripts/longue/jumeler.sh <passage brut.mp4> <morceau livré de référence.mp4> <sortie.mp4> <kb/s de départ>
# L'en-tête d'un encodage en deux passes contient une quantification initiale qui dépend du débit : on l'ajuste jusqu'à l'égalité.
set -euo pipefail; r=$1 ref=$2 out=$3 kb=$4; t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
hash() { ffprobe -v error -select_streams v -show_entries stream=extradata_hash -show_data_hash md5 -of csv=p=0 "$1" | tr -d ,; }
qp() { ffmpeg -hide_banner -i "$1" -c copy -bsf:v trace_headers -frames:v 1 -f null - 2>&1 | grep -m1 pic_init_qp_minus26 | awk '{print $NF}'; }
but=$(hash "$ref"); vise=$(qp "$ref"); bas=200 haut=12000 b=$kb
for essai in 1 2 3 4 5 6 7 8 9; do
  for p in 1 2; do nice -n -3 ffmpeg -y -v error -i "$r" -vf "scale=in_range=pc:out_range=tv,format=yuv420p,setparams=range=unknown:colorspace=unknown:color_primaries=unknown:color_trc=unknown,setsar=0" \
    -c:v libx264 -preset slow -tune animation -profile:v high -r 30 -g 60 -b:v ${b}k -maxrate $((b * 2))k -bufsize $((b * 3))k -chroma_sample_location unspecified -pass $p -passlogfile "$t/p" -an -video_track_timescale 15360 "$t/e.mp4"; done
  [ "$(hash "$t/e.mp4")" = "$but" ] && { mv "$t/e.mp4" "$out"; echo "$(basename "$out") : en-tête identique à ${b} kb/s"; exit 0; }
  q=$(qp "$t/e.mp4"); echo "essai $essai : ${b} kb/s donne $q, il faut $vise"
  if [ "$q" -gt "$vise" ]; then bas=$b; b=$((haut < 12000 ? (b + haut) / 2 : b * 5 / 4)); else haut=$b; b=$((bas > 200 ? (b + bas) / 2 : b * 4 / 5)); fi
done
echo "ÉCHEC : aucun débit ne donne le même en-tête que $ref"; exit 1
