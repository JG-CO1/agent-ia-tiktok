#!/usr/bin/env bash
# Garde TOUS les fils des navigateurs du rendu complet à la priorité −8, tant que le programme <pid> vit : bash scripts/priorite-rendu.sh <pid> &
# Pourquoi : `renice` en tête du rendu ne suffit pas, Chromium remet lui-même à 0 le fil qui dessine (`swsf-queue`). Mesuré le 23 décembre : 28 images/min au lieu de 70.
# On ne touche qu'aux navigateurs lancés par un rendu complet (leur processus est déjà à −8) ; les planches et croquis (8 et 1) ne bougent pas.
set -u
while kill -0 "$1" 2>/dev/null; do
  for p in $(pgrep -f 'type=(gpu-process|renderer)'); do
    [ "$(ps -o ni= -p "$p" 2>/dev/null | tr -d ' ')" = "-8" ] || continue
    for t in /proc/"$p"/task/*; do
      f=${t##*/}; n=$(ps -L -o tid=,ni= -p "$p" 2>/dev/null | awk -v f="$f" '$1==f {print $2}')
      [ -n "$n" ] && [ "$n" != "-8" ] && renice -n -8 -p "$f" >/dev/null 2>&1
    done
  done
  sleep 20
done
