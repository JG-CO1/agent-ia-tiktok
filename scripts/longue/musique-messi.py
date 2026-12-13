"""
Musique « Numbers » du documentaire Lionel Messi : composition ORIGINALE du projet (stems de src/audio/synth-numbers.ts), arrangée selon la dramaturgie
des 7 scènes : très discrète sous la voix (ducking sur chaque mot), famille majeure pour l'ascension et les triomphes (2009, 2021, 2022, conclusion),
nappe sombre et pulsations pour les épreuves, battement d'horloge pour les tirs au but de 2022, fondus d'entrée et de sortie.
100 % local.   python3 scripts/longue/musique-messi.py [id] [sortie.wav]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
ID = sys.argv[1] if len(sys.argv) > 1 else "sportif-messi"
RACINE = Path("histoires/sorties") / ID
STEMS = Path("video/public/sfx/numbers")
M = json.load(open(RACINE / "minutage.json"))
S = [s["debut"] for s in M["scenes"]] + [M["mots"][-1]["fin"]]
FIN = M["duree"]
mots = {}
for w in M["mots"]:
    mots.setdefault(w["scene"], []).append(w)
def T(scene, idx): return mots[scene][idx]["debut"]

T_DEB = T(2, 171)       # 16 octobre 2004, débuts
T_LOB = T(3, 16)        # 91e minute, premier but
T_2009 = T(3, 86)       # « Puis arrive 2009 »
T_91 = T(3, 162)        # 91 buts
T_PERD14 = T(4, 40)     # l'Argentine perd 1-0
T_RATE16 = T(4, 122)    # le tir passe à côté
T_QUESTION = T(4, 206)  # la question revient
T_DIMARIA = T(5, 17)    # 22e minute
T_TITRE21 = T(5, 28)    # après 28 ans d'attente
T_QATAR = T(5, 108)     # Coupe du monde 2022
T_FINALE = T(5, 141)    # jusqu'à la finale
T_MBAPPE = T(5, 169)    # deux buts en une minute
T_TAB = T(5, 204)       # tirs au but
T_CHAMP = T(5, 236)     # champion du monde
T_2026 = T(6, 103)      # 2026
T_CONCL = T(6, 154)     # « Au fond, son histoire tient dans un ballon »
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
# nappe mineure continue (jamais de silence complet sous la voix), relayée par la nappe majeure dans les triomphes
c["pad"] = [(0, OFF), (1.5, -14), (T_2009 - 1, -15), (T_2009 + 2, -24), (S[4] - 1, -24), (S[4] + 1, -14), (T_TITRE21 - 0.5, -15),
            (T_TITRE21 + 2, OFF), (T_QATAR - 2, OFF), (T_QATAR + 1, -15), (T_CHAMP - 0.3, -15), (T_CHAMP + 1.5, OFF),
            (T_2026 - 2, OFF), (T_2026 + 1, -17), (T_CONCL - 1, -17), (T_CONCL + 3, OFF)]
c["basse"] = [(0, OFF), (8, OFF), (14, -21), (S[2], -20), (S[3], -18), (S[4] - 1, -18), (S[4] + 2, -20), (S[5], -19),
              (T_MBAPPE, -16), (T_TAB, -15), (T_CHAMP - 0.3, -15), (T_CHAMP + 0.6, OFF), (S[6] + 3, OFF), (S[6] + 8, -20), (T_CONCL, OFF)]
# battement d'horloge : intro (le temps), « les semaines passent », tirs au but de 2022
c["ticks"] = [(0, OFF), (2, -6), (S[1] - 3, -8), (S[1] + 1, OFF),
              (T(2, 32) - 0.5, OFF), (T(2, 32), -9), (T(2, 42), OFF),
              (T_QUESTION - 1, OFF), (T_QUESTION, -9), (S[5] - 0.5, OFF),
              (T_TAB - 1, OFF), (T_TAB, -3), (T_CHAMP - 0.3, 0), (T_CHAMP + 0.2, OFF)]
c["arpege"] = [(0, OFF), (S[1] + 4, OFF), (S[1] + 12, -25), (S[2], -25), (S[3] - 1, -25), (S[3] + 2, OFF)]
c["arpege-rapide"] = [(0, OFF), (T_DEB - 3, OFF), (T_DEB, -26), (S[3] + 4, -25), (T_2009 - 1, -24), (T_91 + 8, -24), (S[4] - 1.5, -26), (S[4], OFF),
                      (T_FINALE - 2, OFF), (T_FINALE + 1, -24), (T_TAB, -22), (T_CHAMP - 0.3, -21), (T_CHAMP + 0.8, OFF)]
c["tension"] = [(0, OFF), (S[4] - 1, OFF), (S[4] + 3, -25), (T_PERD14, -23), (T_PERD14 + 6, -27), (T_RATE16 - 4, -24), (T_RATE16, -22), (T_RATE16 + 6, OFF),
                (T_QATAR + 6, OFF), (T_QATAR + 10, -26), (T_FINALE, -26), (T_MBAPPE, -21), (T_TAB, -19), (T_CHAMP - 0.2, -18), (T_CHAMP + 0.8, OFF),
                (T(6, 115) - 1, OFF), (T(6, 115) + 1, -27), (T(6, 126), OFF)]
c["sourd"] = [(0, OFF), (T_PERD14 - 1, OFF), (T_PERD14 + 1, -22), (T(4, 59), OFF),
              (T_RATE16 - 0.5, OFF), (T_RATE16 + 1, -21), (T(4, 164), -24), (T(4, 183), -23), (S[5] - 1, -24), (S[5], OFF)]
c["cordes"] = [(0, OFF), (T(0, 39), OFF), (T(0, 39) + 5, -27), (S[1] - 1, -27), (S[1] + 3, OFF),
               (T(1, 184) - 2, OFF), (T(1, 184) + 2, -26), (S[2] + 6, -26), (S[2] + 9, OFF),
               (T(2, 137) - 1, OFF), (T(2, 137) + 2, -26), (T(2, 153) + 2, OFF),
               (T_QUESTION - 2, OFF), (T_QUESTION + 1, -25), (S[5] + 1, -26), (S[5] + 4, OFF)]
c["theme"] = [(0, OFF), (S[0] + 3, OFF), (S[0] + 9, -26), (S[1] - 1, -26), (S[1] + 3, OFF),
              (T_DEB - 0.5, OFF), (T_DEB + 2, -24), (S[3] - 1, -25), (S[3] + 2, OFF),
              (T_LOB + 2, OFF), (T_LOB + 4, -22), (T(3, 40), -24), (T(3, 45), OFF),
              (T_TITRE21 - 0.5, OFF), (T_TITRE21 + 1, -20), (T(5, 51) + 2, -23), (T(5, 59), OFF),
              (T_CHAMP + 0.2, OFF), (T_CHAMP + 1.2, -19), (S[6] - 1, -22), (S[6] + 1, OFF)]
c["pad-majeur"] = [(0, OFF), (T_2009 - 1, OFF), (T_2009 + 2, -15), (S[4] - 2, -16), (S[4], OFF),
                   (T_TITRE21 - 1, OFF), (T_TITRE21 + 1.5, -14), (T(5, 93), -15), (T_QATAR - 1, -17), (T_QATAR + 2, OFF),
                   (T_CHAMP - 1, OFF), (T_CHAMP - 0.6, -40), (T_CHAMP + 0.8, -14), (S[6], -15), (T_2026 - 1, -16), (T_2026 + 2, OFF),
                   (T(6, 126) - 1, OFF), (T(6, 126) + 3, -16), (T_CONCL, -15), (T_FIN, -14), (FIN - 3, -15), (FIN - 1.0, -28), (FIN - 0.3, OFF)]
c["cordes-majeur"] = [(0, OFF), (T(3, 108) - 1, OFF), (T(3, 108) + 3, -24), (S[4] - 2, -25), (S[4], OFF),
                      (T_TITRE21, OFF), (T_TITRE21 + 4, -22), (T(5, 59), -24), (T(5, 81), OFF),
                      (T_CHAMP + 0.5, OFF), (T_CHAMP + 4, -21), (S[6] + 12, -23), (T(6, 54), OFF),
                      (T(6, 126), OFF), (T(6, 126) + 5, -23), (T_CONCL, -23), (T(6, 202), -21), (FIN - 3, -20), (FIN - 1.0, -32), (FIN - 0.3, OFF)]
c["arpege-majeur"] = [(0, OFF), (T(6, 193), OFF), (T(6, 202), -27), (FIN - 3, -26), (FIN - 1.0, -38), (FIN - 0.3, OFF)]

base = 9.0
master = np.full(N, base, np.float32)
for i in range(1, 7):  # légère montée (+3 dB) autour des changements de scène (plaque de chapitre)
    master += 3.0 * np.exp(-0.5 * ((t - S[i] + 1.2) / 1.1) ** 2).astype(np.float32)
mv = np.zeros(N, np.float32)
for w in M["mots"]:
    a, b = int(max(0, w["debut"] - 0.05) * SR), int(min(N, (w["fin"] + 0.12) * SR))
    mv[a:b] = 1
k = int(0.35 * SR)
mv = np.convolve(mv, np.ones(k, np.float32) / k, mode="same")
master -= 3.5 * mv
# creux avant les moments forts (tirs au but 2022, titre 2021), puis relâchement
for tc in (T_TAB - 0.5, T_TITRE21 - 0.5):
    master += np.interp(t, [tc - 1.5, tc, tc + 2.5], [0, -4, 0]).astype(np.float32)
# queue finale : la musique remonte un peu sous le carton, puis s'éteint
master += np.interp(t, [T_FIN, T_FIN + 2, FIN - 3, FIN], [0, 3, 3, 0]).astype(np.float32)

mix = np.zeros(N, np.float32)
for nom, pts in c.items():
    stem = boucle(charge(nom), N)
    g = courbe(pts, t).astype(np.float32)
    lin = np.where(g <= -89, 0.0, 10 ** ((g + master) / 20)).astype(np.float32)
    mix += stem * lin
mix *= np.interp(t, [0, 1.5], [0, 1]).astype(np.float32)
mix *= np.interp(t, [FIN - 2.0, FIN], [1, 0]).astype(np.float32)
pic = float(np.abs(mix).max())
if pic > 0.9: mix *= 0.9 / pic
sortie = Path(sys.argv[2]) if len(sys.argv) > 2 else RACINE / "musique.wav"
with wave.open(str(sortie), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("musique ->", sortie, f"{N / SR:.1f} s, pic {np.abs(mix).max():.3f}")
