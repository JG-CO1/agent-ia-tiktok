#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 1 entier : bruitages, voix et funk.
  son_prenom1.py <dossier> [musique.mp3]
<dossier> contient voix.wav, bruitages.wav (son_duel_minuit.py), instants.json, instants2.json (instants_prenom.ts). Sort sans_musique.wav et, si la musique est donnée, avec_musique.wav.
Le MP3 n'est jamais dans le dépôt (public), ni aucune piste seule. Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, temps
import sons_combat as C
from sons_prenom import arrache, bourdon, coeur, gerbe, limite, medailles, pas, pluie, sonie, tinte, tissu, zero
R = Path(sys.argv[1]); I = json.load(open(R / "instants2.json")); PAR = json.load(open("video/public/mouvement/paroles-prenom.json")); SC = {k: (a, b, c) for k, a, b, c in PAR["scenes"]}; D = PAR["duree"]; N = int(round(D * SR)); T = np.arange(N) / SR; H = 30 / 176; MES = 8 * H
def lit(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2).astype(float)
X = np.zeros((N, 2)); f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def pose(x, t, g=1.0, pan=0.0):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(X[:, c], x, max(t, 0), g * v * 1.414)
def aura(g, d, f0, f1): t = temps(d); return balaye(d, g, lambda x: f0 * (f1 / f0) ** ((x / d) ** 1.6), .55) * (t / d) ** 2.2 + .35 * osc(d, lambda t: .25 * f0 * (f1 / f0) ** ((t / d) ** 1.6)) * (t / d) ** 2
def ting(t, g=.7): pose(tinte(2349.3, 1.7), t, g, .2); pose(medailles(5, .4, int(t * 7)), t + .03, .3, .25)
# ---------------------------------------------------------------- 1. le plongeon du drone, Hugo, Iris
s1, s2, p2, s3 = (SC[k][0] for k in ("s1", "s2", "phase2", "s3"))
pose(balaye(2.5, 11, lambda x: 240 + 1500 * (x / 2.5) ** 2, .6) * (temps(2.5) / 2.5) ** 1.1, 0, .55); pose(C.fuse(12, .9, 300, 1900), .5, .4, -.4); pose(C.fuse(13, .8, 380, 2300), 1.2, .45, .4); pose(C.basse(1.2, 90, 32, .08, .4, 2.4), 2.35, .7)
pose(C.chute(), 3.3, .5, -.3); pose(gerbe(31, .6, 260), 3.3, .35, -.3); ting(2.55, .45)
def prenom(t, d, g):
    for i in range(4): pose(arrache(i), t + d * i / 4, g * .5, -.3 + .2 * i)
    pose(aura(40 + int(t), d + .1, 300, 2600), t, g * .7); pose(C.onde(.7), t + d, g * .5); pose(C.basse(.9, 110, 34, .06, .3, 2.4), t + d, g * .8)
prenom(4.75, .55, .9); pose(C.fuse(15, .5, 380, 2200), 5.75, .4, -.3); pose(aura(17, .5, 200, 2600), 6.35, .5); pose(C.onde(.8), 6.85, .7); pose(C.basse(.7, 130, 40, .05, .2, 2.4), 6.85, .8); pose(C.fuse(18, .6, 2600, 400), 6.8, .4)
# ---------------------------------------------------------------- 2. l'ombre, l'oiseau, le ting
pose(C.fuse(21, .8, 300, 1500), s2 - .35, .5); [pose(tissu(22 + i, .16, 1300), s2 + 3.05 + .17 * i, .22, .2) for i in range(7)]
ting(s2 + 4.4, 1.0); pose(C.basse(1.4, 80, 30, .08, .5, 2.4), s2 + 4.4, .8); pose(C.claque(24, .1, 700, 5200, .02), s2 + 5.05, .7); pose(C.coup_geant(25), s2 + 5.05, .5); pose(C.claque(26, .1, 600, 4600, .02), s2 + 5.17, .8); pose(C.basse(.9, 130, 34, .06, .3, 2.6), s2 + 5.17, .9)
[pose(pas(400 + i), s2 + 4.6 + .36 * i, .28, .4) for i in range(13)]; ting(s2 + 8.05, .5); pose(aura(27, 1.2, 160, 3200), s2 + 8.52, .8); pose(C.fuse(28, .35, 900, 5200), s2 + 9.68, .9, -.2); pose(C.claque(29, .07, 700, 5200, .014), s2 + 9.72, .6)
# ---------------------------------------------------------------- 3. la deuxième phase
Q = I["phase2"]; V = lambda n: p2 + Q["vb"][n]; taxi = p2 + float(np.interp(17.7, np.arange(len(Q["vb"])), Q["vb"]))
for i, (t, q, v) in enumerate(Q["pas"]): pose(pas(700 + i), p2 + t, .2 + .1 * v, -.2 if q == "mael" else .2)
for i, (a, z, q) in enumerate(Q["teles"]): m = q == "minuit"; g = 800 + 9 * i; p = .4 if i % 2 else -.4; pose(C.fuse(g, max(.12, min(.3, z - a) + .05), 900 if m else 600, 5200 if m else 3800), p2 + a - .02, .6, p); pose(C.claque(g + 1, .07, 700, 5200, .014), p2 + z, .45, -p); pose(C.basse(.22, 180, 60, .02, .06, 2.0), p2 + z, .45, -p)
def coup(t, k, g, clair=False):
    pose(aura(g + 9, .2, 320, 2600), t - .2, .3 * k); pose(C.coup(g + 2), t, .8 * k); pose(C.claque(g + 4, .1, 900, 6200, .022), t, .6 * k); pose(C.basse(.5, 140, 40, .04, .15, 2.6), t, .7 * k); pose(C.chair(150, .2, .05), t + .008, .4 * k); pose(C.casse(.7, g + 13, 12, 62), t + .03, .4 * k)
    if clair: pose(C.gants(), t, .7 * k); pose(partiels(1180, .8, C.PIERRE, .12), t, .5 * k)
