"""
Musique « Numbers » du documentaire Jordan : composition ORIGINALE du projet (stems de src/audio/synth-numbers.ts), arrangée selon la dramaturgie
des 7 scènes : très discrète sous la voix, plus ouverte (famille majeure) pour les moments de triomphe, un creux avant les moments forts, fondu final.
100 % local.   python3 scripts/longue/musique-jordan.py [id] [sortie.wav]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
ID = sys.argv[1] if len(sys.argv) > 1 else "sportif-jordan"
RACINE = Path("histoires/sorties") / ID
STEMS = Path("video/public/sfx/numbers")
M = json.load(open(RACINE / "minutage.json"))
S = [s["debut"] for s in M["scenes"]] + [M["mots"][-1]["fin"]]
FIN = M["duree"]
mots = {}
for w in M["mots"]:
    mots.setdefault(w["scene"], []).append(w)
def T(scene, idx): return mots[scene][idx]["debut"]

T_63 = T(2, 66)        # « 63 à 62 » (finale NCAA)
T_VOL = T(5, 162)      # vol de balle 1998
T_TIR = T(5, 171)      # tir décisif
T_87 = T(5, 184)       # 87 à 86
T_HALL = T(6, 72)      # héritage / palmarès
T_FIN = M["mots"][-1]["fin"]

def charge(nom):
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(STEMS / f"stem-{nom}.wav"), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)
def boucle(a, n): return np.tile(a, int(np.ceil(n / len(a))))[:n]
def courbe(pts, t):
    xs, ys = zip(*sorted(pts)); return np.interp(t, xs, ys, left=ys[0], right=ys[-1])

N = int((FIN + 0.5) * SR)
t = np.arange(N, dtype=np.float32) / SR
OFF = -90.0
c = {}
c["pad"] = [(0, OFF), (1.5, -14), (S[3], -15), (S[4] - 1, -17), (S[6] - 1, -16), (S[6] + 8, -15), (FIN - 7, -16), (FIN - 1, OFF)]
c["basse"] = [(0, OFF), (8, OFF), (14, -20), (S[2], -19), (S[3], -18), (S[5] - 1, -18), (T_VOL - 1, -16), (T_87 + 3, -18), (S[6], -20), (S[6] + 6, OFF)]
c["ticks"] = [(0, OFF), (2, -4), (S[1] - 1, -6), (S[1] + 2, OFF), (T_VOL - 3, OFF), (T_VOL - 1.5, -3), (T_TIR + 1.5, 0), (T_87 + 0.3, OFF)]
c["arpege"] = [(0, OFF), (S[1] + 4, OFF), (S[1] + 12, -24), (S[2], -25), (S[3], -24), (S[4] - 2, -25), (S[4] + 1, OFF)]
c["arpege-rapide"] = [(0, OFF), (T_63 - 6, OFF), (T_63 - 1, -26), (T_63 + 14, -26), (T_63 + 18, OFF),
                      (S[3] + 36, OFF), (S[3] + 42, -26), (S[4] - 1, -25), (S[4] + 2, OFF),
                      (T_VOL - 3, OFF), (T_VOL - 1, -22), (T_87 + 0.3, -21), (T_87 + 1.5, OFF)]
c["tension"] = [(0, OFF), (S[3] - 3, OFF), (S[3] + 2, -26), (S[3] + 60, -24), (S[4] - 1, -26), (S[4] + 2, OFF),
                (T_VOL - 6, OFF), (T_VOL - 2, -22), (T_87 + 0.2, -20), (T_87 + 1.2, OFF)]
c["sourd"] = [(0, OFF), (S[6] - 2, OFF), (S[6] + 1, -22), (T(6, 40), -23), (T(6, 71), OFF)]
c["cordes"] = [(0, OFF), (S[1] + 22, OFF), (S[1] + 30, -27), (S[2] - 1, -27), (S[2] + 4, OFF),
               (S[4] + 20, OFF), (S[4] + 28, -26), (S[5] - 1, -27), (S[5] + 4, OFF)]
c["theme"] = [(0, OFF), (S[0] + 2, OFF), (S[0] + 8, -26), (S[1] - 1, -26), (S[1] + 3, OFF),
              (T_63 + 14, OFF), (T_63 + 18, -23), (S[2] + 66, -26), (S[3] + 1, OFF),
              (T_87 + 0.3, OFF), (T_87 + 1.5, -19), (S[5] + 80, -22), (S[6], OFF)]
c["pad-majeur"] = [(0, OFF), (T_87 - 1, OFF), (T_87 + 2, -14), (S[6] - 1, -15), (S[6] + 2, OFF),
                   (T_HALL - 4, OFF), (T_HALL + 3, -14), (FIN - 7, -15), (FIN - 0.6, OFF)]
c["cordes-majeur"] = [(0, OFF), (S[4] + 8, OFF), (S[4] + 14, -26), (S[5] - 1, -25), (S[5] + 4, OFF),
                      (T_87 + 3, OFF), (T_87 + 8, -22), (S[6] - 1, -23), (S[6] + 2, OFF),
                      (T_HALL - 2, OFF), (T_HALL + 5, -21), (FIN - 7, -20), (FIN - 0.6, OFF)]
c["arpege-majeur"] = [(0, OFF), (T_HALL + 4, OFF), (T_HALL + 10, -27), (FIN - 8, -27), (FIN - 1.2, OFF)]

base = 9.0
master = np.full(N, base, np.float32)
for i in range(1, 7):  # légère montée (+3 dB) autour des changements de scène
    master += 3.0 * np.exp(-0.5 * ((t - S[i]) / 1.1) ** 2).astype(np.float32)
mv = np.zeros(N, np.float32)
for w in M["mots"]:
    a, b = int(max(0, w["debut"] - 0.05) * SR), int(min(N, (w["fin"] + 0.12) * SR))
    mv[a:b] = 1
k = int(0.35 * SR)
mv = np.convolve(mv, np.ones(k, np.float32) / k, mode="same")
master -= 3.5 * mv
# creux avant les moments forts (tir de 1982, tir de 1998), puis relâchement
for tc in (T_63 - 3, T_TIR - 0.5):
    master += np.interp(t, [tc - 1.5, tc, tc + 2.5], [0, -4, 0]).astype(np.float32)

mix = np.zeros(N, np.float32)
for nom, pts in c.items():
    stem = boucle(charge(nom), N)
    g = courbe(pts, t).astype(np.float32)
    lin = np.where(g <= -89, 0.0, 10 ** ((g + master) / 20)).astype(np.float32)
    mix += stem * lin
mix *= np.interp(t, [FIN - 1.0, FIN], [1, 0]).astype(np.float32)
pic = float(np.abs(mix).max())
if pic > 0.9: mix *= 0.9 / pic
sortie = Path(sys.argv[2]) if len(sys.argv) > 2 else RACINE / "musique.wav"
with wave.open(str(sortie), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("musique ->", sortie, f"{N / SR:.1f} s, pic {np.abs(mix).max():.3f}")
