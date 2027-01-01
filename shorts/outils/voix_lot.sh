#!/bin/bash
# Les voix d'une série de Shorts, deux à la fois ; ce qui est déjà payé n'est pas repayé.   bash outils/voix_lot.sh 002 050
for i in $(seq -f %03g $1 $2); do echo s$i; done | xargs -P 2 -I{} sh -c 'python3 outils/faire.py {} voix > {}/sorties_voix.txt 2>&1 && echo OK {} || echo RATÉ {}'
curl -s https://api.elevenlabs.io/v1/user/subscription -H "xi-api-key: dummy" | python3 -c "import json,sys;d=json.load(sys.stdin);print('crédits restants', d['character_limit']-d['character_count'])"
