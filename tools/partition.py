#!/usr/bin/env python3
"""Écrit episodes/<id>/son.json depuis une partition courte (episodes/<id>/partition.txt) : python3 tools/partition.py ep015
Ligne 1 : bpm graine note_grave(midi) degrés des 4 accords, ex. « 132 15 45 0,-4,3,-2 ». Puis « Z début couches [ton] [coupe] » (la zone finit au début de la suivante, « - » = silence) et « nom instant [v=] [d=] [f=] [n=] »."""
import json,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent/'episodes'/sys.argv[1];L=[l.split() for l in (R/'partition.txt').read_text().splitlines() if l.strip() and l[0]!='#']
bpm,gr,base=map(int,L[0][:3]);A=[[base+int(q)+k for k in ((0,7,12,15) if i%4==0 else (0,7,12,16))] for i,q in enumerate(L[0][3].split(','))]
num=lambda x:float(x) if x.replace('.','',1).isdigit() else x
Z=[l for l in L[1:] if l[0]=='Z'];z=[]
for i,l in enumerate(Z):
    if l[2]=='-': continue
    e=dict(de=num(l[1]),a=num(Z[i+1][1]) if i+1<len(Z) else 'FIN-0.02',couches=l[2])
    if len(l)>3 and l[3]!='0': e['ton']=int(l[3])
    if len(l)>4: e['coupe']=float(l[4])
    z.append(e)
b=[dict(s=l[0],t=num(l[1]),**{q.split('=')[0]:(int if q[0]=='n' else float)(q.split('=')[1]) for q in l[2:]}) for l in L[1:] if l[0]!='Z']
json.dump(dict(bpm=bpm,graine=gr,effets=1.12,musique=1.05,accords=A,motif=[0,3,6,8,11,14],cloche=dict(pas=[0,2,3,6,8,10,11,14],notes=[[a[2]+q for q in (7,15,12,19,15,12,7,24)] for a in A]),zones=z,bruitages=b),open(R/'son.json','w'),ensure_ascii=False,indent=0);print(sys.argv[1],len(z),'zones',len(b),'bruitages')
