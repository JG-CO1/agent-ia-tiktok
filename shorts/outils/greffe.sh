#!/bin/bash
# remplace le début (ou un plan) d'un film livré sans refaire le reste : greffe.sh 005 <image de début> <image de fin exclue>, toutes deux sur des images clés ; puis remixe
set -e; cd /tmp/claude-0/s/658081982936/scratchpad/neuf/shorts; export MODULES=$(realpath ../node_modules); n=$1 a=$2 b=$3 S=s$1/sorties; F=$(ls ../videos/shorts-janvier-2027/$n\_*/*.mp4 | grep -v SANS_MUSIQUE)
node outils/rendre.mjs s$n plage $S/g.mp4 1 $a $b < /dev/null | tail -1
ffmpeg -nostdin -v error -y -i $S/g.mp4 -c:v libx264 -preset medium -crf 24 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30 -an $S/g1.mp4
L=$S/greffe.txt; : > $L
if [ $a -gt 0 ]; then ffmpeg -nostdin -v error -y -i "$F" -map 0:v -c copy -frames:v $a $S/g0.mp4; echo "file 'g0.mp4'" >> $L; fi
echo "file 'g1.mp4'" >> $L
ffmpeg -nostdin -v error -y -ss $(python3 -c "print(($b+.3)/30)") -i "$F" -map 0:v -c copy -avoid_negative_ts make_zero $S/g2.mp4; echo "file 'g2.mp4'" >> $L
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $L -c copy $S/v.mp4
c() { ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1"; }; echo "images : $(c "$F") avant, $(c $S/v.mp4) après"; [ "$(c "$F")" = "$(c $S/v.mp4)" ]
touch $S/t{0,1,2,3}.mp4; python3 outils/faire.py s$n son finir | tee $S/film.txt; rm -f $S/g.mp4 $S/g0.mp4 $S/g1.mp4 $S/g2.mp4
