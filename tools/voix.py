#!/usr/bin/env python3
"""Voix off gratuite (Supertonic 3) + calage mot par mot. Usage : python3 tools/voix.py ep001"""
import sys,json,re,os,difflib,numpy as np,soundfile as sf,sherpa_onnx as s
from pathlib import Path
R=Path(__file__).resolve().parent.parent;M=Path(os.environ.get('GE_MODELES',R/'modeles'));ep=sys.argv[1]
S=json.load(open(R/f'episodes/{ep}/script.json'));d=str(M/'tts')+'/';a=str(M/'asr')+'/'
tts=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(d+'duration_predictor.int8.onnx',d+'text_encoder.int8.onnx',d+'vector_estimator.int8.onnx',d+'vocoder.int8.onnx',d+'tts.json',d+'unicode_indexer.bin',d+'voice.bin'),num_threads=2)))
asr=s.OfflineRecognizer.from_transducer(a+'encoder.int8.onnx',a+'decoder.int8.onnx',a+'joiner.int8.onnx',a+'tokens.txt',num_threads=2,model_type='nemo_transducer')
norm=lambda w:re.sub(r"[^a-z0-9àâçéèêëîïôûùü]","",w.lower().replace("’","'"))
def tokens(t):
    out=[]
    for m in re.finditer(r"\[([^|\]]+)\|([^\]]+)\]|(\S+)",t):
        if m.group(1): out.append((m.group(1),m.group(2).split()))
        elif norm(m.group(3)) or not out: out.append((m.group(3),[m.group(3)]))
        else: out[-1]=(out[-1][0]+' '+m.group(3),out[-1][1])
    return out
sr=tts.sample_rate;audio=[np.zeros(int(S['debut']*sr),np.float32)];pos=S['debut'];segs=[];alerte=[]
for g in S['segments']:
    tk=tokens(g['t']);dit=re.sub(r"\[[^|\]]+\|([^\]]+)\]",r"\1",g['t'])
    best=None
    for essai in range(3):
        c=s.GenerationConfig();c.sid=S['voix'];c.speed=g.get('vitesse',S['vitesse']);c.num_steps=16+essai*4;c.extra={"lang":"fr"}
        x=np.array(tts.generate(dit,c).samples,np.float32)
        e=np.abs(x)>0.012*np.abs(x).max()/0.5;i=np.argmax(e);j=len(e)-np.argmax(e[::-1]);x=x[max(0,i-int(.02*sr)):j+int(.06*sr)]
        st=asr.create_stream();st.accept_waveform(sr,np.concatenate([x,np.zeros(sr//2,np.float32)]));asr.decode_stream(st);r=st.result
        W=[]
        for t,ts in zip(r.tokens,r.timestamps):
            if t.startswith((' ','▁')) or not W: W.append([t.strip(' ▁'),ts])
            else: W[-1][0]+=t
        P=[w for _,ws in tk for w in ws];sim=difflib.SequenceMatcher(None,[norm(w) for w in P],[norm(w[0]) for w in W]);q=sim.ratio()
        if best is None or q>best[0]: best=(q,x,W,P,sim,r.text)
        if q>.85: break
    q,x,W,P,sim,txt=best;L=len(x)/sr
    if q<.7: alerte.append((g['id'],round(q,2),txt))
    T=[None]*len(P)
    for b in sim.get_matching_blocks():
        for k in range(b.size): T[b.a+k]=W[b.b+k][1]
    T[0]=0.0 if T[0] is None or T[0]>.4 else T[0];T.append(L);cw=[len(w)+1 for w in P]
    i=0
    while i<len(P):
        if T[i] is None:
            j=i
            while T[j] is None: j+=1
            a0=T[i-1];tot=sum(cw[i-1:j]);acc=0
            for k in range(i,j): acc+=cw[k-1];T[k]=a0+(T[j]-a0)*acc/tot
            i=j
        i+=1
    mots=[];n=0
    for disp,ws in tk:
        mots.append({"m":disp,"d":round(pos+T[n],3),"f":round(pos+T[n+len(ws)],3)});n+=len(ws)
    x=x/np.sqrt(np.mean(x[np.abs(x)>.01]**2))*.11
    segs.append({"id":g['id'],"d":round(pos,3),"f":round(pos+L,3),"mots":mots});gap=np.zeros(int(g['apres']*sr),np.float32);audio+=[x,gap];pos+=(len(x)+len(gap))/sr
audio.append(np.zeros(int(S['fin']*sr),np.float32));y=np.concatenate(audio);out=R/f'public/{ep}';out.mkdir(parents=True,exist_ok=True)
sf.write(out/'voix.wav',y,sr);json.dump({"duree":round(len(y)/sr,3),"segments":segs},open(R/f'episodes/{ep}/voix.json','w'),ensure_ascii=False,indent=1)
print('durée',round(len(y)/sr,1),'s');[print(f"{g['id']:10} {g['d']:6.2f} {g['f']:6.2f}") for g in segs];print('À RÉÉCOUTER :' if alerte else 'voix comprise mot pour mot',alerte or '')
