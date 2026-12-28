#!/usr/bin/env python3
"""Numéros d'images à regarder, une par plan : python3 tools/plans.py ep009 0.8   (0.2 = début du plan, 0.8 = fin). À passer à images.mjs."""
import json,re,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];k=float(sys.argv[2]) if len(sys.argv)>2 else 0.8
v=json.load(open(R/f'episodes/{ep}/voix.json'));S={s['id']:s for s in v['segments']}
def mot(i,w): return next(m['d'] for m in S[i]['mots'] if m['m'].lower().startswith(w.lower()))
T=[eval(a,{'mot':mot,'deb':lambda i:S[i]['d'],'fin':lambda i:S[i]['f']}) for a in re.findall(r'\[((?:0|(?:deb|fin)\("\w+"\)[-+\d.]*|mot\("\w+","[^"]+"\)[-+\d.]*)),p\w+',open(R/f'src/{ep}/index.tsx').read())]+[v['duree']-0.5]
print(' '.join(str(round((a+(b-a)*k)*30)) for a,b in zip(T,T[1:])))
