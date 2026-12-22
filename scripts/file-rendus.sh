#!/usr/bin/env bash
# File d'attente de rendus d'un lot : scripts/file-rendus.sh <lot> <id> [id …]
# Chaque vidéo est relancée jusqu'à 12 fois (3 min d'écart) si une tranche échoue, par exemple quand un AUTRE monde est en cours d'écriture
# et ne compile pas : les tranches déjà rendues sont gardées. S'arrête à la première vidéo qui échoue 12 fois.
cd "$(dirname "$0")/.."
lot=$1; shift
for id in "$@"; do
  ok=0
  for essai in $(seq 12); do
    if scripts/rendu-lot.sh "$lot" "$id"; then ok=1; break; fi
    echo "ÉCHEC $id (essai $essai), nouvel essai dans 3 min"; sleep 180
  done
  [ $ok = 1 ] || { echo "ABANDON $id"; exit 1; }
  echo "TERMINÉ $id $(date +%H:%M)"
done
