"""
Mixage final de la vidéo longue (lot 13) : voix (déjà normalisée) + musique « Numbers » (musique.wav) + bruitages des lieux (sons.json), 100 % local.
  python3 scripts/longue/mixage.py [id]  → histoires/sorties/<id>/mixage.wav (stéréo 44,1 kHz) + mixage.m4a (AAC 192 kb/s)
- sons.json : liste de {src,t,volume,duree?,boucle?,enveloppe?} en secondes globales (écrite par scripts/longue/sons.ts).
- la musique est baissée de 3 dB quand la voix parle (lissage 0,35 s), et davantage là où la voix est douce : toujours au moins MARGE dB sous elle
  (musique à 0,40 depuis le 26/12/2026, voix toujours bien compréhensible) ; les bruitages de 3 dB,
  et davantage sur les mots qu'ils couvriraient (MARGE_S) ; la voix n'est jamais touchée.
- normalisation finale (loudnorm, −16 LUFS, crête −3,5 dBTP) appliquée à l'ensemble : l'équilibre voix/musique/bruitages est conservé.
  Consigne permanente du 26/12/2026 : aucune crête au-dessus de −3 dBFS dans la vidéo livrée ; la marge couvre l'encodeur AAC.
"""
import os
import re, json, subprocess, sys, wave
from pathlib import Path
import numpy as np


def fftconvolve(a, b, mode="same"):
    """Convolution par FFT (numpy seul) ; mode « same » comme np.convolve."""
    n = len(a) + len(b) - 1
    m = 1 << (n - 1).bit_length()
    r = np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(b, m), m)[:n]
    d = (len(b) - 1) // 2
    return r[d:d + len(a)].astype(np.float32)

SR = 44100
id_ = sys.argv[1] if len(sys.argv) > 1 else "longue-dimanche"
D = Path("histoires/sorties") / id_
M = json.load(open(D / "minutage.json"))
# PLAGE=a,b (secondes du film) : ne mixer qu'un extrait (essai d'un combat) ; sorties mixage-extrait.wav / .m4a
PLAGE = [float(x) for x in os.environ["PLAGE"].split(",")] if os.environ.get("PLAGE") else None
NOM = "mixage-extrait" if PLAGE else "mixage"
FIN = PLAGE[1] - PLAGE[0] - 0.5 if PLAGE else M["duree"]
N = int((FIN + 0.5) * SR)

def lire(chemin, mono=True):
    if str(chemin).endswith(".wav"):  # nos bruitages sont déjà en mono 16 bits à 44,1 kHz : lecture directe (des centaines de lancements de ffmpeg en moins), même résultat
        try:
            with wave.open(str(chemin), "rb") as w:
                if (w.getnchannels(), w.getsampwidth(), w.getframerate()) == (1, 2, SR):
                    return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
        except (wave.Error, EOFError):
            pass
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(chemin), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32).copy()

def cale(x, n=N):
    if PLAGE: x = x[int(PLAGE[0] * SR):]
    out = np.zeros(n, np.float32)
    out[: min(n, len(x))] = x[:n]
    return out

voix = cale(lire(D / "voix.mp3"))
musique = cale(lire(D / "musique.wav"))

# activité de la voix (enveloppe lissée) → ducking
bloc = int(0.02 * SR)
e = np.sqrt(np.maximum(fftconvolve(voix ** 2, np.ones(bloc) / bloc), 0))
act = np.clip((e - 0.01) / 0.03, 0, 1)
k = int(0.35 * SR)
act = fftconvolve(act, np.hanning(k) / np.hanning(k).sum())
MARGE = 9.0  # dB entre la voix et la musique, mesurés sur 1,2 s glissantes de parole
h = int(0.02 * SR); f_ = N // h  # une mesure tous les 20 ms : largement assez, et rapide
par = lambda x: x[:f_ * h].reshape(f_, h).mean(1)
liss = lambda x, s: np.maximum(fftconvolve(x, np.hanning(int(s / 0.02)) / np.hanning(int(s / 0.02)).sum()), 0)
ac = par(act); pv = liss(par(voix ** 2) * ac, 1.2) / np.maximum(liss(ac, 1.2), 1e-3); pm = liss(par(musique ** 2) * ac, 1.2) / np.maximum(liss(ac, 1.2), 1e-3)
manque = np.clip(MARGE - 10 * np.log10((pv + 1e-9) / (pm + 1e-9)), 3.0, 16.0)  # baisse nécessaire (dB) : 3 au moins, 16 au plus
manque = np.where(liss(ac, 1.2) > 0.02, manque, 3.0)
baisse = np.interp(np.arange(N), (np.arange(f_) + 0.5) * h, liss(manque, 0.6))
duck_m = 10 ** (-baisse * act / 20)
duck_s = 10 ** (-3.0 * act / 20)

# bruitages
bus = np.zeros(N, np.float32)
sons = json.load(open(D / "sons.json")) if (D / "sons.json").exists() else []
if PLAGE:  # les sons déjà commencés avant l'extrait (ambiances) sont pris en route
    rogne = []
    for s in sons:
        t = s["t"] - PLAGE[0]
        if t < 0:
            if s.get("enveloppe") is None and not s.get("boucle"): continue
            if (s.get("duree") or 0) + t <= 0.1: continue
            s = {**s, "duree": s["duree"] + t, "enveloppe": [[x + t, y] for x, y in s.get("enveloppe") or [[0, 1]]], "boucle": s.get("boucle")}; t = 0
        rogne.append({**s, "t": t})
    sons = rogne
