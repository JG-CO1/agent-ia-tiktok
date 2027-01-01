#!/bin/bash
# Colle l'ouverture Blender de Rinto (voix et bip) devant l'épisode 1, sous 100 Mio (limite de GitHub).
# bash scripts/blender/colle_ouverture.sh <ouverture muette 30 i/s.mp4> <son avec musique> <son sans musique> <images de l'épisode : liste concat de ffmpeg> <épisode dont on garde le son, sans suffixe> <dossier de travail> <sortie sans suffixe, peut être l'épisode lui-même>
set -e
O=$1; I=$4; E=$5; T=$6; S=$7; P=${PY:-python3}; V=histoires/voix/rinto-v2; mkdir -p "$T"
CRF=14 $P scripts/blender/voix_intro.py $V "$O" "$2" "$T/i_AVEC.mp4"
CRF=14 $P scripts/blender/voix_intro.py $V "$O" "$3" "$T/i_SANS.mp4"
for k in AVEC SANS; do ffmpeg -v error -y -i "$T/i_$k.mp4" -vn -c:a copy "$T/i_$k.m4a" < /dev/null; done; rm "$T/i_SANS.mp4"  # seul son bruit sert
ffmpeg -v error -y -i "$E.mp4" -vn -c:a copy "$T/e_AVEC.m4a" < /dev/null; ffmpeg -v error -y -i "${E}_SANS_MUSIQUE.mp4" -vn -c:a copy "$T/e_SANS.m4a" < /dev/null
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$E.mp4"); B=$(python3 -c "print(int(103.2e6 * 8 / (20 + $D) - 262000))"); echo "débit vidéo $B"
C="[0:v]fps=30,trim=0:20,setpts=PTS-STARTPTS,fade=t=out:st=19.7:d=0.3,setsar=1[a];[1:v]fps=30,setpts=PTS-STARTPTS,setsar=1[b];[a][b]concat=n=2:v=1:a=0,format=yuv420p[v]"
N=(-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709); X=(-c:v libx264 -preset medium -b:v $B -maxrate 16M -bufsize 24M -passlogfile "$T/passe")
ffmpeg -v error -y -i "$T/i_AVEC.mp4" -f concat -safe 0 -i "$I" -filter_complex "$C" -map "[v]" "${X[@]}" "${N[@]}" -pass 1 -f null - < /dev/null
ffmpeg -v error -y -i "$T/i_AVEC.mp4" -f concat -safe 0 -i "$I" -filter_complex "$C" -map "[v]" "${X[@]}" "${N[@]}" -pass 2 "$T/image.mp4" < /dev/null
for k in AVEC SANS; do
  s=$([ $k = SANS ] && echo _SANS_MUSIQUE || true)
  ffmpeg -v error -y -i "$T/image.mp4" -i "$T/i_$k.m4a" -i "$T/e_$k.m4a" -filter_complex "[1:a]apad,atrim=0:20,asetpts=PTS-STARTPTS[a];[2:a]asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1,alimiter=limit=0.66:level=disabled:attack=2:release=60[s]" -map 0:v -map "[s]" -c:v copy -c:a aac -aac_coder fast -b:a 320k -movflags +faststart "$S$s.mp4" < /dev/null
done
ls -l "$S.mp4" "${S}_SANS_MUSIQUE.mp4"
