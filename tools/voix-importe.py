#!/usr/bin/env python3
"""Range une voix ElevenLabs dans le studio : voix/<id>.mp3 + .json -> public/<id>/voix.wav + episodes/<id>/voix.json. Usage : python3 tools/voix-importe.py ep001 [gap=0.1]"""
import sys,json,re,difflib,subprocess,numpy as np,soundfile as sf
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];plus=float(sys.argv[2].split('=')[1]) if len(sys.argv)>2 else 0.0
S=json.load(open(R/f'episodes/{ep}/script.json'));J=json.load(open(R/f'voix/{ep}.json'));T=J['texte'];A=J['alignement'];C=''.join(A['characters'])
w=R/f'sorties/{ep}/eleven.wav';w.parent.mkdir(parents=True,exist_ok=True);subprocess.run(['ffmpeg','-y','-v','error','-i',str(R/f'voix/{ep}.mp3'),'-ac','1','-ar','44100',str(w)],check=True);x,sr=sf.read(w,dtype='float32')
# lettre du texte -> temps
d0=[None]*len(T);d1=[None]*len(T)
if len(A['characters'])==len(C) and C==T:
    d0=list(A['character_start_times_seconds']);d1=list(A['character_end_times_seconds'])
else:
    print('minutage recalé (texte renvoyé différent)');idx=[k for k,c in enumerate(A['characters']) for _ in c]
    for b in difflib.SequenceMatcher(None,T,C,autojunk=False).get_matching_blocks():
        for k in range(b.size): d0[b.a+k]=A['character_start_times_seconds'][idx[b.b+k]];d1[b.a+k]=A['character_end_times_seconds'][idx[b.b+k]]
def deb(i,j): return next(d0[k] for k in range(i,j) if d0[k] is not None and T[k].isalnum())
def fin(i,j): return next(d1[k] for k in range(j-1,i-1,-1) if d1[k] is not None and T[k].isalnum())
norm=lambda q:re.sub(r"\W","",q)
def tokens(t):
    out=[];n=0
    for m in re.finditer(r"\[([^|\]]+)\|([^\]]+)\]|(\S+)",t):
        s=m.group(2) or m.group(3)
        if m.group(1) or norm(s) or not out: out.append([m.group(1) or m.group(3),s])
        else: out[-1][0]+=' '+s;out[-1][1]+=' '+s
    return out
e=np.abs(x);e=np.convolve(e,np.ones(441)/441,'same');seuil=0.02*np.percentile(e,97)
pos=0;G=[]
for g in S['segments']:
    dit=re.sub(r"\[[^|\]]+\|([^\]]+)\]",r"\1",g['t']);i=T.index(dit,pos);j=i+len(dit);pos=j;q=i;M=[]
    for aff,s in tokens(g['t']):
        k=T.index(s.split()[0],q);l=k
        for z in s.split(): l=T.index(z,l)+len(z)
        M.append([aff,deb(k,l),fin(k,l)]);q=l
    G.append([g,M])
out=[np.zeros(int(S['debut']*sr),np.float32)];t=S['debut'];seg=[]
for n,(g,M) in enumerate(G):
    a=M[0][1];b=M[-1][2];pa=G[n-1][1][-1][2] if n else 0;nb=G[n+1][1][0][1] if n+1<len(G) else len(x)/sr
    i=int(a*sr);lim=int((pa+a)/2*sr)
    while i>lim and e[i]>seuil: i-=220
    j=int(b*sr);lim=min(len(x)-1,int((b+nb)/2*sr))
    while j<lim and e[min(j,len(e)-1)]>seuil: j+=220
    i=max(0,i-int(.015*sr));j=min(len(x),j+int(.04*sr));y=x[i:j].copy();f=int(.008*sr);y[:f]*=np.linspace(0,1,f);y[-f*2:]*=np.linspace(1,0,f*2)
    o=t-i/sr;L=(j-i)/sr;mm=[]
    for k,(aff,u,v) in enumerate(M): mm.append(dict(m=aff,d=round(max(t,u+o),3),f=round((M[k+1][1]+o) if k+1<len(M) else t+L,3)))
    seg.append(dict(id=g['id'],d=round(t,3),f=round(t+L,3),mots=mm));gap=np.zeros(int((g['apres']+plus)*sr),np.float32);out+=[y,gap];t+=(len(y)+len(gap))/sr
out.append(np.zeros(int(S['fin']*sr),np.float32));y=np.concatenate(out);y=y/np.sqrt(np.mean(y[np.abs(y)>.01]**2))*.11;p=R/f'public/{ep}';p.mkdir(parents=True,exist_ok=True);sf.write(p/'voix.wav',np.clip(y,-.99,.99),sr)
json.dump(dict(duree=round(len(y)/sr,3),segments=seg),open(R/f'episodes/{ep}/voix.json','w'),ensure_ascii=False,indent=1);print('durée',round(len(y)/sr,1),'s');[print(f"{g['id']:10} {g['d']:6.2f} {g['f']:6.2f}") for g in seg]
