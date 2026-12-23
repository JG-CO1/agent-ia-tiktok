#!/usr/bin/env python3
"""Allonge des silences sans refaire la voix : python3 tools/pause.py ep002 ans=0.25 tours=0.2 (silence ajouté APRÈS le segment)"""
import sys,json,numpy as np,soundfile as sf
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];aj={a.split('=')[0]:float(a.split('=')[1]) for a in sys.argv[2:]};p=R/f'episodes/{ep}/voix.json';V=json.load(open(p));x,sr=sf.read(R/f'public/{ep}/voix.wav',dtype='float32');out=[];av=0;dec=0.0
for k,g in enumerate(V['segments']):
    fin=g['f'];suite=V['segments'][k+1]['d'] if k+1<len(V['segments']) else V['duree'];q=aj.get(g['id'],0);i=int((fin+suite)/2*sr) if suite>fin else int(fin*sr);out.append(x[av:i]);av=i
    for m in g['mots']: m['d']=round(m['d']+dec,3);m['f']=round(m['f']+dec,3)
    g['d']=round(g['d']+dec,3);g['f']=round(g['f']+dec,3)
    if q: out.append(np.zeros(int(q*sr),np.float32));dec+=q
out.append(x[av:]);y=np.concatenate(out);sf.write(R/f'public/{ep}/voix.wav',y,sr);V['duree']=round(len(y)/sr,3);json.dump(V,open(p,'w'),ensure_ascii=False,indent=1);print('durée',V['duree'])