for i, m in enumerate((4, 4.7, 5.4, 6, 8.3, 8.9, 9.5, 10)): coup(p2 + float(np.interp(m, np.arange(len(Q["vb"])), Q["vb"])), .5, 900 + 17 * i, True)
for i, c in enumerate(Q["coups"]):
    k = 1.45 if c["force"] > 1.9 else .72 + .03 * i; coup(p2 + c["t"], k, 1100 + 13 * i, c["ou"].startswith("doigt"))
    if c["force"] > 1.9: pose(C.coup_geant(1300 + i), p2 + c["t"], .9); pose(C.onde(.9), p2 + c["t"] + .03, .8); pose(C.debris(1.0, 22, 1310 + i, 400, 1900, 1.4), p2 + c["t"] + .06, .6)
from sons_prenom import verre
pose(C.mur_geant(), taxi, .9, .3); pose(partiels(140, 1.1, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .3), taxi, .9, .3); pose(verre(661, 1.5, 110), taxi + .03, 1.1, .3); pose(C.chute(), taxi + .25, .7, .2)
pose(aura(1400, 1.0, 120, 3400), V(24) - 1.05, 1.2); pose(C.coup_geant(1401), V(24), .8); pose(C.onde(1.0), V(24), .9); pose(gerbe(1402, 1.0, 240), V(24), .6); [ting(p2 + t, .9) for t in Q["tings"]]
# ---------------------------------------------------------------- 4. le prix
[pose(pas(500 + i), s3 + 2.16 + .13 * i, .4, .2) for i in range(4)]; ting(s3 + .45, .8); pose(tissu(51, .5, 500), s3 + .5, .4); pose(C.fuse(52, .25, 500, 2400), s3 + 2.2, .6, .3); pose(C.claque(53, .08, 600, 4200, .02), s3 + 2.36, .22); pose(coeur(), s3 + 3.5, .8)
prenom(s3 + 5.2, .85, 1.1); pose(C.fuse(54, 1.0, 1800, 260), s3 + 6.0, .4)
[pose(pas(520 + i), s3 + 8.8 + .4 * i, .34 - .025 * i, .3 + .04 * i) for i in range(9)]; [ting(s3 + 8.9 + .9 * i, .32 - .06 * i) for i in range(3)]
pose(partiels(620, .5, C.PIERRE, .07), s3 + 13.3, .7, .1); pose(C.basse(.2, 160, 90, .02, .05, 1.6), s3 + 13.3, .5)
pose(C.claque(55, .1, 900, 5200, .02), s3 + 17, .8); pose(partiels(880, .9, C.PIERRE, .2), s3 + 17, .6); pose(C.basse(1.0, 120, 34, .06, .35, 2.6), s3 + 17, 1.0); pose(coeur(), s3 + 17.6, .6)
# ---------------------------------------------------------------- la pluie, un fond grave, et les bruitages du duel déjà validé, coupés aux deux raccords
BR = lit(R / "bruitages.wav")
def raccord(nom):
    a, de, n = SC[nom]; i, j, m = int(a * SR), int(de * SR), int((n if nom == "duelA" else n + .18) * SR); y = BR[j:j + m].copy(); q = int(.02 * SR); y[:q] *= np.linspace(0, 1, q)[:, None]; k = int((.03 if nom == "duelA" else .3) * SR); y[-k:] *= np.linspace(1, 0, k)[:, None]; X[i:i + len(y)] += y[: N - i] * 1.0
