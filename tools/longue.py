#!/usr/bin/env python3
"""Assemble une vidéo longue 16:9 à partir de passages (liens) et d'épisodes : python3 tools/longue.py longue001
Lit episodes/<id>/plan.json : {"morceaux":[["liens001","0","r1-0.12"],["ep003"],…]} ; écrit montage.json, voix.json et public/<id>/son.wav."""
import sys,json,re,math,numpy as np,soundfile as sf
from pathlib import Path
R=Path(__file__).resolve().parent.parent;id=sys.argv[1];P=json.load(open(R/f'episodes/{id}/plan.json'));sr=48000;F=30
V={};son=[];seg=[];M=[];t=0
def T(v,e):
    if e=='FIN': return v['duree']
    m=re.match(r'^(\w+?)([+\-]\d*\.?\d+)?$',str(e))
    if re.match(r'^[\d.]+$',str(e)): return float(e)
    return next(s['d'] for s in v['segments'] if s['id']==m.group(1))+float(m.group(2) or 0)
for k,q in enumerate(P['morceaux']):
    ep=q[0];v=V.setdefault(ep,json.load(open(R/f'episodes/{ep}/voix.json')));c=lambda e:math.ceil(T(v,e)*F-1e-3);a=c(q[1]) if len(q)>1 else 0;b=(round(v['duree']*F) if q[2]=='FIN' else c(q[2])) if len(q)>2 else round(v['duree']*F)
    x,s0=sf.read(R/f'public/{ep}/son.wav',dtype='float32',always_2d=True);assert s0==sr,s0
    y=x[int(a/F*sr):int(b/F*sr)].copy();n=int((b-a)/F*sr);y=np.pad(y,((0,max(0,n-len(y))),(0,0)))[:n];f=int(.006*sr)
    if a or k: y[:f]*=np.linspace(0,1,f)[:,None]
    y[-2*f:]*=np.linspace(1,0,2*f)[:,None];son.append(y)
    M.append(dict(src=ep,de=a,n=b-a,a=t,etage=q[3] if len(q)>3 else P.get('etages',{}).get(ep,0)))
    for s in v['segments']:
        if s['d']>=a/F-.01 and s['f']<=b/F+.3:
            o=t/F-a/F;seg.append(dict(id=f"{ep}_{s['id']}",d=round(s['d']+o,3),f=round(s['f']+o,3),mots=[dict(m=w['m'],d=round(w['d']+o,3),f=round(w['f']+o,3)) for w in s['mots']]))
    t+=b-a
(R/f'public/{id}').mkdir(exist_ok=True,parents=True);z=np.concatenate(son);sf.write(R/f'public/{id}/son.wav',z,sr)
json.dump(M,open(R/f'episodes/{id}/montage.json','w'),indent=1);json.dump(dict(duree=round(t/F,3),segments=seg),open(R/f'episodes/{id}/voix.json','w'),ensure_ascii=False,indent=1)
for m in M: print(f"{int(m['a']/F//60)}:{m['a']/F%60:04.1f}  {m['src']}  {m['n']/F:.1f} s")
print('durée',f"{int(t/F//60)} min {t/F%60:.0f} s",'segments',len(seg))
