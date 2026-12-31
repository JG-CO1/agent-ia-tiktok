#!/bin/bash
# Le film entier, par morceaux de 15 s, 4 à la fois. Relancer reprend où ça s'est arrêté.   MODULES=… bash outils/film.sh ep01
ep=$1; d=$ep/sorties/film; mkdir -p $d; N=$(python3 -c "import json;print(int(json.load(open('$ep/minutage.json'))['duree']*30))")
for ((a = 0; a < N; a += 450)); do b=$((a + 450 < N ? a + 450 : N)); f=$(printf "%s/%05d.mp4" $d $a); [ -f $f ] || echo "$f 1 $a $b"; done | xargs -P 4 -L 1 node outils/rendre.mjs $ep plage
for ((a = 0; a < N; a += 450)); do printf "file '%05d.mp4'\n" $a; done > $d/liste.txt
