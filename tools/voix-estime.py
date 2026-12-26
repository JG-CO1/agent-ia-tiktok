#!/usr/bin/env python3
"""Minutage ESTIMÉ, sans fabriquer aucune voix : python3 tools/voix-estime.py ep006 …  (épisodes sans vraie voix seulement)
Écrit episodes/<id>/voix.json avec "estime":true, pour monter la 3D avant la voix. voix-importe.py le remplace ensuite par le vrai."""
import sys,json,re
from pathlib import Path
R=Path(__file__).resolve().parent.parent;V=22.0  # lettres par seconde hors pauses, mesuré sur ep001 à ep005
for ep in sys.argv[1:]:
    f=R/f'episodes/{ep}/voix.json'
    if (R/f'voix/{ep}.mp3').exists(): print(ep,'a déjà une vraie voix : ignoré');continue
    S=json.load(open(R/f'episodes/{ep}/script.json'));t=S['debut'];seg=[];n=0
    for g in S['segments']:
        M=[];d=t
        for m in re.finditer(r"\[([^|\]]+)\|([^\]]+)\]|(\S+)",g['t']):
            a,s=m.group(1) or m.group(3),m.group(2) or m.group(3)
            if not re.sub(r'\W','',s) and M: M[-1]['m']+=' '+a;continue
            n+=len(s)+1;L=(len(s)+1)/V+(0.28 if s[-1] in '.!?:' else 0.12 if s[-1]==',' else 0);M.append(dict(m=a,d=round(t,3),f=round(t+L,3)));t+=L
        t-=0.2;M[-1]['f']=round(t,3);seg.append(dict(id=g['id'],d=round(d,3),f=round(t,3),mots=M));t+=g['apres']
    D=t+S['fin'];json.dump(dict(duree=round(D,3),estime=True,segments=seg),open(f,'w'),ensure_ascii=False,indent=1);print(f"{ep} environ {D:.0f} s, {n} lettres, {len(seg)} segments")
