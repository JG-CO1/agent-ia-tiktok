#!/usr/bin/env python3
"""Musique et bruitages originaux (100 % synthèse) + mixage. python3 tools/son.py ep001"""
import sys,json,subprocess,numpy as np,soundfile as sf
from pathlib import Path
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
R=Path(__file__).resolve().parent.parent;ep=sys.argv[1];sr=44100
V=json.load(open(R/f'episodes/{ep}/voix.json'));P=json.load(open(R/f'episodes/{ep}/son.json'));D=V['duree'];N=int(D*sr);rg=np.random.default_rng(P.get('graine',7))
seg={s['id']:s for s in V['segments']}
def T(e):
    """'hook' début, 'hook$' fin, 'hook:mot' mot, avec +0.2 / -0.1 en option"""
    import re;m=re.match(r"^([\w]+)(\$|:[^+\-]+)?([+\-][\d.]+)?$",str(e))
    if isinstance(e,(int,float)): return float(e)
    if m.group(1)=='FIN': b=D
    else:
        s=seg[m.group(1)];q=m.group(2);b=s['d'] if not q else s['f'] if q=='$' else next(w['d'] for w in s['mots'] if w['m'].lower().startswith(q[1:].lower()))
    return b+float(m.group(3) or 0)
t_=lambda d:np.arange(int(d*sr))/sr
env=lambda d,a=.004,k=6:np.minimum(1,t_(d)/a)*np.exp(-k*t_(d))
def bande(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def bas(x,f): return sosfilt(butter(2,f,'low',fs=sr,output='sos'),x)
midi=lambda n:440*2**((n-69)/12)
def pluck(n,d=.5,v=1):
    t=t_(d);f=midi(n);return v*env(d,.003,7)*(np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-9*t)+.22*np.sin(8*np.pi*f*t)*np.exp(-22*t))
def basse(n,d): t=t_(d);f=midi(n);return bas(np.tanh(2.2*np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)),900)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.04)
def nappe(ns,d): t=t_(d);return sum(np.sin(2*np.pi*midi(n)*t*(1+q))+.4*np.sin(4*np.pi*midi(n)*t*(1+q)) for n in ns for q in(-.0025,.0025))/len(ns)/2.8*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.2)
def kick(): t=t_(.32);return np.sin(2*np.pi*(48*t+95*(1-np.exp(-28*t))/28))*np.exp(-11*t)*1.1
def clap(): t=t_(.22);x=bande(rg.standard_normal(len(t)),900,5200);return x*(np.exp(-26*t)+.7*np.exp(-60*np.abs(t-.014)))*.55
def hat(o=0): d=.05+.16*o;t=t_(d);return bande(rg.standard_normal(len(t)),7000,16000)*np.exp(-(70-52*o)*t)*.3
# ---------- bruitages
def whoosh(d=.45,v=1): t=t_(d);x=rg.standard_normal(len(t));e=np.sin(np.pi*np.clip(t/d,0,1))**2;y=np.zeros_like(x);B=8;L=len(t)//B
def _w(d,lo,hi):
    t=t_(d);x=rg.standard_normal(len(t));f=lo*(hi/lo)**(np.sin(np.pi*t/d));y=np.zeros_like(x);z1=z2=0.
    g=np.minimum(.99,2*np.sin(np.pi*f/sr))
    for i in range(len(x)): z1+=g[i]*(x[i]-z1-.55*z2);z2+=g[i]*z1;y[i]=z1
    return y*np.sin(np.pi*t/d)**2
def whoosh(d=.45,v=1): return _w(d,300,3200)*.9*v
def impact(v=1): t=t_(1.3);return v*(1.1*np.sin(2*np.pi*(34*t+70*(1-np.exp(-14*t))/14))*np.exp(-3.6*t)+bas(rg.standard_normal(len(t)),1400)*np.exp(-13*t)*.9)
def popp(v=1,f=520): t=t_(.12);return v*np.sin(2*np.pi*(f*t+f*3.2*t*t))*np.exp(-26*t)*.8
def ding(v=1,n=84): return v*sum(pluck(n+k,.9,g) for k,g in((0,.6),(7,.35),(12,.3)))*.7
def montee(d=1,v=1): t=t_(d);f=110*(2**(3*(t/d)**1.4));p=2*np.pi*np.cumsum(f)/sr;return v*(.5*np.sin(p)+.28*np.sign(np.sin(p*.5))*.4+.35*bande(rg.standard_normal(len(t)),500,6000)*(t/d))*(t/d)**1.3*.8
def descente(d=1,v=1): t=t_(d);f=700*2**(-2.6*t/d);p=2*np.pi*np.cumsum(f)/sr;return v*(np.sin(p)+.3*np.sin(2*p))*.45*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.12)
def grondement(d=1.5,v=1): t=t_(d);return v*bas(rg.standard_normal(len(t)),120)*3.2*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.12)
def debris(d=1.2,v=1):
    y=np.zeros(int((d+.3)*sr))
    for _ in range(int(d*16)): b=popp(rg.uniform(.15,.5),rg.uniform(110,320));i=int(rg.uniform(0,d)*sr);y[i:i+len(b)]+=b*np.exp(-1.5*i/sr)
    return v*y
