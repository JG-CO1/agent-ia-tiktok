#!/bin/bash
# Assemble un Short Blender : bash scripts/shorts/assemble.sh <images du film> <minutage.json> <son sans extension> <mascotte0.png> <mascotte1.png> <sortie sans extension> [bulle]
# Finition image par image, sous-titres mot à mot, écran de fin, puis deux versions : avec musique et _SANS_MUSIQUE (même vidéo). PY = le python qui a cv2.
set -euo pipefail
I=$1; J=$2; SON=$3; S=$6; PY=${PY:-python3}; T=$(mktemp -d "${TMPDIR:-/tmp}/assemble.XXXX"); n=$(ls "$I" | grep -cE '^[0-9]{4}\.jpg$')
python3 -c "import sys, json; sys.path.insert(0, 'scripts/shorts'); import animatique as a; open(sys.argv[2], 'w').write(a.sous_titres(json.load(open(sys.argv[1]))))" "$J" "$T/st.ass"
D=$(ls "$I" | grep -E '^[0-9]{4}\.jpg$' | tail -1); mkdir "$T/der"; $PY scripts/blender/finition.py "$I" "$T/der" 1080 "${D%.jpg}"
python3 scripts/shorts/ecran_fin.py "$T/der/$D" "$4" "$5" "$T/fin" 0 "${7:-Coin !}"
$PY scripts/blender/finition.py "$I" - 1080 | ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 24 -i - -framerate 24 -i "$T/fin/%04d.jpg" -i "$SON.wav" -filter_complex "[0]ass=$T/st.ass:fontsdir=video/public/fonts,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[a];[1]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1[b];[a][b]concat=n=2[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -maxrate 14M -bufsize 24M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 224k -shortest -movflags +faststart "$S.mp4"
ffmpeg -v error -y -i "$S.mp4" -i "${SON}_SANS_MUSIQUE.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 224k -shortest -movflags +faststart "${S}_SANS_MUSIQUE.mp4"
echo "$n images de film ; dossier de travail à jeter : $T"
