#!/usr/bin/env python3
"""Demande une voix ElevenLabs : python3 tools/voix-demande.py ep001 leo [ep002 adina …], commit + push, attend l'audio (voix/<id>.mp3 + .json). 1 crédit par lettre : ne pas relancer pour rien."""
import sys,json,re,subprocess,time
from pathlib import Path
R=Path(__file__).resolve().parent.parent;V={"leo":"jsScnYkNNda9Q1NES5nn","adina":"FvmvwvObRqIHojkEGh5N"}
REG={"leo":dict(stability=0.36,similarity_boost=0.8,style=0.45,speed=1.12),"adina":dict(stability=0.36,similarity_boost=0.8,style=0.45,speed=1.12)}
a=sys.argv[1:];D=[]
for ep,v in zip(a[::2],a[1::2]):
    S=json.load(open(R/f'episodes/{ep}/script.json'));t='\n\n'.join(re.sub(r"\[[^|\]]+\|([^\]]+)\]",r"\1",g['t']) for g in S['segments']);D.append(dict(id=ep,voix_id=V[v],texte=t,reglages={**REG[v],**S.get('reglages',{})}));print(ep,v,len(t),'crédits')
sh=lambda c:subprocess.run(c,shell=True,cwd=R,check=True,capture_output=True,text=True).stdout
json.dump(dict(n=int(time.time()),voix=D),open(R/'voix/demande.json','w'),ensure_ascii=False,indent=1)
sh('git add -A && git commit -qm "Demande de voix" && git push -q origin gros-ecart');h=sh('git rev-parse HEAD').strip()
for _ in range(45):
    time.sleep(6);sh('git pull -q --rebase origin gros-ecart')
    if sh('git log -1 --format=%s').strip()=='Voix générées' and sh('git rev-parse HEAD').strip()!=h: break
for d in D: p=R/f"voix/{d['id']}";print(d['id'],'ok' if p.with_suffix('.mp3').exists() else open(f'{p}.erreur.txt').read())
