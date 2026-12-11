"""
Musique « Numbers » du documentaire LeBron James : composition ORIGINALE du projet (stems de src/audio/synth-numbers.ts), arrangée selon la dramaturgie
des 7 scènes : très discrète sous la voix, plus ouverte (famille majeure) pour les moments de triomphe, un creux avant les moments forts, fondu final.
100 % local.   python3 scripts/longue/musique-lebron.py [id] [sortie.wav]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
ID = sys.argv[1] if len(sys.argv) > 1 else "sportif-lebron"
RACINE = Path("histoires/sorties") / ID
STEMS = Path("video/public/sfx/numbers")
M = json.load(open(RACINE / "minutage.json"))
S = [s["debut"] for s in M["scenes"]] + [M["mots"][-1]["fin"]]
FIN = M["duree"]
mots = {}
for w in M["mots"]:
    mots.setdefault(w["scene"], []).append(w)
def T(scene, idx): return mots[scene][idx]["debut"]

T_DRAFT = T(3, 0)       # 26 juin 2003
T_SPURS = T(3, 166)     # finale 2007 perdue
T_2012 = T(4, 109)      # premier titre
T_2013 = T(4, 131)      # deuxième titre
T_31 = T(5, 54)         # Golden State mène 3-1
T_EGAL = T(5, 96)       # moins de deux minutes, égalité
T_CONTRE = T(5, 109)    # contre-attaque et contre
T_93 = T(5, 124)        # 19 juin 2016, 93-89
T_REC = T(6, 120)       # 7 février 2023
T_40K = T(6, 155)       # 2 mars 2024
T_CONCL = T(6, 198)     # conclusion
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
# nappe continue (jamais de silence complet sous la voix)
c["pad"] = [(0, OFF), (1.2, -14), (S[3], -15), (T_93 + 0.5, -16), (T_93 + 2.5, -40), (T_93 + 3.0, OFF), (S[6] - 1, OFF), (S[6] + 1, -16), (T_CONCL, -16), (FIN - 3, -17), (FIN - 1, -35), (FIN - 0.3, OFF)]
c["basse"] = [(0, OFF), (6, OFF), (12, -20), (S[2], -19), (S[3], -18), (S[4] - 1, -18), (S[5], -18), (T_EGAL - 1, -16), (T_93 - 0.3, -15), (T_93 + 0.5, OFF), (S[6] + 4, OFF), (T_REC - 2, -18), (T_40K + 6, -19), (T_CONCL, OFF)]
# battement d'horloge : intro, puis fin de match 2016
c["ticks"] = [(0, OFF), (1.5, -5), (S[1] - 2, -7), (S[1] + 1, OFF), (T_EGAL - 1.5, OFF), (T_EGAL, -3), (T_CONTRE + 3, 0), (T_93 - 0.2, OFF)]
c["arpege"] = [(0, OFF), (S[1] + 4, OFF), (S[1] + 12, -25), (S[2], -25), (S[3], -24), (S[4] - 2, -25), (S[4] + 1, OFF)]
c["arpege-rapide"] = [(0, OFF), (S[2] + 20, OFF), (S[2] + 26, -26), (S[3] - 1, -26), (S[3] + 8, -25), (S[3] + 12, OFF),
                      (T_31 - 2, OFF), (T_31 + 2, -24), (T_93 - 0.3, -21), (T_93 + 0.8, OFF),
                      (T_REC - 6, OFF), (T_REC - 1, -24), (T_40K + 6, -24), (T_40K + 9, OFF)]
c["tension"] = [(0, OFF), (T_SPURS - 3, OFF), (T_SPURS, -25), (T_SPURS + 8, OFF),
                (S[4] - 2, OFF), (S[4] + 2, -25), (S[4] + 18, -26), (S[4] + 22, OFF),
                (T_31 - 3, OFF), (T_31, -23), (T_CONTRE, -19), (T_93 - 0.2, -18), (T_93 + 0.8, OFF)]
c["sourd"] = [(0, OFF), (T_SPURS - 1, OFF), (T_SPURS + 2, -22), (S[4] - 3, -23), (S[4], OFF),
              (T(4, 73) - 1, OFF), (T(4, 73) + 1, -23), (T(4, 105), OFF)]
c["cordes"] = [(0, OFF), (S[1] + 20, OFF), (S[1] + 28, -27), (S[2] - 1, -27), (S[2] + 4, OFF),
               (T_CONCL - 4, OFF), (T_CONCL + 3, -26), (T(6, 260), -26), (T(6, 270), OFF)]
c["theme"] = [(0, OFF), (S[0] + 2, OFF), (S[0] + 8, -26), (S[1] - 1, -26), (S[1] + 3, OFF),
              (S[2] + 50, OFF), (S[2] + 56, -24), (T_DRAFT + 6, -24), (T_DRAFT + 10, OFF),
              (T_2012 - 0.5, OFF), (T_2012 + 1, -20), (S[5] - 1, -22), (S[5] + 2, OFF),
              (T_93 + 0.3, OFF), (T_93 + 1.5, -19), (S[6] - 1, -22), (S[6] + 1, OFF)]
c["pad-majeur"] = [(0, OFF), (T_2012 - 1, OFF), (T_2012 + 2, -15), (S[5] - 1, -16), (S[5] + 2, OFF),
                   (T_93 - 1.5, OFF), (T_93 - 1.0, -40), (T_93 + 0.8, -14), (S[6], -15), (T(6, 60), -16),
                   (T_REC - 1, -15), (T_CONCL - 1, -15), (T(6, 260), -14), (FIN - 3, -15), (FIN - 1.0, -28), (FIN - 0.3, OFF)]
c["cordes-majeur"] = [(0, OFF), (T_2013 - 1, OFF), (T_2013 + 4, -24), (S[5] - 1, -25), (S[5] + 3, OFF),
                      (T_93 + 1, OFF), (T_93 + 6, -21), (S[6] + 18, -23), (T(6, 60), OFF),
                      (T_40K - 2, OFF), (T_40K + 4, -22), (T_CONCL, -24), (T(6, 260), -21), (FIN - 3, -20), (FIN - 1.0, -32), (FIN - 0.3, OFF)]
c["arpege-majeur"] = [(0, OFF), (T(6, 260), OFF), (T(6, 260) + 6, -27), (FIN - 3, -26), (FIN - 1.0, -38), (FIN - 0.3, OFF)]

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
# creux avant les moments forts (contre de 2016, record), puis relâchement
for tc in (T_CONTRE - 0.5, T_REC - 0.5):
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
