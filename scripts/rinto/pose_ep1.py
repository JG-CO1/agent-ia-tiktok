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
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", (V if "hugo" in p else V.parent / "rinto-v2") / f"{p}.mp3", *(["-af", f"rubberband=pitch={2 ** (ton / 12)}"] if ton else []), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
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
 ("n4_hugo_0", "n", 11.25, -17, 0, None, None), ("l1_adina_0", "lila", 14.9, -17, 0, None, [("Quoi ?", .45, .78), ("Elle", 1.47, 1.60), ("fondait.", 1.62, 2.09)]), ("n5_hugo_0", "n", 17.3, -17, 0, None, None), ("n6_hugo_0", "n", 22.1, -18, 0, None, None),
 ("l2_adina_0", "lila", 27.0, -20, 0, None, [("Moi,", .81, 1.08), ("je", 1.43, 1.52), ("l'oublierai", 1.53, 1.90), ("jamais,", 1.92, 2.30), ("ton", 2.50, 2.60), ("prénom.", 2.62, 3.03)]), ("n7_hugo_0", "n", 29.9, -18, 0, None, None),
 ("v3_hugo_0", "n", 34.7, -17, 0, None, None), ("b1_raphael_1", "brik", 40.45, -17, -2.5, None, [("Oh,", .87, 1.00), ("c'est", 1.02, 1.14), ("mignon.", 1.16, 1.62), ("Donne.", 2.05, 2.26)]), ("l6_adina_1", "lila", 42.15, -18, -1, None, [("Rends-le-moi !", .24, 1.45)]),
 ("r1_adrien_d", "rinto", 45.75, -17, 0, None, [("Qui ?", .06, .36)]), ("l3_adina_0", "lila", 47.25, -19, 0, None, [("Brik.", 1.13, 1.59), ("Et", 2.21, 2.28), ("toute", 2.30, 2.50), ("sa", 2.54, 2.67), ("bande.", 2.70, 3.09)]),
 ("r2_adrien_5", "rinto", 49.55, -17, 0, None, [("Bouge", .05, .34), ("pas.", .36, .60), ("J'en", 1.22, 1.34), ("ai", 1.36, 1.44), ("pour", 1.46, 1.58), ("une", 1.60, 1.70), ("glace.", 1.72, 2.16)]), ("v4_hugo_0", "n", 52.1, -17, 0, None, None),
 ("l4_adina_1", "lila", r + 1.1, -18, 0, None, [("T'as", .09, .18), ("mis", .20, .33), ("longtemps.", .35, .85)]), ("r3_adrien_5", "rinto", r + 1.9, -17, 0, None, [("Ma", .25, .46), ("glace", .48, .84), ("a", .86, .98), ("même", 1.08, 1.34), ("pas", 1.36, 1.60), ("fondu.", 1.62, 2.16)]), ("l5_adina_1", "lila", r + 3.85, -17.5, -2.5, (0, 1.03), [("Ha ha ha !", .09, .99)]), ("n9_hugo_0", "n", r + 4.9, -18, 0, None, None)]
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