manquants = []
cache = {}
for s in sons:
    p = Path("video/public") / s["src"]
    if not p.exists():
        manquants.append(s["src"]); continue
    if s["src"] not in cache:
        cache[s["src"]] = lire(p)
    a = cache[s["src"]]
    t0 = int(max(0, s["t"]) * SR)
    if t0 >= N or len(a) == 0:
        continue
    dur = s.get("duree")
    n = int(dur * SR) if dur else len(a)
    n = min(n, N - t0)
    if s.get("boucle") and n > len(a):
        a = np.tile(a, int(np.ceil(n / len(a))))
    seg = a[:n].copy()
    env = s.get("enveloppe")
    if env:
        xs = [p_[0] * SR for p_ in env]; ys = [p_[1] for p_ in env]
        seg *= np.interp(np.arange(len(seg)), xs, ys).astype(np.float32)
    else:  # fondu de 15 ms pour éviter les clics
        f = min(len(seg) // 2, int(0.015 * SR))
        if f > 0:
            seg[:f] *= np.linspace(0, 1, f, dtype=np.float32); seg[-f:] *= np.linspace(1, 0, f, dtype=np.float32)
    bus[t0:t0 + len(seg)] += seg * float(s.get("volume", 1.0))
if manquants:
    print("sons introuvables :", sorted(set(manquants)))

# un bruitage fort sur un mot s'efface juste assez : dans la bande de la parole, il reste à MARGE_S dB sous la voix (10 dB de baisse en plus au maximum)
MARGE_S = 5.0
def bande(x):
    r_ = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "highpass=250,highpass=250,lowpass=4500,lowpass=4500", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r_, np.float32)
qv, qb = liss(par(bande(voix) ** 2), 0.2), liss(par(bande(bus * duck_s) ** 2), 0.2)
trop = np.where(qv > 2.5e-4, np.clip(MARGE_S - 10 * np.log10((qv + 1e-9) / (qb + 1e-9)), 0, 10), 0)
trop = np.array([trop[max(0, i - 4):i + 5].max() for i in range(len(trop))])  # tenu 80 ms de chaque côté, puis adouci : pas de pompage audible
duck_s = duck_s * 10 ** (-np.interp(np.arange(N), (np.arange(f_) + 0.5) * h, liss(trop, 0.16)) / 20)
print(f"bruitages baissés sur la voix : {100 * float((trop > 0.5).mean()):.1f} % du temps, {float(trop.max()):.1f} dB au plus")

mix = voix + musique * duck_m + bus * duck_s
_crete = float(np.abs(mix).max())
if _crete > 0.98:  # jamais d'écrêtage avant la normalisation
    mix = mix * (0.98 / _crete)
_v = (act > 0.5) & (musique != 0)
_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x[_v] ** 2)) + 1e-9)
print(f"niveaux RMS pendant la voix : voix {_db(voix):.1f} dBFS, musique {_db(musique * duck_m):.1f}, bruitages {_db(bus * duck_s):.1f}")
np.save(D / "mixage-brut.npy", mix[:0])  # (réservé)
a_ = np.abs(mix); mix = np.where(a_ > 0.8, np.sign(mix) * (0.8 + 0.19 * np.tanh((a_ - 0.8) / 0.19)), mix)  # les coups du combat s'arrondissent au lieu d'être coupés net
pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
brut_wav = D / "mixage-brut.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(brut_wav)], input=pcm.tobytes(), check=True)
(D / "mixage-brut.npy").unlink()
# normalisation et sortie stéréo
mesure = lambda f: subprocess.run(["ffmpeg", "-i", str(f), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
norm_wav = D / "mixage-norm.wav"
if PLAGE:  # un combat garde ses écarts (vrai silence, puis le coup) : un seul gain pour tout, et un limiteur pour les crêtes
    _r = mesure(brut_wav); _g0 = -16 - float(re.search(r"I:\s+(-?[\d.]+)", _r[_r.rfind("Summary"):]).group(1))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(brut_wav), "-af", f"volume={_g0:.2f}dB,alimiter=limit=0.64:attack=2:release=60:level=false,aformat=channel_layouts=stereo", "-ar", str(SR), str(norm_wav)], check=True)
else:
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(brut_wav), "-af", "loudnorm=I=-16:TP=-3.5:LRA=11,aformat=channel_layouts=stereo", "-ar", str(SR), str(norm_wav)], check=True)
# loudnorm en une passe s'arrête parfois 1 à 2 dB trop bas : un gain fixe finit d'arriver à −16 LUFS, sans dépasser −3,5 dBTP
_r = mesure(norm_wav); _r = _r[_r.rfind("Summary"):]
_i, _p = (float(re.search(m + r"\s+(-?[\d.]+)", _r).group(1)) for m in ("I:", "Peak:"))
_g = min(-16 - _i, -3.5 - _p)
print(f"gain final {_g:+.1f} dB (mesuré {_i} LUFS, crête {_p} dBTP)")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(norm_wav), "-af", f"volume={_g:.2f}dB", "-ar", str(SR), str(D / f"{NOM}.wav")], check=True)
norm_wav.unlink()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(D / f"{NOM}.wav"), "-c:a", "aac", "-b:a", "192k", str(D / f"{NOM}.m4a")], check=True)
brut_wav.unlink()
r = mesure(D / f"{NOM}.wav")
print(r[r.rfind("Summary"):][:400])
print(f"{len(sons)} sons, {len(cache)} fichiers, durée {N/SR:.1f} s")
