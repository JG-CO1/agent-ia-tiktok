#!/bin/bash
# Images de contrôle : bash tools/images.sh ep001 essai2 "0 60 300" [echelle]  -> sorties/ep001/essai2/ + planche essai2.jpg
cd "$(dirname "$0")/.."; . tools/navigateur.sh; O=sorties/$1/$2; mkdir -p $O; npx remotion bundle src/Root.tsx --out-dir .paquet >/dev/null 2>&1
for f in $3; do npx remotion still .paquet $1 $O/$(printf %05d $f).jpg --frame=$f --scale=${4:-0.4} --image-format=jpeg $NAV 2>&1 | grep -iE "error|cannot" | head -3; done
python3 tools/planche.py $1 $2
