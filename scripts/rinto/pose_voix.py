#!/usr/bin/env python3
"""Pose les répliques du combat sur le film : la voix seule (WAV) et video/rinto/combat_voix.json (mots, qui parle, quand le texte s'affiche). Puis scripts/bouche.py y ajoute la bouche, et son mode « juge » la contrôle.
  python3 scripts/rinto/pose_voix.py <dossier des prises> <voix.wav>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
SR, MES, D = 48000, 240 / 176, 552 / 30; X = np.zeros(int(D * SR) + SR); mots, rep = [], []
# prise, qui, mesure où tombe le premier mot, mots (débuts et fins mesurés dans la prise), demi-tons, niveau en dB
for prise, qui, u, W, ton, db in [
    ("rate_adrien_d", "rinto", 2.10, [("Raté.", .09, .54)], 0, -15), ("mange_adrien_d", "rinto", 3.52, [("Je", .08, .26), ("mange,", .28, .80), ("là.", .90, 1.14)], 0, -14),
    ("lent_adrien_d", "rinto", 4.60, [("Beaucoup", .08, .40), ("trop", .46, .66), ("lent.", .68, 1.10)], 0, -14), ("doigts_adrien_d", "rinto", 7.42, [("Deux", .08, .24), ("doigts", .26, .64), ("suffisent.", .66, 1.14)], 0, -16),
    ("quiestu_raphael_d", "brik", 11.15, [("T'es", .32, .45), ("qui…?", .47, .83)], -2.5, -16), ("personne_adrien_d", "rinto", 12.52, [("Personne.", .08, .56)], 0, -17)]:
    f = ["-af", f"rubberband=pitch={2 ** (ton / 12)}"] if ton else []
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{sys.argv[1]}/{prise}.mp3", *f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float).copy()
    fin = int((W[-1][2] + .22) * SR); y = y[:fin]; y[-4800:] *= np.linspace(1, 0, len(y[-4800:])); y[:480] *= np.linspace(0, 1, 480); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** ((db - 5) / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    t = u * MES - W[0][1]; i = int(t * SR); X[i:i + len(y)] += y; mots += [{"texte": m, "debut": round(t + a, 3), "fin": round(t + b, 3)} for m, a, b in W]; rep.append({"qui": qui, "de": round(t + W[0][1], 3), "a": round(t + W[-1][2], 3)})
X = X[:int(D * SR)]; assert np.abs(X).max() < 1, np.abs(X).max()
with wave.open(sys.argv[2], "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X * 32767).astype("<i2").tobytes())
json.dump({"duree": D, "repliques": rep, "mots": mots}, open(Path(__file__).resolve().parents[2] / "video/rinto/combat_voix.json", "w"), ensure_ascii=False, indent=2); print(rep)
