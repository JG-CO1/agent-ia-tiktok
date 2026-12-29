#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 1 « Le volet » : l'épisode joué en audio, pour juger les voix et l'histoire avant toute image.
  audio_volet.py <dossier des prises NN_k.mp3> <sortie.wav>      (script : docs/DERNIER-PRENOM-SCENARIO-V4.md)"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import arrache, bourdon, coeur, gerbe, limite, medailles, pas, pluie, sonie, tinte, tissu, verre
P = Path(sys.argv[1]); X = np.zeros((SR * 240, 2)); BASE = 0.0
def pose(x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(X[:, c], x, max(t, 0), g * v * 1.414)
VX = np.zeros(SR * 240); t, REP, NOTE, MOTS = 0.0, [], [], []; LIG = {k: (q, x) for k, q, x in json.load(open(P / "lignes.json"))}
def mots(prise, d):
    al = json.load(open(P / f"{prise}.json")); r, m, u, bal = [], "", 0, False
    for c, a, b in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
        bal = bal or c == "["
        if not bal and not c.isspace(): u = u if m else a; m += c; v = b
        elif m: (r[-1].__setitem__(0, r[-1][0] + " " + m) if r and re.fullmatch(r"[?!.…]+", m) else r.append([m, round(u + d, 3), round(v + d, 3)])); m = ""
        if c == "]": bal = False
    return r
def dit(prise, avant, db, pan=0.0, loin=0.0):
    """La réplique après `avant` secondes de silence. db : niveau voulu ; un cri reste un cri, un murmure reste un murmure."""
    global t; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / f"{prise}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); k = np.flatnonzero(e > e.max() * .05); d0 = max(0, k[0] - 1500); y = y[d0:k[-1] + 5000].copy(); y[-3000:] *= np.linspace(1, 0, 3000); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** (db / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    if loin: y = salle(filtre(y, 180, 7000 - 3500 * loin), .12 + .3 * loin, 1.4, 4200, .2)
    t += avant; pose(y, t, 1, pan); a = t; i = int(t * SR); VX[i:i + len(y)] += y / (abs(y).max() + 1e-9) * .5; MOTS.append({"qui": LIG[prise[:2]][0], "cle": prise[:2], "a": round(a, 3), "mots": mots(prise, a - d0 / SR)}); t += len(y) / SR - (1.0 if loin else 0); REP.append((a, t)); NOTE.append((prise, round(a, 2), round(t, 2))); return a
def ting(u, g=.5): pose(tinte(2349.3, 1.8), u, g, .15); pose(medailles(4, .4, int(u * 9)), u + .03, .2, .2)
def clac(u, g, pan): pose(C.claque(int(u * 90), .08, 300, 2600, .018), u, g, pan); pose(partiels(210, .3, C.BOIS, .05), u, g * .7, pan); pose(C.basse(.2, 130, 70, .02, .05, 1.6), u, g * .6, pan)
# --- la rue se ferme ; la confidence
for i, u in enumerate((.1, .5, .85, 1.15, 1.4, 1.6)): clac(u, .5 - .04 * i, (-.6, .5, -.3, .6, -.5, .3)[i])
t = 1.9; dit("01_3", 0, -24); t += 1.3; dedans = t
# --- il rentre ; on mesure les ombres
pose(C.claque(3, .1, 200, 1800, .03), t, .5, -.4); pose(C.basse(.2, 120, 70, .02, .05, 1.6), t, .4, -.4); [pose(pas(20 + i), t + .3 + .16 * i, .14, .3 - .1 * i) for i in range(5)]
dit("40_1", .7, -18, .15); dit("41_1", .25, -21, -.12); dit("42_0", .3, -20, .15); dit("43_1", .5, -22, -.12); craie = t - .5; [pose(filtre(blanc(int(.16 * SR), 90 + i), 2200, 6500) * np.hanning(int(.16 * SR)), craie + .3 * i, .16, .1) for i in range(3)]
dit("44_0", .7, -20, .15); dit("45_2", .5, -24, -.12); dit("46_2", .9, -22, .15); dit("47_0", .4, -23, -.12); dit("48_2", 1.4, -24, .15); dit("49_1", 1.0, -22, -.12)
# --- le lit, les bottes, la promesse
t += 1.4; pose(tissu(5, .4, 700), t, .2); dit("02_1", .7, -24, -.12); dit("03_3", .35, -22, .15); dit("04_0", .7, -22, .15); dit("05_1", 1.4, -25, -.12); pose(tissu(6, .35, 900), t + .1, .18)
dit("06_3", .8, -20, .15); dit("07_2", .5, -23, -.12); dit("08_0", 1.6, -22, -.1); dit("09_0", .1, -19, .15); a = t - 1.0; u0 = t; t = a; dit("10_1", 0, -23, -.15); t = max(t, u0)
[pose(tissu(60 + i, .14, 1500), t + 1.0 + .3 * i, .13, -.3 + .1 * i) for i in range(6)]; dit("50_1", 1.9, -23, .12); dit("51_1", .9, -23, -.12); dit("11_2", 1.3, -23, .15); dit("12_0", 1.9, -26, -.12); dit("13_2", .8, -24, .15); dit("14_0", .9, -26, -.12)
# --- minuit : la file, maman
cloche = t + 1.1; pose(bourdon(98, 5), cloche, .34, .3); ting(cloche + 1.9, .55); t = cloche + 2.3; dit("15_0", .5, -24, -.1); marche = t
for i in range(40): pose(pas(100 + i, True), marche - 1 + .47 * i, .07 + .012 * min(i, 8), .5 - .02 * i)
pose(bourdon(98, 5), t + .7, .26, .3); dit("52_1", 2.2, -23, .12); dit("18_0", 1.7, -20, .12); dit("53_1", 1.7, -25, -.12)
# --- dehors
dehors = t + 1.0; pose(tissu(7, .3, 1500), dehors - .1, .5); pose(gerbe(8, .5, 300), dehors + .25, .4)
for i in range(6): pose(pas(200 + i), dehors + .3 + .2 * i, .3, .1 + .05 * i)
t = dehors; dit("19_2", .3, -16, .35, .35); ting(t + .3, .7); dit("54_1", 1.5, -20, .25); dit("55_1", .4, -13, .3); dit("20_2", .1, -13, -.25, .12)
for i in range(7): pose(pas(220 + i), t - 1.3 + .19 * i, .34, -.2)
dit("21_2", .15, -13, -.1); dit("56_2", 1.2, -19, .2); ting(t + .5, .9); coup = t + .95
pose(C.fuse(31, .16, 400, 2300), coup - .15, .5); pose(C.coup_geant(32), coup, 1.0); pose(C.ventre(), coup, .9); pose(C.basse(1.2, 140, 30, .06, .4, 2.6), coup, 1.0); pose(verre(33, 1.0, 70), coup + .28, .45, .4); pose(C.chute(), coup + .75, .6, .4)
t = coup + 1.0; dit("22_2", 1.3, -25, -.1); dit("57_1", .2, -14, .25); dit("58_1", .5, -20, -.1)
# --- son ombre fond, puis le marché
[pose(arrache(i), t + .5 + .5 * i, .15, -.1) for i in range(3)]; dit("59_1", 2.6, -18, .2); dit("25_2", 1.5, -24, -.1); dit("26_2", 1.7, -22, .15); vide = t + .5
# --- le sommet, puis rien
t = vide; dit("27_2", 1.6, -11, -.08); repart = vide + 1.2; [pose(pas(300 + i), repart + .5 * i, .16 * .95 ** i, .3 + .015 * i) for i in range(34)]
dit("60_1", .2, -20, .5, .7); dit("28_1", .5, -18, -.08); s0 = t; dit("29_1", .3, -23, -.08); piano = s0 + .6
for i, q in enumerate((329.6, 293.7, 246.9)): pose(salle(partiels(q, 3.0, [(1, 1, 1), (2, .4, .6), (3, .18, .4), (4.01, .08, .3)], .9), .3, 2.4, 3000, .4), piano + 1.1 * i, .13)
for i, u in enumerate((.6, 1.0, 1.3, 1.9)): clac(t + u, .32, (-.6, .5, -.3, .6)[i])
t += 3.0; pose(partiels(620, .5, C.PIERRE, .07), t, .3, .4); dit("61_1", 1.1, -20, .25); D = t + 1.4; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- la pluie : dehors au début, derrière la vitre dans la chambre, pleine dans la rue ; elle se tait quand Elma part
e = np.interp(T, [0, dedans - .5, dedans, cloche, dehors - .1, dehors + .1, coup, coup + .02, coup + 1.2, vide, vide + .4, vide + 2.2, vide + 2.8, D - .25, D], [1, 1, .28, .28, .4, 1, 1, 0, .8, .7, .06, .06, .9, .9, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)   # la pluie s'efface sous les voix
for c in (0, 1): r = pluie(D + .1, 60 + 9 * c, c)[:N]; g = filtre(r, None, 1100); k = np.interp(T, [dedans - .5, dedans, dehors - .1, dehors + .1], [0, 1, 1, 0]); X[:, c] += (r * (1 - k) + g * 1.5 * k) * e * .05
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [cloche + 1.8, dehors, coup - .05, coup, D], [0, 1, 1.3, 0, 0]))[:, None]
sif = osc(D + .1, 5200)[:N] * .006 * np.interp(T, [coup + .1, coup + .3, coup + 2.2, coup + 3], [0, 1, 1, 0]); X += sif[:, None]
for _ in range(3): X = limite(X * 10 ** ((-16 - sonie(X)) / 20))
X *= .89
ecrit(sys.argv[2], X, None); print(f"{D:.1f} s, sonie {sonie(X):.1f} LUFS, crête {20 * np.log10(abs(X).max()):.1f} dBFS"); print(NOTE)
if len(sys.argv) > 3:   # la bouche et les sous-titres : <dossier> voix.wav + minutage.json, puis scripts/bouche.py
    O = Path(sys.argv[3]); ecrit(O / "voix.wav", np.stack([VX[:N]] * 2, 1), None); json.dump({"duree": D, "phrases": MOTS}, open(O / "minutage.json", "w"), ensure_ascii=False)
