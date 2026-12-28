#!/bin/bash
# Rend d'avance les images (sans son), à la suite, reprend où il s'est arrêté : bash tools/passage.sh v1 ep006-large ep006 …
# Un seul cœur sert par file : en lancer DEUX en même temps (listes dans un ordre différent, un verrou évite les doublons).
# Morceaux dans sorties/<id>/<version>/ ; pour un short, `rendu.sh ep006 v1` ajoute ensuite le son. Paquet figé au lancement.
cd "$(dirname "$0")/.."; . tools/navigateur.sh; VER=$1; shift; PQ=.paquet-p$$; npx remotion bundle src/Root.tsx --out-dir $PQ >/dev/null 2>&1 || { echo "paquet KO"; exit 1; }
for E in "$@"; do M=sorties/$E/$VER; mkdir -p $M; mkdir $M/verrou 2>/dev/null || continue; N=$(python3 -c "import json;print(round(json.load(open('episodes/${E%-large}/voix.json'))['duree']*30))")
 for ((a=0;a<N;a+=360)); do b=$((a+359)); [ $b -ge $N ] && b=$((N-1)); m=$M/$(printf %05d $a).mp4; [ -f $m ] && continue
  for k in 1 2 3; do npx remotion render $PQ $E $M/tmp.mp4 --frames=$a-$b --muted --codec=h264 --crf=17 --concurrency=2 $NAV > $M/rendu.log 2>&1 && mv $M/tmp.mp4 $m && break; echo "$E $a essai $k KO"; done; echo "$(date +%T) $E $((b+1))/$N"; done; rmdir $M/verrou; done; rm -rf $PQ; echo PASSAGE FINI
