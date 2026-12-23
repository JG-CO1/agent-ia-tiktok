#!/bin/bash
# Contrôle + planche de 16 images de la vraie vidéo + copie dans livraison/ : bash tools/livre.sh ep002
cd "$(dirname "$0")/.."; E=$1; N=${E#ep}; O=sorties/$E; python3 tools/controle.py $E 2>/dev/null | grep -v entendu; mkdir -p $O/final livraison
D=$(python3 -c "import json;print(json.load(open('episodes/$E/voix.json'))['duree'])"); for i in $(seq 0 15); do ffmpeg -y -v error -ss $(python3 -c "print(round(0.2+$i*($D-0.6)/15,2))") -i $O/video.mp4 -frames:v 1 -vf scale=250:-1 $O/final/$(printf %02d $i).png; done
python3 -c "
import cv2,numpy as np
I=[cv2.imread(f'$O/final/{i:02d}.png') for i in range(16)];cv2.imwrite('$O/final.jpg',np.vstack([np.hstack(I[:8]),np.hstack(I[8:])]))"
ffmpeg -y -v error -i $O/video.mp4 -c:v libx264 -preset veryfast -b:v 13M -maxrate 18M -bufsize 26M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart livraison/gros-ecart-$N-video.mp4; cp $O/miniature.jpg livraison/gros-ecart-$N-miniature.jpg; cp episodes/$E/bio.txt livraison/gros-ecart-$N-titre-et-bio.txt; ls -la livraison | grep "\-$N-"
