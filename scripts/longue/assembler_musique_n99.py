#!/usr/bin/env python3
"""
Film « Niveau 99 » v2 : musique.wav = les cinq thèmes de combat + la musique des scènes calmes composée pour le film (musique_film.py : elle porte aussi l'ouverture et le « 100 »). Rien n'est composé ici.
  python3 scripts/longue/assembler_musique_n99.py [--marque | --funk]
--funk : le réglage livré depuis le 26 décembre 2026 au soir : la funk choisie par Gabriel (musique_funk.py) sur les combats et sur l'ouverture, qui est un combat ; les scènes calmes et le « 100 » ne changent pas.
--marque : l'ancien réglage, musique de marque dans les scènes calmes (musique-marque.py --sortie …/musique-marque.wav) + deux reprises du thème du boss, l'ouverture
(coupée net sur « Et moi, j'suis niveau zéro ») et les premières notes sur la Borne « 100 ».
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

D, SR = "histoires/sorties/longue-niveau99-v2/", 44100
N = int(754.5 * SR)


def lire(nom):  # les pistes sont gardées en FLAC (sans perte) pour la place ; un .wav plus récent passe devant
    f = next(p for p in (Path(D + f"musique-{nom}.wav"), Path(D + f"musique-{nom}.flac")) if p.exists())
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", str(SR), "-ac", "2", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, "<i2").reshape(-1, 2)[:N]


x = np.zeros((N, 2), np.float32)
MARQUE = "--marque" in sys.argv
FUNK = "--funk" in sys.argv
for nom in ("marque" if MARQUE else "film", *(["funk-ouverture"] if FUNK else []), *(("funk-" if FUNK else "") + n for n in ("frere", "bako", "rafale", "silence", "cendre"))):
    b = lire(nom)
    if FUNK and nom == "film": b = b.copy(); b[:int(17.95 * SR)] = 0  # l'ouverture est un combat : la funk remplace le thème du boss
    x[:len(b)] += b / np.float32(32768)
    if nom == "cendre":
        boss = b / np.float32(32768)


def reprise(de, a, t0, gain, entree=0.02, sortie=0.03):
    s = boss[int(de * SR):int(a * SR)] * gain
    n = np.arange(len(s)) / SR
    s = s * np.minimum(1, np.minimum(n / entree, (n[-1] - n) / sortie))[:, None]
    i = int(t0 * SR)
    x[i:i + len(s)] += s[:N - i]


# ouverture : les 17,9 s qui précèdent le silence du « Trois. », pour finir net avec le thème, juste avant « Et moi, j'suis niveau zéro » (17,98 s)
if MARQUE: reprise(562.03, 579.96, 0.0, 0.9, entree=0.05)
# la Borne affiche « 100 » : le premier coup du thème, puis le noir
if MARQUE: reprise(545.6, 547.6, 748.6, 1.0, sortie=0.9)
crete = float(np.abs(x).max())
assert crete < 1, crete
w = wave.open(D + "musique.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
print(f"musique.wav : {N / SR:.1f} s, crête {20 * np.log10(crete):.1f} dBFS")
