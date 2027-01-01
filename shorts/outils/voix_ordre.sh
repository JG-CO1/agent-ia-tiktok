#!/bin/bash
# Les voix manquantes, l'émotion d'abord (les crédits sont comptés).   bash outils/voix_ordre.sh
{ grep -l "genre : émotion" s*/texte.txt; grep -L "genre : émotion" s*/texte.txt; } | cut -d/ -f1 | while read d; do grep -q '"bouche"' $d/minutage.json 2>/dev/null || echo $d; done | xargs -P 2 -I{} sh -c 'python3 outils/faire.py {} voix > {}/sorties_voix.txt 2>&1 && echo OK {} || echo RATÉ {}'
curl -s https://api.elevenlabs.io/v1/user/subscription -H "xi-api-key: dummy" | python3 -c "import json,sys;d=json.load(sys.stdin);print('crédits restants', d['character_limit']-d['character_count'])"
