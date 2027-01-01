#!/bin/bash
# refait seulement le son d'un film déjà livré (images reprises du fichier livré) : bash remix.sh 001
cd /tmp/claude-0/s/658081982936/scratchpad/neuf/shorts; export MODULES=$(realpath ../node_modules)
f=$(ls ../videos/shorts-janvier-2027/$1_*/*.mp4 | grep -v SANS_MUSIQUE); ffmpeg -nostdin -v error -y -i "$f" -map 0:v -c copy s$1/sorties/v.mp4 && touch s$1/sorties/t{0,1,2,3}.mp4 && python3 outils/faire.py s$1 son finir | tee s$1/sorties/film.txt
