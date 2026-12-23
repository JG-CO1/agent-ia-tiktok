#!/bin/bash
# Rendu complet : bash tools/rendu.sh ep001 v1   (relancer avec la même version = reprend où il s'est arrêté ; nouvelle version = tout refaire)
cd "$(dirname "$0")/.."; . tools/navigateur.sh; E=$1; VER=${2:-v1}; O=sorties/$E; M=$O/$VER; mkdir -p $M
npx remotion bundle src/Root.tsx --out-dir .paquet-$VER >/dev/null 2>&1 || { echo "paquet KO"; exit 1; }
N=$(python3 -c "import json;print(round(json.load(open('episodes/$E/voix.json'))['duree']*30))"); PAS=360; : > $M/liste.txt
for ((a=0;a<N;a+=PAS)); do b=$((a+PAS-1)); [ $b -ge $N ] && b=$((N-1)); m=$M/$(printf %05d $a).mp4
 if [ ! -f $m ]; then npx remotion render .paquet-$VER $E $M/tmp.mp4 --frames=$a-$b --muted --codec=h264 --crf=17 --concurrency=2 $NAV > $M/rendu.log 2>&1 && mv $M/tmp.mp4 $m || { echo "morceau $a KO"; tail -5 $M/rendu.log; exit 1; }; fi
 echo "file '$(basename $m)'" >> $M/liste.txt; echo "$((b+1))/$N"; done
ffmpeg -y -v error -f concat -safe 0 -i $M/liste.txt -i public/$E/son.wav -map 0:v -map 1:a -af "alimiter=limit=0.74:level=false" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset fast -crf 20 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart $O/video.mp4 && echo "FINI $O/video.mp4"
