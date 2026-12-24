#!/usr/bin/env bash
# usage : livrer-longue.sh <id> <dossier> <kb/s> : encodage, livrables, contrôles ; ne pousse rien
set -uo pipefail; cd /home/user/agent-ia-tiktok; ID=$1 O=$2 KB=$3; mkdir -p "$O" /tmp/controles/$ID
nice -n -6 bash scripts/longue/encoder-livraison.sh "$ID" "$KB" "$O" || exit 1
python3 scripts/longue/livrables.py "$ID" "$O" 2>&1 | tail -n 5
(nice -n 2 python3 scripts/longue/controler.py "$ID" "$O" /tmp/controles/$ID > /tmp/controles/$ID/controle.txt 2>&1; echo "controler $?"; tail -c 2500 /tmp/controles/$ID/controle.txt) &
(nice -n 4 python3 scripts/lots/clignote.py "$O/video_finale.mp4" 2>&1 | tail -n 4) &
(nice -n 4 python3 scripts/cadrage/vides.py --video "$O/video_finale.mp4" 2>&1 | tail -n 6) &
wait; ls -la "$O"
