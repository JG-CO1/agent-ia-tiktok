#!/usr/bin/env python3
"""Contrôle final : format, durée, volume, images noires/figées, voix comprise sous la musique. python3 tools/controle.py ep001"""
import sys,json,subprocess,re,os,difflib,numpy as np
from pathlib import Path
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];LONG=ep.startswith('longue');f=str(R/f'sorties/{ep}/video.mp4');son_seul='--son' in sys.argv
if son_seul: f=str(R/f'public/{ep}/son.wav')
q=lambda *a:subprocess.run(a,capture_output=True,text=True);ok=True
def dit(n,b,v): global ok;ok&=bool(b);print(('OK  ' if b else 'KO  ')+n+' : '+str(v))
if not son_seul:
    j=json.loads(q('ffprobe','-v','error','-show_streams','-show_format','-of','json',f).stdout);v=next(s for s in j['streams'] if s['codec_type']=='video');d=float(j['format']['duration'])
    dit('format',(v['width'],v['height'],v['codec_name'],v['pix_fmt'],v['r_frame_rate'])==((1920,1080) if LONG else (1080,1920))+('h264','yuv420p','30/1'),(v['width'],v['height'],v['codec_name'],v['pix_fmt'],v['r_frame_rate']));dit('durée 5 à 10 min' if LONG else 'durée 62 à 90 s',300<=d<=600 if LONG else 62<=d<=90,round(d,1));dit('taille',int(j['format']['size'])<(1.2e9 if LONG else 280e6),f"{int(j['format']['size'])/1e6:.0f} Mo")
    e=q('ffmpeg','-hide_banner','-i',f,'-vf','scale=270:-1,blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0005:d=1.2','-an','-f','null','-').stderr;dit('aucune image noire','black_start' not in e,re.findall(r'black_start:[\d.]+',e));dit('aucune image figée','freeze_start' not in e,re.findall(r'freeze_start: [\d.]+',e))
e=q('ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-').stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]);P=float(re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1]);dit('volume vers -14 LUFS',abs(I+14)<1,I);dit('crête < -0.9 dB',P<=-.9,P)
import sherpa_onnx as s;a=str(Path(os.environ.get('GE_MODELES',R/'modeles'))/'asr')+'/'
asr=s.OfflineRecognizer.from_transducer(a+'encoder.int8.onnx',a+'decoder.int8.onnx',a+'joiner.int8.onnx',a+'tokens.txt',num_threads=2,model_type='nemo_transducer')
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32);n=lambda t:re.sub(r"[^a-zàâçéèêëîïôûùü0-9 ]"," ",t.lower()).split();V=json.load(open(R/f'episodes/{ep}/voix.json'));t=[];
for g in V['segments']:
    st=asr.create_stream();st.accept_waveform(16000,np.concatenate([x[max(0,int((g['d']-.1)*16000)):int((g['f']+.15)*16000)],np.zeros(8000,np.float32)]));asr.decode_stream(st);t.append(st.result.text)
A=n(' '.join(m['m'] for g in V['segments'] for m in g['mots']));B=n(' '.join(t));r=difflib.SequenceMatcher(None,A,B).ratio();dit('voix comprise avec la musique',r>.8,round(r,2));print('entendu :',' '.join(t))
print('TOUT EST BON' if ok else 'À CORRIGER');sys.exit(0 if ok else 1)