def tic(v=1): t=t_(.03);return v*bande(rg.standard_normal(len(t)),2500,7000)*np.exp(-160*t)*.8
def bulles(d=1.6,v=1):
    y=np.zeros(int((d+.3)*sr))
    for _ in range(int(d*13)): b=popp(rg.uniform(.15,.4),rg.uniform(380,900));i=int(rg.uniform(0,d)*sr);y[i:i+len(b)]+=b
    return v*y
def defile(d=1,v=1):
    y=np.zeros(int((d+.1)*sr));n=int(d*22)
    for k in range(n): b=tic(.5+.5*k/n);i=int(d*k/n*sr);y[i:i+len(b)]+=b
    return v*y
S=dict(whoosh=whoosh,impact=impact,pop=popp,ding=ding,montee=montee,descente=descente,grondement=grondement,debris=debris,tic=tic,bulles=bulles,defile=defile)
def pose(b,x,t):
    i=int(t*sr);
    if i<0: x=x[-i:];i=0
    x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x
fx=np.zeros(N)
for e in P['bruitages']:
    a=dict(e);n=a.pop('s');t=T(a.pop('t'));pose(fx,S[n](**a),t-(a.get('d',0) if n=='montee' else 0))
# ---------- musique : couches qui s'ajoutent, silence avant les grands moments
bpm=P['bpm'];b=60/bpm;mel=np.zeros(N);bat=np.zeros(N);G=P['accords'];zones=[(T(z['de']),T(z['a']),z) for z in P['zones']]
def zone(t):
    for a,c,z in zones:
        if a<=t<c: return z
    return {}
n4=int(D/b)+1
for i in range(n4*4):
    t=i*b/4;z=zone(t)
    if not z: continue
    acc=G[(i//16)%len(G)];pas=i%16;c=z.get('couches','');tr=z.get('ton',0)
    if 'm' in c and pas in P['motif']: k=P['motif'].index(pas);pose(mel,pluck(acc[k%len(acc)]+12+tr+(12 if k%5==4 else 0),.42,.30),t)
    if 'n' in c and pas==0: pose(mel,nappe([x+tr for x in acc],min(b*4,T(z['a'])-t+.05 if T(z['a'])-t<b*4 else b*4))*.26,t)
    if 'b' in c and pas in (0,3,6,8,11,14): pose(mel,basse(acc[0]-24+tr+(12 if pas in(6,14) else 0),b*.42)*.34,t)
    if 'k' in c and pas in (0,4,8,12): pose(bat,kick()*.62,t)
    if 'c' in c and pas in (4,12): pose(bat,clap()*.5,t)
    if 'h' in c and pas%2==0: pose(bat,hat(1 if pas%8==6 else 0)*(.8 if pas%4 else .5),t)
for a,c,z in zones:  # coupe nette en fin de zone
    j=int(c*sr);k=int(.03*sr)
    if j<N and z.get('coupe'): mel[j-k:j]*=np.linspace(1,0,k);mel[j:j+int(z['coupe']*sr)]*=0;bat[j:j+int(z['coupe']*sr)]*=0
t=t_(1.1);ir=rg.standard_normal(len(t))*np.exp(-5.5*t);ir=bande(ir,300,6500);ir/=np.sqrt((ir**2).sum())
mel=mel+.22*fftconvolve(mel,ir)[:N];fx=fx+.16*fftconvolve(fx,ir)[:N]
voix,s0=sf.read(R/f'public/{ep}/voix.wav');assert s0==sr;voix=np.pad(voix,(0,max(0,N-len(voix))))[:N]
voix=sosfilt(butter(2,75,'high',fs=sr,output='sos'),voix);voix=voix+.35*bande(voix,2400,6000)
e=np.sqrt(np.convolve(voix**2,np.ones(1764)/1764,'same'));g=np.clip(e/.05,0,1);g=lfilter([1/6000],[1,-(1-1/6000)],g);duck=1-.52*np.clip(g*1.3,0,1)
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>1e-4]**2)+1e-12)
rv=rms(voix[e>.03]);mus=(mel+bat);mus*=rv*.42/rms(mus)*P.get('musique',1);fx*=rv*.9/np.percentile(np.abs(fx[np.abs(fx)>1e-3]),97)*.8*P.get('effets',1)
m=voix+mus*duck+fx*(1-.25*(1-duck)/.52);w=int(.012*sr);st=np.stack([m+.10*np.roll(mel,w)*duck*rms(mus)/max(rms(mel),1e-6),m-.10*np.roll(mel,w)*duck*rms(mus)/max(rms(mel),1e-6)],1)
st=np.tanh(st/np.abs(st).max()*1.25)*.8;tmp=R/f'public/{ep}/brut.wav';sf.write(tmp,st,sr)
q=lambda a:subprocess.run(a,capture_output=True,text=True)
r=q(['ffmpeg','-hide_banner','-i',str(tmp),'-af','loudnorm=I=-14:TP=-2.2:LRA=9:print_format=json','-f','null','-']).stderr;j=json.loads(r[r.rindex('{'):])
q(['ffmpeg','-y','-hide_banner','-i',str(tmp),'-af',f"loudnorm=I=-14:TP=-2.2:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar','48000',str(R/f'public/{ep}/son.wav')]);tmp.unlink()
print('son prêt',round(D,1),'s ; écart voix/musique sous la voix :',round(20*np.log10(rv/(rms((mus*duck)[e>.03]))),1),'dB')
