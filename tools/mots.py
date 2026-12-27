#!/usr/bin/env python3
"""Vérifie que chaque m("mot") des plans existe dans le script : python3 tools/mots.py ep003"""
import re,sys,json
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];S={}
for g in json.load(open(R/f'episodes/{ep}/script.json'))['segments']:
    o=[]
    for m in re.finditer(r"\[([^|\]]+)\|([^\]]+)\]|(\S+)",g['t']): o.append((m.group(1) or m.group(3)).lower())
    S[g['id']]=o
I=open(R/f'src/{ep}/index.tsx').read();P=dict(re.findall(r'(p[A-Z]\d?),"(\w+)"[,\]]',I));C=''.join(open(f).read() for f in (R/f'src/{ep}').glob('*.tsx'))
ko=0
if not P: sys.exit('AUCUN PLAN LU : motif à revoir')
for p,s in P.items():
    b=re.search(r'export const '+p+r'=(.*?)(?=\nexport const |\nconst |\n/\*\*|\Z)',C,re.S).group(1)
    for w in re.findall(r'\bm\("([^"]+)"\)',b):
        if not any(x.startswith(w.lower()) for x in S[s]): ko+=1;print('ABSENT',p,s,w,S[s])
print(len(P),'plans ;','ok' if not ko else f'{ko} à corriger')
