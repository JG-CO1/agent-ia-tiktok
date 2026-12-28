#!/usr/bin/env python3
"""Assemble une longue à partir des chapitres déjà rendus en large (tools/passage.sh v1 ep006-large …) : python3 tools/longue-assemble.py longue002 v1
Suit episodes/<id>/montage.json, pose le son de tools/longue.py. Pas besoin de rendre la longue d'un bloc."""
import json,subprocess,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;id,ver=sys.argv[1],sys.argv[2];O=R/f'sorties/{id}';O.mkdir(parents=True,exist_ok=True);M=json.load(open(R/f'episodes/{id}/montage.json'));E=[];F=[]
for k,s in enumerate(dict.fromkeys(m['src'] for m in M)):
    d=R/f'sorties/{s}-large/{ver}';c=sorted(d.glob('0*.mp4'));l=d/'tout.txt';l.write_text(''.join(f"file '{x.name}'\n" for x in c));E+=['-f','concat','-safe','0','-i',str(l)];F.append(s)
G='';n={s:sum(m['src']==s for m in M) for s in F};u={s:0 for s in F}
for k,s in enumerate(F): G+=f"[{k}:v]split={n[s]}"+''.join(f"[s{k}_{j}]" for j in range(n[s]))+';'
for i,m in enumerate(M):
    k=F.index(m['src']);j=u[m['src']];u[m['src']]+=1;G+=f"[s{k}_{j}]trim=start_frame={m['de']}:end_frame={m['de']+m['n']},setpts=PTS-STARTPTS[v{i}];"
G+=''.join(f'[v{i}]' for i in range(len(M)))+f"concat=n={len(M)}:v=1:a=0,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p[v]"
subprocess.run(['ffmpeg','-y','-v','error',*E,'-i',str(R/f'public/{id}/son.wav'),'-filter_complex',G,'-map','[v]','-map',f'{len(F)}:a','-af','alimiter=limit=0.74:level=false','-c:v','libx264','-preset','fast','-b:v','6600k','-maxrate','12M','-bufsize','20M','-r','30','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',str(O/'video.mp4')],check=True);print('FINI',O/'video.mp4')
