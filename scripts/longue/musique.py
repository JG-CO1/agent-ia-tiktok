"""
Lit musical « Numbers » de la vidéo longue (lot 13) : composition ORIGINALE du projet (stems de src/audio/synth-numbers.ts, 92 BPM, fa mineur
puis famille majeure), arrangée ici selon la dramaturgie : discrète sous la voix, qui monte légèrement pendant les transitions, renforce les
révélations, devient presque silencieuse avant la dernière lettre, accompagne l'aube puis s'éteint avec le fondu final. 100 % local.
  python3 scripts/longue/musique.py [sortie.wav]     (lit histoires/sorties/longue-dimanche/minutage.json)
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 44100
RACINE = Path("histoires/sorties/longue-dimanche")
STEMS = Path("video/public/sfx/numbers")
M = json.load(open(RACINE / "minutage.json"))
S = [s["debut"] for s in M["scenes"]] + [M["mots"][-1]["fin"]]  # S[i] = début de la scène i ; S[12] = fin de la narration
FIN = M["duree"]
mots11 = [w for w in M["mots"] if w["scene"] == 11]
mots10 = [w for w in M["mots"] if w["scene"] == 10]
T_DERNIERE = mots10[148]["debut"]  # « Mais il restait une dernière lettre. »
T_BRISE = mots11[60]["debut"]      # « …m'a complètement brisé. »
T_COMPRIS = mots11[100]["debut"]   # « devenir un souvenir plutôt qu'une présence » / « J'ai compris »
T_LENDEMAIN = mots11[131]["debut"]  # « Le lendemain, j'ai laissé une lumière allumée… »
T_QUESTION = mots11[160]["debut"]   # question aux spectateurs

def charge(nom):
    """Stem → float32 mono 44,1 kHz (ffmpeg rééchantillonne les stems en 22,05 kHz)."""
    brut = subprocess.run(["ffmpeg", "-v", "error", "-i", str(STEMS / f"stem-{nom}.wav"), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)

def boucle(a, n):
    k = int(np.ceil(n / len(a)))
    return np.tile(a, k)[:n]

def courbe(pts, t):
    """Gain en dB interpolé entre les points (instant s, dB) ; -90 = silence."""
    xs, ys = zip(*sorted(pts))
    return np.interp(t, xs, ys, left=ys[0], right=ys[-1])

N = int((FIN + 0.5) * SR)
t = np.arange(N, dtype=np.float32) / SR
OFF = -90.0
def rampe(t0, t1, a, b): return [(t0, a), (t1, b)]

# --- couches : (stem, points (s, dB)) -------------------------------------------------------------------------------------------
c = {}
c["pad"] = [(0, OFF), (2.5, -13), (S[9] + 2, -14), (S[9] + 10, OFF)]
c["basse"] = [(0, OFF), (10, OFF), (16, -19), (S[3], -19), (S[5], -17), (S[8], -16), (S[9] - 1, -18), (S[9] + 8, OFF)]
c["ticks"] = [(0, OFF), (6, OFF), (9, -3), (S[3], -3), (S[4], -8), (S[5] - 1, 0), (S[6], OFF)]  # ticks très bas dans le stem : +dB
c["arpege"] = [(0, OFF), (18, OFF), (24, -23), (S[2], -22), (S[3], -26), (S[4], OFF), (S[7], OFF), (S[7] + 1, -24), (S[8], -26), (S[9] - 1, -26), (S[9] + 6, OFF)]
c["arpege-rapide"] = [(0, OFF), (S[5] - 2, OFF), (S[5] + 3, -24), (S[6] - 1, -22), (S[6] + 3, OFF)]
c["tension"] = [(0, OFF), (6, OFF), (24, -22), (S[1], -23), (S[3], -22), (S[5], -19), (S[6] - 1, -22), (S[8], -17), (S[9] - 0.5, -20), (S[9] + 5, OFF)]
c["sourd"] = [(0, OFF), (S[4] - 1.5, OFF), (S[4] + 1, -21), (S[5] - 1, -21), (S[5] + 2, OFF)]
c["cordes"] = [(0, OFF), (S[3] + 28, OFF), (S[3] + 36, -26), (S[4] - 1, -26), (S[4] + 2, OFF), (S[6] + 6, OFF), (S[6] + 14, -25), (S[8], -24), (S[9] + 2, OFF)]
c["theme"] = [(0, OFF), (S[6] + 14, OFF), (S[6] + 22, -22), (S[7] - 1, -24), (S[7] + 3, OFF),
              (S[10] + 12, OFF), (S[10] + 20, -26), (T_DERNIERE - 3, -28), (T_DERNIERE + 2, OFF),
              (T_COMPRIS - 1, OFF), (T_COMPRIS + 3, -23), (T_LENDEMAIN, -24), (T_QUESTION, -22), (FIN - 7, -24), (FIN - 1, OFF)]
c["pad-majeur"] = [(0, OFF), (S[9] - 2, OFF), (S[9] + 9, -15), (S[10], -15), (T_DERNIERE - 1, -17), (T_DERNIERE + 3, OFF),
                   (S[11] + 3, OFF), (S[11] + 11, -20), (T_COMPRIS, -17), (T_LENDEMAIN - 1, -16), (FIN - 8, -16), (FIN - 0.4, OFF)]
c["cordes-majeur"] = [(0, OFF), (S[9] + 8, OFF), (S[9] + 18, -25), (S[10], -22), (T_DERNIERE - 1, -24), (T_DERNIERE + 3, OFF),
                      (T_BRISE - 3, OFF), (T_BRISE + 1, -23), (T_COMPRIS + 1, -19), (T_LENDEMAIN + 2, -18), (FIN - 7, -19), (FIN - 0.6, OFF)]
c["arpege-majeur"] = [(0, OFF), (S[10] + 4, OFF), (S[10] + 10, -26), (T_DERNIERE - 3, -27), (T_DERNIERE + 1, OFF),
                      (T_COMPRIS + 2, OFF), (T_LENDEMAIN - 2, -26), (T_QUESTION, -25), (FIN - 8, -27), (FIN - 1.2, OFF)]

# --- niveau général : base discrète + montées sous les transitions + creux sous la voix ---------------------------------------------
base = 9.5
master = np.full(N, base, np.float32)
for i in range(1, 11):  # montée légère (+3,5 dB) autour des changements de scène 1 → 10
    master += 3.5 * np.exp(-0.5 * ((t - S[i]) / 1.1) ** 2).astype(np.float32) * (0 if i == 11 else 1)
mv = np.zeros(N, np.float32)  # voix active ? (1 = un mot est prononcé)
for w in M["mots"]:
    a, b = int(max(0, w["debut"] - 0.05) * SR), int(min(N, (w["fin"] + 0.12) * SR))
    mv[a:b] = 1
k = int(0.35 * SR)
mv = np.convolve(mv, np.ones(k, np.float32) / k, mode="same")  # lissage 0,35 s
master -= 3.5 * mv  # creux sous la voix
master += np.interp(t, [S[9], S[9] + 10], [0, 3.0]).astype(np.float32)  # la famille majeure (chaleur) est un peu plus présente
# creux fort juste avant la dernière révélation (presque silence)
master += np.interp(t, [T_DERNIERE - 1.5, T_DERNIERE + 1, S[11] + 4, S[11] + 9], [0, -6, -6, 0]).astype(np.float32)

mix = np.zeros(N, np.float32)
for nom, pts in c.items():
    stem = boucle(charge(nom), N)
    g = courbe(pts, t).astype(np.float32)
    lin = np.where(g <= -89, 0.0, 10 ** ((g + master) / 20)).astype(np.float32)
    mix += stem * lin
# fondu final garanti
mix *= np.interp(t, [FIN - 1.0, FIN], [1, 0]).astype(np.float32)
pic = float(np.abs(mix).max())
if pic > 0.9: mix *= 0.9 / pic
sortie = Path(sys.argv[1]) if len(sys.argv) > 1 else RACINE / "musique.wav"
with wave.open(str(sortie), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("musique ->", sortie, f"{N / SR:.1f} s, pic {np.abs(mix).max():.3f}")
