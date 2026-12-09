#!/usr/bin/env bash
# Assemble la vidéo longue : concaténation des 12 segments (copie sans ré-encodage) + piste audio mixée (AAC) → video_finale.mp4
#   bash scripts/longue/assembler.sh [id] [dossier de livraison] [nombre de segments]
set -euo pipefail
ID="${1:-longue-dimanche}"
D="histoires/sorties/$ID"
OUT="${2:-videos/lot13/VIDEO_LONGUE_DIMANCHE}"   # 2e argument : dossier de livraison
NSEG="${3:-12}"                                     # 3e argument : nombre de segments
mkdir -p "$OUT"
: > "$D/seg/liste.txt"
for n in $(seq 0 $((NSEG-1))); do
  i=$(printf "%02d" "$n")
  [ -s "$D/seg/seg-$i.mp4" ] || { echo "segment $i manquant" >&2; exit 1; }
  echo "file 'seg-$i.mp4'" >> "$D/seg/liste.txt"
done
ffmpeg -y -v error -f concat -safe 0 -i "$D/seg/liste.txt" -c copy "$D/video-muette.mp4"
ffmpeg -y -v error -i "$D/video-muette.mp4" -i "$D/mixage.m4a" -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart -shortest "$OUT/video_finale.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames -show_entries format=duration,size -of default=nw=1 "$OUT/video_finale.mp4"
