#!/usr/bin/env python3
"""Écrit src/<id>/index.tsx à partir d'une liste courte : python3 tools/montage.py ep015 "avion:A bouche:B guerre:C guerre@qui:C2 …" ["commentaire"]
`segment:Plan` = début du segment, `segment@mot:Plan` = au mot. Réglages facultatifs : `segment:Plan:1.35:-0.4` (recul, inclinaison)."""
import sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];n=ep[-3:];large=ep.startswith('liens');L=[];N=[]
for k,q in enumerate(sys.argv[2].split()):
    a,p,*x=q.split(':');s,_,w=a.partition('@');rec=x[0] if x else '1.25';inc=x[1] if len(x)>1 else '-0.6';N.append('p'+p)
    t='0' if k==0 else f'mot("{s}","{w}")-0.08' if w else f'deb("{s}")-0.05';L.append(f'[{t},p{p},"{s}"'+('' if large else f',{rec},{inc}')+']')
(R/f'src/{ep}').mkdir(exist_ok=True);F,D=(f'Liens{n}',f'DL{int(n)}') if large else (f'Film{n}',f'D{n}')
(R/f'src/{ep}/index.tsx').write_text(f'''import voix from "../../episodes/{ep}/voix.json";
import {{film}} from "../lib/film";
import type {{Voix}} from "../lib/ecran";
import {{{",".join(N)}}} from "./actes";
/** {sys.argv[3] if len(sys.argv)>3 else ep} */
export const {{Film:{F},DUREE:{D}}}=film(voix as Voix,({{deb,mot}})=>[{",".join(L)}],{N[0]}{",undefined,true" if large else ""});
''');print(len(N),'plans')
