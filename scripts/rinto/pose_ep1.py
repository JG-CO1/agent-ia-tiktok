#!/usr/bin/env python3
"""Rinto, épisode 1 « Le dessin » : pose les voix sur le film. Écrit la voix seule (WAV, sans le combat) et video/rinto/ep1_voix.json ; ensuite scripts/bouche.py y ajoute la bouche, et son mode « juge » la contrôle.
  python3 scripts/rinto/pose_ep1.py <voix.wav>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
RAC = Path(__file__).resolve().parents[2]; V = RAC / "histoires/voix/rinto-ep1"; SR, M = 48000, 240 / 176
# les rendez-vous du film, en secondes ; gang -> combat : trois mesures et demie, pour que la funk tombe juste
G = 58.95; R = {"glacier": 11.0, "dimanche": 17.0, "appart": 21.7, "parle": 26.6, "photo": 29.5, "grand": 32.1, "ecole": 34.4, "brik": 39.7, "soir": 44.9, "marche": 51.85, "toits": 54.75, "arrivee": 57.55, "bande": G, "combat": G + 3.5 * M, "retour": G + 3.5 * M + 12.35 * M}; r = R["retour"]; R.update(papier=r + 10.9, noir=r + 15.3, fin=r + 16.7)
D = round(R["fin"] * 30) / 30
def lit(p, a=0, b=99, ton=0):
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", V / f"{p}.mp3", *(["-af", f"rubberband=pitch={2 ** (ton / 12)}"] if ton else []), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    return y[int(a * SR):int(b * SR)].copy()
def mots(p):
    """les mots de Hugo, d'après l'alignement rendu avec la voix"""
    d = json.loads((V / f"{p}.json").read_text()); q, m = [], None
    for c, a, b in zip(d["characters"], d["character_start_times_seconds"], d["character_end_times_seconds"]):
        if c.isspace(): m = None; continue
        if c in ":?!" and m is None and q: q[-1][0] += " " + c; continue
        if m is None: m = [c, a, b]; q.append(m)
        else: m[0] += c; m[2] = b
    return q
# prise, qui, instant du premier mot, niveau, demi-tons, extrait (de, à), mots mesurés à la main quand la phrase porte une indication de jeu
L = [("v1_hugo_0", "n", .45, -17, 0, None, None), ("n2_hugo_0", "n", 3.75, -17, 0, None, None), ("v2_hugo_0", "n", 8.85, -17, 0, None, None),
 ("n4_hugo_0", "n", 11.25, -17, 0, None, None), ("l1_adina_0", "lila", 14.9, -17, 0, None, [("Quoi ?", .08, .42), ("Elle", 1.04, 1.28), ("fondait.", 1.30, 1.66)]), ("n5_hugo_0", "n", 17.3, -17, 0, None, None), ("n6_hugo_0", "n", 22.1, -18, 0, None, None),
 ("l2_adina_0", "lila", 27.0, -20, 0, None, [("Moi,", .10, .50), ("je", .72, .84), ("l'oublierai", .86, 1.32), ("jamais,", 1.34, 1.80), ("ton", 1.92, 2.06), ("prénom.", 2.08, 2.40)]), ("n7_hugo_0", "n", 29.9, -18, 0, None, None),
 ("v3_hugo_0", "n", 34.7, -17, 0, None, None), ("b1_raphael_0", "brik", 40.0, -17, -2.5, None, [("Oh,", .16, .36), ("c'est", .54, .66), ("mignon.", .72, 1.32), ("Donne.", 1.54, 1.76)]), ("l6_adina_0", "lila", 42.1, -18, -1, None, [("Rends-le-moi !", .16, .98)]),
 ("r1_leo_1", "rinto", 45.75, -17, 0, None, [("Qui ?", .13, .46)]), ("l3_adina_0", "lila", 46.75, -19, 0, None, [("Brik.", .06, .50), ("Et", 1.16, 1.28), ("toute", 1.30, 1.50), ("sa", 1.52, 1.66), ("bande.", 1.68, 1.96)]),
 ("r2_leo_1", "rinto", 49.55, -17, 0, None, [("Bouge", .30, .60), ("pas.", .62, .90), ("J'en", 1.38, 1.54), ("ai", 1.56, 1.68), ("pour", 1.70, 1.82), ("une", 1.84, 1.94), ("glace.", 1.96, 2.32)]), ("v4_hugo_0", "n", 52.1, -17, 0, None, None),
 ("l4_adina_0", "lila", r + 1.1, -18, 0, None, [("T'as", .12, .26), ("mis", .28, .38), ("longtemps.", .40, .76)]), ("r3_leo_1", "rinto", r + 2.3, -17, 0, None, [("Y", .08, .20), ("avait", .22, .42), ("la", .44, .58), ("queue.", .60, .82)]), ("l5_adina_0", "lila", r + 3.45, -17.5, -1.5, None, [("Ha ha ha !", .10, 1.08)]), ("n9_hugo_0", "n", r + 4.9, -18, 0, None, None)]
X, W, P = np.zeros(int(D * SR) + SR), [], []
for p, qui, t, db, ton, ex, W0 in L:
    a, b = ex or (0, 99); y = lit(p, a, b); e = np.sqrt(np.convolve(y ** 2, np.ones(1200) / 1200, "same")); bout = np.flatnonzero(e > e.max() * .06)[-1] / SR
    w = [(m, u - a, min(v - a, bout + .02)) for m, u, v in (W0 or mots(p)) if a <= u < b]; z = min(w[-1][2] + .2, 99); y = lit(p, a, b, ton)[: int(z * SR) + 1]; d = w[0][1] if w[0][1] > .03 else 0
    y[-3600:] *= np.linspace(1, 0, 3600); y[:360] *= np.linspace(0, 1, 360); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** ((db - 4) / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean()); i = int((t - d) * SR); X[i:i + len(y)] += y
    assert not P or t > P[-1]["a"], (p, t, P[-1]["a"]); P.append({"qui": qui, "de": round(t, 3), "a": round(t - d + w[-1][2], 3), "mots": [[m, round(t - d + u, 3), round(t - d + v, 3)] for m, u, v in w]})
X = X[: int(D * SR)]; assert np.abs(X).max() < 1, np.abs(X).max()
with wave.open(sys.argv[1], "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((X * 32767).astype("<i2").tobytes())
json.dump({"duree": D, "rdv": R, "phrases": P}, open(RAC / "video/rinto/ep1_voix.json", "w"), ensure_ascii=False, indent=1)
for q in P: print(f"{q['de']:6.2f} – {q['a']:6.2f}  {q['qui']:6s}", " ".join(m[0] for m in q["mots"]))
print({k: round(v, 2) for k, v in R.items()}, D)