sonD = zero(1); fight = np.interp(T, [SC["duelA"][0] - .02, SC["duelA"][0], SC["duelA"][0] + SC["duelA"][2], SC["duelA"][0] + SC["duelA"][2] + .02, SC["duelB"][0], SC["duelB"][0] + .02, s3, s3 + .2], [1, 0, 0, 1, 1, 0, 0, 1])
X = np.tanh(X * .62) / .92 * np.interp(T, [p2 - .05, p2, SC["duelB"][0], SC["duelB"][0] + .05, s3, s3 + .1], [.6, .40, .40, .6, .6, .6])[:, None]   # la phase 2 au niveau du duel
for c in (0, 1): X[:, c] += (pluie(D + .01, 1200 + 10 * c, c)[:N] * .045 + filtre(blanc(N, 1230), 40, 160) * .03) * fight
grave = sum(osc(D + .01, q)[:N] * a for q, a in ((55, .035), (82.4, .018), (110, .012), (130.8, .009))) * np.interp(T, [0, 2, SC["duelA"][0], SC["duelA"][0] + 1, s3 - 1, s3 + 1.5, D - .4, D], [.4, 1, 1, 0, 0, 1.2, 1.2, .2]) * (1 + .25 * np.sin(2 * np.pi * .4 * T)); X += grave[:, None]
raccord("duelA"); raccord("duelB")
VX = np.zeros((N, 2)); v = lit(R / "voix.wav"); VX[: min(N, len(v))] = v[:N]; env = np.sqrt(np.convolve((VX[::48, 0]) ** 2, np.ones(160) / 160, "same")); duc = np.interp(T, np.arange(len(env)) * 48 / SR, np.clip(env / .05, 0, 1)); duc = np.interp(T, T[::480], np.convolve(duc[::480], np.hanning(15) / np.hanning(15).sum(), "same"))
VX *= 10 ** ((-14.0 - sonie(VX)) / 20); X *= 1 - .45 * duc[:, None]
def finit(x, cible, nom):
    for _ in range(4): x = limite(x * 10 ** ((cible - sonie(x)) / 20))
    ecrit(R / nom, x, None); print(f"{nom} : {len(x) / SR:.2f} s, sonie {sonie(x):.1f} LUFS, crête {20 * np.log10(np.abs(x).max()):.2f} dBFS"); return x
finit(X + VX, -14, "sans_musique.wav")
if len(sys.argv) > 2:
    F = lit(sys.argv[2]); F *= 10 ** ((-15 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 50, 700, 4) for c in (0, 1)], 1); M = np.zeros((N, 2))
    def morceau(a, z, mesure, porte=0.0, vol=1.0, fin=.012, deb=.003):
        i, n, j = int(a * SR), int((z - a) * SR), int(mesure * MES * SR); x0, x1 = F[j:j + n], FS[j:j + n]; t = np.arange(len(x0)) / SR; p = np.linspace(*porte, len(x0))[:, None] if isinstance(porte, tuple) else porte; w = np.linspace(*vol, len(x0))[:, None] if isinstance(vol, tuple) else vol
        x = ((x0 * (1 - p) + x1 * p) * w)[: N - i]; t = t[: len(x)]; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.clip((z - a - t) / fin, 0, 1))[:, None]
    dA, dB = 108 * H, 158 * H; t1, flick, up = dA + 1.534, dA + 4.432, dA + 6.477; tr = H * .92; k1, taxi0, raf, kab = (p2 + Q["coups"][i]["t"] for i in (0, 2, 3, 14)); ko = dB + 11.0795; b1 = dB + 7.8409
    morceau(t1 - 7 * MES, t1 - tr, 5, (1, 0), (.32, .85), deb=1.2)      # la montée du morceau, étouffée, s'ouvre jusqu'au premier coup
    morceau(t1, flick - tr, 12); morceau(flick, up - tr, 26, (.95, .2), (.5, .9)); morceau(up, k1 - tr, 34); morceau(k1, taxi0 - tr, 20); morceau(taxi0, raf - tr, 9, (.9, .1), (.45, 1.0)); morceau(raf, kab - tr, 28); morceau(kab, kab + 4 * H, 30, (0, 1), (1, .3), fin=.2)
    morceau(b1, dB + 10.31 - tr, 36); morceau(ko, s3 + 1.6, 16, (0, 1), (1, .0), fin=.3)
    morceau(s3 + 17.0, D, 12, (1, .5), (.45, .7), fin=.06)              # l'horloge passe à 99 : elle revient, étouffée
    pomp = np.ones(N)
    for t in [p2 + c["t"] for c in Q["coups"]] + [d0 + c["t"] for d0, n in ((dA, "duelA"), (dB, "duelB")) for c in json.load(open(R / "instants.json"))["coups"] if SC[n][1] <= c["t"] < SC[n][1] + SC[n][2]]: pomp *= 1 - .42 * np.where(T >= t - .004, np.exp(-np.maximum(T - t, 0) / .075), 0)
    M *= pomp[:, None] * (1 - .72 * duc[:, None]); print(f"bruitages {f(X):.1f} dB, voix {f(VX):.1f} dB, musique {f(M):.1f} dB"); finit(X + VX + M * 1.75, -12.5, "avec_musique.wav")
