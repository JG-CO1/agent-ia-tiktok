#!/bin/bash
# Finit un short dont les images sont déjà rendues (passage.sh) : son, contrôle, 16 images, copie de livraison. bash tools/short.sh ep006 v1
cd "$(dirname "$0")/.."; E=$1; V=${2:-v1}; O=sorties/$E; N=$(python3 -c "import json;print(round(json.load(open('episodes/$E/voix.json'))['duree']*30))"); n=0; : > $O/$V/liste.txt
for f in $O/$V/0*.mp4; do n=$((n+$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 $f | head -1))); echo "file '$(basename $f)'" >> $O/$V/liste.txt; done; [ $n = $N ] || { echo "$E incomplet $n/$N"; exit 1; }
ffmpeg -y -v error -f concat -safe 0 -i $O/$V/liste.txt -i public/$E/son.wav -map 0:v -map 1:a -af "alimiter=limit=0.74:level=false" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset veryfast -b:v 13M -maxrate 18M -bufsize 26M -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart $O/video.mp4
python3 tools/controle.py $E 2>/dev/null | grep -v entendu; mkdir -p $O/final; for i in $(seq 0 11); do ffmpeg -y -v error -ss $(python3 -c "print(round(0.2+$i*($N/30-0.6)/11,2))") -i $O/video.mp4 -frames:v 1 -vf scale=320:-1 $O/final/$(printf %02d $i).png; done
python3 -c "
from PIL import Image
S=Image.new('RGB',(12*166,295))
for i in range(12): S.paste(Image.open(f'$O/final/{i:02d}.png').resize((166,295)),(i*166,0))
S.save('$O/final.jpg')"
