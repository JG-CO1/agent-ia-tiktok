#!/bin/bash
# La file de rendu : un Short à la fois, dès que son dossier contient « vu » (planche relue et acceptée par le chef). S'arrête quand la plage est livrée ou après 90 min (un film dure jusqu’à 28 min, la tâche est coupée à 120).   bash outils/file.sh 2 50
export MODULES=$(realpath ../node_modules); fin=$((SECONDS + 5400))
while [ $SECONDS -lt $fin ]; do suivant=; reste=
  for i in $(seq -f %03g $1 $2); do [ -f s$i/livre ] && continue; reste=1; [ -f s$i/rate ] && continue; [ -f s$i/vu ] && { suivant=s$i; break; }; done
  [ -z "$reste" ] && break
  if [ -n "$suivant" ]; then python3 outils/faire.py $suivant film > $suivant/sorties/film.txt 2>&1 && { touch $suivant/livre; echo "$(date +%H:%M) LIVRÉ $suivant"; } || { touch $suivant/rate; echo "$(date +%H:%M) RATÉ $suivant : $(tail -c 300 $suivant/sorties/film.txt)"; }; else sleep 20; fi
done
