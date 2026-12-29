#!/usr/bin/env python3
"""Pose les répliques du combat sur le film : la voix seule (WAV) et video/rinto/combat_voix.json (mots, qui parle, quand le texte s'affiche). Puis scripts/bouche.py y ajoute la bouche, et son mode « juge » la contrôle.
  python3 scripts/rinto/pose_voix.py <dossier des prises> <voix.wav>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
SR, MES, D = 48000, 240 / 176, 552 / 30; X = np.zeros(int(D * SR) + SR); mots, rep = [], []
# prise, qui, mesure où tombe le premier mot, mots (débuts et fins mesurés dans la prise), demi-tons, niveau en dB
for prise, qui, u, W, ton, db in [
    ("rate_leo_0", "rinto", 2.10, [("Raté.", .20, .60)], 0, -15), ("mange_leo_1", "rinto", 3.52, [("Je", .20, .30), ("mange,", .32, .66), ("là.", .68, .88)], 0, -14),
    ("lent_leo_1", "rinto", 4.60, [("Beaucoup", .20, .68), ("trop", .72, .96), ("lent.", .98, 1.22)], 0, -14), ("doigts_leo_1", "rinto", 7.42, [("Deux", .14, .30), ("doigts", .32, .56), ("suffisent.", .60, 1.20)], 0, -16),
    ("quiestu_raphael_0", "brik", 11.15, [("T'es", .42, .58), ("qui…?", .60, 1.08)], -2.5, -16), ("personne_leo_1", "rinto", 12.52, [("Personne.", .14, .74)], 0, -17)]:
    f = ["-af", f"rubberband=pitch={2 ** (ton / 12)}"] if ton else []
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{sys.argv[1]}/{prise}.mp3", *f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float).copy()
    fin = int((W[-1][2] + .22) * SR); y = y[:fin]; y[-4800:] *= np.linspace(1, 0, len(y[-4800:])); y[:480] *= np.linspace(0, 1, 480); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** ((db - 5) / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    t = u * MES - W[0][1]; i = int(t * SR); X[i:i + len(y)] += y; mots += [{"texte": m, "debut": round(t + a, 3), "fin": round(t + b, 3)} for m, a, b in W]; rep.append({"qui": qui, "de": round(t + W[0][1], 3), "a": round(t + W[-1][2], 3)})
X = X[:int(D * SR)]; assert np.abs(X).max() < 1, np.abs(X).max()
with wave.open(sys.argv[2], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X * 32767).astype("<i2").tobytes())
json.dump({"duree": D, "repliques": rep, "mots": mots}, open(Path(__file__).resolve().parents[2] / "video/rinto/combat_voix.json", "w"), ensure_ascii=False, indent=2); print(rep)
